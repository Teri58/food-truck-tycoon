import { useState } from 'preact/hooks';
import {
  stationCycleRevenue, stationMultiplier, companyValue, cycleTime, getManagerForStation, getStationDef, isStationAvailable,
  nextMilestone, nextStage, canExpand, purchaseQuote, type BuyMode, type StationState,
} from '../../core';
import { fmt, fmtTime, stageName, stationName, t } from '../../i18n';
import type { GameController } from '../controller';
import { OrderCard } from './OrderCard';

const BUY_MODES: BuyMode[] = [1, 10, 100, 'max'];

/** Wypełnienie przycisku pokazuje, ile brakuje do zakupu */
function affordStyle(cash: number, cost: number) {
  return { '--p': `${Math.min(100, (cash / cost) * 100)}%` };
}

export function BusinessScreen({ ctrl }: { ctrl: GameController }) {
  const [mode, setMode] = useState<BuyMode>(1);
  const s = ctrl.state;
  return (
    <>
      <div class="buy-modes" role="group">
        {BUY_MODES.map((m) => (
          <button key={String(m)} class={`btn small ${m === mode ? 'active' : ''}`} onClick={() => setMode(m)}>
            {m === 'max' ? 'MAX' : `x${m}`}
          </button>
        ))}
      </div>
      <div class="list">
        <OrderCard ctrl={ctrl} />
        {s.dailyDish && isStationAvailable(s, s.dailyDish.station) && (
          <div class="dish-banner">{t('ui.dailyDishBanner', { station: stationName(s.dailyDish.station) })}</div>
        )}
        {s.stations
          .filter((st) => isStationAvailable(s, st.id))
          .map((st) => (
            <StationRow key={st.id} ctrl={ctrl} st={st} mode={mode} />
          ))}
        <StageCard ctrl={ctrl} />
      </div>
    </>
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
      <div class="card station locked" data-testid={`station-${st.id}`}>
        <div class="station-icon">{def.emoji}</div>
        <div class="station-body">
          <div class="station-name">{stationName(st.id)}</div>
        </div>
        <button class="btn buy" disabled={!canBuy} style={affordStyle(ctrl.state.cash, quote.cost)} onClick={() => ctrl.buy(st.id, 1)}>
          <span>{t('ui.buyStation')}</span>
          <strong>{fmt(quote.cost)}</strong>
        </button>
      </div>
    );
  }

  const manager = getManagerForStation(st.id);
  const canHire = !st.hasManager && ctrl.state.cash >= manager.cost;
  const next = nextMilestone(st.level);
  // Szybkie cykle (< 0,2 s) pokazujemy jako pełny pasek, żeby nie migał
  const fast = cycle < 0.2 && st.hasManager;
  return (
    <div class="card station" data-testid={`station-${st.id}`}>
      <button class={`station-icon ${idle ? 'pulse' : ''}`} onClick={() => ctrl.tap(st.id)} aria-label={stationName(st.id)}>
        {def.emoji}
        <span class="level">{st.level}</span>
      </button>
      <div class="station-body">
        <div class="station-name">
          {stationName(st.id)} <small>{t('ui.level', { level: st.level })}</small>
          {stationMultiplier(ctrl.state, st.id) > 1 && <span class="dish-badge">🌟 x{stationMultiplier(ctrl.state, st.id)}</span>}
        </div>
        <div class="progress">
          <div class="progress-fill" style={{ width: `${(fast ? 1 : fill) * 100}%` }} />
          <span class="progress-text">{idle ? t('ui.tap') : `+${fmt(stationCycleRevenue(ctrl.state, st.id))} · ${fmtTime(cycle)}`}</span>
        </div>
        <div class="station-meta">
          {st.hasManager ? (
            <span class="manager on">{manager.portrait} {t('ui.managerWorking')}</span>
          ) : (
            <button class="btn manager" disabled={!canHire} onClick={() => ctrl.hire(st.id)}>
              {manager.portrait} {t('ui.hireManager')} · {fmt(manager.cost)}
            </button>
          )}
          <span class="milestone">⚡ {next ? t('ui.nextMilestone', { level: next }) : t('ui.allMilestones')}</span>
        </div>
      </div>
      <button class="btn buy" disabled={!canBuy} style={affordStyle(ctrl.state.cash, quote.cost)} onClick={() => ctrl.buy(st.id, mode)}>
        <span>{t('ui.buy', { count: quote.count })}</span>
        <strong>{fmt(quote.cost)}</strong>
      </button>
    </div>
  );
}

function StageCard({ ctrl }: { ctrl: GameController }) {
  const s = ctrl.state;
  const next = nextStage(s);
  if (!next) return <div class="card stage-card done">🏆 {t('ui.lastStage')}</div>;
  const value = companyValue(s);
  const ready = canExpand(s);
  const pct = Math.min(1, value / next.unlockValue);
  return (
    <div class={`card stage-card ${ready ? 'ready' : ''}`} data-testid="stage-card">
      <div class="stage-title">
        {next.emoji} {t('ui.nextStage', { stage: stageName(next.id) })}
      </div>
      <div class="progress">
        <div class="progress-fill gold" style={{ width: `${pct * 100}%` }} />
        <span class="progress-text">
          {t('ui.companyValue')}: {fmt(value)} / {fmt(next.unlockValue)}
        </span>
      </div>
      {ready && (
        <button class="btn primary wide" onClick={() => ctrl.expand()}>
          {t('ui.expand', { stage: stageName(next.id) })}
        </button>
      )}
      <div class="hint">{t('ui.expandHint')}</div>
    </div>
  );
}
