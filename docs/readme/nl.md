# Werkbank voor werkruimtebestanden · dsh-files-workbench

**De plug-in tekent de pagina ‘Bestanden’ van DeepSeek Harness niet opnieuw: hij voegt één pictogram toe aan de eigen titelbalk van die pagina — het menu bevat boom vastzetten / losmaken, doneren en ondersteuning, en de voorbeeldmodus. De boom openen zet hem vast en splitst de rechterzijbalk automatisch; een klik op een bestand geeft het door aan de native voorbeeldweergave van DSH — standaard opent elk bestand in een nieuw tabblad, zoals in een editor, en één klik schakelt terug naar vervangen ter plekke. Zo verschuift de boom nooit en blijven Markdown, syntaxiskleuring, afbeeldingen, pdf en Office allemaal native.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · **Nederlands** · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.8.2 · DSH `>= 0.2.2-rc.5` · MIT

## Welk probleem het oplost

Op de native pagina ‘Bestanden’ van DSH wijkt de boom voor het voorbeeld en de volgende klik vervangt dat voorbeeld. ‘Boom aan één kant vastgezet, native voorbeeld dat aan de andere kant volgt’ vasthouden vereist handmatig vastzetten en wordt door de volgende klik ongedaan gemaakt.

Deze plug-in vult die leemte zonder iets te vervangen:

- **Native pagina, verbeterd**: pad, vernieuwen, zoeken en het VS Code-menu blijven precies waar ze zijn; de enige toevoeging is één **pictogram van de werkruimteboom** rechts in die titelbalk. Het opent een klein menu met drie opties: boom vastzetten / losmaken (het vinkje toont de huidige status), **doneren en ondersteuning**, en één rij voor de voorbeeldmodus die schakelt tussen nieuw tabblad per bestand en inline-voorbeeld (die rij is alleen relevant als de boom is vastgezet).
- **Vastgezet bij openen**: zodra het tabblad van de boom verschijnt, licht de pin op en splitst de rechterzijbalk in twee panelen — boom links, voorbeeld rechts. De pin-status wordt per sessie onthouden.
- **Native voorbeeld**: de inhoud van bestanden wordt weergegeven door de eigen voorbeeldtypen van DSH (Markdown, syntaxiskleuring, afbeeldingen, pdf, Office …). De plug-in leest nooit een bestand, converteert niets en vraagt geen schrijfrechten.
- **Standaard een nieuw tabblad, zoals in een editor**: elke klik op een bestand opent een nieuw tabblad in het voorbeeldpaneel en houdt de eerdere tabbladen; klikken op een al geopend bestand focust alleen het bijbehorende tabblad. De standaardpagina die de host bij het splitsen plaatst, wordt alleen door het eerste voorbeeld overgenomen.
- **Vervangen ter plekke op verzoek**: klik in het menu van het pictogram op de rij voor de voorbeeldmodus en schakel naar **Inline-voorbeeld** om het oude gedrag terug te krijgen — één voorbeeldtabblad per paneel, en klikken op een ander bestand wisselt de inhoud. In deze modus opent **⌘/Ctrl-klik** nog steeds een nieuw tabblad. De modus wordt per sessie onthouden en blijft bewaard na een herstart.
- **Met één klik tonen**: in vastgezette toestand krijgt de titelbalk van het voorbeeld een vizierknop. Eén klik klapt de vastgezette boom uit tot dat bestand, scrolt het in beeld en markeert de hele rij. Ingeklapte mappen openen niveau voor niveau, de markering volgt wanneer een ander bestand in het voorbeeld wordt geopend, en losmaken verbergt de knop.
- **Doneren en ondersteuning**: het tweede item in het menu van het pictogram opent een ingebouwd dialoogvenster dat aangeeft bij welke plug-in het hoort, met de QQ-groep **391528810**, de donatie-QR-codes van de auteur, de plug-inversie en de repositories op GitHub / Gitee; **Plug-in details ›** onderaan opent de pagina van deze plug-in in het paneel **Plugins** van DSH om hem in te schakelen, uit te schakelen of te configureren, en een klik op een QR-code vergroot hem binnen DSH in plaats van een browser te openen.
- **19 interfacetalen**, geen buildstap, geen extra afhankelijkheden — gewoon JavaScript.

## Schermafbeeldingen

![Rode kaders: de titelbalk van de native pagina ‘Bestanden’ krijgt één pictogram van de werkruimteboom, met een menu voor vastzetten, doneren en ondersteuning, en de voorbeeldmodus; het rechterpaneel is het native voorbeeld van DSH](../images/window.en.png)

