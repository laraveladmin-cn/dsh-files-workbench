# Workspace Files Workbench · dsh-files-workbench

**It does not redraw the DeepSeek Harness "Files" page — it adds a single icon to that page's own header. Its menu holds five items: pin, new-tab preview, in-place preview, show hidden files/folders and about & support (the two preview rows appear only while pinned). Opening the tree pins it and splits the right sidebar automatically; clicking a file hands it to DSH's native preview — by default every file opens in a new tab, exactly like an editor, with a switch back to in-place replacement. The tree never moves, and Markdown, syntax highlighting, images, PDF and Office preview all stay native.**

<!--LANG_SWITCH-->
[简体中文](../../README.md) · [繁體中文](zh-Hant.md) · **English** · [العربية](ar.md) · [Deutsch](de.md) · [Español](es.md) · [Français](fr.md) · [हिन्दी](hi.md) · [Bahasa Indonesia](id.md) · [Italiano](it.md) · [日本語](ja.md) · [한국어](ko.md) · [Nederlands](nl.md) · [Polski](pl.md) · [Português](pt.md) · [Русский](ru.md) · [ไทย](th.md) · [Türkçe](tr.md) · [Tiếng Việt](vi.md)

`dsh-files-workbench` · v0.24.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## What it solves

On DSH's native Files page the tree steps aside for the preview and the next click replaces it. Keeping "tree pinned on one side, native preview following on the other" needs manual docking and is undone by the next click.

This plugin fills that gap without replacing anything:

