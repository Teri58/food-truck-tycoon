import Phaser from 'phaser';
import { render } from 'preact';
import { MainScene } from './scene/MainScene';
import { App } from './ui/App';
import { GameController } from './ui/controller';
import { detectLang, setLang } from './i18n';
import { localSaveStorage } from './services/storage';
import { theme } from './ui/theme';
import { startFx } from './ui/fx';

setLang(detectLang(navigator.language));

// Scena gry (Phaser) pod spodem, interfejs (Preact) na wierzchu.
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: theme.colors.background,
  scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
  scene: [MainScene],
});

const ctrl = await GameController.start(localSaveStorage);
render(<App ctrl={ctrl} />, document.getElementById('ui')!);

startFx(ctrl.events, document.getElementById('fx')!);

// Scena pokazuje lokal zależnie od etapu biznesu i reaguje na zdarzenia (monety, klienci)
game.registry.set('bus', ctrl.events);
game.registry.set('stage', ctrl.state.stage);
ctrl.subscribe(() => game.registry.set('stage', ctrl.state.stage));

// Ułatwienie dla testów automatycznych.
Object.assign(window, { __game: game, __ctrl: ctrl });
