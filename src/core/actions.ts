import { getManagerForStation, getStageDef, getStationDef } from './data';
import { bulkCost, maxAffordable } from './economy';
import { getStation, type GameState } from './state';

export type BuyMode = 1 | 10 | 100 | 'max';

/** Czy stanowisko należy do już otwartego etapu biznesu. */
export function isStationAvailable(state: GameState, id: string): boolean {
  return getStationDef(id).stage <= state.stage;
}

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

/** Kupuje poziomy stanowiska. Zwraca liczbę kupionych poziomów (0 = nie stać lub niedostępne). */
export function buyLevels(state: GameState, id: string, mode: BuyMode): number {
  if (!isStationAvailable(state, id)) return 0;
  const { count, cost } = purchaseQuote(state, id, mode);
  if (cost > state.cash) return 0;
  state.cash -= cost;
  getStation(state, id).level += count;
  return count;
}

export function managerCost(stationId: string): number {
  return getManagerForStation(stationId).cost;
}

export function canHireManager(state: GameState, id: string): boolean {
  const st = getStation(state, id);
  return st.level > 0 && !st.hasManager && state.cash >= managerCost(id);
}

export function hireManager(state: GameState, id: string): boolean {
  if (!canHireManager(state, id)) return false;
  const st = getStation(state, id);
  state.cash -= managerCost(id);
  st.hasManager = true;
  st.running = true;
  return true;
}

/** Wartość firmy (na razie: suma zarobków od początku / od ostatniej franczyzy). */
export function companyValue(state: GameState): number {
  return state.totalEarned;
}

/** Następny etap biznesu do otwarcia albo undefined, jeśli to już ostatni. */
export function nextStage(state: GameState) {
  return getStageDef(state.stage + 1);
}

export function canExpand(state: GameState): boolean {
  const next = nextStage(state);
  return !!next && companyValue(state) >= next.unlockValue;
}

/** Otwiera następny etap (bistro, restauracja). Nic nie kosztuje – wymaga wartości firmy. */
export function expandBusiness(state: GameState): boolean {
  if (!canExpand(state)) return false;
  state.stage += 1;
  return true;
}
