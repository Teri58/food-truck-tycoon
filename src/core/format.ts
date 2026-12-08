/** Jak zapisywać liczby w danym języku (teksty skrótów pochodzą z src/i18n). */
export interface NumberStyle {
  decimal: string;
  /** Separator tysięcy dla liczb < 1000 * 10 (np. 9 999) */
  group: string;
  /** Skróty dla 10^3, 10^6, 10^9 (np. tys., mln, mld) */
  suffixes: [string, string, string];
  /** Spacja przed skrótem: „1,5 tys.” vs „1.5K” */
  spaceBeforeSuffix: boolean;
}

export const POLISH_NUMBERS: NumberStyle = {
  decimal: ',',
  group: ' ',
  suffixes: ['tys.', 'mln', 'mld'],
  spaceBeforeSuffix: true,
};

/** Litery po mld: 10^12 = aa, 10^15 = ab, … az, ba, … */
export function letterSuffix(index: number): string {
  const a = 'a'.charCodeAt(0);
  return String.fromCharCode(a + Math.floor(index / 26) % 26) + String.fromCharCode(a + (index % 26));
}

function plain(value: number, style: NumberStyle): string {
  const abs = Math.abs(value);
  const decimals = abs < 100 && abs % 1 !== 0 ? 1 : 0;
  const [int, frac] = value.toFixed(decimals).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, style.group);
  return frac && frac !== '0' ? `${grouped}${style.decimal}${frac}` : grouped;
}

/**
 * Liczby dla gracza: do 9 999 w całości, potem 1,5 tys. / 2,3 mln / 4,1 mld, potem aa, ab…
 */
export function formatNumber(value: number, style: NumberStyle = POLISH_NUMBERS): string {
  if (!Number.isFinite(value)) return '∞';
  if (value < 0) return `-${formatNumber(-value, style)}`;
  if (value < 10_000) return plain(value, style);

  const tier = Math.floor(Math.log10(value) / 3); // 1 = tysiące, 2 = miliony…
  let scaled = value / Math.pow(1000, tier);
  let t = tier;
  // Zaokrąglenie może dać 1000,0 – wtedy przechodzimy o rząd wyżej
  if (Number((scaled < 100 ? scaled.toFixed(1) : scaled.toFixed(0))) >= 1000) {
    scaled /= 1000;
    t += 1;
  }
  const num = scaled < 100 ? scaled.toFixed(1).replace(/\.0$/, '') : scaled.toFixed(0);
  const suffix = t <= 3 ? style.suffixes[t - 1] : letterSuffix(t - 4);
  const space = t <= 3 && style.spaceBeforeSuffix ? ' ' : t > 3 ? ' ' : '';
  return `${num.replace('.', style.decimal)}${space}${suffix}`;
}

/** Skrót na potrzeby symulatora i logów (styl polski). */
export function formatMoney(value: number): string {
  return formatNumber(value, POLISH_NUMBERS);
}

/** Czas w czytelnej postaci: „1 h 5 min”, „3 min 20 s”, „45 s”, „0,5 s”. */
export function formatDuration(totalSec: number, decimal = ','): string {
  if (totalSec > 0 && totalSec < 10 && totalSec % 1 !== 0) {
    return `${totalSec.toFixed(totalSec < 1 ? 2 : 1).replace(/0+$/, '').replace('.', decimal)} s`;
  }
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return m > 0 ? `${h} h ${m} min` : `${h} h`;
  if (m > 0) return sec > 0 ? `${m} min ${sec} s` : `${m} min`;
  return `${sec} s`;
}
