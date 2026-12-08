import { CONFIG, getStationDef, isRushActive, isRushAvailable, rushTimeLeft } from '../../core';
import { t } from '../../i18n';
import type { GameController } from '../controller';

/** Godzina szczytu nad sceną: przycisk startu albo zamówienia do stukania. */
export function RushLayer({ ctrl }: { ctrl: GameController }) {
  const s = ctrl.state;
  if (isRushAvailable(s)) {
    return (
      <button class="rush-start" data-testid="rush-start" onClick={() => ctrl.startRush()}>
        {t('rush.available')} <span class="rush-timer">{Math.ceil(rushTimeLeft(s))} s</span>
      </button>
    );
  }
  if (!isRushActive(s)) return null;
  const owned = s.stations.filter((st) => st.level > 0);
  const left = rushTimeLeft(s);
  return (
    <div class="rush-layer" data-testid="rush-layer">
      <div class="rush-bar">
        <div class="rush-bar-fill" style={{ width: `${(left / CONFIG.rush.durationSec) * 100}%` }} />
        <span>
          {t('rush.active')} · {Math.ceil(left)} s · {s.rush.served}
        </span>
      </div>
      {s.rush.pending.map((id) => {
        // Stałe, równomiernie rozłożone miejsce dla każdego zamówienia (ciąg złotego podziału)
        const x = 12 + ((id * 0.618034) % 1) * 76;
        const y = 34 + ((id * 0.7548777) % 1) * 50;
        const st = owned[(id * 7) % owned.length];
        return (
          <button
            key={id}
            class="rush-order"
            data-testid="rush-order"
            data-order-id={id}
            style={{ left: `${x}%`, top: `${y}%` }}
            onPointerDown={() => ctrl.serveRush(id)}
          >
            {st ? getStationDef(st.id).emoji : '🍽️'}
          </button>
        );
      })}
    </div>
  );
}
