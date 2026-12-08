# Food Truck Tycoon – plan gry dla Claude Code

Dec 8, 2026 · @Konrad

## Przegląd

Food Truck Tycoon to hybrydowa gra idle na Androida. Gracz zaczyna od jednego food trucka z zapiekankami, a kończy z siecią franczyz w kilku miastach. Celem pierwszego etapu jest MVP z jednym miastem, opublikowane w Sklepie Play.

**Założenia projektu**

- Cały kod pisze Claude (w Claude Code). Właściciel nie programuje: testuje na telefonie, podejmuje decyzje i obsługuje konta (Google Play, AdMob).
- Platforma: Android, telefon w pionie. iOS nie jest celem, ale technologia go nie wyklucza.
- Model biznesowy: gra darmowa, zarabia na reklamach nagradzanych i zakupach w grze.
- Sesje krótkie (2–5 minut), gra postępuje także offline.
- Język gry: polski i angielski od pierwszej wersji (teksty w plikach tłumaczeń, nie w kodzie).

**Czego nie robimy w MVP:** trybu wieloosobowego, rankingów, kont w chmurze, własnej grafiki 3D.

## Rozgrywka

Gra łączy trzy pętle: idle (minuty), aktywną (sekundy) i prestiż (dni). Każda daje inny powód, żeby wrócić.

### Pętla idle

1. Stanowisko (np. grill) produkuje porcje w cyklu, np. 3 sekundy.
2. Każda porcja daje gotówkę.
3. Za gotówkę gracz ulepsza stanowisko: wyższa wartość porcji, a co 25 poziomów krótszy cykl.
4. Do pierwszego menedżera gracz musi stuknąć stanowisko, żeby wystartowało. Menedżer automatyzuje je na stałe.
5. Po powrocie do gry gracz dostaje zarobki offline (limit: 2 godziny, potem do wydłużenia).

### Pętla aktywna

- **Godzina szczytu:** co ok. 10 minut pojawia się kolejka klientów na 30 sekund. Gracz stuka zamówienia i zarabia x3. Kto nie zagra, nic nie traci.
- **Zamówienie specjalne:** np. catering na wesele: „40 zapiekanek i 20 lemoniad w 5 minut”. Nagroda: gwiazdki (waluta do ulepszeń globalnych).
- **Danie dnia:** raz dziennie losowe danie ma x2 popytu. Zachęca do codziennego logowania.

### Prestiż: franczyza

Gdy gracz osiągnie próg wartości firmy, może ją sprzedać. Traci gotówkę i poziomy stanowisk, ale dostaje „reputację”. Każdy punkt reputacji to stały bonus do zarobków. W pełnej grze kolejne franczyzy otwierają nowe miasta z innym menu (np. Kraków → Berlin → Tokio).

### Waluty

| Waluta | Skąd | Na co |
| --- | --- | --- |
| Gotówka | Sprzedaż jedzenia | Ulepszenia, nowe stanowiska, menedżerowie |
| Gwiazdki | Zamówienia specjalne, osiągnięcia | Ulepszenia globalne (np. +10% do wszystkiego) |
| Reputacja | Prestiż | Stały mnożnik zarobków |
| Klejnoty (premium) | Zakupy, rzadkie nagrody | Przyspieszenia, kosmetyka |

## Zawartość MVP

MVP to jedno miasto w trzech etapach biznesu, 8 stanowisk i pełna pętla prestiżu. Tyle wystarczy na ok. 2–3 tygodnie gry przed pierwszą franczyzą.

### Etapy biznesu (jedno miasto)

| Etap | Odblokowanie | Stanowiska |
| --- | --- | --- |
| 1. Food truck | Start | Zapiekanki, Lemoniada, Frytki |
| 2. Bistro | Wartość firmy 1 mln | Burgery, Kawa, Lody |
| 3. Restauracja | Wartość firmy 1 mld | Pizza, Sushi |

