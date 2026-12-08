# Warsztat plików obszaru roboczego · dsh-files-workbench

**Nie przerysowuje strony „Pliki” w DeepSeek Harness — dodaje do jej własnego nagłówka jedną ikonę, której menu zawiera przypnij / odepnij, „Darowizny i wsparcie” oraz tryb podglądu. Otwarcie drzewa przypina je i automatycznie dzieli prawy pasek boczny; kliknięcie pliku przekazuje go do natywnego podglądu DSH — domyślnie każdy plik otwiera się w nowej karcie, jak w edytorze, a jedno kliknięcie przywraca podmianę w miejscu. Drzewo nigdy się nie przesuwa, a renderowanie Markdown, kolorowanie składni, obrazy, PDF i Office pozostają natywne.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · **Polski** · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.8.2 · DSH `>= 0.2.2-rc.5` · MIT

## Jaki problem rozwiązuje

Na natywnej stronie „Pliki” w DSH drzewo ustępuje miejsca podglądowi, a kolejne kliknięcie zastępuje podgląd. Układ „drzewo przypięte po jednej stronie, natywny podgląd podążający po drugiej” wymaga ręcznego zadokowania i zostaje zniesiony przez następne kliknięcie.

Ta wtyczka wypełnia tę lukę, niczego nie zastępując:

- **Natywna strona, wzbogacona**: ścieżka, odświeżanie, wyszukiwanie i menu VS Code pozostają dokładnie tam, gdzie były; jedynym dodatkiem jest jedna **ikona drzewa obszaru roboczego** po prawej stronie nagłówka. Otwiera ona małe menu z trzema opcjami: przypnij drzewo / odepnij (znacznik pokazuje bieżący stan), **darowizny i wsparcie** oraz jeden wiersz trybu podglądu, który przełącza między nową kartą dla każdego pliku a podglądem w miejscu (ten wiersz ma znaczenie tylko przy przypiętym drzewie).
- **Przypięte przy otwarciu**: gdy tylko pojawi się karta drzewa, pinezka zapala się, a prawy pasek boczny dzieli się na dwa panele — drzewo po lewej, podgląd po prawej. Stan pinezki jest zapamiętywany dla sesji.
- **Natywny podgląd**: zawartość plików jest renderowana przez własne typy podglądu DSH (Markdown, kolorowanie składni, obrazy, PDF, Office…). Wtyczka nigdy nie czyta pliku, nie konwertuje treści i nie żąda prawa zapisu.
- **Domyślnie nowa karta, jak w edytorze**: każde kliknięcie pliku otwiera nową kartę w panelu podglądu i zachowuje poprzednie; kliknięcie już otwartego pliku tylko ustawia fokus na jego karcie. Domyślna strona, którą host wstawia przy podziale, jest przejmowana tylko przez pierwszy podgląd.
- **Podmiana w miejscu na żądanie**: kliknij wiersz trybu podglądu w menu ikony i przełącz na **Podgląd w miejscu**, aby odzyskać stare zachowanie — jedna karta podglądu na panel, a kliknięcie innego pliku podmienia jej zawartość. W tym trybie **⌘/Ctrl+klik** nadal otwiera nową kartę. Tryb jest zapamiętywany dla sesji i przetrwa restart.
- **Pokazanie jednym kliknięciem**: gdy drzewo jest przypięte, nagłówek podglądu zyskuje przycisk celownika. Jedno kliknięcie rozwija przypięte drzewo do tego pliku, przewija je do widoku i podświetla cały wiersz. Zwinięte foldery otwierają się poziom po poziomie, podświetlenie przenosi się wraz z otwarciem innego pliku w podglądzie, a odpięcie ukrywa przycisk.
- **Darowizny i wsparcie**: druga pozycja w menu ikony otwiera wbudowane okno, które informuje, do której wtyczki należy, wraz z grupą QQ **391528810**, kodami QR na darowizny autora, wersją wtyczki oraz repozytoriami GitHub / Gitee; **Szczegóły wtyczki ›** na dole otwiera stronę tej wtyczki w panelu **Plugins** DSH, gdzie można ją włączyć, wyłączyć lub skonfigurować, a kliknięcie kodu QR powiększa go w DSH zamiast otwierać przeglądarkę.
- **19 języków interfejsu**, bez etapu budowania i bez dodatkowych zależności — czysty JavaScript.

