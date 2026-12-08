# Atelier de fichiers de l’espace de travail · dsh-files-workbench

**Un plugin pour la barre latérale droite de DeepSeek Harness : épinglez un onglet d’arborescence « Fichiers de l’espace de travail » et gardez le contenu des fichiers dans un onglet séparé « Aperçu du code » — cliquer sur un fichier ne remplace jamais l’arborescence, et l’épinglage divise la barre latérale pour que les deux restent côte à côte.**

<!--LANG_SWITCH-->
[简体中文](../README.md) · [繁體中文](zh-Hant.md) · [English](en.md) · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · **Français** · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.3.1 · DSH `>= 0.2.2-rc.5` · MIT

![Arborescence de l’espace de travail et aperçu du code côte à côte](../images/window.en.png)

## Ce que cela résout

La page « Fichiers » intégrée à DSH ouvre bien un onglet d’aperçu, mais cliquer sur un autre fichier dans l’arborescence au sein de cet aperçu **remplace l’onglet d’aperçu sur place**, et il n’existe aucune disposition où l’arborescence reste épinglée avec un aperçu à côté. Pour lire plusieurs fichiers, l’onglet est donc sans cesse remplacé, ou les onglets d’aperçu s’empilent.

Ce plugin fait exactement deux choses :

- **Fichiers de l’espace de travail** : un onglet de type page qui affiche l’arborescence native de l’espace de travail (chargement à la demande, icônes et racine par session tous réutilisés de l’hôte).
- **Aperçu du code** : un onglet de type page qui affiche du texte en lecture seule. Cliquer sur un fichier de l’arborescence met uniquement à jour cet onglet d’aperçu ; l’onglet de l’arborescence reste où il est.

Vous les voulez côte à côte ? Cliquez sur l’**épingle** à gauche du titre de l’onglet de l’arborescence : le plugin divise la barre latérale droite, place un aperçu vide de l’autre côté, et chaque fichier sur lequel vous cliquez ensuite s’y ouvre.

| Entrées du guide | Disposition divisée |
| --- | --- |
| ![Les deux cartes du guide de la barre latérale droite](../images/guide.en.png) | ![Arborescence et aperçu côte à côte](../images/split.en.png) |

## Fonctionnalités

- **Une arborescence de fichiers épinglée** : l’arborescence est un véritable onglet de type page — cliquer sur des fichiers, des aperçus ou d’autres onglets ne la remplace jamais.
- **Aperçu sur place** : cliquer sur un autre fichier remplace le contenu du même onglet d’aperçu au lieu d’empiler les onglets d’aperçu.
- **Épingler = diviser** : un clic divise la barre latérale et ouvre un aperçu vide dans le nouveau volet ; le désépinglage laisse l’aperçu sur place pour le réutiliser.
- **Lecture seule par conception** : aucune écriture, renommage ou suppression. Les lectures passent par la capacité `workspaceFiles` de l’hôte, en lecture seule et limitées à l’espace de travail.
- **19 langues d’interface**, selon le réglage de langue de DSH : chinois simplifié, chinois traditionnel, anglais, japonais, coréen, allemand, français, espagnol, portugais, russe, italien, néerlandais, polonais, turc, indonésien, vietnamien, thaï, hindi et arabe (direction RTL correcte).
- **Aucune étape de compilation, aucune dépendance supplémentaire** : JavaScript pur ; l’hôte charge directement `client.js`.

## Installation

- **Marché des plugins** : recherchez `dsh-files-workbench`, installez-le et activez-le. Si le marché ne l’a pas encore indexé, utilisez l’installation locale ci-dessous.
- **Répertoire local** : DSH **Plugins** → **Ajouter un plugin** → choisissez le répertoire de ce dépôt ; ou demandez à un agent d’exécuter `plugin_manager` `install_bundle` avec le chemin absolu de ce répertoire.
- Après l’installation, **redémarrez DSH** (macOS `Cmd+Q` puis rouvrez) ou rechargez la page (`Cmd+R`) pour que le nouveau bundle client soit chargé.

Désinstallation : retirez le plugin de la liste **Plugins**, ou utilisez `plugin_manager` `remove_bundle`.

## Utilisation

