<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · **Français** · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![L’en-tête de la page Fichiers native reçoit l’épingle et l’icône de soutien ; le volet droit est l’aperçu natif de DSH](images/window.en.png)

**Atelier de fichiers de l’espace de travail** n’est pas un navigateur de fichiers de plus : il enrichit la page « Fichiers » de DeepSeek Harness elle-même. Il ajoute seulement deux icônes dans son en-tête — **📌 épingler** et **♥ à propos & soutien**. Ouvrir l’arborescence allume l’épingle et divise la barre latérale droite en deux volets ; un clic sur un fichier le confie à l’aperçu natif de DSH, et un clic sur un autre fichier remplace le contenu dans le même onglet. Chemin, actualiser, recherche et menu VS Code restent intacts.

## Fonctionnalités

- **Page native, enrichie** : la page Fichiers n’est ni remplacée ni redessinée — seules deux icônes sont injectées.
- **Épinglée à l’ouverture** : dès que l’onglet de l’arborescence apparaît, l’épingle s’allume et la barre latérale se divise (arborescence à gauche, aperçu à droite) ; l’état est mémorisé par session.
- **Aperçu natif** : le rendu Markdown, la coloration syntaxique, les images / PDF / Office utilisent tous les types d’aperçu de l’hôte ; le plugin ne lit ni ne convertit aucun contenu de fichier.
- **Remplacement sur place** : chaque volet conserve un onglet d’aperçu, si bien que changer de fichier échange son contenu sans empiler les onglets ni déplacer l’arborescence.
- **Révélation en un clic** : une fois épinglé, l’en-tête de l’aperçu propose un bouton viseur ; un clic déploie l’arborescence épinglée jusqu’à ce fichier, la fait défiler pour la rendre visible et surligne toute la ligne. Les dossiers repliés s’ouvrent niveau par niveau, et le désépinglage masque le bouton.
- **À propos & soutien** : ♥ ouvre une boîte de dialogue qui indique le plugin auquel elle se rapporte (« Atelier de fichiers de l’espace de travail »), avec le groupe QQ, les QR codes de don Alipay / WeChat, la version du plugin et les dépôts GitHub / Gitee ; **Détails de l'extension ›** en bas ouvre la page de ce plugin dans la gestion des plugins de DSH, où il peut être activé, désactivé ou configuré ; les QR codes s’agrandissent dans DSH au lieu d’ouvrir un navigateur.
- **19 langues d’interface**, selon la langue de DSH, y compris l’arabe (RTL) ; aucune étape de compilation, aucune dépendance supplémentaire.

## Utilisation

1. Ouvrir la barre latérale droite, cliquer sur **+** et choisir la carte **Arborescence de fichiers épinglée** de la page de guide.
2. L’épingle s’allume automatiquement et la barre latérale droite se divise en deux volets (si deux volets existent déjà ou s’il n’y a pas de place, les règles de placement de l’hôte s’appliquent).
3. Cliquer sur un fichier de l’arborescence → il s’ouvre dans l’aperçu natif de DSH.
4. Cliquer sur un autre fichier → l’aperçu est remplacé sur place et l’arborescence reste épinglée.
5. Une fois épinglé, cliquer sur le bouton viseur de l’en-tête de l’aperçu pour déployer l’arborescence épinglée jusqu’à ce fichier et surligner toute la ligne (les dossiers repliés s’ouvrent niveau par niveau).
6. Cliquer sur l’épingle pour désépingler et retrouver le comportement de l’hôte ; cliquer à nouveau pour réépingler. ♥ ouvre « À propos & soutien ».

## Sécurité et confidentialité

- Lecture seule : le plugin n’a aucun droit d’écriture et ne modifie jamais les permissions de fichiers de l’hôte.
- Il ne lit jamais le contenu des fichiers : il ne transmet que des adresses de fichiers à l’aperçu natif, qui conserve les vérifications d’espace de travail et de permissions de l’hôte.
- Aucune donnée n’est collectée ni envoyée ; l’état de l’épingle et la mémoire du volet d’aperçu ne vivent que dans le `localStorage` local.

## Compatibilité

- Nécessite DSH `>= 0.2.2-rc.5`.
- N’utilise que les API publiques de la barre latérale droite ; ne remplace pas l’interface de l’hôte et n’interfère pas avec les autres plugins.

## Rejoindre la discussion

Groupe QQ : **391528810** — scannez pour le rejoindre.

[![QR code du groupe QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Version 0.7.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). La section « Soutenir le projet » du README contient les codes de don de l’auteur ; ♥ dans l’en-tête de la page Fichiers ouvre la même boîte de dialogue dans DSH, où les QR codes peuvent être agrandis sur place. « Détails de l'extension › » en bas de la boîte de dialogue ouvre la page de ce plugin dans la gestion des plugins de DSH, où il peut être activé, désactivé ou configuré.
