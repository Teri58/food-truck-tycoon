// Łączy czystą logikę (src/core) z przeglądarką: pętla klatek, autozapis, czas offline.
import {
  applyElapsedTime, buyLevels, expandBusiness, CONFIG, createState, deserialize, hireManager, markSeen,
  serialize, tapStation, tick, type BuyMode, type GameState, type OfflineResult,
} from '../core';
import type { SaveStorage } from '../services/storage';

/** Przerwa dłuższa niż tyle sekund (np. karta w tle) liczy się jak czas offline. */
const OFFLINE_GAP_SEC = 5;
/** Najdłuższy krok zegara w jednej klatce */
const MAX_FRAME_SEC = OFFLINE_GAP_SEC;

export class GameController {
  state: GameState;
  speed = 1;
  offline: OfflineResult | null = null;
  private listeners = new Set<() => void>();
  private lastFrame = 0;
  private sinceSave = 0;
  private running = false;
  private saveDisabled = false;

  private constructor(private storage: SaveStorage, state: GameState) {
    this.state = state;
  }

  static async start(storage: SaveStorage): Promise<GameController> {
    const now = Date.now();
    const loaded = deserialize(await storage.load(), now);
    const ctrl = new GameController(storage, loaded ?? createState(now));
    if (loaded) ctrl.catchUp(now);
    ctrl.run();
    return ctrl;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  /** Nalicza czas nieobecności; pokazuje okno powitalne, jeśli coś zarobiono. */
  private catchUp(now: number) {
    const result = applyElapsedTime(this.state, now);
    if (result.earned > 0 && result.awaySeconds >= 30) this.offline = result;
  }

  private run() {
    this.running = true;
    this.lastFrame = performance.now();
    const frame = (t: number) => {
      if (!this.running) return;
      const dt = Math.min((t - this.lastFrame) / 1000, MAX_FRAME_SEC);
      this.lastFrame = t;
      const now = Date.now();
      if ((now - this.state.lastSeenMs) / 1000 > OFFLINE_GAP_SEC) {
        this.catchUp(now);
      } else {
        tick(this.state, dt * this.speed);
        markSeen(this.state, now);
      }
      this.sinceSave += dt;
      if (this.sinceSave >= CONFIG.autosaveSec) this.save();
      this.emit();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    // Zapis przy wyjściu z gry / schowaniu karty
    const saveNow = () => this.save();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') saveNow();
      else this.catchUp(Date.now());
    });
    window.addEventListener('pagehide', saveNow);
  }

  save() {
    this.sinceSave = 0;
    if (this.saveDisabled) return;
    markSeen(this.state, Date.now());
    void this.storage.save(serialize(this.state));
  }

  tap(id: string) {
    tapStation(this.state, id);
    this.emit();
  }

  buy(id: string, mode: BuyMode) {
    if (buyLevels(this.state, id, mode) > 0) this.save();
    this.emit();
  }

  hire(id: string) {
    if (hireManager(this.state, id)) this.save();
    this.emit();
  }

  expand() {
    if (expandBusiness(this.state)) this.save();
    this.emit();
  }

  dismissOffline() {
    this.offline = null;
    this.emit();
  }

  // --- Tryb deweloperski ---
  devAddCash(amount: number) {
    this.state.cash += amount;
    this.state.totalEarned += amount;
    this.emit();
  }

  async devReset() {
    this.running = false;
    this.saveDisabled = true; // żeby zapis przy wyjściu nie przywrócił starego stanu
    await this.storage.clear();
    location.reload();
  }
}