Każdy etap zmienia tło i wygląd lokalu. Stanowiska z poprzednich etapów zostają i dalej zarabiają.

### Menedżerowie

- Jeden menedżer na stanowisko, kupowany za gotówkę.
- Każdy ma imię, portret i krótki tekst (np. „Pani Halina – 30 lat przy grillu”).
- Lepsi menedżerowie (za gwiazdki) dają bonus, np. –10% kosztu ulepszeń stanowiska.

### Osiągnięcia i misje

- 3 aktywne misje naraz, np. „Ulepsz frytki do poz. 50”. Nagroda: gwiazdki.
- Lista osiągnięć z nagrodami jednorazowymi.

### Samouczek

Pierwsze 3 minuty prowadzą gracza krok po kroku: stuknij grill, ulepsz go, kup drugie stanowisko, zatrudnij menedżera. Postać przewodnika: właściciel trucka (np. „Wujek Zenek”). Samouczek musi dać się pominąć.

### Ekrany

1. Ekran główny: widok food trucka z klientami u góry, lista stanowisk pod spodem.
2. Menedżerowie.
3. Ulepszenia globalne (gwiazdki).
4. Misje i osiągnięcia.
5. Franczyza (prestiż).
6. Sklep (zakupy i reklamy).
7. Ustawienia: dźwięk, język, prywatność i zgody, przywracanie zakupów.
8. Okno powitalne z zarobkami offline.

## Ekonomia

Koszty rosną wykładniczo, a przychody liniowo z poziomem i skokowo z kamieniami milowymi. Dzięki temu gracz zawsze ma coś blisko do kupienia. Wszystkie liczby poniżej są startowe: Claude Code ma zbudować symulator balansu i stroić je na nim, nie na wyczucie.

### Wzory

Koszt kolejnego poziomu stanowiska (n = obecny poziom, w = współczynnik wzrostu):

```latex
koszt(n) = koszt_{baz} \cdot w^{n}
```

Przychód z jednego cyklu:

```latex
przychod = przychod_{baz} \cdot n \cdot M_{kamienie} \cdot (1 + 0{,}02 \cdot reputacja) \cdot M_{gwiazdki}
```

- Kamienie milowe: na poziomach 25, 50, 100, 200, 300, 400 cykl skraca się o połowę.
- Reputacja za franczyzę (Z = zarobki od ostatniej franczyzy):

```latex
reputacja = \lfloor \sqrt{Z / 10^{6}} \rfloor
```

- Zarobki offline: zarobki na sekundę × czas nieobecności, limit 2 godziny (ulepszenia wydłużają go do 8 godzin). Reklama podwaja wynik.
- Duże liczby wyświetlane po polsku: 1,5 tys., 2,3 mln, 4,1 mld, potem notacja literowa (aa, ab…).

### Stanowiska: liczby startowe

| Stanowisko | Koszt zakupu | Przychód na cykl | Cykl | Wzrost kosztu w |
| --- | --- | --- | --- | --- |
| Zapiekanki | 5 | 1 | 1 s | 1,07 |
| Lemoniada | 60 | 60 | 3 s | 1,15 |
| Frytki | 720 | 540 | 6 s | 1,14 |
| Burgery | 8 640 | 4 320 | 12 s | 1,13 |
| Kawa | 103 680 | 51 840 | 24 s | 1,12 |
| Lody | 1 244 160 | 622 080 | 96 s | 1,11 |
| Pizza | 14 929 920 | 7 464 960 | 384 s | 1,10 |
| Sushi | 179 159 040 | 89 579 520 | 1 536 s | 1,09 |

Każde kolejne stanowisko kosztuje 12 razy więcej, ale ma dłuższy cykl i wolniej drożeje. To utrzymuje sens ulepszania także tych starszych.

### Cele balansu (do sprawdzenia w symulatorze)

