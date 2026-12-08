import { useEffect, useState } from 'preact/hooks';
import {
  CURRENT_STAGE, formatDuration, formatMoney, GAME_VERSION, getStationDef, purchaseQuote,
  cycleRevenue, cycleTime, revenuePerSec, type BuyMode, type StationState,
} from '../core';
import { getLang, onLangChange, setLang, stationName, t, type Lang } from '../i18n';
import type { GameController } from './controller';

const LANGS: Lang[] = ['pl', 'en'];
const BUY_MODES: BuyMode[] = [1, 10, 100, 'max'];

function useRerender(ctrl: GameController) {
  const [, setFrame] = useState(0);
  useEffect(() => ctrl.subscribe(() => setFrame((f) => (f + 1) % 1e9)), [ctrl]);
  const [, setLangState] = useState<Lang>(getLang());
  useEffect(() => onLangChange(setLangState), []);
}

export function App({ ctrl }: { ctrl: GameController }) {
  useRerender(ctrl);
  const [mode, setMode] = useState<BuyMode>(1);
  const [devOpen, setDevOpen] = useState(() => new URLSearchParams(location.search).has('dev'));
  const [versionTaps, setVersionTaps] = useState(0);
  const s = ctrl.state;
  const income = s.stations.reduce(
    (sum, st) => sum + revenuePerSec(getStationDef(st.id), st.level),
    0,
  );

  const onVersionTap = () => {
    const n = versionTaps + 1;
    setVersionTaps(n >= 5 ? 0 : n);
    if (n >= 5) setDevOpen(true);
  };

  return (
    <div class="screen">
      <header class="top-bar">
        <div class="cash" data-testid="cash">💰 {formatMoney(s.cash)}</div>
        <div class="income">{t('ui.perSec', { value: formatMoney(income) })}</div>
      </header>

      <div class="scene-space" />

      <section class="panel">
        <div class="buy-modes" role="group">
          {BUY_MODES.map((m) => (
            <button key={String(m)} class={`btn small ${m === mode ? 'active' : ''}`} onClick={() => setMode(m)}>
              {m === 'max' ? 'MAX' : `x${m}`}
            </button>
          ))}
        </div>
        <div class="stations">
          {s.stations.map((st) => (
            <StationRow key={st.id} ctrl={ctrl} st={st} mode={mode} />
          ))}
        </div>
      </section>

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

function StationRow({ ctrl, st, mode }: { ctrl: GameController; st: StationState; mode: BuyMode }) {
  const def = getStationDef(st.id);
  const owned = st.level > 0;
  const quote = purchaseQuote(ctrl.state, st.id, owned ? mode : 1);
  const canBuy = ctrl.state.cash >= quote.cost;
  const cycle = cycleTime(def, st.level);
  const fill = st.running || st.hasManager ? Math.min(1, st.progress / cycle) : 0;
  const idle = owned && !st.running && !st.hasManager;

  if (!owned) {
    return (
      <div class="station locked" data-testid={`station-${st.id}`}>
        <div class="station-icon">{def.emoji}</div>
        <div class="station-body">
          <div class="station-name">{stationName(st.id)}</div>
        </div>
        <button class="btn buy" disabled={!canBuy} onClick={() => ctrl.buy(st.id, 1)}>
          <span>{t('ui.buyStation')}</span>
          <strong>{formatMoney(quote.cost)}</strong>
        </button>
      </div>
    );
  }

  const canHire = !st.hasManager && ctrl.state.cash >= def.managerCost;
  return (
    <div class="station" data-testid={`station-${st.id}`}>
      <button class={`station-icon ${idle ? 'pulse' : ''}`} onClick={() => ctrl.tap(st.id)} aria-label={stationName(st.id)}>
        {def.emoji}
        <span class="level">{st.level}</span>
      </button>
      <div class="station-body">
        <div class="station-name">
          {stationName(st.id)} <small>{t('ui.level', { level: st.level })}</small>
        </div>
        <div class="progress">
          <div class="progress-fill" style={{ width: `${fill * 100}%` }} />
          <span class="progress-text">{idle ? t('ui.tap') : `+${formatMoney(cycleRevenue(def, st.level))} · ${formatDuration(cycle)}`}</span>
        </div>
        {st.hasManager ? (
          <div class="manager on">👨‍🍳 {t('ui.managerWorking')}</div>
        ) : (
          <button class="btn manager" disabled={!canHire} onClick={() => ctrl.hire(st.id)}>
            👨‍🍳 {t('ui.hireManager')} · {formatMoney(def.managerCost)}
          </button>
        )}
      </div>
      <button class="btn buy" disabled={!canBuy} onClick={() => ctrl.buy(st.id, mode)}>
        <span>{t('ui.buy', { count: quote.count })}</span>
        <strong>{formatMoney(quote.cost)}</strong>
      </button>
    </div>
  );
}

function OfflineDialog({ ctrl }: { ctrl: GameController }) {
  const o = ctrl.offline!;
  return (
    <div class="modal-backdrop">
      <div class="modal" data-testid="offline-dialog">
        <h2>{t('offline.title')}</h2>
        <p>{t('offline.away', { time: formatDuration(o.awaySeconds) })}</p>
        {o.awaySeconds > o.seconds && <p class="muted">{t('offline.capped', { time: formatDuration(o.seconds) })}</p>}
        <p>{t('offline.earned')}</p>
        <div class="big-money">💰 {formatMoney(o.earned)}</div>
        <button class="btn primary wide" onClick={() => ctrl.dismissOffline()}>
          {t('offline.collect')}
        </button>
      </div>
    </div>
  );
}

function DevMenu({ ctrl, onClose }: { ctrl: GameController; onClose: () => void }) {
  return (
    <div class="modal-backdrop">
      <div class="modal" data-testid="dev-menu">
        <h2>🛠 {t('dev.title')}</h2>
        <div class="row">
          {[1e3, 1e6, 1e9].map((v) => (
            <button key={v} class="btn small" onClick={() => ctrl.devAddCash(v)}>
              💰 {t('dev.addCash', { value: formatMoney(v) })}
            </button>
          ))}
        </div>
        <p>{t('dev.speed')}</p>
        <div class="row">
          {[1, 10, 100].map((v) => (
            <button key={v} class={`btn small ${ctrl.speed === v ? 'active' : ''}`} onClick={() => (ctrl.speed = v)}>
              x{v}
            </button>
          ))}
        </div>
        <button
          class="btn danger wide"
          onClick={() => {
            if (confirm(t('dev.resetConfirm'))) void ctrl.devReset();
          }}
        >
          {t('dev.reset')}
        </button>
        <button class="btn primary wide" onClick={onClose}>
          {t('dev.close')}
        </button>
      </div>
    </div>
  );
}
