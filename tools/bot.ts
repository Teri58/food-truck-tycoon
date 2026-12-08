// Wirtualny gracz do symulatora balansu (używany przez tools/simulate.ts i testy).
import {
  STATIONS, bulkCost, buyLevels, canExpand, canHireManager, createState, expandBusiness, getStageDef,
  getStationDef, hireManager, isStationAvailable, managerCost, revenuePerSec, tapStation, tick, type GameState,
} from '../src/core';

export interface BotOptions {
  /** Ile sekund symulować */
  durationSec: number;
  /** Krok zegara */
  dt?: number;
  /** Opóźnienie gracza przy ponownym stuknięciu stanowiska bez menedżera */
  reactionSec?: number;
  /** Jak często gracz podejmuje decyzje zakupowe (s) */
  decideEverySec?: number;
}

export interface BotEvent {
  timeSec: number;
  kind: 'station' | 'manager' | 'stage' | 'snapshot';
  id?: string;
  text: string;
}

export interface BotResult {
  state: GameState;
  events: BotEvent[];
  firstManagerSec: number | null;
  managerTimes: Record<string, number>;
  stationTimes: Record<string, number>;
  /** Kiedy otwarto etap biznesu (2 = bistro, 3 = restauracja) */
  stageTimes: Record<number, number>;
}

export function incomePerSec(state: GameState): number {
  return state.stations.reduce((sum, st) => sum + revenuePerSec(getStationDef(st.id), st.level), 0);
}

/** Najlepszy zakup: najkrótszy czas „uzbieraj + zwróć się” dla jednego poziomu. */
function bestUpgrade(state: GameState): { id: string; cost: number } | null {
  const income = Math.max(incomePerSec(state), 0.1);
  let best: { id: string; cost: number; payback: number } | null = null;
  for (const st of state.stations) {
    if (!isStationAvailable(state, st.id)) continue;
    const def = getStationDef(st.id);
    const cost = bulkCost(def, st.level, 1);
    const gain = revenuePerSec(def, st.level + 1) - revenuePerSec(def, st.level);
    const payback = Math.max(0, cost - state.cash) / income + cost / gain;
    if (!best || payback < best.payback) best = { id: st.id, cost, payback };
  }
  return best;
}

export function runBot(opts: BotOptions): BotResult {
  const dt = opts.dt ?? 0.1;
  const reaction = opts.reactionSec ?? 0.5;
  const decideEvery = opts.decideEverySec ?? 1;
  const state = createState(0);
  const events: BotEvent[] = [];
  const managerTimes: Record<string, number> = {};
  const stationTimes: Record<string, number> = {};
  const stageTimes: Record<number, number> = {};
  const idleFor: Record<string, number> = {};
  let nextDecision = 0;
  let nextSnapshot = 60;

  for (const st of state.stations) if (st.level > 0) stationTimes[st.id] = 0;

  for (let t = 0; t < opts.durationSec; t += dt) {
    // Stukanie w stanowiska bez menedżera
    for (const st of state.stations) {
      if (st.level <= 0 || st.hasManager || st.running) continue;
      idleFor[st.id] = (idleFor[st.id] ?? 0) + dt;
      if (idleFor[st.id] >= reaction) {
        tapStation(state, st.id);
        idleFor[st.id] = 0;
      }
    }

    if (t >= nextDecision) {
      nextDecision += decideEvery;
      if (canExpand(state)) {
        expandBusiness(state);
        stageTimes[state.stage] = t;
        events.push({ timeSec: t, kind: 'stage', text: `=== nowy etap: ${getStageDef(state.stage)?.id} ===` });
      }
      for (let guard = 0; guard < 20000; guard++) {
        // Cel oszczędzania: najtańszy menedżer, jeśli uzbieramy go w minutę; inaczej najlepsze ulepszenie
        const managers = state.stations
          .filter((st) => st.level > 0 && !st.hasManager)
          .map((st) => ({ id: st.id, cost: managerCost(st.id) }))
          .sort((a, b) => a.cost - b.cost);
        const cheapestManager = managers[0];
        if (cheapestManager && cheapestManager.cost <= Math.max(incomePerSec(state), 1) * 60) {
          if (canHireManager(state, cheapestManager.id)) {
            hireManager(state, cheapestManager.id);
            managerTimes[cheapestManager.id] = t;
            events.push({ timeSec: t, kind: 'manager', id: cheapestManager.id, text: `menedżer: ${cheapestManager.id}` });
            continue;
          }
          break; // zbieramy na menedżera
        }
        const up = bestUpgrade(state);
        if (!up || up.cost > state.cash) break;
        const st = state.stations.find((s) => s.id === up.id)!;
        const wasOwned = st.level > 0;
        buyLevels(state, up.id, 1);
        if (!wasOwned) {
          stationTimes[up.id] = t;
          events.push({ timeSec: t, kind: 'station', id: up.id, text: `nowe stanowisko: ${up.id}` });
        }
      }
    }

    tick(state, dt);

    if (t >= nextSnapshot) {
      nextSnapshot += nextSnapshot < 600 ? 60 : nextSnapshot < 7200 ? 600 : 3600;
      const levels = state.stations.map((s) => `${s.id} ${s.level}`).join(', ');
      events.push({ timeSec: t, kind: 'snapshot', text: `${Math.round(incomePerSec(state))}/s | ${levels}` });
    }
  }

  const firstManagerSec = Object.values(managerTimes).length ? Math.min(...Object.values(managerTimes)) : null;
  return { state, events, firstManagerSec, managerTimes, stationTimes, stageTimes };
}

export const STATION_IDS = STATIONS.map((s) => s.id);
