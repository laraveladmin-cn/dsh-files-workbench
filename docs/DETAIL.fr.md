<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · [English](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.en.md) · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · **Français** · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Capture : arborescence de répertoires épinglée à gauche, aperçu de code natif de DSH à droite, un onglet par fichier par défaut](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.webp)

| ② Menu de l’arborescence | ③ Clic droit sur une sélection |
| --- | --- |
| ![Capture : le menu de l’arborescence avec Épingler, aperçu en nouvel onglet/sur place, affichage des fichiers cachés, sept commutateurs de fonctions et À propos & soutien](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.webp) | ![Capture : après sélection de code, le menu contextuel à trois entrées — Copier la sélection / Coller dans une nouvelle conversation / Coller dans la conversation récente](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.webp) |

| ④ La référence arrive dans la zone de saisie | ⑤ Aperçu par segments des fichiers surdimensionnés |
| --- | --- |
| ![Capture : la référence au code apparaît sous forme de pastille dans la zone de saisie — brouillon seulement, jamais envoyée automatiquement](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.webp) | ![Capture : aperçu par segments d’un fichier surdimensionné, seulement 256 Kio par segment, avec segment précédent / suivant / aller à l’octet / copier ce segment](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.webp) |

**Atelier de fichiers de l’espace de travail** n’est pas un navigateur de fichiers de plus : il enrichit la page « Fichiers » de DeepSeek Harness elle-même. Il ajoute une seule **icône d’arborescence de l’espace de travail** dans son en-tête, dont le menu contient cinq entrées : Épingler, Nouvel onglet par fichier, Aperçu sur place, Afficher les fichiers et dossiers cachés et À propos & soutien (les deux entrées d’aperçu n’apparaissent que lorsque l’arborescence est épinglée). Ouvrir l’arborescence allume l’épingle et divise la barre latérale droite en deux volets ; un clic sur un fichier le confie à l’aperçu natif de DSH. Par défaut, chaque fichier s’ouvre dans un nouvel onglet d’aperçu, comme dans un éditeur ; un clic permet de revenir à un seul onglet avec remplacement sur place. Chemin, actualiser, recherche et menu VS Code restent intacts.

## Fonctionnalités

