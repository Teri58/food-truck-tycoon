import stationsJson from '../data/stations.json';
import managersJson from '../data/managers.json';
import stagesJson from '../data/stages.json';
import configJson from '../data/config.json';
import upgradesJson from '../data/upgrades.json';
import missionsJson from '../data/missions.json';
import achievementsJson from '../data/achievements.json';

export interface StationDef {
  id: string;
  /** Etap biznesu, od którego stanowisko jest dostępne (1 truck, 2 bistro, 3 restauracja) */
  stage: number;
  emoji: string;
  /** Koszt zakupu (poziom 0 -> 1). Kolejne poziomy: baseCost * growth^n */
  baseCost: number;
  /** Przychód z jednego cyklu na poziomie 1 */
  baseRevenue: number;
  cycleSec: number;
  growth: number;
  startLevel: number;
}

export interface ManagerDef {
  id: string;
  station: string;
  /** Tymczasowy portret (emoji); rysunki SVG w Etapie 4 */
  portrait: string;
  cost: number;
}

export interface StageDef {
  id: string;
  stage: number;
  emoji: string;
  /** Wartość firmy potrzebna do otwarcia etapu */
  unlockValue: number;
}

export interface GameConfig {
  startCash: number;
  offlineCapSec: number;
  autosaveSec: number;
  /** Poziomy, na których cykl stanowiska skraca się o połowę */
  milestones: number[];
  rush: {
    firstAtSec: number;
    intervalSec: number;
    jitterSec: number;
    /** Jak długo czeka przycisk „Godzina szczytu!”, zanim przepadnie (bez kary) */
    availableSec: number;
    durationSec: number;
    ordersPerSec: number;
    maxPending: number;
    /** Zamówienie jest warte tyle sekund przychodu… */
    orderIncomeSec: number;
    /** …razy ten mnożnik (x3 z GDD) */
    multiplier: number;
  };
  specialOrder: {
    firstAtSec: number;
    intervalSec: number;
    offerSec: number;
    durationSec: number;
    /** Jaką część możliwej produkcji w czasie zamówienia trzeba wykonać (losowo z przedziału) */
    fillMin: number;
    fillMax: number;
    /** Dodatkowy mnożnik dla stanowisk bez menedżera (trzeba stukać) */
    manualFill: number;
    rewardStars: number;
    events: string[];
  };
  dailyDish: { multiplier: number };
  /** recommendedBoost: od jakiego wzrostu zarobków gra poleca sprzedaż firmy */
  franchise: { minValue: number; divisor: number; bonusPerPoint: number; recommendedBoost: number };
  missions: { active: number };
}

export type UpgradeEffect = 'income' | 'offlineHours' | 'rushBonus' | 'orderStars';

export interface UpgradeDef {
  id: string;
  emoji: string;
  effect: UpgradeEffect;
  /** Siła efektu na poziom */
  value: number;
  baseCost: number;
  growth: number;
  /** 0 = bez limitu */
  maxLevel: number;
}

export type MissionKind = 'level' | 'buyStation' | 'hire' | 'earn' | 'rushOrders' | 'special';

export interface MissionTemplate {
  kind: MissionKind;
  weight: number;
  reward: number;
  incomeSec?: number;
  target?: number;
}

export type StatName =
  | 'managers' | 'lifetimeEarned' | 'stage' | 'maxLevel' | 'rushes' | 'rushOrders'
  | 'specialOrders' | 'missionsDone' | 'franchises';

export interface AchievementDef {
  id: string;
  emoji: string;
  stat: StatName;
  target: number;
  reward: number;
}

export const STATIONS: readonly StationDef[] = stationsJson;
export const MANAGERS: readonly ManagerDef[] = managersJson;
export const STAGES: readonly StageDef[] = [...stagesJson].sort((a, b) => a.stage - b.stage);
export const CONFIG: GameConfig = configJson;
export const UPGRADES: readonly UpgradeDef[] = upgradesJson as UpgradeDef[];
export const MISSION_TEMPLATES: readonly MissionTemplate[] = missionsJson as MissionTemplate[];
export const ACHIEVEMENTS: readonly AchievementDef[] = achievementsJson as AchievementDef[];

export function getStationDef(id: string): StationDef {
  const def = STATIONS.find((s) => s.id === id);
  if (!def) throw new Error(`Nieznane stanowisko: ${id}`);
  return def;
}

export function getManagerForStation(stationId: string): ManagerDef {
  const def = MANAGERS.find((m) => m.station === stationId);
  if (!def) throw new Error(`Brak menedżera dla stanowiska: ${stationId}`);
  return def;
}

export function getStageDef(stage: number): StageDef | undefined {
  return STAGES.find((s) => s.stage === stage);
}
