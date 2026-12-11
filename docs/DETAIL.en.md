<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · **English** · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![Screenshot: pinned directory tree on the left, DSH's native code preview on the right, one tab per file by default](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-pinned.en.jpg)

| ② Tree menu | ③ Right-click on a selection |
| --- | --- |
| ![Screenshot: the tree menu with pin, new-tab / in-place preview, show hidden files, seven feature switches and About & support](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-menu.en.jpg) | ![Screenshot: after selecting code, the right-click menu with three items: Copy selection / Paste into new conversation / Paste into recent conversation](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-selection.en.jpg) |

| ④ Reference lands in the composer | ⑤ Segmented preview for oversized files |
| --- | --- |
| ![Screenshot: the code reference appears as a pill in the conversation composer — draft only, never sent automatically](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-chat.en.jpg) | ![Screenshot: segmented preview of an oversized file, only 256 KiB per segment, with previous / next / jump to byte / copy this segment](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/preview-segmented.en.jpg) |

**Workspace Files Workbench** is not another file browser: it enhances DeepSeek Harness's own "Files" page. It adds just one **workspace-tree icon** to that page's header, whose menu holds pin, new-tab preview, in-place preview, show hidden files/folders, seven feature switches and about & support (the two preview rows appear only while pinned). Opening the tree lights the pin and splits the right sidebar into two panes; clicking a file hands it to DSH's native preview. By default every file opens in a new preview tab, like an editor; one click switches back to a single in-place tab. Path, refresh, search and the VS Code menu stay untouched.

## Features

- **Native page, enhanced**: the Files page is not replaced or redrawn — only one entry icon and its menu are injected; the pin row reads "Pin" with a "Pinned / Not pinned" state on the right.
- **Pinned on open**: when the tree tab appears the pin lights up and the sidebar splits (tree left, preview right); the pin state is remembered per session and a manual unpin is not silently re-enabled.
- **Native preview**: Markdown rendering, syntax highlighting, images / PDF / Office all use the host's own preview types; ordinary previews are never read or converted by the plugin — the only exception is the oversized-file fallback below.
- **Segmented preview for oversized files**: a text file whose single line exceeds 2 MB (minified JSON, a one-line SQL/CSV dump, base64, …) makes the native preview show "single page exceeds the 2 MB limit". Beside the host's Open control, in the same row, the plugin adds a **Preview in segments** button; clicking it replaces the failed tab with a dedicated segmented tab that reads at most 256 KiB per request and 2,000 display rows, hard-wraps giant lines, and offers previous/next, jump-to-byte, read-from-start and copy-segment without ever loading the whole file. The entry matches the host's empty-state Open button in height and corner radius, sits beside it in one row, and follows the theme automatically; ordinary files still go entirely to the host preview; the **Segmented preview for oversized files** switch can turn this entry off.
- **New tab by default, like an editor**: every clicked file opens a new preview tab and keeps the existing ones; clicking an open file focuses it. The host's seeded page is taken over only by the first preview.
- **In-place replacement on demand**: choose **In-place preview** in the icon's menu to go back to a single preview tab that swaps contents (the two rows are independent and a checkmark shows the current mode; they only matter while pinned); in that mode ⌘/Ctrl-click still opens a new tab. The mode is remembered per session.
- **Still works after a reload**: after a refresh or restart the host restores the two panes while the plugin memory is empty; the plugin adopts the pane already drawn on the page (reading the page structure only, never the host layout storage), so clicks still land there, and it splits again if the panes were merged.
- **Chat links land in the preview pane**: while pinned, opening a file from an AI conversation (including a line-number reference) goes straight into the preview pane instead of flashing in the tree pane first; if only one pane exists the plugin splits it and opens the file directly in the new pane. Web links (HTTP/HTTPS, opened by the host as a browser tab) also land in the preview pane instead of covering the fixed tree.
- **One-click reveal**: while pinned, the preview header offers a crosshair button; clicking it expands the pinned tree to that file, scrolls it into view and highlights the whole row. Folded folders open level by level, and unpinning hides the button.
- **Show hidden files/folders**: check it in the menu and the tree immediately lists dot-prefixed hidden files and directories such as `.git`, `.trae` and `.DS_Store`; unchecking hides them again. It is the same choice the host's own eye button in the search bar edits, kept per workspace and surviving a reload, so the menu checkmark always matches that switch.
- **Code navigation**: while reading a file in the native preview, hold **⌘** (Windows / Linux: **Ctrl**) and click a function, class or method name to jump to its definition — same file scrolls to the line, another file opens according to the current preview mode (new tab in new-tab mode, in place in in-place mode) at that line; **⇧ + click** always opens a new tab and keeps the current file; the **← / →** controls in the preview header walk back and forward; several definitions open a picker. The plugin bundles no language server: whether a jump works depends on the profile's LSP setup.
- **Symlinked files**: a workspace symlink that points at a real file (for example `docker-compose.yml -> .docker/docker-compose-local.yml`) is resolved before opening and handed to DSH's native preview, so it renders instead of failing; a dangling link reports the missing target. The tab title and Copy path show the real target path.
- **Feature switches**: the tree-options menu can turn off **Copy path button / Locate icon / Code click navigation / Selection context menu / Paste into conversation / Follow symlinked files / Segmented preview for oversized files** independently (all on by default, stored globally). Turning off **Selection context menu** restores the host's native right-click menu in the preview; turning off **Paste into conversation** leaves only **Copy selection** in that menu and only **Copy path** in the header group; turning off **Segmented preview for oversized files** hides the fallback entry and sends normal opens back to the host preview. If DSH later ships the same capability or another plugin provides it, switch ours off instead of uninstalling the plugin.
- **Selection actions / paste into conversation**: select text in the preview and right-click — the menu offers one flat three-row list: **Copy selection**, **Paste into new conversation**, and **Paste into recent conversation** (no submenu). Adding writes the file path, the selected line/column range and the code into the target conversation's composer (draft only, never sent automatically) and switches to that conversation. The copy-path button in the preview header is now one action group (Copy path / Paste into new conversation / Paste into recent conversation). Selected text in Markdown, PDF and Office previews opens the same three-row menu, quoting the file path (plus the page range for PDF/Office) without inventing line numbers; the **segmented preview** of oversized files quotes its visible text only (no gutter numbers, no fake line breaks at hard wraps). **Excel / CSV / TSV** are drawn on a canvas without a DOM selection: select cells, press **⌘/Ctrl+C**, then paste the copied range from the header action group as a `tsv`-fenced quote; without a fresh copy only the file path is quoted. HTML (sandboxed iframe) and image previews still offer path-only references, and the default HTML preview cannot pass a selection into the conversation; for web pages the community plugin **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) is recommended.
- **About & support**: the last item in the icon's menu opens a dialog that names the plugin it belongs to, with the QQ group, Alipay / WeChat donation QR codes, the plugin version and the GitHub / Gitee repositories; **Plugin details ›** at the bottom opens this bundle's page in DSH's Plugins panel for enabling, disabling or configuring it; QR codes enlarge in proportion inside DSH instead of opening a browser.
- **19 UI languages**, following the DSH language, including right-to-left Arabic; the published artifact is a single `client.js` — no build step, no extra runtime dependencies.

## Installation

- **Marketplace**: search `dsh-files-workbench` in DSH's plugin market, then enable it in the Plugins list.
- **CLI**: `dsh plugin --profile <profile> add dsh-files-workbench` (any profile; restart DSH afterwards).
- **Local folder**: DSH → Plugins → Add plugin → pick this repository; or let an Agent call `plugin_manager`'s `install_bundle` with this folder.
- Restart DSH (macOS `Cmd+Q`, then reopen) or refresh (`Cmd+R`) after installing or upgrading so the new client bundle loads.

## Usage

1. Open the right sidebar, click **+** and pick the native **Workspace files** card on the guide page (the plugin adds no card of its own).
2. The pin lights automatically and the right sidebar splits into two panes (if two panes already exist or there is no room, the host's placement rules apply).
3. Click a file in the tree → it opens in DSH's native preview (a new preview tab by default). If a single line exceeds 2 MB, the native preview reports the 2 MB page limit; click **Preview in segments** below it to keep reading.
4. Click another file → another tab opens and the earlier ones stay; clicking an open file just focuses it. To go back to one in-place preview tab, open the **workspace-tree icon** menu and choose **In-place preview** (in that mode ⌘/Ctrl-click still opens a new tab). Choose **New tab per file** to switch back.
5. While pinned, click the crosshair button in the preview header to expand the tree to that file and highlight the whole row (folded folders open level by level).
6. To see hidden entries too, open the **workspace-tree icon** menu and check **Show hidden files/folders**: the tree lists dot-prefixed hidden files and directories at once; uncheck it to filter them out again.
7. While reading code, hold **⌘** (Windows / Linux: **Ctrl**) and click a function, class or method name to jump to its definition; same-file jumps scroll, cross-file jumps open in the preview pane, **⇧ + click** opens a new tab, and the **← / →** controls go back and forward.
8. Choose **Pin** in the menu (it reads "Pinned" on the right) to hand control back to the host; choose it again to pin again. The last menu item — **About & support** — opens the feedback dialog.

## Security and privacy

- Read-only: the plugin has no write capability and never changes host file permissions.
- Ordinary previews never read file contents: the plugin only hands file addresses to the native preview, which keeps the host's workspace and permission checks. The oversized fallback reads only 256 KiB windows through the host's existing `readBytes`; it adds no Host route, writes nothing and keeps no whole-file buffer.
- No data is collected or uploaded; the pin state and preview-mode memory live only in local `localStorage`.
- Code navigation's Host half has two read-only routes: each query is scoped to the Session and its `cwd`, and the answer carries only definition paths and line numbers — never file contents, and nothing is written. The client only reads the rendered preview text to locate the click; it never modifies host nodes.

## Compatibility

- Requires DSH `>= 0.2.2-rc.5`.
- **Platform**: works on macOS, Windows and Linux wherever DSH runs. The plugin is plain client-side JavaScript: it has no native modules, no OS-specific code, and no extra runtime dependencies (shortcuts: ⌘ on macOS, Ctrl on Windows and Linux).
- **Code navigation prerequisite**: the profile needs the language service (`@deepseek-ai/dsh-lsp` + `@deepseek-ai/dsh-lsp-stdio` plus a server per language, such as `dsh-lsp-php` or `typescript-language-server`; Vue is not supported because Volar needs an editor-side tsserver bridge. For an extension with no configured server, the plugin first detects a server already installed on the machine and registers it for the current session (no restart; the entry is also written to the profile); when nothing is installed, a "missing language service" dialog offers one-click install and enable, falling back to a copyable install brief for an AI assistant. Configuration templates live in `docs/语言服务.md`.
- Uses only public right-sidebar APIs; it does not replace host UI or interfere with other plugins.

## Join the discussion

QQ group: **391528810** — scan to join.

Version 0.15.2 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). The "Support the project" section of the README has the author's donation codes; **About & support** in the files-header icon menu opens the same dialog inside DSH, where QR codes can be enlarged in place; **Plugin details ›** in the dialog jumps to this plugin's page in DSH's Plugins panel, ready for enabling, disabling or configuring.

## Support

| About & support | QR code enlarged in-app |
| --- | --- |
| ![About & support dialog](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/support.en.png) | ![Enlarged QR code](https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/zoom.en.png) |

[![LaravelAdmin QQ group QR code](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

| Alipay | WeChat Pay |
| --- | --- |
| [![Alipay QR code](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![WeChat Pay QR code](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |
