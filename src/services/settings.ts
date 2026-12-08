// Ustawienia gracza zapisane w przeglądarce (osobno od zapisu gry).
export interface Settings {
  sound: boolean;
  vibration: boolean;
}

const KEY = 'food-truck-tycoon.settings';
const defaults: Settings = { sound: true, vibration: true };

export function loadSettings(): Settings {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...defaults };
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* ignorujemy */
  }
}