1. Ouvrez la barre latérale droite et cliquez sur **+** en haut (ou utilisez la page de guide d’un volet vide).
2. Le guide affiche deux cartes, **Fichiers de l’espace de travail** et **Aperçu du code**. Cliquez sur **Fichiers de l’espace de travail** pour ouvrir l’arborescence.
3. Cliquez sur un fichier dans l’arborescence : l’onglet **Aperçu du code** s’ouvre avec son contenu. Cliquez sur un autre fichier et le même onglet se met à jour sur place ; l’onglet de l’arborescence est toujours là.
4. Pour voir côte à côte, cliquez sur l’épingle à gauche du titre de l’onglet de l’arborescence. La barre latérale se divise en deux volets avec l’arborescence et un aperçu vide ; les fichiers sur lesquels vous cliquez ensuite s’affichent dans le volet d’aperçu.
5. Désépinglez en cliquant à nouveau sur l’épingle. L’aperçu reste dans ce volet et continue d’être réutilisé.

## Fonctionnement (pour les contributeurs)

- Les deux types d’onglets sont enregistrés comme types **page** via l’API publique `ctx.sidebarRightTabs.register()` (ils ne revendiquent aucune adresse de ressource) ; leurs points d’entrée sont les cartes du guide derrière le « + » de la barre latérale.
- L’arborescence n’est pas réimplémentée : la page affiche `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`, réutilise la fabrique d’arborescence native et ne prend en charge que le rappel « fichier cliqué ».
- L’aperçu lit le texte via `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` (une capacité de l’hôte qui renvoie une enveloppe `ok/error`) et l’affiche en texte brut, ligne par ligne ; les fichiers non UTF-8, trop volumineux ou hors de l’espace de travail reçoivent des messages d’erreur localisés.
- La division, les onglets et la liaison de session reposent tous sur des API publiques de l’hôte (`openTab` / `split` / `close` / `openTabs` / `mounted`). Le plugin ne remplace pas l’interface de l’hôte et ne touche pas au DOM des autres plugins.
- L’état d’épinglage est stocké par session dans `localStorage`. L’hôte ne persiste pas les paramètres de navigation des onglets ; après un redémarrage, l’aperçu est donc vide jusqu’à ce que vous cliquiez à nouveau sur un fichier.

## Compatibilité

- Nécessite DSH `>= 0.2.2-rc.5` (base actuelle).
- Fonctionne dans la barre latérale droite de DSH Web/desktop ; il ne modifie ni la barre latérale gauche, ni la zone de conversation, ni les autorisations d’écriture de fichiers.

## Documentation

- [Index de la documentation](../README.md) (en chinois)
- [Exigences v0.5](../需求文档.md) : récits utilisateur, FR-01…FR-07, AC-01…AC-18, risques, code squelette.
- [Journal d’implémentation](../实现记录.md) : correspondance entre exigences et implémentation, et vérification statique, de bout en bout et en interface réelle (M1–M8).
- Pages de détail du plugin (19 langues) : [English](../DETAIL.en.md) · [简体中文](../DETAIL.zh.md) · les autres sous `docs/DETAIL.<locale>.md`
- Tous les READMEs traduits se trouvent dans ce répertoire (`docs/readme/`).

## Limites connues

- Texte brut en lecture seule : pas d’édition, d’enregistrement, de création ou de suppression, pas de coloration syntaxique, pas d’aperçu d’image ou de binaire.
- La division est une capacité native de DSH : **au plus deux volets par session** ; les seuils de division et la largeur des volets suivent l’hôte, le plugin n’ajoute pas son propre redimensionnement par glissement.
- L’état d’épinglage est mémorisé par session, mais le fichier actuellement prévisualisé n’est pas restauré après un redémarrage (l’hôte ne persiste pas les paramètres de navigation des onglets).
- L’hôte n’expose aucune API « fermer les autres onglets de ce volet » ; l’épinglage ne ferme donc que les onglets d’aperçu de ce plugin et laisse les onglets natifs intacts.

## Rejoindre la discussion

Des questions, des idées, ou simplement envie de parler des plugins DSH ? Rejoignez le groupe QQ LaravelAdmin : **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="QR code du groupe QQ LaravelAdmin"></a>

## Soutenir le projet

Si l’atelier de fichiers de l’espace de travail vous aide, vous pouvez offrir un café à l’auteur. Les dons sont volontaires, **ne changent jamais la licence, les fonctionnalités ou les mises à jour** et ne débloquent aucun privilège.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="QR code Alipay"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="QR code WeChat Pay"></a>
</p>

> La même entrée existe dans le plugin : le bouton ♥ dans la barre de titre de l’onglet de l’arborescence ouvre « À propos & soutien ».


## Licence

[MIT](../LICENSE) © 2026 zhangshiping
