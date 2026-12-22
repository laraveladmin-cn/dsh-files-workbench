# Warsztat plików obszaru roboczego · dsh-files-workbench

**Nie przerysowuje strony „Pliki” w DeepSeek Harness — dodaje do jej własnego nagłówka jedną ikonę. Jej menu zawiera pięć pozycji: przypnij, nowa karta dla każdego pliku, podgląd w miejscu, pokaż ukryte pliki i foldery oraz o wtyczce i wsparcie (dwa wiersze podglądu pojawiają się tylko przy przypiętym drzewie). Otwarcie drzewa przypina je i automatycznie dzieli prawy pasek boczny; kliknięcie pliku przekazuje go do natywnego podglądu DSH — domyślnie każdy plik otwiera się w nowej karcie, dokładnie jak w edytorze, a jedno kliknięcie przywraca podmianę w miejscu. Drzewo nigdy się nie przesuwa, a renderowanie Markdown, kolorowanie składni, obrazy, PDF i podgląd Office pozostają natywne.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · **Polski** · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.24.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## Jaki problem rozwiązuje

Na natywnej stronie „Pliki” w DSH drzewo ustępuje miejsca podglądowi, a kolejne kliknięcie zastępuje podgląd. Układ „drzewo przypięte po jednej stronie, natywny podgląd podążający po drugiej” wymaga ręcznego zadokowania i zostaje zniesiony przez następne kliknięcie.

Ta wtyczka wypełnia tę lukę, niczego nie zastępując:

