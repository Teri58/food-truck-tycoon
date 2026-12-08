import { useEffect, useState } from 'preact/hooks';
import { CURRENT_STAGE, GAME_VERSION, getStationDef, revenuePerSec } from '../core';
import { fmt, getLang, onLangChange, setLang, t, type Lang } from '../i18n';
import type { GameController } from './controller';
import { BusinessScreen } from './screens/BusinessScreen';
import { ManagersScreen } from './screens/ManagersScreen';
import { DevMenu, OfflineDialog } from './screens/Dialogs';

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
