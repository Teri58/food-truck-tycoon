import Phaser from 'phaser';
import { onLangChange, t } from '../i18n';
import { theme, hexToNumber } from '../ui/theme';

/** Etap 0: pusta scena z napisem. Sprawdza, że Phaser działa i reaguje na dotyk. */
export class BootScene extends Phaser.Scene {
  private taps = 0;

  constructor() {
    super('Boot');
  }

  create(): void {
    const { width, height } = this.scale;
    const cx = width / 2;

    const title = this.add
      .text(cx, height * 0.3, '', { fontFamily: 'system-ui, sans-serif', fontSize: '44px', fontStyle: 'bold', color: theme.colors.accent, align: 'center' })
      .setOrigin(0.5);
    const subtitle = this.add
      .text(cx, height * 0.3 + 56, '', { fontFamily: 'system-ui, sans-serif', fontSize: '26px', color: theme.colors.text })
      .setOrigin(0.5);

    // Prosty "truck" z prostokątów i kół – wymienimy na grafikę w Etapie 4.
    const truck = this.add.container(cx, height * 0.55);
    truck.add([
      this.add.rectangle(-35, 0, 220, 110, hexToNumber(theme.colors.primary)).setStrokeStyle(theme.outlineWidth, 0x000000),
      this.add.rectangle(95, 15, 60, 80, hexToNumber(theme.colors.accent)).setStrokeStyle(theme.outlineWidth, 0x000000),
      this.add.circle(-95, 60, 22, 0x222222),
      this.add.circle(75, 60, 22, 0x222222),
    ]);
    this.tweens.add({ targets: truck, y: truck.y - 6, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    const hint = this.add
      .text(cx, height * 0.75, '', { fontFamily: 'system-ui, sans-serif', fontSize: '22px', color: theme.colors.textMuted })
      .setOrigin(0.5);

    const render = () => {
      title.setText(t('app.title'));
      subtitle.setText(t('boot.subtitle'));
      hint.setText(this.taps === 0 ? t('boot.tap') : t('boot.tapped', { count: this.taps }));
    };
    render();
    const off = onLangChange(render);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);

    this.input.on('pointerdown', () => {
      this.taps += 1;
      render();
      this.tweens.add({ targets: truck, scale: 1.08, duration: 80, yoyo: true });
    });
  }
}
