# Rozszerzanie diety

Plan tygodni, przepisy (BLW i łyżeczka), lista zakupów oraz dziennik reakcji i alergenów.

> **Aplikacja ma charakter organizacyjny, a nie medyczny.** O starcie i alergenach rozmawiaj z pediatrą. W nagłym wypadku dzwoń pod 112.

## Instalacja

Potrzebujesz tylko komputera z [Dockerem](https://docs.docker.com/get-started/get-docker/) (Windows i macOS: Docker Desktop, Linux: Docker Engine z Compose) i [Gita](https://git-scm.com/downloads). Docker musi być uruchomiony.

**1. Pobierz aplikację**

```sh
git clone https://github.com/donmsz/rozszerzanie-diety.git
cd rozszerzanie-diety
```

**2. Utwórz folder na dane**

```sh
mkdir data
```

Tylko Linux: folder musi należeć do użytkownika o uid 1000. Jeśli `id -u` pokazuje inną liczbę, wykonaj `sudo chown 1000 data`.

**3. Uruchom**

```sh
docker compose up -d --build
```

Pierwsze uruchomienie trwa kilka minut, bo Docker pobiera obrazy, buduje aplikację i uruchamia testy.

**4. Otwórz w przeglądarce** <http://localhost:8090>

Na telefonie w tej samej sieci Wi-Fi wpisz adres komputera, np. `http://192.168.1.10:8090`. Adres pokaże `ipconfig` (Windows) albo `ip addr` (Linux).

**5. Ustaw plan pod swoje dziecko.** Ekran startowy pojawi się sam. Wszystko zmienisz potem w **Ustawieniach**.

| Ustawienie | Do czego służy |
|---|---|
| Data urodzenia (wymagana) | liczy wiek i proponuje start planu |
| Start planu | możesz wpisać własną datę, najlepiej ustaloną z pediatrą |
| Karmienie: pierś, mleko modyfikowane, mieszane | dopasowuje opisy karmień i przepisy |
| Sposób podania: BLW, łyżeczka, oba | wybiera opis podania dania |
| Sprzęt w kuchni | pokazuje przygotowanie tylko dla tego, co masz |
| Czego dziecko nie dostaje | zamienia dania z tymi produktami na inne |

Dania zmienisz też pojedynczo w zakładce **Plan**. Plan startowy ułożono pod początek w lutym, więc przy innym terminie część warzyw i owoców jest oznaczona „poza sezonem”.

> **Aplikacja nie ma logowania.** Każdy w Twojej sieci może czytać i zmieniać dane. Nie wystawiaj jej do internetu bez zabezpieczenia, np. Cloudflare Access lub hasła w serwerze proxy.

### Codzienna obsługa

| Co chcesz zrobić | Polecenie w folderze aplikacji |
|---|---|
| Zatrzymać | `docker compose down` (dane zostają) |
| Uruchomić ponownie | `docker compose up -d` |
| Zaktualizować | `git pull`, potem `docker compose up -d --build` |
| Zobaczyć błędy | `docker compose logs --tail 50` |
| Zrobić kopię danych | skopiuj folder `data` w inne miejsce |

### Gdy coś nie działa

| Objaw | Rozwiązanie |
|---|---|
| `Cannot connect to the Docker daemon` | uruchom Docker Desktop i poczekaj, aż wystartuje |
| `port is already allocated` | utwórz plik `.env` z wierszem `PORT=9000` i uruchom ponownie; adres to wtedy `http://localhost:9000` |
| Zmiany nie zapisują się na serwerze, w logach `EACCES` | Linux: `sudo chown -R 1000 data`, potem `docker compose restart dieta-api` |

### Bez Dockera, dla programistów

Wymaga Node.js 22.12 lub nowszego. Tryb deweloperski działa bez serwera danych, więc zapisuje tylko w przeglądarce.

```sh
npm install
npm run dev     # tryb deweloperski
npm test        # testy
npm run build   # wersja produkcyjna w dist/ i dist-server/
```

## Dane

Plan jest na serwerze, w `data/plan.json`, wspólny dla wszystkich urządzeń. Przeglądarka trzyma kopię roboczą w `localStorage`, więc bez sieci otwarta aplikacja działa dalej i dosyła zmiany po jej powrocie.

- Zmiany z różnych urządzeń są łączone pole po polu (`src/lib/merge.ts`). Gdy oba zmienią to samo pole, wygrywa urządzenie, które zapisze później.
- `data/kopie/`: kopia przed pierwszą zmianą dnia (dzień liczony w UTC) i przed usunięciem wielu wpisów, ostatnie 60. Przywracanie: `docker compose stop dieta-api`, skopiuj plik na `data/plan.json` z polem `rev` większym niż obecne, `docker compose start dieta-api`.
- `data/` nie trafia do Gita. Kopie leżą na tym samym dysku, więc nie chronią przed jego awarią.
- Eksport i import JSON są w Ustawieniach.

## Struktura

- `src/types.ts`: modele danych
- `src/data/`: produkty, przepisy, plan startowy, karta bezpieczeństwa
- `src/lib/`: daty, plan, zakupy, stan z zapisem i walidacją importu, synchronizacja
- `server/`: mały serwer danych bez zależności
- `src/components/`, `src/views/`: interfejs
- `tests/`: testy, m.in. najwyżej jedna nowość dziennie i co najmniej 3 dni między nowymi alergenami

Zapisany plan jest kopią, więc zmiany w `src/data/plan.ts` widać dopiero po użyciu „Przywróć plan startowy” albo po podniesieniu `version` z migracją w `src/lib/state.ts`.

## Założenia planu

- Plan jest napisany dla karmienia piersią; w kodzie `mm` oznacza karmienie mlekiem. Przy innym sposobie `src/lib/feeding.ts` podmienia opisy.
- Wykluczone produkty zamienia `src/lib/adapt.ts`. Pilnuje tych samych zasad co plan, a zamiennik nigdy nie wnosi nowego alergenu.
- Źródło żelaza jest co najmniej 4 razy w tygodniu 1, 5 razy w tygodniu 2 i codziennie od tygodnia 3, na zmianę z kaszki, strączków i mięsa. W tygodniu 1 mięso jest raz (pilnują tego testy).
- Jajko, jogurt i ryba są w tygodniu 2, gluten i orzeszki w tygodniu 3, sezam i orzechy laskowe w tygodniu 4, seler w tygodniu 9, soja w tygodniu 10.
- Plan ma 16 tygodni. Od tygodnia 9 jajko, gluten, mleko, ryba, orzeszki, orzechy i sezam są w każdym tygodniu (pilnuje tego test), a od tygodnia 14 dochodzi kolacja.
- Każdy przepis ma w `src/data/family.ts` danie dla dorosłych, które zużywa resztę produktów.
- W tygodniu 1 każdy posiłek to jeden produkt; później najwyżej jedna nowość dziennie, w towarzystwie sprawdzonych produktów (pilnują tego testy).
- Sezon jest sprawdzany na dzień jedzenia (`src/lib/season.ts`, miesiące w `src/data/products.ts`). Poza sezonem brokuł, kalafior i borówki kupuje się mrożone. Miesiące są orientacyjne, ułożone ręcznie na podstawie pór roku z kalendarza KE.

## Źródła

- [Kalendarz sezonowości warzyw i owoców, Komisja Europejska](https://agriculture.ec.europa.eu/farming/crops/fruit-and-vegetables/calendar_en)
- [Rozszerzanie diety: kiedy i od czego zacząć, dziecizdrowoodzywione.pl](https://www.dziecizdrowoodzywione.pl/rozszerzanie-diety-kiedy-i-od-czego-zaczac/) (główne źródło tempa i kolejności)
- [Zasady żywienia zdrowych niemowląt, stanowisko PTGHiŻDz](https://www.mp.pl/pediatria/artykuly-wytyczne/wytyczne/257297%2Czasady-zywienia-zdrowych-niemowlat-stanowisko-polskiego-towarzystwa-gastroenterologii-hepatologii-i-zywienia-dzieci)
- [Wprowadzanie pokarmów uzupełniających, Medycyna Praktyczna](https://www.mp.pl/pytania/pediatria/zywienie-dzieci-zdrowych/344871,wprowadzanie-pokarmow-uzupelniajacych)
