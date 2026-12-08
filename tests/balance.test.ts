import { describe, expect, it } from 'vitest';
import { runBot, TYPICAL_PLAYER } from '../tools/bot';

// Cele balansu z docs/GDD.md (sekcja Ekonomia). Liczone dla kilku dni (inne danie dnia na starcie).
const DAYS = [0, 1, 2, 3, 4];

describe('balans (symulator)', () => {
  it('pierwszy menedżer w ciągu 2 minut', () => {
    for (const d of DAYS) expect(runBot({ durationSec: 180, dayOffset: d }).firstManagerSec!).toBeLessThan(120);
  });

  it('cel spełniony także dla wolniej stukającego gracza (reakcja 1 s)', () => {
    expect(runBot({ durationSec: 180, reactionSec: 1 }).firstManagerSec!).toBeLessThan(120);
  });

  it('bistro po ok. 1 godzinie aktywnej gry (45–75 min)', () => {
    for (const d of DAYS) {
      const r = runBot({ durationSec: 80 * 60, dt: 0.25, dayOffset: d });
      expect(r.stageTimes[2]).toBeGreaterThanOrEqual(45 * 60);
      expect(r.stageTimes[2]).toBeLessThanOrEqual(75 * 60);
    }
  });

  it('da się dojść do restauracji i kupić wszystkie 8 stanowisk', () => {
    const r = runBot({ durationSec: 4 * 3600, dt: 0.5 });
    expect(r.stageTimes[3]).toBeDefined();
    expect(Object.keys(r.stationTimes)).toHaveLength(8);
  });

  it('pierwsza franczyza po 1–2 dniach, potem powrót min. 2× szybciej', () => {
    for (const d of [0, 1]) {
      const r = runBot({ durationSec: 7 * 86400, dt: 0.25, sessions: TYPICAL_PLAYER, franchise: true, dayOffset: d });
      expect(r.franchiseTimes[0]).toBeGreaterThanOrEqual(86400);
      expect(r.franchiseTimes[0]).toBeLessThanOrEqual(2 * 86400);
      expect(r.catchUpTimes.length).toBeGreaterThan(0);
      r.catchUpTimes.forEach((c, i) => {
        const run = r.franchiseTimes[i] - (i === 0 ? 0 : r.franchiseTimes[i - 1]);
        expect(run / c).toBeGreaterThanOrEqual(2);
      });
    }
  }, 30_000);
});
