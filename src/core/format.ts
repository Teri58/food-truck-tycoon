/**
 * Proste formatowanie kwot na Etap 1. Pełne polskie skróty (tys., mln, mld, aa, ab…) – Etap 2.
 */
export function formatMoney(value: number): string {
  if (!Number.isFinite(value)) return '∞';
  const abs = Math.abs(value);
  const decimals = abs < 100 && abs % 1 !== 0 ? 1 : 0;
  const fixed = value.toFixed(decimals);
  const [int, frac] = fixed.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return frac ? `${grouped},${frac}` : grouped;
}

/** Czas w czytelnej postaci: „1 h 5 min”, „3 min 20 s”, „45 s”. */
export function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return m > 0 ? `${h} h ${m} min` : `${h} h`;
  if (m > 0) return sec > 0 ? `${m} min ${sec} s` : `${m} min`;
  return `${sec} s`;
}
