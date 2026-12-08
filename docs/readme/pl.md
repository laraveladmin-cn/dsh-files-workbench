# Warsztat plików obszaru roboczego · dsh-files-workbench

**Wtyczka do prawego paska bocznego DeepSeek Harness: przypnij kartę drzewa „Pliki obszaru roboczego” i trzymaj zawartość plików na osobnej karcie „Podgląd kodu” — kliknięcie pliku nigdy nie zastępuje drzewa, a przypięcie dzieli pasek boczny, dzięki czemu oba pozostają obok siebie.**

<!--LANG_SWITCH-->
[简体中文](../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · **Polski** · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.3.1 · DSH `>= 0.2.2-rc.5` · MIT

![Drzewo obszaru roboczego i podgląd kodu obok siebie](../images/window.en.png)

## Jaki problem rozwiązuje

Wbudowana strona Files w DSH rzeczywiście otwiera kartę podglądu, ale kliknięcie innego pliku w drzewie wewnątrz tego podglądu **zastępuje kartę podglądu w miejscu**, a nie ma układu, w którym drzewo pozostaje przypięte, a podgląd jest obok. Czytanie kilku plików oznacza ciągłe podmienianie karty albo gromadzenie kart podglądu.

Ta wtyczka robi dokładnie dwie rzeczy:

- **Pliki obszaru roboczego**: karta typu page, która wyświetla natywne drzewo obszaru roboczego (lazy loading, ikony i katalog główny dla sesji — wszystko ponownie wykorzystane z hosta).
- **Podgląd kodu**: karta typu page, która wyświetla tekst tylko do odczytu. Kliknięcie pliku w drzewie aktualizuje tylko tę kartę podglądu; karta drzewa pozostaje na miejscu.

Chcesz je obok siebie? Kliknij **pinezkę** po lewej stronie tytułu karty drzewa: wtyczka dzieli prawy pasek boczny, umieszcza pusty podgląd po drugiej stronie i każdy kolejno kliknięty plik otwiera się tam.

| Pozycje przewodnika | Układ dzielony |
| --- | --- |
| ![Dwie karty w przewodniku prawego paska bocznego](../images/guide.en.png) | ![Drzewo i podgląd obok siebie](../images/split.en.png) |

## Funkcje

- **Przypięte drzewo plików**: drzewo jest prawdziwą kartą typu page — klikanie plików, podglądów lub innych kart nigdy go nie zastępuje.
- **Podgląd w miejscu**: kliknięcie innego pliku podmienia zawartość tej samej karty podglądu, zamiast piętrzyć karty podglądu.
- **Przypięcie = podział**: jedno kliknięcie dzieli pasek boczny i otwiera pusty podgląd w nowym panelu; po odpięciu podgląd zostaje tam do ponownego użycia.
- **Tylko do odczytu z założenia**: bez zapisu, zmiany nazw i usuwania. Odczyty przechodzą przez możliwość `workspaceFiles` hosta, tylko do odczytu i w granicach obszaru roboczego.
- **19 języków interfejsu**, zgodnie z ustawieniem języka DSH: chiński uproszczony, chiński tradycyjny, angielski, japoński, koreański, niemiecki, francuski, hiszpański, portugalski, rosyjski, włoski, niderlandzki, polski, turecki, indonezyjski, wietnamski, tajski, hindi i arabski (poprawny kierunek RTL).
- **Bez etapu budowania, bez dodatkowych zależności**: czysty JavaScript; host ładuje `client.js` bezpośrednio.

## Instalacja

- **Marketplace wtyczek**: wyszukaj `dsh-files-workbench`, zainstaluj i włącz. Jeśli marketplace jeszcze go nie zaindeksował, użyj instalacji lokalnej poniżej.
- **Katalog lokalny**: DSH **Plugins** → **Add plugin** → wybierz katalog tego repozytorium; albo zleć agentowi uruchomienie `plugin_manager` `install_bundle` z bezwzględną ścieżką tego katalogu.
- Po instalacji **uruchom DSH ponownie** (macOS `Cmd+Q` i otwórz od nowa) lub odśwież stronę (`Cmd+R`), aby załadował się nowy bundle klienta.

Odinstalowanie: usuń wtyczkę z listy **Plugins** lub użyj `plugin_manager` `remove_bundle`.

## Użycie

1. Otwórz prawy pasek boczny i kliknij **+** u góry (albo skorzystaj ze strony przewodnika pustego panelu).
2. Przewodnik pokazuje dwie karty: **Pliki obszaru roboczego** i **Podgląd kodu**. Kliknij **Pliki obszaru roboczego**, aby otworzyć drzewo.
3. Kliknij plik w drzewie: karta **Podgląd kodu** otwiera się z jego zawartością. Kliknij inny plik, a ta sama karta zaktualizuje się w miejscu; karta drzewa nadal tam jest.
4. Aby zobaczyć oba obok siebie, kliknij pinezkę po lewej stronie tytułu karty drzewa. Pasek boczny dzieli się na dwa panele z drzewem i pustym podglądem; kolejno klikane pliki pojawiają się w panelu podglądu.
5. Odepnij, klikając pinezkę ponownie. Podgląd pozostaje w tym panelu i jest dalej wykorzystywany.

## Jak to działa (dla współtwórców)

- Oba typy kart są rejestrowane jako typy **page** przez publiczne API `ctx.sidebarRightTabs.register()` (nie zajmują żadnego adresu zasobu); ich punktami wejścia są karty przewodnika za „+” paska bocznego.
- Drzewo nie jest reimplementowane: strona renderuje `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`, ponownie wykorzystując natywną fabrykę drzewa i przejmując tylko wywołanie zwrotne „kliknięto plik”.
- Podgląd czyta tekst przez `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` (możliwość hosta zwracająca kopertę `ok/error`) i renderuje go jako czysty tekst wiersz po wierszu; pliki inne niż UTF-8, zbyt duże i spoza obszaru roboczego otrzymują zlokalizowane komunikaty błędów.
- Dzielenie, karty i powiązanie z sesją korzystają wyłącznie z publicznych API hosta (`openTab` / `split` / `close` / `openTabs` / `mounted`). Wtyczka nie zastępuje interfejsu hosta ani nie dotyka DOM innych wtyczek.
- Flaga przypięcia jest przechowywana dla każdej sesji w `localStorage`. Host nie zapisuje parametrów nawigacji kart, więc po restarcie podgląd jest pusty, dopóki nie klikniesz pliku ponownie.

## Zgodność

- Wymaga DSH `>= 0.2.2-rc.5` (obecna wersja bazowa).
- Działa w prawym pasku bocznym DSH Web/desktop; nie zmienia lewego paska bocznego, obszaru rozmowy ani uprawnień do zapisu plików.

## Dokumentacja

- [Indeks dokumentacji](../README.md) (chiński)
- [Wymagania v0.5](../需求文档.md): historie użytkownika, FR-01…FR-07, AC-01…AC-18, ryzyka, kod szkieletowy.
- [Zapis implementacji](../实现记录.md): mapowanie wymagań na implementację oraz weryfikacja statyczna, end-to-end i na prawdziwym UI (M1–M8).
- Strony szczegółów wtyczki (19 języków): [English](../DETAIL.en.md) · [简体中文](../DETAIL.zh.md) · pozostałe w `docs/DETAIL.<locale>.md`
- Wszystkie przetłumaczone README znajdują się w tym katalogu (`docs/readme/`).

## Znane ograniczenia

- Tylko do odczytu, czysty tekst: brak edycji/zapisu/tworzenia/usuwania, brak podświetlania składni, brak podglądu obrazów i plików binarnych.
- Dzielenie to natywna możliwość DSH: **maksymalnie dwa panele na sesję**; progi dzielenia i szerokości paneli zależą od hosta, wtyczka nie dodaje własnego przeciągania szerokości.
- Flaga przypięcia jest pamiętana dla każdej sesji, ale bieżący plik podglądu nie jest przywracany po restarcie (host nie zapisuje parametrów nawigacji kart).
- Host nie udostępnia API „zamknij inne karty w tym panelu”, więc przypinanie czyści tylko własne karty podglądu tej wtyczki, a karty natywne pozostawia bez zmian.

## Dołącz do dyskusji

Masz pytania, pomysły albo ochotę pogadać o wtyczkach DSH? Dołącz do grupy QQ LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="Kod QR grupy QQ LaravelAdmin"></a>

## Wesprzyj projekt

Jeśli Warsztat plików obszaru roboczego jest dla Ciebie przydatny, możesz postawić autorowi kawę. Datki są dobrowolne, **nigdy nie zmieniają licencji, funkcji ani aktualizacji** i nie dają żadnych przywilejów.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Kod QR Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="Kod QR WeChat Pay"></a>
</p>

> Ten sam wpis jest też w środku wtyczki: przycisk ♥ na pasku tytułu karty drzewa otwiera „O wtyczce i wsparcie”.

## Licencja

[MIT](../LICENSE) © 2026 zhangshiping
