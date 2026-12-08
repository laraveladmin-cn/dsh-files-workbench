# Werkbank voor werkruimtebestanden · dsh-files-workbench

**De plug-in tekent de pagina ‘Bestanden’ van DeepSeek Harness niet opnieuw: hij voegt twee pictogrammen toe aan de eigen titelbalk van die pagina — 📌 vastzetten en ♥ ondersteuning. De boom openen zet hem vast en splitst de rechterzijbalk automatisch; een klik op een bestand geeft het door aan de native voorbeeldweergave van DSH en de volgende klik vervangt de inhoud ter plekke, zodat de boom nooit verschuift en Markdown, syntaxiskleuring, afbeeldingen, pdf en Office allemaal native blijven.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · **Nederlands** · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.7.0 · DSH `>= 0.2.2-rc.5` · MIT

## Welk probleem het oplost

Op de native pagina ‘Bestanden’ van DSH wijkt de boom voor het voorbeeld en de volgende klik vervangt dat voorbeeld. ‘Boom aan één kant vastgezet, native voorbeeld dat aan de andere kant volgt’ vasthouden vereist handmatig vastzetten en wordt door de volgende klik ongedaan gemaakt.

Deze plug-in vult die leemte zonder iets te vervangen:

- **Native pagina, verbeterd**: pad, vernieuwen, zoeken en het VS Code-menu blijven precies waar ze zijn; de enige toevoeging is **📌 vastzetten** (toont de huidige status) en **♥ ondersteuning** aan de rechterkant van die titelbalk.
- **Vastgezet bij openen**: zodra het tabblad van de boom verschijnt, licht de pin op en splitst de rechterzijbalk in twee panelen — boom links, voorbeeld rechts. De pin-status wordt per sessie onthouden.
- **Native voorbeeld**: de inhoud van bestanden wordt weergegeven door de eigen voorbeeldtypen van DSH (Markdown, syntaxiskleuring, afbeeldingen, pdf, Office …). De plug-in leest nooit een bestand, converteert niets en vraagt geen schrijfrechten.
- **Ter plekke vervangen**: elk paneel houdt precies één voorbeeldtabblad; klikken op een ander bestand vervangt de inhoud, zodat tabbladen zich niet opstapelen en de boom blijft staan.
- **Met één klik tonen**: in vastgezette toestand krijgt de titelbalk van het voorbeeld een vizierknop. Eén klik klapt de vastgezette boom uit tot dat bestand, scrolt het in beeld en markeert de hele rij. Ingeklapte mappen openen niveau voor niveau, de markering volgt wanneer een ander bestand in het voorbeeld wordt geopend, en losmaken verbergt de knop.
- **Over en ondersteuning**: ♥ opent een ingebouwd dialoogvenster dat aangeeft bij welke plug-in het hoort, met de QQ-groep **391528810**, de donatie-QR-codes van de auteur, de plug-inversie en de repositories op GitHub / Gitee; **Plug-in details ›** onderaan opent de pagina van deze plug-in in het paneel **Plugins** van DSH om hem in te schakelen, uit te schakelen of te configureren, en een klik op een QR-code vergroot hem binnen DSH in plaats van een browser te openen.
- **19 interfacetalen**, geen buildstap, geen extra afhankelijkheden — gewoon JavaScript.

## Schermafbeeldingen

![Rode kaders: de titelbalk van de native pagina ‘Bestanden’ krijgt de pin- en ondersteuningspictogrammen; het rechterpaneel is het native voorbeeld van DSH](../images/window.en.png)

> Legenda: ① de twee pictogrammen die aan de titelbalk van de native pagina zijn toegevoegd (📌 vastzetten / ♥ over en ondersteuning); ② de native pagina ‘Bestanden’, vastgezet bij openen; ③ het native voorbeeld van DeepSeek Harness — een klik op een bestand vervangt de inhoud ter plekke in dit paneel.

| Over en ondersteuning | QR-code vergroot in de app |
| --- | --- |
| ![Dialoogvenster Over en ondersteuning](../images/support.en.png) | ![Vergrote QR-code](../images/zoom.en.png) |

**Zo open je het**

| ① Open de rechterzijbalk | ② Kies ‘Werkruimtebestanden’ |
| --- | --- |
| ![Klik op het pictogram ‘Rechterzijbalk openen’ rechtsboven in de sessie](../images/open.en.png) | ![Kies de kaart ‘Werkruimtebestanden’ op de startpagina; de boom zet zichzelf vast en splitst de rechterzijbalk](../images/guide.en.png) |

## Installatie

- **Plug-inmarktplaats**: zoek naar `dsh-files-workbench`, installeer en schakel het in (gebruik de lokale installatie hieronder als de marktplaats het nog niet vermeldt).
- **Lokale map**: DSH **Plugins** → **Add plugin** → kies de map van deze repository; of laat de agent `plugin_manager` `install_bundle` uitvoeren met het absolute pad van deze map.
- **Herstart DSH** (macOS `Cmd+Q`, daarna opnieuw openen) of herlaad de pagina (`Cmd+R`) zodat de nieuwe clientbundle wordt geladen.

