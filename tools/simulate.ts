// Symulator balansu: npm run simulate [minuty]
// Wirtualny gracz gra przyspieszonym czasem na prawdziwym kodzie z src/core.
import { formatMoney, GAME_VERSION } from '../src/core';
import { incomePerSec, runBot } from './bot';

const minutes = Number(process.argv[2] ?? 240);
const fmtTime = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  return `${String(h).padStart(2)}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
};

console.log(`Food Truck Tycoon ${GAME_VERSION} – symulacja ${minutes} min ciągłej, aktywnej gry\n`);
// Krótszy krok na początku (stukanie), dłuższy dla bardzo długich symulacji
const result = runBot({ durationSec: minutes * 60, dt: minutes > 600 ? 0.5 : 0.1 });
for (const e of result.events) console.log(`${fmtTime(e.timeSec)}  ${e.text}`);

console.log('\nPodsumowanie:');
console.log(`  gotówka: ${formatMoney(result.state.cash)}, wartość firmy: ${formatMoney(result.state.totalEarned)}`);
console.log(`  przychód: ${formatMoney(incomePerSec(result.state))}/s`);

const goals: [string, boolean, string][] = [];
const first = result.firstManagerSec;
goals.push(['pierwszy menedżer przed 2. minutą', first !== null && first < 120, first === null ? 'brak' : fmtTime(first)]);
const bistro = result.stageTimes[2];
goals.push(['bistro po ok. 1 h (45–75 min)', bistro !== undefined && bistro >= 45 * 60 && bistro <= 75 * 60, bistro === undefined ? 'brak' : fmtTime(bistro)]);
const resto = result.stageTimes[3];
console.log(`  restauracja: ${resto === undefined ? 'nie w tym czasie' : fmtTime(resto)}`);

console.log('\nCele balansu:');
for (const [name, ok, value] of goals) console.log(`  ${ok ? '✅' : '❌'} ${name}: ${value}`);
if (goals.some(([, ok]) => !ok)) process.exitCode = 1;
