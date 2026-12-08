# Werkbank voor werkruimtebestanden · dsh-files-workbench

**Een plug-in voor de rechterzijbalk van DeepSeek Harness: één permanent vastgezet boomtabblad ‘Werkruimtebestanden’. Bij openen licht de pin vanzelf op en wordt de zijbalk in tweeën gesplitst; klik je op een bestand, dan opent het in de eigen bestandsvoorbeeldweergave van DeepSeek Harness — Markdown-weergave, syntaxiskleuring, afbeeldingen / pdf / Office — en klik je op een ander bestand, dan wordt het voorbeeld ter plekke vervangen terwijl de boom blijft staan.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · **Nederlands** · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![Vastgezette bestandsboom links, het native DSH-voorbeeld dat rechts een codebestand opent](../images/window.en.png)

## Welk probleem het oplost

De ingebouwde pagina Bestanden van DSH opent wel een voorbeeld, maar als je een ander bestand kiest, verlaat de boom zijn plek en wordt het voorbeeldtabblad vervangen; een indeling waarbij de boom vastgezet blijft met een voorbeeld ernaast, biedt de host niet standaard.

Deze plug-in doet één ding, maar dan ook volledig:

- **Het paginatabblad ‘Werkruimtebestanden’** toont de native boom van de werkruimte (lazy loading, pictogrammen en de hoofdmap per sessie, allemaal hergebruikt van de host).
- **Vastgezet bij openen**: het tabblad laat zijn eigen pin oplichten en splitst de rechterzijbalk direct in twee panelen — de boom links, ruimte voor het voorbeeld rechts.
- **Native voorbeeld**: klik je op een bestand, dan wordt het doorgegeven aan de ingebouwde bestandsvoorbeeldweergave van DSH (Markdown, syntaxiskleuring, afbeeldingen, pdf, Office …). De plug-in tekent nooit een eigen viewer.
- **Ter plekke vervangen**: klik je op een ander bestand, dan wordt de inhoud van het native voorbeeldtabblad vervangen, zodat voorbeeldtabbladen zich nooit opstapelen en de boom nooit verschuift.

| Ingang in de gids | Over & ondersteuning |
| --- | --- |
| ![De kaart ‘Vastgezette bestandsboom’ in de gids van de rechterzijbalk](../images/guide.en.png) | ![Dialoogvenster Over & ondersteuning: QQ-groep, donatie-QR-codes, versie en repositories](../images/support.en.png) |

## Functies

- **Een vastgezette bestandsboom**: de boom is een echt paginatabblad — klikken op bestanden, voorbeelden of andere tabbladen vervangt hem nooit.
- **Automatisch vastzetten + automatisch splitsen**: bij openen licht de pin op en splitst de zijbalk; de pin-status wordt per sessie onthouden en de splitsing wordt hersteld wanneer je terugkomt.
- **Native voorbeeld**: het weergeven van bestanden wordt gedelegeerd aan de voorbeeldtypen van DeepSeek Harness zelf, dus Markdown, code met syntaxiskleuring, afbeeldingen, pdf's en Office-bestanden werken allemaal; de plug-in leest nooit zelf bestanden uit de werkruimte en heeft geen schrijftoegang.
- **Bijwerken ter plekke**: één voorbeeldtabblad per paneel — bij het wisselen van bestand wordt de inhoud vervangen.
- **Over & ondersteuning**: het ♥ in de tabbladstrook van de boom opent een dialoogvenster met de QQ-groep, donatie-QR-codes, de plug-inversie en de repositories op GitHub / Gitee. QR-codes worden binnen DSH vergroot in plaats van in een browsertabblad te openen.
- **19 interfacetalen**, volgend op de taalinstelling van DSH: Vereenvoudigd Chinees, Traditioneel Chinees, Engels, Japans, Koreaans, Duits, Frans, Spaans, Portugees, Russisch, Italiaans, Nederlands, Pools, Turks, Indonesisch, Vietnamees, Thai, Hindi en Arabisch (correcte RTL-richting).
- **Geen buildstap, geen extra afhankelijkheden**: gewoon JavaScript; de host laadt `client.js` rechtstreeks.

## Installatie

- **Plug-inmarktplaats**: zoek naar `dsh-files-workbench`, installeer en schakel het in. Als de marktplaats het nog niet heeft geïndexeerd, gebruik dan de lokale installatie hieronder.
- **Lokale map**: DSH **Plugins** → **Add plugin** → kies de map van deze repository; of laat een agent `plugin_manager` `install_bundle` uitvoeren met het absolute pad van deze map.
- Na de installatie **herstart DSH** (op macOS `Cmd+Q` en heropen) of herlaad de pagina (`Cmd+R`) zodat de nieuwe clientbundle wordt geladen.

