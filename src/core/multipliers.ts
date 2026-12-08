import { CONFIG, getStationDef } from './data';
import { cycleRevenue, revenuePerSec } from './economy';
import type { GameState } from './state';
import { upgradeEffect } from './upgrades';

/** Bonus z reputacji: 1 + 0,02 · reputacja */
export function reputationMultiplier(reputation: number): number {
  return 1 + CONFIG.franchise.bonusPerPoint * reputation;
}

/** Mnożnik wszystkich zarobków: reputacja × ulepszenia za gwiazdki */
export function globalMultiplier(state: GameState): number {
  return reputationMultiplier(state.reputation) * (1 + upgradeEffect(state, 'income'));
}

/** Mnożnik jednego stanowiska (danie dnia x2) */
export function stationMultiplier(state: GameState, stationId: string): number {
  return state.dailyDish?.station === stationId ? CONFIG.dailyDish.multiplier : 1;
}

/** Przychód z jednego cyklu stanowiska ze wszystkimi bonusami */
export function stationCycleRevenue(state: GameState, stationId: string): number {
  const st = state.stations.find((s) => s.id === stationId)!;
  return cycleRevenue(getStationDef(stationId), st.level) * globalMultiplier(state) * stationMultiplier(state, stationId);
}

/** Przychód na sekundę, gdyby wszystkie kupione stanowiska pracowały bez przerwy */
export function incomePerSec(state: GameState): number {
  const g = globalMultiplier(state);
  return state.stations.reduce(
    (sum, st) => sum + revenuePerSec(getStationDef(st.id), st.level) * g * stationMultiplier(state, st.id),
    0,
  );
}
