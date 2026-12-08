import stationsJson from '../data/stations.json';
import configJson from '../data/config.json';

export interface StationDef {
  id: string;
  emoji: string;
  /** Koszt zakupu (poziom 0 -> 1). Kolejne poziomy: baseCost * growth^n */
  baseCost: number;
  /** Przychód z jednego cyklu na poziomie 1 */
  baseRevenue: number;
  cycleSec: number;
  growth: number;
  managerCost: number;
  startLevel: number;
}

export interface GameConfig {
  startCash: number;
  offlineCapSec: number;
  autosaveSec: number;
}

export const STATIONS: readonly StationDef[] = stationsJson;
export const CONFIG: GameConfig = configJson;

export function getStationDef(id: string): StationDef {
  const def = STATIONS.find((s) => s.id === id);
  if (!def) throw new Error(`Nieznane stanowisko: ${id}`);
  return def;
}