- **Aperçu JSON (repli et JSON5, activé par défaut)** : `.json`/`.jsonc`/`.json5` s’ouvrent dans un arbre JSON pliable (racine déployée, conteneurs imbriqués repliés, tout déplier/replier) ; basculez vers la source pour la coloration JSON5 ; le JSON strict propose un repli JSON5 ; recherche, sélection et actualisation automatique prises en charge ; désactivable dans le menu.
- **Aperçu du code pliable (activé par défaut)**: les fichiers JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, modèles Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML et Vue s’ouvrent directement dans l’aperçu existant avec repli/dépli ; la vue HTML rendue de l’hôte reste disponible via « Ouvrir avec » ; Blade replie les directives de bloc comme `@if`, `@foreach` et `@section`. Désactivable via l’interrupteur « Pliage du code » du menu.
- **Page native, enrichie** : la page Fichiers n’est ni remplacée ni redessinée — une seule icône d’entrée et son menu sont injectés ; la ligne **Épingler** affiche à droite l’état « Épinglé / Non épinglé ».
- **Épinglée à l’ouverture** : dès que l’onglet de l’arborescence apparaît, l’épingle s’allume et la barre latérale se divise (arborescence à gauche, aperçu à droite) ; l’état est mémorisé par session et un désépinglage manuel n’est pas réactivé silencieusement.
- **Aperçu natif** : le rendu Markdown, la coloration syntaxique, les images / PDF / Office utilisent tous les types d’aperçu de l’hôte ; le plugin ne lit ni ne convertit aucun contenu de fichier.
- **Nouvel onglet par défaut, comme dans un éditeur** : chaque fichier cliqué ouvre un nouvel onglet d’aperçu et conserve les onglets déjà ouverts ; cliquer sur un fichier ouvert le met simplement au premier plan. La page préremplie par l’hôte n’est reprise que par le premier aperçu.
- **Remplacement sur place à la demande** : dans le menu de l’icône, choisir **Aperçu sur place** pour revenir à un seul onglet d’aperçu qui échange son contenu (les deux entrées sont indépendantes et une coche indique le mode courant ; elles ne comptent que lorsque l’arborescence est épinglée) ; dans ce mode, ⌘/Ctrl-clic ouvre toujours un nouvel onglet. Le mode est mémorisé par session.
- **Toujours efficace après un rechargement** : après un rafraîchissement ou un redémarrage, l’hôte restaure les deux volets alors que la mémoire du plugin est vide ; le plugin adopte le volet déjà dessiné sur la page (lecture de la structure de la page uniquement, jamais du stockage de disposition de l’hôte), pour que les clics y arrivent toujours, et il resépare les volets s’ils ont été fusionnés.
- **Les liens du chat arrivent dans le volet d’aperçu** : une fois épinglé, ouvrir un fichier depuis une conversation IA (y compris une référence à un numéro de ligne) l’ouvre directement dans le volet d’aperçu, au lieu de le faire apparaître brièvement dans le volet de l’arborescence avant de le déplacer ; s’il n’existe qu’un seul volet, le plugin le divise et ouvre le fichier directement dans le nouveau volet. Les liens web d’une conversation (HTTP/HTTPS, ouverts par l’hôte dans un onglet du navigateur) arrivent eux aussi dans le volet d’aperçu sans recouvrir l’arborescence épinglée à gauche.
- **Afficher les fichiers et dossiers cachés** : une fois coché dans le menu, l’arborescence affiche aussitôt les fichiers et dossiers cachés commençant par un point, comme `.git`, `.trae` et `.DS_Store`, et décocher les masque aussitôt ; c’est le même choix que le bouton en forme d’œil de l’hôte dans la barre de recherche (mémorisé par espace de travail et conservé après rechargement), si bien que la coche du menu correspond toujours à l’interrupteur de l’hôte.
- **Révélation en un clic** : une fois épinglé, l’en-tête de l’aperçu propose un bouton viseur ; un clic déploie l’arborescence épinglée jusqu’à ce fichier, la fait défiler pour la rendre visible et surligne toute la ligne. Les dossiers repliés s’ouvrent niveau par niveau, et le désépinglage masque le bouton.
- **Actions sur la sélection** : sélectionnez du texte dans l’aperçu puis faites un clic droit — **Copier la sélection**, **Coller dans une nouvelle conversation** et **Coller dans la conversation récente** (brouillon uniquement, jamais envoyé automatiquement) ; les aperçus de code et de texte brut citent la plage exacte de lignes et de colonnes, les aperçus Markdown, PDF et Office citent le chemin du fichier (et la plage de pages pour PDF/Office) sans inventer de numéros de ligne, et l’**aperçu segmenté** des fichiers hors limite ne prend que son texte visible (sans numéros de gouttière, sans faux sauts de ligne sur les coupures dures). **Excel / CSV / TSV** sont dessinés sur un canevas sans sélection DOM : sélectionnez les cellules, appuyez sur **⌘/Ctrl+C**, puis collez la plage copiée depuis le groupe d’actions de l’en-tête sous forme de citation encadrée `tsv` ; sans copie récente, seul le chemin est cité. HTML (iframe isolée) et les images restent en référence chemin seul, et l’aperçu HTML par défaut ne transmet pas la sélection à la conversation ; pour les pages web, l’extension communautaire **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) est recommandée.
- **À propos & soutien** : le dernier élément du menu de l’icône ouvre une boîte de dialogue qui indique le plugin auquel elle se rapporte, avec le groupe QQ, les QR codes de don Alipay / WeChat, la version du plugin et les dépôts GitHub / Gitee ; **Détails de l'extension ›** en bas ouvre la page de ce plugin dans la gestion des plugins de DSH, où il peut être activé, désactivé ou configuré ; les QR codes s’agrandissent proportionnellement dans DSH au lieu d’ouvrir un navigateur.
- **19 langues d’interface**, selon la langue de DSH, y compris l’arabe (RTL) ; l’artefact publié est un unique `client.js` — aucune étape de compilation, aucune dépendance d’exécution supplémentaire.

## Installation

