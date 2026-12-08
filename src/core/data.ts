import stationsJson from '../data/stations.json';
import managersJson from '../data/managers.json';
import stagesJson from '../data/stages.json';
import configJson from '../data/config.json';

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
}

export const STATIONS: readonly StationDef[] = stationsJson;
export const MANAGERS: readonly ManagerDef[] = managersJson;
export const STAGES: readonly StageDef[] = [...stagesJson].sort((a, b) => a.stage - b.stage);
export const CONFIG: GameConfig = configJson;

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
