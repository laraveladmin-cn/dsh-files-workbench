# Workspace Files Workbench · dsh-files-workbench

**A DeepSeek Harness right-sidebar plugin: pin a "Workspace files" tree tab and keep file contents in a separate "Code preview" tab — clicking a file never replaces the tree, and the pin splits the sidebar so both stay side by side.**

<!--LANG_SWITCH-->
[简体中文](../README.md) · [繁體中文](zh-Hant.md) · **English** · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.3.1 · DSH `>= 0.2.2-rc.5` · MIT

![Workspace tree and code preview side by side](../images/window.en.png)

## What it solves

DSH's built-in Files page does open a preview tab, but clicking another file in the tree inside that preview **replaces the preview tab in place**, and there is no layout where the tree stays pinned with a preview beside it. Reading through several files means the tab keeps being swapped, or preview tabs pile up.

This plugin does exactly two things:

- **Workspace files**: a page tab that renders the native workspace tree (lazy loading, icons and per-session root all reused from the host).
- **Code preview**: a page tab that shows text read-only. Clicking a file in the tree only updates this preview tab; the tree tab stays where it is.

Want them side by side? Click the **pin** at the left of the tree tab title: the plugin splits the right sidebar, drops a blank preview on the other side, and every file you click afterwards opens there.

| Guide entries | Split layout |
| --- | --- |
| ![The two cards on the right sidebar guide](../images/guide.en.png) | ![Tree and preview side by side](../images/split.en.png) |

## Features

- **A pinned file tree**: the tree is a real page tab — clicking files, previews or other tabs never replaces it.
- **In-place preview**: clicking another file swaps the content of the same preview tab instead of stacking preview tabs.
- **Pin = split**: one click splits the sidebar and opens a blank preview in the new pane; unpinning keeps the preview there for reuse.
- **Read-only by design**: no writes, renames or deletes. Reads go through the host's `workspaceFiles` capability, read-only and workspace-bounded.
- **19 interface languages**, following the DSH language setting: Simplified Chinese, Traditional Chinese, English, Japanese, Korean, German, French, Spanish, Portuguese, Russian, Italian, Dutch, Polish, Turkish, Indonesian, Vietnamese, Thai, Hindi and Arabic (correct RTL direction).
- **No build step, no extra dependencies**: plain JavaScript; the host loads `client.js` directly.

## Install

- **Plugin market**: search for `dsh-files-workbench`, install and enable it. If the market has not indexed it yet, use the local install below.
- **Local directory**: DSH **Plugins** → **Add plugin** → pick this repository directory; or have an agent run `plugin_manager` `install_bundle` with the absolute path of this directory.
- After installing, **restart DSH** (macOS `Cmd+Q` and reopen) or reload the page (`Cmd+R`) so the new client bundle is loaded.

Uninstall: remove the plugin from the **Plugins** list, or use `plugin_manager` `remove_bundle`.

## Usage

1. Open the right sidebar and click **+** at its top (or use the guide page of an empty pane).
2. The guide shows two cards, **Workspace files** and **Code preview**. Click **Workspace files** to open the tree.
3. Click a file in the tree: the **Code preview** tab opens with its content. Click another file and the same tab updates in place; the tree tab is still there.
4. To view side by side, click the pin at the left of the tree tab title. The sidebar splits into two panes with the tree and a blank preview; files you click afterwards show in the preview pane.
5. Unpin by clicking the pin again. The preview stays in that pane and keeps being reused.

## How it works (for contributors)

- Both tab types are registered as **page** types via the public `ctx.sidebarRightTabs.register()` API (they claim no resource address); their entry points are the guide cards behind the sidebar's "+".
- The tree is not reimplemented: the page renders `renderFactorySlot('sidebar.files.navigator', { useTabInfo, page: true, onOpen })`, reusing the native tree factory and only taking over the "file clicked" callback.
- The preview reads text through `ctx.remote.workspaceFiles.read(sessionId, path, {}, signal)` (a host capability returning an `ok/error` envelope) and renders it as plain text by lines; non-UTF-8, oversized and out-of-workspace files get localized error messages.
- Splitting, tabs and session binding all use public host APIs (`openTab` / `split` / `close` / `openTabs` / `mounted`). The plugin does not replace host UI or touch other plugins' DOM.
- The pinned flag is stored per session in `localStorage`. The host does not persist tab navigation params, so after a restart the preview is blank until you click a file again.

## Compatibility

- Requires DSH `>= 0.2.2-rc.5` (current baseline).
- Works in the DSH Web/desktop right sidebar; it does not change the left sidebar, the conversation area or file-write permissions.

## Docs

- [Documentation index](../README.md) (Chinese)
- [Requirements v0.5](../需求文档.md): user stories, FR-01…FR-07, AC-01…AC-18, risks, skeleton code.
- [Implementation record](../实现记录.md): requirement-to-implementation mapping and static, end-to-end and real-UI (M1–M8) verification.
- Plugin detail pages (19 languages): [English](../DETAIL.en.md) · [简体中文](../DETAIL.zh.md) · others under `docs/DETAIL.<locale>.md`
- All translated READMEs live in this directory (`docs/readme/`).

## Known limitations

- Read-only plain text: no edit/save/create/delete, no syntax highlighting, no image or binary preview.
- Splitting is a native DSH capability: **at most two panes per session**; split thresholds and pane widths follow the host, the plugin adds no width dragging of its own.
- The pinned flag is remembered per session, but the current preview file is not restored across restarts (the host does not persist tab navigation params).
- The host exposes no "close other tabs in this pane" API, so pinning only clears this plugin's own preview tabs and leaves native tabs alone.

## Join the discussion

Questions, ideas, or just want to talk DSH plugins? Join the LaravelAdmin QQ group: **391528810**.

<a href="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png"><img src="https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png" width="280" alt="LaravelAdmin QQ group QR code"></a>

## Support the project

If the Workspace files workbench helps you, you can buy the author a coffee. Donations are voluntary, **never change the licence, features or updates**, and unlock no privileges.

<p align="center">
  <a href="https://www.laraveladmin.cn/dist/img/alipay.jpg"><img src="https://www.laraveladmin.cn/dist/img/alipay.jpg" width="200" alt="Alipay QR code"></a>
  <a href="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg"><img src="https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg" width="200" alt="WeChat Pay QR code"></a>
</p>

> The same entry lives inside the plugin: the ♥ button in the tree tab's title bar opens “About & support”.


## License

[MIT](../LICENSE) © 2026 zhangshiping
