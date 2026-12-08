import { describe, expect, it } from 'vitest';
import {
  ACHIEVEMENTS, CONFIG, acceptOrder, buyLevels, buyUpgrade, canFranchise, claimAchievement, claimMission,
  claimOrder, createState, declineOrder, forceOrder, franchise, franchiseBoost, getStation, globalMultiplier,
  hireManager, incomePerSec, isRushActive, isRushAvailable, missionProgress, offlineCapSec, refillMissions,
  reputationGain, rushOrderValue, serveRushOrder, startRush, stationCycleRevenue, tick, updateDailyDish,
  upgradeCost, type GameState,
} from '../src/core';

function withManager(): GameState {
  const s = createState(0);
  s.cash = 250;
  hireManager(s, 'zapiekanki');
  return s;
}

describe('godzina szczytu', () => {
  it('pojawia się po czasie, czeka, a nieużyta przepada bez kary', () => {
    const s = withManager();
    tick(s, CONFIG.rush.firstAtSec + 1);
    expect(isRushAvailable(s)).toBe(true);
    const cash = s.cash;
    tick(s, CONFIG.rush.availableSec + 1);
    expect(isRushAvailable(s)).toBe(false);
    expect(s.cash).toBeGreaterThanOrEqual(cash); // nic nie stracono
    expect(s.rush.nextAt).toBeGreaterThan(s.playTimeSec);
  });

  it('stukanie zamówień daje x3 sekundy przychodu, a po 30 s koniec', () => {
    const s = withManager();
    tick(s, CONFIG.rush.firstAtSec + 1);
    expect(startRush(s)).toBe(true);
    expect(isRushActive(s)).toBe(true);
    tick(s, 2);
    expect(s.rush.pending.length).toBeGreaterThan(0);
    const value = rushOrderValue(s);
    expect(value).toBeCloseTo(incomePerSec(s) * CONFIG.rush.orderIncomeSec * 3);
    const before = s.cash;
    expect(serveRushOrder(s, s.rush.pending[0])).toBeCloseTo(value);
    expect(s.cash - before).toBeCloseTo(value);
    expect(serveRushOrder(s, 99999)).toBe(0);
    expect(s.rush.pending.length).toBeLessThanOrEqual(CONFIG.rush.maxPending);
    tick(s, CONFIG.rush.durationSec);
    expect(isRushActive(s)).toBe(false);
    expect(s.stats.rushes).toBe(1);
    expect(s.stats.rushOrders).toBe(1);
  });
});

describe('zamówienie specjalne', () => {
  it('przyjęcie, wykonanie w czasie i nagroda w gwiazdkach', () => {
    const s = withManager();
    forceOrder(s);
    expect(s.specialOrder?.status).toBe('offer');
    expect(s.specialOrder!.items[0].station).toBe('zapiekanki');
    acceptOrder(s);
    tick(s, CONFIG.specialOrder.durationSec - 1);
    expect(s.specialOrder?.status).toBe('done');
    const reward = s.specialOrder!.reward;
    expect(claimOrder(s)).toBe(reward);
    expect(s.stars).toBe(reward);
    expect(s.stats.specialOrders).toBe(1);
  });

  it('niewykonane w terminie przepada', () => {
    const s = withManager();
    forceOrder(s);
    acceptOrder(s);
    s.specialOrder!.items[0].qty = 1e9;
    tick(s, CONFIG.specialOrder.durationSec + 1);
    expect(s.specialOrder).toBeNull();
    expect(s.stars).toBe(0);
  });

  it('można odrzucić ofertę', () => {
    const s = withManager();
    forceOrder(s);
    expect(declineOrder(s)).toBe(true);
    expect(s.specialOrder).toBeNull();
  });
});

describe('danie dnia', () => {
  it('ten sam dzień = to samo danie, x2 przychodu tego stanowiska', () => {
    const s = createState(0);
    updateDailyDish(s, '2026-12-08');
    const first = s.dailyDish!.station;
    expect(updateDailyDish(s, '2026-12-08')).toBe(false);
    expect(s.dailyDish!.station).toBe(first);
    expect(updateDailyDish(s, '2026-12-09')).toBe(true);
    s.cash = 1e9;
    const id = s.dailyDish!.station;
    buyLevels(s, id, 1);
    const withDish = stationCycleRevenue(s, id);
    s.dailyDish = null;
    expect(withDish).toBeCloseTo(stationCycleRevenue(s, id) * 2);
  });

  it('wybiera tylko stanowiska z otwartego etapu', () => {
    for (let d = 1; d <= 28; d++) {
      const s = createState(0);
      updateDailyDish(s, `2026-02-${String(d).padStart(2, '0')}`);
      expect(['zapiekanki', 'lemoniada', 'frytki']).toContain(s.dailyDish!.station);
    }
  });
});

