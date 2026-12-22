<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · **Polski** · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Zrzut ekranu: przypięte drzewo katalogów po lewej, natywny podgląd kodu DSH po prawej, domyślnie jedna karta na plik](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② Menu drzewa obszaru roboczego | ③ Kliknięcie prawym po zaznaczeniu |
| --- | --- |
| ![Zrzut ekranu: menu drzewa obszaru roboczego z przypinaniem, podglądem w nowej karcie/w miejscu, pokazywaniem ukrytych plików, siedmioma przełącznikami funkcji i opcją O wtyczce i wsparcie](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![Zrzut ekranu: po zaznaczeniu kodu menu podręczne z trzema pozycjami — Kopiuj zaznaczenie / Wklej do nowej rozmowy / Wklej do ostatniej rozmowy](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ Odwołanie trafia do pola rozmowy | ⑤ Podgląd segmentami zbyt dużych plików |
| --- | --- |
| ![Zrzut ekranu: odwołanie do kodu pojawia się jako pigułka w polu rozmowy — tylko szkic, nigdy nie jest wysyłane automatycznie](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![Zrzut ekranu: podgląd segmentami zbyt dużego pliku, tylko 256 KiB na segment, z poprzednim/następnym segmentem, przejściem do bajtu i kopiowaniem segmentu](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**Warsztat plików obszaru roboczego** to nie kolejna przeglądarka plików: wzbogaca własną stronę „Pliki” DeepSeek Harness. Dodaje do jej nagłówka tylko jedną **ikonę drzewa obszaru roboczego** — jej menu zawiera pięć pozycji: przypnij, nowa karta dla każdego pliku, podgląd w miejscu, pokaż ukryte pliki i foldery oraz o wtyczce i wsparcie (dwa wiersze podglądu pojawiają się tylko przy przypiętym drzewie). Otwarcie drzewa zapala pinezkę i dzieli prawy pasek boczny na dwa panele; kliknięcie pliku przekazuje go do natywnego podglądu DSH. Domyślnie każdy plik otwiera się w nowej karcie podglądu, jak w edytorze; jedno kliknięcie przywraca pojedynczą kartę z podmianą w miejscu. Ścieżka, odświeżanie, wyszukiwanie i menu VS Code pozostają nietknięte.

## Funkcje

- **Podgląd JSON (zwijanie i JSON5, domyślnie włączony)**: `.json`/`.jsonc`/`.json5` otwierają się w zwijanym drzewie JSON (korzeń rozwinięty, zagnieżdżone kontenery zwinięte, rozwiń/zwiń wszystko); przełącz na źródło, aby zobaczyć podświetlanie JSON5; ścisły `.json` oferuje fallback JSON5; obsługiwane są wyszukiwanie, zaznaczanie i automatyczne odświeżanie; można wyłączyć w menu.
- **Podświetlanie plików konfiguracyjnych (domyślnie włączone)**: szablony `.env.*`, takie jak `.env.example`, `.env.local` i `.env.production`, oraz `.gitignore` / `.gitignore.example` otwierają się w widoku tylko do odczytu z podświetlaniem (komentarze, klucze, `=`, wartości, cudzysłowy, `export`; komentarze, negacja `!`, katalog `/`, globy i znaki ucieczki); `.env` pozostaje w podglądzie hosta, a nieznane nazwy `*.example`, np. `config.example`, są zwykłym tekstem; wyłączysz to wierszem **Podświetlanie plików konfiguracyjnych** w menu.
- **Zarządzanie plikami (domyślnie włączone)**: menu kontekstowe plików/katalogów w drzewie obszaru roboczego dodaje **Szukaj w plikach…**, **Zamień w plikach…** (katalogi) oraz **Zmień nazwę…**, **Usuń…** (pliki i katalogi). Wyszukiwanie przechodzi wybrany katalog rekurencyjnie i domyślnie pomija typowe katalogi zależności/build oraz `.gitignore` (można pokazać ignorowane i ukryte pozycje), obsługuje wielkość liter, całe słowa, regex oraz globy include/exclude, grupuje wyniki per plik i przeskakuje do wiersza podglądu; zamiana najpierw pokazuje podgląd dotkniętych plików, chroni każdy plik wersją i zachowuje końce linii/BOM; usuwanie domyślnie przenosi do kosza systemowego i pyta o jawnie potwierdzone trwałe usunięcie tylko wtedy, gdy kosz jest niedostępny; zmiana nazwy/usuwanie synchronizuje otwarte karty podglądu. Przełącznik **Zarządzanie plikami** w menu wyłącza całą funkcję.
- **Podgląd kodu ze zwijaniem (domyślnie włączony)**: pliki kodu, m.in. JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, szablony Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML i Vue, otwierają się bezpośrednio w dotychczasowym podglądzie ze zwijaniem/rozwijaniem; wyrenderowany podgląd HTML hosta pozostaje dostępny w „Otwórz za pomocą”; Blade zwija dyrektywy blokowe, np. `@if`, `@foreach` i `@section`. Można wyłączyć przełącznikiem „Podgląd zwijania kodu” w menu.
- **Natywna strona, wzbogacona**: strona „Pliki” nie jest zastępowana ani przerysowywana — wstrzykiwana jest tylko jedna ikona wejścia wraz z jej menu; wiersz przypięcia brzmi „Przypnij” i ma po prawej etykietę stanu „Przypięte / Nieprzypięte”.
- **Przypięte przy otwarciu**: gdy pojawi się karta drzewa, pinezka zapala się, a pasek boczny dzieli się (drzewo po lewej, podgląd po prawej); stan pinezki jest zapamiętywany dla sesji, a ręczne odpięcie nie jest po cichu ponownie włączane.
- **Natywny podgląd**: renderowanie Markdown, kolorowanie składni, obrazy / PDF / Office korzystają z własnych typów podglądu hosta; wtyczka nigdy nie czyta ani nie konwertuje zawartości plików.
- **Domyślnie nowa karta, jak w edytorze**: każdy kliknięty plik otwiera nową kartę podglądu, a już otwarte karty pozostają; kliknięcie otwartego pliku tylko go aktywuje. Strona przygotowana przez hosta jest przejmowana tylko przez pierwszy podgląd.
- **Podmiana w miejscu na życzenie**: wybierz **Podgląd w miejscu** w menu ikony, aby wrócić do jednej karty podglądu podmieniającej zawartość (dwa wiersze są niezależne, a znacznik pokazuje bieżący tryb; mają znaczenie tylko przy przypiętym drzewie); w tym trybie ⌘/Ctrl-klik nadal otwiera nową kartę. Tryb jest zapamiętywany dla sesji.
- **Działa nadal po przeładowaniu**: po odświeżeniu lub restarcie host przywraca dwa panele, podczas gdy pamięć wtyczki jest pusta; wtyczka przejmuje panel już narysowany na stronie (odczytuje tylko strukturę strony, nigdy nie sięga do przechowywania układu hosta), więc kliknięcia nadal do niego trafiają, a gdy panele zostały scalone, rozdziela je ponownie.
- **Linki z czatu trafiają do panelu podglądu**: w stanie przypięcia otwarcie pliku z rozmowy AI (w tym odwołanie do numeru wiersza) powoduje, że plik otwiera się bezpośrednio w panelu podglądu, zamiast najpierw mignąć w panelu drzewa i dopiero potem zostać przeniesionym; jeśli istnieje tylko jeden panel, wtyczka dzieli go i otwiera plik bezpośrednio w nowym panelu. Linki internetowe w rozmowie (HTTP/HTTPS, otwierane przez hosta jako karta przeglądarki) również trafiają do panelu podglądu bez zasłaniania przypiętego drzewa po lewej.
- **Pokaż ukryte pliki i foldery**: po zaznaczeniu w menu drzewo od razu wymienia ukryte pliki i katalogi zaczynające się kropką, takie jak `.git`, `.trae` i `.DS_Store`, a odznaczenie natychmiast je ukrywa; to ten sam wybór co przycisk oka hosta na pasku wyszukiwania (zapamiętany dla obszaru roboczego i zachowany po przeładowaniu), więc znacznik w menu zawsze odpowiada przełącznikowi hosta.
- **Pokazanie jednym kliknięciem**: w stanie przypięcia nagłówek podglądu ma przycisk celownika; kliknięcie go rozwija przypięte drzewo do tego pliku, przewija je do widoku i podświetla cały wiersz. Złożone foldery otwierają się poziom po poziomie, a odpięcie ukrywa przycisk.
- **Działania na zaznaczeniu**: zaznacz tekst w podglądzie i kliknij prawym przyciskiem myszy — **Kopiuj zaznaczenie**, **Wklej do nowej rozmowy** i **Wklej do ostatniej rozmowy** (tylko szkic, nigdy nie jest wysyłany automatycznie); podglądy kodu i zwykłego tekstu podają dokładny zakres wierszy i kolumn, a podglądy Markdown, PDF i Office podają ścieżkę pliku (dla PDF/Office także zakres stron) bez wymyślania numerów wierszy, natomiast **podgląd segmentowy** plików przekraczających limit bierze tylko widoczny tekst (bez numerów przy krawędzi, bez sztucznych podziałów wiersza przy twardych cięciach). **Excel / CSV / TSV** są rysowane na canvasie bez zaznaczania DOM: zaznacz komórki, naciśnij **⌘/Ctrl+C** i wklej skopiowany zakres z grupy akcji w nagłówku jako cytat w bloku `tsv`; bez świeżej kopii podawana jest tylko ścieżka. HTML (izolowany iframe) i obrazy nadal dają tylko ścieżkę, a domyślny podgląd HTML nie przekazuje zaznaczenia do rozmowy; dla stron internetowych zalecana jest wtyczka społeczności **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`).
- **O wtyczce i wsparcie**: ostatnia pozycja w menu ikony otwiera okno, które informuje, do której wtyczki należy, wraz z grupą QQ, kodami QR na darowizny Alipay / WeChat Pay, wersją wtyczki i repozytoriami GitHub / Gitee; **Szczegóły wtyczki ›** na dole otwiera stronę tej wtyczki w panelu **Plugins** DSH, gdzie można ją włączyć, wyłączyć lub skonfigurować; kody QR powiększają się w DSH zamiast otwierać przeglądarkę.
- **19 języków interfejsu**, zgodnie z językiem DSH, w tym arabski od prawej do lewej; publikowany artefakt to jeden `dist/client.js` — bez etapu budowania i bez dodatkowych zależności.

## Instalacja

- **Marketplace wtyczek**: wyszukaj `dsh-files-workbench` w marketplace wtyczek DSH, a następnie włącz wtyczkę na liście **Plugins**.
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench` (dowolny profil; potem uruchom DSH ponownie).
- **Katalog lokalny**: DSH → **Plugins** → **Dodaj wtyczkę** → wybierz to repozytorium; lub pozwól agentowi uruchomić `plugin_manager` `install_bundle` z tym katalogiem.
- Uruchom ponownie DSH (macOS: `Cmd+Q`, a następnie otwórz ponownie) lub odśwież stronę (`Cmd+R`) po instalacji lub aktualizacji, aby wczytał się nowy pakiet klienta.

## Użycie

1. Otwórz prawy pasek boczny, kliknij **+** i wybierz natywną kartę **Pliki obszaru roboczego** na stronie przewodnika (wtyczka nie dodaje własnej karty).
2. Pinezka zapala się automatycznie, a prawy pasek boczny dzieli się na dwa panele (jeśli są już dwa panele lub brakuje miejsca, obowiązują reguły rozmieszczania hosta).
3. Kliknij plik w drzewie → otworzy się w natywnym podglądzie DSH (domyślnie w nowej karcie podglądu).
4. Kliknij inny plik → otworzy się kolejna karta, a poprzednie pozostaną; kliknięcie otwartego pliku tylko go aktywuje. Aby wrócić do jednej karty z podmianą w miejscu, otwórz menu **ikony drzewa obszaru roboczego** i wybierz **Podgląd w miejscu** (dwa wiersze pokazują bieżący tryb znacznikiem; w tym trybie ⌘/Ctrl-klik nadal otwiera nową kartę). Wybierz **Nowa karta dla każdego pliku**, aby wrócić.
5. W stanie przypięcia kliknij przycisk celownika w nagłówku podglądu, aby rozwinąć przypięte drzewo do tego pliku i podświetlić cały wiersz (złożone foldery otwierają się poziom po poziomie).
6. Aby zobaczyć także ukryte pliki: otwórz menu **ikony drzewa obszaru roboczego** i zaznacz **Pokaż ukryte pliki i foldery**; drzewo od razu wymieni ukryte pliki i katalogi zaczynające się kropką. Odznaczenie przywraca filtr.
7. Wybierz **Przypnij** w menu (po prawej widnieje „Przypięte”), aby oddać kontrolę hostowi; wybierz ponownie, aby znów przypiąć. Ostatnia pozycja w menu — **O wtyczce i wsparcie** — otwiera okno opinii.

## Bezpieczeństwo i prywatność

- Tylko do odczytu: wtyczka nie ma żadnych możliwości zapisu i nigdy nie zmienia uprawnień plików hosta.
- Wtyczka nigdy nie czyta zawartości plików: przekazuje wyłącznie adresy plików do natywnego podglądu, który zachowuje kontrolę obszaru roboczego i uprawnień hosta.
- Żadne dane nie są zbierane ani wysyłane; stan pinezki i pamięć panelu podglądu żyją wyłącznie w lokalnym `localStorage`.

## Zgodność

- Wymaga DSH `>= 0.2.2-rc.5`.
- **Platforma**: działa na systemach macOS, Windows i Linux wszędzie tam, gdzie działa DSH. Wtyczka to zwykły JavaScript po stronie klienta: nie ma natywnych modułów, kodu specyficznego dla systemu operacyjnego ani dodatkowych zależności środowiska uruchomieniowego (skróty: ⌘ na macOS, Ctrl w systemach Windows i Linux).
- Używa wyłącznie publicznych API prawego paska bocznego; nie zastępuje interfejsu hosta i nie przeszkadza innym wtyczkom.

## Dołącz do dyskusji

Grupa QQ: **391528810** — zeskanuj, aby dołączyć.

Wersja 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Sekcja „Wesprzyj projekt” w README zawiera kody na darowizny autora; **O wtyczce i wsparcie** w menu ikony w nagłówku plików otwiera to samo okno w DSH, gdzie kody QR można powiększyć na miejscu; **Szczegóły wtyczki ›** w oknie prowadzi do strony tej wtyczki w panelu **Plugins** DSH, gotowej do włączenia, wyłączenia lub skonfigurowania.

## Wsparcie

| O wtyczce i wsparcie | Kod QR powiększony w aplikacji |
| --- | --- |
| ![Okno O wtyczce i wsparcie](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![Powiększony kod QR](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![Kod QR grupy QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![Kod QR Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![Kod QR WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
