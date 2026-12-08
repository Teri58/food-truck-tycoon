import { useState } from 'preact/hooks';
import { CONFIG, canFranchise, companyValue, franchiseBoost, reputationGain, reputationMultiplier } from '../../core';
import { fmt, t } from '../../i18n';
import type { GameController } from '../controller';

export function FranchiseScreen({ ctrl }: { ctrl: GameController }) {
  const s = ctrl.state;
  const [confirming, setConfirming] = useState(false);
  const can = canFranchise(s);
  const gain = reputationGain(s);
  const boost = franchiseBoost(s);
  const recommended = boost >= CONFIG.franchise.recommendedBoost;
  const value = companyValue(s);
  const pct = Math.min(1, value / CONFIG.franchise.minValue);
  return (
    <div class="list" data-testid="franchise-screen">
      <div class="card franchise">
        <h3>🏢 {t('franchise.title')}</h3>
        <p>{t('franchise.explain')}</p>
        <p class="muted">❌ {t('franchise.lose')}</p>
        <p class="muted">✅ {t('franchise.keep')}</p>
      </div>
      <div class="card franchise">
        <p>🏅 {t('franchise.current', { rep: fmt(s.reputation), mult: fmt(reputationMultiplier(s.reputation)) })}</p>
        <div class="progress">
          <div class="progress-fill gold" style={{ width: `${pct * 100}%` }} />
          <span class="progress-text">{t('franchise.value', { value: fmt(value) })}</span>
        </div>
        {!can ? (
          <p class="muted">{t('franchise.needed', { value: fmt(CONFIG.franchise.minValue) })}</p>
        ) : (
          <>
            <p class="big-line">{t('franchise.gain', { rep: fmt(gain) })}</p>
            <p>{t('franchise.boost', { boost: boost.toFixed(1).replace('.', t('num.decimal')) })}</p>
            <p class={recommended ? 'good' : 'muted'}>
              {recommended
                ? t('franchise.recommended', { boost: CONFIG.franchise.recommendedBoost })
                : t('franchise.notYet', { boost: CONFIG.franchise.recommendedBoost })}
            </p>
          </>
        )}
        <button class="btn danger wide" disabled={!can} onClick={() => setConfirming(true)}>
          {t('franchise.sell')}
        </button>
      </div>
      {confirming && (
        <div class="modal-backdrop">
          <div class="modal" data-testid="franchise-confirm">
            <h2>🏢 {t('franchise.title')}</h2>
            <p>{t('franchise.confirm', { rep: fmt(gain) })}</p>
            <button
              class="btn danger wide"
              onClick={() => {
                setConfirming(false);
                ctrl.franchise();
              }}
            >
              {t('franchise.sell')}
            </button>
            <button class="btn primary wide" onClick={() => setConfirming(false)}>
              {t('dev.close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
