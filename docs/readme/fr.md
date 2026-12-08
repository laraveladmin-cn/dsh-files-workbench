# Atelier de fichiers de l’espace de travail · dsh-files-workbench

**Il ne redessine pas la page « Fichiers » de DeepSeek Harness : il ajoute deux icônes dans l’en-tête de cette page — 📌 épingler et ♥ à propos & soutien. Ouvrir l’arborescence l’épingle et divise automatiquement la barre latérale droite ; un clic sur un fichier le confie à l’aperçu natif de DSH, et le clic suivant remplace le contenu sur place — l’arborescence ne bouge jamais et le rendu Markdown, la coloration syntaxique, les images, les PDF et les aperçus Office restent natifs.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · **Français** · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.7.0 · DSH `>= 0.2.2-rc.5` · MIT

## Ce que cela résout

Sur la page Fichiers native de DSH, l’arborescence laisse sa place à l’aperçu, puis le clic suivant le remplace. Garder « l’arborescence épinglée d’un côté, l’aperçu natif qui suit de l’autre » exige un stationnement manuel et le clic suivant défait tout.

Ce plugin comble ce manque sans rien remplacer :

- **Page native, enrichie** : chemin, actualiser, recherche et menu VS Code restent exactement à leur place ; la seule addition est une **📌 épingle** (qui affiche l’état courant) et une icône **♥ à propos & soutien** à droite de cet en-tête.
- **Épinglée à l’ouverture** : dès que l’onglet de l’arborescence apparaît, l’épingle s’allume et la barre latérale droite se divise en deux volets — arborescence à gauche, aperçu à droite. L’état de l’épingle est mémorisé par session.
- **Aperçu natif** : le contenu des fichiers est rendu par les types d’aperçu de DSH lui-même (Markdown, coloration syntaxique, images, PDF, Office…). Le plugin ne lit jamais un fichier, ne convertit aucun contenu et ne demande aucun droit d’écriture.
- **Remplacement sur place** : chaque volet conserve exactement un onglet d’aperçu ; cliquer sur un autre fichier échange son contenu, sans empiler les onglets et sans déplacer l’arborescence.
- **Révélation en un clic** : lorsque l’arborescence est épinglée, l’en-tête de l’aperçu gagne un bouton réticule. Un clic déploie l’arborescence épinglée jusqu’à ce fichier, la fait défiler jusqu’à le rendre visible et met toute la ligne en surbrillance. Les dossiers repliés s’ouvrent niveau par niveau, la surbrillance suit lorsqu’un autre fichier est affiché dans l’aperçu, et le désépinglage masque le bouton.
- **À propos & soutien** : ♥ ouvre une boîte de dialogue intégrée qui indique le plugin auquel elle se rapporte (« Atelier de fichiers de l’espace de travail »), avec le groupe QQ **391528810**, les QR codes de don de l’auteur, la version du plugin et les dépôts GitHub / Gitee ; **Détails de l'extension ›** en bas ouvre la page de ce plugin dans la gestion des plugins de DSH, où il peut être activé, désactivé ou configuré ; cliquer sur un QR code l’agrandit dans DSH au lieu d’ouvrir un navigateur.
- **19 langues d’interface**, aucune étape de compilation, aucune dépendance supplémentaire — JavaScript pur.

## Captures d’écran

![Encadrés rouges : l’en-tête de la page Fichiers native reçoit l’épingle et l’icône de soutien ; le volet droit est l’aperçu natif de DSH](../images/window.en.png)

> Légende : ① les deux icônes ajoutées à l’en-tête de la page native (📌 épingler / ♥ à propos & soutien) ; ② la page « Fichiers » native, épinglée à l’ouverture ; ③ l’aperçu natif de DeepSeek Harness — cliquer sur un fichier remplace le contenu sur place dans ce volet.

| À propos & soutien | QR code agrandi dans l’application |
| --- | --- |
| ![Boîte de dialogue « À propos & soutien »](../images/support.en.png) | ![QR code agrandi](../images/zoom.en.png) |

**Comment l’ouvrir**

