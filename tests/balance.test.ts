import { describe, expect, it } from 'vitest';
import { runBot } from '../tools/bot';

// Cele balansu z docs/GDD.md (sekcja Ekonomia). Cele franczyzy dojdą w Etapie 3.
describe('balans (symulator)', () => {
  it('pierwszy menedżer w ciągu 2 minut', () => {
    const r = runBot({ durationSec: 180 });
    expect(r.firstManagerSec).not.toBeNull();
    expect(r.firstManagerSec!).toBeLessThan(120);
  });

  it('cel spełniony także dla wolniej stukającego gracza (reakcja 1 s)', () => {
    const r = runBot({ durationSec: 180, reactionSec: 1 });
    expect(r.firstManagerSec!).toBeLessThan(120);
  });

  it('bistro po ok. 1 godzinie aktywnej gry (45–75 min)', () => {
    const r = runBot({ durationSec: 80 * 60, dt: 0.25 });
    expect(r.stageTimes[2]).toBeGreaterThan(45 * 60);
    expect(r.stageTimes[2]).toBeLessThan(75 * 60);
  });

  it('da się dojść do restauracji i kupić wszystkie 8 stanowisk', () => {
    const r = runBot({ durationSec: 6 * 3600, dt: 1 });
    expect(r.stageTimes[3]).toBeDefined();
    expect(Object.keys(r.stationTimes)).toHaveLength(8);
  });
});
