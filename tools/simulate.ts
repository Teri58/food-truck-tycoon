// Symulator balansu: npm run simulate [-- --verbose]
// Wirtualny gracz gra przyspieszonym czasem na prawdziwym kodzie z src/core.
// Każdy scenariusz liczony dla 5 różnych dni (inne danie dnia na starcie).
import { formatMoney, GAME_VERSION } from '../src/core';
import { botIncome, runBot, TYPICAL_PLAYER, type BotResult } from './bot';

const verbose = process.argv.includes('--verbose');
const DAYS = [0, 1, 2, 3, 4];
const fmtTime = (s: number) => {
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d > 0 ? `${d} d ` : ''}${h} h ${String(m).padStart(2, '0')} min`;
};
const show = (r: BotResult, kinds: string[]) => {
  for (const e of r.events) if (verbose || kinds.includes(e.kind)) console.log(`  ${fmtTime(e.timeSec).padStart(16)}  ${e.text}`);
};
const range = (xs: number[], f: (x: number) => string) => (xs.length ? `${f(Math.min(...xs))} – ${f(Math.max(...xs))}` : 'brak');

console.log(`Food Truck Tycoon ${GAME_VERSION} – symulator balansu\n`);

// --- A. Ciągła, aktywna gra ---
console.log('A) Ciągła, aktywna gra przez 4 h (przebieg dla dnia 0):');
const a = DAYS.map((d) => runBot({ durationSec: 4 * 3600, dt: 0.1, dayOffset: d }));
show(a[0], ['manager', 'stage', 'station']);
console.log(`  -> wartość firmy ${formatMoney(a[0].state.totalEarned)}, przychód ${formatMoney(botIncome(a[0].state))}/s, ⭐ ${a[0].state.stars}\n`);

// --- B. Typowy gracz z franczyzą ---
console.log('B) Typowy gracz (8 × 5 min dziennie, przerwy 2 h, noc 8 h) przez 10 dni, z franczyzą (dzień 0):');
const b = DAYS.map((d) => runBot({ durationSec: 10 * 86400, dt: 0.25, sessions: TYPICAL_PLAYER, franchise: true, dayOffset: d }));
show(b[0], ['stage', 'franchise']);
console.log(`  -> reputacja ${b[0].state.reputation}, franczyzy: ${b[0].franchiseTimes.length}\n`);

// --- Cele z docs/GDD.md (muszą być spełnione dla każdego z 5 dni) ---
const firsts = a.map((r) => r.firstManagerSec ?? Infinity);
const bistros = a.map((r) => r.stageTimes[2] ?? Infinity);
const franchises = b.map((r) => r.franchiseTimes[0] ?? Infinity);
const ratios = b.flatMap((r) => {
  const runs = r.franchiseTimes.map((t, i) => t - (i === 0 ? 0 : r.franchiseTimes[i - 1]));
  return r.catchUpTimes.map((c, i) => runs[i] / c);
});
const goals: [string, boolean, string][] = [
  ['pierwszy menedżer przed 2. minutą', firsts.every((x) => x < 120), range(firsts, (x) => `${Math.round(x)} s`)],
  ['bistro po ok. 1 h aktywnej gry (45–75 min)', bistros.every((x) => x >= 45 * 60 && x <= 75 * 60), range(bistros, fmtTime)],
  ['pierwsza franczyza opłacalna po 1–2 dniach', franchises.every((x) => x >= 86400 && x <= 2 * 86400), range(franchises, fmtTime)],
  ['po franczyzie powrót do poprzedniego poziomu min. 2× szybciej', ratios.length > 0 && ratios.every((r) => r >= 2), range(ratios, (x) => `${x.toFixed(1)}×`)],
];

console.log('Cele balansu (dla 5 różnych dni):');
for (const [name, ok, value] of goals) console.log(`  ${ok ? '✅' : '❌'} ${name}: ${value}`);
if (goals.some(([, ok]) => !ok)) process.exitCode = 1;
