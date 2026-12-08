# Workbench für Arbeitsbereichsdateien · dsh-files-workbench

**Es zeichnet die „Dateien“-Seite von DeepSeek Harness nicht neu, sondern ergänzt an deren eigener Kopfzeile ein einziges Symbol: Sein Menü enthält Anheften/Lösen, Spenden & Unterstützung und den Vorschaumodus. Beim Öffnen des Baums wird er angeheftet und die rechte Seitenleiste automatisch geteilt; ein Klick auf eine Datei übergibt sie an die native Vorschau von DSH – standardmäßig öffnet jede Datei wie in einem Editor einen neuen Tab, und ein Klick schaltet zurück auf das Ersetzen an Ort und Stelle. So bleibt der Baum stehen, und Markdown-Rendering, Syntaxhervorhebung, Bilder, PDF und Office-Vorschau bleiben nativ.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · **Deutsch** · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.8.2 · DSH `>= 0.2.2-rc.5` · MIT

## Was es löst

Auf der nativen Dateien-Seite von DSH weicht der Baum der Vorschau, und der nächste Klick ersetzt diese. „Baum fest auf einer Seite, native Vorschau, die auf der anderen folgt“ erfordert manuelles Andocken und wird vom nächsten Klick wieder rückgängig gemacht.

Dieses Plugin schließt diese Lücke, ohne etwas zu ersetzen:

- **Native Seite, erweitert**: Pfad, Aktualisieren, Suche und das VS-Code-Menü bleiben genau, wo sie sind; die einzige Ergänzung ist ein einziges **Arbeitsbereichsbaum-Symbol** rechts in dieser Kopfzeile. Es öffnet ein kleines Menü mit drei Optionen: Anheften/Lösen (das Häkchen zeigt den aktuellen Zustand), **Spenden & Unterstützung** und eine Moduszeile, die zwischen Neuer Tab pro Datei und Inline-Vorschau umschaltet (die Moduszeile ist nur im angehefteten Zustand relevant).
- **Beim Öffnen angeheftet**: Sobald der Baum-Tab erscheint, leuchtet die Anheftung auf und die rechte Seitenleiste teilt sich in zwei Bereiche – Baum links, Vorschau rechts. Der Anheftungsstatus wird pro Sitzung gemerkt.
- **Native Vorschau**: Dateiinhalte werden von den Vorschautypen von DSH selbst gerendert (Markdown, Syntaxhervorhebung, Bilder, PDF, Office …). Das Plugin liest keine Datei, konvertiert keine Inhalte und verlangt keine Schreibrechte.
- **Standardmäßig neuer Tab, wie im Editor**: Jeder Klick auf eine Datei öffnet einen neuen Tab im Vorschaubereich und behält die bisherigen; ein Klick auf eine bereits geöffnete Datei fokussiert nur deren Tab. Die Standardseite, die der Host beim Teilen anlegt, wird nur von der ersten Vorschau übernommen.
- **Ersetzen an Ort und Stelle auf Wunsch**: im Menü des Symbols auf die Moduszeile klicken und zu **Inline-Vorschau** wechseln, um das alte Verhalten wiederherzustellen – ein einziger Vorschau-Tab pro Bereich, und ein Klick auf eine andere Datei tauscht dessen Inhalt. In diesem Modus öffnet **⌘/Ctrl-Klick** weiterhin einen neuen Tab. Der Modus wird pro Sitzung gemerkt und übersteht Neustarts.
- **Aufdecken mit einem Klick**: Im angehefteten Zustand erhält die Kopfzeile der Vorschau eine Fadenkreuz-Schaltfläche. Ein Klick klappt den angehefteten Baum bis zu dieser Datei auf, scrollt sie in den sichtbaren Bereich und hebt die gesamte Zeile hervor. Zugeklappte Ordner öffnen sich Ebene für Ebene, die Hervorhebung wandert mit, wenn eine andere Datei in der Vorschau geöffnet wird, und das Lösen der Anheftung blendet die Schaltfläche aus.
- **Spenden & Unterstützung**: Der zweite Eintrag im Menü des Symbols öffnet einen integrierten Dialog, der angibt, zu welchem Plugin er gehört („Workbench für Arbeitsbereichsdateien“), mit der QQ-Gruppe **391528810**, den Spenden-QR-Codes des Autors, der Plugin-Version und den Repositories GitHub / Gitee; **Plugin-Details ›** unten öffnet die Seite dieses Plugins in der Plugin-Verwaltung von DSH, wo es aktiviert, deaktiviert oder konfiguriert werden kann; ein Klick auf einen QR-Code vergrößert ihn in DSH, statt einen Browser zu öffnen.
- **19 Oberflächensprachen**, kein Build-Schritt, keine zusätzlichen Abhängigkeiten – reines JavaScript.

