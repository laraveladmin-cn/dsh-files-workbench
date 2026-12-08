# Atelier de fichiers de l’espace de travail · dsh-files-workbench

**Un plugin pour la barre latérale droite de DeepSeek Harness : une arborescence de fichiers « Fichiers de l’espace de travail » épinglée en permanence dans un onglet. À son ouverture, elle active elle-même son épinglage et divise la barre latérale en deux volets ; un clic sur un fichier l’ouvre dans l’aperçu de fichiers natif de DeepSeek Harness — rendu Markdown, coloration syntaxique, images / PDF / Office — et un clic sur un autre fichier remplace l’aperçu sur place, sans que l’arborescence ne bouge.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · **Français** · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![Arborescence de fichiers épinglée à gauche, l’aperçu natif de DSH ouvrant un fichier de code à droite](../images/window.en.png)

## Ce que cela résout

La page Fichiers intégrée de DSH ouvre bien un aperçu, mais dès que vous choisissez un autre fichier, l’arborescence cède sa place et l’onglet d’aperçu est remplacé ; une disposition où l’arborescence reste épinglée avec un aperçu à côté n’est pas proposée nativement par l’hôte.

Ce plugin fait une seule chose, mais complètement :

- **L’onglet de page « Fichiers de l’espace de travail »** affiche l’arborescence native de l’espace de travail (chargement paresseux, icônes et racine par session tous repris de l’hôte).
- **Épinglé à l’ouverture** : l’onglet active son propre épinglage et divise la barre latérale droite en deux volets dès son apparition — l’arborescence à gauche, la place de l’aperçu à droite.
- **Aperçu natif** : un clic sur un fichier le confie à l’aperçu de fichiers intégré de DSH (Markdown, coloration syntaxique, images, PDF, Office…). Le plugin ne dessine jamais sa propre visionneuse.
- **Remplacé sur place** : un clic sur un autre fichier échange le contenu de l’onglet d’aperçu natif, de sorte que les onglets d’aperçu ne s’empilent jamais et que l’arborescence ne bouge jamais.

| Entrée du guide | À propos & soutien |
| --- | --- |
| ![La carte « Arborescence de fichiers épinglée » dans le guide de la barre latérale droite](../images/guide.en.png) | ![Boîte de dialogue « À propos & soutien » : groupe QQ, QR codes de don, version et dépôts](../images/support.en.png) |

## Fonctionnalités

- **Une arborescence de fichiers épinglée** : l’arborescence est un véritable onglet de page — cliquer sur des fichiers, des aperçus ou d’autres onglets ne la remplace jamais.
- **Épinglage et division automatiques** : ouvrir l’onglet active l’épinglage et divise la barre latérale ; l’état d’épinglage est mémorisé par session et la division est restaurée au retour.
- **Aperçu natif** : le rendu des fichiers est délégué aux types d’aperçu de DeepSeek Harness, si bien que Markdown, code coloré, images, PDF et fichiers Office fonctionnent tous ; le plugin ne lit jamais lui-même les fichiers de l’espace de travail et n’a aucun accès en écriture.
- **Mises à jour sur place** : un onglet d’aperçu par volet — changer de fichier remplace son contenu.
- **À propos & soutien** : le ♥ dans la barre d’onglets de l’arborescence ouvre une boîte de dialogue avec le groupe QQ, les QR codes de don, la version du plugin et les dépôts GitHub / Gitee. Les QR codes s’agrandissent dans DSH au lieu d’ouvrir un onglet de navigateur.
- **19 langues d’interface**, selon le réglage de langue de DSH : chinois simplifié, chinois traditionnel, anglais, japonais, coréen, allemand, français, espagnol, portugais, russe, italien, néerlandais, polonais, turc, indonésien, vietnamien, thaï, hindi et arabe (sens RTL correct).
- **Aucune étape de compilation, aucune dépendance supplémentaire** : JavaScript pur ; l’hôte charge directement `client.js`.

## Installation

- **Boutique de plugins** : rechercher `dsh-files-workbench`, l’installer et l’activer. Si la boutique ne l’a pas encore indexé, utiliser l’installation locale ci-dessous.
- **Répertoire local** : DSH **Plugins** → **Ajouter un plugin** → sélectionner ce répertoire ; ou demander à un agent d’exécuter `plugin_manager` `install_bundle` avec le chemin absolu de ce répertoire.
- Après l’installation, **redémarrer DSH** (macOS `Cmd+Q` puis rouvrir) ou recharger la page (`Cmd+R`) pour que le nouveau bundle client soit chargé.

Désinstaller : retirer le plugin dans la liste **Plugins**, ou exécuter `plugin_manager` `remove_bundle`.

