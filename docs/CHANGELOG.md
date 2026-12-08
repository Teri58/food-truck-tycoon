# Dziennik zmian

## Etap 3 – Pętla aktywna i prestiż (2026-12-08)
- **Godzina szczytu:** co ok. 10 min (±2 min) przycisk „🔥 Godzina szczytu!” czeka 60 s. Po starcie przez 30 s pojawiają się zamówienia do stukania, każde warte 3 s przychodu × 3. Nieużyta przepada bez kary.
- **Zamówienia specjalne:** co 15 min oferta (np. „Catering na wesele: 110 🥖 i 18 🍋 w 5 min”), ilości dobierane do tempa stanowisk. Nagroda: gwiazdki.
- **Danie dnia:** raz dziennie (data z telefonu) jedno stanowisko z otwartego etapu zarabia x2.
- **Misje:** zawsze 3 aktywne, losowane z szablonów (ulepsz, kup, zatrudnij, zarób, obsłuż zamówienia, zamówienie specjalne). Nagroda: gwiazdki.
- **Osiągnięcia:** 15 jednorazowych nagród w gwiazdkach.
- **Ulepszenia globalne za gwiazdki:** Lepsze składniki (+10% zarobków/poz.), Dłuższa zmiana (offline +1 h, do 8 h), Szybka obsługa (zamówienia w szczycie +50%), Duzi klienci (+1 ⭐ za zamówienie).
- **Franczyza:** od wartości firmy 500 mld. Traci się gotówkę, poziomy i lokal; zostają reputacja (+2% zarobków za punkt), menedżerowie, gwiazdki, ulepszenia, misje, osiągnięcia. Gra poleca sprzedaż, gdy zarobki wzrosną co najmniej 3×.
- 5 zakładek na dole (Lokal, Kadra, Misje, Ulepszenia, Franczyza) z kropką, gdy coś czeka na odebranie.
- Zapis w wersji 3 z migracją (postęp zostaje).
- **Symulator:** wirtualny gracz korzysta ze wszystkich funkcji; nowy model „typowego gracza” (8 sesji po 5 min dziennie, przerwy 2 h, noc 8 h). Każdy cel liczony dla 5 różnych dni.
- **Wyniki:** pierwszy menedżer 56–71 s ✅; bistro 45–68 min ✅; pierwsza franczyza 1 d 9 h – 1 d 21 h ✅; powrót po franczyzie 2,1–6,1× szybszy ✅.
- **Strojenie względem GDD (do akceptacji):** bistro 250 mln (było 100 mln – nowe bonusy przyspieszyły grę); franczyza od 500 mld; reputacja ⌊√(Z / 5·10^7)⌋ zamiast ⌊√(Z / 10^6)⌋ – przy wzorze z GDD pierwsza franczyza dawała x21 zarobków i gra „wybuchała”.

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
