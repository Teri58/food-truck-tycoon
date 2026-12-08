import { formatDuration, formatNumber } from '../core/format';
import pl from './pl.json';
import en from './en.json';

export type Lang = 'pl' | 'en';
export type TextKey = keyof typeof pl;

const dictionaries: Record<Lang, Record<TextKey, string>> = { pl, en };

let current: Lang = 'pl';
const listeners = new Set<(lang: Lang) => void>();

export function detectLang(browserLang: string | undefined): Lang {
  return browserLang?.toLowerCase().startsWith('pl') ? 'pl' : 'en';
}

export function getLang(): Lang {
  return current;
}

export function setLang(lang: Lang): void {
  current = lang;
  listeners.forEach((fn) => fn(lang));
}

export function onLangChange(fn: (lang: Lang) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Zwraca tekst w aktualnym języku. {nazwa} w tekście zastępuje wartością z params. */
export function t(key: TextKey, params: Record<string, string | number> = {}): string {
  const text = dictionaries[current][key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? `{${name}}`));
}

/** Nazwa stanowiska z pliku tłumaczeń (klucz station.<id>). */
export function stationName(id: string): string {
  return t(`station.${id}` as TextKey);
}

export function managerName(id: string): string {
  return t(`manager.${id}.name` as TextKey);
}

export function managerBio(id: string): string {
  return t(`manager.${id}.bio` as TextKey);
}

export function stageName(id: string): string {
  return t(`stage.${id}` as TextKey);
}

/** Liczba dla gracza w bieżącym języku: 2,3 mln / 2.3M, potem aa, ab… */
export function fmt(value: number): string {
  return formatNumber(value, {
    decimal: t('num.decimal'),
    group: t('num.group') === ' ' ? ' ' : t('num.group'),
    suffixes: [t('num.thousand'), t('num.million'), t('num.billion')],
    spaceBeforeSuffix: current === 'pl',
  });
}

/** Czas dla gracza w bieżącym języku. */
export function fmtTime(sec: number): string {
  return formatDuration(sec, t('num.decimal'));
}

/** Dowolny klucz złożony z części (np. order.wedding, upgrade.ingredients.name) */
export function tk(key: string, params: Record<string, string | number> = {}): string {
  return t(key as TextKey, params);
}