- **JSON preview (folding & JSON5, on by default)**: `.json`/`.jsonc`/`.json5` open in a controlled foldable JSON tree (root expanded, nested containers collapsed, expand/collapse all); the host's **Auto wrap** toggle applies to both the tree and the source view (on by default) — in the tree, long keys, values and comments wrap inside the pane, and turning it off returns to one-line rows with horizontal scrolling; **Collapse all / Expand all** are disabled once everything is already collapsed/expanded (and both when there is nothing to fold); switch to source for JSON5 syntax highlighting; the source view shares the CodeMirror fold gutter with per-block folding and view-aware Collapse all / Expand all; a read-only **Format view / Show original** toggle pretty-prints unformatted or one-line JSON for folding without writing the file; no-fold content disables the buttons with an explanation; strict `.json` offers a JSON5 fallback; search, selection-to-chat and auto-refresh are supported; toggle it in the menu.
- **Config file highlighting (on by default)**: `.env.example`, `.env.local`, `.env.production` and other `.env.*` templates plus `.gitignore` / `.gitignore.example` open in a read-only highlighted view (comments, keys, `=`, values, quotes, `export`; comments, negation `!`, directory `/`, globs and escapes); `.dockerignore`, `.npmignore`, `.eslintignore`, `.prettierignore`, `.vscodeignore` and other common ignore files plus `.gitattributes` (attribute syntax: `-attr`/`!attr`/`attr=value`, quotes, globs, macros) are covered too; preview typography and dotenv colours follow the DSH native code theme; `.env` itself keeps the host preview and unknown `*.example` names such as `config.example` stay plain text; turn it off with the **Config file highlighting** menu row.
- **File management (on by default)**: the workspace tree's file/directory context menu adds **Find in Files…**, **Replace in Files…** (directories) and **Rename…**, **Delete…** (files and directories). Right-clicking an empty project root or blank tree surface opens the same shared directory menu, so the host's **Show in Finder**, **Copy folder path**, **New File** and **New Folder** are reachable there; root-only rename/delete/cut/copy entries are removed. Find scans the chosen folder recursively, skips common dependency/build folders and `.gitignore` by default (ignored and hidden entries can be shown), supports case/whole-word/regex and include/exclude globs, groups matches by file and jumps to the matching preview line; replace previews the affected files first, guards every file by version and keeps line endings/BOM; delete moves to the system trash by default and only asks for an explicit confirmed permanent delete when trash is unavailable; rename/delete keep open preview tabs in sync. File and non-root directory menus also offer single-entry **Cut / Copy / Paste** (including file-tree Cmd/Ctrl+C, X and V) backed by a window-local, same-session clipboard; conflicts are auto-numbered and never overwritten, and a cut clears only after success. In the DSH desktop app, drop OS files/folders onto a directory row, empty-directory note or blank root to import copies (sources are never deleted; hidden entries and directories are copied recursively, symlinks are not followed, conflicts are auto-numbered, and partial failures are reported per item). When the tree is pinned, file drags inside the right sidebar are owned by the plugin in the capture phase: the host's full-window "drag files here to add them" mask is suppressed and drops do not also add to chat there; the pinned tree/preview sidebar is kept above the host mask whenever a drag shows it, non-tree targets such as the preview only say "Drop onto a folder", and valid tree targets show the import guide and import. Dragging over the conversation area keeps the host chat drop behavior, and its illustration, title and description are shifted into the remaining conversation area so the invitation text stays visible. The clipboard is not the OS file clipboard, and drag-in is unavailable in a plain web browser (visible notice). The **File management** menu switch turns the whole feature off, removes the drag/clipboard listeners and clears the clipboard. Double-clicking the path at the top of the Files page (or a visible preview-header path) copies that full absolute path with a localized copied/failed toast; it honors the existing **Copy path button** switch (when off, native text selection is left untouched) and clears the double-click text selection.
- **Foldable code preview (on by default)**: code files such as JS/TS/JSX/TSX, Python, Java, C/C++, Go, Rust, PHP, Blade templates (`.blade.php`/`.blade`), CSS/SCSS/Sass/Less, HTML, YAML, SQL, XML (including `.iml`/`.csproj`/`.pom` and other XML variants) and Vue open directly in the existing preview with folding/expansion; the host's rendered HTML view is still available under Open with; Blade folds block directives such as `@if`, `@foreach` and `@section`; **`.sh`/`.bash`/`.zsh`** and **`.gitmodules`/`.gitconfig`** get shell / Git config highlighting and folding inside the host native preview tab (reusing the host toolbar); **Dockerfile/Containerfile** files (`Dockerfile`, `Dockerfile.*`, `Containerfile`, `Containerfile.*`) get Dockerfile syntax highlighting inside the host native `text` preview (native toolbar preserved; no folding); **nginx configs** (`nginx.conf`, `*.nginx.conf`, `.conf` under nginx paths) get nginx highlighting and `{}` folding inside the host native `text` preview (generic `.conf` keeps the host INI view); **`.git/config`**, **`.git/config.worktree`**, **`.git/worktrees/*/config`** and extensionless `gitconfig` get Git config highlighting inside the host native `text` preview (shared plain-body shadow with Dockerfile; native toolbar preserved; no `[section]` folding on that path; generic `config` is not matched); **extensionless/`.sample` shebang hooks** (e.g. `.githooks/post-commit`) get shell highlighting and block folding inside the host native `text` preview via the shared plain-body shadow (native toolbar preserved; the host Open with menu still labels them as plain text; non-shell interpreters such as `#!/usr/bin/env php` stay plain — see upstream proposal 07). **Non-`.php` files starting with a `<?php` opening tag** (for example `.php_cs`) also get PHP highlighting and folding inside the native text preview (an incidental `<?php` mention in a document is not enough). Turn it off with the **Code folding preview** switch in the menu.
- **Native page, enhanced**: path, refresh, search and the VS Code menu stay exactly where they are; the only addition is a single **workspace-tree icon** at the right of that header. It opens a five-row menu — **Pin** (with a "Pinned / Not pinned" state label on the right), **New tab per file**, **In-place preview** (the two preview rows show a checkmark for the current mode and appear only while pinned), **Show hidden files/folders** (the tree lists hidden entries while it is checked), a divider, and **About & support**. Choosing a row keeps the menu open so you can switch several options in a row.
- **Pinned on open**: as soon as the tree tab appears the pin lights up and the right sidebar splits into two panes — tree on the left, preview on the right. The pin state is remembered per session, and a manual unpin is not silently re-enabled.
- **Native preview**: file contents are rendered by DSH's own preview types (Markdown, syntax highlighting, images, PDF, Office…). The plugin never reads a file, converts content or asks for write access.
- **New tab by default, like an editor**: every file you click opens a new tab in the preview pane and keeps the previous ones; clicking a file that is already open just focuses its tab. The default page the host seeds when splitting is taken over only by the first preview.
- **In-place replacement on demand**: choose **In-place preview** in the icon's menu to get the old behaviour back — one preview tab per pane, clicking another file swaps its content. In that mode **⌘/Ctrl-click** still opens a new tab. The mode is remembered per session and survives restarts.
- **Show hidden files/folders**: check **Show hidden files/folders** in the menu and the tree immediately lists dot-prefixed hidden files and directories such as `.git`, `.trae` and `.DS_Store`; unchecking hides them again. It is the same choice the host's own eye button in the search bar edits, kept per workspace, survives a reload, and the menu's checkmark always matches that switch.
- **Still works after a reload**: after refreshing the page or restarting DSH the host restores the previous two-pane layout while the plugin's memory is empty. Before opening a file the plugin adopts the preview pane the host has already drawn (reading the page structure only, never the host layout storage), so clicks still land in that pane; if the panes were merged, the next click splits them again.
- **Chat links land in the preview pane**: while pinned, opening a file from an AI conversation (including a line-number reference) goes straight into the preview pane instead of flashing in the tree pane first; if only one pane exists the plugin splits it and opens the file directly in the new pane. Web links in a conversation (HTTP/HTTPS, opened by the host as a browser tab) also land in the preview pane instead of covering the fixed tree.
- **Selection actions**: select text in a preview and right-click — **Copy selection**, **Paste into new conversation** and **Paste into recent conversation**, one flat three-row list (no submenu). Adding writes the file path, the selected range and the text into the target conversation's composer (draft only, never sent) and switches to that conversation. Code and plain-text previews quote the exact line/column range; Markdown, PDF and Office previews quote the file path (plus the page range for PDF/Office) without inventing line numbers, and the oversized-file **segmented preview** quotes its own visible text only (no gutter numbers, no fake line breaks at hard wraps). **Excel / CSV / TSV** are drawn on a canvas without a DOM selection: select cells, press **⌘/Ctrl+C**, then use the preview header's action group to paste the copied range as a `tsv`-fenced quote; without a fresh copy it falls back to the file path. Image and binary previews still quote the path only. For web pages, install the community plugin **`dsh-builtin-browser`** (`dsh plugin --profile desktop add dsh-builtin-browser`) to browse and quote page selections; local `.html` files can switch **Open with › Code/Plain text** for exact line/column quotes.
- **One-click reveal**: while pinned, the preview header gains a crosshair button. One click expands the pinned tree to that file, scrolls it into view and highlights the whole row. Folded folders open level by level, the highlight follows when you preview another file, and unpinning hides the button.
- **File/directory right-click into a conversation**: right-clicking a file or directory in the workspace tree adds **Paste into new conversation** and **Paste into recent conversation** at the end of the menu — a file quotes `File: <absolute path>`, a directory quotes `Directory: <absolute path>` (label with a trailing `/`); the quote fills the target composer without sending and switches to that conversation. It shares the **Paste into conversation** switch with the preview entries.
- **About & support**: the last item in the icon's menu opens a built-in dialog that says which plugin it belongs to, with the QQ group **391528810**, the author's donation QR codes, the plugin version and the GitHub / Gitee repositories; **Plugin details ›** at the bottom opens the bundle's page in DSH's Plugins panel for enabling, disabling or configuring it, and clicking a QR code enlarges it inside DSH instead of opening a browser.
- **19 UI languages**: wording follows the DSH language live. The published artifacts are `client.js` plus the lazy `client.fold-core.js` and per-language `client.fold-<group>.js` chunks loaded on demand the first time code folding is used — no build step, no extra runtime dependencies, plain JavaScript.