- **Podgląd JSON (zwijanie i JSON5, domyślnie włączony)**: `.json`/`.jsonc`/`.json5` otwierają się w zwijanym drzewie JSON (korzeń rozwinięty, zagnieżdżone kontenery zwinięte, rozwiń/zwiń wszystko); przełącz na źródło, aby zobaczyć podświetlanie JSON5; ścisły `.json` oferuje fallback JSON5; obsługiwane są wyszukiwanie, zaznaczanie i automatyczne odświeżanie; można wyłączyć w menu.
- **Podświetlanie plików konfiguracyjnych (domyślnie włączone)**: szablony `.env.*`, takie jak `.env.example`, `.env.local` i `.env.production`, oraz `.gitignore` / `.gitignore.example` otwierają się w widoku tylko do odczytu z podświetlaniem (komentarze, klucze, `=`, wartości, cudzysłowy, `export`; komentarze, negacja `!`, katalog `/`, globy i znaki ucieczki); `.env` pozostaje w podglądzie hosta, a nieznane nazwy `*.example`, np. `config.example`, są zwykłym tekstem; wyłączysz to wierszem **Podświetlanie plików konfiguracyjnych** w menu.
- **Zarządzanie plikami (domyślnie włączone)**: menu kontekstowe plików/katalogów w drzewie obszaru roboczego dodaje **Szukaj w plikach…**, **Zamień w plikach…** (katalogi) oraz **Zmień nazwę…**, **Usuń…** (pliki i katalogi). Wyszukiwanie przechodzi wybrany katalog rekurencyjnie i domyślnie pomija typowe katalogi zależności/build oraz `.gitignore` (można pokazać ignorowane i ukryte pozycje), obsługuje wielkość liter, całe słowa, regex oraz globy include/exclude, grupuje wyniki per plik i przeskakuje do wiersza podglądu; zamiana najpierw pokazuje podgląd dotkniętych plików, chroni każdy plik wersją i zachowuje końce linii/BOM; usuwanie domyślnie przenosi do kosza systemowego i pyta o jawnie potwierdzone trwałe usunięcie tylko wtedy, gdy kosz jest niedostępny; zmiana nazwy/usuwanie synchronizuje otwarte karty podglądu. Przełącznik **Zarządzanie plikami** w menu wyłącza całą funkcję.
- **Podgląd kodu ze zwijaniem (domyślnie włączony)**: pliki kodu, m.in. JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, szablony Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML i Vue, otwierają się bezpośrednio w dotychczasowym podglądzie ze zwijaniem/rozwijaniem; wyrenderowany podgląd HTML hosta pozostaje dostępny w „Otwórz za pomocą”; Blade zwija dyrektywy blokowe, np. `@if`, `@foreach` i `@section`. Można wyłączyć przełącznikiem „Podgląd zwijania kodu” w menu.
- **Natywna strona, wzbogacona**: ścieżka, odświeżanie, wyszukiwanie i menu VS Code pozostają dokładnie tam, gdzie były; jedynym dodatkiem jest jedna **ikona drzewa obszaru roboczego** po prawej stronie nagłówka. Otwiera ona menu z pięcioma wierszami — **Przypnij** (z etykietą stanu „Przypięte / Nieprzypięte” po prawej), **Nowa karta dla każdego pliku**, **Podgląd w miejscu** (dwa wiersze podglądu pokazują znacznik bieżącego trybu i pojawiają się tylko przy przypiętym drzewie), **Pokaż ukryte pliki i foldery** (drzewo pokazuje wtedy także ukryte pozycje), separator oraz **O wtyczce i wsparcie**. Wybór wiersza nie zamyka menu, więc można przełączyć kilka opcji pod rząd.
- **Przypięte przy otwarciu**: gdy tylko pojawi się karta drzewa, pinezka zapala się, a prawy pasek boczny dzieli się na dwa panele — drzewo po lewej, podgląd po prawej. Stan pinezki jest zapamiętywany dla sesji, a ręczne odpięcie nie jest po cichu ponownie włączane.
- **Natywny podgląd**: zawartość plików jest renderowana przez własne typy podglądu DSH (Markdown, kolorowanie składni, obrazy, PDF, Office…). Wtyczka nigdy nie czyta pliku, nie konwertuje treści i nie żąda prawa zapisu.
- **Domyślnie nowa karta, jak w edytorze**: każde kliknięcie pliku otwiera nową kartę w panelu podglądu i zachowuje poprzednie; kliknięcie już otwartego pliku tylko ustawia fokus na jego karcie. Domyślna strona, którą host wstawia przy podziale, jest przejmowana tylko przez pierwszy podgląd.
- **Podmiana w miejscu na żądanie**: wybierz **Podgląd w miejscu** w menu ikony, aby odzyskać stare zachowanie — jedna karta podglądu na panel, a kliknięcie innego pliku podmienia jej zawartość. W tym trybie **⌘/Ctrl+klik** nadal otwiera nową kartę. Tryb jest zapamiętywany dla sesji i przetrwa restart.
- **Pokaż ukryte pliki i foldery**: zaznacz **Pokaż ukryte pliki i foldery** w menu, a drzewo od razu wymieni też ukryte pliki i katalogi zaczynające się kropką, takie jak `.git`, `.trae` i `.DS_Store`; odznaczenie ponownie je ukryje. To ten sam wybór, który zmienia przycisk oka hosta na pasku wyszukiwania, zapamiętany dla obszaru roboczego i zachowany po przeładowaniu, więc znacznik w menu zawsze odpowiada temu przełącznikowi.
- **Działa nadal po przeładowaniu**: po odświeżeniu strony lub restarcie DSH host przywraca poprzedni układ dwóch paneli, podczas gdy pamięć wtyczki jest pusta. Przed otwarciem pliku wtyczka przejmuje panel podglądu, który host już narysował (odczytuje tylko strukturę strony, nigdy nie sięga do przechowywania układu hosta), więc kliknięcia nadal trafiają do tego panelu; jeśli panele zostały scalone, następne kliknięcie znów je rozdziela.
- **Linki z czatu trafiają do panelu podglądu**: gdy drzewo jest przypięte, otwarcie pliku z rozmowy z AI (w tym odnośnika z numerem wiersza) trafia prosto do panelu podglądu, zamiast najpierw mignąć w panelu drzewa; jeśli istnieje tylko jeden panel, wtyczka dzieli go i otwiera plik bezpośrednio w nowym panelu. **Linki internetowe** w rozmowie (HTTP/HTTPS, otwierane przez hosta jako karta przeglądarki) również trafiają do panelu podglądu bez zasłaniania przypiętego drzewa po lewej.
- **Działania na zaznaczeniu**: zaznacz tekst w podglądzie i kliknij prawym przyciskiem myszy — **Kopiuj zaznaczenie**, **Wklej do nowej rozmowy** i **Wklej do ostatniej rozmowy**, jedna płaska lista trzech wierszy (bez podmenu). Dodanie zapisuje ścieżkę pliku, zaznaczony zakres i tekst w polu docelowej rozmowy (tylko szkic, nigdy nie jest wysyłany) i przełącza na tę rozmowę. Podglądy kodu i zwykłego tekstu podają dokładny zakres wierszy i kolumn; podglądy Markdown, PDF i Office podają ścieżkę pliku (a dla PDF/Office zakres stron) bez wymyślania numerów wierszy, a **podgląd segmentowy** plików przekraczających limit bierze tylko widoczny tekst (bez numerów przy krawędzi, bez sztucznych podziałów wiersza przy twardych cięciach). **Excel / CSV / TSV** są rysowane na canvasie bez zaznaczania DOM: zaznacz komórki, naciśnij **⌘/Ctrl+C**, a następnie użyj grupy akcji w nagłówku podglądu, aby wkleić skopiowany zakres jako cytat w bloku `tsv`; bez świeżej kopii podawana jest tylko ścieżka pliku. Podglądy obrazów i plików binarnych nadal podają tylko ścieżkę. Dla stron internetowych zalecana jest wtyczka społeczności **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`), która pozwala przeglądać strony i cytować ich zaznaczenia; lokalne pliki `.html` można przełączyć na **Otwórz za pomocą › Kod/Zwykły tekst**, aby uzyskać dokładne cytaty wierszy i kolumn.
- **Pokazanie jednym kliknięciem**: gdy drzewo jest przypięte, nagłówek podglądu zyskuje przycisk celownika. Jedno kliknięcie rozwija przypięte drzewo do tego pliku, przewija je do widoku i podświetla cały wiersz. Zwinięte foldery otwierają się poziom po poziomie, podświetlenie przenosi się wraz z podglądem innego pliku, a odpięcie ukrywa przycisk.
- **O wtyczce i wsparcie**: ostatnia pozycja w menu ikony otwiera wbudowane okno, które informuje, do której wtyczki należy, wraz z grupą QQ **391528810**, kodami QR na darowizny autora, wersją wtyczki oraz repozytoriami GitHub / Gitee; **Szczegóły wtyczki ›** na dole otwiera stronę tej wtyczki w panelu **Plugins** DSH, gdzie można ją włączyć, wyłączyć lub skonfigurować, a kliknięcie kodu QR powiększa go w DSH zamiast otwierać przeglądarkę.
- **19 języków interfejsu**: teksty podążają za językiem DSH na żywo. Publikowany artefakt to jeden `dist/client.js` — bez etapu budowania, bez dodatkowych zależności wykonawczych, czysty JavaScript.

## Zrzuty ekranu

![Zrzut ekranu: przypięte drzewo katalogów po lewej, natywny podgląd kodu DSH po prawej, domyślnie jedna karta na plik](../images/preview-pinned.en.webp)

| ② Menu drzewa obszaru roboczego | ③ Kliknięcie prawym po zaznaczeniu |
| --- | --- |
| ![Zrzut ekranu: menu drzewa obszaru roboczego z przypinaniem, podglądem w nowej karcie/w miejscu, pokazywaniem ukrytych plików, siedmioma przełącznikami funkcji i opcją O wtyczce i wsparcie](../images/preview-menu.en.webp) | ![Zrzut ekranu: po zaznaczeniu kodu menu podręczne z trzema pozycjami — Kopiuj zaznaczenie / Wklej do nowej rozmowy / Wklej do ostatniej rozmowy](../images/preview-selection.en.webp) |

| ④ Odwołanie trafia do pola rozmowy | ⑤ Podgląd segmentami zbyt dużych plików |
| --- | --- |
| ![Zrzut ekranu: odwołanie do kodu pojawia się jako pigułka w polu rozmowy — tylko szkic, nigdy nie jest wysyłane automatycznie](../images/preview-chat.en.webp) | ![Zrzut ekranu: podgląd segmentami zbyt dużego pliku, tylko 256 KiB na segment, z poprzednim/następnym segmentem, przejściem do bajtu i kopiowaniem segmentu](../images/preview-segmented.en.webp) |

**Jak to otworzyć**

| ① Otwórz prawy pasek boczny | ② Wybierz „Pliki obszaru roboczego” |
| --- | --- |
| ![Kliknij ikonę „Otwórz prawy pasek boczny” w prawym górnym rogu sesji](../images/open.en.png) | ![Wybierz natywną kartę „Pliki obszaru roboczego” na stronie startowej; drzewo samo się przypina i dzieli pasek boczny](../images/guide.en.png) |

## Instalacja

- **Marketplace wtyczek / npm**: wyszukaj `dsh-files-workbench` w marketplace wtyczek DSH albo uruchom `dsh plugin --profile <profile> add dsh-files-workbench` dla dowolnego profilu, a następnie włącz wtyczkę.
- **Katalog lokalny**: DSH **Plugins** → **Add plugin** → wybierz katalog tego repozytorium; albo pozwól agentowi uruchomić `plugin_manager` `install_bundle` z bezwzględną ścieżką tego katalogu.
- **Uruchom ponownie DSH** (macOS: `Cmd+Q`, następnie otwórz ponownie) lub odśwież stronę (`Cmd+R`), aby wczytać nowy pakiet klienta.

Odinstalowanie: usuń wtyczkę z listy **Plugins** lub użyj `plugin_manager` `remove_bundle`.

## Użycie

1. Otwórz prawy pasek boczny, kliknij **+** u góry, a następnie wybierz natywną kartę **Pliki obszaru roboczego** na stronie przewodnika (wtyczka nie dodaje własnej karty; tylko wzbogaca tę natywną stronę).
2. Drzewo się otwiera, pinezka zapala się automatycznie, a prawy pasek boczny dzieli się na dwa panele (jeśli są już dwa panele lub brakuje miejsca, obowiązują reguły rozmieszczania hosta, a pinezka pozostaje włączona).
3. Kliknij plik w drzewie → natywny podgląd otwiera się w drugim panelu (domyślnie w nowej karcie podglądu).
4. Kliknij inny plik → otwiera się kolejna karta, a poprzednie pozostają; kliknięcie otwartego pliku tylko ustawia na nim fokus. Aby wrócić do jednej karty z podmianą w miejscu, otwórz menu **ikony drzewa obszaru roboczego** i wybierz **Podgląd w miejscu** (dwa wiersze pokazują bieżący tryb znacznikiem; w tym trybie ⌘/Ctrl-klik nadal otwiera nową kartę). Wybierz **Nowa karta dla każdego pliku**, aby wrócić.
5. Gdy drzewo jest przypięte, nagłówek podglądu pokazuje przycisk celownika: kliknij go, aby rozwinąć drzewo do aktualnie podglądanego pliku, przewinąć je do widoku i podświetlić cały wiersz (zwinięte foldery otwierają się poziom po poziomie).
6. Aby zobaczyć także ukryte pliki: otwórz menu **ikony drzewa obszaru roboczego** i zaznacz **Pokaż ukryte pliki i foldery**; drzewo od razu wymieni ukryte pliki i katalogi zaczynające się kropką. Odznaczenie przywraca filtr.
7. Chcesz wrócić do zachowania hosta? Wybierz **Przypnij** w menu (po prawej widnieje „Przypięte”), aby odpiąć; wybierz ponownie, aby znów przypiąć.
8. Opinie, darowizny lub kody QR: **O wtyczce i wsparcie**, ostatnia pozycja w menu.

## Związek z natywną stroną „Pliki”

- **Ulepszenie, nie zamiennik**: brak własnego typu strony, brak ręcznie rysowanego podglądu, brak własnej logiki czytania plików.
- Jedynym dodatkiem wizualnym jest pojedyncza ikona w nagłówku natywnej strony wraz z jej menu; przypięcie tylko układa layout, a odpięcie oddaje kontrolę hostowi.
- Wtyczka nie przejmuje innych kart, nie czyta DOM innych wtyczek ani nie zmienia uprawnień hosta lub granic obszaru roboczego.

## Jak to działa (dla współtwórców)

- Jeden przycisk wejścia jest wstrzykiwany do natywnego nagłówka plików przez `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — ten slot deklaruje natywny pakiet plików wewnątrz `FilesBody` i przekazuje `absolutePath` dla sesji. Przycisk otwiera menu rysowane przez samą wtyczkę (`role="menu"` + `menuitemcheckbox` / `menuitem`).
- Stan pinezki żyje wyłącznie w `localStorage` (dla sesji); otwarcie strony plików raz automatycznie przypina drzewo, ręczne odpięcie nie jest ponownie włączane, a wiersz **Przypnij** pokazuje swój stan przez `aria-checked` oraz etykietę „Przypięte / Nieprzypięte”.
- Gdy drzewo jest przypięte, wtyczka przechwytuje kliknięcia wierszy plików na natywnej stronie „Pliki” w fazie przechwytywania (wiersze katalogów, stan odpięcia i pozostałe kliknięcia pozostają nietknięte), rozwiązuje adres `dsh-resource://file/session/<sid>/<path>` i wywołuje `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` bezpośrednio w panelu podglądu, dzięki czemu panel drzewa nigdy nie migocze. Gdy kliknięcie nie jest przechwycone (np. gdy host otwiera plik programowo), wtyczka przechodzi na drogę obserwacji: odnajduje kartę hosta w migawce `ctx.sidebarRight.openTabs`, otwiera ją ponownie przez `openResource(..., { replaceTab })` w przypiętym panelu i zamyka kopię hosta w `setTimeout` — zmiana układu w tym samym powiadomieniu powoduje awarię powierzchni.
- Po przeładowaniu lub restarcie dwa panele są własnym odtworzeniem hosta, podczas gdy pamięć wtyczki jest pusta: przed otwarciem pliku wtyczka przejmuje panel, który host już narysował, przez `adoptPreviewPane` (odczytuje tylko strukturę strony, nigdy nie sięga do przechowywania `dsh.sidebar-right.v1.*`) i zapisuje istniejące karty w `opened`; jeśli panele zostały scalone, rozdziela je ponownie.
- Pokaż ukryte pliki i foldery: drzewo i filtr ukrytych pozycji należą do hosta; jego przycisk oka znajduje się na pasku wyszukiwania (`[data-files-show-hidden]`), a wybór jest przechowywany w `dsh.sidebar-files.workspace-search.v1` hosta (osobno dla obszaru roboczego). Wtyczka nie trzyma kopii: wiersz menu jedynie **przekazuje** jedno kliknięcie — otwiera pasek wyszukiwania, jeśli jest zamknięty, wciska oko i zamyka pasek w tym samym zadaniu, bez widocznego stanu pośredniego. Znacznik jest odczytywany z `aria-pressed` oka, a gdy go nie ma w DOM — z zapisanych preferencji obszaru roboczego hosta; host bez tego przełącznika pozostawia wiersz bez działania i bez błędu.
- Tryb podglądu: `localStorage` przechowuje `modes[sessionId]` dla sesji (domyślny `tabs` nigdy nie jest zapisywany). W trybie `tabs` wtyczka pamięta otwarte przez siebie karty podglądu (`opened`, maksymalnie 64), aby ustawiać fokus tylko na własnych kartach; w trybie `replace` ustawia `replaceTab` na bieżącą kartę podglądu tego panelu, aby podmieniać w miejscu. Dwa wiersze trybu pojawiają się tylko przy przypiętym drzewie i po wybraniu nie zamykają menu.
- Dzielenie używa `ctx.sidebarRight.split()` i usuwa początkową kartę przez różnicę `openTabs`; host dopuszcza najwyżej dwa panele, więc przy braku miejsca wtyczka wraca do natywnego rozmieszczania.
- Używane są wyłącznie publiczne API hosta (wstrzykiwanie `slot`, `openResource` / `split` / `close` / `openTabs` / `mounted`); zawartość plików nie jest czytana, a `remote.workspaceFiles` nie jest potrzebne.