## Zrzuty ekranu

![Czerwone ramki: nagłówek natywnej strony „Pliki” zyskuje jedną ikonę drzewa obszaru roboczego, której menu obejmuje przypięcie, darowizny i wsparcie oraz tryb podglądu; prawy panel to natywny podgląd DSH](../images/window.en.png)

> Legenda: ① jedna ikona drzewa obszaru roboczego dodana do nagłówka natywnej strony i jej menu (przypnij / darowizny i wsparcie / tryb podglądu); ② natywna strona „Pliki”, przypięta przy otwarciu; ③ natywny podgląd DeepSeek Harness — domyślnie jedna karta na plik, z możliwością przełączenia na podmianę w miejscu.

| O wtyczce i wsparcie | Kod QR powiększony w aplikacji |
| --- | --- |
| ![Okno O wtyczce i wsparcie](../images/support.en.png) | ![Powiększony kod QR](../images/zoom.en.png) |

**Jak to otworzyć**

| ① Otwórz prawy pasek boczny | ② Wybierz „Pliki obszaru roboczego” |
| --- | --- |
| ![Kliknij ikonę „Otwórz prawy pasek boczny” w prawym górnym rogu sesji](../images/open.en.png) | ![Wybierz kartę „Pliki obszaru roboczego” na stronie startowej; drzewo samo się przypina i dzieli pasek boczny](../images/guide.en.png) |

## Instalacja

- **Marketplace wtyczek**: wyszukaj `dsh-files-workbench`, zainstaluj i włącz (jeśli marketplace jeszcze go nie wymienia, skorzystaj z instalacji lokalnej poniżej).
- **Katalog lokalny**: DSH **Plugins** → **Add plugin** → wybierz katalog tego repozytorium; albo pozwól agentowi uruchomić `plugin_manager` `install_bundle` z bezwzględną ścieżką tego katalogu.
- **Uruchom ponownie DSH** (macOS: `Cmd+Q`, następnie otwórz ponownie) lub odśwież stronę (`Cmd+R`), aby wczytać nowy pakiet klienta.

Odinstalowanie: usuń wtyczkę z listy **Plugins** lub użyj `plugin_manager` `remove_bundle`.

## Użycie

1. Otwórz prawy pasek boczny, kliknij **+** u góry, a następnie kartę **Przypięte drzewo plików** na stronie przewodnika.
2. Drzewo się otwiera, pinezka zapala się automatycznie, a prawy pasek boczny dzieli się na dwa panele (jeśli są już dwa panele lub brakuje miejsca, obowiązują reguły rozmieszczania hosta, a pinezka pozostaje włączona).
3. Kliknij plik w drzewie → natywny podgląd otwiera się w drugim panelu (domyślnie w nowej karcie podglądu).
4. Kliknij inny plik → otwiera się kolejna karta, a poprzednie pozostają; kliknięcie otwartego pliku tylko ustawia na nim fokus. Aby wrócić do „jednej karty z podmianą w miejscu”, otwórz menu **ikony drzewa obszaru roboczego** i kliknij wiersz trybu, aby przełączyć na **Podgląd w miejscu** (w tym trybie ⌘/Ctrl+klik nadal otwiera nową kartę).
5. Gdy drzewo jest przypięte, nagłówek podglądu pokazuje przycisk celownika: kliknij go, aby rozwinąć drzewo do aktualnie podglądanego pliku, przewinąć je do widoku i podświetlić cały wiersz (zwinięte foldery otwierają się poziom po poziomie).
6. Chcesz wrócić do zachowania hosta? Odznacz **Przypnij drzewo** w menu; zaznacz je ponownie, aby znów przypiąć.
7. Opinie, darowizny lub kody QR: **Darowizny i wsparcie**, druga pozycja w menu.

## Związek z natywną stroną „Pliki”

