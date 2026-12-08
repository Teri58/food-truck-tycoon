import { describe, expect, it } from 'vitest';
import {
  buyLevels, bulkCost, createState, getStation, getStationDef, hireManager, levelCost,
  maxAffordable, purchaseQuote, tapStation, tick,
} from '../src/core';

const zap = getStationDef('zapiekanki');
const lem = getStationDef('lemoniada');

describe('koszty', () => {
  it('koszt poziomu rośnie wykładniczo: koszt_baz * w^n', () => {
    expect(levelCost(zap, 0)).toBeCloseTo(5);
    expect(levelCost(zap, 1)).toBeCloseTo(5 * 1.07);
    expect(levelCost(zap, 10)).toBeCloseTo(5 * 1.07 ** 10);
  });

  it('koszt hurtowy = suma kosztów pojedynczych poziomów', () => {
    let sum = 0;
    for (let n = 3; n < 13; n++) sum += levelCost(lem, n);
    expect(bulkCost(lem, 3, 10)).toBeCloseTo(sum, 6);
  });

  it('MAX kupuje dokładnie tyle, na ile stać', () => {
    for (const cash of [0, 4.99, 5, 100, 12345, 1e9]) {
      const n = maxAffordable(zap, 1, cash);
      expect(bulkCost(zap, 1, n)).toBeLessThanOrEqual(cash);
      expect(bulkCost(zap, 1, n + 1)).toBeGreaterThan(cash);
    }
  });
});

describe('kupowanie', () => {
  it('x1 / x10 / MAX', () => {
    const s = createState(0);
    s.cash = 1000;
    expect(buyLevels(s, 'zapiekanki', 1)).toBe(1);
    expect(getStation(s, 'zapiekanki').level).toBe(2);
    expect(buyLevels(s, 'zapiekanki', 10)).toBe(10);
    expect(getStation(s, 'zapiekanki').level).toBe(12);
    const expected = purchaseQuote(s, 'zapiekanki', 'max');
    expect(buyLevels(s, 'zapiekanki', 'max')).toBe(expected.count);
    expect(s.cash).toBeGreaterThanOrEqual(0);
    expect(s.cash).toBeLessThan(levelCost(zap, getStation(s, 'zapiekanki').level));
  });

  it('nie da się kupić bez gotówki', () => {
    const s = createState(0);
    s.cash = 10;
    expect(buyLevels(s, 'lemoniada', 1)).toBe(0);
    expect(s.cash).toBe(10);
    expect(getStation(s, 'lemoniada').level).toBe(0);
  });

  it('pierwszy poziom = zakup nowego stanowiska za koszt zakupu', () => {
    const s = createState(0);
    s.cash = 60;
    expect(buyLevels(s, 'lemoniada', 1)).toBe(1);
    expect(s.cash).toBeCloseTo(0);
  });
});

describe('tick', () => {
  it('bez stuknięcia stanowisko stoi', () => {
    const s = createState(0);
    s.cash = 0;
    tick(s, 10);
    expect(s.cash).toBe(0);
  });

  it('stuknięcie daje jeden cykl, potem stop', () => {
    const s = createState(0);
    s.cash = 0;
    expect(tapStation(s, 'zapiekanki')).toBe(true);
    tick(s, 0.5);
    expect(s.cash).toBe(0);
    tick(s, 0.6);
    expect(s.cash).toBe(1);
    tick(s, 10);
    expect(s.cash).toBe(1);
    expect(getStation(s, 'zapiekanki').running).toBe(false);
  });

  it('nie można stuknąć niekupionego stanowiska', () => {
    const s = createState(0);
    expect(tapStation(s, 'frytki')).toBe(false);
  });

  it('menedżer pracuje bez przerwy, także przy dużym kroku czasu', () => {
    const s = createState(0);
    s.cash = 250;
    expect(hireManager(s, 'zapiekanki')).toBe(true);
    expect(s.cash).toBe(0);
    tick(s, 100);
    expect(s.cash).toBe(100);
    for (let i = 0; i < 1000; i++) tick(s, 0.1);
    expect(s.cash).toBeCloseTo(200, 6);
    expect(s.totalEarned).toBeCloseTo(200, 6);
  });

  it('przychód rośnie z poziomem: przychod_baz * n', () => {
    const s = createState(0);
    s.cash = 1e6;
    buyLevels(s, 'lemoniada', 10);
    hireManager(s, 'lemoniada');
    const before = s.cash;
    tick(s, 3);
    expect(s.cash - before).toBeCloseTo(60 * 10);
  });

  it('menedżera nie da się zatrudnić bez stanowiska ani dwa razy', () => {
    const s = createState(0);
    s.cash = 1e9;
    expect(hireManager(s, 'frytki')).toBe(false);
    expect(hireManager(s, 'zapiekanki')).toBe(true);
    expect(hireManager(s, 'zapiekanki')).toBe(false);
  });
});

describe('kamienie milowe', () => {
  it('cykl skraca się o połowę na poziomach 25, 50, 100…', async () => {
    const { cycleTime, nextMilestone } = await import('../src/core');
    expect(cycleTime(lem, 24)).toBe(3);
    expect(cycleTime(lem, 25)).toBe(1.5);
    expect(cycleTime(lem, 50)).toBe(0.75);
    expect(cycleTime(lem, 400)).toBeCloseTo(3 / 64);
    expect(nextMilestone(24)).toBe(25);
    expect(nextMilestone(25)).toBe(50);
    expect(nextMilestone(400)).toBeNull();
  });
});

describe('etapy biznesu', () => {
  it('stanowiska bistra są niedostępne w food trucku', async () => {
    const { expandBusiness, canExpand } = await import('../src/core');
    const s = createState(0);
    s.cash = 1e12;
    expect(buyLevels(s, 'burgery', 1)).toBe(0);
    expect(canExpand(s)).toBe(false);
    s.totalEarned = 2.5e8;
    expect(expandBusiness(s)).toBe(true);
    expect(s.stage).toBe(2);
    expect(buyLevels(s, 'burgery', 1)).toBe(1);
    expect(buyLevels(s, 'pizza', 1)).toBe(0);
  });

  it('nie da się otworzyć restauracji bez wartości firmy, ani przejść dalej niż etap 3', async () => {
    const { expandBusiness } = await import('../src/core');
    const s = createState(0);
    s.totalEarned = 2.5e8;
    expandBusiness(s);
    expect(expandBusiness(s)).toBe(false);
    s.totalEarned = 1e20;
    expect(expandBusiness(s)).toBe(true);
    expect(s.stage).toBe(3);
    expect(expandBusiness(s)).toBe(false);
  });
});

describe('zdarzenia zarobku (dla animacji)', () => {
  it('tick podaje, które stanowisko ile zarobiło', () => {
    const s = createState(0);
    s.cash = 250;
    hireManager(s, 'zapiekanki');
    buyLevels(s, 'lemoniada', 1); // nie stać – bez zmian
    const events: [string, number, boolean][] = [];
    tick(s, 2.5, (id, amount, manual) => events.push([id, amount, manual]));
    expect(events).toEqual([['zapiekanki', 2, false]]);
    tapStation(s, 'zapiekanki'); // menedżer – stuknięcie nic nie zmienia
    const s2 = createState(0);
    tapStation(s2, 'zapiekanki');
    const ev2: [string, number, boolean][] = [];
    tick(s2, 1, (id, amount, manual) => ev2.push([id, amount, manual]));
    expect(ev2).toEqual([['zapiekanki', 1, true]]);
  });
});
