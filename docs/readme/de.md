# Workbench für Arbeitsbereichsdateien · dsh-files-workbench

**Ein Plugin für die rechte Seitenleiste von DeepSeek Harness: ein dauerhaft angehefteter Dateibaum-Tab „Arbeitsbereichsdateien“. Beim Öffnen aktiviert er seine eigene Anheftung und teilt die Seitenleiste in zwei Bereiche; ein Klick auf eine Datei öffnet sie in der Dateivorschau von DeepSeek Harness selbst – Markdown-Darstellung, Code-Hervorhebung, Bilder / PDFs / Office – und ein Klick auf eine andere Datei ersetzt die Vorschau an Ort und Stelle, während der Baum stehen bleibt.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · **Deutsch** · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![Angehefteter Dateibaum links, rechts öffnet die native DSH-Vorschau eine Codedatei](../images/window.en.png)

## Was es löst

Die integrierte Dateien-Seite von DSH öffnet zwar eine Vorschau, doch sobald man eine andere Datei auswählt, gibt der Baum seinen Platz auf und der Vorschau-Tab wird ersetzt; ein Layout, in dem der Baum angeheftet bleibt und daneben eine Vorschau läuft, bietet der Host von Haus aus nicht.

Dieses Plugin macht genau eine Sache – und zwar vollständig:

- **Der Seiten-Tab „Arbeitsbereichsdateien“** rendert den nativen Arbeitsbereichsbaum (Lazy Loading, Symbole und sitzungsbezogener Stamm werden vollständig vom Host übernommen).
- **Beim Öffnen angeheftet**: Der Tab aktiviert beim Erscheinen selbst seine Anheftung und teilt die rechte Seitenleiste in zwei Bereiche – Baum links, Platz für die Vorschau rechts.
- **Native Vorschau**: Ein Klick auf eine Datei übergibt sie an die integrierte Dateivorschau von DSH (Markdown, Code-Hervorhebung, Bilder, PDF, Office …). Das Plugin zeichnet nie einen eigenen Viewer.
- **An Ort und Stelle ersetzt**: Ein Klick auf eine andere Datei tauscht den Inhalt des nativen Vorschau-Tabs aus, sodass sich keine Vorschau-Tabs stapeln und der Baum sich nie bewegt.

| Eintrag in der Anleitung | Info & Unterstützung |
| --- | --- |
| ![Die Karte „Angehefteter Dateibaum“ in der Anleitung der rechten Seitenleiste](../images/guide.en.png) | ![Dialog „Info & Unterstützung“: QQ-Gruppe, Spenden-QR-Codes, Version und Repositorys](../images/support.en.png) |

## Funktionen

- **Ein angehefteter Dateibaum**: Der Baum ist ein echter Seiten-Tab – weder Klicks auf Dateien noch auf Vorschauen oder andere Tabs ersetzen ihn.
- **Automatisches Anheften + automatisches Teilen**: Beim Öffnen des Tabs wird die Anheftung aktiviert und die Seitenleiste geteilt; der Anheftungsstatus wird pro Sitzung gespeichert und die Teilung beim Zurückkommen wiederhergestellt.
- **Native Vorschau**: Das Rendern von Dateien wird an die eigenen Vorschautypen von DeepSeek Harness delegiert, sodass Markdown, syntaxhervorgehobener Code, Bilder, PDFs und Office-Dateien alle funktionieren; das Plugin liest niemals selbst Arbeitsbereichsdateien und hat keinen Schreibzugriff.
- **Aktualisierung an Ort und Stelle**: ein Vorschau-Tab pro Bereich – beim Wechsel der Datei wird sein Inhalt ersetzt.
- **Info & Unterstützung**: Das ♥ in der Tab-Leiste des Baums öffnet einen Dialog mit QQ-Gruppe, Spenden-QR-Codes, Plugin-Version und den Repositorys auf GitHub / Gitee. QR-Codes werden in DSH selbst vergrößert, statt einen Browser-Tab zu öffnen.
- **19 Oberflächensprachen**, entsprechend der Spracheinstellung von DSH: Vereinfachtes Chinesisch, Traditionelles Chinesisch, Englisch, Japanisch, Koreanisch, Deutsch, Französisch, Spanisch, Portugiesisch, Russisch, Italienisch, Niederländisch, Polnisch, Türkisch, Indonesisch, Vietnamesisch, Thailändisch, Hindi und Arabisch (korrekte RTL-Richtung).
- **Kein Build-Schritt, keine zusätzlichen Abhängigkeiten**: reines JavaScript; der Host lädt `client.js` direkt.

## Installation

- **Plugin-Markt**: nach `dsh-files-workbench` suchen, installieren und aktivieren. Falls der Markt es noch nicht indexiert hat, die folgende lokale Installation verwenden.
- **Lokales Verzeichnis**: DSH **Plugins** → **Plugin hinzufügen** → dieses Repository-Verzeichnis auswählen; oder einen Agenten `plugin_manager` `install_bundle` mit dem absoluten Pfad dieses Verzeichnisses ausführen lassen.
- Nach der Installation **DSH neu starten** (macOS `Cmd+Q` und erneut öffnen) oder die Seite neu laden (`Cmd+R`), damit das neue Client-Bundle geladen wird.

