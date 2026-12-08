# Warsztat plików obszaru roboczego · dsh-files-workbench

**Wtyczka do prawego paska bocznego DeepSeek Harness: jedna stale przypięta karta drzewa „Pliki obszaru roboczego”. Po jej otwarciu pinezka zapala się sama, a pasek boczny dzieli się na dwie części; kliknięcie pliku otwiera go w natywnym podglądzie plików DeepSeek Harness — renderowanie Markdown, kolorowanie składni, obrazy / PDF / Office — a kliknięcie innego pliku zastępuje podgląd na miejscu, podczas gdy drzewo pozostaje na swoim miejscu.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · **Polski** · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![Przypięte drzewo plików po lewej, natywny podgląd DSH otwierający plik kodu po prawej](../images/window.en.png)

## Jaki problem rozwiązuje

Wbudowana strona Pliki w DSH otwiera wprawdzie podgląd, ale po wybraniu innego pliku drzewo traci swoje miejsce, a karta podglądu zostaje zastąpiona; układ, w którym drzewo pozostaje przypięte, a podgląd znajduje się obok, nie jest oferowany przez hosta od razu.

Ta wtyczka robi jedną rzecz, ale robi ją w całości:

- **Karta strony „Pliki obszaru roboczego”** renderuje natywne drzewo obszaru roboczego (leniwe ładowanie, ikony i katalog główny dla sesji — wszystko ponownie wykorzystane z hosta).
- **Przypięcie przy otwarciu**: karta sama zapala swoją pinezkę i od razu po pojawieniu się dzieli prawy pasek boczny na dwa panele — drzewo po lewej, miejsce na podgląd po prawej.
- **Natywny podgląd**: kliknięcie pliku przekazuje go do wbudowanego podglądu plików DSH (Markdown, kolorowanie składni, obrazy, PDF, Office…). Wtyczka nigdy nie rysuje własnej przeglądarki.
- **Zastępowanie na miejscu**: kliknięcie innego pliku podmienia zawartość natywnej karty podglądu, więc karty podglądu się nie gromadzą, a drzewo się nie przesuwa.

| Pozycja w przewodniku | Informacje i wsparcie |
| --- | --- |
| ![Karta „Przypięte drzewo plików” w przewodniku prawego paska bocznego](../images/guide.en.png) | ![Okno „Informacje i wsparcie”: grupa QQ, kody QR na darowizny, wersja i repozytoria](../images/support.en.png) |

## Funkcje

- **Przypięte drzewo plików**: drzewo to prawdziwa karta strony — klikanie plików, podglądów lub innych kart nigdy go nie zastępuje.
- **Automatyczne przypinanie i dzielenie**: otwarcie karty zapala pinezkę i dzieli pasek boczny; stan przypięcia jest zapamiętywany dla sesji, a podział przywracany po powrocie.
- **Natywny podgląd**: renderowanie plików jest delegowane do typów podglądu samego DeepSeek Harness, więc działają Markdown, kod z kolorowaniem składni, obrazy, pliki PDF i Office; wtyczka nigdy nie czyta plików obszaru roboczego i nie ma dostępu do zapisu.
- **Aktualizacje na miejscu**: jedna karta podglądu na panel — przełączanie plików zastępuje jej zawartość.
- **Informacje i wsparcie**: serce ♥ na pasku kart drzewa otwiera okno z grupą QQ, kodami QR na darowizny, wersją wtyczki oraz repozytoriami GitHub / Gitee. Kody QR powiększają się w DSH, zamiast otwierać kartę przeglądarki.
- **19 języków interfejsu**, zgodnie z ustawieniem języka w DSH: chiński uproszczony, chiński tradycyjny, angielski, japoński, koreański, niemiecki, francuski, hiszpański, portugalski, rosyjski, włoski, niderlandzki, polski, turecki, indonezyjski, wietnamski, tajski, hindi i arabski (poprawny kierunek RTL).
- **Bez etapu budowania i dodatkowych zależności**: czysty JavaScript; host ładuje `client.js` bezpośrednio.

## Instalacja

- **Marketplace wtyczek**: wyszukaj `dsh-files-workbench`, zainstaluj i włącz. Jeśli marketplace jeszcze go nie zaindeksował, użyj instalacji lokalnej poniżej.
- **Katalog lokalny**: DSH **Plugins** → **Add plugin** → wybierz katalog tego repozytorium; albo zleć agentowi uruchomienie `plugin_manager` `install_bundle` z bezwzględną ścieżką tego katalogu.
- Po instalacji **uruchom ponownie DSH** (macOS: `Cmd+Q` i otwórz ponownie) lub odśwież stronę (`Cmd+R`), aby wczytać nowy pakiet klienta.

Odinstalowanie: usuń wtyczkę z listy **Plugins** lub użyj `plugin_manager` `remove_bundle`.

