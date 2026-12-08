<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · **English** · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![The native Files page header gains the pin and support icons; the right pane is DSH's native preview](images/window.en.png)

**Workspace Files Workbench** is not another file browser: it enhances DeepSeek Harness's own "Files" page. It adds just two icons to that page's header — **📌 pin** and **♥ about & support**. Opening the tree lights the pin and splits the right sidebar into two panes; clicking a file hands it to DSH's native preview, and clicking another file replaces the content in the same tab. Path, refresh, search and the VS Code menu stay untouched.

## Features

- **Native page, enhanced**: the Files page is not replaced or redrawn — only two icons are injected.
- **Pinned on open**: when the tree tab appears the pin lights up and the sidebar splits (tree left, preview right); the pin state is remembered per session.
- **Native preview**: Markdown rendering, syntax highlighting, images / PDF / Office all use the host's own preview types; the plugin never reads or converts file contents.
- **In-place replacement**: each pane keeps one preview tab, so switching files swaps its content without piling up tabs or moving the tree.
- **About & support**: ♥ opens a dialog that names the plugin it belongs to, with the QQ group, Alipay / WeChat donation QR codes, the plugin version and the GitHub / Gitee repositories; **Plugin details ›** at the bottom opens this bundle's page in DSH's Plugins panel for enabling, disabling or configuring it; QR codes enlarge inside DSH instead of opening a browser.
- **19 UI languages**, following the DSH language, including right-to-left Arabic; no build step, no extra dependencies.

## Usage

1. Open the right sidebar, click **+** and pick the **Files tree** card on the guide page.
2. The pin lights automatically and the right sidebar splits into two panes (if two panes already exist or there is no room, the host's placement rules apply).
3. Click a file in the tree → it opens in DSH's native preview.
4. Click another file → the preview is replaced in place and the tree stays pinned.
5. Click the pin to unpin and get the host behaviour back; click it again to pin again. ♥ opens "About & support".

## Security and privacy

- Read-only: the plugin has no write capability and never changes host file permissions.
- It never reads file contents: it only hands file addresses to the native preview, which keeps the host's workspace and permission checks.
- No data is collected or uploaded; the pin state and preview-pane memory live only in local `localStorage`.

## Compatibility

- Requires DSH `>= 0.2.2-rc.5`.
- Uses only public right-sidebar APIs; it does not replace host UI or interfere with other plugins.

## Join the discussion

QQ group: **391528810** — scan to join.

[![LaravelAdmin QQ group QR code](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Version 0.6.1 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). The "Support the project" section of the README has the author's donation codes; ♥ in the files header opens the same dialog inside DSH, where QR codes can be enlarged in place; **Plugin details ›** in the dialog jumps to this plugin's page in DSH's Plugins panel, ready for enabling, disabling or configuring.
