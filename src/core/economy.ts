import { CONFIG, type StationDef } from './data';

/** Koszt przejścia z poziomu n na n+1: baseCost * growth^n */
export function levelCost(def: StationDef, level: number): number {
  return def.baseCost * Math.pow(def.growth, level);
}

/** Łączny koszt kupienia `count` poziomów, zaczynając od poziomu `level` (szereg geometryczny). */
export function bulkCost(def: StationDef, level: number, count: number): number {
  if (count <= 0) return 0;
  const w = def.growth;
  return (levelCost(def, level) * (Math.pow(w, count) - 1)) / (w - 1);
}

/** Ile poziomów maksymalnie stać gracza, mając `cash`. */
export function maxAffordable(def: StationDef, level: number, cash: number): number {
  const first = levelCost(def, level);
  if (cash < first) return 0;
  const w = def.growth;
  let n = Math.floor(Math.log((cash * (w - 1)) / first + 1) / Math.log(w));
  // Poprawki na błędy zaokrągleń liczb zmiennoprzecinkowych
  while (n > 0 && bulkCost(def, level, n) > cash) n--;
  while (bulkCost(def, level, n + 1) <= cash) n++;
  return n;
}

/** Ile kamieni milowych stanowisko już osiągnęło. */
export function milestonesReached(level: number): number {
  return CONFIG.milestones.filter((m) => level >= m).length;
}

/** Następny kamień milowy (poziom) albo null, jeśli wszystkie zdobyte. */
export function nextMilestone(level: number): number | null {
  return CONFIG.milestones.find((m) => level < m) ?? null;
}

/** Czas cyklu w sekundach: każdy kamień milowy skraca go o połowę. */
export function cycleTime(def: StationDef, level: number): number {
  return def.cycleSec / Math.pow(2, milestonesReached(level));
}

/** Przychód z jednego cyklu: przychod_baz * n (mnożniki dojdą w kolejnych etapach). */
export function cycleRevenue(def: StationDef, level: number): number {
  return def.baseRevenue * level;
}

/** Przychód na sekundę przy ciągłej pracy stanowiska. */
export function revenuePerSec(def: StationDef, level: number): number {
  if (level <= 0) return 0;
  return cycleRevenue(def, level) / cycleTime(def, level);
}
