# Werkbank voor werkruimtebestanden · dsh-files-workbench

**De plug-in tekent de pagina ‘Bestanden’ van DeepSeek Harness niet opnieuw: hij voegt één pictogram toe aan de eigen titelbalk van die pagina. Het menu bevat vijf items: vastmaken, nieuw tabblad per bestand, inline-voorbeeld, verborgen bestanden en mappen tonen en over en ondersteuning (de twee voorbeeldrijen verschijnen alleen als de boom is vastgemaakt). De boom openen zet hem vast en splitst de rechterzijbalk automatisch; een klik op een bestand geeft het door aan de native voorbeeldweergave van DSH — standaard opent elk bestand in een nieuw tabblad, precies zoals in een editor, met één klik terug naar vervangen ter plekke. Zo verschuift de boom nooit en blijven Markdown, syntaxiskleuring, afbeeldingen, pdf en Office allemaal native.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · **Nederlands** · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.24.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## Welk probleem het oplost

Op de native pagina ‘Bestanden’ van DSH wijkt de boom voor het voorbeeld en de volgende klik vervangt dat voorbeeld. ‘Boom aan één kant vastgezet, native voorbeeld dat aan de andere kant volgt’ vasthouden vereist handmatig vastzetten en wordt door de volgende klik ongedaan gemaakt.

Deze plug-in vult die leemte zonder iets te vervangen:

- **JSON-voorvertoning (vouwen en JSON5, standaard aan)**: `.json`/`.jsonc`/`.json5` openen in een vouwbare JSON-boom (wortel uitgevouwen, geneste containers ingevouwen, alles uit-/invouwen); schakel over naar bron voor JSON5-markering; strikte `.json` biedt JSON5-terugval; zoeken, selectie en automatisch vernieuwen worden ondersteund; uit te schakelen in het menu.
- **Configuratiebestand-markering (standaard aan)**: `.env.*`-sjablonen zoals `.env.example`, `.env.local` en `.env.production` plus `.gitignore` / `.gitignore.example` openen in een alleen-lezen gemarkeerde weergave (opmerkingen, sleutels, `=`, waarden, aanhalingstekens, `export`; opmerkingen, negatie `!`, map `/`, globs en escapes); `.env` zelf blijft bij de host-voorvertoning en onbekende `*.example`-namen zoals `config.example` blijven platte tekst; uitschakelbaar via de menurij **Configuratiebestand-markering**.
- **Bestandsbeheer (standaard aan)**: het contextmenu van bestanden/mappen in de werkruimteboom voegt **Zoeken in bestanden…**, **Vervangen in bestanden…** (mappen) en **Naam wijzigen…**, **Verwijderen…** (bestanden en mappen) toe. Zoeken doorloopt de gekozen map recursief en slaat standaard gangbare afhankelijkheids-/buildmappen en `.gitignore` over (genegeerde en verborgen items kunnen worden getoond), ondersteunt hoofdlettergevoeligheid, hele woorden, regex en include/exclude-globs, groepeert treffers per bestand en springt naar de regel in de voorvertoning; vervangen toont eerst de geraakte bestanden, beveiligt elk bestand met een versie en behoudt regeleinden/BOM; verwijderen verplaatst standaard naar de prullenbak van het systeem en vraagt alleen om een expliciet bevestigde definitieve verwijdering als de prullenbak niet beschikbaar is; naam wijzigen/verwijderen houdt geopende voorvertoningstabbladen gesynchroniseerd. De menuschakelaar **Bestandsbeheer** schakelt de hele functie uit.
- **Vouwbare codevoorvertoning (standaard aan)**: codebestanden zoals JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, Blade-sjablonen (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML en Vue openen direct in de bestaande voorvertoning met in- en uitklappen; de gerenderde HTML-weergave van de host blijft beschikbaar via 'Openen met'; Blade klapt blokrichtlijnen zoals `@if`, `@foreach` en `@section` in. Uitschakelbaar via de schakelaar 'Codevouwing' in het menu.
- **Native pagina, verbeterd**: pad, vernieuwen, zoeken en het VS Code-menu blijven precies waar ze zijn; de enige toevoeging is één **pictogram van de werkruimteboom** rechts in die titelbalk. Het opent een menu met vijf rijen — **Vastmaken** (met rechts het statuslabel ‘Vastgemaakt / Niet vastgemaakt’), **Nieuw tabblad per bestand**, **Inline-voorbeeld** (de twee voorbeeldrijen tonen een vinkje voor de huidige modus en verschijnen alleen als de boom is vastgemaakt), **Verborgen bestanden en mappen tonen** (de boom toont dan ook verborgen items), een scheidingslijn en **Over en ondersteuning**. Een rij kiezen houdt het menu open, zodat je meerdere opties achter elkaar kunt wisselen.
- **Vastgezet bij openen**: zodra het tabblad van de boom verschijnt, licht de pin op en splitst de rechterzijbalk in twee panelen — boom links, voorbeeld rechts. De pin-status wordt per sessie onthouden en een handmatig losmaken wordt niet stilzwijgend weer ingeschakeld.
- **Native voorbeeld**: de inhoud van bestanden wordt weergegeven door de eigen voorbeeldtypen van DSH (Markdown, syntaxiskleuring, afbeeldingen, pdf, Office …). De plug-in leest nooit een bestand, converteert niets en vraagt geen schrijfrechten.
- **Standaard een nieuw tabblad, zoals in een editor**: elke klik op een bestand opent een nieuw tabblad in het voorbeeldpaneel en houdt de eerdere tabbladen; klikken op een al geopend bestand focust alleen het bijbehorende tabblad. De standaardpagina die de host bij het splitsen plaatst, wordt alleen door het eerste voorbeeld overgenomen.
- **Ter plekke vervangen op verzoek**: kies **Inline-voorbeeld** in het menu van het pictogram om het oude gedrag terug te krijgen — één voorbeeldtabblad per paneel, en klikken op een ander bestand wisselt de inhoud. In deze modus opent **⌘/Ctrl-klik** nog steeds een nieuw tabblad. De modus wordt per sessie onthouden en blijft bewaard na een herstart.
- **Verborgen bestanden en mappen tonen**: vink **Verborgen bestanden en mappen tonen** in het menu aan en de boom toont meteen ook verborgen bestanden en mappen die met een punt beginnen, zoals `.git`, `.trae` en `.DS_Store`; vink je het weer uit, dan verdwijnen ze. Het is dezelfde keuze die de oogknop van de host in de zoekbalk wijzigt, per werkruimte onthouden en blijft bewaard na een herlaadbeurt, dus het vinkje in het menu komt altijd overeen met die schakelaar.
- **Werkt ook na een herlaadbeurt**: na het vernieuwen van de pagina of het herstarten van DSH herstelt de host de vorige indeling met twee panelen terwijl het geheugen van de plug-in leeg is. Voordat een bestand wordt geopend, neemt de plug-in het voorbeeldpaneel over dat de host al heeft getekend (alleen de paginastructuur wordt gelezen, nooit de indelingsopslag van de host), zodat klikken nog steeds in dat paneel landen; zijn de panelen samengevoegd, dan splitst de volgende klik ze weer.
- **Chatlinks landen in het voorbeeldpaneel**: in vastgezette toestand belandt een bestand dat je opent uit een AI-gesprek (inclusief een verwijzing met regelnummer) rechtstreeks in het voorbeeldpaneel in plaats van eerst kort in het boompaneel op te flitsen; bestaat er maar één paneel, dan splitst de plug-in het en opent het bestand direct in het nieuwe paneel. **Weblinks** in een gesprek (HTTP/HTTPS, door de host als browsertabblad geopend) komen ook in het voorbeeldpaneel terecht zonder de vastgezette boom links te bedekken.
- **Selectieacties**: selecteer tekst in het voorbeeld en klik met de rechtermuisknop — **Selectie kopiëren**, **Plakken in nieuw gesprek** en **Plakken in recent gesprek**, één vlakke lijst van drie regels (geen submenu). Bij toevoegen worden het bestandspad, het geselecteerde bereik en de tekst in het invoerveld van het doelgesprek geschreven (alleen concept, wordt nooit verzonden) en wordt naar dat gesprek geschakeld. Code- en plattetekstvoorbeelden citeren het exacte regel- en kolombereik; Markdown-, PDF- en Office-voorbeelden citeren het bestandspad (en bij PDF/Office het paginabereik) zonder regelnummers te verzinnen, en de **gesegmenteerde voorbeeldweergave** van te grote bestanden citeert alleen de zichtbare tekst (geen kantlijnnummers, geen nep-regeleinden bij harde afbrekingen). **Excel / CSV / TSV** staan zonder DOM-selectie op een canvas: selecteer cellen, druk op **⌘/Ctrl+C** en gebruik daarna de actiegroep in de kop van het voorbeeld om het gekopieerde bereik als `tsv`-omkaderd citaat te plakken; zonder nieuwe kopie wordt alleen het bestandspad geciteerd. Afbeeldings- en binaire voorbeelden citeren nog steeds alleen het pad. Voor webpagina's is de communityplug-in **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) aanbevolen om pagina's te bekijken en selecties te citeren; lokale `.html`-bestanden kunnen overschakelen naar **Openen met › Code/Platte tekst** voor exacte regel- en kolomcitaten.
- **Met één klik tonen**: in vastgezette toestand krijgt de titelbalk van het voorbeeld een vizierknop. Eén klik klapt de vastgezette boom uit tot dat bestand, scrolt het in beeld en markeert de hele rij. Ingeklapte mappen openen niveau voor niveau, de markering volgt wanneer je een ander bestand bekijkt, en losmaken verbergt de knop.
- **Over en ondersteuning**: de laatste optie in het menu van het pictogram opent een ingebouwd dialoogvenster dat aangeeft bij welke plug-in het hoort, met de QQ-groep **391528810**, de donatie-QR-codes van de auteur, de plug-inversie en de repositories op GitHub / Gitee; **Plug-in details ›** onderaan opent de pagina van deze plug-in in het paneel **Plugins** van DSH om hem in te schakelen, uit te schakelen of te configureren, en een klik op een QR-code vergroot hem binnen DSH in plaats van een browser te openen.
- **19 interfacetalen**: de teksten volgen de taal van DSH live. Het gepubliceerde artefact is één `dist/client.js` — geen buildstap, geen extra runtime-afhankelijkheden, gewoon JavaScript.

## Schermafbeeldingen

![Schermafbeelding: vastgemaakte mappenboom links, het native codevoorbeeld van DSH rechts, standaard één tabblad per bestand](../images/preview-pinned.en.webp)

| ② Menu van de werkruimteboom | ③ Rechtsklik na selectie |
| --- | --- |
| ![Schermafbeelding: het menu van de werkruimteboom met vastmaken, voorbeeld in nieuw tabblad/inline, verborgen bestanden tonen, zeven functieschakelaars en Over en ondersteuning](../images/preview-menu.en.webp) | ![Schermafbeelding: na het selecteren van code het rechtsklikmenu met drie regels — Selectie kopiëren / Plakken in nieuw gesprek / Plakken in recent gesprek](../images/preview-selection.en.webp) |

| ④ Verwijzing in het gespreksveld | ⑤ Gesegmenteerd voorbeeld voor te grote bestanden |
| --- | --- |
| ![Schermafbeelding: de codewijzing verschijnt als een pil in het gespreksveld — alleen concept, wordt nooit automatisch verzonden](../images/preview-chat.en.webp) | ![Schermafbeelding: gesegmenteerd voorbeeld van een te groot bestand, slechts 256 KiB per segment, met vorig/volgend segment, naar byte gaan en dit segment kopiëren](../images/preview-segmented.en.webp) |

**Zo open je het**

| ① Open de rechterzijbalk | ② Kies ‘Werkruimtebestanden’ |
| --- | --- |
| ![Klik op het pictogram ‘Rechterzijbalk openen’ rechtsboven in de sessie](../images/open.en.png) | ![Kies de native kaart ‘Werkruimtebestanden’ op de startpagina; de boom zet zichzelf vast en splitst de rechterzijbalk](../images/guide.en.png) |

## Installatie

- **Plug-inmarktplaats / npm**: zoek `dsh-files-workbench` in de plug-inmarktplaats van DSH, of voer `dsh plugin --profile <profile> add dsh-files-workbench` uit voor elk profiel en schakel hem in.
- **Lokale map**: DSH **Plugins** → **Add plugin** → kies de map van deze repository; of laat de agent `plugin_manager` `install_bundle` uitvoeren met het absolute pad van deze map.
- **Herstart DSH** (macOS `Cmd+Q`, daarna opnieuw openen) of herlaad de pagina (`Cmd+R`) zodat de nieuwe clientbundle wordt geladen.

Verwijderen: verwijder de plug-in uit de lijst **Plugins**, of gebruik `plugin_manager` `remove_bundle`.

## Gebruik

1. Open de rechterzijbalk, klik bovenaan op **+** en kies de native kaart **Werkruimtebestanden** in de gids (de plug-in voegt geen eigen kaart toe; hij verbetert alleen die native pagina).
2. De boom opent, de pin licht automatisch op en de rechterzijbalk splitst in twee panelen (als er al twee panelen zijn of er is geen ruimte, gelden de plaatsingsregels van de host en blijft de pin aan).
3. Klik op een bestand in de boom → het native voorbeeld opent in het andere paneel (standaard in een nieuw voorbeeldtabblad).
4. Klik op een ander bestand → er opent een extra tabblad en eerdere tabbladen blijven staan; klikken op een al geopend bestand focust het alleen. Om terug te gaan naar één tabblad met vervangen ter plekke, open je het menu van het **pictogram van de werkruimteboom** en kies je **Inline-voorbeeld** (de twee rijen tonen de huidige modus met een vinkje; in die modus opent ⌘/Ctrl-klik nog steeds een nieuw tabblad). Kies **Nieuw tabblad per bestand** om terug te schakelen.
5. In vastgezette toestand toont de titelbalk van het voorbeeld een vizierknop: klik erop om de boom uit te klappen tot het bestand dat u nu bekijkt, het in beeld te scrollen en de hele rij te markeren (ingeklapte mappen openen niveau voor niveau).
6. Wil je ook verborgen bestanden zien: open het menu van het **pictogram van de werkruimteboom** en vink **Verborgen bestanden en mappen tonen** aan; de boom toont meteen de verborgen bestanden en mappen die met een punt beginnen. Vink je het uit, dan geldt de filter weer.
7. Wilt u het gedrag van de host terug? Kies **Vastmaken** in het menu (rechts staat ‘Vastgemaakt’) om los te maken; kies het opnieuw om weer vast te zetten.
8. Feedback, donatie of QR-codes: **Over en ondersteuning**, de laatste optie in het menu.

## Relatie tot de native pagina ‘Bestanden’

- **Verbetering, geen vervanging**: geen eigen paginatype, geen zelfgetekend voorbeeld, geen eigen logica om bestanden te lezen.
- De enige visuele toevoeging is het enkele pictogram en het bijbehorende menu in de titelbalk van de native pagina; vastzetten regelt alleen de indeling en losmaken geeft de bediening volledig terug aan de host.
- De plug-in neemt geen andere tabbladen over, leest niet de DOM van andere plug-ins en verandert de machtigingen of werkruimtegrenzen van de host niet.

## Hoe het werkt (voor bijdragers)

- Er wordt één invoerknop via `ctx.slots.inject('sidebar.right.tab.files.actions', …)` in de native bestandstitelbalk geïnjecteerd — die slot wordt door het native bestandspakket binnen `FilesBody` gedeclareerd en draagt het `absolutePath` per sessie. De knop opent een menu dat de plug-in zelf tekent (`role="menu"` + `menuitemcheckbox` / `menuitem`).
- De pin-status leeft alleen in `localStorage` (per sessie); de pagina ‘Bestanden’ openen zet de pin één keer automatisch vast, een handmatig losmaken wordt niet opnieuw ingeschakeld, en de rij **Vastmaken** toont zijn status via `aria-checked` plus het label ‘Vastgemaakt / Niet vastgemaakt’.
- In vastgezette toestand onderschept de plug-in klikken op bestandsrijen op de native pagina ‘Bestanden’ in de capture-fase (maprijen, de niet-vastgezette toestand en overige klikken blijven ongemoeid), lost hij het adres `dsh-resource://file/session/<sid>/<path>` op en roept hij `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` rechtstreeks in het voorbeeldpaneel aan, zodat het paneel van de boom nooit flikkert. Wordt een klik niet onderschept (bijvoorbeeld wanneer de host een bestand programmatisch opent), dan valt de plug-in terug op de observatieroute: hij vindt het tabblad van de host in de momentopname `ctx.sidebarRight.openTabs`, opent het opnieuw met `openResource(..., { replaceTab })` in het vastgezette paneel en sluit de kopie van de host in een `setTimeout` — de lay-out binnen dezelfde melding wijzigen laat het oppervlak crashen.
- Na een herlaadbeurt of herstart zijn de twee panelen het eigen herstel van de host terwijl het plug-ingeheugen leeg is: voordat een bestand wordt geopend, neemt de plug-in het paneel over dat de host al heeft getekend met `adoptPreviewPane` (alleen de paginastructuur wordt gelezen, nooit de opslag `dsh.sidebar-right.v1.*`) en registreert de bestaande tabbladen in `opened`; zijn de panelen samengevoegd, dan splitst hij opnieuw.
- Verborgen bestanden en mappen tonen: de boom en het filter voor verborgen items zijn van de host; de oogknop staat in de zoekbalk (`[data-files-show-hidden]`) en de keuze wordt bewaard in de eigen `dsh.sidebar-files.workspace-search.v1` van de host (per werkruimte). De plug-in bewaart geen kopie: de menu-rij **geeft** alleen één klik **door** — de zoekbalk openen als die dicht is, de oogknop indrukken en de balk in dezelfde taak weer sluiten, zodat er geen zichtbare tussenstand verschijnt. Het vinkje wordt gelezen uit `aria-pressed` van de oogknop of, als die knop niet in de DOM staat, uit de opgeslagen werkruimtevoorkeur van de host; een host zonder die schakelaar laat de rij niets doen, zonder fout.
- Voorbeeldmodus: `localStorage` bewaart `modes[sessionId]` per sessie (de standaard `tabs` wordt nooit geschreven). In de modus `tabs` onthoudt de plug-in de voorbeeldtabbladen die hij heeft geopend (`opened`, maximaal 64) om alleen zijn eigen tabbladen te focussen; in de modus `replace` wijst hij `replaceTab` naar het huidige voorbeeldtabblad van dat paneel, om ter plekke te vervangen. De twee modusrijen verschijnen alleen als de boom is vastgemaakt en houden het menu open wanneer je ze kiest.
- Splitsen gebruikt `ctx.sidebarRight.split()` en verwijdert het zaadtabblad via een `openTabs`-diff; de host staat maximaal twee panelen toe, dus de plug-in valt terug op native plaatsing als er geen ruimte is.
- Er worden alleen openbare host-API's gebruikt (`slot`-injectie, `openResource` / `split` / `close` / `openTabs` / `mounted`); er wordt geen bestandsinhoud gelezen en `remote.workspaceFiles` is niet nodig.

## Documentatie

- [Documentatie-index](../README.md): ingang naar de vereisten, implementatie en release-documenten
- [Requirements-document](../需求文档.md) · [Implementatienotities](../实现记录.md): gedragscontract, acceptatiecriteria en testbewijs
- [Plug-in detailpagina](../DETAIL.nl.md) · [Changelog](../../CHANGELOG.md) · [LICENSE](../../LICENSE)

## Doe mee aan de discussie

QQ-groep: **391528810** — scan om mee te doen; vragen, suggesties of gewoon gezellig praten over DSH-plug-ins is allemaal welkom.

[![QR-code van de LaravelAdmin QQ-groep](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Steun het project

Als de Werkbank voor werkruimtebestanden je helpt, kun je de auteur een kopje koffie aanbieden. Donaties zijn vrijwillig en veranderen nooit de licentie, de functies of de updates.

| Alipay | WeChat Pay |
| --- | --- |
| [![QR-code voor Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![QR-code voor WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

| Over en ondersteuning | QR-code vergroot in de app |
| --- | --- |
| ![Dialoogvenster Over en ondersteuning](../images/support.en.png) | ![Vergrote QR-code](../images/zoom.en.png) |

Dezelfde ingang zit ook in de plug-in: het pictogram in de bestandstitelbalk → ‘Over en ondersteuning’ in het menu, met de versie, de QR-code van de QQ-groep en de donatiecodes; een QR-code wordt binnen DSH vergroot in plaats van een browser te openen.

## Licentie

MIT © 2026 zhangshiping
