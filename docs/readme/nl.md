# Werkbank voor werkruimtebestanden · dsh-files-workbench

**Een plug-in voor de rechterzijbalk van DeepSeek Harness: zet een boomtabblad ‘Werkruimtebestanden’ vast en houd de bestandsinhoud in een apart tabblad ‘Codepreview’ — klikken op een bestand vervangt de boom nooit, en het vastzetten splitst de zijbalk zodat beide naast elkaar blijven staan.**

<!--LANG_SWITCH-->
[简体中文](../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · **Nederlands** · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.3.1 · DSH `>= 0.2.2-rc.5` · MIT

![Boom van de werkruimte en codepreview naast elkaar](../images/window.en.png)

## Welk probleem het oplost

De ingebouwde Files-pagina van DSH opent wel een voorbeeldtabblad, maar als je in dat voorbeeld op een ander bestand in de boom klikt, wordt **het voorbeeldtabblad ter plekke vervangen**, en er is geen indeling waarbij de boom vastgezet blijft met een voorbeeld ernaast. Meerdere bestanden lezen betekent dat het tabblad steeds wordt omgewisseld, of dat voorbeeldtabbladen zich opstapelen.

Deze plug-in doet precies twee dingen:

- **Werkruimtebestanden**: een tabblad van het paginatype dat de native bestandsboom van de werkruimte toont (lazy loading, pictogrammen en hoofdmap per sessie allemaal hergebruikt van de host).
- **Codepreview**: een tabblad van het paginatype dat tekst alleen-lezen toont. Klikken op een bestand in de boom werkt alleen dit voorbeeldtabblad bij; het boomtabblad blijft waar het is.

Wil je ze naast elkaar? Klik op de **pin** links in de titel van het boomtabblad: de plug-in splitst de rechterzijbalk, plaatst een leeg voorbeeld aan de andere kant en elk bestand waarop je daarna klikt, opent daar.

| Gidsitems | Gesplitste indeling |
| --- | --- |
| ![De twee kaarten in de gids van de rechterzijbalk](../images/guide.en.png) | ![Boom en voorbeeld naast elkaar](../images/split.en.png) |

## Functies

- **Een vastgezette bestandsboom**: de boom is een echt tabblad van het paginatype — klikken op bestanden, voorbeelden of andere tabbladen vervangt het nooit.
- **Voorbeeld ter plekke**: klikken op een ander bestand wisselt de inhoud van hetzelfde voorbeeldtabblad in plaats van voorbeeldtabbladen op te stapelen.
- **Vastzetten = splitsen**: één klik splitst de zijbalk en opent een leeg voorbeeld in het nieuwe paneel; na losmaken blijft het voorbeeld daar om hergebruikt te worden.
- **Alleen-lezen van opzet**: geen schrijven, hernoemen of verwijderen. Lezen gaat via de `workspaceFiles`-mogelijkheid van de host, alleen-lezen en binnen de werkruimte.
- **19 interfacetalen**, volgens de taalinstelling van DSH: Vereenvoudigd Chinees, Traditioneel Chinees, Engels, Japans, Koreaans, Duits, Frans, Spaans, Portugees, Russisch, Italiaans, Nederlands, Pools, Turks, Indonesisch, Vietnamees, Thais, Hindi en Arabisch (correcte RTL-richting).
- **Geen buildstap, geen extra afhankelijkheden**: gewoon JavaScript; de host laadt `client.js` rechtstreeks.

## Installatie

- **Plug-inmarktplaats**: zoek `dsh-files-workbench`, installeer en schakel het in. Als de marktplaats het nog niet heeft geïndexeerd, gebruik dan de lokale installatie hieronder.
- **Lokale map**: DSH **Plugins** → **Add plugin** → kies deze repositorymap; of laat een agent `plugin_manager` `install_bundle` uitvoeren met het absolute pad van deze map.
- Na de installatie **start je DSH opnieuw** (macOS `Cmd+Q` en weer openen) of herlaad je de pagina (`Cmd+R`), zodat de nieuwe clientbundel wordt geladen.

Verwijderen: verwijder de plug-in uit de lijst **Plugins**, of gebruik `plugin_manager` `remove_bundle`.

## Gebruik

1. Open de rechterzijbalk en klik boven aan op **+** (of gebruik de gidspagina van een leeg paneel).
2. De gids toont twee kaarten, **Werkruimtebestanden** en **Codepreview**. Klik op **Werkruimtebestanden** om de boom te openen.
3. Klik op een bestand in de boom: het tabblad **Codepreview** opent met de inhoud. Klik op een ander bestand en hetzelfde tabblad wordt ter plekke bijgewerkt; het boomtabblad staat er nog.
4. Om naast elkaar te bekijken, klik je op de pin links in de titel van het boomtabblad. De zijbalk wordt in twee panelen gesplitst met de boom en een leeg voorbeeld; bestanden waarop je daarna klikt, verschijnen in het voorbeeldpaneel.
5. Maak het vastzetten ongedaan door weer op de pin te klikken. Het voorbeeld blijft in dat paneel en wordt steeds opnieuw gebruikt.

## Hoe het werkt (voor bijdragers)

- Beide tabbladtypen worden geregistreerd als **page**-typen via de openbare API `ctx.sidebarRightTabs.register()` (ze claimen geen resourceadres); hun ingangen zijn de gidskaarten achter de "+" van de zijbalk.
- De boom wordt niet opnieuw geïmplementeerd: de pagina rendert `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`, hergebruikt de native boomfactory en neemt alleen de callback "bestand geklikt" over.
- Het voorbeeld leest tekst via `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` (een hostmogelijkheid die een `ok/error`-envelop teruggeeft) en rendert die regel voor regel als platte tekst; niet-UTF-8-bestanden, te grote bestanden en bestanden buiten de werkruimte krijgen gelokaliseerde foutmeldingen.
- Splitsen, tabbladen en sessiekoppeling gebruiken allemaal openbare host-API's (`openTab` / `split` / `close` / `openTabs` / `mounted`). De plug-in vervangt de hostinterface niet en raakt de DOM van andere plug-ins niet aan.
- De vastzetvlag wordt per sessie opgeslagen in `localStorage`. De host bewaart de navigatieparameters van tabbladen niet, dus na een herstart is het voorbeeld leeg tot je weer op een bestand klikt.

## Compatibiliteit

- Vereist DSH `>= 0.2.2-rc.5` (huidige basislijn).
- Werkt in de rechterzijbalk van DSH Web/desktop; het wijzigt de linkerzijbalk, het gespreksgebied of schrijfrechten op bestanden niet.

## Documentatie

- [Documentatie-index](../README.md) (Chinees)
- [Vereisten v0.5](../需求文档.md): user stories, FR-01…FR-07, AC-01…AC-18, risico's, skeletcode.
- [Implementatieverslag](../实现记录.md): koppeling van vereisten aan implementatie en statische, end-to-end en echte-UI-verificatie (M1–M8).
- Plug-in detailpagina's (19 talen): [English](../DETAIL.en.md) · [简体中文](../DETAIL.zh.md) · overige onder `docs/DETAIL.<locale>.md`
- Alle vertaalde README's staan in deze map (`docs/readme/`).

## Bekende beperkingen

- Alleen-lezen platte tekst: geen bewerken/opslaan/maken/verwijderen, geen syntaxiskleuring, geen voorbeeld van afbeeldingen of binaire bestanden.
- Splitsen is een native DSH-mogelijkheid: **maximaal twee panelen per sessie**; splitdrempels en paneelbreedtes volgen de host, de plug-in voegt zelf geen functionaliteit toe om de breedte te slepen.
- De vastzetvlag wordt per sessie onthouden, maar het huidige voorbeeldbestand wordt na herstarts niet hersteld (de host bewaart de navigatieparameters van tabbladen niet).
- De host biedt geen API om "andere tabbladen in dit paneel te sluiten", dus vastzetten wist alleen de voorbeeldtabbladen van deze plug-in en laat native tabbladen met rust.

## Doe mee aan de discussie

Vragen, ideeën of gewoon zin om over DSH-plug-ins te praten? Sluit je aan bij de LaravelAdmin QQ-groep: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="QR-code van de LaravelAdmin QQ-groep"></a>

## Steun het project

Als de Werkbank voor werkruimtebestanden je helpt, kun je de auteur een kopje koffie aanbieden. Donaties zijn vrijwillig, **veranderen nooit de licentie, functies of updates** en geven geen privileges.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Alipay-QR-code"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="WeChat Pay-QR-code"></a>
</p>

> Dezelfde ingang zit ook in de plug-in: de knop ♥ in de titelbalk van het boomtabblad opent ‘Over en ondersteuning’.

## Licentie

[MIT](../LICENSE) © 2026 zhangshiping