## Screenshots

![Rote Kästen: Die Kopfzeile der nativen Dateien-Seite erhält ein einziges Symbol „Arbeitsbereichsbaum“, dessen Menü Anheften, Spenden & Unterstützung und Vorschaumodus enthält; der rechte Bereich ist die native Vorschau von DSH](../images/window.en.png)

> Legende: ① das eine in die Kopfzeile der nativen Seite eingefügte Symbol „Arbeitsbereichsbaum“ und sein Menü (Anheften / Spenden & Unterstützung / Vorschaumodus); ② die native „Dateien“-Seite, beim Öffnen angeheftet; ③ die native Vorschau von DeepSeek Harness – standardmäßig ein Tab pro Datei, umschaltbar auf Ersetzen an Ort und Stelle.

| Info & Unterstützung | QR-Code in der App vergrößert |
| --- | --- |
| ![Dialog „Info & Unterstützung“](../images/support.en.png) | ![Vergrößerter QR-Code](../images/zoom.en.png) |

**So öffnest du es**

| ① Rechte Seitenleiste öffnen | ② „Arbeitsbereichsdateien“ wählen |
| --- | --- |
| ![Klicke oben rechts in der Sitzung auf das Symbol „Rechte Seitenleiste öffnen“](../images/open.en.png) | ![Wähle auf der Startseite die Karte „Arbeitsbereichsdateien“; der Baum heftet sich selbst an und teilt die Seitenleiste in zwei Bereiche](../images/guide.en.png) |

## Installation

- **Plugin-Marktplatz**: `dsh-files-workbench` suchen, installieren und aktivieren (falls der Marktplatz es noch nicht führt, die lokale Installation unten verwenden).
- **Lokales Verzeichnis**: DSH **Plugins** → **Plugin hinzufügen** → dieses Repository-Verzeichnis auswählen; oder den Agenten `plugin_manager` `install_bundle` mit dem absoluten Pfad dieses Verzeichnisses ausführen lassen.
- **DSH neu starten** (macOS `Cmd+Q`, dann wieder öffnen) oder die Seite neu laden (`Cmd+R`), damit das neue Client-Bundle geladen wird.

Deinstallieren: das Plugin aus der **Plugins**-Liste entfernen oder `plugin_manager` `remove_bundle`.

## Verwendung

1. Rechte Seitenleiste öffnen, oben auf **+** klicken und auf der Leitseite die Karte **Angehefteter Dateibaum** wählen.
2. Der Baum öffnet sich, die Anheftung leuchtet automatisch auf und die rechte Seitenleiste teilt sich in zwei Bereiche (gibt es bereits zwei Bereiche oder keinen Platz, gelten die Platzierungsregeln des Hosts und die Anheftung bleibt aktiv).
3. Auf eine Datei im Baum klicken → die native Vorschau öffnet sich im anderen Bereich (standardmäßig in einem neuen Vorschau-Tab).
4. Auf eine andere Datei klicken → ein weiterer Tab öffnet sich und alle zuvor geöffneten Tabs bleiben erhalten; ein Klick auf eine bereits geöffnete Datei fokussiert nur diesen Tab. Um zum „einen Tab mit Ersetzen an Ort und Stelle“ zurückzukehren, das **Arbeitsbereichsbaum-Symbol** in der Kopfzeile öffnen, auf die Moduszeile klicken und zu **Inline-Vorschau** wechseln (in diesem Modus öffnet ⌘/Ctrl-Klick weiterhin einen neuen Tab).
5. Im angehefteten Zustand zeigt die Kopfzeile der Vorschau eine Fadenkreuz-Schaltfläche: Ein Klick klappt den Baum bis zur aktuell angezeigten Datei auf, scrollt sie in den sichtbaren Bereich und hebt die gesamte Zeile hervor (zugeklappte Ordner öffnen sich Ebene für Ebene).
6. Zurück zum Host-Verhalten? Im Menü **Baum anheften** das Häkchen entfernen; erneut setzen, um wieder anzuheften.
7. Feedback, Spenden oder QR-Codes: **Spenden & Unterstützung**, der zweite Eintrag im Menü.

## Verhältnis zur nativen „Dateien“-Seite