Verwijderen: verwijder de plug-in uit de lijst **Plugins**, of gebruik `plugin_manager` `remove_bundle`.

## Gebruik

1. Open de rechterzijbalk, klik bovenaan op **+** en vervolgens op de kaart **Vastgezette bestandsboom** in de gids.
2. De boom opent, de pin licht automatisch op en de rechterzijbalk splitst in twee panelen (als er al twee panelen zijn of er is geen ruimte, gelden de plaatsingsregels van de host en blijft de pin aan).
3. Klik op een bestand in de boom → het native voorbeeld opent in het andere paneel.
4. Klik op een ander bestand → de inhoud van het voorbeeld wordt ter plekke vervangen; de boom blijft vastgezet.
5. In vastgezette toestand toont de titelbalk van het voorbeeld een vizierknop: klik erop om de boom uit te klappen tot het bestand dat u nu bekijkt, het in beeld te scrollen en de hele rij te markeren (ingeklapte mappen openen niveau voor niveau).
6. Wilt u het gedrag van de host terug? Klik op de pin om los te maken; klik nogmaals om weer vast te zetten.
7. Feedback, donatie of QR-codes: klik op ♥ in de titelbalk.

## Relatie tot de native pagina ‘Bestanden’

- **Verbetering, geen vervanging**: geen eigen paginatype, geen zelfgetekend voorbeeld, geen eigen logica om bestanden te lezen.
- De enige visuele toevoeging zijn de twee pictogrammen in de titelbalk van de native pagina; vastzetten regelt alleen de indeling en losmaken geeft de bediening volledig terug aan de host.
- De plug-in neemt geen andere tabbladen over, leest niet de DOM van andere plug-ins en verandert de machtigingen of werkruimtegrenzen van de host niet.

## Hoe het werkt (voor bijdragers)

- De twee knoppen worden via `ctx.slots.inject('sidebar.right.tab.files.actions', …)` in de native bestandstitelbalk geïnjecteerd — die slot wordt door het native bestandspakket binnen `FilesBody` gedeclareerd en draagt het `absolutePath` per sessie.
- De pin-status leeft alleen in `localStorage` (per sessie); de standaard is niet vastgezet en het pictogram toont zijn status via `aria-pressed`.
- De plug-in onderschept de native klik niet: zodra de host het bestandstabblad heeft geopend, vindt hij het via de momentopname `ctx.sidebarRight.openTabs` en roept `ctx.sidebarRight.openResource(address, { paneId, replaceTab, revealIfOpened: false })` aan om het in het vastgezette paneel te plaatsen, en sluit daarna de kopie van de host in een `setTimeout` — de lay-out binnen dezelfde melding wijzigen laat het oppervlak crashen.
- Splitsen gebruikt `ctx.sidebarRight.split()` en verwijdert het zaadtabblad via een `openTabs`-diff; de host staat maximaal twee panelen toe, dus de plug-in valt terug op native plaatsing als er geen ruimte is.
- Er worden alleen openbare host-API's gebruikt (`slot`-injectie, `openResource` / `split` / `close` / `openTabs` / `mounted`); er wordt geen bestandsinhoud gelezen en `remote.workspaceFiles` is niet nodig.

## Documentatie

- [Documentatie-index](../README.md): ingang naar de vereisten, implementatie en release-documenten
- [Requirements-document](../需求文档.md) · [Implementatienotities](../实现记录.md): gedragscontract, acceptatiecriteria en testbewijs
- [Plug-in detailpagina](../DETAIL.nl.md) · [Changelog](../../CHANGELOG.md) · [LICENSE](../../LICENSE)
- De detailpagina's bestaan in 19 talen, bijvoorbeeld [简体中文](../DETAIL.zh.md) en [English](../DETAIL.en.md).

## Doe mee aan de discussie

QQ-groep: **391528810** — scan om mee te doen; vragen, suggesties of gewoon gezellig praten over DSH-plug-ins is allemaal welkom.

[![QR-code van de LaravelAdmin QQ-groep](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Steun het project

Als de Werkbank voor werkruimtebestanden je helpt, kun je de auteur een kopje koffie aanbieden. Donaties zijn vrijwillig en veranderen nooit de licentie, de functies of de updates.

| Alipay | WeChat Pay |
| --- | --- |
| [![QR-code voor Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![QR-code voor WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

Dezelfde ingang zit ook in de plug-in: ♥ in de bestandstitelbalk → ‘Over en ondersteuning’, met de versie, de QR-code van de QQ-groep en de donatiecodes; een QR-code wordt binnen DSH vergroot in plaats van een browser te openen.

## Licentie

MIT © 2026 zhangshiping
