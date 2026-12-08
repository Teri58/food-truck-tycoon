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
- src/i18n/ – pl.json, en.json, funkcja t(); src/data/ – JSON z balansem; src/services/ – reklamy, zakupy, analityka
- src/ui/controller.ts – pętla klatek, autozapis co 10 s, czas offline; src/services/storage.ts – zapis (localStorage)
- tests/*.test.ts – Vitest; tests/e2e/ – Playwright; tools/simulate.ts + tools/bot.ts – symulator balansu (wirtualny gracz)
- Tryb deweloperski: dodaj ?dev do adresu albo stuknij 5 razy w numer wersji na dole
- .github/workflows/ci.yml – testy przy każdym pushu; pages.yml – publikacja na GitHub Pages z gałęzi main

## Postęp
- Etap 0: zaakceptowany.
- Aktualny etap: 1 (czeka na akceptację właściciela)
- Po zakończeniu etapu zaktualizuj tę sekcję i dopisz krótkie podsumowanie do docs/CHANGELOG.md.
