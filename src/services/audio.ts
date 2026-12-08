// Efekty dźwiękowe generowane kodem (synteza w stylu sfxr, Web Audio API) – bez plików dźwiękowych.

export type Sfx = 'tap' | 'coin' | 'coinBig' | 'buy' | 'milestone' | 'hire' | 'stage' | 'denied';

type Note = { freq: number; at: number; dur: number; type?: OscillatorType; vol?: number; slideTo?: number };

const SOUNDS: Record<Sfx, Note[]> = {
  tap: [{ freq: 520, at: 0, dur: 0.05, type: 'triangle', vol: 0.25, slideTo: 380 }],
  coin: [
    { freq: 988, at: 0, dur: 0.06, type: 'square', vol: 0.08 },
    { freq: 1319, at: 0.05, dur: 0.12, type: 'square', vol: 0.08 },
  ],
  coinBig: [
    { freq: 784, at: 0, dur: 0.06, type: 'square', vol: 0.1 },
    { freq: 1047, at: 0.05, dur: 0.06, type: 'square', vol: 0.1 },
    { freq: 1568, at: 0.1, dur: 0.16, type: 'square', vol: 0.1 },
  ],
  buy: [{ freq: 330, at: 0, dur: 0.12, type: 'triangle', vol: 0.3, slideTo: 880 }],
  milestone: [523, 659, 784, 1047].map((f, i) => ({ freq: f, at: i * 0.07, dur: 0.14, type: 'square' as const, vol: 0.12 })),
  hire: [
    { freq: 440, at: 0, dur: 0.1, type: 'triangle', vol: 0.3 },
    { freq: 660, at: 0.1, dur: 0.18, type: 'triangle', vol: 0.3 },
  ],
  stage: [523, 659, 784, 1047, 784, 1047, 1319].map((f, i) => ({
    freq: f, at: i * 0.09, dur: i === 6 ? 0.4 : 0.12, type: 'square' as const, vol: 0.12,
  })),
  denied: [{ freq: 180, at: 0, dur: 0.12, type: 'sawtooth', vol: 0.12, slideTo: 120 }],
};

/** Najkrótszy odstęp między dwoma tymi samymi dźwiękami (żeby nie było „karabinu”) */
const MIN_GAP: Partial<Record<Sfx, number>> = { coin: 0.09, coinBig: 0.25, tap: 0.04 };

export class Audio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private lastPlayed: Partial<Record<Sfx, number>> = {};
  enabled = true;

  /** Przeglądarki pozwalają na dźwięk dopiero po pierwszym dotknięciu ekranu. */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext ?? (window as any).webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.ctx.destination);
  }

  play(name: Sfx): void {
    if (!this.enabled || !this.ctx || !this.master || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const gap = MIN_GAP[name] ?? 0;
    if (now - (this.lastPlayed[name] ?? -1) < gap) return;
    this.lastPlayed[name] = now;

    for (const n of SOUNDS[name]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t0 = now + n.at;
      osc.type = n.type ?? 'square';
      osc.frequency.setValueAtTime(n.freq, t0);
      if (n.slideTo) osc.frequency.exponentialRampToValueAtTime(n.slideTo, t0 + n.dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(n.vol ?? 0.2, t0 + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.dur);
      osc.connect(gain).connect(this.master);
      osc.start(t0);
      osc.stop(t0 + n.dur + 0.02);
    }
  }
}

export const audio = new Audio();
