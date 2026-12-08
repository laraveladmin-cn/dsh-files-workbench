<!--LANG_SWITCH--> [简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · **Polski** · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Dwie karty: drzewo plików obszaru roboczego i podgląd kodu](images/split.en.png)

**Warsztat plików obszaru roboczego** przypina kartę drzewa „Pliki obszaru roboczego” w prawym pasku bocznym DSH, a zawartość plików pokazuje na osobnej karcie „Podgląd kodu”. Kliknięcie pliku w drzewie aktualizuje tylko podgląd — karta drzewa nigdy nie jest zastępowana. Kliknięcie pinezki w tytule karty drzewa dzieli pasek boczny, dzięki czemu drzewo i podgląd pozostają obok siebie. Tylko do odczytu, bez dodatkowych zależności, z 19 językami interfejsu.

## Funkcje

- **Przypięte drzewo plików**: natywne drzewo katalogów obszaru roboczego jako karta; klikanie plików nigdy go nie zastępuje.
- **Podgląd w miejscu**: klikaj plik po pliku — ta sama karta podglądu aktualizuje się w miejscu, zamiast się nakładać.
- **Przypięcie = podział**: jedno kliknięcie dzieli pasek boczny i umieszcza pusty podgląd w drugim panelu; po odpięciu podgląd zostaje tam do ponownego użycia.
- **Tylko do odczytu z założenia**: bez zapisu, zmiany nazw i usuwania; odczyt odbywa się przez możliwość `workspaceFiles` hosta i pozostaje w obszarze roboczym.
- **Zgodność z językiem interfejsu**: teksty w 19 językach interfejsu, w tym układ od prawej do lewej dla arabskiego.

## Użycie

1. Otwórz prawy pasek boczny i kliknij **+** u góry; przewodnik pokazuje karty **Pliki obszaru roboczego** i **Podgląd kodu**.
2. Kliknij **Pliki obszaru roboczego**, aby otworzyć drzewo, a następnie kliknij dowolny plik, aby zobaczyć go na karcie podglądu.
3. Aby zobaczyć oba obok siebie, kliknij pinezkę po lewej stronie tytułu karty drzewa; pasek boczny się dzieli, a kolejne kliknięcia plików otwierają się w panelu podglądu.

## Bezpieczeństwo i prywatność

- Tylko do odczytu: wtyczka nie oferuje żadnej możliwości zapisu i nie zmienia uprawnień plików hosta.
- Odczyty korzystają z możliwości hosta powiązanej z sesją i nigdy nie czytają treści spoza obszaru roboczego.
- Nic nie jest zbierane ani przesyłane; flaga przypięcia znajduje się wyłącznie w lokalnym `localStorage`.

## Zgodność

- Wymaga DSH `>= 0.2.2-rc.5`.
- Używa wyłącznie publicznych API prawego paska bocznego hosta; nie zastępuje interfejsu hosta ani nie zakłóca działania innych wtyczek.

## Dołącz do dyskusji

Grupa QQ: **391528810** — zeskanuj, aby dołączyć.

[![Kod QR grupy QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Jeśli warsztat jest dla Ciebie przydatny, sekcja „Wesprzyj projekt” w README zawiera kody QR do donacji dla autora; przycisk ♥ na pasku tytułu karty drzewa otwiera te same informacje w DSH.
