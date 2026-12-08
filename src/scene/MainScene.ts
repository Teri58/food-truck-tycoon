import Phaser from 'phaser';
import { theme, hexToNumber } from '../ui/theme';

/** Widok food trucka u góry ekranu. Prosty rysunek – prawdziwa grafika w Etapie 4. */
export class MainScene extends Phaser.Scene {
  private truck!: Phaser.GameObjects.Container;

  constructor() {
    super('Main');
  }

  create(): void {
    this.truck = this.add.container(0, 0, [
      this.add.rectangle(-35, 0, 220, 110, hexToNumber(theme.colors.primary)).setStrokeStyle(theme.outlineWidth, 0x000000),
      this.add.rectangle(95, 15, 60, 80, hexToNumber(theme.colors.accent)).setStrokeStyle(theme.outlineWidth, 0x000000),
      this.add.circle(-95, 60, 22, 0x222222),
      this.add.circle(75, 60, 22, 0x222222),
    ]);
    this.layout();
    this.scale.on(Phaser.Scale.Events.RESIZE, () => this.layout());
  }

  /** Truck w wolnym miejscu między górnym paskiem a listą stanowisk. */
  private layout(): void {
    const { width, height } = this.scale;
    const scale = Math.min(1, (height * 0.16) / 150, (width * 0.7) / 280);
    this.tweens.killTweensOf(this.truck);
    this.truck.setPosition(width / 2, height * 0.2).setScale(scale);
    this.tweens.add({ targets: this.truck, y: this.truck.y - 4, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
}
