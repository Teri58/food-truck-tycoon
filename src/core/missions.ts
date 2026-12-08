import { CONFIG, MISSION_TEMPLATES, STATIONS, type MissionTemplate } from './data';
import { nextMilestone } from './economy';
import { incomePerSec } from './multipliers';
import { randomPick, roundNice, weightedPick } from './random';
import { isStationAvailable } from './actions';
import type { GameState, Mission } from './state';

export interface MissionProgress {
  current: number;
  target: number;
  done: boolean;
}

export function missionProgress(state: GameState, m: Mission): MissionProgress {
  let current = 0;
  switch (m.kind) {
    case 'level':
      current = state.stations.find((s) => s.id === m.station)?.level ?? 0;
      break;
    case 'buyStation':
      current = (state.stations.find((s) => s.id === m.station)?.level ?? 0) > 0 ? 1 : 0;
      break;
    case 'hire':
      current = state.stations.find((s) => s.id === m.station)?.hasManager ? 1 : 0;
      break;
    case 'earn':
      current = state.stats.lifetimeEarned - m.base;
      break;
    case 'rushOrders':
      current = state.stats.rushOrders - m.base;
      break;
    case 'special':
      current = state.stats.specialOrders - m.base;
      break;
  }
  return { current: Math.min(current, m.target), target: m.target, done: current >= m.target };
}

/** Losuje nową misję pasującą do sytuacji gracza (nie powtarza aktywnych). */
function generateMission(state: GameState): Mission | null {
  const busy = (kind: string, station?: string) => state.missions.some((m) => m.kind === kind && m.station === station);
  const owned = state.stations.filter((s) => s.level > 0 && isStationAvailable(state, s.id));
  const options: { tpl: MissionTemplate; make: () => Omit<Mission, 'id' | 'reward'> | null; weight: number }[] = [];

  for (const tpl of MISSION_TEMPLATES) {
    let make: () => Omit<Mission, 'id' | 'reward'> | null = () => null;
    switch (tpl.kind) {
      case 'level': {
        const candidates = owned.filter((s) => !busy('level', s.id));
        if (!candidates.length) continue;
        make = () => {
          const st = randomPick(state, candidates);
          const milestone = nextMilestone(st.level);
          const target = milestone !== null && milestone - st.level <= 40 ? milestone : Math.ceil((st.level + 15) / 5) * 5;
          return { kind: 'level', station: st.id, target, base: 0 };
        };
        break;
      }
      case 'buyStation': {
        const next = STATIONS.find((d) => d.stage <= state.stage && state.stations.find((s) => s.id === d.id)!.level === 0);
        if (!next || busy('buyStation', next.id)) continue;
        make = () => ({ kind: 'buyStation', station: next.id, target: 1, base: 0 });
        break;
      }
      case 'hire': {
        const candidates = owned.filter((s) => !s.hasManager && !busy('hire', s.id));
        if (!candidates.length) continue;
        // Najtańszy menedżer – realny cel
        const st = candidates[0];
        make = () => ({ kind: 'hire', station: st.id, target: 1, base: 0 });
        break;
      }
      case 'earn': {
        if (busy('earn')) continue;
        make = () => ({
          kind: 'earn',
          target: roundNice(Math.max(100, incomePerSec(state) * (tpl.incomeSec ?? 180))),
          base: state.stats.lifetimeEarned,
        });
        break;
      }
      case 'rushOrders':
        if (busy('rushOrders') || owned.length === 0) continue;
        make = () => ({ kind: 'rushOrders', target: tpl.target ?? 10, base: state.stats.rushOrders });
        break;
      case 'special':
        if (busy('special') || owned.length === 0) continue;
        make = () => ({ kind: 'special', target: tpl.target ?? 1, base: state.stats.specialOrders });
        break;
    }
    options.push({ tpl, make, weight: tpl.weight });
  }

  const choice = weightedPick(state, options);
  const body = choice?.make();
  if (!choice || !body) return null;
  return { ...body, id: ++state.missionSeq, reward: choice.tpl.reward };
}

/** Uzupełnia listę do 3 aktywnych misji. */
export function refillMissions(state: GameState): void {
  for (let guard = 0; state.missions.length < CONFIG.missions.active && guard < 10; guard++) {
    const m = generateMission(state);
    if (m) state.missions.push(m);
  }
}

/** Odbiór nagrody za misję. Zwraca liczbę gwiazdek (0 = misja niegotowa). */
export function claimMission(state: GameState, id: number): number {
  const m = state.missions.find((x) => x.id === id);
  if (!m || !missionProgress(state, m).done) return 0;
  state.missions = state.missions.filter((x) => x.id !== id);
  state.stars += m.reward;
  state.stats.missionsDone += 1;
  refillMissions(state);
  return m.reward;
}

export function claimableMissions(state: GameState): number {
  return state.missions.filter((m) => missionProgress(state, m).done).length;
}
