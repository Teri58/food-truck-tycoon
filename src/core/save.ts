import { STAGES, STATIONS } from './data';
import { createState, type GameState } from './state';

export const SAVE_VERSION = 2;

interface SaveFile {
  version: number;
  state: GameState;
}

/** Migracje: klucz = wersja, z której migrujemy (v -> v+1). */
const migrations: Record<number, (data: any) => any> = {
  // v1 -> v2: etapy biznesu (bistro, restauracja). Stare zapisy zaczynają od food trucka.
  1: (data) => ({ ...data, stage: 1 }),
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

  return {
    cash: num(data.cash, fresh.cash),
    totalEarned: num(data.totalEarned, fresh.totalEarned),
    stage: Math.min(Math.max(1, Math.floor(num(data.stage, 1))), STAGES.length),
    playTimeSec: num(data.playTimeSec, 0),
    lastSeenMs: num(data.lastSeenMs, nowMs),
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