- **Boutique de plugins** : rechercher `dsh-files-workbench` dans la boutique de plugins de DSH, puis l’activer dans la liste **Plugins**.
- **CLI** : `dsh plugin --profile <profile> add dsh-files-workbench` (n’importe quel profil ; redémarrer DSH ensuite).
- **Répertoire local** : DSH → **Plugins** → **Ajouter un plugin** → choisir ce dépôt ; ou laisser un agent appeler `install_bundle` de `plugin_manager` avec ce dossier.
- Redémarrer DSH (macOS `Cmd+Q`, puis rouvrir) ou rafraîchir la page (`Cmd+R`) après l’installation ou la mise à jour pour que le nouveau bundle client se charge.

## Utilisation

1. Ouvrir la barre latérale droite, cliquer sur **+** et choisir la carte native **Fichiers de l’espace de travail** de la page de guide (le plugin n’ajoute aucune carte propre).
2. L’épingle s’allume automatiquement et la barre latérale droite se divise en deux volets (si deux volets existent déjà ou s’il n’y a pas de place, les règles de placement de l’hôte s’appliquent).
3. Cliquer sur un fichier de l’arborescence → il s’ouvre dans l’aperçu natif de DSH (dans un nouvel onglet d’aperçu par défaut).
4. Cliquer sur un autre fichier → un nouvel onglet s’ouvre et les précédents restent ; cliquer sur un fichier ouvert le met simplement au premier plan. Pour revenir à un seul onglet d’aperçu avec remplacement sur place, ouvrir le menu de l’**icône d’arborescence de l’espace de travail** et choisir **Aperçu sur place** (dans ce mode, ⌘/Ctrl-clic ouvre toujours un nouvel onglet). Choisir **Nouvel onglet par fichier** pour revenir en arrière.
5. Une fois épinglé, cliquer sur le bouton viseur de l’en-tête de l’aperçu pour déployer l’arborescence épinglée jusqu’à ce fichier et surligner toute la ligne (les dossiers repliés s’ouvrent niveau par niveau).
6. Pour voir aussi les fichiers cachés : ouvrez le menu de l’**icône d’arborescence de l’espace de travail** et cochez **Afficher les fichiers et dossiers cachés** ; l’arborescence affiche aussitôt les fichiers et dossiers cachés commençant par un point. Décochez pour rétablir le filtre.
7. Choisir **Épingler** dans le menu (il affiche « Épinglé » à droite) pour rendre le contrôle à l’hôte ; le choisir à nouveau pour réépingler. Le dernier élément du menu — **À propos & soutien** — ouvre la boîte de dialogue de retour d’information.

## Sécurité et confidentialité

- Lecture seule : le plugin n’a aucun droit d’écriture et ne modifie jamais les permissions de fichiers de l’hôte.
- Il ne lit jamais le contenu des fichiers : il ne transmet que des adresses de fichiers à l’aperçu natif, qui conserve les vérifications d’espace de travail et de permissions de l’hôte.
- Aucune donnée n’est collectée ni envoyée ; l’état de l’épingle et la mémoire du mode d’aperçu ne vivent que dans le `localStorage` local.

## Compatibilité

- Nécessite DSH `>= 0.2.2-rc.5`.
- **Plateforme** : fonctionne sur macOS, Windows et Linux partout où DSH s’exécute. Le plugin est du JavaScript côté client pur : aucun module natif, aucun code spécifique à un système d’exploitation et aucune dépendance d’exécution supplémentaire (raccourcis : ⌘ sur macOS, Ctrl sur Windows et Linux).
- N’utilise que les API publiques de la barre latérale droite ; ne remplace pas l’interface de l’hôte et n’interfère pas avec les autres plugins.

## Rejoindre la discussion

Groupe QQ : **391528810** — scannez pour le rejoindre.

Version 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). La section « Soutenir le projet » du README contient les codes de don de l’auteur ; **À propos & soutien** dans le menu de l’icône de l’en-tête de la page Fichiers ouvre la même boîte de dialogue dans DSH, où les QR codes peuvent être agrandis sur place. « Détails de l'extension › » en bas de la boîte de dialogue ouvre la page de ce plugin dans la gestion des plugins de DSH, où il peut être activé, désactivé ou configuré.

## Soutien

| À propos & soutien | QR code agrandi dans l’application |
| --- | --- |
| ![Boîte de dialogue « À propos & soutien »](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![QR code agrandi](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![QR code du groupe QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![QR code Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![QR code WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
