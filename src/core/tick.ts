import { getStationDef } from './data';
import { cycleRevenue, cycleTime } from './economy';
import type { GameState } from './state';

/** Tolerancja na błędy zaokrągleń przy sumowaniu małych kroków czasu */
const EPS = 1e-9;

/**
 * Jedyny zegar gry: przesuwa stan o dt sekund (zmienia `state` w miejscu).
 * Tą samą funkcją liczą się zarobki offline i symulator.
 * Zwraca kwotę zarobioną w tym kroku.
 */
export function tick(state: GameState, dt: number): number {
  if (!(dt > 0)) return 0;
  let earned = 0;

  for (const st of state.stations) {
    if (st.level <= 0) continue;
    if (!st.running && !st.hasManager) continue;
    const def = getStationDef(st.id);
    const cycle = cycleTime(def, st.level);
    st.progress += dt;

    if (st.hasManager) {
      // Menedżer: cykle lecą bez przerwy, także wiele naraz przy dużym dt
      const cycles = Math.floor(st.progress / cycle + EPS);
      if (cycles > 0) {
        earned += cycles * cycleRevenue(def, st.level);
        st.progress = Math.max(0, st.progress - cycles * cycle);
      }
      st.running = true;
    } else if (st.progress >= cycle - EPS) {
      // Bez menedżera: jeden cykl i stop, aż gracz znowu stuknie
      earned += cycleRevenue(def, st.level);
      st.progress = 0;
      st.running = false;
    }
  }

  state.cash += earned;
  state.totalEarned += earned;
  state.playTimeSec += dt;
  return earned;
}
