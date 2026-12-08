import { useEffect, useState } from 'preact/hooks';
import { CURRENT_STAGE, GAME_VERSION, getStationDef, revenuePerSec } from '../core';
import { fmt, getLang, onLangChange, setLang, t, type Lang } from '../i18n';
import type { GameController } from './controller';
import { BusinessScreen } from './screens/BusinessScreen';
import { ManagersScreen } from './screens/ManagersScreen';
import { DevMenu, OfflineDialog } from './screens/Dialogs';
import { loadSettings, saveSettings, type Settings } from '../services/settings';
import { audio } from '../services/audio';
import { haptics } from '../services/haptics';

function applySettings(s: Settings) {
  audio.enabled = s.sound;
  haptics.enabled = s.vibration;
}

const LANGS: Lang[] = ['pl', 'en'];
type Tab = 'business' | 'managers';

function useRerender(ctrl: GameController) {
  const [, setFrame] = useState(0);
  useEffect(() => ctrl.subscribe(() => setFrame((f) => (f + 1) % 1e9)), [ctrl]);
  const [, setLangState] = useState<Lang>(getLang());
  useEffect(() => onLangChange(setLangState), []);
}

export function App({ ctrl }: { ctrl: GameController }) {
  useRerender(ctrl);
  const [tab, setTab] = useState<Tab>('business');
  const [devOpen, setDevOpen] = useState(() => new URLSearchParams(location.search).has('dev'));
  const [versionTaps, setVersionTaps] = useState(0);
  const [settings, setSettings] = useState<Settings>(() => {
    const loaded = loadSettings();
    applySettings(loaded);
    return loaded;
  });
  const toggle = (key: keyof Settings) => {
    const next = { ...settings, [key]: !settings[key] };
    applySettings(next);
    saveSettings(next);
    setSettings(next);
  };
  const s = ctrl.state;
  const income = s.stations.reduce((sum, st) => sum + revenuePerSec(getStationDef(st.id), st.level), 0);

  const onVersionTap = () => {
    const n = versionTaps + 1;
    setVersionTaps(n >= 5 ? 0 : n);
    if (n >= 5) setDevOpen(true);
  };

  return (
    <div class="screen">
      <header class="top-bar">
        <div class="cash" data-testid="cash">💰 {fmt(s.cash)}</div>
        <div class="income">{t('ui.perSec', { value: fmt(income) })}</div>
      </header>

      <div class="scene-space" />

      <section class="panel">
        {tab === 'business' ? <BusinessScreen ctrl={ctrl} /> : <ManagersScreen ctrl={ctrl} />}
      </section>

      <nav class="tabs">
        <button class={`tab ${tab === 'business' ? 'active' : ''}`} onClick={() => setTab('business')}>
          🚚 {t('nav.business')}
        </button>
        <button class={`tab ${tab === 'managers' ? 'active' : ''}`} onClick={() => setTab('managers')}>
          👨‍🍳 {t('nav.managers')}
        </button>
      </nav>

      <footer class="ui-bar" data-testid="ui-bar">
        <span class="ui-version" onClick={onVersionTap}>
          {t('ui.stage', { stage: CURRENT_STAGE, version: GAME_VERSION })}
        </span>
        <div class="ui-lang">
          <button class="btn small icon" aria-label={t('settings.sound')} onClick={() => toggle('sound')}>
            {settings.sound ? '🔊' : '🔇'}
          </button>
          <button class="btn small icon" aria-label={t('settings.vibration')} onClick={() => toggle('vibration')}>
            {settings.vibration ? '📳' : '📴'}
          </button>
          {LANGS.map((l) => (
            <button key={l} class={`btn small ${l === getLang() ? 'active' : ''}`} onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </footer>

      {ctrl.offline && <OfflineDialog ctrl={ctrl} />}
      {devOpen && <DevMenu ctrl={ctrl} onClose={() => setDevOpen(false)} />}
    </div>
  );
}