## Screenshots

![Screenshot: pinned directory tree on the left, DSH's native code preview on the right, one tab per file by default](../images/preview-pinned.en.webp)

| ② Tree menu | ③ Right-click on a selection |
| --- | --- |
| ![Screenshot: the tree menu with pin, new-tab / in-place preview, show hidden files, fourteen feature switches and About & support](../images/preview-menu.en.webp) | ![Screenshot: after selecting code, the right-click menu with three items: Copy selection / Paste into new conversation / Paste into recent conversation](../images/preview-selection.en.webp) |

| ④ Reference lands in the composer | ⑤ Segmented preview for oversized files |
| --- | --- |
| ![Screenshot: the code reference appears as a pill in the conversation composer — draft only, never sent automatically](../images/preview-chat.en.webp) | ![Screenshot: segmented preview of an oversized file, only 256 KiB per segment, with previous / next / jump to byte / copy this segment](../images/preview-segmented.en.webp) |

**How to open it**

| ① Open the right sidebar | ② Pick “Workspace files” |
| --- | --- |
| ![Click the “Open right sidebar” icon at the top right of the session](../images/open.en.png) | ![Pick the native “Workspace files” card on the Start page; the tree pins itself and splits the sidebar](../images/guide.en.png) |

## Install

- **Plugin marketplace / npm**: search for `dsh-files-workbench` in the DSH plugin marketplace, or run `dsh plugin --profile <profile> add dsh-files-workbench` for any profile, then enable it.
- **Local directory**: DSH **Plugins** → **Add plugin** → pick this repository directory; or let the agent run `plugin_manager` `install_bundle` with the absolute path of this directory.
- **Restart DSH** (macOS `Cmd+Q`, then open it again) or refresh the page (`Cmd+R`) so the new client bundle is loaded.

Uninstall: remove the plugin from the **Plugins** list, or `plugin_manager` `remove_bundle`.

## Usage

1. Open the right sidebar and click **+** at the top, then the native **Workspace files** card on the guide page (the plugin adds no card of its own; it only enhances that native page).
2. The tree opens, its pin lights up automatically and the right sidebar splits into two panes (if two panes already exist or there is no room, the host's placement rules apply and the pin stays on).
3. Click a file in the tree → the native preview opens in the other pane (a new preview tab by default).
4. Click another file → another tab opens and every earlier tab stays; clicking an open file just focuses it. To go back to one in-place preview tab, open the **workspace-tree icon** menu and choose **In-place preview** (the two rows show the current mode with a checkmark; in that mode ⌘/Ctrl-click still opens a new tab). Choose **New tab per file** to switch back.
5. While pinned, the preview header shows a crosshair button: click it to expand the tree to the file being previewed, scroll it into view and highlight the whole row (folded folders open level by level).
6. To see hidden entries too, open the **workspace-tree icon** menu and check **Show hidden files/folders**: the tree lists dot-prefixed hidden files and directories at once; uncheck it to filter them out again.
7. Want the host behaviour back? Choose **Pin** in the menu (it reads "Pinned" on the right) to unpin; choose it again to pin again.
8. Feedback, donation or QR codes: **About & support**, the last item in the menu.

## Relation to the native "Files" page

- **Enhancement, not replacement**: no page type of its own, no hand-drawn preview, no file-reading logic.
- The only visual addition is the single icon and its menu in the native page's header; pinning only arranges the layout and unpinning hands control back to the host.
- It does not take over other tabs, read other plugins' DOM, or change host permissions or workspace boundaries.

## How it works (for contributors)

- One entry button is injected into the native files header via `ctx.slots.inject('sidebar.right.tab.files.actions', …)` — that slot is declared by the native files package inside `FilesBody` and carries the per-session `absolutePath`. The button opens a menu the plugin draws itself (`role="menu"` + `menuitemcheckbox` / `menuitem`).
- The pin state lives only in `localStorage` (per session); opening the files page pins once automatically, a manual unpin is not re-enabled, and the **Pin** row exposes its state through `aria-checked` plus the "Pinned / Not pinned" label.
- While pinned, the plugin intercepts file-row clicks in the capture phase on the native files page (directory rows, the unpinned state and every other click are untouched), resolves the `dsh-resource://file/session/<sid>/<path>` address and calls `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` straight into the preview pane, so the tree's pane never flickers. When a click is not intercepted (e.g. the host opens a file programmatically), the plugin falls back to the observation route: it finds the host's tab in the `ctx.sidebarRight.openTabs` snapshot, re-opens it with `openResource(..., { replaceTab })` in the pinned pane and closes the host's copy in a `setTimeout` — changing the layout inside the same notification crashes the surface.
- After a reload or restart the two panes are the host's own restoration while the plugin memory is empty: before opening a file the plugin adopts the pane the host has already drawn with `adoptPreviewPane` (reading the page structure only, never the `dsh.sidebar-right.v1.*` storage) and records its existing tabs in `opened`; if the panes were merged it splits again.
- Show hidden files/folders: the tree and its hidden-entry filter belong to the host, whose eye button lives in the search bar (`[data-files-show-hidden]`) and whose choice is stored in the host's own `dsh.sidebar-files.workspace-search.v1`. The plugin keeps no copy: the menu row only **forwards** one press — opening the search bar when it is closed, pressing the eye, then closing the bar again in the same task, so no intermediate state is painted. The checkmark is read from the eye's `aria-pressed` (or, while the bar is closed, from the host's stored per-workspace choice), so it stays right after a reload too. A host without that switch leaves the row a no-op instead of failing.
- Preview mode: `localStorage` stores `modes[sessionId]` per session (the default `tabs` is never written). In `tabs` mode the plugin remembers the preview tabs it opened (`opened`, capped at 64) so it only focuses its own tabs; in `replace` mode it points `replaceTab` at that pane's current preview tab for in-place replacement. The two mode rows appear only while pinned and keep the menu open when chosen.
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

| About & support | QR code enlarged in-app |
| --- | --- |
| ![About & support dialog](../images/support.en.png) | ![Enlarged QR code](../images/zoom.en.png) |

The same entry lives inside the plugin: the files-header icon → “About & support” in its menu, with the version, the QQ group QR code and the donation codes; a QR code is enlarged inside DSH rather than opening a browser.

## License

MIT © 2026 zhangshiping
- **Preview search**: press **⌘F** (Windows / Linux: **Ctrl+F**; **Ctrl+Shift+F** when the host takes it over) in any open preview to summon the find bar: type to search with a "3 / 17" counter, **Enter / ⇧Enter** (or **F3 / ⇧F3**) cycles matches (wrapping around) and highlights the current one, **Aa** toggles case sensitivity, **Esc** closes it. A **search** icon sits beside the copy control in the preview header, and the segmented preview control row carries its own **search** button as the fallback when the shortcut is unavailable. Works for code, plain text, Markdown, PDF/Office (loaded pages only) and oversized segmented files; Excel/HTML/images are not searchable — switch CSV/TSV/HTML to the Code/Plain text view first. Oversized files are scanned in the background with visible progress and a cancel button; at most 5,000 matches are kept and the whole file is never loaded into memory.