- **Erweiterung, kein Ersatz**: kein eigener Seitentyp, keine selbst gezeichnete Vorschau, keine eigene Dateilese-Logik.
- Die einzige visuelle Ergänzung sind ein einziges Symbol und sein Menü in der Kopfzeile der nativen Seite; Anheften ordnet nur das Layout, Lösen gibt die Kontrolle vollständig an den Host zurück.
- Es übernimmt keine anderen Tabs, liest kein DOM anderer Plugins und ändert weder Host-Berechtigungen noch Arbeitsbereichsgrenzen.

## So funktioniert es (für Mitwirkende)

- Eine einzige Einstiegsschaltfläche wird über `ctx.slots.inject('sidebar.right.tab.files.actions', …)` in die Kopfzeile der nativen Dateien-Seite injiziert – dieser Slot wird vom nativen files-Paket in `FilesBody` deklariert und liefert den sitzungsbezogenen `absolutePath`. Die Schaltfläche öffnet ein Menü, das das Plugin selbst zeichnet (`role="menu"` + `menuitemcheckbox`).
- Der Anheftungsstatus liegt ausschließlich in `localStorage` (pro Sitzung); standardmäßig ist nicht angeheftet, und die Menüzeilen geben ihren Zustand über `aria-checked` preis.
- Im angehefteten Zustand fängt das Plugin Klicks auf Dateizeilen auf der nativen Dateien-Seite in der Capture-Phase ab (Verzeichniszeilen, der nicht angeheftete Zustand und alle anderen Klicks bleiben unberührt), löst die Adresse `dsh-resource://file/session/<sid>/<path>` auf und ruft `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` direkt in den Vorschaubereich auf, sodass der Bereich des Baums nie flackert. Wird ein Klick nicht abgefangen (z. B. wenn der Host eine Datei programmatisch öffnet), weicht das Plugin auf den Beobachtungsweg aus: Es findet den Tab des Hosts im `ctx.sidebarRight.openTabs`-Snapshot, öffnet ihn mit `openResource(..., { replaceTab })` im angehefteten Bereich erneut und schließt die Kopie des Hosts in einem `setTimeout` – eine Layoutänderung innerhalb derselben Benachrichtigung lässt die Oberfläche abstürzen.
- Vorschaumodus: `localStorage` speichert `modes[sessionId]` pro Sitzung (der Standard `tabs` wird nie geschrieben). Im `tabs`-Modus merkt sich das Plugin die von ihm geöffneten Vorschau-Tabs (`opened`, höchstens 64), um nur seine eigenen Tabs zu fokussieren; im `replace`-Modus richtet es `replaceTab` auf den aktuellen Vorschau-Tab dieses Bereichs, um an Ort und Stelle zu ersetzen.
- Das Teilen nutzt `ctx.sidebarRight.split()` und entfernt den Seed-Tab per `openTabs`-Diff; der Host erlaubt höchstens zwei Bereiche, daher fällt das Plugin ohne Platz auf die native Platzierung zurück.
- Es werden ausschließlich öffentliche Host-APIs verwendet (`slot`-Injektion, `openResource` / `split` / `close` / `openTabs` / `mounted`); Dateiinhalte werden nicht gelesen und `remote.workspaceFiles` ist nicht nötig.

## Dokumentation

- [Dokumentationsindex](../README.md): Einstieg in Anforderungs-, Implementierungs- und Veröffentlichungsdokumente
- [Anforderungen](../需求文档.md) · [Implementierungsprotokoll](../实现记录.md): Verhaltensvertrag, Abnahmekriterien und Testergebnisse
- [Plugin-Detailseite](../DETAIL.de.md) · [Änderungsprotokoll](../../CHANGELOG.md) · [Lizenz](../../LICENSE)

## Mitreden

QQ-Gruppe: **391528810** – scannen und beitreten; Fragen, Anregungen oder einfach ein Plausch über DSH-Plugins sind willkommen.

[![QR-Code der LaravelAdmin-QQ-Gruppe](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Projekt unterstützen

Wenn dir die Workbench für Arbeitsbereichsdateien hilft, kannst du dem Autor einen Kaffee spendieren. Spenden sind freiwillig und ändern niemals Lizenz, Funktionen oder Updates.

| Alipay | WeChat Pay |
| --- | --- |
| [![Alipay-QR-Code](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![WeChat-Pay-QR-Code](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

Denselben Einstieg gibt es im Plugin: das Symbol in der Kopfzeile der Dateien-Seite → „Spenden & Unterstützung“ (der zweite Eintrag) in seinem Menü, mit Version, QR-Code der QQ-Gruppe und den Spenden-Codes; ein QR-Code wird in DSH vergrößert, statt einen Browser zu öffnen.

## Lizenz

MIT © 2026 zhangshiping
