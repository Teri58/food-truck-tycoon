// Symulator balansu: npm run simulate [minuty]
// Wirtualny gracz gra przyspieszonym czasem na prawdziwym kodzie z src/core.
import { formatMoney, GAME_VERSION } from '../src/core';
import { incomePerSec, runBot } from './bot';

const minutes = Number(process.argv[2] ?? 60);
const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(3)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

console.log(`Food Truck Tycoon ${GAME_VERSION} – symulacja ${minutes} min aktywnej gry\n`);
const result = runBot({ durationSec: minutes * 60 });
for (const e of result.events) console.log(`${fmtTime(e.timeSec)}  ${e.text}`);

console.log('\nPodsumowanie:');
console.log(`  gotówka: ${formatMoney(result.state.cash)}, zarobione łącznie: ${formatMoney(result.state.totalEarned)}`);
console.log(`  przychód: ${formatMoney(incomePerSec(result.state))}/s`);

const target = 120;
const first = result.firstManagerSec;
const ok = first !== null && first < target;
console.log(`\nCel: pierwszy menedżer przed 2. minutą -> ${first === null ? 'brak' : fmtTime(first).trim()} ${ok ? '✅' : '❌'}`);
if (!ok) process.exitCode = 1;
