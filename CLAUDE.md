# Food Truck Tycoon

Hybrydowa gra idle na Androida (TypeScript, Vite, Phaser, Preact, Capacitor).
Pełna specyfikacja: docs/GDD.md. W razie sprzeczności wygrywa GDD.

## Właściciel
- Nie programuje. Wyjaśniaj prostym językiem, po polsku.
- Każdy etap kończ instrukcją, jak go przetestować na telefonie.
- Rzeczy wymagające kont, haseł i płatności robi właściciel. Podaj mu kroki.

## Zasady kodu
- src/core nie importuje Phasera, Preacta ani API przeglądarki.
- Balans i zawartość tylko w src/data/*.json, nie w kodzie.
- Teksty widoczne dla gracza tylko w src/i18n (pl, en).
- Reklamy, zakupy i analityka przez interfejsy w src/services z wersją testową (mock) do przeglądarki.
- Każda zmiana w ekonomii: test w tests/ i przebieg tools/simulate.ts.
- Nigdy nie commituj kluczy, keystore ani plików google-services.json. Używaj sekretów GitHub.
- Każdy plik grafiki lub dźwięku wpisz do ASSETS.md (źródło, licencja).

## Polecenia
- npm run dev / npm test / npm run simulate / npm run build
- npm run test:e2e – test Playwright w przeglądarce (emulacja telefonu Pixel 7)

## Struktura
- src/main.tsx – start: Phaser (#game) pod spodem, Preact (#ui) na wierzchu
- src/core/ – logika gry (czysty TS); src/scene/ – sceny Phasera; src/ui/ – Preact, theme.ts, style.css
- src/i18n/ – pl.json, en.json, t(), fmt() (liczby: tys./mln/mld/aa), fmtTime()
- src/data/ – stations.json, managers.json, stages.json, upgrades.json, missions.json (szablony), achievements.json, config.json (kamienie milowe, offline, godzina szczytu, zamówienia, danie dnia, franczyza)
- src/core/ – rush.ts, orders.ts, dailyDish.ts, missions.ts, achievements.ts, upgrades.ts, franchise.ts, multipliers.ts, random.ts (losowanie zapisane w stanie)
- src/ui/screens/ – Lokal, Kadra (menedżerowie), Misje (+osiągnięcia), Ulepszenia, Franczyza, RushLayer, OrderCard, okna
- src/ui/controller.ts – pętla klatek, autozapis co 10 s, czas offline, zdarzenia (src/ui/events.ts)
- src/ui/fx.ts – wyskakujące kwoty, komunikaty, dźwięki, wibracje; scena reaguje na te same zdarzenia
- src/services/ – storage.ts (zapis), audio.ts (dźwięki z kodu), haptics.ts (wibracje), settings.ts
- tests/*.test.ts – Vitest; tests/e2e/ – Playwright; tools/simulate.ts + tools/bot.ts – symulator balansu (wirtualny gracz)
- Tryb deweloperski: dodaj ?dev do adresu albo stuknij 5 razy w numer wersji na dole
- .github/workflows/ci.yml – testy przy każdym pushu; pages.yml – publikacja na GitHub Pages z gałęzi main

## Postęp
- Etap 0, Etap 1: zaakceptowane.
- Etap 2 i 2.5 („soczystość”): zaakceptowane (właściciel poprosił o Etap 3).
- Aktualny etap: 3 (czeka na akceptację właściciela).
- Odstępstwa od GDD czekające na decyzję właściciela (patrz docs/CHANGELOG.md): progi etapów 250 mln / 10 mld zamiast 1 mln / 1 mld; franczyza od 500 mld, reputacja ⌊√(Z / 5·10^7)⌋ zamiast ⌊√(Z / 10^6)⌋.
- Symulator sprawdza wszystkie 4 cele balansu z GDD dla 5 różnych dni (danie dnia zmienia tempo).
- Po zakończeniu etapu zaktualizuj tę sekcję i dopisz krótkie podsumowanie do docs/CHANGELOG.md.
