# Atelier de fichiers de l’espace de travail · dsh-files-workbench

**Il ne redessine pas la page « Fichiers » de DeepSeek Harness : il ajoute une seule icône dans l’en-tête de cette page. Son menu contient cinq éléments : Épingler, Nouvel onglet par fichier, Aperçu sur place, Afficher les fichiers et dossiers cachés et À propos & soutien (les deux lignes d’aperçu n’apparaissent que lorsque l’arborescence est épinglée). Ouvrir l’arborescence l’épingle et divise automatiquement la barre latérale droite ; un clic sur un fichier le confie à l’aperçu natif de DSH — par défaut, chaque fichier s’ouvre dans un nouvel onglet, comme dans un éditeur, avec un clic pour revenir au remplacement sur place. L’arborescence ne bouge jamais et le rendu Markdown, la coloration syntaxique, les images, les PDF et les aperçus Office restent natifs.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · **Français** · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.24.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## Ce que cela résout

Sur la page Fichiers native de DSH, l’arborescence laisse sa place à l’aperçu, puis le clic suivant le remplace. Garder « l’arborescence épinglée d’un côté, l’aperçu natif qui suit de l’autre » exige un stationnement manuel et le clic suivant défait tout.

Ce plugin comble ce manque sans rien remplacer :

