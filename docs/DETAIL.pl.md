<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · **Polski** · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Nagłówek natywnej strony „Pliki” zyskuje ikony przypięcia i wsparcia; prawy panel to natywny podgląd DSH](images/window.en.png)

**Warsztat plików obszaru roboczego** to nie kolejna przeglądarka plików: wzbogaca własną stronę „Pliki” DeepSeek Harness. Dodaje do jej nagłówka tylko dwa przyciski — **📌 przypnij** i **♥ o wtyczce i wsparcie**. Otwarcie drzewa zapala pinezkę i dzieli prawy pasek boczny na dwa panele; kliknięcie pliku przekazuje go do natywnego podglądu DSH, a kliknięcie innego pliku podmienia zawartość w tej samej karcie. Ścieżka, odświeżanie, wyszukiwanie i menu VS Code pozostają nietknięte.

## Funkcje

- **Natywna strona, wzbogacona**: strona „Pliki” nie jest zastępowana ani przerysowywana — wstrzykiwane są tylko dwa przyciski.
- **Przypięte przy otwarciu**: gdy pojawi się karta drzewa, pinezka zapala się, a pasek boczny dzieli się (drzewo po lewej, podgląd po prawej); stan pinezki jest zapamiętywany dla sesji.
- **Natywny podgląd**: renderowanie Markdown, kolorowanie składni, obrazy / PDF / Office korzystają z własnych typów podglądu hosta; wtyczka nigdy nie czyta ani nie konwertuje zawartości plików.
- **Podmiana w miejscu**: każdy panel ma jedną kartę podglądu, więc zmiana pliku podmienia zawartość bez gromadzenia kart i przesuwania drzewa.
- **O wtyczce i wsparcie**: ♥ otwiera okno, które informuje, do której wtyczki należy, wraz z grupą QQ, kodami QR na darowizny Alipay / WeChat Pay, wersją wtyczki i repozytoriami GitHub / Gitee; **Szczegóły wtyczki ›** na dole otwiera stronę tej wtyczki w panelu **Plugins** DSH, gdzie można ją włączyć, wyłączyć lub skonfigurować; kody QR powiększają się w DSH zamiast otwierać przeglądarkę.
- **19 języków interfejsu**, zgodnie z językiem DSH, w tym arabski od prawej do lewej; bez etapu budowania i bez dodatkowych zależności.

## Użycie

1. Otwórz prawy pasek boczny, kliknij **+** i wybierz kartę **Przypięte drzewo plików** na stronie przewodnika.
2. Pinezka zapala się automatycznie, a prawy pasek boczny dzieli się na dwa panele (jeśli są już dwa panele lub brakuje miejsca, obowiązują reguły rozmieszczania hosta).
3. Kliknij plik w drzewie → otworzy się w natywnym podglądzie DSH.
4. Kliknij inny plik → podgląd zostanie podmieniony w miejscu, a drzewo pozostanie przypięte.
5. Kliknij pinezkę, aby odpiąć i odzyskać zachowanie hosta; kliknij ponownie, aby znów przypiąć. ♥ otwiera „O wtyczce i wsparcie”.

## Bezpieczeństwo i prywatność

- Tylko do odczytu: wtyczka nie ma żadnych możliwości zapisu i nigdy nie zmienia uprawnień plików hosta.
- Wtyczka nigdy nie czyta zawartości plików: przekazuje wyłącznie adresy plików do natywnego podglądu, który zachowuje kontrolę obszaru roboczego i uprawnień hosta.
- Żadne dane nie są zbierane ani wysyłane; stan pinezki i pamięć panelu podglądu żyją wyłącznie w lokalnym `localStorage`.

## Zgodność

- Wymaga DSH `>= 0.2.2-rc.5`.
- Używa wyłącznie publicznych API prawego paska bocznego; nie zastępuje interfejsu hosta i nie przeszkadza innym wtyczkom.

## Dołącz do dyskusji

Grupa QQ: **391528810** — zeskanuj, aby dołączyć.

[![Kod QR grupy QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Wersja 0.6.1 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Sekcja „Wesprzyj projekt” w README zawiera kody na darowizny autora; ♥ w nagłówku plików otwiera to samo okno w DSH, gdzie kody QR można powiększyć na miejscu. Przycisk **Szczegóły wtyczki ›** w oknie prowadzi do strony tej wtyczki w panelu **Plugins** DSH, gdzie można ją włączyć, wyłączyć lub skonfigurować.