describe('misje', () => {
  it('zawsze 3 aktywne, odbiór daje gwiazdki i nową misję', () => {
    const s = createState(0);
    refillMissions(s);
    expect(s.missions).toHaveLength(3);
    const m = s.missions[0];
    expect(claimMission(s, m.id)).toBe(0); // jeszcze niewykonana
    // Wykonujemy na siłę
    s.cash = 1e15;
    s.stats.lifetimeEarned = 1e15;
    s.stats.rushOrders = 1000;
    s.stats.specialOrders = 1000;
    for (const st of s.stations.filter((x) => x.id !== 'pizza' && x.id !== 'sushi')) {
      if (st.level === 0) buyLevels(s, st.id, 1);
    }
    buyLevels(s, 'zapiekanki', 'max');
    buyLevels(s, 'lemoniada', 'max');
    buyLevels(s, 'frytki', 'max');
    for (const st of s.stations) hireManager(s, st.id);
    const done = s.missions.filter((x) => missionProgress(s, x).done);
    expect(done.length).toBeGreaterThan(0);
    const stars = claimMission(s, done[0].id);
    expect(stars).toBeGreaterThan(0);
    expect(s.stars).toBe(stars);
    expect(s.missions).toHaveLength(3);
    expect(s.stats.missionsDone).toBe(1);
  });
});

describe('osiągnięcia', () => {
  it('jednorazowa nagroda po spełnieniu warunku', () => {
    const s = withManager();
    const first = ACHIEVEMENTS.find((a) => a.id === 'firstManager')!;
    expect(claimAchievement(s, 'firstManager')).toBe(first.reward);
    expect(claimAchievement(s, 'firstManager')).toBe(0);
    expect(claimAchievement(s, 'managers8')).toBe(0);
  });
});

describe('ulepszenia za gwiazdki', () => {
  it('składniki: +10% zarobków; dłuższa zmiana: limit offline +1 h; koszt rośnie', () => {
    const s = createState(0);
    s.stars = 1000;
    const cost0 = upgradeCost(s, 'ingredients');
    expect(buyUpgrade(s, 'ingredients')).toBe(true);
    expect(s.stars).toBe(1000 - cost0);
    expect(upgradeCost(s, 'ingredients')).toBeGreaterThan(cost0);
    expect(globalMultiplier(s)).toBeCloseTo(1.1);
    buyUpgrade(s, 'longShift');
    expect(offlineCapSec(s)).toBe(3 * 3600);
    for (let i = 0; i < 10; i++) buyUpgrade(s, 'longShift');
    expect(offlineCapSec(s)).toBe(8 * 3600); // maks. 8 h z GDD
  });

  it('bez gwiazdek nie da się kupić', () => {
    const s = createState(0);
    expect(buyUpgrade(s, 'ingredients')).toBe(false);
  });
});

describe('franczyza', () => {
  it('reputacja = ⌊√(Z / dzielnik)⌋, każdy punkt +2% zarobków', () => {
    const s = createState(0);
    s.totalEarned = CONFIG.franchise.minValue;
    expect(reputationGain(s)).toBe(Math.floor(Math.sqrt(CONFIG.franchise.minValue / CONFIG.franchise.divisor)));
    expect(franchiseBoost(s)).toBeCloseTo(1 + 0.02 * reputationGain(s));
  });

  it('niedostępna przed progiem', () => {
    const s = createState(0);
    s.totalEarned = CONFIG.franchise.minValue - 1;
    expect(canFranchise(s)).toBe(false);
    expect(franchise(s)).toBe(0);
  });

  it('traci się gotówkę, poziomy i etap; zostają menedżerowie, gwiazdki, ulepszenia', () => {
    const s = withManager();
    s.cash = 1e12;
    buyLevels(s, 'zapiekanki', 100);
    s.stage = 3;
    s.stars = 7;
    s.upgrades.ingredients = 2;
    s.totalEarned = CONFIG.franchise.minValue * 4;
    s.stats.lifetimeEarned = s.totalEarned;
    const gain = franchise(s);
    expect(gain).toBeGreaterThan(0);
    expect(s.reputation).toBe(gain);
    expect(s.cash).toBe(CONFIG.startCash);
    expect(s.totalEarned).toBe(0);
    expect(s.stage).toBe(1);
    expect(getStation(s, 'zapiekanki').level).toBe(1);
    expect(getStation(s, 'zapiekanki').hasManager).toBe(true);
    expect(s.stars).toBe(7);
    expect(s.upgrades.ingredients).toBe(2);
    expect(s.stats.lifetimeEarned).toBe(CONFIG.franchise.minValue * 4);
    expect(globalMultiplier(s)).toBeCloseTo((1 + 0.02 * gain) * 1.2);
  });
});