- **Aperçu JSON (repli et JSON5, activé par défaut)** : `.json`/`.jsonc`/`.json5` s’ouvrent dans un arbre JSON pliable (racine déployée, conteneurs imbriqués repliés, tout déplier/replier) ; basculez vers la source pour la coloration JSON5 ; le JSON strict propose un repli JSON5 ; recherche, sélection et actualisation automatique prises en charge ; désactivable dans le menu.
- **Coloration des fichiers de configuration (activée par défaut)** : les modèles `.env.*` tels que `.env.example`, `.env.local` et `.env.production`, ainsi que `.gitignore` / `.gitignore.example`, s’ouvrent dans une vue en lecture seule avec coloration (commentaires, clés, `=`, valeurs, guillemets et `export` ; commentaires, négation `!`, dossier `/`, globs et échappements) ; `.env` conserve l’aperçu de l’hôte et les noms `*.example` inconnus comme `config.example` restent en texte brut ; désactivable via la ligne **Coloration des fichiers de configuration** du menu.
- **Gestion des fichiers (activée par défaut)** : le menu contextuel des fichiers/dossiers de l’arborescence ajoute **Rechercher dans les fichiers…**, **Remplacer dans les fichiers…** (dossiers) ainsi que **Renommer…**, **Supprimer…** (fichiers et dossiers). La recherche parcourt le dossier choisi récursivement et ignore par défaut les dossiers de dépendances/build courants et `.gitignore` (les éléments ignorés et masqués peuvent être affichés), prend en charge casse, mot entier, regex et globs d’inclusion/exclusion, regroupe par fichier et saute à la ligne de l’aperçu ; le remplacement prévisualise d’abord les fichiers concernés, protège chaque fichier par version et conserve les fins de ligne/BOM ; la suppression envoie par défaut à la corbeille du système et ne demande une suppression définitive confirmée que si la corbeille est indisponible ; renommer/supprimer synchronise les onglets d’aperçu ouverts. L’interrupteur **Gestion des fichiers** du menu désactive toute la fonction.
- **Aperçu du code pliable (activé par défaut)**: les fichiers JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, modèles Blade (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML et Vue s’ouvrent directement dans l’aperçu existant avec repli/dépli ; la vue HTML rendue de l’hôte reste disponible via « Ouvrir avec » ; Blade replie les directives de bloc comme `@if`, `@foreach` et `@section`. Désactivable via l’interrupteur « Pliage du code » du menu.
- **Page native, enrichie** : chemin, actualiser, recherche et menu VS Code restent exactement à leur place ; la seule addition est une **icône d’arborescence de l’espace de travail** à droite de cet en-tête. Elle ouvre un menu à cinq entrées : **Épingler** (avec l’état « Épinglé / Non épinglé » à droite), **Nouvel onglet par fichier**, **Aperçu sur place** (les deux entrées d’aperçu affichent une coche pour le mode courant et n’apparaissent que lorsque l’arborescence est épinglée), **Afficher les fichiers et dossiers cachés** (l’arborescence affiche alors aussi les entrées cachées), un séparateur, et **À propos & soutien**. Choisir une entrée laisse le menu ouvert, pour enchaîner plusieurs réglages.
- **Épinglée à l’ouverture** : dès que l’onglet de l’arborescence apparaît, l’épingle s’allume et la barre latérale droite se divise en deux volets — arborescence à gauche, aperçu à droite. L’état de l’épingle est mémorisé par session, et un désépinglage manuel n’est pas réactivé silencieusement.
- **Aperçu natif** : le contenu des fichiers est rendu par les types d’aperçu de DSH lui-même (Markdown, coloration syntaxique, images, PDF, Office…). Le plugin ne lit jamais un fichier, ne convertit aucun contenu et ne demande aucun droit d’écriture.
- **Nouvel onglet par défaut, comme dans un éditeur** : chaque clic sur un fichier ouvre un nouvel onglet dans le volet d’aperçu et conserve les précédents ; cliquer sur un fichier déjà ouvert ne fait que focaliser son onglet. La page par défaut fournie par l’hôte lors de la division n’est reprise que par le premier aperçu.
- **Remplacement sur place à la demande** : choisir **Aperçu sur place** dans le menu de l’icône pour retrouver l’ancien comportement — un seul onglet d’aperçu par volet, et cliquer sur un autre fichier échange son contenu. Dans ce mode, **⌘/Ctrl-clic** ouvre toujours un nouvel onglet. Le mode est mémorisé par session et survit aux redémarrages.
- **Afficher les fichiers et dossiers cachés** : cochez **Afficher les fichiers et dossiers cachés** dans le menu et l’arborescence affiche aussitôt les fichiers et dossiers cachés commençant par un point, comme `.git`, `.trae` et `.DS_Store` ; décocher les masque de nouveau. C’est le même choix que celui modifié par le bouton en forme d’œil de l’hôte dans la barre de recherche, mémorisé par espace de travail et conservé après un rechargement : la coche du menu correspond donc toujours à cet interrupteur.
- **Toujours efficace après un rechargement** : après un rafraîchissement de la page ou un redémarrage de DSH, l’hôte restaure la disposition à deux volets tandis que la mémoire du plugin est vide. Avant d’ouvrir un fichier, le plugin adopte le volet d’aperçu déjà dessiné par l’hôte (lecture de la structure de la page uniquement, jamais du stockage de disposition de l’hôte), pour que les clics arrivent toujours dans ce volet ; si les volets ont été fusionnés, le clic suivant les resépare.
- **Les liens de chat arrivent dans le volet d’aperçu** : lorsque l’arborescence est épinglée, l’ouverture d’un fichier depuis une conversation avec l’IA (y compris une référence avec numéro de ligne) arrive directement dans le volet d’aperçu au lieu d’apparaître d’abord brièvement dans le volet de l’arborescence ; s’il n’existe qu’un seul volet, le plugin le divise et ouvre le fichier directement dans le nouveau volet. Les **liens web** d’une conversation (HTTP/HTTPS, ouverts par l’hôte dans un onglet du navigateur) arrivent eux aussi dans le volet d’aperçu sans recouvrir l’arborescence épinglée à gauche.
- **Actions sur la sélection** : sélectionnez du texte dans l’aperçu puis faites un clic droit — **Copier la sélection**, **Coller dans une nouvelle conversation** et **Coller dans la conversation récente**, une liste plate de trois lignes (sans sous-menu). L’ajout écrit le chemin du fichier, la plage sélectionnée et le texte dans la zone de saisie de la conversation cible (brouillon uniquement, jamais envoyé) puis bascule sur cette conversation. Les aperçus de code et de texte brut citent la plage exacte de lignes et de colonnes ; les aperçus Markdown, PDF et Office citent le chemin du fichier (et la plage de pages pour PDF/Office) sans inventer de numéros de ligne, et l’**aperçu segmenté** des fichiers trop volumineux ne cite que son texte visible (sans numéros de gouttière, sans faux sauts de ligne sur les coupures dures). **Excel / CSV / TSV** sont dessinés sur un canevas sans sélection DOM : sélectionnez les cellules, appuyez sur **⌘/Ctrl+C**, puis utilisez le groupe d’actions de l’en-tête de l’aperçu pour coller la plage copiée sous forme de citation encadrée `tsv` ; sans copie récente, seul le chemin du fichier est cité. Les aperçus d’images et de fichiers binaires ne citent toujours que le chemin. Pour les pages web, installez l’extension communautaire **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) afin de parcourir les pages et d’en citer les sélections ; les fichiers `.html` locaux peuvent passer par **Ouvrir avec › Code/Texte brut** pour des citations exactes de ligne et de colonne.
- **Révélation en un clic** : lorsque l’arborescence est épinglée, l’en-tête de l’aperçu gagne un bouton réticule. Un clic déploie l’arborescence épinglée jusqu’à ce fichier, la fait défiler jusqu’à le rendre visible et met toute la ligne en surbrillance. Les dossiers repliés s’ouvrent niveau par niveau, la surbrillance suit lorsqu’un autre fichier est affiché dans l’aperçu, et le désépinglage masque le bouton.
- **À propos & soutien** : le dernier élément du menu de l’icône ouvre une boîte de dialogue intégrée qui indique le plugin auquel elle se rapporte (« Atelier de fichiers de l’espace de travail »), avec le groupe QQ **391528810**, les QR codes de don de l’auteur, la version du plugin et les dépôts GitHub / Gitee ; **Détails de l'extension ›** en bas ouvre la page de ce plugin dans la gestion des plugins de DSH, où il peut être activé, désactivé ou configuré ; cliquer sur un QR code l’agrandit dans DSH au lieu d’ouvrir un navigateur.
- **19 langues d’interface** : les textes suivent la langue de DSH en direct. L’artefact publié est un unique `dist/client.js` — aucune étape de compilation, aucune dépendance d’exécution supplémentaire, JavaScript pur.

