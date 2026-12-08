import { fmt, fmtTime, t } from '../../i18n';
import type { GameController } from '../controller';

export function OfflineDialog({ ctrl }: { ctrl: GameController }) {
  const o = ctrl.offline!;
  return (
    <div class="modal-backdrop">
      <div class="modal" data-testid="offline-dialog">
        <h2>{t('offline.title')}</h2>
        <p>{t('offline.away', { time: fmtTime(o.awaySeconds) })}</p>
        {o.awaySeconds > o.seconds && <p class="muted">{t('offline.capped', { time: fmtTime(o.seconds) })}</p>}
        <p>{t('offline.earned')}</p>
        <div class="big-money">💰 {fmt(o.earned)}</div>
        <button class="btn primary wide" onClick={() => ctrl.dismissOffline()}>
          {t('offline.collect')}
        </button>
      </div>
    </div>
  );
}

export function DevMenu({ ctrl, onClose }: { ctrl: GameController; onClose: () => void }) {
  return (
    <div class="modal-backdrop">
      <div class="modal" data-testid="dev-menu">
        <h2>🛠 {t('dev.title')}</h2>
        <div class="row">
          {[1e3, 1e6, 1e9, 1e12].map((v) => (
            <button key={v} class="btn small" data-testid={`dev-cash-${v}`} onClick={() => ctrl.devAddCash(v)}>
              💰 {t('dev.addCash', { value: fmt(v) })}
            </button>
          ))}
        </div>
        <div class="row">
          <button class="btn small" onClick={() => ctrl.devAddStars(50)}>{t('dev.stars')}</button>
          <button class="btn small" data-testid="dev-rush" onClick={() => ctrl.devRush()}>🔥 {t('dev.rush')}</button>
          <button class="btn small" data-testid="dev-order" onClick={() => ctrl.devOrder()}>📋 {t('dev.order')}</button>
        </div>
        <p>{t('dev.speed')}</p>
        <div class="row">
          {[1, 10, 100, 1000].map((v) => (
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
