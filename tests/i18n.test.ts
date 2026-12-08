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
    expect(t('boot.tapped', { count: 3 })).toBe('Działa! Stuknięcia: 3');
    setLang('en');
    expect(t('boot.tapped', { count: 3 })).toBe('It works! Taps: 3');
  });

  it('wykrywa język przeglądarki', () => {
    expect(detectLang('pl-PL')).toBe('pl');
    expect(detectLang('en-US')).toBe('en');
    expect(detectLang('de')).toBe('en');
    expect(detectLang(undefined)).toBe('en');
  });
});
