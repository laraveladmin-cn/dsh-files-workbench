<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · [English](DETAIL.en.md) · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · **Français** · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Deux onglets : l’arborescence de fichiers de l’espace de travail et l’aperçu du code](images/split.en.png)

**Atelier de fichiers de l’espace de travail** épingle un onglet d’arborescence « Fichiers de l’espace de travail » dans la barre latérale droite de DSH et garde le contenu des fichiers dans un onglet séparé « Aperçu du code ». Cliquer sur un fichier de l’arborescence met uniquement à jour l’aperçu — l’onglet de l’arborescence n’est jamais remplacé. Cliquer sur l’épingle du titre de l’onglet de l’arborescence divise la barre latérale pour que l’arborescence et l’aperçu restent côte à côte. Lecture seule, aucune dépendance supplémentaire, avec 19 langues d’interface.

## Fonctionnalités

- **Arborescence de fichiers épinglée** : l’arborescence native du répertoire de l’espace de travail sous forme d’onglet de type page ; cliquer sur des fichiers ne la remplace jamais.
- **Aperçu sur place** : cliquez fichier après fichier — le même onglet d’aperçu se met à jour sur place au lieu de s’empiler.
- **Épingler = diviser** : un clic divise la barre latérale et place un aperçu vide dans le second volet ; le désépinglage laisse l’aperçu sur place pour le réutiliser.
- **Lecture seule par conception** : aucune écriture, renommage ou suppression ; les lectures passent par la capacité `workspaceFiles` de l’hôte et restent dans l’espace de travail.
- **Suit la langue de l’interface** : textes dans 19 langues d’interface, y compris la disposition de droite à gauche pour l’arabe.

## Utilisation

1. Ouvrez la barre latérale droite et cliquez sur **+** en haut ; le guide affiche les cartes **Fichiers de l’espace de travail** et **Aperçu du code**.
2. Cliquez sur **Fichiers de l’espace de travail** pour ouvrir l’arborescence, puis cliquez sur un fichier pour le voir dans l’onglet d’aperçu.
3. Pour voir côte à côte, cliquez sur l’épingle à gauche du titre de l’onglet de l’arborescence ; la barre latérale se divise et les clics suivants sur des fichiers s’ouvrent dans le volet d’aperçu.

## Sécurité et confidentialité

- Lecture seule : le plugin n’offre aucune capacité d’écriture et ne modifie pas les autorisations de fichiers de l’hôte.
- Les lectures utilisent la capacité de l’hôte liée à la session et ne lisent jamais de contenu hors de l’espace de travail.
- Rien n’est collecté ni envoyé ; l’état d’épinglage ne vit que dans le `localStorage` local.

## Compatibilité

- Nécessite DSH `>= 0.2.2-rc.5`.
- N’utilise que les API publiques de la barre latérale droite de l’hôte ; il ne remplace pas l’interface de l’hôte et n’interfère pas avec les autres plugins.

## Rejoindre la discussion

Groupe QQ : **391528810** — scannez pour rejoindre.

[![QR code du groupe QQ LaravelAdmin](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Si l’atelier vous aide, la section « Soutenir le projet » du README contient les QR codes de don de l’auteur ; le bouton ♥ dans la barre de titre de l’onglet de l’arborescence ouvre les mêmes informations dans DSH.
