import { useEffect, useState } from 'preact/hooks';
import {
  CONFIG, CURRENT_STAGE, GAME_VERSION, canFranchise, claimableAchievements, claimableMissions, franchiseBoost,
  incomePerSec, reputationMultiplier,
} from '../core';
import { fmt, getLang, onLangChange, setLang, t, type Lang } from '../i18n';
import type { GameController } from './controller';
import { BusinessScreen } from './screens/BusinessScreen';
import { ManagersScreen } from './screens/ManagersScreen';
import { MissionsScreen } from './screens/MissionsScreen';
import { UpgradesScreen } from './screens/UpgradesScreen';
import { FranchiseScreen } from './screens/FranchiseScreen';
import { RushLayer } from './screens/RushLayer';
import { DevMenu, OfflineDialog } from './screens/Dialogs';
import { loadSettings, saveSettings, type Settings } from '../services/settings';
import { audio } from '../services/audio';
import { haptics } from '../services/haptics';

function applySettings(s: Settings) {
  audio.enabled = s.sound;
  haptics.enabled = s.vibration;
}

const LANGS: Lang[] = ['pl', 'en'];
type Tab = 'business' | 'managers' | 'missions' | 'upgrades' | 'franchise';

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

  const onVersionTap = () => {
    const n = versionTaps + 1;
    setVersionTaps(n >= 5 ? 0 : n);
    if (n >= 5) setDevOpen(true);
  };

  const missionsDot = claimableMissions(s) + claimableAchievements(s) > 0;
  const franchiseDot = canFranchise(s) && franchiseBoost(s) >= CONFIG.franchise.recommendedBoost;
  const tabs: { id: Tab; icon: string; label: string; dot?: boolean }[] = [
    { id: 'business', icon: '🚚', label: t('nav.business'), dot: s.specialOrder?.status === 'done' },
    { id: 'managers', icon: '👨‍🍳', label: t('nav.managers') },
    { id: 'missions', icon: '🎯', label: t('nav.missions'), dot: missionsDot },
    { id: 'upgrades', icon: '⭐', label: t('nav.upgrades') },
    { id: 'franchise', icon: '🏢', label: t('nav.franchise'), dot: franchiseDot },
  ];

  return (
    <div class="screen">
      <header class="top-bar">
        <div class="top-row">
          <div class="cash" data-testid="cash">💰 {fmt(s.cash)}</div>
          <div class="income">{t('ui.perSec', { value: fmt(incomePerSec(s)) })}</div>
        </div>
        <div class="top-row small">
          <span data-testid="stars" title={t('ui.stars')}>⭐ {fmt(s.stars)}</span>
          {s.reputation > 0 && (
            <span title={t('ui.reputation')}>
              🏅 {fmt(s.reputation)} (x{fmt(reputationMultiplier(s.reputation))})
            </span>
          )}
        </div>
      </header>

      <div class="scene-space">
        <RushLayer ctrl={ctrl} />
      </div>

      <section class="panel">
        {tab === 'business' && <BusinessScreen ctrl={ctrl} />}
        {tab === 'managers' && <ManagersScreen ctrl={ctrl} />}
        {tab === 'missions' && <MissionsScreen ctrl={ctrl} />}
        {tab === 'upgrades' && <UpgradesScreen ctrl={ctrl} />}
        {tab === 'franchise' && <FranchiseScreen ctrl={ctrl} />}
      </section>

      <nav class="tabs">
        {tabs.map((tb) => (
          <button key={tb.id} class={`tab ${tab === tb.id ? 'active' : ''}`} data-testid={`tab-${tb.id}`} onClick={() => setTab(tb.id)}>
            <span class="tab-icon">{tb.icon}</span>
            <span class="tab-label">{tb.label}</span>
            {tb.dot && <span class="dot" />}
          </button>
        ))}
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
