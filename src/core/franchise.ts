import { CONFIG } from './data';
import { reputationMultiplier } from './multipliers';
import { freshRush, freshStations, type GameState } from './state';

/** Reputacja za sprzedaż firmy: ⌊√(Z / 10^6)⌋, Z = zarobki od ostatniej franczyzy */
export function reputationGain(state: GameState): number {
  return Math.floor(Math.sqrt(state.totalEarned / CONFIG.franchise.divisor));
}

export function canFranchise(state: GameState): boolean {
  return state.totalEarned >= CONFIG.franchise.minValue && reputationGain(state) > 0;
}

/** O ile razy wzrosną zarobki po franczyzie (np. 3 = trzy razy więcej) */
export function franchiseBoost(state: GameState): number {
  return reputationMultiplier(state.reputation + reputationGain(state)) / reputationMultiplier(state.reputation);
}

/**
 * Sprzedaż firmy (prestiż). Traci się gotówkę, poziomy stanowisk i etap lokalu.
 * Zostają: reputacja (stały bonus), menedżerowie, gwiazdki, ulepszenia, misje i osiągnięcia.
 */
export function franchise(state: GameState): number {
  if (!canFranchise(state)) return 0;
  const gain = reputationGain(state);
  const managers = new Set(state.stations.filter((s) => s.hasManager).map((s) => s.id));
  state.reputation += gain;
  state.cash = CONFIG.startCash;
  state.totalEarned = 0;
  state.stage = 1;
  state.stations = freshStations().map((s) => ({ ...s, hasManager: managers.has(s.id) }));
  state.rush = freshRush(state.playTimeSec + CONFIG.rush.firstAtSec);
  state.specialOrder = null;
  state.nextOrderAt = state.playTimeSec + CONFIG.specialOrder.firstAtSec;
  state.stats.franchises += 1;
  return gain;
}
