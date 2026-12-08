import { ACHIEVEMENTS, type AchievementDef, type StatName } from './data';
import type { GameState } from './state';

export function statValue(state: GameState, stat: StatName): number {
  switch (stat) {
    case 'managers':
      return state.stations.filter((s) => s.hasManager).length;
    case 'stage':
      return state.stats.franchises > 0 ? 3 : state.stage; // po franczyzie etap zostaje „zdobyty”
    case 'maxLevel':
      return Math.max(...state.stations.map((s) => s.level));
    default:
      return state.stats[stat];
  }
}

export function isAchieved(state: GameState, def: AchievementDef): boolean {
  return statValue(state, def.stat) >= def.target;
}

export function isClaimed(state: GameState, id: string): boolean {
  return state.achievementsClaimed.includes(id);
}

export function claimAchievement(state: GameState, id: string): number {
  const def = ACHIEVEMENTS.find((a) => a.id === id);
  if (!def || isClaimed(state, id) || !isAchieved(state, def)) return 0;
  state.achievementsClaimed.push(id);
  state.stars += def.reward;
  return def.reward;
}

export function claimableAchievements(state: GameState): number {
  return ACHIEVEMENTS.filter((a) => !isClaimed(state, a.id) && isAchieved(state, a)).length;
}
