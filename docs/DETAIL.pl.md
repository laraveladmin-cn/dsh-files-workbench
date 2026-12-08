<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · **Polski** · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Przypięte drzewo plików po lewej, natywny podgląd DSH po prawej](images/window.en.png)

**Warsztat plików obszaru roboczego** umieszcza w prawym pasku bocznym DSH jedną stale przypiętą kartę drzewa „Pliki obszaru roboczego”. Po jej otwarciu pinezka zapala się sama, a pasek boczny dzieli się na dwa panele; kliknięcie pliku otwiera go w natywnym podglądzie plików DeepSeek Harness (renderowanie Markdown, kolorowanie składni, obrazy, PDF, Office), a kliknięcie innego pliku zastępuje podgląd na miejscu. Drzewo nigdy się nie przesuwa, wtyczka nigdy nie rysuje własnej przeglądarki, a na sesję przypadają co najwyżej dwa panele.

## Funkcje

- **Przypięte drzewo plików**: natywne drzewo katalogów obszaru roboczego jako karta strony; klikanie plików nigdy go nie zastępuje.
- **Przypięcie przy otwarciu**: otwarcie karty zapala pinezkę i dzieli pasek boczny; stan przypięcia jest zapamiętywany dla sesji.
- **Natywny podgląd**: pliki renderują typy podglądu samego DeepSeek Harness, więc Markdown, kod z kolorowaniem składni, obrazy, pliki PDF i Office działają bez czytania lub konwertowania czegokolwiek przez wtyczkę.
- **Aktualizacje na miejscu**: jedna karta podglądu na panel — kliknięcie innego pliku zastępuje jej zawartość, zamiast piętrzyć karty.
- **Informacje i wsparcie**: ♥ na pasku kart drzewa pokazuje grupę QQ, kody QR na darowizny, wersję wtyczki oraz repozytoria GitHub / Gitee; kody QR powiększają się w DSH, zamiast otwierać kartę przeglądarki.
- **Zgodność z językiem interfejsu**: teksty w 19 językach interfejsu, w tym układ od prawej do lewej dla arabskiego.

## Użycie

1. Otwórz prawy pasek boczny i kliknij **+** u góry; przewodnik pokaże kartę **Przypięte drzewo plików**.
2. Kliknij ją: karta drzewa się otworzy, pinezka zapali się, a pasek boczny podzieli się na dwa panele.
3. Kliknij plik w drzewie → natywny podgląd DSH otworzy go w prawym panelu.
4. Kliknij inny plik → podgląd zostanie zastąpiony na miejscu; drzewo pozostanie przypięte.
5. Odepnij, klikając pinezkę w tytule karty; kliknij ponownie (lub otwórz ponownie kartę wtyczki), aby przywrócić. ♥ otwiera „Informacje i wsparcie”.

## Bezpieczeństwo i prywatność

- Tylko do odczytu: wtyczka nie ma żadnych możliwości zapisu i nie zmienia uprawnień do plików hosta.
- Wtyczka w ogóle nie czyta plików obszaru roboczego: adresy są przekazywane do natywnego podglądu hosta, który stosuje swoje zwykłe kontrole obszaru roboczego i uprawnień.
- Nic nie jest zbierane ani wysyłane; stan przypięcia, pamięć panelu podglądu i stan okna żyją w lokalnym `localStorage`.

## Zgodność

- Wymaga DSH `>= 0.2.2-rc.5`.
- Używa wyłącznie publicznych API prawego paska bocznego hosta; nie zastępuje interfejsu hosta ani nie zakłóca działania innych wtyczek.

## Dołącz do dyskusji

Grupa QQ: **391528810** — zeskanuj, aby dołączyć.

[![Kod QR grupy QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Wersja 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Sekcja „Wesprzyj projekt” w README zawiera kody QR darowizn dla autora; przycisk ♥ na pasku kart drzewa otwiera to samo okno wewnątrz DSH, gdzie kody QR powiększają się na miejscu.
