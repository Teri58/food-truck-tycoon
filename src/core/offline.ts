import { tick } from './tick';
import { offlineCapSec } from './upgrades';
import type { GameState } from './state';

export interface OfflineResult {
  /** Ile sekund nieobecności policzono (po limicie) */
  seconds: number;
  /** Ile sekund minęło naprawdę */
  awaySeconds: number;
  earned: number;
}

/**
 * Nalicza czas, który minął od ostatniej wizyty (tą samą funkcją tick).
 * Cofnięcie zegara nic nie daje: liczymy tylko czas po największym znanym czasie.
 */
export function applyElapsedTime(state: GameState, nowMs: number, capSec = offlineCapSec(state)): OfflineResult {
  const awaySeconds = Math.max(0, (nowMs - state.lastSeenMs) / 1000);
  state.lastSeenMs = Math.max(state.lastSeenMs, nowMs);
  const seconds = Math.min(awaySeconds, capSec);
  const earned = seconds > 0 ? tick(state, seconds) : 0;
  return { seconds, awaySeconds, earned };
}

/** Zapamiętuje bieżący czas zegara (bez naliczania zarobków), np. przy każdej klatce gry. */
export function markSeen(state: GameState, nowMs: number): void {
  state.lastSeenMs = Math.max(state.lastSeenMs, nowMs);
}
