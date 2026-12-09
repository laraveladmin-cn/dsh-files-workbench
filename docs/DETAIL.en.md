<!--LANG_SWITCH-->
[简体中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh.md) · [繁體中文](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.zh-Hant.md) · **English** · [العربية](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ar.md) · [Deutsch](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.de.md) · [Español](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.es.md) · [Français](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.fr.md) · [हिन्दी](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.hi.md) · [Bahasa Indonesia](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.id.md) · [Italiano](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.it.md) · [日本語](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ja.md) · [한국어](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ko.md) · [Nederlands](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.nl.md) · [Polski](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pl.md) · [Português](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.pt.md) · [Русский](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.ru.md) · [ไทย](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.th.md) · [Türkçe](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.tr.md) · [Tiếng Việt](https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.vi.md)

![The native Files page header gains one workspace-tree icon whose menu holds pin, the preview modes, show hidden files and other options; the right pane shows two native preview tabs](images/window.en.png)

**Workspace Files Workbench** is not another file browser: it enhances DeepSeek Harness's own "Files" page. It adds just one **workspace-tree icon** to that page's header, whose menu holds five items: pin, new-tab preview, in-place preview, show hidden files/folders and about & support (the two preview rows appear only while pinned). Opening the tree lights the pin and splits the right sidebar into two panes; clicking a file hands it to DSH's native preview. By default every file opens in a new preview tab, like an editor; one click switches back to a single in-place tab. Path, refresh, search and the VS Code menu stay untouched.

## Features

- **Native page, enhanced**: the Files page is not replaced or redrawn — only one entry icon and its menu are injected; the pin row reads "Pin" with a "Pinned / Not pinned" state on the right.
- **Pinned on open**: when the tree tab appears the pin lights up and the sidebar splits (tree left, preview right); the pin state is remembered per session and a manual unpin is not silently re-enabled.
- **Native preview**: Markdown rendering, syntax highlighting, images / PDF / Office all use the host's own preview types; the plugin never reads or converts file contents.
- **New tab by default, like an editor**: every clicked file opens a new preview tab and keeps the existing ones; clicking an open file focuses it. The host's seeded page is taken over only by the first preview.
- **In-place replacement on demand**: choose **In-place preview** in the icon's menu to go back to a single preview tab that swaps contents (the two rows are independent and a checkmark shows the current mode; they only matter while pinned); in that mode ⌘/Ctrl-click still opens a new tab. The mode is remembered per session.
- **Still works after a reload**: after a refresh or restart the host restores the two panes while the plugin memory is empty; the plugin adopts the pane already drawn on the page (reading the page structure only, never the host layout storage), so clicks still land there, and it splits again if the panes were merged.
- **Chat links land in the preview pane**: while pinned, opening a file from an AI conversation (including a line-number reference) goes straight into the preview pane instead of flashing in the tree pane first; if only one pane exists the plugin splits it and opens the file directly in the new pane.
- **One-click reveal**: while pinned, the preview header offers a crosshair button; clicking it expands the pinned tree to that file, scrolls it into view and highlights the whole row. Folded folders open level by level, and unpinning hides the button.
- **Show hidden files/folders**: check it in the menu and the tree immediately lists dot-prefixed hidden files and directories such as `.git`, `.trae` and `.DS_Store`; unchecking hides them again. It is the same choice the host's own eye button in the search bar edits, kept per workspace and surviving a reload, so the menu checkmark always matches that switch.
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
3. Click a file in the tree → it opens in DSH's native preview (a new preview tab by default).
4. Click another file → another tab opens and the earlier ones stay; clicking an open file just focuses it. To go back to one in-place preview tab, open the **workspace-tree icon** menu and choose **In-place preview** (in that mode ⌘/Ctrl-click still opens a new tab). Choose **New tab per file** to switch back.
5. While pinned, click the crosshair button in the preview header to expand the tree to that file and highlight the whole row (folded folders open level by level).
6. To see hidden entries too, open the **workspace-tree icon** menu and check **Show hidden files/folders**: the tree lists dot-prefixed hidden files and directories at once; uncheck it to filter them out again.
7. Choose **Pin** in the menu (it reads "Pinned" on the right) to hand control back to the host; choose it again to pin again. The last menu item — **About & support** — opens the feedback dialog.

## Security and privacy

- Read-only: the plugin has no write capability and never changes host file permissions.
- It never reads file contents: it only hands file addresses to the native preview, which keeps the host's workspace and permission checks.
- No data is collected or uploaded; the pin state and preview-mode memory live only in local `localStorage`.

## Compatibility

- Requires DSH `>= 0.2.2-rc.5`.
- **Platform**: works on macOS, Windows and Linux wherever DSH runs. The plugin is plain client-side JavaScript: it has no native modules, no OS-specific code, and no extra runtime dependencies (shortcuts: ⌘ on macOS, Ctrl on Windows and Linux).
- Uses only public right-sidebar APIs; it does not replace host UI or interfere with other plugins.

## Join the discussion

QQ group: **391528810** — scan to join.

[![LaravelAdmin QQ group QR code](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

Version 0.9.0 · [GitHub](https://github.com/laraveladmin-cn/dsh-files-workbench) · [Gitee](https://gitee.com/zsping1989/dsh-files-workbench). The "Support the project" section of the README has the author's donation codes; **About & support** in the files-header icon menu opens the same dialog inside DSH, where QR codes can be enlarged in place; **Plugin details ›** in the dialog jumps to this plugin's page in DSH's Plugins panel, ready for enabling, disabling or configuring.
