<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · **Nederlands** · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![De titelbalk van de native pagina ‘Bestanden’ krijgt de knoppen voor vastzetten, voorbeeldmodus en ondersteuning; het rechterpaneel toont twee native voorbeeldtabbladen van DSH](images/window.en.png)

**Werkbank voor werkruimtebestanden** is geen nieuwe bestandsbrowser: de plug-in verbetert de eigen pagina ‘Bestanden’ van DeepSeek Harness. Hij voegt slechts drie pictogrammen toe aan de titelbalk van die pagina — **📌 vastzetten**, **🔀 voorbeeldmodus** en **♥ over en ondersteuning**. De boom openen laat de pin oplichten en splitst de rechterzijbalk in twee panelen; een klik op een bestand geeft het door aan het native voorbeeld van DSH. Standaard opent elk bestand een nieuw voorbeeldtabblad, zoals in een editor; met één klik schakel je terug naar één tabblad met vervangen ter plekke. Pad, vernieuwen, zoeken en het VS Code-menu blijven onaangeroerd.

## Functies

- **Native pagina, verbeterd**: de pagina ‘Bestanden’ wordt niet vervangen of opnieuw getekend — er worden alleen drie pictogrammen geïnjecteerd.
- **Vastgezet bij openen**: wanneer het tabblad van de boom verschijnt, licht de pin op en splitst de zijbalk (boom links, voorbeeld rechts); de pin-status wordt per sessie onthouden.
- **Native voorbeeld**: Markdown-weergave, syntaxiskleuring, afbeeldingen / pdf / Office gebruiken allemaal de eigen voorbeeldtypen van de host; de plug-in leest of converteert nooit bestandsinhoud.
- **Standaard een nieuw tabblad, zoals in een editor**: elk aangeklikt bestand opent een nieuw voorbeeldtabblad en de al geopende blijven staan; op een geopend bestand klikken brengt het alleen naar voren. De door de host voorbereide pagina wordt alleen door het eerste voorbeeld overgenomen.
- **Ter plekke vervangen op verzoek**: klik op **🔀 voorbeeldmodus** om terug te gaan naar één voorbeeldtabblad dat de inhoud verwisselt; in die modus opent ⌘/Ctrl-klik nog steeds een nieuw tabblad. De modus wordt per sessie onthouden.
- **In één klik zichtbaar**: in vastgezette toestand heeft de titelbalk van het voorbeeld een knop met een dradenkruis; een klik daarop klapt de vastgezette boom tot dat bestand uit, scrolt het in beeld en markeert de hele rij. Ingeklapte mappen openen niveau voor niveau, en bij het losmaken verdwijnt de knop.
- **Over en ondersteuning**: ♥ opent een dialoogvenster dat aangeeft bij welke plug-in het hoort, met de QQ-groep, de donatie-QR-codes voor Alipay / WeChat Pay, de plug-inversie en de repositories op GitHub / Gitee; **Plug-in details ›** onderaan opent de pagina van deze plug-in in het paneel **Plugins** van DSH om hem in te schakelen, uit te schakelen of te configureren; QR-codes worden binnen DSH vergroot in plaats van een browser te openen.
- **19 interfacetalen**, volgend op de DSH-taal, inclusief Arabisch van rechts naar links; geen buildstap, geen extra afhankelijkheden.

## Gebruik

1. Open de rechterzijbalk, klik op **+** en kies de kaart **Vastgezette bestandsboom** in de gids.
2. De pin licht automatisch op en de rechterzijbalk splitst in twee panelen (als er al twee panelen zijn of er is geen ruimte, gelden de plaatsingsregels van de host).
3. Klik op een bestand in de boom → het opent in het native voorbeeld van DSH (standaard in een nieuw voorbeeldtabblad).
4. Klik op een ander bestand → er opent een nieuw tabblad en de eerdere blijven staan; op een geopend bestand klikken brengt het alleen naar voren. Om terug te gaan naar één voorbeeldtabblad met vervangen ter plekke, klik je in de titelbalk op **🔀 voorbeeldmodus** (in die modus opent ⌘/Ctrl-klik nog steeds een nieuw tabblad).
5. Klik in vastgezette toestand op de knop met het dradenkruis in de titelbalk van het voorbeeld om de vastgezette boom tot dat bestand uit te klappen en de hele rij te markeren (ingeklapte mappen openen niveau voor niveau).
6. Klik op de pin om los te maken en het gedrag van de host terug te krijgen; klik nogmaals om weer vast te zetten. ♥ opent ‘Over en ondersteuning’.

## Beveiliging en privacy

- Alleen-lezen: de plug-in heeft geen schrijfmogelijkheid en wijzigt nooit de bestandsrechten van de host.
- De plug-in leest nooit bestandsinhoud: hij geeft alleen bestandsadressen door aan het native voorbeeld, dat de werkruimte- en machtigingscontroles van de host behoudt.
- Er worden geen gegevens verzameld of geüpload; de pin-status en het geheugen van het voorbeeldpaneel leven alleen in de lokale `localStorage`.

## Compatibiliteit

- Vereist DSH `>= 0.2.2-rc.5`.
- Gebruikt alleen de openbare API's van de rechterzijbalk; vervangt de hostinterface niet en interfereert niet met andere plug-ins.

## Doe mee aan de discussie

QQ-groep: **391528810** — scan om mee te doen.

[![QR-code van de LaravelAdmin QQ-groep](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Versie 0.8.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). De sectie ‘Steun het project’ van de README bevat de donatiecodes van de auteur; ♥ in de bestandstitelbalk opent hetzelfde dialoogvenster binnen DSH, waar QR-codes ter plekke vergroot kunnen worden. De knop **Plug-in details ›** in het dialoogvenster springt naar de pagina van deze plug-in in het paneel **Plugins** van DSH, waar je hem kunt inschakelen, uitschakelen of configureren.
