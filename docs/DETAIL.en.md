<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · **English** · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Pinned file tree on the left, the native DSH preview on the right](images/window.en.png)

**Workspace Files Workbench** puts one permanently pinned "Workspace files" tree tab in the DSH right sidebar. Opening it lights the pin by itself and splits the sidebar into two panes; clicking a file opens it in DeepSeek Harness's own file preview (Markdown rendering, code highlighting, images, PDFs, Office), and clicking another file swaps the preview in place. The tree never moves, the plugin never paints its own viewer, and at most two panes per session are used.

## Features

- **Pinned file tree**: the native workspace directory tree as a page tab; clicking files never replaces it.
- **Pinned on open**: opening the tab lights the pin and splits the sidebar; the pin state is remembered per session.
- **Native preview**: files are rendered by DeepSeek Harness's own preview types, so Markdown, syntax-highlighted code, images, PDFs and Office files work without the plugin reading or converting anything.
- **In-place updates**: one preview tab per pane — clicking another file replaces its content instead of stacking tabs.
- **About & support**: the ♥ in the tree tab strip shows the QQ group, the donation QR codes, the plugin version and the GitHub / Gitee repositories; QR codes enlarge inside DSH rather than opening a browser tab.
- **Follows the interface language**: copy for 19 interface languages, including right-to-left layout for Arabic.

## Usage

1. Open the right sidebar and click **+** at the top; the guide shows the **Pinned file tree** card.
2. Click it: the tree tab opens, the pin lights up and the sidebar splits into two panes.
3. Click a file in the tree → the native DSH preview opens it in the right pane.
4. Click another file → the preview is replaced in place; the tree stays pinned.
5. Unpin with the pin on the tab title; click it again (or reopen the plugin tab) to restore. The ♥ opens About & support.

## Safety and privacy

- Read-only: the plugin has no write capability and does not change host file permissions.
- The plugin does not read workspace files at all: addresses are handed to the host's own preview, which applies its usual workspace and permission checks.
- Nothing is collected or uploaded; pin state, the preview-pane memory and the dialog state live in local `localStorage`.

## Compatibility

- Requires DSH `>= 0.2.2-rc.5`.
- Uses only the host's public right-sidebar APIs; it does not replace host UI or interfere with other plugins.

## Join the discussion

QQ group: **391528810** — scan to join.

[![LaravelAdmin QQ group QR code](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Version 0.4.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). The README's “Support the project” section carries the author's donation QR codes; the ♥ button in the tree tab strip opens the same dialog inside DSH, where the QR codes enlarge in place.
