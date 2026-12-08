import { describe, expect, it } from 'vitest';
import {
  applyElapsedTime, buyLevels, CONFIG, createState, deserialize, getStation, hireManager,
  markSeen, serialize, STATIONS,
} from '../src/core';

describe('zapis', () => {
  it('zapis i odczyt dają ten sam stan', () => {
    const s = createState(1000);
    s.cash = 5000;
    buyLevels(s, 'lemoniada', 10);
    hireManager(s, 'zapiekanki');
    const loaded = deserialize(serialize(s), 2000);
    expect(loaded).toEqual(s);
  });

  it('uszkodzony lub pusty zapis -> null (nowa gra)', () => {
    expect(deserialize(null, 0)).toBeNull();
    expect(deserialize('', 0)).toBeNull();
    expect(deserialize('{nie json', 0)).toBeNull();
    expect(deserialize('{"version":999,"state":{}}', 0)).toBeNull();
  });

  it('brakujące pola i stanowiska są uzupełniane', () => {
    const loaded = deserialize(JSON.stringify({ version: 1, state: { cash: 42, stations: [{ id: 'zapiekanki', level: 7 }] } }), 0)!;
    expect(loaded.cash).toBe(42);
    expect(loaded.stations).toHaveLength(STATIONS.length);
    expect(getStation(loaded, 'zapiekanki').level).toBe(7);
    expect(getStation(loaded, 'lemoniada').level).toBe(0);
  });
});

describe('zarobki offline', () => {
  it('liczą się tą samą drogą co gra (menedżer pracuje)', () => {
    const s = createState(0);
    s.cash = 250;
    hireManager(s, 'zapiekanki');
    const r = applyElapsedTime(s, 600_000); // 10 minut
    expect(r.seconds).toBe(600);
    expect(r.earned).toBe(600);
    expect(s.cash).toBe(600);
  });

  it('bez menedżera offline nic nie leci', () => {
    const s = createState(0);
    s.cash = 0;
    expect(applyElapsedTime(s, 3_600_000).earned).toBe(0);
  });

  it('limit 2 godziny', () => {
    const s = createState(0);
    s.cash = 250;
    hireManager(s, 'zapiekanki');
    const r = applyElapsedTime(s, 10 * 3600 * 1000);
    expect(r.awaySeconds).toBe(36000);
    expect(r.seconds).toBe(CONFIG.offlineCapSec);
    expect(r.earned).toBe(7200);
  });

  it('cofnięcie zegara nie daje zarobków (ani tam, ani z powrotem)', () => {
    const s = createState(0);
    s.cash = 250;
    hireManager(s, 'zapiekanki');
    markSeen(s, 1_000_000); // gracz grał do t=1000 s
    expect(applyElapsedTime(s, 0).earned).toBe(0); // zegar cofnięty
    expect(applyElapsedTime(s, 1_000_000).earned).toBe(0); // zegar przywrócony
    expect(applyElapsedTime(s, 1_060_000).earned).toBe(60); // minęła prawdziwa minuta
  });
});

describe('migracje zapisu', () => {
  it('zapis z wersji 1 (Etap 1) wczytuje się jako food truck', () => {
    const v1 = JSON.stringify({ version: 1, state: { cash: 500, totalEarned: 900, stations: [{ id: 'lemoniada', level: 3 }] } });
    const loaded = deserialize(v1, 0)!;
    expect(loaded.stage).toBe(1);
    expect(loaded.cash).toBe(500);
    expect(getStation(loaded, 'lemoniada').level).toBe(3);
    expect(getStation(loaded, 'sushi').level).toBe(0);
  });
});

describe('migracja v2 -> v3', () => {
  it('zapis z Etapu 2 dostaje gwiazdki, misje itd., postęp zostaje', () => {
    const v2 = JSON.stringify({ version: 2, state: { cash: 5, totalEarned: 777, stage: 2, stations: [{ id: 'burgery', level: 4, hasManager: true }] } });
    const s = deserialize(v2, 0)!;
    expect(s.stage).toBe(2);
    expect(getStation(s, 'burgery').level).toBe(4);
    expect(s.stars).toBe(0);
    expect(s.reputation).toBe(0);
    expect(s.stats.lifetimeEarned).toBe(777);
    expect(s.stats.rushOrders).toBe(0);
    expect(s.missions).toEqual([]);
    expect(s.rush.availableUntil).toBeNull();
  });
});
