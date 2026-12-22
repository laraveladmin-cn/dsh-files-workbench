# Workbench für Arbeitsbereichsdateien · dsh-files-workbench

**Es zeichnet die „Dateien“-Seite von DeepSeek Harness nicht neu, sondern ergänzt an deren eigener Kopfzeile ein einziges Symbol. Sein Menü enthält fünf Einträge: Anheften, Neuer Tab pro Datei, Inline-Vorschau, Versteckte Dateien/Ordner anzeigen und Info & Unterstützung (die beiden Vorschau-Einträge erscheinen nur im angehefteten Zustand). Beim Öffnen des Baums wird er angeheftet und die rechte Seitenleiste automatisch geteilt; ein Klick auf eine Datei übergibt sie an die native Vorschau von DSH – standardmäßig öffnet jede Datei wie in einem Editor einen neuen Tab, und ein Klick schaltet zurück auf das Ersetzen an Ort und Stelle. So bleibt der Baum stehen, und Markdown-Rendering, Syntaxhervorhebung, Bilder, PDF und Office-Vorschau bleiben nativ.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · **Deutsch** · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.24.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## Was es löst

Auf der nativen Dateien-Seite von DSH weicht der Baum der Vorschau, und der nächste Klick ersetzt diese. „Baum fest auf einer Seite, native Vorschau, die auf der anderen folgt“ erfordert manuelles Andocken und wird vom nächsten Klick wieder rückgängig gemacht.

Dieses Plugin schließt diese Lücke, ohne etwas zu ersetzen:

