import Phaser from 'phaser';
import { getStationDef } from '../core';
import type { EventBus, GameEvent } from '../ui/events';
import { theme, hexToNumber } from '../ui/theme';

const OUTLINE = 0x000000;
const C = {
  primary: hexToNumber(theme.colors.primary),
  accent: hexToNumber(theme.colors.accent),
  success: hexToNumber(theme.colors.success),
  white: 0xffffff,
  wheel: 0x222222,
  wall: 0xf4e1c1,
  brick: 0xb5523b,
  glass: 0x8ecae6,
  roof: 0x6d2e46,
  wood: 0x8b5a2b,
  sidewalk: 0x9a9cb8,
  street: 0x1f2033,
  coin: 0xffc93c,
};
const SHIRTS = [0xef476f, 0x06d6a0, 0x118ab2, 0xffd166, 0x9b5de5, 0xf15bb5, 0x00bbf9, 0xfb8500];
const SKIN = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0xffdbac];
/** Dolna krawędź rysunku lokalu (współrzędne lokalne), żeby stał na chodniku */
const BUILDING_BOTTOM = 90;
const MAX_QUEUE = 4;

type CustomerState = 'in' | 'wait' | 'out';
interface Customer {
  obj: Phaser.GameObjects.Container;
  state: CustomerState;
  slot: number;
  targetX: number;
  speed: number;
  phase: number;
}

/**
 * Widok lokalu u góry ekranu: ulica, chmury, klienci w kolejce, monety.
 * Wygląd lokalu zależy od etapu biznesu (registry 'stage'); zdarzenia gry przychodzą przez registry 'bus'.
 * Proste kształty – docelowa grafika SVG w Etapie 4.
 */
export class MainScene extends Phaser.Scene {
  private building?: Phaser.GameObjects.Container;
  private ground!: Phaser.GameObjects.Graphics;
  private clouds: Phaser.GameObjects.Container[] = [];
  private customers: Customer[] = [];
  private stage = 1;
  private s = 1; // skala sceny
  private groundY = 0;
  private lastCoin = 0;
  private lastServe = 0;
  private spawnTimer = 0;
  private busy = 0; // jak bardzo „ruchliwy” jest lokal (rośnie z zarobkami)
  private lastStation = 'zapiekanki'; // ostatnio zarabiające stanowisko (jedzenie dla klientów)

  constructor() {
    super('Main');
  }

  create(): void {
    this.stage = (this.registry.get('stage') as number) ?? 1;
    this.ground = this.add.graphics().setDepth(0);
    for (let i = 0; i < 3; i++) this.clouds.push(this.makeCloud());
    this.rebuild();
    this.scale.on(Phaser.Scale.Events.RESIZE, () => this.layout());

    this.registry.events.on('changedata-stage', (_: unknown, value: number) => {
      if (value === this.stage) return;
      this.stage = value;
      this.rebuild(true);
    });
    const attach = (bus?: EventBus) => bus?.on((e) => this.onGameEvent(e));
    let off = attach(this.registry.get('bus'));
    this.registry.events.on('setdata', (_: unknown, key: string, bus: EventBus) => {
      if (key === 'bus') off = attach(bus);
    });
    this.registry.events.on('changedata-bus', (_: unknown, bus: EventBus) => {
      off?.();
      off = attach(bus);
    });
  }

  // ---------- Rysowanie ----------

  private rect(x: number, y: number, w: number, h: number, color: number) {
    return this.add.rectangle(x, y, w, h, color).setStrokeStyle(theme.outlineWidth, OUTLINE);
  }

  private makeCloud() {
    const c = this.add.container(0, 0, [
      this.add.ellipse(0, 0, 70, 30, 0xffffff, 0.15),
      this.add.ellipse(25, -10, 50, 30, 0xffffff, 0.15),
      this.add.ellipse(-25, -6, 40, 24, 0xffffff, 0.15),
    ]);
    c.setData('speed', 6 + Math.random() * 10);
    return c.setDepth(0);
  }

  private rebuild(pop = false): void {
    this.building?.destroy();
    const bg = theme.stageBackground[Math.min(this.stage, theme.stageBackground.length) - 1];
    this.cameras.main.setBackgroundColor(bg);
    this.building = this.stage >= 3 ? this.drawRestaurant() : this.stage === 2 ? this.drawBistro() : this.drawTruck();
    this.building.setDepth(1);
    this.layout();
    if (pop) {
      const target = this.building.scale;
      this.building.setScale(target * 0.2);
      this.tweens.add({ targets: this.building, scale: target, duration: 600, ease: 'Back.out' });
      this.confetti();
    }
  }

  private drawTruck() {
    return this.add.container(0, 0, [
      this.rect(-35, 0, 220, 110, C.primary),
      this.rect(-50, -10, 120, 45, C.glass),
      this.rect(-50, -40, 140, 16, C.accent), // daszek nad okienkiem
      this.rect(95, 15, 60, 80, C.accent),
      this.rect(105, -5, 30, 30, C.glass),
      this.add.circle(-95, 60, 22, C.wheel).setStrokeStyle(4, 0x555555),
      this.add.circle(75, 60, 22, C.wheel).setStrokeStyle(4, 0x555555),
    ]);
  }

