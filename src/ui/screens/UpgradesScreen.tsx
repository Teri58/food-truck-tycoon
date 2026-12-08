import { UPGRADES, isUpgradeMaxed, upgradeCost, upgradeLevel } from '../../core';
import { t, tk } from '../../i18n';
import type { GameController } from '../controller';

export function UpgradesScreen({ ctrl }: { ctrl: GameController }) {
  const s = ctrl.state;
  return (
    <div class="list" data-testid="upgrades-screen">
      <div class="hint top">{t('upgrades.hint')}</div>
      {UPGRADES.map((u) => {
        const level = upgradeLevel(s, u.id);
        const maxed = isUpgradeMaxed(s, u.id);
        const cost = upgradeCost(s, u.id);
        return (
          <div class="card upgrade" key={u.id} data-testid={`upgrade-${u.id}`}>
            <div class="portrait">{u.emoji}</div>
            <div class="manager-body">
              <div class="station-name">
                {tk(`upgrade.${u.id}.name`)}{' '}
                <small>{u.maxLevel ? t('upgrades.levelMax', { level, max: u.maxLevel }) : t('upgrades.level', { level })}</small>
              </div>
              <div class="muted">{tk(`upgrade.${u.id}.desc`)}</div>
            </div>
            <button class="btn buy star" disabled={maxed || s.stars < cost} style={{ '--p': `${Math.min(100, (s.stars / cost) * 100)}%` }} onClick={() => ctrl.buyUpgrade(u.id)}>
              <strong>{maxed ? t('upgrades.maxed') : t('upgrades.buy', { cost })}</strong>
            </button>
          </div>
        );
      })}
    </div>
  );
}
