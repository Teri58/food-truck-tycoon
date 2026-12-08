import { CONFIG, STAGES, STATIONS } from './data';
import { createState, freshRush, type GameState } from './state';

export const SAVE_VERSION = 3;

interface SaveFile {
  version: number;
  state: GameState;
}

/** Migracje: klucz = wersja, z której migrujemy (v -> v+1). */
const migrations: Record<number, (data: any) => any> = {
  // v1 -> v2: etapy biznesu (bistro, restauracja). Stare zapisy zaczynają od food trucka.
  1: (data) => ({ ...data, stage: 1 }),
  // v2 -> v3: gwiazdki, reputacja, misje, godzina szczytu… Nowe pola uzupełnia normalize();
  // dotychczasowe zarobki liczymy też jako zarobki „od początku gry”.
  2: (data) => ({ ...data, stats: { lifetimeEarned: Number(data.totalEarned) || 0 } }),
};

export function serialize(state: GameState): string {
  const file: SaveFile = { version: SAVE_VERSION, state };
  return JSON.stringify(file);
}

/** Wczytuje zapis. Uszkodzony lub pusty zapis -> null (gra zacznie od nowa). */
export function deserialize(text: string | null, nowMs: number): GameState | null {
  if (!text) return null;
  let file: any;
  try {
    file = JSON.parse(text);
  } catch {
    return null;
  }
  if (!file || typeof file.version !== 'number' || typeof file.state !== 'object') return null;
  if (file.version > SAVE_VERSION) return null;

  let data = file.state;
  for (let v = file.version; v < SAVE_VERSION; v++) {
    const migrate = migrations[v];
    if (!migrate) return null;
    data = migrate(data);
  }
  return normalize(data, nowMs);
}

/** Uzupełnia brakujące pola i stanowiska (np. dodane w nowej wersji gry). */
function normalize(data: any, nowMs: number): GameState {
  const fresh = createState(nowMs);
  const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
  const savedStations: any[] = Array.isArray(data.stations) ? data.stations : [];
  const obj = (v: unknown, fallback: object) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as any) : fallback);

  return {
    cash: num(data.cash, fresh.cash),
    totalEarned: num(data.totalEarned, fresh.totalEarned),
    stage: Math.min(Math.max(1, Math.floor(num(data.stage, 1))), STAGES.length),
    playTimeSec: num(data.playTimeSec, 0),
    lastSeenMs: num(data.lastSeenMs, nowMs),
    stars: Math.max(0, num(data.stars, 0)),
    reputation: Math.max(0, num(data.reputation, 0)),
    upgrades: obj(data.upgrades, {}),
    stats: { ...fresh.stats, ...obj(data.stats, {}) },
    achievementsClaimed: Array.isArray(data.achievementsClaimed) ? data.achievementsClaimed.filter((x: unknown) => typeof x === 'string') : [],
    missions: Array.isArray(data.missions) ? data.missions : [],
    missionSeq: num(data.missionSeq, 0),
    rush: data.rush && typeof data.rush === 'object' ? { ...freshRush(0), ...data.rush } : freshRush(num(data.playTimeSec, 0) + CONFIG.rush.firstAtSec),
    specialOrder: data.specialOrder && typeof data.specialOrder === 'object' ? data.specialOrder : null,
    nextOrderAt: num(data.nextOrderAt, num(data.playTimeSec, 0) + CONFIG.specialOrder.firstAtSec),
    dailyDish: data.dailyDish && typeof data.dailyDish.station === 'string' ? data.dailyDish : null,
    rng: Math.floor(num(data.rng, fresh.rng)) >>> 0 || 1,
    stations: STATIONS.map((def, i) => {
      const saved = savedStations.find((s) => s && s.id === def.id);
      const base = fresh.stations[i];
      if (!saved) return base;
      return {
        id: def.id,
        level: Math.max(0, Math.floor(num(saved.level, base.level))),
        progress: Math.max(0, num(saved.progress, 0)),
        running: Boolean(saved.running),
        hasManager: Boolean(saved.hasManager),
      };
    }),
  };
}
