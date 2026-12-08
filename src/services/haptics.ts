// Wibracje telefonu. W przeglądarce: navigator.vibrate (Android). W Etapie 5 – wtyczka Capacitor Haptics.
export type Haptic = 'light' | 'medium' | 'success';

const PATTERNS: Record<Haptic, number | number[]> = {
  light: 12,
  medium: 30,
  success: [30, 60, 40],
};

export const haptics = {
  enabled: true,
  vibrate(kind: Haptic): void {
    if (!this.enabled) return;
    try {
      navigator.vibrate?.(PATTERNS[kind]);
    } catch {
      /* niektóre przeglądarki nie wspierają */
    }
  },
};
