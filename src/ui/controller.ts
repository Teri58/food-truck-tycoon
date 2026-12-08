// Łączy czystą logikę (src/core) z przeglądarką: pętla klatek, autozapis, czas offline.
import {
  acceptOrder, buyUpgrade, claimAchievement, claimMission, claimOrder, declineOrder, forceOrder, forceRush,
  franchise, refillMissions, serveRushOrder, startRush, updateDailyDish,
  applyElapsedTime, buyLevels, expandBusiness, getStation, milestonesReached, CONFIG, createState, deserialize, hireManager, markSeen,
  serialize, tapStation, tick, type BuyMode, type GameState, type OfflineResult,
} from '../core';
import type { SaveStorage } from '../services/storage';
import { EventBus } from './events';

/** Przerwa dłuższa niż tyle sekund (np. karta w tle) liczy się jak czas offline. */
const OFFLINE_GAP_SEC = 5;
/** Najdłuższy krok zegara w jednej klatce */
const MAX_FRAME_SEC = OFFLINE_GAP_SEC;

export class GameController {
  state: GameState;
  speed = 1;
  offline: OfflineResult | null = null;
  /** Zdarzenia dla animacji i dźwięków */
  readonly events = new EventBus();
  private frameEarn = new Map<string, { amount: number; manual: boolean }>();
  private listeners = new Set<() => void>();
  private lastFrame = 0;
  private sinceSave = 0;
  private running = false;
  private saveDisabled = false;

  private sinceHousekeeping = 0;

  private constructor(private storage: SaveStorage, state: GameState) {
    this.state = state;
  }

  /** Dzisiejsza data z telefonu (dla dania dnia) */
  private static today(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  /** Rzeczy sprawdzane co jakiś czas: danie dnia, uzupełnienie misji */
  private housekeeping() {
    if (updateDailyDish(this.state, GameController.today())) {
      this.events.emit({ type: 'dailyDish', station: this.state.dailyDish!.station });
    }
    refillMissions(this.state);
  }

  private onCoreEvent = (e: import('../core').CoreEvent) => this.events.emit(e);

  static async start(storage: SaveStorage): Promise<GameController> {
    const now = Date.now();
    const loaded = deserialize(await storage.load(), now);
    const ctrl = new GameController(storage, loaded ?? createState(now));
    if (loaded) ctrl.catchUp(now);
    ctrl.housekeeping();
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
        tick(this.state, dt * this.speed, (station, amount, manual) => {
          const prev = this.frameEarn.get(station);
          this.frameEarn.set(station, { amount: (prev?.amount ?? 0) + amount, manual: manual || !!prev?.manual });
        }, this.onCoreEvent);
        markSeen(this.state, now);
        // Jedno zdarzenie na stanowisko na klatkę (nawet gdy cykli było wiele)
        for (const [station, e] of this.frameEarn) this.events.emit({ type: 'earn', station, ...e });
        this.frameEarn.clear();
      }
      this.sinceSave += dt;
      if (this.sinceSave >= CONFIG.autosaveSec) this.save();
      this.sinceHousekeeping += dt;
      if (this.sinceHousekeeping >= 1) {
        this.sinceHousekeeping = 0;
        this.housekeeping();
      }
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
    if (tapStation(this.state, id)) this.events.emit({ type: 'tap', station: id });
    this.emit();
  }

  buy(id: string, mode: BuyMode) {
    const st = getStation(this.state, id);
    const before = st.level;
    const count = buyLevels(this.state, id, mode);
    if (count > 0) {
      this.events.emit({ type: 'buy', station: id, count, firstLevel: before === 0 });
      if (milestonesReached(st.level) > milestonesReached(before)) {
        this.events.emit({ type: 'milestone', station: id, level: st.level });
      }
      this.save();
    } else {
      this.events.emit({ type: 'denied' });
    }
    this.emit();
  }

  hire(id: string) {
    if (hireManager(this.state, id)) {
      this.events.emit({ type: 'hire', station: id });
      this.save();
    }
    this.emit();
  }

  expand() {
    if (expandBusiness(this.state)) {
      this.events.emit({ type: 'stage', stage: this.state.stage });
      this.save();
    }
    this.emit();
  }

  startRush() {
    if (startRush(this.state)) this.events.emit({ type: 'rushStarted' });
    this.emit();
  }

  serveRush(orderId: number) {
    const amount = serveRushOrder(this.state, orderId);
    if (amount > 0) this.events.emit({ type: 'rushOrder', orderId, amount });
    this.emit();
  }

  acceptOrder() {
    acceptOrder(this.state);
    this.emit();
  }

  declineOrder() {
    declineOrder(this.state);
    this.emit();
  }

  private gotStars(amount: number) {
    if (amount > 0) {
      this.events.emit({ type: 'stars', amount });
      this.save();
    }
    this.emit();
  }

  claimOrder() {
    this.gotStars(claimOrder(this.state));
  }

  claimMission(id: number) {
    this.gotStars(claimMission(this.state, id));
  }

  claimAchievement(id: string) {
    this.gotStars(claimAchievement(this.state, id));
  }

  buyUpgrade(id: string) {
    if (buyUpgrade(this.state, id)) {
      this.events.emit({ type: 'upgrade', id });
      this.save();
    } else this.events.emit({ type: 'denied' });
    this.emit();
  }

  franchise() {
    const gain = franchise(this.state);
    if (gain > 0) {
      this.events.emit({ type: 'franchise', gain });
      this.housekeeping();
      this.save();
    }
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

  devAddStars(amount: number) {
    this.state.stars += amount;
    this.emit();
  }

  devRush() {
    forceRush(this.state);
    this.emit();
  }

  devOrder() {
    forceOrder(this.state);
    this.emit();
  }

  async devReset() {
    this.running = false;
    this.saveDisabled = true; // żeby zapis przy wyjściu nie przywrócił starego stanu
    await this.storage.clear();
    location.reload();
  }
}
