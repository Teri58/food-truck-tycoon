import { describe, expect, it } from 'vitest';
import { runBot } from '../tools/bot';

// Cele balansu z docs/GDD.md (sekcja Ekonomia). Kolejne cele dojdą w Etapach 2–3.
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

  it('wszystkie 3 stanowiska kupione w ciągu 10 minut', () => {
    const r = runBot({ durationSec: 600 });
    expect(Object.keys(r.stationTimes)).toHaveLength(3);
  });
});
