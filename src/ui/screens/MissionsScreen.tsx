import { ACHIEVEMENTS, isAchieved, isClaimed, missionProgress, statValue, type Mission } from '../../core';
import { fmt, stationName, t, tk } from '../../i18n';
import type { GameController } from '../controller';

function missionText(m: Mission): string {
  const station = m.station ? stationName(m.station) : '';
  const target = m.kind === 'earn' ? fmt(m.target) : m.target;
  return tk(`missions.${m.kind}`, { station, target });
}

export function MissionsScreen({ ctrl }: { ctrl: GameController }) {
  const s = ctrl.state;
  const achievements = [...ACHIEVEMENTS].sort((a, b) => {
    // Do odebrania na górze, odebrane na dole
    const rank = (id: string, done: boolean) => (isClaimed(s, id) ? 2 : done ? 0 : 1);
    return rank(a.id, isAchieved(s, a)) - rank(b.id, isAchieved(s, b));
  });
  return (
    <div class="list" data-testid="missions-screen">
      <div class="hint top">{t('missions.hint')}</div>
      {s.missions.map((m) => {
        const p = missionProgress(s, m);
        const pct = Math.min(1, p.current / p.target);
        return (
          <div class={`card mission ${p.done ? 'ready' : ''}`} key={m.id} data-testid={`mission-${m.id}`}>
            <div class="mission-text">🎯 {missionText(m)}</div>
            <div class="mission-row">
              <div class="progress">
                <div class="progress-fill" style={{ width: `${pct * 100}%` }} />
                <span class="progress-text">
                  {m.kind === 'earn' ? `${fmt(p.current)} / ${fmt(p.target)}` : `${p.current} / ${p.target}`}
                </span>
              </div>
              <button class="btn primary small" disabled={!p.done} onClick={() => ctrl.claimMission(m.id)}>
                {t('missions.claim', { stars: m.reward })}
              </button>
            </div>
          </div>
        );
      })}

      <h3 class="section-title">🏆 {t('achievements.title')}</h3>
      {achievements.map((a) => {
        const claimed = isClaimed(s, a.id);
        const done = isAchieved(s, a);
        const value = Math.min(statValue(s, a.stat), a.target);
        return (
          <div class={`card achievement ${claimed ? 'claimed' : done ? 'ready' : ''}`} key={a.id} data-testid={`achievement-${a.id}`}>
            <div class="achievement-icon">{a.emoji}</div>
            <div class="achievement-body">
              <div class="station-name">{tk(`achievement.${a.id}`)}</div>
              {!claimed && !done && (
                <div class="muted">
                  {a.stat === 'lifetimeEarned' ? `${fmt(value)} / ${fmt(a.target)}` : `${value} / ${a.target}`}
                </div>
              )}
            </div>
            {claimed ? (
              <span class="badge ok">✔ {t('achievements.claimed')}</span>
            ) : (
              <button class="btn primary small" disabled={!done} onClick={() => ctrl.claimAchievement(a.id)}>
                ⭐ {a.reward}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