Deinstallieren: das Plugin in der Liste **Plugins** entfernen oder `plugin_manager` `remove_bundle` ausführen.

## Verwendung

1. Die rechte Seitenleiste öffnen und oben in der Leiste auf **+** klicken.
2. Auf der Guide-Seite **Angehefteter Dateibaum** anklicken: Der Tab öffnet sich, die Anheftung leuchtet auf und die Seitenleiste teilt sich in zwei Bereiche.
3. Eine Datei im Baum anklicken → die native Vorschau von DeepSeek Harness öffnet sie rechts (Markdown-Darstellung, Code-Hervorhebung, …).
4. Eine andere Datei anklicken → die Vorschau wird an Ort und Stelle ersetzt; der Baum bleibt angeheftet.
5. Lösen: auf die Anheftung im Tab-Titel klicken; erneut klicken (oder den Plugin-Tab wieder öffnen), um sie wiederherzustellen.
6. Feedback oder Sponsoring: auf das ♥ in der Tab-Leiste des Baums klicken.

## Wie es gebaut ist (für Mitwirkende)

- Der Tab-Typ ist ein **Seitentyp**, der über die öffentliche API `ctx.sidebarRightTabs.register()` registriert wird (er beansprucht keine Ressourcenadresse); sein Einstieg ist die Guide-Karte hinter dem **+** der rechten Seitenleiste.
- Der Baum wird nicht neu gezeichnet: Die Seite ruft `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` auf und übernimmt nur den Callback „Datei angeklickt“.
- Auch die Vorschau wird nicht neu gezeichnet: Der Callback übergibt die Adresse `dsh-resource://file/...` an `ctx.sidebarRight.openResource()`, sodass der eigene Vorschautyp des Hosts sie rendert; der Vorschau-Tab wird über `replaceTab` ersetzt.
- Automatisches Anheften: Beim Mounten ruft der Tab `ctx.sidebarRight.split()` auf und merkt sich den Seed-Tab des neuen Bereichs aus einem `openTabs`-Schnappschuss, sodass der nächste Dateiklick automatisch in diesem Bereich landet.
- Teilungen, Tabs und Sitzungsbindung laufen ausschließlich über öffentliche Host-APIs (`openResource` / `split` / `close` / `openTabs` / `mounted`); das Plugin ersetzt nie die Host-Oberfläche, liest kein DOM anderer Plugins und liest keine Dateiinhalte selbst.
- Anheftungsstatus und die Erinnerung an den Vorschau-Bereich werden pro Sitzung in `localStorage` gespeichert; der Host persistiert keine Navigationsparameter von Tabs, daher ist die Vorschau nach einem Neustart leer, bis man erneut auf eine Datei klickt.

## Kompatibilität

- Erfordert DSH `>= 0.2.2-rc.5` (die aktuelle Basis).
- Funktioniert in der rechten Seitenleiste von DSH Web / Desktop; die linke Seitenleiste, der Gesprächsbereich und Dateiberechtigungen bleiben unberührt.

## Dokumentation

- [Dokumentationsindex](../README.md)
- [Anforderungsdokument](../需求文档.md) (Chinesisch): User Stories, FR-01…FR-09, AC-01…AC-22
- [Implementierungsnotizen](../实现记录.md) (Chinesisch): Anforderungszuordnung und Verifizierungsprotokoll (M1–M9)
- Plugin-Detailseiten (19 Sprachen): [简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · weitere Sprachen unter `docs/DETAIL.<locale>.md`

## Bekannte Einschränkungen

- Schreibgeschützt: Das Plugin bietet kein Bearbeiten, Speichern, Erstellen oder Löschen; welche Dateitypen in der Vorschau angezeigt werden können, entscheidet die native Vorschau von DSH.
- Das Teilen ist eine DSH-Funktion: **höchstens zwei Bereiche pro Sitzung**, mit den eigenen Schwellenwerten und Breiten des Hosts; das Plugin implementiert keine eigene verstellbare Baumbreite.
- Der Anheftungsstatus wird pro Sitzung gemerkt, aber die aktuell in der Vorschau angezeigte Datei wird über Neustarts hinweg nicht wiederhergestellt (der Host persistiert keine Navigationsparameter von Tabs).
- Beim Upgrade von 0.3.x (das einen eigenen Tab „Codevorschau“ mitbrachte) wird der alte Vorschau-Tab einmalig automatisch geschlossen.

## Mitreden

Fragen, Ideen oder einfach Lust, über DSH-Plugins zu reden? Tritt der LaravelAdmin-QQ-Gruppe bei: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="QR-Code der LaravelAdmin-QQ-Gruppe"></a>

## Projekt unterstützen

Wenn dir die Workbench für Arbeitsbereichsdateien hilft, kannst du dem Autor einen Kaffee spendieren. Spenden sind vollkommen freiwillig und **ändern niemals die Open-Source-Lizenz, die Funktionen oder die Updates**.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Alipay-QR-Code"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="WeChat-Pay-QR-Code"></a>
</p>

> Denselben Dialog gibt es auch im Plugin: das ♥ in der Tab-Leiste des Baums → „Info & Unterstützung“, inklusive Version und beider Repositorys. Ein Klick auf einen QR-Code vergrößert ihn direkt in DSH.

## Lizenz

[MIT](../LICENSE) © 2026 zhangshiping
