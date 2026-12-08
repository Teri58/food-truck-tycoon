import { STATIONS } from './data';
import type { GameState } from './state';

/** Prosty, stały skrót tekstu – ten sam dzień daje to samo danie */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Raz dziennie losuje danie dnia (x2 zarobków) spośród stanowisk otwartego etapu.
 * `day` to data z telefonu, np. „2026-12-08” – podaje ją interfejs (src/core nie zna zegara).
 * Zwraca true, gdy wylosowano nowe danie.
 */
export function updateDailyDish(state: GameState, day: string): boolean {
  if (state.dailyDish?.day === day) return false;
  const pool = STATIONS.filter((s) => s.stage <= state.stage);
  const pick = pool[hash(day) % pool.length];
  state.dailyDish = { day, station: pick.id };
  return true;
}
