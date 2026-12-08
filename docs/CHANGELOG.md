# Dziennik zmian

## Etap 0 – Fundament (2026-12-08)
- Projekt Vite + TypeScript + Phaser 4 + Preact, struktura katalogów zgodna z GDD.
- Scena startowa z napisem, prostym truckiem i licznikiem stuknięć; pasek z wersją i przełącznikiem języka PL/EN.
- Teksty w src/i18n (pl, en); paleta kolorów w src/ui/theme.ts.
- Testy: Vitest (tłumaczenia, zasada „src/core bez Phasera”), Playwright (gra startuje na emulowanym telefonie).
- GitHub Actions: testy przy każdym pushu, publikacja wersji webowej na GitHub Pages z gałęzi main.
