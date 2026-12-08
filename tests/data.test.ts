import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, CONFIG, MANAGERS, MISSION_TEMPLATES, STAGES, STATIONS, UPGRADES } from '../src/core';
import pl from '../src/i18n/pl.json';
import en from '../src/i18n/en.json';

describe('dane gry', () => {
  it('8 stanowisk, każde z menedżerem', () => {
    expect(STATIONS).toHaveLength(8);
    for (const s of STATIONS) expect(MANAGERS.filter((m) => m.station === s.id)).toHaveLength(1);
  });

  it('3 etapy, każde stanowisko w istniejącym etapie', () => {
    expect(STAGES.map((s) => s.stage)).toEqual([1, 2, 3]);
    for (const s of STATIONS) expect(STAGES.some((st) => st.stage === s.stage)).toBe(true);
  });

  it('wszystko ma teksty po polsku i angielsku', () => {
    const keys = [
      ...STATIONS.map((s) => `station.${s.id}`),
      ...MANAGERS.flatMap((m) => [`manager.${m.id}.name`, `manager.${m.id}.bio`]),
      ...STAGES.map((s) => `stage.${s.id}`),
      ...UPGRADES.flatMap((u) => [`upgrade.${u.id}.name`, `upgrade.${u.id}.desc`]),
      ...ACHIEVEMENTS.map((a) => `achievement.${a.id}`),
      ...MISSION_TEMPLATES.map((m) => `missions.${m.kind}`),
      ...CONFIG.specialOrder.events.map((e) => `order.${e}`),
    ];
    for (const k of keys) {
      expect(Object.keys(pl), `pl: ${k}`).toContain(k);
      expect(Object.keys(en), `en: ${k}`).toContain(k);
    }
  });
});
