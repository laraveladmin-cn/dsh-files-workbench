# Workspace Files Workbench · dsh-files-workbench

**A DeepSeek Harness right-sidebar plugin: one permanently pinned "Workspace files" tree tab. Opening it lights the pin by itself and splits the sidebar in two; clicking a file opens it in DeepSeek Harness's own file preview — Markdown rendering, code highlighting, images / PDFs / Office — and clicking another file swaps the preview in place while the tree stays put.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · **English** · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.4.0 · DSH `>= 0.2.2-rc.5` · MIT

![Pinned file tree on the left, the native DSH preview opening a code file on the right](../images/window.en.png)

## What it solves

DSH's built-in Files page does open a preview, but when you pick another file the tree gives up its place and the preview tab is replaced; a layout where the tree stays pinned with a preview beside it is not something the host offers out of the box.

This plugin does one thing, completely:

- **The "Workspace files" page tab** renders the native workspace tree (lazy loading, icons and per-session root all reused from the host).
- **Pinned on open**: the tab lights its own pin and splits the right sidebar into two panes as soon as it appears — tree on the left, room for the preview on the right.
- **Native preview**: clicking a file hands it to DSH's built-in file preview (Markdown, code highlighting, images, PDF, Office …). The plugin never paints its own viewer.
- **Replaced in place**: clicking another file swaps the native preview tab's content, so preview tabs never pile up and the tree never moves.

| Guide entry | About & support |
| --- | --- |
| ![The "Pinned file tree" card on the right sidebar guide](../images/guide.en.png) | ![About & support dialog: QQ group, donation QR codes, version and repositories](../images/support.en.png) |

## Features

- **A pinned file tree**: the tree is a real page tab — clicking files, previews or other tabs never replaces it.
- **Auto pin + auto split**: opening the tab lights the pin and splits the sidebar; the pin state is remembered per session and the split is restored when you come back.
- **Native preview**: file rendering is delegated to DeepSeek Harness's own preview types, so Markdown, syntax-highlighted code, images, PDFs and Office files all work; the plugin never reads workspace files itself and has no write access.
- **In-place updates**: one preview tab per pane — switching files replaces its content.
- **About & support**: the ♥ in the tree tab strip opens a dialog with the QQ group, donation QR codes, the plugin version, and the GitHub / Gitee repositories. QR codes enlarge inside DSH instead of opening a browser tab.
- **19 interface languages**, following the DSH language setting: Simplified Chinese, Traditional Chinese, English, Japanese, Korean, German, French, Spanish, Portuguese, Russian, Italian, Dutch, Polish, Turkish, Indonesian, Vietnamese, Thai, Hindi and Arabic (correct RTL direction).
- **No build step, no extra dependencies**: plain JavaScript; the host loads `client.js` directly.

## Install

- **Plugin market**: search for `dsh-files-workbench`, install and enable it. If the market has not indexed it yet, use the local install below.
- **Local directory**: DSH **Plugins** → **Add plugin** → pick this repository directory; or have an agent run `plugin_manager` `install_bundle` with the absolute path of this directory.
- After installing, **restart DSH** (macOS `Cmd+Q` and reopen) or reload the page (`Cmd+R`) so the new client bundle is loaded.

Uninstall: remove the plugin in the **Plugins** list, or run `plugin_manager` `remove_bundle`.

## Usage

1. Open the right sidebar and click the **+** at the top of the strip.
2. Click **Pinned file tree** on the guide page: the tab opens, the pin lights up, and the sidebar splits into two panes.
3. Click a file in the tree → DeepSeek Harness's native preview opens it on the right (Markdown rendering, code highlighting, …).
4. Click another file → the preview is replaced in place; the tree stays pinned.
5. Unpin: click the pin on the tab title; click it again (or reopen the plugin tab) to restore.
6. Feedback or sponsorship: click the ♥ in the tree tab strip.

## How it is built (for contributors)

- The tab type is a **page type** registered through the public `ctx.sidebarRightTabs.register()` API (it claims no resource address); its entry is the guide card behind the right sidebar's **+**.
- The tree is not redrawn: the page calls `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })` and only takes over the "file clicked" callback.
- The preview is not redrawn either: the callback hands the `dsh-resource://file/...` address to `ctx.sidebarRight.openResource()`, so the host's own preview type renders it; the preview tab is replaced through `replaceTab`.
- Auto pin: when the tab mounts it calls `ctx.sidebarRight.split()` and records the seed tab of the new pane from an `openTabs` snapshot, so the next file click naturally lands in that pane.
- Splits, tabs and session binding all go through public host APIs (`openResource` / `split` / `close` / `openTabs` / `mounted`); the plugin never replaces host UI, reads other plugins' DOM, or reads file contents itself.
- Pin state and the preview-pane memory are stored per session in `localStorage`; the host does not persist tab navigation params, so after a restart the preview is empty until you click a file again.

## Compatibility

- Requires DSH `>= 0.2.2-rc.5` (the current baseline).
- Works in the right sidebar of DSH Web / desktop; it does not touch the left sidebar, the conversation area or file permissions.

## Documentation

- [Documentation index](../README.md)
- [Requirements document](../需求文档.md) (Chinese): user stories, FR-01…FR-09, AC-01…AC-22
- [Implementation notes](../实现记录.md) (Chinese): requirement mapping and verification record (M1–M9)
- Plugin detail pages (19 languages): [简体中文](../DETAIL.zh.md) · [English](../DETAIL.en.md) · other languages are `docs/DETAIL.<locale>.md`

## Known limitations

- Read-only: the plugin offers no editing, saving, creating or deleting; which file types can be previewed is decided by DSH's native preview.
- Splitting is a DSH capability: **at most two panes per session**, using the host's own thresholds and widths; the plugin does not implement its own resizable tree width.
- Pin state is remembered per session, but the file currently in the preview is not restored across restarts (the host does not persist tab navigation params).
- Upgrading from 0.3.x (which shipped its own "Code preview" tab) automatically closes the old preview tab once.

## Join the discussion

Questions, ideas, or just want to talk DSH plugins? Join the LaravelAdmin QQ group: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="LaravelAdmin QQ group QR code"></a>

## Support the project

If Workspace Files Workbench helps you, you can buy the author a coffee. Donations are entirely voluntary and **never change the open-source licence, the features or the updates**.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Alipay QR code"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="WeChat Pay QR code"></a>
</p>

> The same dialog lives inside the plugin: the ♥ in the tree tab strip → "About & support", with the version and both repositories. Clicking a QR code enlarges it inside DSH.

## License

[MIT](../LICENSE) © 2026 zhangshiping