## Captures d’écran

![Capture : arborescence de répertoires épinglée à gauche, aperçu de code natif de DSH à droite, un onglet par fichier par défaut](../images/preview-pinned.en.webp)

| ② Menu de l’arborescence | ③ Clic droit sur une sélection |
| --- | --- |
| ![Capture : le menu de l’arborescence avec Épingler, aperçu en nouvel onglet/sur place, affichage des fichiers cachés, sept commutateurs de fonctions et À propos & soutien](../images/preview-menu.en.webp) | ![Capture : après sélection de code, le menu contextuel à trois entrées — Copier la sélection / Coller dans une nouvelle conversation / Coller dans la conversation récente](../images/preview-selection.en.webp) |

| ④ La référence arrive dans la zone de saisie | ⑤ Aperçu par segments des fichiers surdimensionnés |
| --- | --- |
| ![Capture : la référence au code apparaît sous forme de pastille dans la zone de saisie — brouillon seulement, jamais envoyée automatiquement](../images/preview-chat.en.webp) | ![Capture : aperçu par segments d’un fichier surdimensionné, seulement 256 Kio par segment, avec segment précédent / suivant / aller à l’octet / copier ce segment](../images/preview-segmented.en.webp) |

**Comment l’ouvrir**

| ① Ouvrir la barre latérale droite | ② Choisir « Fichiers de l’espace de travail » |
| --- | --- |
| ![Cliquer sur l’icône « Ouvrir la barre latérale droite » en haut à droite de la session](../images/open.en.png) | ![Choisir la carte native « Fichiers de l’espace de travail » sur la page « Démarrer » ; l’arborescence s’épingle d’elle-même et divise la barre latérale](../images/guide.en.png) |

## Installation

- **Boutique de plugins / npm** : rechercher `dsh-files-workbench` dans la boutique de plugins DSH, ou exécuter `dsh plugin --profile <profile> add dsh-files-workbench` pour n’importe quel profil, puis l’activer.
- **Répertoire local** : DSH **Plugins** → **Ajouter un plugin** → choisir ce répertoire du dépôt ; ou laisser l’agent exécuter `plugin_manager` `install_bundle` avec le chemin absolu de ce répertoire.
- **Redémarrer DSH** (macOS `Cmd+Q`, puis rouvrir) ou recharger la page (`Cmd+R`) pour que le nouveau bundle client soit chargé.

