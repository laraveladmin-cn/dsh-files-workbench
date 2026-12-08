<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · **Deutsch** · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Angehefteter Dateibaum links, die native DSH-Vorschau rechts](images/window.en.png)

**Workbench für Arbeitsbereichsdateien** platziert einen dauerhaft angehefteten Dateibaum-Tab „Arbeitsbereichsdateien“ in der rechten Seitenleiste von DSH. Beim Öffnen aktiviert er selbst die Anheftung und teilt die Seitenleiste in zwei Bereiche; ein Klick auf eine Datei öffnet sie in der Dateivorschau von DeepSeek Harness (Markdown-Darstellung, Code-Hervorhebung, Bilder, PDFs, Office), und ein Klick auf eine andere Datei ersetzt die Vorschau an Ort und Stelle. Der Baum bewegt sich nie, das Plugin zeichnet nie einen eigenen Viewer, und es werden höchstens zwei Bereiche pro Sitzung verwendet.

## Funktionen

- **Angehefteter Dateibaum**: der native Verzeichnisbaum des Arbeitsbereichs als Seiten-Tab; Klicks auf Dateien ersetzen ihn nie.
- **Beim Öffnen angeheftet**: Das Öffnen des Tabs aktiviert die Anheftung und teilt die Seitenleiste; der Anheftungsstatus wird pro Sitzung gespeichert.
- **Native Vorschau**: Dateien werden von den eigenen Vorschautypen von DeepSeek Harness gerendert, sodass Markdown, syntaxhervorgehobener Code, Bilder, PDFs und Office-Dateien funktionieren, ohne dass das Plugin etwas liest oder konvertiert.
- **Aktualisierung an Ort und Stelle**: ein Vorschau-Tab pro Bereich – ein Klick auf eine andere Datei ersetzt seinen Inhalt, statt Tabs zu stapeln.
- **Info & Unterstützung**: Das ♥ in der Tab-Leiste des Baums zeigt die QQ-Gruppe, die Spenden-QR-Codes, die Plugin-Version und die Repositorys auf GitHub / Gitee; QR-Codes werden in DSH vergrößert, statt einen Browser-Tab zu öffnen.
- **Folgt der Oberflächensprache**: Texte für 19 Oberflächensprachen, einschließlich RTL-Layout für Arabisch.

## Verwendung

1. Die rechte Seitenleiste öffnen und oben auf **+** klicken; die Anleitung zeigt die Karte **Angehefteter Dateibaum**.
2. Darauf klicken: Der Baum-Tab öffnet sich, die Anheftung leuchtet auf und die Seitenleiste teilt sich in zwei Bereiche.
3. Eine Datei im Baum anklicken → die native DSH-Vorschau öffnet sie im rechten Bereich.
4. Eine andere Datei anklicken → die Vorschau wird an Ort und Stelle ersetzt; der Baum bleibt angeheftet.
5. Mit der Anheftung im Tab-Titel lösen; erneut klicken (oder den Plugin-Tab wieder öffnen), um sie wiederherzustellen. Das ♥ öffnet „Info & Unterstützung“.

## Sicherheit und Datenschutz

- Schreibgeschützt: Das Plugin hat keine Schreibfähigkeit und ändert keine Dateiberechtigungen des Hosts.
- Das Plugin liest überhaupt keine Arbeitsbereichsdateien: Adressen werden an die Vorschau des Hosts übergeben, der seine üblichen Arbeitsbereichs- und Berechtigungsprüfungen anwendet.
- Es werden keine Daten gesammelt oder hochgeladen; Anheftungsstatus, die Erinnerung an den Vorschau-Bereich und der Dialogstatus liegen im lokalen `localStorage`.

## Kompatibilität

- Erfordert DSH `>= 0.2.2-rc.5`.
- Verwendet nur die öffentlichen APIs der rechten Seitenleiste des Hosts; es ersetzt keine Host-Oberfläche und beeinträchtigt keine anderen Plugins.

## Mitreden

QQ-Gruppe: **391528810** – scannen und beitreten.

[![QR-Code der LaravelAdmin-QQ-Gruppe](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Version 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). Der Abschnitt „Projekt unterstützen“ in der README enthält die Spenden-QR-Codes des Autors; die ♥-Schaltfläche in der Tab-Leiste des Baums öffnet denselben Dialog in DSH, in dem die QR-Codes direkt vergrößert werden.
