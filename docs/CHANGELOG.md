# Dziennik zmian

## Etap 1 – Rdzeń ekonomii (2026-12-08)
- src/core: stan gry, jeden zegar `tick`, koszty wykładnicze, kupowanie x1/x10/x100/MAX, menedżerowie (podstawowo), zarobki offline (limit 2 h, odporne na cofanie zegara), zapis z numerem wersji i migracjami.
- 3 stanowiska z src/data/stations.json (Zapiekanki, Lemoniada, Frytki), ustawienia w src/data/config.json.
- Symulator balansu (`npm run simulate`): pierwszy menedżer po ok. 1:10.
- Strojenie względem GDD: 25 gotówki na start, menedżerowie 250 / 6 000 / 75 000 (w GDD nie było cen menedżerów).
- Prosty interfejs: lista stanowisk, paski postępu, okno zarobków offline, menu testowe (?dev lub 5× stuknięcie w wersję).
- Testy: 28 testów Vitest (ekonomia, zapis, offline, balans), 4 testy Playwright (stukanie, zakup, zapis po odświeżeniu, okno offline, menu testowe).

## Etap 0 – Fundament (2026-12-08)
- Projekt Vite + TypeScript + Phaser 4 + Preact, struktura katalogów zgodna z GDD.
- Scena startowa z napisem, prostym truckiem i licznikiem stuknięć; pasek z wersją i przełącznikiem języka PL/EN.
- Teksty w src/i18n (pl, en); paleta kolorów w src/ui/theme.ts.
- Testy: Vitest (tłumaczenia, zasada „src/core bez Phasera”), Playwright (gra startuje na emulowanym telefonie).
- GitHub Actions: testy przy każdym pushu, publikacja wersji webowej na GitHub Pages z gałęzi main.
