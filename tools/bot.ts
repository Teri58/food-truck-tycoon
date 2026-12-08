// Wirtualny gracz do symulatora balansu (używany przez tools/simulate.ts i testy).
// Gra na prawdziwym kodzie z src/core – te same zasady co w grze.
import {
  ACHIEVEMENTS, CONFIG, STATIONS, UPGRADES, acceptOrder, buyLevels, buyUpgrade, bulkCost, canExpand, canFranchise,
  canHireManager, claimAchievement, claimMission, claimOrder, createState, expandBusiness, franchise,
  franchiseBoost, getStageDef, getStationDef, hireManager, incomePerSec, isRushAvailable, isStationAvailable,
  isUpgradeMaxed, managerCost, offlineCapSec, refillMissions, revenuePerSec, serveRushOrder, startRush,
  tapStation, tick, updateDailyDish, upgradeCost, type GameState,
} from '../src/core';

export interface SessionPlan {
  /** Ile sekund trwa jedna sesja aktywnej gry */
  activeSec: number;
  /** Przerwa między sesjami w dzień (s) */
  gapSec: number;
  /** Ile sesji dziennie; po ostatniej – noc */
  perDay: number;
  /** Długość nocy (s) */
  nightSec: number;
}

export interface BotOptions {
  /** Ile sekund symulować (czas „zegarowy”, łącznie z przerwami) */
  durationSec: number;
  /** Krok zegara w trakcie aktywnej gry */
  dt?: number;
  /** Opóźnienie gracza przy ponownym stuknięciu stanowiska bez menedżera */
  reactionSec?: number;
  /** Jak często gracz podejmuje decyzje zakupowe (s) */
  decideEverySec?: number;
  /** Bez planu sesji = ciągła, aktywna gra */
  sessions?: SessionPlan;
  /** Czy gracz robi franczyzę, gdy gra ją poleca */
  franchise?: boolean;
  /** Czy gracz bierze udział w godzinach szczytu, zamówieniach i misjach */
  activeFeatures?: boolean;
  /** Przy jakim wzroście zarobków gracz sprzedaje firmę (domyślnie: jak poleca gra) */
  franchiseAtBoost?: number;
  /** Przesunięcie kalendarza (dni) – inne danie dnia na starcie */
  dayOffset?: number;
}

export interface BotEvent {
  timeSec: number;
  kind: 'station' | 'manager' | 'stage' | 'franchise' | 'snapshot';
  id?: string;
  text: string;
}

export interface BotResult {
  state: GameState;
  events: BotEvent[];
  firstManagerSec: number | null;
  managerTimes: Record<string, number>;
  stationTimes: Record<string, number>;
  /** Kiedy (pierwszy raz) otwarto etap biznesu (2 = bistro, 3 = restauracja) */
  stageTimes: Record<number, number>;
  /** Kiedy zrobiono kolejne franczyzy i ile trwał każdy „przebieg” */
  franchiseTimes: number[];
  /** Ile czasu zajęło dojście do wartości firmy z poprzedniego przebiegu (po każdej franczyzie) */
  catchUpTimes: number[];
  runValues: number[];
  stars: number;
}

/** Przychód/s przy ciągłej pracy (do oceny opłacalności zakupów) */
export function botIncome(state: GameState): number {
  return incomePerSec(state);
}

/** Najlepszy zakup: najkrótszy czas „uzbieraj + zwróć się” dla jednego poziomu. */
function bestUpgrade(state: GameState): { id: string; cost: number } | null {
  const income = Math.max(botIncome(state), 0.1);
  let best: { id: string; cost: number; payback: number } | null = null;
  for (const st of state.stations) {
    if (!isStationAvailable(state, st.id)) continue;
    const def = getStationDef(st.id);
    const cost = bulkCost(def, st.level, 1);
    const gain = revenuePerSec(def, st.level + 1) - revenuePerSec(def, st.level);
    const payback = Math.max(0, cost - state.cash) / income + cost / gain;
    if (!best || payback < best.payback) best = { id: st.id, cost, payback };
  }
  return best;
}

