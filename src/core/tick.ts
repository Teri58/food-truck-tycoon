import { getStationDef } from './data';
import { cycleRevenue, cycleTime } from './economy';
import { globalMultiplier, stationMultiplier } from './multipliers';
import { countPortions, updateOrders, type OrderEvent } from './orders';
import { updateRush, type RushEvent } from './rush';
import { addEarnings, type GameState } from './state';

/** Tolerancja na błędy zaokrągleń przy sumowaniu małych kroków czasu */
const EPS = 1e-9;

export type EarnListener = (stationId: string, amount: number, manual: boolean) => void;
export type CoreEvent = RushEvent | OrderEvent;
export type EventListener = (e: CoreEvent) => void;

/**
 * Jedyny zegar gry: przesuwa stan o dt sekund (zmienia `state` w miejscu).
 * Tą samą funkcją liczą się zarobki offline i symulator.
 * Zwraca kwotę zarobioną przez stanowiska w tym kroku.
 * `onEarn` / `onEvent` (opcjonalnie) – dla animacji, dźwięków i komunikatów.
 */
export function tick(state: GameState, dt: number, onEarn?: EarnListener, onEvent?: EventListener): number {
  if (!(dt > 0)) return 0;
  let earned = 0;
  const global = globalMultiplier(state);

  for (const st of state.stations) {
    if (st.level <= 0) continue;
    if (!st.running && !st.hasManager) continue;
    const def = getStationDef(st.id);
    const cycle = cycleTime(def, st.level);
    const perCycle = cycleRevenue(def, st.level) * global * stationMultiplier(state, st.id);
    st.progress += dt;

    if (st.hasManager) {
      // Menedżer: cykle lecą bez przerwy, także wiele naraz przy dużym dt
      const cycles = Math.floor(st.progress / cycle + EPS);
      if (cycles > 0) {
        const amount = cycles * perCycle;
        earned += amount;
        countPortions(state, st.id, cycles);
        onEarn?.(st.id, amount, false);
        st.progress = Math.max(0, st.progress - cycles * cycle);
      }
      st.running = true;
    } else if (st.progress >= cycle - EPS) {
      // Bez menedżera: jeden cykl i stop, aż gracz znowu stuknie
      earned += perCycle;
      countPortions(state, st.id, 1);
      onEarn?.(st.id, perCycle, true);
      st.progress = 0;
      st.running = false;
    }
  }

  addEarnings(state, earned);
  state.playTimeSec += dt;
  updateRush(state, dt, onEvent);
  updateOrders(state, onEvent);
  return earned;
}
