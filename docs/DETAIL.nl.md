<!--LANG_SWITCH--> [简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · **Nederlands** · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Twee tabbladen: de bestandsboom van de werkruimte en de codepreview](images/split.en.png)

**Werkbank voor werkruimtebestanden** zet een boomtabblad ‘Werkruimtebestanden’ vast in de rechterzijbalk van DSH en houdt de bestandsinhoud in een apart tabblad ‘Codepreview’. Als je op een bestand in de boom klikt, wordt alleen het voorbeeld bijgewerkt — het tabblad van de boom wordt nooit vervangen. Als je op de pin in de titel van het boomtabblad klikt, wordt de zijbalk gesplitst, zodat de boom en het voorbeeld naast elkaar blijven staan. Alleen-lezen, geen extra afhankelijkheden, met 19 interfacetalen.

## Functies

- **Vastgezette bestandsboom**: de native mapstructuur van de werkruimte als tabblad; klikken op bestanden vervangt het nooit.
- **Voorbeeld ter plekke**: klik het ene bestand na het andere — hetzelfde voorbeeldtabblad wordt ter plekke bijgewerkt in plaats van op te stapelen.
- **Vastzetten = splitsen**: één klik splitst de zijbalk en zet een leeg voorbeeld in het tweede paneel; na losmaken blijft het voorbeeld daar om hergebruikt te worden.
- **Alleen-lezen van opzet**: geen schrijven, hernoemen of verwijderen; lezen gaat via de `workspaceFiles`-mogelijkheid van de host en blijft binnen de werkruimte.
- **Volgt de interfacetaal**: teksten voor 19 interfacetalen, inclusief rechts-naar-links-indeling voor het Arabisch.

## Gebruik

1. Open de rechterzijbalk en klik boven aan op **+**; de gids toont de kaarten **Werkruimtebestanden** en **Codepreview**.
2. Klik op **Werkruimtebestanden** om de boom te openen en klik vervolgens op een bestand om het in het voorbeeldtabblad te bekijken.
3. Om naast elkaar te bekijken, klik je op de pin links in de titel van het boomtabblad; de zijbalk wordt gesplitst en volgende bestandsklikken openen in het voorbeeldpaneel.

## Veiligheid en privacy

- Alleen-lezen: de plug-in biedt geen schrijfmogelijkheid en wijzigt de bestandsrechten van de host niet.
- Lezen gebruikt de aan de sessie gebonden hostmogelijkheid en leest nooit inhoud buiten de werkruimte.
- Er wordt niets verzameld of geüpload; de vastzetvlag staat alleen in de lokale `localStorage`.

## Compatibiliteit

- Vereist DSH `>= 0.2.2-rc.5`.
- Gebruikt alleen de openbare API's van de rechterzijbalk van de host; vervangt de hostinterface niet en stoort andere plug-ins niet.

## Doe mee aan de discussie

QQ-groep: **391528810** — scan om mee te doen.

[![QR-code van de LaravelAdmin QQ-groep](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Als de werkbank je helpt, bevat de sectie ‘Steun het project’ in de README de donatie-QR-codes van de auteur; de knop ♥ in de titelbalk van het boomtabblad opent dezelfde informatie in DSH.
