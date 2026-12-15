<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · **Deutsch** · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Screenshot: links der angeheftete Verzeichnisbaum, rechts die native Code-Vorschau von DSH, standardmäßig ein Tab pro Datei](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② Menü des Arbeitsbereichsbaums | ③ Rechtsklick auf eine Auswahl |
| --- | --- |
| ![Screenshot: das Menü des Arbeitsbereichsbaums mit Anheften, Vorschau im neuen Tab/inline, versteckten Dateien, sieben Funktionsschaltern sowie Info & Unterstützung](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![Screenshot: nach Auswahl von Code das Rechtsklick-Menü mit drei Einträgen – Auswahl kopieren / In neues Gespräch einfügen / In letztes Gespräch einfügen](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ Verweis im Gesprächsfeld | ⑤ Segmentierte Vorschau für Übergrößen |
| --- | --- |
| ![Screenshot: der Code-Verweis erscheint als Pille im Gesprächsfeld – nur als Entwurf, wird nie automatisch gesendet](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![Screenshot: segmentierte Vorschau einer übergroßen Datei – pro Segment nur 256 KiB, mit vorherigem/nächstem Segment, Sprung zum Byte und Segment kopieren](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**Workbench für Arbeitsbereichsdateien** ist kein weiterer Dateibrowser: Es erweitert die „Dateien“-Seite von DeepSeek Harness selbst. Es fügt ein einziges **Symbol „Arbeitsbereichsbaum“** in deren Kopfzeile ein, dessen Menü fünf Einträge enthält: Anheften, Neuer Tab pro Datei, Inline-Vorschau, Versteckte Dateien/Ordner anzeigen und Info & Unterstützung (die beiden Vorschau-Einträge erscheinen nur im angehefteten Zustand). Beim Öffnen des Baums leuchtet die Anheftung auf und die rechte Seitenleiste teilt sich in zwei Bereiche; ein Klick auf eine Datei übergibt sie an die native Vorschau von DSH. Standardmäßig öffnet jede Datei einen neuen Vorschau-Tab wie in einem Editor; ein Klick schaltet zurück auf einen einzigen Tab mit Ersetzen an Ort und Stelle. Pfad, Aktualisieren, Suche und das VS-Code-Menü bleiben unberührt.

## Funktionen

- **JSON-Vorschau (Faltung & JSON5, standardmäßig aktiv)**: `.json`/`.jsonc`/`.json5` öffnen in einem faltbaren JSON-Baum (Wurzel offen, verschachtelte Container gefaltet, alles auf-/zuklappen); Quellansicht mit JSON5-Hervorhebung; strenges `.json` bietet JSON5-Fallback; Suche, Auswahl und automatische Aktualisierung unterstützt; im Menü abschaltbar.
- **Faltbare Codevorschau (standardmäßig aktiv)**: Code-Dateien wie JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, Blade-Vorlagen (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML und Vue öffnen direkt in der vorhandenen Vorschau mit Ein-/Ausklappen; die gerenderte HTML-Ansicht bleibt unter „Öffnen mit“ verfügbar; Blade klappt Blockanweisungen wie `@if`, `@foreach` und `@section` ein. Über den Schalter „Code-Faltung“ im Menü abschaltbar.
- **Native Seite, erweitert**: Die Dateien-Seite wird nicht ersetzt oder neu gezeichnet – nur ein Einstiegssymbol und sein Menü werden injiziert; die Zeile **Anheften** zeigt rechts den Zustand „Angeheftet / Nicht angeheftet“.
- **Beim Öffnen angeheftet**: Sobald der Baum-Tab erscheint, leuchtet die Anheftung auf und die Seitenleiste wird geteilt (Baum links, Vorschau rechts); der Status wird pro Sitzung gemerkt, und ein manuelles Lösen der Anheftung wird nicht stillschweigend wieder aktiviert.
- **Native Vorschau**: Markdown-Rendering, Syntaxhervorhebung, Bilder / PDF / Office nutzen alle die Vorschautypen des Hosts; das Plugin liest oder konvertiert keine Dateiinhalte.
- **Standardmäßig neuer Tab, wie im Editor**: Jede angeklickte Datei öffnet einen neuen Vorschau-Tab und behält die bereits geöffneten bei; ein Klick auf eine offene Datei fokussiert sie nur. Die vom Host bereitgestellte Standardseite wird nur von der ersten Vorschau übernommen.
- **Ersetzen an Ort und Stelle auf Wunsch**: im Menü des Symbols **Inline-Vorschau** wählen, um zu einem einzigen Vorschau-Tab zurückzukehren, der seinen Inhalt austauscht (die beiden Zeilen sind unabhängig, ein Häkchen zeigt den aktuellen Modus; sie sind nur im angehefteten Zustand von Bedeutung); in diesem Modus öffnet ⌘/Strg-Klick weiterhin einen neuen Tab. Der Modus wird pro Sitzung gemerkt.
- **Nach einem Neuladen weiterhin wirksam**: Nach einem Neuladen oder Neustart stellt der Host die beiden Bereiche wieder her, während der Plugin-Speicher leer ist; das Plugin übernimmt den bereits auf der Seite gezeichneten Bereich (dabei wird nur die Seitenstruktur gelesen, nie der Layout-Speicher des Hosts), sodass Klicks weiterhin dort landen, und teilt die Bereiche erneut, wenn sie zusammengeführt wurden.
- **Chat-Links landen im Vorschau-Bereich**: Im angehefteten Zustand wird eine Datei, die aus einem KI-Chat (auch mit Verweis auf eine Zeilennummer) geöffnet wird, direkt im Vorschau-Bereich geöffnet, statt zuerst im Baum-Bereich aufzublitzen; gibt es nur einen Bereich, teilt das Plugin ihn und öffnet die Datei direkt im neuen Bereich. Weblinks in einem Gespräch (HTTP/HTTPS, vom Host als Browser-Tab geöffnet) landen ebenfalls im Vorschau-Bereich, ohne den links angehefteten Baum zu verdecken.
- **Versteckte Dateien/Ordner anzeigen**: im Menü angehakt, listet der Baum sofort versteckte, mit einem Punkt beginnende Dateien und Verzeichnisse wie `.git`, `.trae` und `.DS_Store`; ohne Häkchen verschwinden sie wieder. Es ist dieselbe Wahl wie beim Augenschalter des Hosts in der Suchleiste (pro Arbeitsbereich gemerkt, übersteht ein Neuladen), das Häkchen im Menü stimmt also immer mit dem Schalter des Hosts überein.
- **Mit einem Klick sichtbar**: Im angehefteten Zustand bietet die Kopfzeile der Vorschau eine Schaltfläche mit Fadenkreuz; ein Klick darauf klappt den angehefteten Baum bis zu dieser Datei auf, scrollt sie in den sichtbaren Bereich und hebt die gesamte Zeile hervor. Zugeklappte Ordner öffnen sich Ebene für Ebene, und beim Lösen der Anheftung verschwindet die Schaltfläche.
- **Auswahlaktionen**: Text in der Vorschau markieren und mit der rechten Maustaste klicken — **Auswahl kopieren**, **In neues Gespräch einfügen** und **In letztes Gespräch einfügen** (nur als Entwurf, wird nie automatisch gesendet); Code- und Textvorschauen nennen den genauen Zeilen- und Spaltenbereich, Markdown-, PDF- und Office-Vorschauen nennen den Dateipfad (bei PDF/Office zusätzlich den Seitenbereich), ohne Zeilen zu erfinden, und die **Segmentvorschau** überlanger Dateien zitiert nur ihren sichtbaren Text (keine Randnummern, keine künstlichen Zeilenumbrüche an harten Umbrüchen). **Excel / CSV / TSV** liegen auf einem Canvas ohne DOM-Auswahl: Zellen markieren, **⌘/Strg+C** drücken und den kopierten Bereich über die Aktionsgruppe in der Kopfzeile als `tsv`-Zitat einfügen; ohne frische Kopie wird nur der Dateipfad zitiert. HTML (isolierter iframe) und Bildvorschauen bieten weiterhin nur den Pfad, und die Standard-HTML-Vorschau kann eine Auswahl nicht ins Gespräch übergeben; für Webseiten empfiehlt sich das Community-Plugin **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`).
- **Info & Unterstützung**: Der letzte Eintrag im Menü des Symbols öffnet einen Dialog, der angibt, zu welchem Plugin er gehört, mit der QQ-Gruppe, den Alipay-/WeChat-Spenden-QR-Codes, der Plugin-Version und den Repositories GitHub / Gitee; **Plugin-Details ›** unten öffnet die Seite dieses Plugins in der Plugin-Verwaltung von DSH, wo es aktiviert, deaktiviert oder konfiguriert werden kann; QR-Codes werden in DSH proportional vergrößert, statt einen Browser zu öffnen.
- **19 Oberflächensprachen**, gefolgt von der DSH-Sprache, einschließlich Arabisch (RTL); das veröffentlichte Artefakt ist eine einzelne `client.js` – kein Build-Schritt, keine zusätzlichen Laufzeitabhängigkeiten.

## Installation

- **Marktplatz**: `dsh-files-workbench` im Plugin-Marktplatz von DSH suchen und anschließend in der Plugin-Liste aktivieren.
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench` (beliebiges Profil; DSH danach neu starten).
- **Lokaler Ordner**: DSH → Plugins → Plugin hinzufügen → dieses Repository wählen; oder einen Agenten `install_bundle` aus `plugin_manager` mit diesem Ordner aufrufen lassen.
- Nach der Installation oder einem Upgrade DSH neu starten (unter macOS `Cmd+Q`, dann erneut öffnen) oder die Seite neu laden (`Cmd+R`), damit das neue Client-Bundle geladen wird.

## Verwendung

1. Rechte Seitenleiste öffnen, auf **+** klicken und auf der Leitseite die native Karte **Arbeitsbereichsdateien** wählen (das Plugin fügt keine eigene Karte hinzu).
2. Die Anheftung leuchtet automatisch auf und die rechte Seitenleiste teilt sich in zwei Bereiche (gibt es bereits zwei Bereiche oder keinen Platz, gelten die Platzierungsregeln des Hosts).
3. Auf eine Datei im Baum klicken → sie öffnet sich in der nativen Vorschau von DSH (standardmäßig in einem neuen Vorschau-Tab).
4. Auf eine andere Datei klicken → ein weiterer Tab öffnet sich und die früheren bleiben bestehen; ein Klick auf eine offene Datei fokussiert sie nur. Um zu einem einzigen Tab mit Ersetzen an Ort und Stelle zurückzukehren, das Menü des **Arbeitsbereichsbaum-Symbols** öffnen und **Inline-Vorschau** wählen (in diesem Modus öffnet ⌘/Strg-Klick weiterhin einen neuen Tab). **Neuer Tab pro Datei** wählt den anderen Modus.
5. Im angehefteten Zustand auf die Schaltfläche mit dem Fadenkreuz in der Kopfzeile der Vorschau klicken, um den angehefteten Baum bis zu dieser Datei aufzuklappen und die gesamte Zeile hervorzuheben (zugeklappte Ordner öffnen sich Ebene für Ebene).
6. Damit auch versteckte Dateien erscheinen: das Menü des **Arbeitsbereichsbaum-Symbols** öffnen und **Versteckte Dateien/Ordner anzeigen** anhaken; der Baum listet sofort die versteckten, mit einem Punkt beginnenden Dateien und Verzeichnisse. Ohne Häkchen gilt wieder der Filter.
7. Im Menü **Anheften** wählen (rechts steht „Angeheftet“), um die Kontrolle an den Host zurückzugeben; erneut wählen, um wieder anzuheften. Der letzte Menüeintrag – **Info & Unterstützung** – öffnet den Feedback-Dialog.

## Sicherheit und Datenschutz

- Schreibgeschützt: Das Plugin hat keine Schreibrechte und ändert niemals Dateiberechtigungen des Hosts.
- Es liest niemals Dateiinhalte: Es übergibt nur Dateiadressen an die native Vorschau, die Arbeitsbereichs- und Berechtigungsprüfungen des Hosts bleiben damit erhalten.
- Es werden keine Daten gesammelt oder hochgeladen; der Anheftungsstatus und die Erinnerung an den Vorschaumodus liegen nur im lokalen `localStorage`.

## Kompatibilität

- Erfordert DSH `>= 0.2.2-rc.5`.
- **Plattform**: funktioniert unter macOS, Windows und Linux überall, wo DSH läuft. Das Plugin ist reines clientseitiges JavaScript: keine nativen Module, kein betriebssystemspezifischer Code und keine zusätzlichen Laufzeitabhängigkeiten (Tastenkürzel: ⌘ unter macOS, Ctrl unter Windows und Linux).
- Verwendet nur öffentliche API der rechten Seitenleiste; ersetzt keine Host-Oberfläche und stört andere Plugins nicht.

## Mitreden

QQ-Gruppe: **391528810** – scannen und beitreten.

Version 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Der Abschnitt „Projekt unterstützen“ im README enthält die Spenden-Codes des Autors; **Info & Unterstützung** im Menü des Symbols in der Kopfzeile der Dateien-Seite öffnet denselben Dialog in DSH, in dem QR-Codes direkt vergrößert werden können. „Plugin-Details ›“ unten im Dialog öffnet die Seite dieses Plugins in der Plugin-Verwaltung von DSH, wo es aktiviert, deaktiviert oder konfiguriert werden kann.

## Unterstützung

| Info & Unterstützung | QR-Code in der App vergrößert |
| --- | --- |
| ![Dialog „Info & Unterstützung“](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![Vergrößerter QR-Code](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![QR-Code der LaravelAdmin-QQ-Gruppe](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![Alipay-QR-Code](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![WeChat-Pay-QR-Code](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
