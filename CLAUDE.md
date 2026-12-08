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
- src/data/ – stations.json, managers.json, stages.json, config.json (kamienie milowe, limit offline)
- src/ui/screens/ – ekrany Lokal i Menedżerowie, okna; src/services/ – zapis, później reklamy, zakupy, analityka
- src/ui/controller.ts – pętla klatek, autozapis co 10 s, czas offline, zdarzenia (src/ui/events.ts)
- src/ui/fx.ts – wyskakujące kwoty, komunikaty, dźwięki, wibracje; scena reaguje na te same zdarzenia
- src/services/ – storage.ts (zapis), audio.ts (dźwięki z kodu), haptics.ts (wibracje), settings.ts
- tests/*.test.ts – Vitest; tests/e2e/ – Playwright; tools/simulate.ts + tools/bot.ts – symulator balansu (wirtualny gracz)
- Tryb deweloperski: dodaj ?dev do adresu albo stuknij 5 razy w numer wersji na dole
- .github/workflows/ci.yml – testy przy każdym pushu; pages.yml – publikacja na GitHub Pages z gałęzi main

## Postęp
- Etap 0, Etap 1: zaakceptowane.
- Etap 2: działa, ale właściciel uznał grę za mało satysfakcjonującą (brak reakcji, nudne czekanie, brak celu, wygląd).
- Aktualny etap: 2.5 „soczystość” (animacje, dźwięki, wibracje, klienci) – czeka na akceptację. Potem Etap 3 (cele i czekanie).
- Odstępstwa od GDD czekające na decyzję właściciela: progi etapów 100 mln / 10 mld zamiast 1 mln / 1 mld (patrz docs/CHANGELOG.md).
- Po zakończeniu etapu zaktualizuj tę sekcję i dopisz krótkie podsumowanie do docs/CHANGELOG.md.