## Utilisation

1. Ouvrir la barre latérale droite et cliquer sur **+** en haut de la barre d’onglets.
2. Cliquer sur **Arborescence de fichiers épinglée** dans la page de guide : l’onglet s’ouvre, l’épinglage s’active et la barre latérale se divise en deux volets.
3. Cliquer sur un fichier dans l’arborescence → l’aperçu natif de DeepSeek Harness l’ouvre à droite (rendu Markdown, coloration syntaxique…).
4. Cliquer sur un autre fichier → l’aperçu est remplacé sur place ; l’arborescence reste épinglée.
5. Désépingler : cliquer sur l’épingle du titre de l’onglet ; cliquer à nouveau (ou rouvrir l’onglet du plugin) pour la restaurer.
6. Retour ou parrainage : cliquer sur le ♥ dans la barre d’onglets de l’arborescence.

## Comment c’est construit (pour les contributeurs)

- Le type d’onglet est un **type de page** enregistré via l’API publique `ctx.sidebarRightTabs.register()` (il ne revendique aucune adresse de ressource) ; son entrée est la carte du guide derrière le **+** de la barre latérale droite.
- L’arborescence n’est pas redessinée : la page appelle `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` et ne prend en charge que le rappel « fichier cliqué ».
- L’aperçu n’est pas redessiné non plus : le rappel confie l’adresse `dsh-resource://file/...` à `ctx.sidebarRight.openResource()`, afin que le type d’aperçu de l’hôte le rende ; l’onglet d’aperçu est remplacé via `replaceTab`.
- Épinglage automatique : au montage, l’onglet appelle `ctx.sidebarRight.split()` et mémorise l’onglet de départ du nouveau volet à partir d’un instantané `openTabs`, de sorte que le prochain clic sur un fichier arrive naturellement dans ce volet.
- Divisions, onglets et liaison de session passent tous par les API publiques de l’hôte (`openResource` / `split` / `close` / `openTabs` / `mounted`) ; le plugin ne remplace jamais l’interface de l’hôte, ne lit pas le DOM d’autres plugins et ne lit pas lui-même le contenu des fichiers.
- L’état d’épinglage et la mémoire du volet d’aperçu sont stockés par session dans `localStorage` ; l’hôte ne persiste pas les paramètres de navigation des onglets, donc après un redémarrage l’aperçu est vide jusqu’au prochain clic sur un fichier.

## Compatibilité

- Nécessite DSH `>= 0.2.2-rc.5` (la base actuelle).
- Fonctionne dans la barre latérale droite de DSH Web / bureau ; ne touche ni à la barre latérale gauche, ni à la zone de conversation, ni aux permissions de fichiers.

## Documentation

- [Index de la documentation](../README.md)
- [Document de spécifications](../需求文档.md) (chinois) : user stories, FR-01…FR-09, AC-01…AC-22
- [Notes d’implémentation](../实现记录.md) (chinois) : correspondance des exigences et registre de vérification (M1–M9)
- Pages de détail du plugin (19 langues) : [简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · les autres langues sont dans `docs/DETAIL.<locale>.md`

## Limitations connues

- Lecture seule : le plugin n’offre ni édition, ni enregistrement, ni création, ni suppression ; les types de fichiers prévisualisables sont décidés par l’aperçu natif de DSH.
- La division est une capacité de DSH : **au plus deux volets par session**, avec les seuils et largeurs de l’hôte ; le plugin n’implémente pas sa propre largeur d’arborescence redimensionnable.
- L’état d’épinglage est mémorisé par session, mais le fichier actuellement dans l’aperçu n’est pas restauré après redémarrage (l’hôte ne persiste pas les paramètres de navigation des onglets).
- La mise à niveau depuis 0.3.x (qui livrait son propre onglet « Aperçu du code ») ferme automatiquement l’ancien onglet d’aperçu, une seule fois.

## Rejoindre la discussion

Des questions, des idées, ou simplement envie de parler des plugins DSH ? Rejoignez le groupe QQ LaravelAdmin : **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="QR code du groupe QQ LaravelAdmin"></a>

## Soutenir le projet

Si l’Atelier de fichiers de l’espace de travail vous aide, vous pouvez offrir un café à l’auteur. Les dons sont entièrement volontaires et **ne changent jamais la licence open source, les fonctionnalités ou les mises à jour**.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="QR code Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="QR code WeChat Pay"></a>
</p>

> La même boîte de dialogue existe dans le plugin : le ♥ dans la barre d’onglets de l’arborescence → « À propos & soutien », avec la version et les deux dépôts. Cliquer sur un QR code l’agrandit dans DSH.

## Licence

[MIT](../LICENSE) © 2026 zhangshiping