> Legenda: ① het enkele pictogram van de werkruimteboom dat aan de titelbalk van de native pagina is toegevoegd, met het bijbehorende menu (vastzetten / doneren en ondersteuning / voorbeeldmodus); ② de native pagina ‘Bestanden’, vastgezet bij openen; ③ het native voorbeeld van DeepSeek Harness — standaard één tabblad per bestand, omschakelbaar naar vervangen ter plekke.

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
3. Klik op een bestand in de boom → het native voorbeeld opent in het andere paneel (standaard in een nieuw voorbeeldtabblad).
4. Klik op een ander bestand → er opent een extra tabblad en eerdere tabbladen blijven staan; klikken op een al geopend bestand focust het alleen. Om terug te gaan naar ‘één tabblad met vervangen ter plekke’, open je het menu van het **pictogram van de werkruimteboom** en klik je op de rij voor de voorbeeldmodus om naar **Inline-voorbeeld** te schakelen (in die modus opent ⌘/Ctrl-klik nog steeds een nieuw tabblad).
5. In vastgezette toestand toont de titelbalk van het voorbeeld een vizierknop: klik erop om de boom uit te klappen tot het bestand dat u nu bekijkt, het in beeld te scrollen en de hele rij te markeren (ingeklapte mappen openen niveau voor niveau).
6. Wilt u het gedrag van de host terug? Vink **Boom vastzetten** in het menu uit; vink het opnieuw aan om weer vast te zetten.
7. Feedback, donatie of QR-codes: **Doneren en ondersteuning**, het tweede item in het menu.

## Relatie tot de native pagina ‘Bestanden’

- **Verbetering, geen vervanging**: geen eigen paginatype, geen zelfgetekend voorbeeld, geen eigen logica om bestanden te lezen.
- De enige visuele toevoeging is het enkele pictogram en het bijbehorende menu in de titelbalk van de native pagina; vastzetten regelt alleen de indeling en losmaken geeft de bediening volledig terug aan de host.
- De plug-in neemt geen andere tabbladen over, leest niet de DOM van andere plug-ins en verandert de machtigingen of werkruimtegrenzen van de host niet.

## Hoe het werkt (voor bijdragers)

- Er wordt één invoerknop via `ctx.slots.inject('sidebar.right.tab.files.actions', …)` in de native bestandstitelbalk geïnjecteerd — die slot wordt door het native bestandspakket binnen `FilesBody` gedeclareerd en draagt het `absolutePath` per sessie. De knop opent een menu dat de plug-in zelf tekent (`role="menu"` + `menuitemcheckbox`).
- De pin-status leeft alleen in `localStorage` (per sessie); de standaard is niet vastgezet en de menu-rijen tonen hun status via `aria-checked`.
- In vastgezette toestand onderschept de plug-in klikken op bestandsrijen op de native pagina ‘Bestanden’ in de capture-fase (maprijen, de niet-vastgezette toestand en overige klikken blijven ongemoeid), lost hij het adres `dsh-resource://file/session/<sid>/<path>` op en roept hij `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` rechtstreeks in het voorbeeldpaneel aan, zodat het paneel van de boom nooit flikkert. Wordt een klik niet onderschept (bijvoorbeeld wanneer de host een bestand programmatisch opent), dan valt de plug-in terug op de observatieroute: hij vindt het tabblad van de host in de momentopname `ctx.sidebarRight.openTabs`, opent het opnieuw met `openResource(..., { replaceTab })` in het vastgezette paneel en sluit de kopie van de host in een `setTimeout` — de lay-out binnen dezelfde melding wijzigen laat het oppervlak crashen.
- Voorbeeldmodus: `localStorage` bewaart `modes[sessionId]` per sessie (de standaard `tabs` wordt nooit geschreven). In de modus `tabs` onthoudt de plug-in de voorbeeldtabbladen die hij heeft geopend (`opened`, maximaal 64) om alleen zijn eigen tabbladen te focussen; in de modus `replace` wijst hij `replaceTab` naar het huidige voorbeeldtabblad van dat paneel, om ter plekke te vervangen.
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

Dezelfde ingang zit ook in de plug-in: het pictogram in de bestandstitelbalk → ‘Doneren en ondersteuning’ in het menu, met de versie, de QR-code van de QQ-groep en de donatiecodes; een QR-code wordt binnen DSH vergroot in plaats van een browser te openen.

## Licentie

MIT © 2026 zhangshiping