  private drawBistro() {
    const stripes: Phaser.GameObjects.GameObject[] = [];
    for (let i = 0; i < 8; i++) stripes.push(this.add.rectangle(-140 + i * 40, -45, 40, 34, i % 2 ? C.white : C.success));
    return this.add.container(0, 0, [
      this.rect(0, 20, 300, 140, C.wall),
      ...stripes,
      this.add.rectangle(0, -45, 320, 34).setStrokeStyle(theme.outlineWidth, OUTLINE),
      this.rect(-80, 30, 90, 70, C.glass),
      this.rect(80, 50, 60, 100, C.wood),
      this.rect(0, -85, 160, 34, C.primary),
    ]);
  }

  private drawRestaurant() {
    const columns: Phaser.GameObjects.GameObject[] = [];
    for (let i = 0; i < 4; i++) columns.push(this.rect(-120 + i * 80, 30, 18, 120, C.white));
    return this.add.container(0, 0, [
      this.rect(0, 20, 340, 150, C.brick),
      this.add
        .graphics()
        .fillStyle(C.roof)
        .fillTriangle(-190, -55, 190, -55, 0, -125)
        .lineStyle(theme.outlineWidth, OUTLINE)
        .strokeTriangle(-190, -55, 190, -55, 0, -125),
      this.rect(-80, 20, 50, 60, C.glass),
      this.rect(80, 20, 50, 60, C.glass),
      this.rect(0, 55, 60, 80, C.wood),
      ...columns,
      this.rect(0, -78, 120, 30, C.accent),
    ]);
  }

  private makeCustomer(): Phaser.GameObjects.Container {
    const shirt = Phaser.Utils.Array.GetRandom(SHIRTS);
    const skin = Phaser.Utils.Array.GetRandom(SKIN);
    const g = this.add.graphics();
    g.fillStyle(shirt).fillRoundedRect(-12, -30, 24, 30, 8).lineStyle(2, OUTLINE).strokeRoundedRect(-12, -30, 24, 30, 8);
    g.fillStyle(skin).fillCircle(0, -40, 11).strokeCircle(0, -40, 11);
    g.fillStyle(OUTLINE).fillCircle(-4, -41, 1.6).fillCircle(4, -41, 1.6);
    return this.add.container(0, 0, [g]).setDepth(2);
  }

  // ---------- Układ ----------

  /** Lokal stoi na chodniku w wolnym miejscu między górnym paskiem a listą stanowisk. */
  private layout(): void {
    const { width, height } = this.scale;
    this.s = Math.min(1, (height * 0.15) / 190, (width * 0.62) / 360);
    this.groundY = height * 0.275;

    this.ground.clear();
    this.ground.fillStyle(C.sidewalk).fillRect(0, this.groundY, width, 26 * this.s);
    this.ground.fillStyle(C.street).fillRect(0, this.groundY + 26 * this.s, width, height);

    this.clouds.forEach((c, i) => c.setPosition(((i + 0.3) * width) / 3, height * (0.09 + 0.04 * (i % 2))).setScale(this.s));

    if (!this.building) return;
    this.tweens.killTweensOf(this.building);
    this.building.setScale(this.s).setPosition(width / 2 + 30 * this.s, this.groundY - BUILDING_BOTTOM * this.s + 8 * this.s);
    for (const c of this.customers) c.obj.setScale(this.s * 0.9).setY(this.groundY + 20 * this.s);
    this.customers.forEach((c) => c.state !== 'out' && (c.targetX = this.slotX(c.slot)));
  }

  /** Miejsce w kolejce: 0 = przy okienku (na lewo od lokalu) */
  private slotX(slot: number): number {
    const front = this.scale.width / 2 - 120 * this.s;
    return front - slot * 34 * this.s;
  }

  // ---------- Klienci ----------

  private spawnCustomer(): void {
    const waiting = this.customers.filter((c) => c.state !== 'out');
    if (waiting.length >= MAX_QUEUE) return;
    const obj = this.makeCustomer().setScale(this.s * 0.9);
    obj.setPosition(-30, this.groundY + 20 * this.s);
    const slot = waiting.length;
    this.customers.push({ obj, state: 'in', slot, targetX: this.slotX(slot), speed: (70 + Math.random() * 30) * this.s, phase: Math.random() * 6 });
  }

  /** Klient z przodu kolejki dostaje jedzenie i odchodzi; reszta przesuwa się do przodu. */
  private serve(stationId: string): boolean {
    const front = this.customers.find((c) => c.state === 'wait' && c.slot === 0);
    if (!front) return false;
    front.state = 'out';
    front.targetX = this.scale.width + 40;
    const food = this.add.text(0, -66, getStationDef(stationId).emoji, { fontSize: '22px' }).setOrigin(0.5);
    front.obj.add(food);
    this.tweens.add({ targets: food, y: -72, duration: 200, yoyo: true });
    for (const c of this.customers) {
      if (c.state !== 'out' && c.slot > 0) {
        c.slot -= 1;
        c.targetX = this.slotX(c.slot);
        if (c.state === 'wait') c.state = 'in';
      }
    }
    return true;
  }