Désinstallation : retirer le plugin de la liste **Plugins**, ou `plugin_manager` `remove_bundle`.

## Utilisation

1. Ouvrir la barre latérale droite, cliquer sur **+** en haut, puis sur la carte native **Fichiers de l’espace de travail** de la page de guide (le plugin n’ajoute aucune carte propre ; il ne fait qu’enrichir cette page native).
2. L’arborescence s’ouvre, son épingle s’allume automatiquement et la barre latérale droite se divise en deux volets (si deux volets existent déjà ou s’il n’y a pas de place, les règles de placement de l’hôte s’appliquent et l’épingle reste active).
3. Cliquer sur un fichier de l’arborescence → l’aperçu natif s’ouvre dans l’autre volet (par défaut dans un nouvel onglet d’aperçu).
4. Cliquer sur un autre fichier → un nouvel onglet s’ouvre et tous les onglets précédents restent ; cliquer sur un fichier déjà ouvert ne fait que le focaliser. Pour revenir à « un seul onglet avec remplacement sur place », ouvrir le menu de l’**icône d’arborescence de l’espace de travail** et choisir **Aperçu sur place** (les deux entrées affichent le mode courant par une coche ; dans ce mode, ⌘/Ctrl-clic ouvre toujours un nouvel onglet). Choisir **Nouvel onglet par fichier** pour revenir en arrière.
5. Lorsque l’arborescence est épinglée, l’en-tête de l’aperçu affiche un bouton réticule : un clic déploie l’arborescence jusqu’au fichier en cours d’aperçu, la fait défiler jusqu’à le rendre visible et met toute la ligne en surbrillance (les dossiers repliés s’ouvrent niveau par niveau).
6. Pour voir aussi les fichiers cachés : ouvrez le menu de l’**icône d’arborescence de l’espace de travail** et cochez **Afficher les fichiers et dossiers cachés** ; l’arborescence affiche aussitôt les fichiers et dossiers cachés commençant par un point. Décochez pour rétablir le filtre.
7. Envie de retrouver le comportement de l’hôte ? Choisir **Épingler** dans le menu (il affiche « Épinglé » à droite) pour désépingler ; le choisir à nouveau pour réépingler.
8. Retour, don ou QR codes : **À propos & soutien**, le dernier élément du menu.

## Rapport à la page « Fichiers » native

- **Une amélioration, pas un remplacement** : aucun type de page propre, aucun aperçu dessiné par le plugin, aucune logique de lecture de fichiers.
- La seule addition visuelle est constituée de l’unique icône et de son menu dans l’en-tête de la page native ; l’épinglage ne fait qu’organiser la disposition et le désépinglage rend le contrôle à l’hôte.
- Il ne prend pas en charge d’autres onglets, ne lit pas le DOM d’autres plugins et ne modifie ni les permissions de l’hôte ni les limites de l’espace de travail.

## Fonctionnement (pour les contributeurs)

