import { CONFIG, getStationDef } from './data';
import { cycleTime } from './economy';
import { random, randomPick, roundNice } from './random';
import type { GameState, SpecialOrder } from './state';
import { upgradeEffect } from './upgrades';
import { isStationAvailable } from './actions';

export type OrderEvent =
  | { type: 'orderOffered' }
  | { type: 'orderCompleted' }
  | { type: 'orderFailed' }
  | { type: 'orderExpired' };

/** Losuje zamówienie specjalne z 1–2 kupionych stanowisk, wykonalne w wyznaczonym czasie. */
export function generateOrder(state: GameState): SpecialOrder | null {
  const cfg = CONFIG.specialOrder;
  const owned = state.stations.filter((s) => s.level > 0 && isStationAvailable(state, s.id));
  if (owned.length === 0) return null;
  const count = owned.length >= 2 && random(state) < 0.6 ? 2 : 1;
  const pool = [...owned];
  const items = [];
  for (let i = 0; i < count; i++) {
    const st = pool.splice(Math.floor(random(state) * pool.length), 1)[0];
    const def = getStationDef(st.id);
    const perSec = 1 / cycleTime(def, st.level);
    let fill = cfg.fillMin + random(state) * (cfg.fillMax - cfg.fillMin);
    if (!st.hasManager) fill *= cfg.manualFill;
    const qty = Math.max(5, roundNice(perSec * cfg.durationSec * fill));
    items.push({ station: st.id, qty, done: 0 });
  }
  return {
    event: randomPick(state, cfg.events),
    items,
    reward: cfg.rewardStars + (count - 1) + upgradeEffect(state, 'orderStars'),
    status: 'offer',
    until: state.playTimeSec + cfg.offerSec,
  };
}

/** Część zegara gry: oferty, termin i wykonanie zamówienia specjalnego. */
export function updateOrders(state: GameState, emit?: (e: OrderEvent) => void): void {
  const now = state.playTimeSec;
  const order = state.specialOrder;
  if (!order) {
    if (now >= state.nextOrderAt) {
      state.specialOrder = generateOrder(state);
      state.nextOrderAt = now + CONFIG.specialOrder.intervalSec;
      if (state.specialOrder) emit?.({ type: 'orderOffered' });
    }
    return;
  }
  if (order.status === 'offer' && now >= order.until) {
    state.specialOrder = null;
    emit?.({ type: 'orderExpired' });
  } else if (order.status === 'active') {
    if (order.items.every((i) => i.done >= i.qty)) {
      order.status = 'done';
      emit?.({ type: 'orderCompleted' });
    } else if (now >= order.until) {
      state.specialOrder = null;
      emit?.({ type: 'orderFailed' });
    }
  }
}

/** Liczy wyprodukowane porcje dla aktywnego zamówienia (wołane z tick). */
export function countPortions(state: GameState, stationId: string, cycles: number): void {
  const order = state.specialOrder;
  if (order?.status !== 'active') return;
  const item = order.items.find((i) => i.station === stationId);
  if (item) item.done = Math.min(item.qty, item.done + cycles);
}

export function acceptOrder(state: GameState): boolean {
  const order = state.specialOrder;
  if (order?.status !== 'offer') return false;
  order.status = 'active';
  order.until = state.playTimeSec + CONFIG.specialOrder.durationSec;
  return true;
}

export function declineOrder(state: GameState): boolean {
  if (state.specialOrder?.status !== 'offer') return false;
  state.specialOrder = null;
  return true;
}

/** Odbiór nagrody za wykonane zamówienie. Zwraca liczbę gwiazdek. */
export function claimOrder(state: GameState): number {
  const order = state.specialOrder;
  if (order?.status !== 'done') return 0;
  state.stars += order.reward;
  state.stats.specialOrders += 1;
  state.specialOrder = null;
  return order.reward;
}

export function orderTimeLeft(state: GameState): number {
  return state.specialOrder ? Math.max(0, state.specialOrder.until - state.playTimeSec) : 0;
}

/** Tryb deweloperski: oferta od razu */
export function forceOrder(state: GameState): void {
  state.specialOrder = generateOrder(state);
}