- Pierwszy menedżer w ciągu 2 minut.
- Bistro po ok. 1 godzinie aktywnej gry.
- Pierwsza franczyza opłacalna po 1–2 dniach.
- Po każdej franczyzie powrót do poprzedniego poziomu jest co najmniej 2 razy szybszy.

## Monetyzacja

Gra zarabia głównie na reklamach nagradzanych, które gracz ogląda z własnej woli. Zakupy dają wygodę i stałe bonusy, ale nie są potrzebne, żeby skończyć grę.

### Reklamy nagradzane

| Miejsce | Nagroda | Limit |
| --- | --- | --- |
| Okno zarobków offline | Zarobki x2 | Za każdym powrotem |
| Przycisk „Boost” | Zarobki x2 przez 4 godziny (sumuje się do 12 h) | Bez limitu |
| Godzina szczytu | Wydłużenie o 30 s | 1 na szczyt |
| Codzienna skrzynka | Gwiazdki lub klejnoty | 3 dziennie |

### Zakupy w grze

| Produkt | Typ | Co daje |
| --- | --- | --- |
| Bez reklam | Jednorazowy | Nagrody z reklam bez oglądania |
| Pakiet startowy | Jednorazowy, tylko pierwsze 3 dni | Klejnoty + złoty menedżer |
| Klejnoty (3 pakiety) | Zużywalny | Waluta premium |
| Stały mnożnik x2 | Jednorazowy | Wszystkie zarobki x2 na zawsze |

Ceny ustawia właściciel w Play Console. Do testów służą testowe identyfikatory produktów.

### Zasady

- Brak reklam wymuszonych (pełnoekranowych bez zgody gracza) w MVP.
- Gra musi być do przejścia bez płacenia.
- Okno zgody na reklamy (RODO) przy pierwszym uruchomieniu w UE, przez narzędzie Google UMP.
- Przycisk „Przywróć zakupy” w ustawieniach.
- Gra nie jest kierowana do dzieci (oznaczenie 13+), żeby nie podlegać zasadom rodzinnym Google Play.

## Grafika, dźwięk i interfejs

Wszystkie grafiki i dźwięki MVP powstają bez ręcznego szukania assetów: ikony jedzenia pochodzą z darmowych zestawów emoji, resztę Claude rysuje w SVG, a efekty dźwiękowe generuje kodem. Styl to płaska, kolorowa grafika 2D, czytelna na małym ekranie.

### Skąd bierze się każda grafika

