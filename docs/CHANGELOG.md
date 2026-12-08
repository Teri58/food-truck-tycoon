# Dziennik zmian

## Etap 2.5 – Soczystość (2026-12-08)
Na prośbę właściciela (gra „mało satysfakcjonująca”) część oprawy z Etapu 4 zrobiona wcześniej.
- Wyskakujące kwoty „+X” nad stanowiskami, monety lecące z lokalu do licznika, podskok licznika gotówki.
- Klienci w kolejce przy lokalu: przychodzą częściej, gdy zarabiasz, i odchodzą z jedzeniem ze stanowiska, które zarobiło.
- Chodnik, ulica i chmury; konfetti i duży komunikat przy otwarciu lokalu; błysk i komunikat przy kamieniu milowym.
- Komunikaty: nowe stanowisko, zatrudniony menedżer, kamień milowy.
- Dźwięki generowane kodem (stuknięcie, monety, zakup, kamień milowy, menedżer, nowy lokal) i wibracje; przyciski 🔊 / 📳 na dole.
- Przyciski zakupu wypełniają się w miarę zbierania gotówki – widać, ile brakuje.
- Rdzeń: `tick` może zgłaszać, które stanowisko ile zarobiło (bez zmian w ekonomii; symulator bez zmian).

## Etap 2 – Pełna pętla idle (2026-12-08)
- 8 stanowisk w 3 etapach biznesu: Food truck (Zapiekanki, Lemoniada, Frytki), Bistro (Burgery, Kawa, Lody), Restauracja (Pizza, Sushi).
- Etapy otwiera się przyciskiem, gdy wartość firmy (suma zarobków) dojdzie do progu; scena u góry zmienia lokal i kolor tła.
- Kamienie milowe: na poz. 25, 50, 100, 200, 300, 400 cykl skraca się o połowę (src/data/config.json).
- Menedżerowie w src/data/managers.json: imię, portret (tymczasowo emoji), opis; osobny ekran „Menedżerowie”.
- Liczby: 9 999, potem 15 tys. / 2,3 mln / 4,1 mld, potem aa, ab… (po angielsku K/M/B). Do 9 999 pełna liczba zamiast „1,5 tys.” – czytelniej przy małych kwotach.
- Zapis w wersji 2 z migracją z wersji 1 (postęp z Etapu 1 zostaje).
- Menu testowe: gotówka do 1 aa, prędkość czasu do x1000.
- **Strojenie względem GDD:** przy progach z GDD (bistro 1 mln, restauracja 1 mld) symulator pokazał bistro po 7 min zamiast ok. 1 h. Ustawione progi: bistro 100 mln (symulator: 64 min), restauracja 10 mld (ok. 3 h ciągłej gry). Czeka na akceptację właściciela.
- Testy: 39 Vitest (m.in. kamienie milowe, etapy, migracja zapisu, formatowanie, dane i tłumaczenia, cel „bistro po ok. 1 h”), 5 Playwright (m.in. droga truck → restauracja).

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
