import { describe, expect, it } from 'vitest';
import pl from '../src/i18n/pl.json';
import en from '../src/i18n/en.json';
import { detectLang, setLang, t } from '../src/i18n';

describe('tłumaczenia', () => {
  it('pl i en mają te same klucze', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(pl).sort());
  });

  it('żaden tekst nie jest pusty', () => {
    for (const dict of [pl, en]) {
      for (const value of Object.values(dict)) expect(value.trim()).not.toBe('');
    }
  });

  it('podstawia parametry i przełącza język', () => {
    setLang('pl');
    expect(t('ui.level', { level: 3 })).toBe('poz. 3');
    setLang('en');
    expect(t('ui.level', { level: 3 })).toBe('lvl 3');
  });

  it('wykrywa język przeglądarki', () => {
    expect(detectLang('pl-PL')).toBe('pl');
    expect(detectLang('en-US')).toBe('en');
    expect(detectLang('de')).toBe('en');
    expect(detectLang(undefined)).toBe('en');
  });
});

describe('teksty dla danych gry', () => {
  it('każde stanowisko ma nazwę po polsku i angielsku', async () => {
    const { STATIONS } = await import('../src/core');
    for (const s of STATIONS) {
      expect(Object.keys(pl)).toContain(`station.${s.id}`);
      expect(Object.keys(en)).toContain(`station.${s.id}`);
    }
  });
});
