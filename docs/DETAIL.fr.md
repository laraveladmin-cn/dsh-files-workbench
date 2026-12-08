<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · **Français** · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Arborescence de fichiers épinglée à gauche, l’aperçu natif de DSH à droite](images/window.en.png)

**L’Atelier de fichiers de l’espace de travail** place une arborescence de fichiers « Fichiers de l’espace de travail » épinglée en permanence dans un onglet de la barre latérale droite de DSH. À son ouverture, elle active elle-même l’épinglage et divise la barre latérale en deux volets ; un clic sur un fichier l’ouvre dans l’aperçu de fichiers de DeepSeek Harness (rendu Markdown, coloration syntaxique, images, PDF, Office), et un clic sur un autre fichier remplace l’aperçu sur place. L’arborescence ne bouge jamais, le plugin ne dessine jamais sa propre visionneuse, et au plus deux volets par session sont utilisés.

## Fonctionnalités

- **Arborescence de fichiers épinglée** : l’arborescence native du répertoire de l’espace de travail sous forme d’onglet de page ; cliquer sur des fichiers ne la remplace jamais.
- **Épinglé à l’ouverture** : ouvrir l’onglet active l’épinglage et divise la barre latérale ; l’état d’épinglage est mémorisé par session.
- **Aperçu natif** : les fichiers sont rendus par les types d’aperçu de DeepSeek Harness, si bien que Markdown, code coloré, images, PDF et fichiers Office fonctionnent sans que le plugin ne lise ni ne convertisse quoi que ce soit.
- **Mises à jour sur place** : un onglet d’aperçu par volet — cliquer sur un autre fichier remplace son contenu au lieu d’empiler des onglets.
- **À propos & soutien** : le ♥ dans la barre d’onglets de l’arborescence affiche le groupe QQ, les QR codes de don, la version du plugin et les dépôts GitHub / Gitee ; les QR codes s’agrandissent dans DSH plutôt que d’ouvrir un onglet de navigateur.
- **Suit la langue de l’interface** : des textes pour 19 langues d’interface, y compris une mise en page RTL pour l’arabe.

## Utilisation

1. Ouvrir la barre latérale droite et cliquer sur **+** en haut ; le guide affiche la carte **Arborescence de fichiers épinglée**.
2. Cliquer dessus : l’onglet de l’arborescence s’ouvre, l’épinglage s’active et la barre latérale se divise en deux volets.
3. Cliquer sur un fichier dans l’arborescence → l’aperçu natif de DSH l’ouvre dans le volet de droite.
4. Cliquer sur un autre fichier → l’aperçu est remplacé sur place ; l’arborescence reste épinglée.
5. Désépingler avec l’épingle du titre de l’onglet ; cliquer à nouveau (ou rouvrir l’onglet du plugin) pour la restaurer. Le ♥ ouvre « À propos & soutien ».

## Sécurité et confidentialité

- Lecture seule : le plugin n’a aucune capacité d’écriture et ne modifie pas les permissions de fichiers de l’hôte.
- Le plugin ne lit pas du tout les fichiers de l’espace de travail : les adresses sont confiées à l’aperçu de l’hôte, qui applique ses vérifications habituelles de l’espace de travail et des permissions.
- Rien n’est collecté ni envoyé ; l’état d’épinglage, la mémoire du volet d’aperçu et l’état de la boîte de dialogue restent dans le `localStorage` local.

## Compatibilité

- Nécessite DSH `>= 0.2.2-rc.5`.
- Utilise uniquement les API publiques de la barre latérale droite de l’hôte ; ne remplace pas l’interface de l’hôte et n’interfère pas avec les autres plugins.

## Rejoindre la discussion

Groupe QQ : **391528810** — scannez pour rejoindre.

[![QR code du groupe QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Version 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). La section « Soutenir le projet » du README contient les QR codes de don de l’auteur ; le bouton ♥ de la barre d’onglets de l’arborescence ouvre la même boîte de dialogue dans DSH, où les QR codes s’agrandissent sur place.
