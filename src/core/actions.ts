import { getStationDef } from './data';
import { bulkCost, maxAffordable } from './economy';
import { getStation, type GameState } from './state';

export type BuyMode = 1 | 10 | 100 | 'max';

/** Stuknięcie stanowiska: uruchamia cykl (jeśli stanowisko jest kupione i stoi). */
export function tapStation(state: GameState, id: string): boolean {
  const st = getStation(state, id);
  if (st.level <= 0 || st.running || st.hasManager) return false;
  st.running = true;
  st.progress = 0;
  return true;
}

/** Ile poziomów kupi dany tryb i za ile. Dla 'max' przy braku gotówki: 1 poziom (żeby pokazać cenę). */
export function purchaseQuote(state: GameState, id: string, mode: BuyMode): { count: number; cost: number } {
  const def = getStationDef(id);
  const st = getStation(state, id);
  const count = mode === 'max' ? Math.max(1, maxAffordable(def, st.level, state.cash)) : mode;
  return { count, cost: bulkCost(def, st.level, count) };
}

/** Kupuje poziomy stanowiska. Zwraca liczbę kupionych poziomów (0 = nie stać). */
export function buyLevels(state: GameState, id: string, mode: BuyMode): number {
  const { count, cost } = purchaseQuote(state, id, mode);
  if (cost > state.cash) return 0;
  state.cash -= cost;
  getStation(state, id).level += count;
  return count;
}

export function canHireManager(state: GameState, id: string): boolean {
  const st = getStation(state, id);
  return st.level > 0 && !st.hasManager && state.cash >= getStationDef(id).managerCost;
}

export function hireManager(state: GameState, id: string): boolean {
  if (!canHireManager(state, id)) return false;
  const st = getStation(state, id);
  state.cash -= getStationDef(id).managerCost;
  st.hasManager = true;
  st.running = true;
  return true;
}