- **JSON-Vorschau (Faltung & JSON5, standardmäßig aktiv)**: `.json`/`.jsonc`/`.json5` öffnen in einem faltbaren JSON-Baum (Wurzel offen, verschachtelte Container gefaltet, alles auf-/zuklappen); Quellansicht mit JSON5-Hervorhebung; strenges `.json` bietet JSON5-Fallback; Suche, Auswahl und automatische Aktualisierung unterstützt; im Menü abschaltbar.
- **Konfigurationsdatei-Hervorhebung (standardmäßig aktiv)**: `.env.example`-, `.env.local`-, `.env.production`- und weitere `.env.*`-Vorlagen sowie `.gitignore` / `.gitignore.example` öffnen in einer schreibgeschützten hervorgehobenen Ansicht (Kommentare, Schlüssel, `=`, Werte, Anführungszeichen, `export`; Kommentare, Negation `!`, Verzeichnis `/`, Globs und Escapes); `.env` selbst bleibt bei der Host-Vorschau und unbekannte `*.example`-Namen wie `config.example` bleiben Klartext; abschaltbar über die Menüzeile **Konfigurationsdatei-Hervorhebung**.
- **Dateiverwaltung (standardmäßig aktiv)**: Das Rechtsklickmenü der Dateien/Ordner im Arbeitsbereichsbaum bietet **In Dateien suchen…**, **In Dateien ersetzen…** (Ordner) sowie **Umbenennen…**, **Löschen…** (Dateien und Ordner). Die Suche durchläuft den gewählten Ordner rekursiv und überspringt standardmäßig übliche Abhängigkeits-/Build-Ordner und `.gitignore` (ignorierte und versteckte Einträge sind einblendbar), unterstützt Groß-/Kleinschreibung, ganze Wörter, reguläre Ausdrücke sowie Include-/Exclude-Globs, gruppiert Treffer pro Datei und springt zur passenden Vorschauzeile; Ersetzen zeigt zuerst die betroffenen Dateien, prüft jede Datei über ihre Version und bewahrt Zeilenenden/BOM; Löschen verschiebt standardmäßig in den Papierkorb und verlangt nur bei nicht verfügbarem Papierkorb eine ausdrücklich bestätigte endgültige Löschung; Umbenennen/Löschen halten offene Vorschau-Tabs synchron. Der Menüschalter **Dateiverwaltung** schaltet die Funktion komplett ab.
- **Faltbare Codevorschau (standardmäßig aktiv)**: Code-Dateien wie JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, Blade-Vorlagen (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML und Vue öffnen direkt in der vorhandenen Vorschau mit Ein-/Ausklappen; die gerenderte HTML-Ansicht bleibt unter „Öffnen mit“ verfügbar; Blade klappt Blockanweisungen wie `@if`, `@foreach` und `@section` ein. Über den Schalter „Code-Faltung“ im Menü abschaltbar.
- **Native Seite, erweitert**: Pfad, Aktualisieren, Suche und das VS-Code-Menü bleiben genau, wo sie sind; die einzige Ergänzung ist ein einziges **Arbeitsbereichsbaum-Symbol** rechts in dieser Kopfzeile. Es öffnet ein Menü mit fünf Zeilen: **Anheften** (rechts mit der Zustandsanzeige „Angeheftet / Nicht angeheftet“), **Neuer Tab pro Datei**, **Inline-Vorschau** (die beiden Vorschau-Zeilen zeigen per Häkchen den aktuellen Modus und erscheinen nur im angehefteten Zustand), **Versteckte Dateien/Ordner anzeigen** (die Baumansicht listet dann auch versteckte Einträge), einen Trenner und **Info & Unterstützung**. Nach der Wahl einer Zeile bleibt das Menü offen, sodass sich mehrere Optionen nacheinander umschalten lassen.
- **Beim Öffnen angeheftet**: Sobald der Baum-Tab erscheint, leuchtet die Anheftung auf und die rechte Seitenleiste teilt sich in zwei Bereiche – Baum links, Vorschau rechts. Der Anheftungsstatus wird pro Sitzung gemerkt, und ein manuelles Lösen der Anheftung wird nicht stillschweigend wieder aktiviert.
- **Native Vorschau**: Dateiinhalte werden von den Vorschautypen von DSH selbst gerendert (Markdown, Syntaxhervorhebung, Bilder, PDF, Office …). Das Plugin liest keine Datei, konvertiert keine Inhalte und verlangt keine Schreibrechte.
- **Standardmäßig neuer Tab, wie im Editor**: Jeder Klick auf eine Datei öffnet einen neuen Tab im Vorschaubereich und behält die bisherigen; ein Klick auf eine bereits geöffnete Datei fokussiert nur deren Tab. Die Standardseite, die der Host beim Teilen anlegt, wird nur von der ersten Vorschau übernommen.
- **Ersetzen an Ort und Stelle auf Wunsch**: im Menü des Symbols **Inline-Vorschau** wählen, um das alte Verhalten wiederherzustellen – ein einziger Vorschau-Tab pro Bereich, und ein Klick auf eine andere Datei tauscht dessen Inhalt. In diesem Modus öffnet **⌘/Ctrl-Klick** weiterhin einen neuen Tab. Der Modus wird pro Sitzung gemerkt und übersteht Neustarts.
- **Versteckte Dateien/Ordner anzeigen**: Ist die Zeile im Menü angehakt, listet der Baum sofort auch versteckte, mit einem Punkt beginnende Dateien und Verzeichnisse wie `.git`, `.trae` und `.DS_Store`; ohne Häkchen werden sie wieder ausgeblendet. Es ist dieselbe Wahl, die der Augenschalter des Hosts in der Suchleiste setzt, wird pro Arbeitsbereich gemerkt und übersteht ein Neuladen – das Häkchen im Menü stimmt also immer mit diesem Schalter überein.
- **Nach einem Neuladen weiterhin wirksam**: Nach dem Neuladen der Seite oder einem Neustart von DSH stellt der Host das vorherige Zwei-Bereiche-Layout wieder her, während der Speicher des Plugins leer ist. Bevor eine Datei geöffnet wird, übernimmt das Plugin den Vorschaubereich, den der Host bereits gezeichnet hat (dabei wird nur die Seitenstruktur gelesen, nie der Layout-Speicher des Hosts), sodass Klicks weiterhin in diesem Bereich landen; wurden die Bereiche zusammengeführt, teilt der nächste Klick sie wieder.
- **Chat-Links landen im Vorschaubereich**: Im angehefteten Zustand landet eine Datei aus einem KI-Gespräch (auch bei Verweisen mit Zeilennummer) beim Öffnen direkt im Vorschaubereich, statt zuerst kurz im Baumbereich aufzublitzen; gibt es nur einen Bereich, teilt das Plugin ihn und öffnet die Datei direkt im neuen Bereich. **Weblinks** in einem Gespräch (HTTP/HTTPS, vom Host als Browser-Tab geöffnet) landen ebenfalls im Vorschaubereich, ohne den links angehefteten Baum zu verdecken.
- **Auswahlaktionen**: Text in der Vorschau markieren und mit der rechten Maustaste klicken — **Auswahl kopieren**, **In neues Gespräch einfügen** und **In letztes Gespräch einfügen**, eine flache Liste mit drei Zeilen (kein Untermenü). Beim Hinzufügen schreibt die Erweiterung Dateipfad, ausgewählten Bereich und Text in das Eingabefeld des Zielgesprächs (nur als Entwurf, wird nie gesendet) und wechselt dorthin. Code- und Textvorschauen zitieren den genauen Zeilen- und Spaltenbereich; Markdown-, PDF- und Office-Vorschauen zitieren den Dateipfad (bei PDF/Office zusätzlich den Seitenbereich), ohne Zeilennummern zu erfinden, und die **Segmentvorschau** überlanger Dateien zitiert nur ihren sichtbaren Text (keine Randnummern, keine künstlichen Zeilenumbrüche an harten Umbrüchen). **Excel / CSV / TSV** liegen ohne DOM-Auswahl auf einem Canvas: Zellen markieren, **⌘/Strg+C** drücken und dann über die Aktionsgruppe in der Kopfzeile der Vorschau den kopierten Bereich als `tsv`-eingefasstes Zitat einfügen; ohne frische Kopie wird allein der Dateipfad zitiert. Bild- und Binärvorschauen zitieren weiterhin nur den Pfad. Für Webseiten empfiehlt sich das Community-Plugin **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`), um Seiten zu durchsuchen und Seitenauswahlen zu zitieren; lokale `.html`-Dateien lassen sich über **Öffnen mit › Code/Reiner Text** exakt nach Zeile und Spalte zitieren.
- **Aufdecken mit einem Klick**: Im angehefteten Zustand erhält die Kopfzeile der Vorschau eine Fadenkreuz-Schaltfläche. Ein Klick klappt den angehefteten Baum bis zu dieser Datei auf, scrollt sie in den sichtbaren Bereich und hebt die gesamte Zeile hervor. Zugeklappte Ordner öffnen sich Ebene für Ebene, die Hervorhebung wandert mit, wenn eine andere Datei in der Vorschau geöffnet wird, und das Lösen der Anheftung blendet die Schaltfläche aus.
- **Info & Unterstützung**: Die letzte Zeile im Menü des Symbols öffnet einen integrierten Dialog, der angibt, zu welchem Plugin er gehört, mit der QQ-Gruppe **391528810**, den Spenden-QR-Codes des Autors, der Plugin-Version und den Repositories GitHub / Gitee; **Plugin-Details ›** unten öffnet die Seite dieses Plugins in der Plugin-Verwaltung von DSH, wo es aktiviert, deaktiviert oder konfiguriert werden kann; ein Klick auf einen QR-Code vergrößert ihn in DSH, statt einen Browser zu öffnen.
- **19 Oberflächensprachen**: Die Texte folgen der DSH-Sprache in Echtzeit. Das veröffentlichte Artefakt ist eine einzelne `dist/client.js` – kein Build-Schritt, keine zusätzlichen Laufzeitabhängigkeiten, reines JavaScript.

## Screenshots

![Screenshot: links der angeheftete Verzeichnisbaum, rechts die native Code-Vorschau von DSH, standardmäßig ein Tab pro Datei](../images/preview-pinned.en.webp)

| ② Menü des Arbeitsbereichsbaums | ③ Rechtsklick auf eine Auswahl |
| --- | --- |
| ![Screenshot: das Menü des Arbeitsbereichsbaums mit Anheften, Vorschau im neuen Tab/inline, versteckten Dateien, sieben Funktionsschaltern sowie Info & Unterstützung](../images/preview-menu.en.webp) | ![Screenshot: nach Auswahl von Code das Rechtsklick-Menü mit drei Einträgen – Auswahl kopieren / In neues Gespräch einfügen / In letztes Gespräch einfügen](../images/preview-selection.en.webp) |

| ④ Verweis im Gesprächsfeld | ⑤ Segmentierte Vorschau für Übergrößen |
| --- | --- |
| ![Screenshot: der Code-Verweis erscheint als Pille im Gesprächsfeld – nur als Entwurf, wird nie automatisch gesendet](../images/preview-chat.en.webp) | ![Screenshot: segmentierte Vorschau einer übergroßen Datei – pro Segment nur 256 KiB, mit vorherigem/nächstem Segment, Sprung zum Byte und Segment kopieren](../images/preview-segmented.en.webp) |

**So öffnest du es**

| ① Rechte Seitenleiste öffnen | ② „Arbeitsbereichsdateien“ wählen |
| --- | --- |
| ![Klicke oben rechts in der Sitzung auf das Symbol „Rechte Seitenleiste öffnen“](../images/open.en.png) | ![Wähle auf der Startseite die native Karte „Arbeitsbereichsdateien“; der Baum heftet sich selbst an und teilt die Seitenleiste in zwei Bereiche](../images/guide.en.png) |

## Installation

- **Plugin-Marktplatz / npm**: `dsh-files-workbench` im DSH-Plugin-Marktplatz suchen oder `dsh plugin --profile <profile> add dsh-files-workbench` für ein beliebiges Profil ausführen und das Plugin anschließend aktivieren.
- **Lokales Verzeichnis**: DSH **Plugins** → **Plugin hinzufügen** → dieses Repository-Verzeichnis auswählen; oder den Agenten `plugin_manager` `install_bundle` mit dem absoluten Pfad dieses Verzeichnisses ausführen lassen.
- **DSH neu starten** (macOS `Cmd+Q`, dann wieder öffnen) oder die Seite neu laden (`Cmd+R`), damit das neue Client-Bundle geladen wird.

Deinstallieren: das Plugin aus der **Plugins**-Liste entfernen oder `plugin_manager` `remove_bundle`.

## Verwendung

1. Rechte Seitenleiste öffnen, oben auf **+** klicken und auf der Leitseite die native Karte **Arbeitsbereichsdateien** wählen (das Plugin fügt keine eigene Karte hinzu; es erweitert nur diese native Seite).
2. Der Baum öffnet sich, die Anheftung leuchtet automatisch auf und die rechte Seitenleiste teilt sich in zwei Bereiche (gibt es bereits zwei Bereiche oder keinen Platz, gelten die Platzierungsregeln des Hosts und die Anheftung bleibt aktiv).
3. Auf eine Datei im Baum klicken → die native Vorschau öffnet sich im anderen Bereich (standardmäßig in einem neuen Vorschau-Tab).
4. Auf eine andere Datei klicken → ein weiterer Tab öffnet sich und alle zuvor geöffneten Tabs bleiben erhalten; ein Klick auf eine bereits geöffnete Datei fokussiert nur diesen Tab. Um zum „einen Tab mit Ersetzen an Ort und Stelle“ zurückzukehren, das **Arbeitsbereichsbaum-Symbol** öffnen und **Inline-Vorschau** wählen (die beiden Zeilen zeigen den aktuellen Modus per Häkchen; in diesem Modus öffnet ⌘/Ctrl-Klick weiterhin einen neuen Tab). **Neuer Tab pro Datei** schaltet zurück.
5. Im angehefteten Zustand zeigt die Kopfzeile der Vorschau eine Fadenkreuz-Schaltfläche: Ein Klick klappt den Baum bis zur aktuell angezeigten Datei auf, scrollt sie in den sichtbaren Bereich und hebt die gesamte Zeile hervor (zugeklappte Ordner öffnen sich Ebene für Ebene).
6. Damit auch versteckte Einträge im Baum erscheinen: das **Arbeitsbereichsbaum-Symbol** öffnen und **Versteckte Dateien/Ordner anzeigen** anhaken — der Baum listet sofort die mit einem Punkt beginnenden versteckten Dateien und Verzeichnisse; ohne Häkchen werden sie wieder ausgefiltert.
7. Zurück zum Host-Verhalten? Im Menü **Anheften** wählen (rechts steht „Angeheftet“), um die Anheftung zu lösen; erneut wählen, um wieder anzuheften.
8. Feedback, Spenden oder QR-Codes: **Info & Unterstützung**, die letzte Zeile im Menü.

## Verhältnis zur nativen „Dateien“-Seite

- **Erweiterung, kein Ersatz**: kein eigener Seitentyp, keine selbst gezeichnete Vorschau, keine eigene Dateilese-Logik.
- Die einzige visuelle Ergänzung sind ein einziges Symbol und sein Menü in der Kopfzeile der nativen Seite; Anheften ordnet nur das Layout, Lösen gibt die Kontrolle vollständig an den Host zurück.
- Es übernimmt keine anderen Tabs, liest kein DOM anderer Plugins und ändert weder Host-Berechtigungen noch Arbeitsbereichsgrenzen.

## So funktioniert es (für Mitwirkende)

- Eine einzige Einstiegsschaltfläche wird über `ctx.slots.inject('sidebar.right.tab.files.actions', …)` in die Kopfzeile der nativen Dateien-Seite injiziert – dieser Slot wird vom nativen files-Paket in `FilesBody` deklariert und liefert den sitzungsbezogenen `absolutePath`. Die Schaltfläche öffnet ein Menü, das das Plugin selbst zeichnet (`role="menu"` + `menuitemcheckbox` / `menuitem`).
- Der Anheftungsstatus liegt ausschließlich in `localStorage` (pro Sitzung); beim Öffnen der Dateien-Seite wird automatisch einmal angeheftet, ein manuelles Lösen wird nicht wieder aktiviert, und die Zeile **Anheften** gibt ihren Zustand über `aria-checked` sowie die Beschriftung „Angeheftet / Nicht angeheftet“ preis.
- Im angehefteten Zustand fängt das Plugin Klicks auf Dateizeilen auf der nativen Dateien-Seite in der Capture-Phase ab (Verzeichniszeilen, der nicht angeheftete Zustand und alle anderen Klicks bleiben unberührt), löst die Adresse `dsh-resource://file/session/<sid>/<path>` auf und ruft `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` direkt in den Vorschaubereich auf, sodass der Bereich des Baums nie flackert. Wird ein Klick nicht abgefangen (z. B. wenn der Host eine Datei programmatisch öffnet), weicht das Plugin auf den Beobachtungsweg aus: Es findet den Tab des Hosts im `ctx.sidebarRight.openTabs`-Snapshot, öffnet ihn mit `openResource(..., { replaceTab })` im angehefteten Bereich erneut und schließt die Kopie des Hosts in einem `setTimeout` – eine Layoutänderung innerhalb derselben Benachrichtigung lässt die Oberfläche abstürzen.
- Nach einem Neuladen oder Neustart sind die beiden Bereiche die Wiederherstellung des Hosts, während der Plugin-Speicher leer ist: Bevor eine Datei geöffnet wird, übernimmt das Plugin den bereits gezeichneten Bereich mit `adoptPreviewPane` (dabei wird nur die Seitenstruktur gelesen, nie der Speicher `dsh.sidebar-right.v1.*`) und trägt dessen vorhandene Tabs in `opened` ein; wurden die Bereiche zusammengeführt, teilt es sie erneut.
- Versteckte Dateien/Ordner anzeigen: Baum und Filter für versteckte Einträge gehören dem Host; sein Augenschalter sitzt in der Suchleiste (`[data-files-show-hidden]`), und die Wahl liegt im eigenen Speicher des Hosts `dsh.sidebar-files.workspace-search.v1` (pro Arbeitsbereich). Das Plugin hält keine Kopie: Die Menüzeile **reicht** nur einen Klick **weiter** — Suchleiste öffnen, falls sie zu ist, den Augenschalter drücken und die Leiste im selben Task wieder schließen, sodass kein sichtbarer Zwischenzustand erscheint. Das Häkchen wird vorrangig aus `aria-pressed` des Augenschalters gelesen, sonst aus der gespeicherten Arbeitsbereichs-Einstellung des Hosts; gibt es diesen Schalter im Host nicht, bleibt die Zeile wirkungslos, ohne einen Fehler zu melden.
- Vorschaumodus: `localStorage` speichert `modes[sessionId]` pro Sitzung (der Standard `tabs` wird nie geschrieben). Im `tabs`-Modus merkt sich das Plugin die von ihm geöffneten Vorschau-Tabs (`opened`, höchstens 64), um nur seine eigenen Tabs zu fokussieren; im `replace`-Modus richtet es `replaceTab` auf den aktuellen Vorschau-Tab dieses Bereichs, um an Ort und Stelle zu ersetzen. Die beiden Moduszeilen erscheinen nur im angehefteten Zustand und lassen das Menü beim Wählen offen.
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

| Info & Unterstützung | QR-Code in der App vergrößert |
| --- | --- |
| ![Dialog „Info & Unterstützung“](../images/support.en.png) | ![Vergrößerter QR-Code](../images/zoom.en.png) |

Denselben Einstieg gibt es im Plugin: das Symbol in der Kopfzeile der Dateien-Seite → **Info & Unterstützung** in seinem Menü, mit Version, QR-Code der QQ-Gruppe und den Spenden-Codes; ein QR-Code wird in DSH vergrößert, statt einen Browser zu öffnen.

## Lizenz

MIT © 2026 zhangshiping
