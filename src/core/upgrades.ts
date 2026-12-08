import { CONFIG, UPGRADES, type UpgradeDef, type UpgradeEffect } from './data';
import type { GameState } from './state';

export function getUpgradeDef(id: string): UpgradeDef {
  const def = UPGRADES.find((u) => u.id === id);
  if (!def) throw new Error(`Nieznane ulepszenie: ${id}`);
  return def;
}

export function upgradeLevel(state: GameState, id: string): number {
  return state.upgrades[id] ?? 0;
}

export function isUpgradeMaxed(state: GameState, id: string): boolean {
  const def = getUpgradeDef(id);
  return def.maxLevel > 0 && upgradeLevel(state, id) >= def.maxLevel;
}

/** Koszt następnego poziomu w gwiazdkach */
export function upgradeCost(state: GameState, id: string): number {
  const def = getUpgradeDef(id);
  return Math.round(def.baseCost * Math.pow(def.growth, upgradeLevel(state, id)));
}

export function buyUpgrade(state: GameState, id: string): boolean {
  if (isUpgradeMaxed(state, id)) return false;
  const cost = upgradeCost(state, id);
  if (state.stars < cost) return false;
  state.stars -= cost;
  state.upgrades[id] = upgradeLevel(state, id) + 1;
  return true;
}

/** Suma efektu danego rodzaju ze wszystkich ulepszeń */
export function upgradeEffect(state: GameState, effect: UpgradeEffect): number {
  return UPGRADES.filter((u) => u.effect === effect).reduce((sum, u) => sum + u.value * upgradeLevel(state, u.id), 0);
}

/** Limit zarobków offline w sekundach (2 h + ulepszenia, maks. 8 h) */
export function offlineCapSec(state: GameState): number {
  return CONFIG.offlineCapSec + upgradeEffect(state, 'offlineHours') * 3600;
}
