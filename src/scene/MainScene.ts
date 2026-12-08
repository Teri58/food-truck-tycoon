import Phaser from 'phaser';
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
};

/**
 * Widok lokalu u góry ekranu. Wygląd zależy od etapu biznesu (registry 'stage').
 * Proste kształty – prawdziwa grafika SVG w Etapie 4.
 */
export class MainScene extends Phaser.Scene {
  private building?: Phaser.GameObjects.Container;
  private stage = 1;

  constructor() {
    super('Main');
  }

  create(): void {
    this.stage = (this.registry.get('stage') as number) ?? 1;
    this.rebuild();
    this.scale.on(Phaser.Scale.Events.RESIZE, () => this.layout());
    this.registry.events.on('changedata-stage', (_: unknown, value: number) => {
      if (value === this.stage) return;
      this.stage = value;
      this.rebuild();
      // Mały efekt „nowy lokal”
      this.building?.setScale(this.building.scale * 0.2);
      this.layout(true);
    });
  }

  private rebuild(): void {
    this.building?.destroy();
    const bg = theme.stageBackground[Math.min(this.stage, theme.stageBackground.length) - 1];
    this.cameras.main.setBackgroundColor(bg);
    this.building = this.stage >= 3 ? this.drawRestaurant() : this.stage === 2 ? this.drawBistro() : this.drawTruck();
    this.layout();
  }

  private rect(x: number, y: number, w: number, h: number, color: number) {
    return this.add.rectangle(x, y, w, h, color).setStrokeStyle(theme.outlineWidth, OUTLINE);
  }

  private drawTruck() {
    return this.add.container(0, 0, [
      this.rect(-35, 0, 220, 110, C.primary),
      this.rect(-50, -10, 120, 45, C.glass),
      this.rect(95, 15, 60, 80, C.accent),
      this.add.circle(-95, 60, 22, C.wheel),
      this.add.circle(75, 60, 22, C.wheel),
    ]);
  }

  private drawBistro() {
    const stripes: Phaser.GameObjects.GameObject[] = [];
    for (let i = 0; i < 8; i++) {
      stripes.push(this.add.rectangle(-140 + i * 40, -45, 40, 34, i % 2 ? C.white : C.success));
    }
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

  /** Lokal w wolnym miejscu między górnym paskiem a listą stanowisk. */
  private layout(pop = false): void {
    if (!this.building) return;
    const { width, height } = this.scale;
    const scale = Math.min(1, (height * 0.16) / 190, (width * 0.8) / 360);
    const y = height * 0.2;
    this.tweens.killTweensOf(this.building);
    this.building.setPosition(width / 2, y);
    if (pop) {
      this.tweens.add({ targets: this.building, scale, duration: 500, ease: 'Back.out' });
    } else {
      this.building.setScale(scale);
    }
    if (this.stage === 1) {
      this.tweens.add({ targets: this.building, y: y - 4, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }
}
