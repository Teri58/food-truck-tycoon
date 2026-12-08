import { MANAGERS, getStageDef, getStation, getStationDef, isStationAvailable } from '../../core';
import { fmt, managerBio, managerName, stageName, stationName, t } from '../../i18n';
import type { GameController } from '../controller';

export function ManagersScreen({ ctrl }: { ctrl: GameController }) {
  const s = ctrl.state;
  return (
    <div class="list" data-testid="managers-screen">
      <div class="hint top">{t('managers.hint')}</div>
      {MANAGERS.map((m) => {
        const st = getStation(s, m.station);
        const available = isStationAvailable(s, m.station);
        const stage = getStageDef(getStationDef(m.station).stage);
        let action;
        if (st.hasManager) action = <span class="badge ok">✔ {t('managers.hired')}</span>;
        else if (!available) action = <span class="badge">🔒 {t('managers.locked', { stage: stageName(stage!.id) })}</span>;
        else if (st.level <= 0) action = <span class="badge">{t('managers.needStation')}</span>;
        else
          action = (
            <button class="btn primary" disabled={s.cash < m.cost} onClick={() => ctrl.hire(m.station)}>
              {t('managers.hire', { cost: fmt(m.cost) })}
            </button>
          );
        return (
          <div class={`card manager-card ${available ? '' : 'locked'}`} key={m.id} data-testid={`manager-${m.id}`}>
            <div class="portrait">{available ? m.portrait : '❔'}</div>
            <div class="manager-body">
              <div class="station-name">{managerName(m.id)}</div>
              <div class="muted">
                {getStationDef(m.station).emoji} {t('managers.station', { station: stationName(m.station) })}
              </div>
              <div class="bio">„{managerBio(m.id)}”</div>
              <div class="manager-action">{action}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
