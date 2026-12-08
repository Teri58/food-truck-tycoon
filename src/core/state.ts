import { CONFIG, STATIONS, type MissionKind } from './data';

export interface StationState {
  id: string;
  level: number;
  /** Postęp bieżącego cyklu w sekundach */
  progress: number;
  /** Czy cykl trwa (bez menedżera gracz musi go uruchomić stuknięciem) */
  running: boolean;
  hasManager: boolean;
}

export interface Mission {
  id: number;
  kind: MissionKind;
  station?: string;
  target: number;
  /** Stan licznika w chwili przyjęcia misji (dla misji „zarób X”, „obsłuż X zamówień”) */
  base: number;
  reward: number;
}

export interface RushState {
  /** Kiedy (czas gry) pojawi się następna godzina szczytu */
  nextAt: number;
  /** Godzina szczytu czeka na start do tego czasu (null = nie czeka) */
  availableUntil: number | null;
  /** Godzina szczytu trwa do tego czasu (null = nie trwa) */
  activeUntil: number | null;
  /** Zamówienia czekające na stuknięcie (identyfikatory) */
  pending: number[];
  seq: number;
  spawnAcc: number;
  /** Obsłużone zamówienia i zarobek w bieżącej godzinie szczytu */
  served: number;
  earned: number;
}

export interface OrderItem {
  station: string;
  qty: number;
  done: number;
}

export interface SpecialOrder {
  event: string;
  items: OrderItem[];
  reward: number;
  status: 'offer' | 'active' | 'done';
  /** Dla oferty: kiedy przepada. Dla aktywnego: termin wykonania. */
  until: number;
}

export interface Stats {
  /** Zarobki od początku gry (franczyza ich nie zeruje) */
  lifetimeEarned: number;
  rushes: number;
  rushOrders: number;
  specialOrders: number;
  missionsDone: number;
  franchises: number;
}

export interface GameState {
  cash: number;
  /** Zarobki od ostatniej franczyzy = wartość firmy */
  totalEarned: number;
  /** Etap biznesu: 1 food truck, 2 bistro, 3 restauracja */
  stage: number;
  stations: StationState[];
  /** Łączny czas gry w sekundach (także offline) */
  playTimeSec: number;
  /** Największy znany czas zegara (ms). Chroni przed cofaniem zegara w telefonie. */
  lastSeenMs: number;
  stars: number;
  reputation: number;
  /** Poziomy ulepszeń globalnych (za gwiazdki) */
  upgrades: Record<string, number>;
  stats: Stats;
  achievementsClaimed: string[];
  missions: Mission[];
  missionSeq: number;
  rush: RushState;
  specialOrder: SpecialOrder | null;
  nextOrderAt: number;
  dailyDish: { day: string; station: string } | null;
  /** Stan generatora liczb losowych (żeby gra była powtarzalna w testach) */
  rng: number;
}

export function freshStations() {
  return STATIONS.map((def) => ({
    id: def.id,
    level: def.startLevel,
    progress: 0,
    running: false,
    hasManager: false,
  }));
}

export function freshRush(nextAt: number): RushState {
  return { nextAt, availableUntil: null, activeUntil: null, pending: [], seq: 0, spawnAcc: 0, served: 0, earned: 0 };
}

export function createState(nowMs: number, seed = 12345): GameState {
  return {
    cash: CONFIG.startCash,
    totalEarned: 0,
    stage: 1,
    stations: freshStations(),
    playTimeSec: 0,
    lastSeenMs: nowMs,
    stars: 0,
    reputation: 0,
    upgrades: {},
    stats: { lifetimeEarned: 0, rushes: 0, rushOrders: 0, specialOrders: 0, missionsDone: 0, franchises: 0 },
    achievementsClaimed: [],
    missions: [],
    missionSeq: 0,
    rush: freshRush(CONFIG.rush.firstAtSec),
    specialOrder: null,
    nextOrderAt: CONFIG.specialOrder.firstAtSec,
    dailyDish: null,
    rng: seed >>> 0 || 1,
  };
}

export function getStation(state: GameState, id: string): StationState {
  const st = state.stations.find((s) => s.id === id);
  if (!st) throw new Error(`Brak stanowiska w stanie gry: ${id}`);
  return st;
}

/** Dolicza zarobek do gotówki, wartości firmy i statystyk. */
export function addEarnings(state: GameState, amount: number): void {
  state.cash += amount;
  state.totalEarned += amount;
  state.stats.lifetimeEarned += amount;
}
