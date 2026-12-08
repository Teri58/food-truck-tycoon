import { CONFIG, STATIONS } from './data';

export interface StationState {
  id: string;
  level: number;
  /** Postęp bieżącego cyklu w sekundach */
  progress: number;
  /** Czy cykl trwa (bez menedżera gracz musi go uruchomić stuknięciem) */
  running: boolean;
  hasManager: boolean;
}

export interface GameState {
  cash: number;
  /** Suma zarobków od początku (później: od ostatniej franczyzy) = wartość firmy */
  totalEarned: number;
  /** Etap biznesu: 1 food truck, 2 bistro, 3 restauracja */
  stage: number;
  stations: StationState[];
  /** Łączny czas gry w sekundach (także offline) */
  playTimeSec: number;
  /** Największy znany czas zegara (ms). Chroni przed cofaniem zegara w telefonie. */
  lastSeenMs: number;
}

export function createState(nowMs: number): GameState {
  return {
    cash: CONFIG.startCash,
    totalEarned: 0,
    stage: 1,
    stations: STATIONS.map((def) => ({
      id: def.id,
      level: def.startLevel,
      progress: 0,
      running: false,
      hasManager: false,
    })),
    playTimeSec: 0,
    lastSeenMs: nowMs,
  };
}

export function getStation(state: GameState, id: string): StationState {
  const st = state.stations.find((s) => s.id === id);
  if (!st) throw new Error(`Brak stanowiska w stanie gry: ${id}`);
  return st;
}