## Użycie

1. Otwórz prawy pasek boczny i kliknij **+** na górze paska kart.
2. Kliknij **Przypięte drzewo plików** na stronie przewodnika: karta się otworzy, pinezka zapali się, a pasek boczny podzieli się na dwa panele.
3. Kliknij plik w drzewie → natywny podgląd DeepSeek Harness otworzy go po prawej (renderowanie Markdown, kolorowanie składni itd.).
4. Kliknij inny plik → podgląd zostanie zastąpiony na miejscu; drzewo pozostanie przypięte.
5. Odpięcie: kliknij pinezkę w tytule karty; kliknij ponownie (lub otwórz ponownie kartę wtyczki), aby przywrócić.
6. Opinie lub sponsoring: kliknij ♥ na pasku kart drzewa.

## Jak to jest zbudowane (dla współtwórców)

- Typ karty jest **typem strony** rejestrowanym przez publiczne API `ctx.sidebarRightTabs.register()` (nie rości sobie adresu zasobu); jego wejściem jest karta przewodnika za **+** prawego paska bocznego.
- Drzewo nie jest rysowane od nowa: strona wywołuje `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` i przejmuje tylko wywołanie zwrotne „kliknięto plik”.
- Podgląd też nie jest rysowany od nowa: wywołanie zwrotne przekazuje adres `dsh-resource://file/...` do `ctx.sidebarRight.openResource()`, więc renderuje go natywny typ podglądu hosta; karta podglądu jest zastępowana przez `replaceTab`.
- Automatyczne przypinanie: przy montowaniu karta wywołuje `ctx.sidebarRight.split()` i zapisuje kartę początkową nowego panelu z migawki `openTabs`, dzięki czemu kolejne kliknięcie pliku naturalnie trafia do tego panelu.
- Podziały, karty i powiązanie z sesją korzystają wyłącznie z publicznych API hosta (`openResource` / `split` / `close` / `openTabs` / `mounted`); wtyczka nigdy nie zastępuje interfejsu hosta, nie czyta DOM innych wtyczek ani nie czyta bezpośrednio zawartości plików.
- Stan przypięcia i pamięć panelu podglądu są przechowywane dla sesji w `localStorage`; host nie utrwala parametrów nawigacji kart, więc po restarcie podgląd jest pusty, dopóki ponownie nie klikniesz pliku.

## Zgodność

- Wymaga DSH `>= 0.2.2-rc.5` (aktualna podstawa).
- Działa w prawym pasku bocznym DSH Web / desktop; nie dotyka lewego paska bocznego, obszaru rozmowy ani uprawnień do plików.

## Dokumentacja

- [Indeks dokumentacji](../README.md)
- [Dokument wymagań](../需求文档.md) (chiński): historie użytkownika, FR-01…FR-09, AC-01…AC-22
- [Notatki z implementacji](../实现记录.md) (chiński): mapowanie wymagań i rejestr weryfikacji (M1–M9)
- Strony szczegółowe wtyczki (19 języków): [简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · pozostałe języki są w `docs/DETAIL.<locale>.md`

## Znane ograniczenia

- Tylko do odczytu: wtyczka nie oferuje edycji, zapisywania, tworzenia ani usuwania; o tym, które typy plików można wyświetlić, decyduje natywny podgląd DSH.
- Dzielenie to możliwość DSH: **co najwyżej dwa panele na sesję**, z własnymi progami i szerokościami hosta; wtyczka nie implementuje własnej regulowanej szerokości drzewa.
- Stan przypięcia jest zapamiętywany dla sesji, ale plik aktualnie wyświetlany w podglądzie nie jest przywracany po restarcie (host nie utrwala parametrów nawigacji kart).
- Przy aktualizacji z 0.3.x (które miało własną kartę „Podgląd kodu”) stara karta podglądu jest automatycznie zamykana jednorazowo.

## Dołącz do dyskusji

Masz pytania, pomysły, a może po prostu chcesz porozmawiać o wtyczkach DSH? Dołącz do grupy QQ LaravelAdmin: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="Kod QR grupy QQ LaravelAdmin"></a>

## Wesprzyj projekt

Jeśli Warsztat plików obszaru roboczego Ci pomaga, możesz postawić autorowi kawę. Darowizny są całkowicie dobrowolne i **nigdy nie zmieniają licencji open source, funkcji ani aktualizacji**.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Kod QR Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="Kod QR WeChat Pay"></a>
</p>

> To samo okno jest dostępne w wtyczce: ♥ na pasku kart drzewa → „Informacje i wsparcie”, z wersją i oboma repozytoriami. Kliknięcie kodu QR powiększa go w DSH.

## Licencja

[MIT](../LICENSE) © 2026 zhangshiping
