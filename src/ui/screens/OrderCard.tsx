import { CONFIG, getStationDef, orderTimeLeft } from '../../core';
import { fmt, fmtTime, t, tk } from '../../i18n';
import type { GameController } from '../controller';

/** Karta zamówienia specjalnego na górze ekranu Lokal. */
export function OrderCard({ ctrl }: { ctrl: GameController }) {
  const order = ctrl.state.specialOrder;
  if (!order) return null;
  const left = orderTimeLeft(ctrl.state);
  return (
    <div class={`card order ${order.status}`} data-testid="order-card">
      <div class="order-head">
        <strong>{t('order.title')}</strong>
        <span class="muted">{order.status === 'offer' ? `⏳ ${fmtTime(left)}` : order.status === 'active' ? t('order.left', { time: fmtTime(left) }) : ''}</span>
      </div>
      <div class="order-event">{tk(`order.${order.event}`)}</div>
      <div class="order-items">
        {order.items.map((i) => (
          <div class="order-item" key={i.station}>
            <span class="order-emoji">{getStationDef(i.station).emoji}</span>
            {order.status === 'offer' ? (
              <span>× {fmt(i.qty)}</span>
            ) : (
              <div class="progress">
                <div class="progress-fill" style={{ width: `${(i.done / i.qty) * 100}%` }} />
                <span class="progress-text">
                  {fmt(i.done)} / {fmt(i.qty)}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
      {order.status === 'offer' && (
        <>
          <div class="muted">
            {t('order.in', { time: fmtTime(CONFIG.specialOrder.durationSec) })} · {t('order.reward', { stars: order.reward })}
          </div>
          <div class="row">
            <button class="btn primary" onClick={() => ctrl.acceptOrder()}>
              {t('order.accept')}
            </button>
            <button class="btn" onClick={() => ctrl.declineOrder()}>
              {t('order.decline')}
            </button>
          </div>
        </>
      )}
      {order.status === 'done' && (
        <button class="btn primary wide" onClick={() => ctrl.claimOrder()}>
          {t('order.claim', { stars: order.reward })}
        </button>
      )}
    </div>
  );
}
