import { CONFIG } from './data';
import { incomePerSec } from './multipliers';
import { random } from './random';
import { addEarnings, type GameState } from './state';
import { upgradeEffect } from './upgrades';

export type RushEvent =
  | { type: 'rushAvailable' }
  | { type: 'rushStarted' }
  | { type: 'rushEnded'; served: number; earned: number }
  | { type: 'rushMissed' };

function scheduleNext(state: GameState): void {
  const { intervalSec, jitterSec } = CONFIG.rush;
  state.rush.nextAt = state.playTimeSec + intervalSec + (random(state) * 2 - 1) * jitterSec;
}

export function isRushAvailable(state: GameState): boolean {
  return state.rush.availableUntil !== null;
}

export function isRushActive(state: GameState): boolean {
  return state.rush.activeUntil !== null;
}

/** Sekundy do końca trwającej godziny szczytu albo do zniknięcia przycisku */
export function rushTimeLeft(state: GameState): number {
  const until = state.rush.activeUntil ?? state.rush.availableUntil;
  return until === null ? 0 : Math.max(0, until - state.playTimeSec);
}

/** Ile jest warte jedno zamówienie w godzinie szczytu */
export function rushOrderValue(state: GameState): number {
  const { orderIncomeSec, multiplier } = CONFIG.rush;
  return incomePerSec(state) * orderIncomeSec * multiplier * (1 + upgradeEffect(state, 'rushBonus'));
}

/** Część zegara gry: pojawianie się, trwanie i koniec godziny szczytu. */
export function updateRush(state: GameState, dt: number, emit?: (e: RushEvent) => void): void {
  const r = state.rush;
  const now = state.playTimeSec;
  if (r.activeUntil !== null) {
    if (now >= r.activeUntil) {
      emit?.({ type: 'rushEnded', served: r.served, earned: r.earned });
      state.stats.rushes += 1;
      r.activeUntil = null;
      r.pending = [];
      scheduleNext(state);
      return;
    }
    r.spawnAcc += dt * CONFIG.rush.ordersPerSec;
    while (r.spawnAcc >= 1) {
      r.spawnAcc -= 1;
      if (r.pending.length < CONFIG.rush.maxPending) r.pending.push(++r.seq);
    }
  } else if (r.availableUntil !== null) {
    if (now >= r.availableUntil) {
      // Gracz nie zagrał – nic nie traci, szczyt wróci za jakiś czas
      r.availableUntil = null;
      scheduleNext(state);
      emit?.({ type: 'rushMissed' });
    }
  } else if (now >= r.nextAt && state.stations.some((s) => s.level > 0)) {
    r.availableUntil = now + CONFIG.rush.availableSec;
    emit?.({ type: 'rushAvailable' });
  }
}

export function startRush(state: GameState): boolean {
  if (!isRushAvailable(state)) return false;
  const r = state.rush;
  r.availableUntil = null;
  r.activeUntil = state.playTimeSec + CONFIG.rush.durationSec;
  r.served = 0;
  r.earned = 0;
  r.spawnAcc = 1; // pierwsze zamówienie od razu
  r.pending = [];
  return true;
}

/** Stuknięcie zamówienia. Zwraca zarobek (0, jeśli zamówienia już nie ma). */
export function serveRushOrder(state: GameState, orderId: number): number {
  const r = state.rush;
  if (r.activeUntil === null) return 0;
  const i = r.pending.indexOf(orderId);
  if (i < 0) return 0;
  r.pending.splice(i, 1);
  const value = rushOrderValue(state);
  addEarnings(state, value);
  r.served += 1;
  r.earned += value;
  state.stats.rushOrders += 1;
  return value;
}

/** Tryb deweloperski: godzina szczytu od razu */
export function forceRush(state: GameState): void {
  state.rush.activeUntil = null;
  state.rush.availableUntil = state.playTimeSec + CONFIG.rush.availableSec;
}
