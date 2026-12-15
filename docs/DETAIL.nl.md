<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · **Nederlands** · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Schermafbeelding: vastgemaakte mappenboom links, het native codevoorbeeld van DSH rechts, standaard één tabblad per bestand](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② Menu van de werkruimteboom | ③ Rechtsklik na selectie |
| --- | --- |
| ![Schermafbeelding: het menu van de werkruimteboom met vastmaken, voorbeeld in nieuw tabblad/inline, verborgen bestanden tonen, zeven functieschakelaars en Over en ondersteuning](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![Schermafbeelding: na het selecteren van code het rechtsklikmenu met drie regels — Selectie kopiëren / Plakken in nieuw gesprek / Plakken in recent gesprek](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ Verwijzing in het gespreksveld | ⑤ Gesegmenteerd voorbeeld voor te grote bestanden |
| --- | --- |
| ![Schermafbeelding: de codewijzing verschijnt als een pil in het gespreksveld — alleen concept, wordt nooit automatisch verzonden](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![Schermafbeelding: gesegmenteerd voorbeeld van een te groot bestand, slechts 256 KiB per segment, met vorig/volgend segment, naar byte gaan en dit segment kopiëren](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**Werkbank voor werkruimtebestanden** is geen nieuwe bestandsbrowser: de plug-in verbetert de eigen pagina ‘Bestanden’ van DeepSeek Harness. Hij voegt slechts één **pictogram van de werkruimteboom** toe aan de titelbalk van die pagina — het menu bevat vijf items: vastmaken, nieuw tabblad per bestand, inline-voorbeeld, verborgen bestanden en mappen tonen en over en ondersteuning (de twee voorbeeldrijen verschijnen alleen als de boom is vastgemaakt). De boom openen laat de pin oplichten en splitst de rechterzijbalk in twee panelen; een klik op een bestand geeft het door aan het native voorbeeld van DSH. Standaard opent elk bestand een nieuw voorbeeldtabblad, zoals in een editor; met één klik schakel je terug naar één tabblad met vervangen ter plekke. Pad, vernieuwen, zoeken en het VS Code-menu blijven onaangeroerd.

## Functies

- **JSON-voorvertoning (vouwen en JSON5, standaard aan)**: `.json`/`.jsonc`/`.json5` openen in een vouwbare JSON-boom (wortel uitgevouwen, geneste containers ingevouwen, alles uit-/invouwen); schakel over naar bron voor JSON5-markering; strikte `.json` biedt JSON5-terugval; zoeken, selectie en automatisch vernieuwen worden ondersteund; uit te schakelen in het menu.
- **Vouwbare codevoorvertoning (standaard aan)**: codebestanden zoals JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, Blade-sjablonen (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML en Vue openen direct in de bestaande voorvertoning met in- en uitklappen; de gerenderde HTML-weergave van de host blijft beschikbaar via 'Openen met'; Blade klapt blokrichtlijnen zoals `@if`, `@foreach` en `@section` in. Uitschakelbaar via de schakelaar 'Codevouwing' in het menu.
- **Native pagina, verbeterd**: de pagina ‘Bestanden’ wordt niet vervangen of opnieuw getekend — er wordt alleen één invoerpictogram met bijbehorend menu geïnjecteerd; de pin-rij leest ‘Vastmaken’ met rechts de status ‘Vastgemaakt / Niet vastgemaakt’.
- **Vastgezet bij openen**: wanneer het tabblad van de boom verschijnt, licht de pin op en splitst de zijbalk (boom links, voorbeeld rechts); de pin-status wordt per sessie onthouden en een handmatig losmaken wordt niet stilzwijgend weer ingeschakeld.
- **Native voorbeeld**: Markdown-weergave, syntaxiskleuring, afbeeldingen / pdf / Office gebruiken allemaal de eigen voorbeeldtypen van de host; de plug-in leest of converteert nooit bestandsinhoud.
- **Standaard een nieuw tabblad, zoals in een editor**: elk aangeklikt bestand opent een nieuw voorbeeldtabblad en de al geopende blijven staan; op een geopend bestand klikken brengt het alleen naar voren. De door de host voorbereide pagina wordt alleen door het eerste voorbeeld overgenomen.
- **Ter plekke vervangen op verzoek**: kies **Inline-voorbeeld** in het menu van het pictogram om terug te gaan naar één voorbeeldtabblad dat de inhoud verwisselt (de twee rijen zijn onafhankelijk en een vinkje toont de huidige modus; ze zijn alleen van belang zolang de boom is vastgemaakt); in die modus opent ⌘/Ctrl-klik nog steeds een nieuw tabblad. De modus wordt per sessie onthouden.
- **Werkt ook na een herlaadbeurt**: na een vernieuwing of herstart herstelt de host de twee panelen terwijl het geheugen van de plug-in leeg is; de plug-in neemt het paneel over dat al op de pagina is getekend (alleen de paginastructuur wordt gelezen, nooit de indelingsopslag van de host), zodat klikken daar nog steeds landen, en splitst opnieuw als de panelen zijn samengevoegd.
- **Chatlinks komen in het voorbeeldpaneel**: in vastgezette toestand wordt een bestand dat vanuit een AI-gesprek wordt geopend (inclusief een verwijzing naar een regelnummer) direct in het voorbeeldpaneel geopend, in plaats van eerst even in het boompaneel op te lichten en daarna verplaatst te worden; is er maar één paneel, dan splitst de plug-in het en opent het bestand direct in het nieuwe paneel. Weblinks in een gesprek (HTTP/HTTPS, door de host als browsertabblad geopend) komen ook in het voorbeeldpaneel terecht zonder de vastgezette boom links te bedekken.
- **Verborgen bestanden en mappen tonen**: eenmaal aangevinkt in het menu toont de boom meteen verborgen bestanden en mappen die met een punt beginnen, zoals `.git`, `.trae` en `.DS_Store`, en bij uitvinken verdwijnen ze weer; het is dezelfde keuze als de oogknop van de host in de zoekbalk (per werkruimte onthouden en na een herlaadbeurt bewaard), dus het vinkje in het menu komt altijd overeen met de schakelaar van de host.
- **In één klik zichtbaar**: in vastgezette toestand heeft de titelbalk van het voorbeeld een knop met een dradenkruis; een klik daarop klapt de vastgezette boom tot dat bestand uit, scrolt het in beeld en markeert de hele rij. Ingeklapte mappen openen niveau voor niveau, en bij het losmaken verdwijnt de knop.
- **Selectieacties**: selecteer tekst in het voorbeeld en klik met de rechtermuisknop — **Selectie kopiëren**, **Plakken in nieuw gesprek** en **Plakken in recent gesprek** (alleen concept, wordt nooit automatisch verzonden); code- en plattetekstvoorbeelden noemen het exacte regel- en kolombereik en Markdown-, PDF- en Office-voorbeelden noemen het bestandspad (bij PDF/Office ook het paginabereik) zonder regelnummers te verzinnen, terwijl de **gesegmenteerde voorbeeldweergave** van te grote bestanden alleen de zichtbare tekst neemt (geen kantlijnnummers, geen nep-regeleinden bij harde afbrekingen). **Excel / CSV / TSV** staan op een canvas zonder DOM-selectie: selecteer cellen, druk op **⌘/Ctrl+C** en plak het gekopieerde bereik via de actiegroep in de kop als `tsv`-citaat; zonder nieuwe kopie wordt alleen het pad geciteerd. HTML (geïsoleerde iframe) en afbeeldingen geven nog steeds alleen het pad, en het standaard HTML-voorbeeld kan de selectie niet naar het gesprek doorgeven; voor webpagina's is de communityplug-in **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) aanbevolen.
- **Over en ondersteuning**: de laatste optie in het menu van het pictogram opent een dialoogvenster dat aangeeft bij welke plug-in het hoort, met de QQ-groep, de donatie-QR-codes voor Alipay / WeChat Pay, de plug-inversie en de repositories op GitHub / Gitee; **Plug-in details ›** onderaan opent de pagina van deze plug-in in het paneel **Plugins** van DSH om hem in te schakelen, uit te schakelen of te configureren; QR-codes worden binnen DSH vergroot in plaats van een browser te openen.
- **19 interfacetalen**, volgend op de DSH-taal, inclusief Arabisch van rechts naar links; het gepubliceerde artefact is één `client.js` — geen buildstap, geen extra afhankelijkheden.

## Installatie

- **Plug-inmarktplaats**: zoek `dsh-files-workbench` in de plug-inmarktplaats van DSH en schakel hem daarna in de lijst **Plugins** in.
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench` (elk profiel; start DSH daarna opnieuw).
- **Lokale map**: DSH → **Plugins** → **Plug-in toevoegen** → kies deze repository; of laat een agent `install_bundle` van `plugin_manager` aanroepen met deze map.
- Herstart DSH (macOS `Cmd+Q`, daarna opnieuw openen) of herlaad de pagina (`Cmd+R`) na het installeren of bijwerken, zodat de nieuwe clientbundle wordt geladen.

## Gebruik

1. Open de rechterzijbalk, klik op **+** en kies de native kaart **Werkruimtebestanden** in de gids (de plug-in voegt geen eigen kaart toe).
2. De pin licht automatisch op en de rechterzijbalk splitst in twee panelen (als er al twee panelen zijn of er is geen ruimte, gelden de plaatsingsregels van de host).
3. Klik op een bestand in de boom → het opent in het native voorbeeld van DSH (standaard in een nieuw voorbeeldtabblad).
4. Klik op een ander bestand → er opent een nieuw tabblad en de eerdere blijven staan; op een geopend bestand klikken brengt het alleen naar voren. Om terug te gaan naar één voorbeeldtabblad met vervangen ter plekke, open je het menu van het **pictogram van de werkruimteboom** en kies je **Inline-voorbeeld** (de twee rijen tonen de huidige modus met een vinkje; in die modus opent ⌘/Ctrl-klik nog steeds een nieuw tabblad). Kies **Nieuw tabblad per bestand** om terug te schakelen.
5. Klik in vastgezette toestand op de knop met het dradenkruis in de titelbalk van het voorbeeld om de vastgezette boom tot dat bestand uit te klappen en de hele rij te markeren (ingeklapte mappen openen niveau voor niveau).
6. Wil je ook verborgen bestanden zien: open het menu van het **pictogram van de werkruimteboom** en vink **Verborgen bestanden en mappen tonen** aan; de boom toont meteen de verborgen bestanden en mappen die met een punt beginnen. Vink je het uit, dan geldt de filter weer.
7. Kies **Vastmaken** in het menu (rechts staat ‘Vastgemaakt’) om de bediening terug te geven aan de host; kies het opnieuw om weer vast te zetten. De laatste optie in het menu — **Over en ondersteuning** — opent het feedbackdialoogvenster.

## Beveiliging en privacy

- Alleen-lezen: de plug-in heeft geen schrijfmogelijkheid en wijzigt nooit de bestandsrechten van de host.
- De plug-in leest nooit bestandsinhoud: hij geeft alleen bestandsadressen door aan het native voorbeeld, dat de werkruimte- en machtigingscontroles van de host behoudt.
- Er worden geen gegevens verzameld of geüpload; de pin-status en het geheugen van het voorbeeldpaneel leven alleen in de lokale `localStorage`.

## Compatibiliteit

- Vereist DSH `>= 0.2.2-rc.5`.
- **Platform**: werkt op macOS, Windows en Linux, overal waar DSH draait. De plug-in is gewone JavaScript aan de clientzijde: hij heeft geen native modules, geen OS-specifieke code en geen extra runtime-afhankelijkheden (sneltoetsen: ⌘ op macOS, Ctrl op Windows en Linux).
- Gebruikt alleen de openbare API's van de rechterzijbalk; vervangt de hostinterface niet en interfereert niet met andere plug-ins.

## Doe mee aan de discussie

QQ-groep: **391528810** — scan om mee te doen.

Versie 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). De sectie ‘Steun het project’ van de README bevat de donatiecodes van de auteur; **Over en ondersteuning** in het menu van het pictogram in de bestandstitelbalk opent hetzelfde dialoogvenster binnen DSH, waar QR-codes ter plekke vergroot kunnen worden; **Plug-in details ›** in het dialoogvenster springt naar de pagina van deze plug-in in het paneel **Plugins** van DSH, klaar om hem in te schakelen, uit te schakelen of te configureren.

## Ondersteuning

| Over en ondersteuning | QR-code vergroot in de app |
| --- | --- |
| ![Dialoogvenster Over en ondersteuning](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![Vergrote QR-code](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![QR-code van de LaravelAdmin QQ-groep](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![QR-code voor Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![QR-code voor WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
