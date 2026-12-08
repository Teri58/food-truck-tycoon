// Oprawa interfejsu: wyskakujące kwoty, komunikaty, „podskoki”, dźwięki i wibracje.
// Działa bezpośrednio na DOM (poza Preactem), żeby nie spowalniać renderowania listy.
import { getManagerForStation, getStageDef, getStationDef } from '../core';
import { fmt, managerName, stageName, stationName, t, tk } from '../i18n';
import { audio } from '../services/audio';
import { haptics } from '../services/haptics';
import type { EventBus, GameEvent } from './events';

/** Co ile ms najwyżej pokazujemy „+kwotę” dla jednego stanowiska (kwoty się sumują) */
const POPUP_EVERY_MS = 350;
/** Dźwięk monet od menedżerów – najwyżej raz na tyle ms, żeby nie męczył */
const MANAGER_COIN_EVERY_MS = 700;

export function startFx(bus: EventBus, layer: HTMLElement): () => void {
  const pending = new Map<string, { amount: number; last: number }>();
  let lastManagerCoin = 0;
  let lastBump = 0;

  const stationEl = (id: string, sel: string) =>
    document.querySelector<HTMLElement>(`[data-testid="station-${id}"] ${sel}`);

  function restartAnim(el: Element | null, cls: string) {
    if (!el) return;
    el.classList.remove(cls);
    void (el as HTMLElement).offsetWidth; // wymusza ponowne odtworzenie animacji CSS
    el.classList.add(cls);
  }

  function popup(id: string, amount: number) {
    const icon = stationEl(id, '.station-icon');
    if (icon) popupAt(icon, `+${fmt(amount)}`);
  }

  function popupAt(target: Element, text: string, extraClass = '') {
    const r = target.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = `fx-popup ${extraClass}`;
    el.textContent = text;
    el.style.left = `${r.left + r.width / 2 + (Math.random() * 20 - 10)}px`;
    el.style.top = `${r.top + 4}px`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  function toast(text: string, kind: 'normal' | 'big' = 'normal') {
    const el = document.createElement('div');
    el.className = `fx-toast ${kind}`;
    el.textContent = text;
    layer.appendChild(el);
    setTimeout(() => el.remove(), kind === 'big' ? 2600 : 1900);
  }

  function onEvent(e: GameEvent) {
    const now = performance.now();
    switch (e.type) {
      case 'earn': {
        const p = pending.get(e.station) ?? { amount: 0, last: 0 };
        p.amount += e.amount;
        if (now - p.last >= POPUP_EVERY_MS) {
          popup(e.station, p.amount);
          p.amount = 0;
          p.last = now;
        }
        pending.set(e.station, p);
        if (e.manual) audio.play('coin');
        else if (now - lastManagerCoin > MANAGER_COIN_EVERY_MS) {
          lastManagerCoin = now;
          audio.play('coin');
        }
        if (now - lastBump > 150) {
          lastBump = now;
          restartAnim(document.querySelector('[data-testid="cash"]'), 'bump');
        }
        break;
      }
      case 'tap':
        audio.play('tap');
        haptics.vibrate('light');
        restartAnim(stationEl(e.station, '.station-icon'), 'squish');
        break;
      case 'buy':
        audio.play(e.firstLevel ? 'hire' : 'buy');
        haptics.vibrate('light');
        restartAnim(stationEl(e.station, '.btn.buy'), 'pop');
        restartAnim(stationEl(e.station, '.level'), 'pop');
        if (e.firstLevel) toast(`${getStationDef(e.station).emoji} ${t('fx.newStation', { station: stationName(e.station) })}`);
        break;
      case 'milestone':
        audio.play('milestone');
        haptics.vibrate('medium');
        restartAnim(document.querySelector(`[data-testid="station-${e.station}"]`), 'flash');
        toast(`⚡ ${t('fx.milestone', { station: stationName(e.station) })}`);
        break;
      case 'hire': {
        const m = getManagerForStation(e.station);
        audio.play('hire');
        haptics.vibrate('medium');
        toast(`${m.portrait} ${t('fx.hired', { name: managerName(m.id) })}`);
        break;
      }
      case 'stage': {
        const def = getStageDef(e.stage);
        audio.play('stage');
        haptics.vibrate('success');
        if (def) toast(`🎉 ${t('fx.stageOpened', { stage: stageName(def.id) })}`, 'big');
        break;
      }
      case 'denied':
        audio.play('denied');
        break;
      case 'rushAvailable':
        audio.play('milestone');
        haptics.vibrate('medium');
        break;
      case 'rushStarted':
        audio.play('stage');
        haptics.vibrate('medium');
        break;
      case 'rushOrder': {
        const btn = document.querySelector(`[data-order-id="${e.orderId}"]`);
        if (btn) popupAt(btn, `+${fmt(e.amount)}`, 'big');
        audio.play('coinBig');
        haptics.vibrate('light');
        restartAnim(document.querySelector('[data-testid="cash"]'), 'bump');
        break;
      }
      case 'rushEnded':
        if (e.served > 0) toast(`🔥 ${t('rush.ended', { count: e.served, amount: fmt(e.earned) })}`, 'big');
        break;
      case 'rushMissed':
        toast(t('rush.missed'));
        break;
      case 'orderOffered':
        audio.play('hire');
        toast(t('order.offered'));
        break;
      case 'orderCompleted':
        audio.play('milestone');
        haptics.vibrate('success');
        toast(t('order.completed'));
        break;
      case 'orderFailed':
        audio.play('denied');
        toast(t('order.failed'));
        break;
      case 'stars':
        audio.play('coinBig');
        haptics.vibrate('medium');
        toast(t('fx.stars', { stars: e.amount }));
        restartAnim(document.querySelector('[data-testid="stars"]'), 'pop');
        break;
      case 'upgrade':
        audio.play('milestone');
        haptics.vibrate('medium');
        toast(`⭐ ${t('fx.upgrade', { name: tk(`upgrade.${e.id}.name`) })}`);
        break;
      case 'dailyDish':
        toast(t('ui.dailyDishBanner', { station: stationName(e.station) }));
        break;
      case 'franchise':
        audio.play('stage');
        haptics.vibrate('success');
        toast(t('franchise.done', { rep: fmt(e.gain) }), 'big');
        break;
      default:
        break;
    }
  }

  // Dźwięk wolno włączyć dopiero po pierwszym dotknięciu ekranu
  const unlock = () => audio.unlock();
  window.addEventListener('pointerdown', unlock);
  const off = bus.on(onEvent);
  return () => {
    off();
    window.removeEventListener('pointerdown', unlock);
  };
}
