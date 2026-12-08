# Workspace Files Workbench · dsh-files-workbench

**It does not redraw the DeepSeek Harness "Files" page — it adds two icons to that page's own header: 📌 pin and ♥ support. Opening the tree pins it and splits the right sidebar automatically; clicking a file hands it to DSH's native preview and the next click replaces the content in place, so the tree never moves and Markdown, syntax highlighting, images, PDF and Office preview all stay native.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · **English** · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.7.0 · DSH `>= 0.2.2-rc.5` · MIT

## What it solves

On DSH's native Files page the tree steps aside for the preview and the next click replaces it. Keeping "tree pinned on one side, native preview following on the other" needs manual docking and is undone by the next click.

This plugin fills that gap without replacing anything:

- **Native page, enhanced**: path, refresh, search and the VS Code menu stay exactly where they are; the only addition is a **📌 pin** (shows the current state) and a **♥ support** icon at the right of that header.
- **Pinned on open**: as soon as the tree tab appears the pin lights up and the right sidebar splits into two panes — tree on the left, preview on the right. The pin state is remembered per session.
- **Native preview**: file contents are rendered by DSH's own preview types (Markdown, syntax highlighting, images, PDF, Office…). The plugin never reads a file, converts content or asks for write access.
- **In-place replacement**: each pane keeps exactly one preview tab; clicking another file swaps its content, so no tab pile-up and the tree stays put.
- **One-click reveal**: while pinned, the preview header gains a crosshair button. One click expands the pinned tree to that file, scrolls it into view and highlights the whole row. Folded folders open level by level, the highlight follows when you preview another file, and unpinning hides the button.
- **About & support**: ♥ opens a built-in dialog that says which plugin it belongs to, with the QQ group **391528810**, the author's donation QR codes, the plugin version and the GitHub / Gitee repositories; **Plugin details ›** at the bottom opens the bundle's page in DSH's Plugins panel for enabling, disabling or configuring it, and clicking a QR code enlarges it inside DSH instead of opening a browser.
- **19 UI languages**, no build step, no extra dependencies — plain JavaScript.

## Screenshots

![Red boxes: the native Files page header gains the pin and support icons; the right pane is DSH's native preview](../images/window.en.png)

> Legend: ① the two icons added to the native page header (📌 pin / ♥ about & support); ② the native “Files” page, pinned on open; ③ DeepSeek Harness’s native preview — clicking a file replaces the content in place in this pane.

| About & support | QR code enlarged in-app |
| --- | --- |
| ![About & support dialog](../images/support.en.png) | ![Enlarged QR code](../images/zoom.en.png) |

**How to open it**

| ① Open the right sidebar | ② Pick “Workspace files” |
| --- | --- |
| ![Click the “Open right sidebar” icon at the top right of the session](../images/open.en.png) | ![Pick the “Workspace files” card on the Start page; the tree pins itself and splits the sidebar](../images/guide.en.png) |

## Install

- **Plugin marketplace**: search for `dsh-files-workbench`, install and enable it (use the local install below if the marketplace has not listed it yet).
- **Local directory**: DSH **Plugins** → **Add plugin** → pick this repository directory; or let the agent run `plugin_manager` `install_bundle` with the absolute path of this directory.
- **Restart DSH** (macOS `Cmd+Q`, then open it again) or refresh the page (`Cmd+R`) so the new client bundle is loaded.

Uninstall: remove the plugin from the **Plugins** list, or `plugin_manager` `remove_bundle`.

## Usage

1. Open the right sidebar and click **+** at the top, then the **Files tree** card on the guide page.
2. The tree opens, its pin lights up automatically and the right sidebar splits into two panes (if two panes already exist or there is no room, the host's placement rules apply and the pin stays on).
3. Click a file in the tree → the native preview opens in the other pane.
4. Click another file → the preview content is replaced in place; the tree stays pinned.
5. While pinned, the preview header shows a crosshair button: click it to expand the tree to the file being previewed, scroll it into view and highlight the whole row (folded folders open level by level).
6. Want the host behaviour back? Click the pin to unpin; click it again to pin again.
7. Feedback, donation or QR codes: click ♥ in the header.

## Relation to the native "Files" page

- **Enhancement, not replacement**: no page type of its own, no hand-drawn preview, no file-reading logic.
- The only visual addition is the two icons in the native page's header; pinning only arranges the layout and unpinning hands control back to the host.
- It does not take over other tabs, read other plugins' DOM, or change host permissions or workspace boundaries.

## How it works (for contributors)

- Two buttons are injected into the native files header via `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — that slot is declared by the native files package inside `FilesBody` and carries the per-session `absolutePath`.
- The pin state lives only in `localStorage` (per session); the default is unpinned and the icon exposes its state through `aria-pressed`.
- The plugin does not intercept the native click: once the host has opened the file tab it finds it through the `ctx.sidebarRight.openTabs` snapshot and calls `ctx.sidebarRight.openResource(address, { paneId, replaceTab, revealIfOpened: false })` to place it in the pinned pane, then closes the host's copy in a `setTimeout` — changing the layout inside the same notification crashes the surface.
- Splitting uses `ctx.sidebarRight.split()` and removes the seeded tab via an `openTabs` diff; the host allows at most two panes, so the plugin falls back to native placement when there is no room.
- Only public host APIs are used (`slot` injection, `openResource` / `split` / `close` / `openTabs` / `mounted`); no file contents are read and `remote.workspaceFiles` is not needed.

## Documentation

- [Documentation index](../README.md): entry point to requirements, implementation and release documents
- [Requirements](../需求文档.md) · [Implementation record](../实现记录.md): behaviour contract, acceptance criteria and test evidence
- [Plugin detail page](../DETAIL.en.md) · [Changelog](../../CHANGELOG.md) · [LICENSE](../../LICENSE)

## Join the discussion

QQ group: **391528810** — scan to join; questions, suggestions or just chatting about DSH plugins are all welcome.

[![LaravelAdmin QQ group QR code](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## Support the project

If Workspace Files Workbench helps you, you can buy the author a coffee. Donations are voluntary and never change the licence, features or updates.

| Alipay | WeChat Pay |
| --- | --- |
| [![Alipay QR code](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![WeChat Pay QR code](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

The same entry lives inside the plugin: ♥ in the files header → “About & support”, with the version, the QQ group QR code and the donation codes; a QR code is enlarged inside DSH rather than opening a browser.

## License

MIT © 2026 zhangshiping
