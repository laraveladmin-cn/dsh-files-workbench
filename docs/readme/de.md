# Workbench für Arbeitsbereichsdateien · dsh-files-workbench

**Ein Plugin für die rechte Seitenleiste von DeepSeek Harness: Hefte einen Tab mit dem Dateibaum „Arbeitsbereichsdateien“ an und halte Dateiinhalte in einem separaten Tab „Codevorschau“ — ein Klick auf eine Datei ersetzt nie den Baum, und das Anheften teilt die Seitenleiste, sodass beide nebeneinander bleiben.**

<!--LANG_SWITCH--> [简体中文](../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · **Deutsch** · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.2.0 · DSH `>= 0.2.2-rc.5` · MIT

![Arbeitsbereichsbaum und Codevorschau nebeneinander](../images/window.en.png)

## Was es löst

Die eingebaute Seite „Dateien“ von DSH öffnet zwar einen Vorschau-Tab, aber wenn du in dieser Vorschau auf eine andere Datei im Baum klickst, wird **der Vorschau-Tab an Ort und Stelle ersetzt**, und es gibt kein Layout, in dem der Baum angeheftet bleibt und eine Vorschau daneben läuft. Wenn du mehrere Dateien durchliest, wird der Tab dadurch ständig ausgetauscht, oder es stapeln sich Vorschau-Tabs.

Dieses Plugin tut genau zwei Dinge:

- **Arbeitsbereichsdateien**: ein Seiten-Tab, der den nativen Arbeitsbereichsbaum rendert (Lazy Loading, Symbole und Wurzel pro Sitzung werden alle vom Host wiederverwendet).
- **Codevorschau**: ein Seiten-Tab, der Text schreibgeschützt anzeigt. Ein Klick auf eine Datei im Baum aktualisiert nur diesen Vorschau-Tab; der Tab des Baums bleibt, wo er ist.

Willst du sie nebeneinander? Klicke auf das **Pin-Symbol** links im Titel des Baum-Tabs: Das Plugin teilt die rechte Seitenleiste, legt auf der anderen Seite eine leere Vorschau ab, und jede Datei, die du danach anklickst, öffnet sich dort.

| Anleitungseinträge | Geteiltes Layout |
| --- | --- |
| ![Die beiden Karten in der Anleitung der rechten Seitenleiste](../images/guide.en.png) | ![Baum und Vorschau nebeneinander](../images/split.en.png) |

## Funktionen

- **Ein angehefteter Dateibaum**: Der Baum ist ein echter Seiten-Tab — Klicks auf Dateien, Vorschauen oder andere Tabs ersetzen ihn nie.
- **Vorschau an Ort und Stelle**: Ein Klick auf eine andere Datei tauscht den Inhalt desselben Vorschau-Tabs aus, statt Vorschau-Tabs zu stapeln.
- **Pin = teilen**: Ein Klick teilt die Seitenleiste und öffnet eine leere Vorschau im neuen Bereich; nach dem Lösen des Pins bleibt die Vorschau dort zur Wiederverwendung.
- **Konstruktionsbedingt schreibgeschützt**: keine Schreib-, Umbenennungs- oder Löschvorgänge. Lesezugriffe laufen über die `workspaceFiles`-Fähigkeit des Hosts, schreibgeschützt und auf den Arbeitsbereich begrenzt.
- **19 Oberflächensprachen**, entsprechend der DSH-Spracheinstellung: Vereinfachtes Chinesisch, Traditionelles Chinesisch, Englisch, Japanisch, Koreanisch, Deutsch, Französisch, Spanisch, Portugiesisch, Russisch, Italienisch, Niederländisch, Polnisch, Türkisch, Indonesisch, Vietnamesisch, Thailändisch, Hindi und Arabisch (korrekte RTL-Richtung).
- **Kein Build-Schritt, keine zusätzlichen Abhängigkeiten**: reines JavaScript; der Host lädt `client.js` direkt.

## Installation

- **Plugin-Market**: Suche nach `dsh-files-workbench`, installiere und aktiviere es. Wenn der Market es noch nicht indexiert hat, nutze die lokale Installation unten.
- **Lokales Verzeichnis**: DSH **Plugins** → **Plugin hinzufügen** → wähle dieses Repository-Verzeichnis; oder lasse einen Agenten `plugin_manager` `install_bundle` mit dem absoluten Pfad dieses Verzeichnisses ausführen.
- Nach der Installation **DSH neu starten** (macOS `Cmd+Q` und wieder öffnen) oder die Seite neu laden (`Cmd+R`), damit das neue Client-Bundle geladen wird.

Deinstallation: Entferne das Plugin aus der Liste **Plugins** oder nutze `plugin_manager` `remove_bundle`.

## Verwendung

1. Öffne die rechte Seitenleiste und klicke oben auf **+** (oder nutze die Anleitungsseite eines leeren Bereichs).
2. Die Anleitung zeigt zwei Karten, **Arbeitsbereichsdateien** und **Codevorschau**. Klicke auf **Arbeitsbereichsdateien**, um den Baum zu öffnen.
3. Klicke im Baum auf eine Datei: Der Tab **Codevorschau** öffnet sich mit ihrem Inhalt. Klicke auf eine andere Datei, und derselbe Tab wird an Ort und Stelle aktualisiert; der Tab des Baums ist weiterhin da.
4. Um beide nebeneinander anzuzeigen, klicke auf das Pin-Symbol links im Titel des Baum-Tabs. Die Seitenleiste teilt sich in zwei Bereiche mit dem Baum und einer leeren Vorschau; Dateien, die du danach anklickst, erscheinen im Vorschaubereich.
5. Löse den Pin, indem du erneut auf das Pin-Symbol klickst. Die Vorschau bleibt in diesem Bereich und wird weiter wiederverwendet.

## Funktionsweise (für Mitwirkende)

- Beide Tab-Typen sind als **page**-Typen über die öffentliche API `ctx.sidebarRightTabs.register()` registriert (sie beanspruchen keine Ressourcenadresse); ihre Einstiegspunkte sind die Anleitungskarten hinter dem „+“ der Seitenleiste.
- Der Baum wird nicht neu implementiert: Die Seite rendert `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`, verwendet die native Baum-Factory wieder und übernimmt nur den Callback für „Datei angeklickt“.
- Die Vorschau liest Text über `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` (eine Host-Fähigkeit, die eine `ok/error`-Hülle zurückgibt) und rendert ihn zeilenweise als reinen Text; Dateien, die nicht UTF-8 sind, zu groß sind oder außerhalb des Arbeitsbereichs liegen, erhalten lokalisierte Fehlermeldungen.
- Teilen, Tabs und Sitzungsbindung nutzen durchweg öffentliche Host-APIs (`openTab` / `split` / `close` / `openTabs` / `mounted`). Das Plugin ersetzt keine Host-Oberfläche und berührt nicht das DOM anderer Plugins.
- Der Anheft-Status wird pro Sitzung in `localStorage` gespeichert. Der Host persistiert die Navigationsparameter der Tabs nicht; nach einem Neustart ist die Vorschau daher leer, bis du erneut auf eine Datei klickst.

## Kompatibilität

- Erfordert DSH `>= 0.2.2-rc.5` (aktuelle Basislinie).
- Funktioniert in der rechten Seitenleiste von DSH Web/Desktop; es ändert weder die linke Seitenleiste noch den Konversationsbereich oder Dateischreibberechtigungen.

## Dokumentation

- [Dokumentationsindex](../README.md) (Chinesisch)
- [Anforderungen v0.5](../需求文档.md): User Stories, FR-01…FR-07, AC-01…AC-18, Risiken, Skeleton-Code.
- [Implementierungsprotokoll](../实现记录.md): Zuordnung von Anforderungen zur Implementierung sowie statische, End-to-End- und Real-UI-Verifikation (M1–M8).
- Plugin-Detailseiten (19 Sprachen): [English](../DETAIL.en.md) · [简体中文](../DETAIL.zh.md) · weitere unter `docs/DETAIL.<locale>.md`
- Alle übersetzten READMEs liegen in diesem Verzeichnis (`docs/readme/`).

## Bekannte Einschränkungen

- Schreibgeschützter reiner Text: kein Bearbeiten/Speichern/Erstellen/Löschen, keine Syntaxhervorhebung, keine Bild- oder Binärvorschau.
- Das Teilen ist eine native DSH-Fähigkeit: **höchstens zwei Bereiche pro Sitzung**; Teilungsschwellen und Bereichsbreiten folgen dem Host, das Plugin bringt keine eigene Breitenänderung per Ziehen mit.
- Der Anheft-Status wird pro Sitzung gemerkt, aber die aktuell angezeigte Vorschau-Datei wird nach einem Neustart nicht wiederhergestellt (der Host persistiert die Navigationsparameter der Tabs nicht).
- Der Host stellt keine API „andere Tabs in diesem Bereich schließen“ bereit, daher entfernt das Anheften nur die eigenen Vorschau-Tabs dieses Plugins und lässt native Tabs unangetastet.

## Mach mit in der Diskussion

Fragen, Ideen oder einfach Lust, über DSH-Plugins zu sprechen? Tritt der LaravelAdmin-QQ-Gruppe bei: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="QR-Code der LaravelAdmin-QQ-Gruppe"></a>

## Unterstütze das Projekt

Wenn dir die Workbench für Arbeitsbereichsdateien hilft, kannst du dem Autor einen Kaffee spendieren. Spenden sind freiwillig, **ändern niemals Lizenz, Funktionen oder Updates** und schalten keine Privilegien frei.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Alipay-QR-Code"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="WeChat-Pay-QR-Code"></a>
</p>

> Derselbe Eintrag ist im Plugin verfügbar: Die ♥-Schaltfläche in der Titelleiste des Baum-Tabs öffnet „Info & Unterstützung“.


## Lizenz

[MIT](../LICENSE) © 2026 zhangshiping
