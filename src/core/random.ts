import type { GameState } from './state';

/** Liczba losowa z [0, 1) – generator mulberry32 zapisany w stanie gry (powtarzalny). */
export function random(state: GameState): number {
  let t = (state.rng = (state.rng + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randomPick<T>(state: GameState, items: readonly T[]): T {
  return items[Math.floor(random(state) * items.length)];
}

/** Losowanie z wagami */
export function weightedPick<T extends { weight: number }>(state: GameState, items: readonly T[]): T | undefined {
  const total = items.reduce((s, i) => s + i.weight, 0);
  if (total <= 0) return undefined;
  let r = random(state) * total;
  for (const item of items) {
    r -= item.weight;
    if (r < 0) return item;
  }
  return items[items.length - 1];
}

/** Zaokrągla do 2 cyfr znaczących (40, 150, 2 300…) – ładne liczby w zadaniach. */
export function roundNice(value: number): number {
  if (value < 10) return Math.max(1, Math.round(value));
  const p = Math.pow(10, Math.floor(Math.log10(value)) - 1);
  return Math.round(value / p) * p;
}