## Dokumentacja

- [Indeks dokumentacji](../README.md): punkt wejścia do wymagań, implementacji i dokumentów wydania
- [Dokument wymagań](../需求文档.md) · [Notatki z implementacji](../实现记录.md): kontrakt zachowania, kryteria akceptacji i dowody z testów
- [Strona szczegółowa wtyczki](../DETAIL.pl.md) · [Changelog](../../CHANGELOG.md) · [LICENSE](../../LICENSE)

## Dołącz do dyskusji

Grupa QQ: **391528810** — zeskanuj, aby dołączyć; pytania, sugestie czy po prostu rozmowa o wtyczkach DSH są mile widziane.

[![Kod QR grupy QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Wesprzyj projekt

Jeśli Warsztat plików obszaru roboczego Ci pomaga, możesz postawić autorowi kawę. Darowizny są dobrowolne i nigdy nie zmieniają licencji, funkcji ani aktualizacji.

| Alipay | WeChat Pay |
| --- | --- |
| [![Kod QR Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![Kod QR WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

| O wtyczce i wsparcie | Kod QR powiększony w aplikacji |
| --- | --- |
| ![Okno O wtyczce i wsparcie](../images/support.en.png) | ![Powiększony kod QR](../images/zoom.en.png) |

Ten sam punkt wejścia jest też we wtyczce: ikona w nagłówku plików → „O wtyczce i wsparcie” w jej menu, z wersją, kodem QR grupy QQ i kodami na darowizny; kod QR powiększa się w DSH zamiast otwierać przeglądarkę.

## Licencja

MIT © 2026 zhangshiping
