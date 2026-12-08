// Zapis gry na urządzeniu. Teraz: localStorage przeglądarki.
// W Etapie 5 (Android) dojdzie wersja na Capacitor Preferences z tym samym interfejsem.
export interface SaveStorage {
  load(): Promise<string | null>;
  save(text: string): Promise<void>;
  clear(): Promise<void>;
}

const KEY = 'food-truck-tycoon.save';

export const localSaveStorage: SaveStorage = {
  async load() {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  async save(text) {
    try {
      localStorage.setItem(KEY, text);
    } catch {
      // brak miejsca lub tryb prywatny – gra działa dalej bez zapisu
    }
  },
  async clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignorujemy */
    }
  },
};