Verwijderen: verwijder de plug-in in de lijst **Plugins**, of gebruik `plugin_manager` `remove_bundle`.

## Gebruik

1. Open de rechterzijbalk en klik op de **+** bovenaan de tabbladstrook.
2. Klik in de gids op **Vastgezette bestandsboom**: het tabblad opent, de pin licht op en de zijbalk splitst in twee panelen.
3. Klik op een bestand in de boom → het native voorbeeld van DeepSeek Harness opent het rechts (Markdown-weergave, syntaxiskleuring, …).
4. Klik op een ander bestand → het voorbeeld wordt ter plekke vervangen; de boom blijft vastgezet.
5. Losmaken: klik op de pin in de titel van het tabblad; klik er nogmaals op (of heropen het plug-intabblad) om het te herstellen.
6. Feedback of sponsoring: klik op het ♥ in de tabbladstrook van de boom.

## Hoe het is gebouwd (voor bijdragers)

- Het tabbladtype is een **paginatype** dat is geregistreerd via de openbare API `ctx.sidebarRightTabs.register()` (het claimt geen resourceadres); de ingang is de gidskaart achter de **+** van de rechterzijbalk.
- De boom wordt niet opnieuw getekend: de pagina roept `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` aan en neemt alleen de callback ‘bestand geklikt’ over.
- Ook het voorbeeld wordt niet opnieuw getekend: de callback geeft het adres `dsh-resource://file/...` door aan `ctx.sidebarRight.openResource()`, zodat het native voorbeeldtype van de host het weergeeft; het voorbeeldtabblad wordt vervangen via `replaceTab`.
- Automatisch vastzetten: bij het mounten roept het tabblad `ctx.sidebarRight.split()` aan en legt het zaadtabblad van het nieuwe paneel vast uit een `openTabs`-momentopname, zodat de volgende bestandsklik daar vanzelf terechtkomt.
- Splitsingen, tabbladen en sessiebinding gaan allemaal via de openbare API's van de host (`openResource` / `split` / `close` / `openTabs` / `mounted`); de plug-in vervangt nooit de hostinterface, leest nooit de DOM van andere plug-ins en leest nooit zelf bestandsinhoud.
- De pin-status en het geheugen van het voorbeeldpaneel worden per sessie opgeslagen in `localStorage`; de host slaat navigatieparameters van tabbladen niet op, dus na een herstart is het voorbeeld leeg tot je weer op een bestand klikt.

## Compatibiliteit

- Vereist DSH `>= 0.2.2-rc.5` (de huidige basislijn).
- Werkt in de rechterzijbalk van DSH Web / desktop; het raakt de linkerzijbalk, het gespreksgebied of bestandsrechten niet aan.

## Documentatie

- [Documentatie-index](../README.md)
- [Requirements-document](../需求文档.md) (Chinees): user stories, FR-01…FR-09, AC-01…AC-22
- [Implementatienotities](../实现记录.md) (Chinees): koppeling van eisen en verificatieregister (M1–M9)
- Plug-in detailpagina's (19 talen): [简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · overige talen staan in `docs/DETAIL.<locale>.md`

## Bekende beperkingen

- Alleen-lezen: de plug-in biedt geen bewerken, opslaan, aanmaken of verwijderen; welke bestandstypen kunnen worden bekeken, bepaalt het native voorbeeld van DSH.
- Splitsen is een mogelijkheid van DSH: **maximaal twee panelen per sessie**, met de eigen drempels en breedtes van de host; de plug-in implementeert geen eigen aanpasbare breedte voor de boom.
- De pin-status wordt per sessie onthouden, maar het bestand dat op dat moment in het voorbeeld staat, wordt niet hersteld na een herstart (de host slaat navigatieparameters van tabbladen niet op).
- Bij een upgrade van 0.3.x (dat een eigen tabblad ‘Codepreview’ had) wordt het oude voorbeeldtabblad één keer automatisch gesloten.

## Doe mee aan de discussie

Vragen, ideeën of gewoon zin om over DSH-plug-ins te praten? Sluit je aan bij de LaravelAdmin QQ-groep: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="QR-code van de LaravelAdmin QQ-groep"></a>

## Steun het project

Als de Werkbank voor werkruimtebestanden je helpt, kun je de auteur een kop koffie aanbieden. Donaties zijn volledig vrijwillig en **veranderen nooit de opensource-licentie, de functies of de updates**.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="QR-code voor Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="QR-code voor WeChat Pay"></a>
</p>

> Hetzelfde dialoogvenster zit ook in de plug-in: het ♥ in de tabbladstrook van de boom → ‘Over & ondersteuning’, met de versie en beide repositories. Als je op een QR-code klikt, wordt die binnen DSH vergroot.

## Licentie

[MIT](../LICENSE) © 2026 zhangshiping