  // ---------- Efekty ----------

  private coins(count: number): void {
    if (!this.building) return;
    const fromX = this.building.x - 40 * this.s;
    const fromY = this.building.y - 10 * this.s;
    for (let i = 0; i < count; i++) {
      const coin = this.add.circle(fromX, fromY, 7 * Math.max(this.s, 0.7), C.coin).setStrokeStyle(2, 0xb07d00).setDepth(3);
      const peakX = fromX + (Math.random() * 80 - 40) * this.s;
      const peakY = fromY - (40 + Math.random() * 30) * this.s;
      this.tweens.add({
        targets: coin, x: peakX, y: peakY, duration: 220, ease: 'Quad.out', delay: i * 60,
        onComplete: () =>
          this.tweens.add({
            targets: coin, x: 40, y: 20, scale: 0.5, duration: 450, ease: 'Quad.in',
            onComplete: () => coin.destroy(),
          }),
      });
    }
  }

  private confetti(): void {
    const { width } = this.scale;
    for (let i = 0; i < 70; i++) {
      const piece = this.add
        .rectangle(Math.random() * width, -10 - Math.random() * 60, 6, 10, Phaser.Utils.Array.GetRandom(SHIRTS))
        .setDepth(4)
        .setAngle(Math.random() * 360);
      this.tweens.add({
        targets: piece,
        y: this.scale.height * (0.3 + Math.random() * 0.15),
        x: piece.x + (Math.random() * 80 - 40),
        angle: piece.angle + 360 + Math.random() * 360,
        alpha: 0,
        duration: 1400 + Math.random() * 900,
        ease: 'Sine.in',
        onComplete: () => piece.destroy(),
      });
    }
  }

  private squash(): void {
    if (!this.building) return;
    const s = this.s;
    this.tweens.add({ targets: this.building, scaleX: s * 1.06, scaleY: s * 0.94, duration: 70, yoyo: true, onComplete: () => this.building?.setScale(s) });
  }

  private onGameEvent(e: GameEvent): void {
    const now = this.time.now;
    switch (e.type) {
      case 'earn':
        this.lastStation = e.station;
        this.busy = Math.min(1, this.busy + 0.08);
        if (now - this.lastServe > 350 && this.serve(e.station)) this.lastServe = now;
        if (now - this.lastCoin > 140) {
          this.lastCoin = now;
          this.coins(e.manual ? 3 : 1);
        }
        break;
      case 'tap':
        this.squash();
        if (this.customers.filter((c) => c.state !== 'out').length === 0) this.spawnCustomer();
        break;
      case 'buy':
      case 'hire':
        this.squash();
        break;
      case 'milestone':
        this.squash();
        this.coins(8);
        break;
      case 'rushStarted':
        // Tłum klientów przy lokalu
        this.busy = 1;
        for (let i = 0; i < MAX_QUEUE; i++) this.time.delayedCall(i * 150, () => this.spawnCustomer());
        break;
      case 'rushOrder':
        this.serve(this.lastStation);
        this.coins(4);
        this.spawnCustomer();
        break;
      case 'franchise':
        this.confetti();
        break;
      default:
        break;
    }
  }

  // ---------- Pętla ----------

  update(_time: number, deltaMs: number): void {
    const dt = deltaMs / 1000;
    const { width } = this.scale;

    for (const c of this.clouds) {
      c.x += c.getData('speed') * dt * this.s;
      if (c.x > width + 60) c.x = -60;
    }

    // Im więcej zarabiasz, tym częściej przychodzą klienci
    this.busy = Math.max(0, this.busy - dt * 0.05);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = Phaser.Math.Linear(4.5, 0.9, this.busy) * (0.7 + Math.random() * 0.6);
      if (this.busy > 0.02) this.spawnCustomer();
    }

    for (const c of this.customers) {
      const dx = c.targetX - c.obj.x;
      const moving = Math.abs(dx) > 1;
      if (moving) {
        c.obj.x += Math.sign(dx) * Math.min(Math.abs(dx), c.speed * dt * (c.state === 'out' ? 1.4 : 1));
        c.phase += dt * 12;
        c.obj.y = this.groundY + 20 * this.s - Math.abs(Math.sin(c.phase)) * 3 * this.s;
      } else if (c.state === 'in') {
        c.state = 'wait';
        c.obj.y = this.groundY + 20 * this.s;
      }
    }
    // Usuwamy klientów, którzy wyszli poza ekran
    this.customers = this.customers.filter((c) => {
      if (c.state === 'out' && c.obj.x >= width + 30) {
        c.obj.destroy();
        return false;
      }
      return true;
    });
  }
}