- **Ulepszenie, nie zamiennik**: brak własnego typu strony, brak ręcznie rysowanego podglądu, brak własnej logiki czytania plików.
- Jedynym dodatkiem wizualnym jest pojedyncza ikona w nagłówku natywnej strony wraz z jej menu; przypięcie tylko układa layout, a odpięcie oddaje kontrolę hostowi.
- Wtyczka nie przejmuje innych kart, nie czyta DOM innych wtyczek ani nie zmienia uprawnień hosta lub granic obszaru roboczego.

## Jak to działa (dla współtwórców)

- Jeden przycisk wejścia jest wstrzykiwany do natywnego nagłówka plików przez `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — ten slot deklaruje natywny pakiet plików wewnątrz `FilesBody` i przekazuje `absolutePath` dla sesji. Przycisk otwiera menu rysowane przez samą wtyczkę (`role="menu"` + `menuitemcheckbox`).
- Stan pinezki żyje wyłącznie w `localStorage` (dla sesji); domyślnie drzewo nie jest przypięte, a wiersze menu pokazują swój stan przez `aria-checked`.
- Gdy drzewo jest przypięte, wtyczka przechwytuje kliknięcia wierszy plików na natywnej stronie „Pliki” w fazie przechwytywania (wiersze katalogów, stan odpięcia i pozostałe kliknięcia pozostają nietknięte), rozwiązuje adres `dsh-resource://file/session/<sid>/<path>` i wywołuje `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` bezpośrednio w panelu podglądu, dzięki czemu panel drzewa nigdy nie migocze. Gdy kliknięcie nie jest przechwycone (np. gdy host otwiera plik programowo), wtyczka przechodzi na drogę obserwacji: odnajduje kartę hosta w migawce `ctx.sidebarRight.openTabs`, otwiera ją ponownie przez `openResource(..., { replaceTab })` w przypiętym panelu i zamyka kopię hosta w `setTimeout` — zmiana układu w tym samym powiadomieniu powoduje awarię powierzchni.
- Tryb podglądu: `localStorage` przechowuje `modes[sessionId]` dla sesji (domyślny `tabs` nigdy nie jest zapisywany). W trybie `tabs` wtyczka pamięta otwarte przez siebie karty podglądu (`opened`, maksymalnie 64), aby ustawiać fokus tylko na własnych kartach; w trybie `replace` ustawia `replaceTab` na bieżącą kartę podglądu tego panelu, aby podmieniać w miejscu.
- Dzielenie używa `ctx.sidebarRight.split()` i usuwa początkową kartę przez różnicę `openTabs`; host dopuszcza najwyżej dwa panele, więc przy braku miejsca wtyczka wraca do natywnego rozmieszczania.
- Używane są wyłącznie publiczne API hosta (wstrzykiwanie `slot`, `openResource` / `split` / `close` / `openTabs` / `mounted`); zawartość plików nie jest czytana, a `remote.workspaceFiles` nie jest potrzebne.

## Dokumentacja

- [Indeks dokumentacji](../README.md): punkt wejścia do wymagań, implementacji i dokumentów wydania
- [Dokument wymagań](../需求文档.md) · [Notatki z implementacji](../实现记录.md): kontrakt zachowania, kryteria akceptacji i dowody z testów
- [Strona szczegółowa wtyczki](../DETAIL.pl.md) · [Changelog](../../CHANGELOG.md) · [LICENSE](../../LICENSE)
- Strony szczegółowe istnieją w 19 językach, np. [简体中文](../DETAIL.zh.md) i [English](../DETAIL.en.md).

## Dołącz do dyskusji

Grupa QQ: **391528810** — zeskanuj, aby dołączyć; pytania, sugestie czy po prostu rozmowa o wtyczkach DSH są mile widziane.

[![Kod QR grupy QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Wesprzyj projekt

Jeśli Warsztat plików obszaru roboczego Ci pomaga, możesz postawić autorowi kawę. Darowizny są dobrowolne i nigdy nie zmieniają licencji, funkcji ani aktualizacji.

| Alipay | WeChat Pay |
| --- | --- |
| [![Kod QR Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![Kod QR WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

Ten sam punkt wejścia jest też we wtyczce: ikona w nagłówku plików → „Darowizny i wsparcie” w jej menu, z wersją, kodem QR grupy QQ i kodami na darowizny; kod QR powiększa się w DSH zamiast otwierać przeglądarkę.

## Licencja

MIT © 2026 zhangshiping
