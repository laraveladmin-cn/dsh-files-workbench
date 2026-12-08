<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · **Nederlands** · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Vastgezette bestandsboom links, het native DSH-voorbeeld rechts](images/window.en.png)

**Werkbank voor werkruimtebestanden** plaatst één permanent vastgezet tabblad ‘Werkruimtebestanden’ in de rechterzijbalk van DSH. Bij openen licht de pin vanzelf op en splitst de zijbalk in twee panelen; klikken op een bestand opent het in de eigen bestandsvoorbeeldweergave van DeepSeek Harness (Markdown-weergave, syntaxiskleuring, afbeeldingen, pdf's, Office) en klikken op een ander bestand vervangt het voorbeeld ter plekke. De boom beweegt nooit, de plug-in tekent nooit een eigen viewer en per sessie worden maximaal twee panelen gebruikt.

## Functies

- **Vastgezette bestandsboom**: de native mapstructuur van de werkruimte als paginatabblad; klikken op bestanden vervangt hem nooit.
- **Vastgezet bij openen**: het tabblad openen laat de pin oplichten en splitst de zijbalk; de pin-status wordt per sessie onthouden.
- **Native voorbeeld**: bestanden worden weergegeven door de voorbeeldtypen van DeepSeek Harness zelf, dus Markdown, code met syntaxiskleuring, afbeeldingen, pdf's en Office-bestanden werken zonder dat de plug-in iets leest of converteert.
- **Bijwerken ter plekke**: één voorbeeldtabblad per paneel — klikken op een ander bestand vervangt de inhoud in plaats van tabbladen op te stapelen.
- **Over & ondersteuning**: het ♥ in de tabbladstrook van de boom toont de QQ-groep, de donatie-QR-codes, de plug-inversie en de repositories op GitHub / Gitee; QR-codes worden binnen DSH vergroot in plaats van in een browsertabblad te openen.
- **Volgt de interfacetaal**: teksten voor 19 interfacetalen, inclusief rechts-naar-links-indeling voor het Arabisch.

## Gebruik

1. Open de rechterzijbalk en klik bovenaan op **+**; de gids toont de kaart **Vastgezette bestandsboom**.
2. Klik erop: het boomtabblad opent, de pin licht op en de zijbalk splitst in twee panelen.
3. Klik op een bestand in de boom → het native DSH-voorbeeld opent het in het rechterpaneel.
4. Klik op een ander bestand → het voorbeeld wordt ter plekke vervangen; de boom blijft vastgezet.
5. Maak los met de pin in de titel van het tabblad; klik er nogmaals op (of heropen het plug-intabblad) om te herstellen. Het ♥ opent Over & ondersteuning.

## Veiligheid en privacy

- Alleen-lezen: de plug-in heeft geen schrijfmogelijkheid en wijzigt de bestandsrechten van de host niet.
- De plug-in leest helemaal geen bestanden uit de werkruimte: adressen worden doorgegeven aan het native voorbeeld van de host, dat zijn gebruikelijke werkruimte- en rechtencontroles toepast.
- Er wordt niets verzameld of geüpload; de pin-status, het geheugen van het voorbeeldpaneel en de status van het dialoogvenster staan in de lokale `localStorage`.

## Compatibiliteit

- Vereist DSH `>= 0.2.2-rc.5`.
- Gebruikt alleen de openbare API's van de rechterzijbalk van de host; vervangt de hostinterface niet en stoort andere plug-ins niet.

## Doe mee aan de discussie

QQ-groep: **391528810** — scan om lid te worden.

[![QR-code van de LaravelAdmin QQ-groep](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Versie 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). De sectie ‘Steun het project’ in de README bevat de donatie-QR-codes van de auteur; de ♥-knop in de tabbladstrook van de boom opent hetzelfde dialoogvenster binnen DSH, waar de QR-codes ter plekke worden vergroot.