| ① Ouvrir la barre latérale droite | ② Choisir « Fichiers de l’espace de travail » |
| --- | --- |
| ![Cliquer sur l’icône « Ouvrir la barre latérale droite » en haut à droite de la session](../images/open.en.png) | ![Choisir la carte « Fichiers de l’espace de travail » sur la page « Démarrer » ; l’arborescence s’épingle d’elle-même et divise la barre latérale](../images/guide.en.png) |

## Installation

- **Boutique de plugins** : rechercher `dsh-files-workbench`, l’installer et l’activer (utiliser l’installation locale ci-dessous si la boutique ne le référence pas encore).
- **Répertoire local** : DSH **Plugins** → **Ajouter un plugin** → choisir ce répertoire du dépôt ; ou laisser l’agent exécuter `plugin_manager` `install_bundle` avec le chemin absolu de ce répertoire.
- **Redémarrer DSH** (macOS `Cmd+Q`, puis rouvrir) ou recharger la page (`Cmd+R`) pour que le nouveau bundle client soit chargé.

Désinstallation : retirer le plugin de la liste **Plugins**, ou `plugin_manager` `remove_bundle`.

## Utilisation

1. Ouvrir la barre latérale droite, cliquer sur **+** en haut, puis sur la carte **Arborescence de fichiers épinglée** de la page de guide.
2. L’arborescence s’ouvre, son épingle s’allume automatiquement et la barre latérale droite se divise en deux volets (si deux volets existent déjà ou s’il n’y a pas de place, les règles de placement de l’hôte s’appliquent et l’épingle reste active).
3. Cliquer sur un fichier de l’arborescence → l’aperçu natif s’ouvre dans l’autre volet.
4. Cliquer sur un autre fichier → le contenu de l’aperçu est remplacé sur place ; l’arborescence reste épinglée.
5. Lorsque l’arborescence est épinglée, l’en-tête de l’aperçu affiche un bouton réticule : un clic déploie l’arborescence jusqu’au fichier en cours d’aperçu, la fait défiler jusqu’à le rendre visible et met toute la ligne en surbrillance (les dossiers repliés s’ouvrent niveau par niveau).
6. Envie de retrouver le comportement de l’hôte ? Cliquer sur l’épingle pour désépingler ; cliquer à nouveau pour réépingler.
7. Retour, don ou QR codes : cliquer sur ♥ dans l’en-tête.

## Rapport à la page « Fichiers » native

- **Une amélioration, pas un remplacement** : aucun type de page propre, aucun aperçu dessiné par le plugin, aucune logique de lecture de fichiers.
- La seule addition visuelle est constituée des deux icônes dans l’en-tête de la page native ; l’épinglage ne fait qu’organiser la disposition et le désépinglage rend le contrôle à l’hôte.
- Il ne prend pas en charge d’autres onglets, ne lit pas le DOM d’autres plugins et ne modifie ni les permissions de l’hôte ni les limites de l’espace de travail.

## Fonctionnement (pour les contributeurs)

- Deux boutons sont injectés dans l’en-tête de la page Fichiers native via `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — ce slot est déclaré par le paquet files natif dans `FilesBody` et fournit l’`absolutePath` par session.
- L’état de l’épingle vit uniquement dans `localStorage` (par session) ; par défaut elle n’est pas épinglée, et l’icône expose son état via `aria-pressed`.
- Le plugin n’intercepte pas le clic natif : une fois que l’hôte a ouvert l’onglet du fichier, il le retrouve via l’instantané `ctx.sidebarRight.openTabs` et appelle `ctx.sidebarRight.openResource(address, { paneId, replaceTab, revealIfOpened: false })` pour le placer dans le volet épinglé, puis ferme la copie de l’hôte dans un `setTimeout` — modifier la disposition dans la même notification fait planter la surface.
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

La même entrée existe dans le plugin : ♥ dans l’en-tête de la page Fichiers → « À propos & soutien », avec la version, le QR code du groupe QQ et les codes de don ; un QR code est agrandi dans DSH plutôt que d’ouvrir un navigateur.

## Licence

MIT © 2026 zhangshiping
