<!--LANG_SWITCH-->
[简体中文](DETAIL.zh.md) · [繁體中文](DETAIL.zh-Hant.md) · **English** · [العربية](DETAIL.ar.md) · [Deutsch](DETAIL.de.md) · [Español](DETAIL.es.md) · [Français](DETAIL.fr.md) · [हिन्दी](DETAIL.hi.md) · [Bahasa Indonesia](DETAIL.id.md) · [Italiano](DETAIL.it.md) · [日本語](DETAIL.ja.md) · [한국어](DETAIL.ko.md) · [Nederlands](DETAIL.nl.md) · [Polski](DETAIL.pl.md) · [Português](DETAIL.pt.md) · [Русский](DETAIL.ru.md) · [ไทย](DETAIL.th.md) · [Türkçe](DETAIL.tr.md) · [Tiếng Việt](DETAIL.vi.md)

![Two tabs: workspace file tree and code preview](images/split.en.png)

**Workspace Files Workbench** pins a "Workspace files" tree tab in the DSH right sidebar and keeps file contents in a separate "Code preview" tab. Clicking a file in the tree only updates the preview — the tree tab is never replaced. Clicking the pin on the tree tab title splits the sidebar so the tree and the preview stay side by side. Read-only, no extra dependencies, with 19 interface languages.

## Features

- **Pinned file tree**: the native workspace directory tree as a page tab; clicking files never replaces it.
- **In-place preview**: click file after file — the same preview tab updates in place instead of stacking up.
- **Pin = split**: one click splits the sidebar and puts a blank preview in the second pane; unpinning keeps the preview there for reuse.
- **Read-only by design**: no writes, renames or deletes; reads go through the host `workspaceFiles` capability and stay inside the workspace.
- **Follows the interface language**: copy for 19 interface languages, including right-to-left layout for Arabic.

## Usage

1. Open the right sidebar and click **+** at the top; the guide shows the **Workspace files** and **Code preview** cards.
2. Click **Workspace files** to open the tree, then click any file to view it in the preview tab.
3. To view side by side, click the pin at the left of the tree tab title; the sidebar splits and further file clicks open in the preview pane.

## Safety and privacy

- Read-only: the plugin offers no write capability and does not change host file permissions.
- Reads use the session-bound host capability and never read content outside the workspace.
- Nothing is collected or uploaded; the pinned flag lives only in local `localStorage`.

## Compatibility

- Requires DSH `>= 0.2.2-rc.5`.
- Uses only the host's public right-sidebar APIs; it does not replace host UI or interfere with other plugins.

## Join the discussion

QQ group: **391528810** — scan to join.

[![LaravelAdmin QQ group QR code](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

If the workbench helps you, the README's “Support the project” section carries the author's donation QR codes; the ♥ button in the tree tab's title bar opens the same information inside DSH.
