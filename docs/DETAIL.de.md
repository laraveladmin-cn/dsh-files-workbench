<!--LANG_SWITCH--> [简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · **Deutsch** · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Zwei Tabs: der Dateibaum des Arbeitsbereichs und die Codevorschau](images/split.en.png)

**Workbench für Arbeitsbereichsdateien** heftet in der rechten Seitenleiste von DSH einen Tab mit dem Dateibaum „Arbeitsbereichsdateien“ an und hält die Dateiinhalte in einem separaten Tab „Codevorschau“. Ein Klick auf eine Datei im Baum aktualisiert nur die Vorschau — der Tab des Baums wird nie ersetzt. Ein Klick auf das Pin-Symbol im Titel des Baum-Tabs teilt die Seitenleiste, sodass Baum und Vorschau nebeneinander bleiben. Schreibgeschützt, ohne zusätzliche Abhängigkeiten, mit 19 Oberflächensprachen.

## Funktionen

- **Angehefteter Dateibaum**: der native Verzeichnisbaum des Arbeitsbereichs als Seiten-Tab; Klicks auf Dateien ersetzen ihn nie.
- **Vorschau an Ort und Stelle**: Klicke Datei für Datei — derselbe Vorschau-Tab wird an Ort und Stelle aktualisiert, statt sich zu stapeln.
- **Pin = teilen**: ein Klick teilt die Seitenleiste und legt eine leere Vorschau in den zweiten Bereich; nach dem Lösen des Pins bleibt die Vorschau dort zur Wiederverwendung.
- **Konstruktionsbedingt schreibgeschützt**: keine Schreib-, Umbenennungs- oder Löschvorgänge; Lesezugriffe laufen über die `workspaceFiles`-Fähigkeit des Hosts und bleiben im Arbeitsbereich.
- **Folgt der Oberflächensprache**: Texte für 19 Oberflächensprachen, einschließlich Rechts-nach-links-Layout für Arabisch.

## Verwendung

1. Öffne die rechte Seitenleiste und klicke oben auf **+**; die Anleitung zeigt die Karten **Arbeitsbereichsdateien** und **Codevorschau**.
2. Klicke auf **Arbeitsbereichsdateien**, um den Baum zu öffnen, und dann auf eine beliebige Datei, um sie im Vorschau-Tab anzuzeigen.
3. Um beides nebeneinander anzuzeigen, klicke auf das Pin-Symbol links im Titel des Baum-Tabs; die Seitenleiste teilt sich, und weitere Dateiklicks öffnen im Vorschaubereich.

## Sicherheit und Datenschutz

- Schreibgeschützt: Das Plugin bietet keine Schreibfähigkeit an und ändert keine Dateiberechtigungen des Hosts.
- Lesezugriffe nutzen die sitzungsgebundene Host-Fähigkeit und lesen nie Inhalte außerhalb des Arbeitsbereichs.
- Es wird nichts erhoben oder hochgeladen; der Anheft-Status lebt nur im lokalen `localStorage`.

## Kompatibilität

- Erfordert DSH `>= 0.2.2-rc.5`.
- Nutzt nur die öffentlichen APIs der rechten Seitenleiste des Hosts; ersetzt die Host-Oberfläche nicht und beeinträchtigt andere Plugins nicht.

## Mach mit in der Diskussion

QQ-Gruppe: **391528810** — scannen und beitreten.

[![QR-Code der LaravelAdmin-QQ-Gruppe](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Wenn dir die Workbench hilft, enthält der Abschnitt „Unterstütze das Projekt“ im README die Spenden-QR-Codes des Autors; die ♥-Schaltfläche in der Titelleiste des Baum-Tabs öffnet dieselben Informationen direkt in DSH.