export function runBot(opts: BotOptions): BotResult {
  const dt = opts.dt ?? 0.1;
  const reaction = opts.reactionSec ?? 0.5;
  const decideEvery = opts.decideEverySec ?? 1;
  const active = opts.activeFeatures ?? true;
  const state = createState(0);
  refillMissions(state);
  const events: BotEvent[] = [];
  const managerTimes: Record<string, number> = {};
  const stationTimes: Record<string, number> = {};
  const stageTimes: Record<number, number> = {};
  const franchiseTimes: number[] = [];
  const catchUpTimes: number[] = [];
  const runValues: number[] = [];
  const idleFor: Record<string, number> = {};
  let runStart = 0;
  let prevRunValue = 0;
  let caughtUp = true;
  let nextDecision = 0;
  let nextSnapshot = 60;
  let nextServe = 0;

  for (const st of state.stations) if (st.level > 0) stationTimes[st.id] = 0;

  const log = (t: number, kind: BotEvent['kind'], text: string, id?: string) => events.push({ timeSec: t, kind, text, id });

  const decide = (t: number) => {
    updateDailyDish(state, `d${Math.floor(t / 86400) + (opts.dayOffset ?? 0)}`);
    if (canExpand(state)) {
      expandBusiness(state);
      if (stageTimes[state.stage] === undefined) stageTimes[state.stage] = t;
      log(t, 'stage', `=== nowy etap: ${getStageDef(state.stage)?.id} ===`);
    }
    if (active) {
      for (const m of [...state.missions]) claimMission(state, m.id);
      for (const a of ACHIEVEMENTS) claimAchievement(state, a.id);
      if (state.specialOrder?.status === 'offer') acceptOrder(state);
      if (state.specialOrder?.status === 'done') claimOrder(state);
      if (isRushAvailable(state)) startRush(state);
      // Gwiazdki: najtańsze dostępne ulepszenie
      for (let guard = 0; guard < 50; guard++) {
        const options = UPGRADES.filter((u) => !isUpgradeMaxed(state, u.id)).sort((a, b) => upgradeCost(state, a.id) - upgradeCost(state, b.id));
        if (!options.length || !buyUpgrade(state, options[0].id)) break;
      }
    }
    if (opts.franchise && canFranchise(state) && franchiseBoost(state) >= (opts.franchiseAtBoost ?? CONFIG.franchise.recommendedBoost)) {
      runValues.push(state.totalEarned);
      prevRunValue = state.totalEarned;
      const gain = franchise(state);
      franchiseTimes.push(t);
      log(t, 'franchise', `=== FRANCZYZA: +${gain} reputacji (razem ${state.reputation}), przebieg ${(t - runStart) / 3600 | 0} h ===`);
      runStart = t;
      caughtUp = false;
      return;
    }
    for (let guard = 0; guard < 20000; guard++) {
      // Cel oszczędzania: najtańszy menedżer, jeśli uzbieramy go w minutę; inaczej najlepsze ulepszenie
      const managers = state.stations
        .filter((st) => st.level > 0 && !st.hasManager)
        .map((st) => ({ id: st.id, cost: managerCost(st.id) }))
        .sort((a, b) => a.cost - b.cost);
      const cheapest = managers[0];
      if (cheapest && cheapest.cost <= Math.max(botIncome(state), 1) * 60) {
        if (canHireManager(state, cheapest.id)) {
          hireManager(state, cheapest.id);
          if (managerTimes[cheapest.id] === undefined) {
            managerTimes[cheapest.id] = t;
            log(t, 'manager', `menedżer: ${cheapest.id}`);
          }
          continue;
        }
        break;
      }
      const up = bestUpgrade(state);
      if (!up || up.cost > state.cash) break;
      const st = state.stations.find((s) => s.id === up.id)!;
      const wasOwned = st.level > 0;
      buyLevels(state, up.id, 1);
      if (!wasOwned && stationTimes[up.id] === undefined) {
        stationTimes[up.id] = t;
        log(t, 'station', `nowe stanowisko: ${up.id}`);
      }
    }
  };

  const plan = opts.sessions;
  let t = 0;
  let sessionLeft = plan ? plan.activeSec : Infinity;
  let sessionsToday = 0;

  while (t < opts.durationSec) {
    if (sessionLeft <= 0 && plan) {
      // Przerwa: gra liczy czas offline (z limitem), jak po powrocie do aplikacji
      sessionsToday += 1;
      const gap = sessionsToday >= plan.perDay ? plan.nightSec : plan.gapSec;
      if (sessionsToday >= plan.perDay) sessionsToday = 0;
      const offline = Math.min(gap, offlineCapSec(state));
      for (let done = 0; done < offline; done += 300) {
        tick(state, Math.min(300, offline - done));
        if (!caughtUp && state.totalEarned >= prevRunValue) {
          caughtUp = true;
          catchUpTimes.push(t + done + 300 - runStart);
        }
      }
      t += gap;
      sessionLeft = plan.activeSec;
      nextDecision = t;
      continue;
    }

    // Stukanie w stanowiska bez menedżera
    for (const st of state.stations) {
      if (st.level <= 0 || st.hasManager || st.running) continue;
      idleFor[st.id] = (idleFor[st.id] ?? 0) + dt;
      if (idleFor[st.id] >= reaction) {
        tapStation(state, st.id);
        idleFor[st.id] = 0;
      }
    }
    // Godzina szczytu: gracz stuka zamówienia (ok. 2 na sekundę)
    if (active && state.rush.activeUntil !== null && t >= nextServe && state.rush.pending.length) {
      serveRushOrder(state, state.rush.pending[0]);
      nextServe = t + 0.5;
    }
    if (t >= nextDecision) {
      nextDecision = t + decideEvery;
      decide(t);
    }

    tick(state, dt);
    t += dt;
    sessionLeft -= dt;

    if (!caughtUp && state.totalEarned >= prevRunValue) {
      caughtUp = true;
      catchUpTimes.push(t - runStart);
    }

    if (t >= nextSnapshot) {
      nextSnapshot += nextSnapshot < 600 ? 60 : nextSnapshot < 7200 ? 600 : nextSnapshot < 86400 ? 3600 : 6 * 3600;
      const levels = state.stations.map((s) => s.level).join('/');
      events.push({
        timeSec: t,
        kind: 'snapshot',
        text: `${Math.round(botIncome(state)).toExponential(2)}/s | wartość ${state.totalEarned.toExponential(2)} | ⭐${state.stars} | poziomy ${levels}`,
      });
    }
  }

  const firstManagerSec = Object.values(managerTimes).length ? Math.min(...Object.values(managerTimes)) : null;
  return { state, events, firstManagerSec, managerTimes, stationTimes, stageTimes, franchiseTimes, catchUpTimes, runValues, stars: state.stars };
}

export const STATION_IDS = STATIONS.map((s) => s.id);

/** Typowy gracz: 8 sesji po 5 minut co 2 godziny, potem noc (8 h) */
export const TYPICAL_PLAYER: SessionPlan = { activeSec: 300, gapSec: 7200, perDay: 8, nightSec: 8 * 3600 };