- Un unique bouton d’entrée est injecté dans l’en-tête de la page Fichiers native via `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — ce slot est déclaré par le paquet files natif dans `FilesBody` et fournit l’`absolutePath` par session. Le bouton ouvre un menu que le plugin dessine lui-même (`role="menu"` + `menuitemcheckbox` / `menuitem`).
- L’état de l’épingle vit uniquement dans `localStorage` (par session) ; ouvrir la page Fichiers épingle automatiquement une fois, un désépinglage manuel n’est pas réactivé, et la ligne **Épingler** expose son état via `aria-checked` ainsi que le libellé « Épinglé / Non épinglé ».
- Lorsque l’arborescence est épinglée, le plugin intercepte les clics sur les lignes de fichiers de la page Fichiers native en phase de capture (les lignes de répertoire, l’état non épinglé et tous les autres clics ne sont pas touchés), résout l’adresse `dsh-resource://file/session/<sid>/<path>` et appelle directement `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` dans le volet d’aperçu, afin que le volet de l’arborescence ne clignote jamais. Quand un clic n’est pas intercepté (par exemple lorsque l’hôte ouvre un fichier par programmation), le plugin bascule sur la voie d’observation : il retrouve l’onglet de l’hôte dans l’instantané `ctx.sidebarRight.openTabs`, le rouvre avec `openResource(..., { replaceTab })` dans le volet épinglé et ferme la copie de l’hôte dans un `setTimeout` — modifier la disposition dans la même notification fait planter la surface.
- Après un rechargement ou un redémarrage, les deux volets sont la restauration propre à l’hôte alors que la mémoire du plugin est vide : avant d’ouvrir un fichier, le plugin adopte le volet déjà dessiné sur la page avec `adoptPreviewPane` (lecture de la structure de la page uniquement, jamais du stockage `dsh.sidebar-right.v1.*`) et enregistre ses onglets existants dans `opened` ; si les volets ont été fusionnés, il les resépare.
- Afficher les fichiers et dossiers cachés : l’arborescence et son filtre d’entrées cachées appartiennent à l’hôte, dont le bouton en forme d’œil se trouve dans la barre de recherche (`[data-files-show-hidden]`) et dont le choix est stocké dans le `dsh.sidebar-files.workspace-search.v1` de l’hôte (par espace de travail). Le plugin n’en garde aucune copie : la ligne du menu ne fait que **transmettre** un clic — ouvrir la barre de recherche si elle est fermée, presser l’œil, puis la refermer dans la même tâche, sans peindre d’état intermédiaire. La coche est lue depuis `aria-pressed` de l’œil ou, s’il n’est pas dans le DOM, depuis la préférence d’espace de travail enregistrée par l’hôte ; un hôte dépourvu de cet interrupteur laisse la ligne sans effet, sans erreur.
- Mode d’aperçu : `localStorage` stocke `modes[sessionId]` par session (la valeur par défaut `tabs` n’est jamais écrite). En mode `tabs`, le plugin mémorise les onglets d’aperçu qu’il a ouverts (`opened`, plafonné à 64) afin de ne focaliser que ses propres onglets ; en mode `replace`, il pointe `replaceTab` vers l’onglet d’aperçu courant de ce volet pour le remplacement sur place. Les deux lignes de mode n’apparaissent que lorsque l’arborescence est épinglée et laissent le menu ouvert lorsqu’on les choisit.
- La division utilise `ctx.sidebarRight.split()` et retire l’onglet initial via un diff d’`openTabs` ; l’hôte autorise au plus deux volets, le plugin retombe donc sur le placement natif quand il n’y a pas de place.
- Seules des API publiques de l’hôte sont utilisées (injection de `slot`, `openResource` / `split` / `close` / `openTabs` / `mounted`) ; aucun contenu de fichier n’est lu et `remote.workspaceFiles` n’est pas nécessaire.

## Documentation

- [Index de la documentation](../README.md) : point d’entrée vers les documents d’exigences, d’implémentation et de publication
- [Exigences](../需求文档.md) · [Journal d’implémentation](../实现记录.md) : contrat de comportement, critères d’acceptation et preuves de test
- [Page de détail du plugin](../DETAIL.fr.md) · [Journal des modifications](../../CHANGELOG.md) · [LICENCE](../../LICENSE)

## Rejoindre la discussion

Groupe QQ : **391528810** — scannez pour le rejoindre ; questions, suggestions ou simple envie de parler des plugins DSH, tout le monde est bienvenu.

[![QR code du groupe QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Soutenir le projet

Si l’Atelier de fichiers de l’espace de travail vous aide, vous pouvez offrir un café à l’auteur. Les dons sont volontaires et ne changent jamais la licence, les fonctionnalités ou les mises à jour.

| Alipay | WeChat Pay |
| --- | --- |
| [![QR code Alipay](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![QR code WeChat Pay](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

| À propos & soutien | QR code agrandi dans l’application |
| --- | --- |
| ![Boîte de dialogue « À propos & soutien »](../images/support.en.png) | ![QR code agrandi](../images/zoom.en.png) |

La même entrée existe dans le plugin : l’icône de l’en-tête de la page Fichiers → **À propos & soutien** dans son menu, avec la version, le QR code du groupe QQ et les codes de don ; un QR code est agrandi dans DSH plutôt que d’ouvrir un navigateur.

## Licence

MIT © 2026 zhangshiping