| Element | Źródło | Licencja |
| --- | --- | --- |
| Jedzenie, monety, gwiazdki, klejnoty | [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (styl 3D) | MIT |
| Zapasowe ikony | [Google Noto Emoji](https://github.com/googlefonts/noto-emoji) | Apache 2.0 |
| Food truck, bistro, restauracja, tła | Rysowane przez Claude w SVG | Własne |
| Klienci i menedżerowie (prosty styl) | Rysowane przez Claude w SVG, warianty kolorów z jednego wzoru | Własne |
| Przyciski, okna, paski postępu | CSS i SVG | Własne |
| Efekty dźwiękowe | Generowane kodem (synteza w stylu sfxr) | Własne |
| Muzyka w tle | Prosta melodia generowana kodem; ewentualnie jeden utwór CC0 dodany ręcznie | Własne / CC0 |

- Claude Code sprawdza licencję każdego zestawu przed użyciem i wpisuje źródło każdego pliku do `ASSETS.md`. Licencje MIT i Apache wymagają podania autorstwa na ekranie „Informacje”.
- Grafiki SVG mają wspólną paletę kolorów i grubość konturu (zapisane w `src/ui/theme.ts`), żeby emoji i rysunki wyglądały spójnie.
- Poprawki wyglądu zgłaszamy słowami, np. „truck bardziej czerwony, dodaj markizę w paski”.

### Co zamówić później

Ikona aplikacji (512×512 px) i grafika promocyjna (1024×500 px) decydują o kliknięciach w sklepie. Na test zamknięty wystarczą wersje od Claude. Przed premierą warto je zamówić u grafika albo zrobić w zewnętrznym generatorze obrazów z licencją komercyjną.

### Interfejs

- Telefon w pionie, przyciski min. 48×48 dp, najważniejsze akcje w dolnej połowie ekranu (zasięg kciuka).
- Przycisk „Kup x1 / x10 / x100 / MAX”.
- Animacje: pasek postępu cyklu na każdym stanowisku, monety wylatujące z trucka, klienci w kolejce.
- Płynność: 60 kl./s na telefonie z Androidem 10 i 3 GB RAM.
- Osobne suwaki głośności muzyki i efektów.

## Technologia i architektura

Grę piszemy w TypeScript jako aplikację webową i pakujemy ją w Androida przez Capacitor. Cały projekt to wtedy tekst i kod, które Claude może pisać, uruchamiać i testować w przeglądarce. Unity odpada, bo wymaga klikania w edytorze, którego Claude nie obsłuży.

### Stack

| Warstwa | Wybór | Po co |
| --- | --- | --- |
| Język i budowanie | TypeScript + Vite | Szybkie budowanie, typy łapią błędy |
| Scena gry | Phaser | Animowany truck, klienci, monety |
| Interfejs | Preact + CSS na wierzchu sceny | Listy, przyciski, okna – łatwe dla AI |
| Pakowanie na Androida | Capacitor | Zamienia grę webową w aplikację (.aab) |
| Reklamy | @capacitor-community/admob | Reklamy nagradzane + okno zgody UMP |
| Zakupy | RevenueCat (wtyczka Capacitor) | Obsługa Google Play Billing i weryfikacja zakupów |
| Analityka i błędy | Firebase Analytics + Crashlytics | Gdzie gracze odpadają, raporty awarii |
| Zapis gry | Capacitor Preferences (JSON) | Zapis lokalny na telefonie |
| Testy | Vitest + Playwright | Testy ekonomii i zrzuty ekranu w przeglądarce |
| Budowanie .aab | GitHub Actions | Podpisany plik do Sklepu Play bez Android Studio |

### Zasady architektury

- **Logika oddzielona od wyświetlania.** Cała ekonomia i stan gry to czysty TypeScript bez Phasera i bez DOM. Dzięki temu da się ją testować i symulować przyspieszony czas.
- **Zawartość w danych.** Stanowiska, menedżerowie, misje i ulepszenia są w plikach JSON. Zmiana balansu nie wymaga zmian w kodzie.
- **Jeden zegar gry.** Stan aktualizuje funkcja `tick(stan, dt)`. Zarobki offline liczą się tą samą ścieżką.
- **Zapis.** Autozapis co 10 s i przy wyjściu z aplikacji. Zapis ma numer wersji i migracje. Cofnięcie zegara w telefonie nie daje zarobków.
- **Tryb deweloperski.** Ukryte menu w wersji testowej: dodaj gotówkę, przyspiesz czas x100, reset zapisu.

### Struktura katalogów

```
food-truck-tycoon/
  CLAUDE.md            instrukcje dla Claude Code
  ASSETS.md            licencje grafik i dźwięków
  src/core/            ekonomia, stan, tick, zapis (bez Phasera)
  src/data/            stations.json, managers.json, missions.json
  src/scene/           sceny Phasera
  src/ui/              komponenty Preact
  src/services/        reklamy, zakupy, analityka (z wersjami testowymi)
  src/i18n/            pl.json, en.json
  tools/simulate.ts    symulator balansu
  tests/
  android/             projekt Capacitor
  .github/workflows/   budowanie .aab
```

## Plan etapów dla Claude Code

Pracę dzielimy na 8 etapów. Każdy kończy się wersją, którą właściciel sprawdza na telefonie. Od etapu 0 gra jest dostępna w przeglądarce telefonu (GitHub Pages), więc testowanie nie czeka na wersję na Androida. Claude Code dostaje jeden etap naraz i nie przechodzi dalej bez akceptacji.

&#91;embedded content: etapy budowy gry · 8 etapów\]

1. **Etap 0 – Fundament.** Repozytorium, Vite + TypeScript + Phaser + Preact, CLAUDE.md, testy uruchamiane w GitHub Actions, automatyczna publikacja wersji webowej na GitHub Pages.
   - Gotowe, gdy: pusta scena z napisem otwiera się w przeglądarce telefonu pod stałym adresem.
2. **Etap 1 – Rdzeń ekonomii.** `src/core`: stan, `tick`, 3 stanowiska z JSON, ulepszenia x1/x10/MAX, zapis, zarobki offline, symulator balansu. Interfejs prosty, bez grafiki.
   - Gotowe, gdy: testy przechodzą, symulator pokazuje pierwszego menedżera przed 2. minutą, zapis przetrwa odświeżenie strony.
3. **Etap 2 – Pełna pętla idle.** 8 stanowisk, menedżerowie, kamienie milowe, 3 etapy biznesu, formatowanie liczb, polski i angielski.
   - Gotowe, gdy: da się przejść od trucka do restauracji (z przyspieszonym czasem w trybie deweloperskim).
4. **Etap 3 – Pętla aktywna i prestiż.** Godzina szczytu, zamówienia specjalne, danie dnia, misje, osiągnięcia, franczyza i reputacja.
   - Gotowe, gdy: symulator spełnia cele balansu z sekcji Ekonomia.
5. **Etap 4 – Oprawa.** Ikony z Fluent Emoji, grafiki SVG, dźwięki generowane kodem, animacje, dźwięk, samouczek, ustawienia, ASSETS.md.
   - Gotowe, gdy: właściciel akceptuje wygląd na telefonie, gra ma 60 kl./s.
6. **Etap 5 – Android.** Capacitor, targetSdk 36, workflow budujący podpisany .aab i .apk do instalacji testowej.
   - Gotowe, gdy: właściciel instaluje grę z pliku .apk na telefonie i zapis działa po zamknięciu aplikacji.
7. **Etap 6 – Monetyzacja i analityka.** AdMob z reklamami testowymi, okno zgody UMP, RevenueCat z produktami testowymi, Firebase Analytics i Crashlytics.
   - Gotowe, gdy: testowa reklama daje nagrodę, testowy zakup działa i da się go przywrócić.
8. **Etap 7 – Wydanie.** Polityka prywatności, teksty i zrzuty do sklepu, test wewnętrzny, test zamknięty 14 dni, poprawki z uwag testerów, wniosek o produkcję.
   - Gotowe, gdy: gra jest w Sklepie Play.

## Publikacja w Sklepie Play

Najdłuższy element publikacji to test zamknięty: nowe konto osobiste potrzebuje co najmniej 12 testerów zapisanych bez przerwy przez 14 dni ([Google Play Console Help](https://support.google.com/googleplay/android-developer/answer/14151465)). Nowa aplikacja musi celować w Androida 16, czyli API 36 ([wymagania Google Play](https://support.google.com/googleplay/android-developer/answer/11926878)). Konto deweloperskie kosztuje jednorazowo 25 USD.

### Robi właściciel

- [ ] Założyć konto Google Play Console (25 USD) i przejść weryfikację tożsamości
- [ ] Założyć profil płatności (żeby sprzedawać zakupy w grze)
- [ ] Założyć konta AdMob, RevenueCat i Firebase; przekazać Claude identyfikatory (nie hasła)
- [ ] Zebrać 15–20 testerów z kontami Google (zapas na wypadek rezygnacji)
- [ ] Instalować wersje testowe na własnym telefonie i zgłaszać uwagi
- [ ] Przechowywać kopię klucza podpisu (keystore) w bezpiecznym miejscu
- [ ] Ustawić ceny produktów w Play Console
- [ ] Wypełnić kwestionariusz oceny wiekowej, grupę docelową (13+) i formularz „Bezpieczeństwo danych” (Claude przygotuje odpowiedzi)
- [ ] Kliknąć wysyłkę do recenzji i wniosek o dostęp do wersji produkcyjnej

### Robi Claude

- [ ] Cały kod gry, testy i symulator balansu
- [ ] Konfiguracja Capacitor z targetSdk 36
- [ ] Workflow GitHub Actions budujący podpisany plik .aab
- [ ] Polityka prywatności (strona do opublikowania, np. na GitHub Pages)
- [ ] Teksty do karty w sklepie po polsku i angielsku
- [ ] Projekty zrzutów ekranu do sklepu (z gry w przeglądarce)
- [ ] Odpowiedzi do formularza „Bezpieczeństwo danych” na podstawie użytych bibliotek

### Kolejność wydania

1. Test wewnętrzny (sam właściciel, bez recenzji Google).
2. Test zamknięty z testerami, minimum 14 dni.
3. Wniosek o dostęp do produkcji.
4. Wydanie stopniowe: najpierw 10–20% użytkowników, potem 100%.

## Prompt startowy i CLAUDE.md

Claude Code pracuje na repozytorium GitHub, więc pierwszy krok to puste repozytorium `food-truck-tycoon` podłączone w zakładce Claude Code. Ten dokument trzeba wyeksportować do Markdown i dodać do repozytorium jako `docs/GDD.md`: to on jest źródłem prawdy.

### Prompt na pierwszą sesję

```
Budujemy grę mobilną Food Truck Tycoon na Androida. Pełny plan jest w docs/GDD.md – przeczytaj go cały przed rozpoczęciem.

Ja nie programuję: Ty piszesz cały kod, ja testuję na telefonie i podejmuję decyzje.

Zrób teraz tylko Etap 0 z sekcji "Plan etapów dla Claude Code":
1. Załóż projekt zgodnie z sekcją "Technologia i architektura".
2. Utwórz CLAUDE.md według szablonu z GDD.
3. Skonfiguruj GitHub Actions: testy przy każdym pushu i publikację wersji webowej na GitHub Pages.
4. Na końcu podaj mi adres, pod którym otworzę grę na telefonie, i listę rzeczy, które muszę zrobić sam (np. włączyć GitHub Pages).

Nie zaczynaj Etapu 1, dopóki nie potwierdzę, że Etap 0 działa.
```

### Szablon CLAUDE.md

```markdown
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

## Postęp
- Aktualny etap: 0
- Po zakończeniu etapu zaktualizuj tę sekcję i dopisz krótkie podsumowanie do docs/CHANGELOG.md.
```

### Jak prowadzić kolejne sesje

- Jedna sesja = jeden etap (albo jego część). Zaczynaj od: „Zrób Etap N z docs/GDD.md”.
- Uwagi z testów opisuj konkretnie: co zrobiłeś, co się stało, czego się spodziewałeś. Zrzut ekranu bardzo pomaga.
- Zmiany w projekcie gry wprowadzaj najpierw w tym dokumencie, potem eksportuj go ponownie do repozytorium.

## Otwarte pytania

- [ ] Ostateczna nazwa gry (sprawdzić, czy nie jest zajęta w Sklepie Play)
- [ ] Pierwsze miasto: polskie (Kraków, zapiekanki) czy uniwersalne, łatwiejsze dla graczy z zagranicy?
- [ ] Konto Google Play: osobiste (test 12 testerów przez 14 dni) czy firmowe (wymaga numeru D-U-N-S, bez testu)?
- [ ] Czy właściciel ma konto GitHub, czy trzeba je założyć?
- [ ] Budżet na grafikę: tylko darmowe paczki czy zamówienie ikony i grafiki do sklepu?
- [ ] Ile czasu tygodniowo właściciel ma na testy i decyzje?
