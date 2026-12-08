import Phaser from 'phaser';
import { render } from 'preact';
import { BootScene } from './scene/BootScene';
import { App } from './ui/App';
import { detectLang, setLang } from './i18n';
import { theme } from './ui/theme';

setLang(detectLang(navigator.language));

// Scena gry (Phaser) pod spodem, interfejs (Preact) na wierzchu.
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: theme.colors.background,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 720,
    height: 1280,
  },
  scene: [BootScene],
});

render(<App />, document.getElementById('ui')!);

// Ułatwienie dla testów automatycznych i trybu deweloperskiego.
(window as unknown as { __game: Phaser.Game }).__game = game;
