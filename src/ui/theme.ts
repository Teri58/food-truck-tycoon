// Wspólna paleta i grubość konturu dla SVG, CSS i sceny Phasera.
export const theme = {
  colors: {
    background: '#2b2d42',
    surface: '#3d405b',
    primary: '#ef476f',
    accent: '#ffd166',
    success: '#06d6a0',
    text: '#ffffff',
    textMuted: '#c9cbe0',
  },
  /** Kolor nieba (tła sceny) dla etapów biznesu 1–3 */
  stageBackground: ['#2b2d42', '#264653', '#3a2e4f'],
  outlineWidth: 3,
} as const;

/** '#rrggbb' -> 0xrrggbb (format kolorów Phasera) */
export function hexToNumber(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}
