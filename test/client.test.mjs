/**
 * Client contract tests: the plugin decorates the official workspace-files
 * page with a pin and a support button, routes the native preview into the
 * split pane while the pin is lit, and shows the version and repositories in
 * the support dialog. It must never draw a page or a viewer of its own.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const client = readFileSync(join(ROOT, 'dist', 'client.js'), 'utf8')
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))

test('the plugin decorates the official files page and adds one narrow fallback viewer', () => {
  // The only tab type is the oversized-file fallback: it recognizes file
  // addresses but canOpen claims them only when the entry asked for one (or
  // its tab is already open), so ordinary files stay with the host's preview.
  const registrations = client.match(/sidebarRightTabs\.register\(/g) ?? []
  assert.equal(registrations.length, 2, 'two registration call sites: oversized fallback + shared special preview installer')
  assert.ok(client.includes("const LARGE_PREVIEW_KIND = 'files-workbench-large-preview'"), 'fallback kind is missing')
  assert.ok(client.includes('canOpen: largePreviewCanOpen'), 'fallback must gate claims')
  assert.ok(client.includes("name: 'sidebar.right.pane.tab', key: LARGE_PREVIEW_ID"), 'fallback body is missing')
  // DOC-21/22/23/24 special previews are parked until the host supports
  // filename/path predicates in documentPreviews: their custom tab types are
  // not installed, so suffixless/unsafe files keep the host's native text
  // preview and toolbar. Safe suffixes use the DOC-17 document previews path.
  assert.ok(!client.includes("'files-workbench: nginx preview'"), 'nginx custom preview must stay unregistered')
  assert.ok(!client.includes("'files-workbench: dockerfile preview'"), 'dockerfile custom preview must stay unregistered')
  assert.ok(client.includes("'files-workbench: plain-body highlight'"), 'plain-body highlight hook is missing')
  assert.ok(client.includes("const PLAIN_BODY_HIGHLIGHT_ID = '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text'"), 'plain-body highlight must shade the host plain body, not register a custom tab')
  assert.ok(client.includes('priority: -1'), 'plain-body shadow must rank below the host body')
  assert.ok(client.includes('function plainBodyHighlightLanguage(path)'), 'plain-body path dispatch is missing')
  assert.ok(client.includes('function plainBodyContentLanguage(path, text)'), 'plain-body shebang content dispatch is missing')
  assert.ok(client.includes('function ShellPlainBody(props)'), 'shell plain-body viewer is missing')
  assert.ok(client.includes("id: 'dsh-files-workbench/shell-plain'"), 'shell plain body must identify itself')
  assert.ok(client.includes('revision: props.content'), 'shell plain body must refresh when the host reloads the file')
  assert.ok(client.includes("gitconfig: PLAIN_BODY_GITCONFIG_STYLE"), 'gitconfig tokens must be styled in the host plain body')
  assert.ok(client.includes("tokenizeGitconfig"), 'gitconfig plain-body tokenizer must be loaded from the gitconfig chunk')
  assert.ok(!client.includes("'files-workbench: git config preview'"), 'gitconfig custom preview must stay unregistered')
  assert.ok(!client.includes("'files-workbench: shell preview'"), 'shell custom preview must stay unregistered')
  assert.ok(!client.includes('openPlain('), 'plain host opens must not sniff shebang anymore')
  assert.ok(client.includes("['gitmodules', 'gitconfig']"), 'gitmodules must use the gitconfig code-fold language')
  assert.ok(client.includes("['gitconfig', 'gitconfig']"), '.gitconfig must use the gitconfig code-fold language')
  assert.ok(client.includes("['bash', 'shell']"), '.bash must use the shell code-fold language')
  assert.ok(client.includes("['conf', 'conf']"), '.conf must be claimed for path-aware nginx/ini dispatch')
  assert.ok(client.includes('codeFoldHostPrimitivesApi'), 'generic .conf must fall back to the host CodeBlock')
  assert.ok(client.includes('data-files-workbench-host-code'), 'host-code fallback marker is missing')
  assert.ok(client.includes("language === 'ini'"), 'CodeFoldBody must branch to the INI host-code fallback')
  // The two buttons live in the native page header's action slot.
  assert.ok(client.includes("ctx.slots.inject('sidebar.right.tab.files.actions'"), 'files.actions slot is not used')
  assert.ok(client.includes("data-files-workbench-pin"), 'pin button markup is missing')
  assert.ok(client.includes("data-files-workbench-support"), 'support button markup is missing')
  // One header entry only: the rest of the controls live in its menu.
  assert.match(client, /function FilesActions\(props\)/)
  assert.match(client, /data-files-workbench-entry/)
  assert.match(client, /'aria-haspopup': 'menu'/)
  assert.match(client, /role: 'menu'/)
  assert.match(client, /'aria-checked': command === true \? undefined : checked === true/)
  assert.match(client, /dsw-icon-workspace-tree-outline-regular/)
  assert.match(client, /function IconCheck/)
  // The menu closes when the page around it is used.
  assert.match(client, /document\.addEventListener\('pointerdown', onPointerDown, true\)/)
  assert.match(client, /event\.key !== 'Escape'/)
  // The options popover must escape the files pane's stacking context: a
  // fixed child would paint below the split divider and sibling preview.
  assert.ok(client.includes('ReactDOM.createPortal'), 'the options menu must portal to document.body')
  assert.match(client, /boxSizing: 'border-box'/, 'the menu width cap must include padding and border')
  assert.ok(client.includes('window.innerWidth - rect.right'), 'the menu should right-align with its trigger')
  assert.ok(client.includes('setMenu(null); setSupportOpen(true)'), 'the portaled menu must close before the support modal opens')
  // No leftover debug hook may ship.
  assert.ok(!client.includes('window.__fw'), 'the temporary debug hook is still present')
  // The native page keeps its own tree, preview, path, refresh and search.
  // The fallback reads only bounded byte windows through the host remote; it
  // never buffers the complete file or uses the line pager.
  assert.ok(client.includes('readBytes(sessionId, workspaceFileLocation(path, hostId), { range: { offset, length } }, signal)'), 'bounded byte-window read must pass a WorkspaceLocation')
  assert.ok(client.includes('function workspaceFileLocation(path, hostId)'), 'workspaceFiles calls must share the location helper')
  assert.ok(!client.includes('service.read(sessionId, path,'), 'workspaceFiles.read must not pass a bare path')
  assert.ok(!client.includes('service.readBytes(sessionId, path,'), 'workspaceFiles.readBytes must not pass a bare path')
  assert.ok(!client.includes('service.list(sessionId, path,'), 'workspaceFiles.list must not pass a bare path')
  assert.ok(!client.includes('remote.workspaceFiles.read('), 'fallback must not use the line pager')
  assert.ok(!client.includes('sidebar.files.navigator'), 'plugin still draws the tree itself')
})

test('the segmented entry matches the host empty-state action and uses theme tokens', () => {
  // The entry sits in the host preview's "cannot render" empty state, under
  // its 36px / 12px-corner "open" split button. Keep the same box, border and
  // label size, and keep the viewer's colors and code font on host tokens.
  assert.match(client, /height: 36, padding: '0 14px'/)
  assert.match(client, /borderRadius: 'var\(--dsw-radius-md, 12px\)'/)
  assert.match(client, /fontSize: 14, fontWeight: 400/)
  assert.ok(client.includes('var(--dsw-alias-state-warn-tertiary'))
  assert.ok(client.includes('var(--dsw-alias-state-warn-label'))
  assert.ok(client.includes('var(--ds-font-family-code'))
  // The host's unpreviewable slot wrapper uses inline display: contents, so
  // the entry adds a scoped row rule that only applies while it is visible.
  assert.ok(client.includes('data-slot="sidebar.right.tab.document.unpreviewable"'))
  assert.match(client, /display: flex !important; flex-direction: row/)
})

test('the pin lights itself and moves the native preview into the split pane', () => {
  assert.match(client, /autoPinned\.add\(key\)/)
  assert.match(client, /getSnapshot\(\)\.pins\[key\] !== true/)
  assert.match(client, /paneId = sidebar\.split\(\)/)
  assert.match(client, /sidebar\.openTabs\.subscribe\(reconcile\)/)
  assert.match(client, /sidebar\.openResource\(address, replaceTab === undefined/)
  assert.match(client, /safeClose\(sidebar, sourceTab\.tabId\)/)
})

test('the single header entry uses the host icon set and the native 28px footprint', () => {
  // Native sprite icons instead of hand-drawn shapes for the pin state.
  assert.match(client, /dsw-icon-pin-fill-regular/)
  assert.match(client, /dsw-icon-pin-outline-regular/)
  assert.match(client, /h\('use', \{ href: '#' \+ id \}\)/)
  // Same footprint as the native reload/search buttons.
  assert.match(client, /width: 28, height: 28, padding: 0, border: 'none', borderRadius: 6/)
  // The plugin's list entry must sort before the host's open-in-app action (default order 0).
  assert.match(client, /id: 'dsh-files-workbench\/actions', order: -10/)
  // Hover/focus feedback ships as one scoped stylesheet and is removed on dispose.
  assert.match(client, /data-files-workbench-style/)
  assert.match(client, /sheet\.remove\(\)/)
})

test('the support dialog shows the version and both repositories, and enlarges QR codes in-app', () => {
  assert.match(client, new RegExp(`const PLUGIN_VERSION = '${pkg.version.replaceAll('.', '\\.')}'`))
  assert.ok(client.includes('https://github.com/laraveladmin-cn/dsh-files-workbench'))
  assert.ok(client.includes('https://gitee.com/zsping1989/dsh-files-workbench'))
  assert.ok(client.includes("data-files-workbench-zoom"), 'in-app enlarged QR overlay is missing')
  assert.ok(!/h\('a', \{\s*href, target: '_blank'[\s\S]{0,120}style\.qrLink/.test(client), 'QR codes must not link away')
})

test('the preview header groups copy path and add-to-conversation behind one disclosure', () => {
  // One grouped control replaces the standalone copy button: it sorts before
  // the host's open-in-app control (default order 0), so it is the leftmost
  // control of the action group at the right of the header.
  assert.match(client, /id: 'dsh-files-workbench\/preview-actions', order: -5/)
  assert.match(client, /function PreviewActionGroup\(props\)/)
  assert.match(client, /data-files-workbench-preview-menu/)
  assert.match(client, /navMenuText\('previewActions'\)/)
  // Opening it hands a previewFile target to the host's shared context menu.
  assert.match(client, /ctx\.contextMenus\.open\(\{ kind: 'previewFile'/)
  // The menu rows are the same capabilities the feature switches control.
  assert.match(client, /state\.features\?\.copyPath !== false/)
  assert.match(client, /state\.features\?\.addToChat !== false/)
  assert.match(client, /navMenuText\('selectionMenu'\)/)
  assert.match(client, /t\('preview\.copyPath'\)/)
  assert.match(client, /t\('preview\.copyPathFailed'\)/)
  assert.match(client, /navMenuText\('addToChat'\)/)
  // The host's own copy glyph, so the control matches the native menus; the
  // disclosure chevron is drawn by the plugin.
  assert.match(client, /dsw-icon-copy-outline-regular/)
  assert.match(client, /function IconChevronDown/)
  assert.ok(!client.includes('function CopyPathAction'), 'the standalone copy button must be folded into the group')
  // Copying is independent from the pin: only the reveal control hides.
  const groupBlock = client.slice(client.indexOf('function PreviewActionGroup'), client.indexOf('function PreviewActions'))
  assert.ok(!groupBlock.includes('state.pins'), 'the preview action group must not depend on the pin')
})

test('the preview header gains a reveal control, but only while the tree is pinned', () => {
  assert.ok(client.includes("ctx.slots.inject('sidebar.right.tab.document.actions'"), 'document actions slot is not used')
  assert.match(client, /id: 'dsh-files-workbench\/locate'/)
  // Hidden without a fixed tree to reveal into.
  assert.match(client, /if \(state\.pins\[key\] !== true\) return null/)
  assert.match(client, /data-files-workbench-locate/)
  // A crosshair drawn like the heart, not a host sprite symbol.
  assert.match(client, /function IconLocate/)
  assert.match(client, /circle', \{ cx: 8, cy: 8, r: 4\.2 \}/)
  // Locating presses the host's own folder toggles and marks the matched row.
  assert.match(client, /querySelectorAll\('\[data-files-page\]'\)/)
  assert.match(client, /querySelector\('button\[aria-expanded\]'\)/)
  assert.match(client, /toggle\.click\(\)/)
  assert.match(client, /setAttribute\('data-files-workbench-located', ''\)/)
  assert.match(client, /scrollIntoView\(\{ block: 'nearest'/)
  // The located row borrows the host's own "current" fill.
  assert.match(client, /li\[data-files-workbench-located\] > div \{ background: var\(--dsw-alias-interactive-bg-active/)
})

test('preview mode defaults to tabs, remembers replace per session, and a modifier click forces a new tab', () => {
  assert.match(client, /const PREVIEW_MODES = \['tabs', 'replace'\]/)
  assert.match(client, /state\.modes\[key\] === 'replace' \? 'replace' : 'tabs'/, 'tabs must be the default mode')
  assert.match(client, /function setPreviewMode\(key, mode\)/)
  // The menu keeps a single slot in the native header: the pin first, then the
  // two preview-mode rows, a separator, and about & support last. The mode rows
  // only appear while pinned — without a fixed tree they change nothing.
  assert.match(client, /function MenuItem\(\{ label, icon, checked, state, onClick, probe, command, disabled, title, stateProbe \}\)/)
  assert.match(client, /data-files-workbench-mode-tabs/)
  assert.match(client, /data-files-workbench-mode-replace/)
  assert.match(client, /function IconTabs\(/)
  assert.match(client, /function IconInPlace\(/)
  // Replace mode only reuses the tab it opened itself; tab mode dedupes by address.
  assert.match(client, /function replaceTabFor\(/)
  assert.match(client, /function openPreviewTabOf\(/)
  assert.match(client, /opened:/)
  // ⌘/Ctrl click keeps the in-place mode but opens a new tab.
  assert.match(client, /const forceTabs = event\.metaKey \|\| event\.ctrlKey/)
  assert.match(client, /openInPreviewPane\(key, outcome\.address, \{ forceTabs \}\)/)
})

test('the pin row states the current status in words, not only as an action', () => {
  // A stable label plus the live status, so "pin / unpin" wording can no longer
  // leave the user guessing which state the tree is in.
  assert.match(client, /label: translate\('menu\.pin'\)/)
  assert.match(client, /state: pinned \? translate\('menu\.pinned'\) : translate\('menu\.unpinned'\)/)
  assert.match(client, /data-files-workbench-menu-state/)
  // The entry button carries a dot while pinned, so the state is visible even
  // before the menu is opened.
  assert.match(client, /'data-files-workbench-pinned': pinned \? '' : undefined/)
  assert.match(client, /data-files-workbench-pinned-badge/)
  assert.match(client, /style\.pinnedBadge/)
})

test('the menu reveals hidden entries through the host tree switch', () => {
  // Hidden entries belong to the host's own tree, so the row forwards to the
  // host's search-bar switch (and the host's per-workspace stored choice)
  // instead of keeping a second copy that could disagree with the tree.
  assert.match(client, /label: translate\('menu\.showHidden'\)/)
  assert.match(client, /data-files-workbench-show-hidden/)
  assert.match(client, /function IconEye\(/)
  assert.match(client, /function IconEyeOff\(/)
  assert.match(client, /const HOST_SEARCH_KEY = 'dsh\.sidebar-files\.workspace-search\.v1'/)
  assert.match(client, /const HOST_HIDDEN_SWITCH = '\[data-files-show-hidden\]'/)
  assert.match(client, /const HOST_SEARCH_TOGGLE = '\[data-files-search-toggle\]'/)
  assert.match(client, /function hostWorkspaceKey\(cwd\)/)
  assert.match(client, /function storedShowHidden\(cwd\)/)
  assert.match(client, /function hostShowHidden\(page\)/)
  assert.match(client, /button\.getAttribute\('aria-pressed'\) === 'true'/)
  // The host's own switch is pressed; the search bar that owns it is opened
  // for that one press and closed again, so the tree keeps the user's layout.
  assert.match(client, /button\.click\(\)\s*\n\s*pressed = true/)
  assert.match(client, /opener\.getAttribute\('aria-expanded'\) === 'true'/)
  assert.match(client, /requestAnimationFrame\(awaitSwitch\)/)
  // The choice is the host's (per workspace): opening the menu re-reads it,
  // from the drawn switch first and from the stored preference otherwise.
  assert.match(client, /setShowHidden\(live === undefined \? storedShowHidden\(absolutePath\) : live\)/)
})

test('a divider drag is remembered and restored when the split comes back', () => {
  // The tree/preview ratio the user dragged is kept per session, not per mount:
  // closing the preview pane merges the surface, and the next split replays it.
  assert.match(client, /function rememberSplitRatio\(key\)/)
  assert.match(client, /function restoreSplitRatio\(key\)/)
  assert.match(client, /function restoreSplitRatioLater\(key\)/)
  assert.match(client, /const SPLIT_RATIO_TOLERANCE = 0\.015/)
  assert.match(client, /const SPLIT_RATIO_MIN = 0\.16/)
  assert.match(client, /const SPLIT_RATIO_MAX = 0\.84/)
  assert.match(client, /function setSplitRatio\(key, ratio\)/)
  // The synthetic replay must not be mistaken for a user drag, and prototype
  // capture methods are restored afterwards.
  assert.match(client, /restoringSplit = true/)
  assert.match(client, /const proto = Element\.prototype/)
  assert.match(client, /proto\.setPointerCapture = noop/)
  // 0.8.4: the replay starts the moment the divider is inserted (before that
  // frame paints) instead of after fixed 80ms/240ms timers, so no 50/50 frame
  // is shown; one or two corrective frames follow.
  assert.match(client, /new MutationObserver\(\(\) => kick\(\)\)/)
  assert.match(client, /observer\.observe\(document\.body, \{ childList: true, subtree: true \}\)/)
  assert.doesNotMatch(client, /count === 0 \? 80 : 240/)
  assert.match(client, /function adoptPreviewPane[\s\S]*?restoreSplitRatioLater\(key\)/)
})

test('a restored layout with stale pane ids adopts the drawn pane and replays the width', () => {
  // The host persists the two-pane layout across app restarts, but the pane ids
  // a previous run remembered can be gone (a restart reuses other ids) and the
  // host's own sizes may be 50/50. Both the dead-pointer check and the startup
  // supervisor must recover without waiting for the next click.
  assert.match(client, /function rememberedPreviewPane\(key\)/)
  assert.match(client, /if \(preview === undefined\) return undefined/)
  assert.match(client, /return tree !== undefined && preview === tree \? undefined : preview/)
  assert.match(client, /function splitAroundTree\(tree\)/)
  assert.match(client, /splitOfPair\(tree, preview\) \?\? splitAroundTree\(tree\)/)
  assert.match(client, /function ensurePreviewPane[\s\S]*?rememberedPreviewPane\(key\) !== undefined\) return known\.paneId[\s\S]*?rememberPreview\(key, \{\}\)/)
  assert.match(client, /function openInPreviewPane[\s\S]*?rememberPreview\(key, \{\}\)[\s\S]*?known = \{\}/)
  assert.match(client, /rememberPreview\(key, rememberOpenedTab\(key, known, alive, existing\.tabId\)\)\s*\n\s*restoreSplitRatioLater\(key\)/)
  // Startup supervisor: adopt the drawn preview pane and replay the width while
  // the sidebar settles, retrying only while the tree is still missing.
  assert.match(client, /'files-workbench: restored split width'/)
  assert.match(client, /if \(rememberedPreviewPane\(key\) !== undefined\) \{[\s\S]*?restoreSplitRatioLater\(key\)/)
  assert.match(client, /if \(adoptPreviewPane\(key\) !== undefined\) return/)
  assert.match(client, /timer = setTimeout\(sync, 250\)/)
})

test('plain host file opens go straight into the pinned preview pane', () => {
  // Chat file links (and any other host surface) call the sidebar service with
  // the default placement. While pinned, claiming that call before the host
  // places the tab keeps the tree's pane from showing a copy first - the flash
  // the reroute path otherwise produces.
  assert.match(client, /function plainSidebarOpen\(options\)/)
  assert.match(client, /options\.preferNewPane !== true/)
  assert.match(client, /function paramsOf\(options\)/)
  assert.match(client, /address\.startsWith\(FILE_PREFIX \+ 'session\/'\)/)
  assert.match(client, /const wrapped = function openResource\(address, options\)/)
  assert.match(client, /openInPreviewPane\(key, address, options === undefined \? undefined : \{ params: options\.params \}\)/)
  assert.match(client, /'files-workbench: host file opens'/)
  assert.match(client, /const hadOwn = Object\.prototype\.hasOwnProperty\.call\(sidebar, 'openResource'\)/)
  assert.match(client, /else delete sidebar\.openResource/)
  // Navigation params (e.g. the line a chat link points at) survive the claim.
  assert.match(client, /\{ paneId, revealIfOpened: false, \.\.\.paramsOf\(options\) \}/)
  assert.match(client, /revealIfOpened: true, params: options\.params/)
})

test('plain chat browser links land beside the pinned tree, not in its pane', () => {
  // Chat HTTP(S) links call openTab('browser', { params: { url } }); the host
  // places that page in the active pane, which is the tree's own pane while the
  // session is pinned. Claim the plain browser open so it lands beside the tree
  // in the remembered preview pane instead of covering the fixed tree.
  assert.match(client, /function plainTabOpen\(options\)/)
  assert.match(client, /kind === 'browser'/)
  assert.match(client, /typeof options\.params\.url === 'string'/)
  assert.match(client, /const wrapped = function openTab\(kind, options\)/)
  assert.match(client, /'files-workbench: host browser links'/)
  assert.match(client, /const key = sessionKey\(sidebar\.mounted\.getSnapshot\(\)\)/)
  assert.match(client, /const hadOwn = Object\.prototype\.hasOwnProperty\.call\(sidebar, 'openTab'\)/)
  assert.match(client, /else delete sidebar\.openTab/)
  // Navigation params travel with the claimed open, and only an empty seed page
  // gives way; an already open preview tab stays.
  assert.match(client, /original\.call\(sidebar, kind, replaceTab === undefined/)
  assert.match(client, /known\.seedTabId === known\.tabId/)
})

test('code navigation uses the Host bridge and never takes over the preview', () => {
  // The browser half reaches the LSP seam only through the plugin's Host routes.
  assert.ok(client.includes("const NAV_ROUTE = '/files-workbench/lsp'"), 'query route is missing')
  assert.ok(client.includes("const NAV_STATUS_ROUTE = '/files-workbench/lsp/status'"), 'status route is missing')
  assert.match(client, /function installNavigation\(\)/)
  // A jump is the host's own open: cross-file replaces the clicked tab, same-file
  // only delivers the line, and the modifier-click keeps the preview type.
  assert.match(client, /replaceTab: hit\.tabId/)
  // The jump respects the menu's preview mode: new tab in "tabs" mode, the
  // current tab in "replace" mode, and Shift always forces a new tab.
  assert.match(client, /previewModeOf\(sessionKey\(hit\.sessionId\)\) === 'tabs'/)
  assert.ok(!/documentPreviews\.register/.test(client), 'the plugin must not claim a preview renderer')
  // The only node the plugin draws over the preview is its own underline.
  assert.ok(client.includes('data-files-workbench-underline'), 'hover underline is missing')
  assert.ok(client.includes('data-files-workbench-nav-back'), 'history back control is missing')
  assert.ok(client.includes('data-files-workbench-nav-toast'), 'feedback toast is missing')
  // The host's code body and line anchors are read, never rewritten.
  assert.ok(client.includes("pre .line") || client.includes("querySelectorAll('.line')"))
  assert.ok(client.includes('[data-textpreview-line'))
  assert.ok(!client.includes('appendChild(row'), 'the plugin must not wrap host preview rows')
  // A missing server for the file type opens a copyable install brief instead of
  // a dead-end toast.
  assert.ok(client.includes('data-files-workbench-nav-install'), 'install dialog markup is missing')
  assert.ok(client.includes('data-files-workbench-nav-copy-prompt'), 'copy button is missing')
  assert.ok(client.includes('NAV_INSTALL_STRINGS'), 'install brief translations are missing')
  assert.ok(client.includes('navInstallText'), 'install dialog text helper is missing')
  assert.ok(client.includes('navigator.clipboard'), 'clipboard copy is missing')
  assert.ok(client.includes('navInstallDismissed'), 'install dialog must not nag after dismissal')
  // Dismissing the dialog used to hide the install path for the rest of the page
  // session; the light toast now carries a "configure" action that reopens it.
  assert.ok(client.includes('data-files-workbench-nav-action'), 'toast action button is missing')
  assert.ok(client.includes('navReopenInstall'), 'reopen-install helper is missing')
  assert.ok(client.includes("navInstallText('configure')"), 'the toast action must use the configure label')
  // A missing server is provisioned by the plugin itself: detect, register on
  // the live seam, persist for the next launch, and offer one-click install.
  assert.ok(client.includes("const NAV_SETUP_ROUTE = '/files-workbench/lsp/setup'"))
  assert.ok(client.includes('navRequestSetup'))
  assert.ok(client.includes('navInstallAndEnable'))
  assert.ok(client.includes('data-files-workbench-nav-auto'))
  // The menu carries feature switches so a reader can turn a control off when
  // the host or another plugin provides the same capability.
  assert.ok(client.includes('data-files-workbench-toggle-copy-path'))
  assert.ok(client.includes('data-files-workbench-toggle-locate'))
  assert.ok(client.includes('data-files-workbench-toggle-navigation'))
  assert.ok(client.includes("const FEATURE_NAMES = ['copyPath', 'locate', 'navigation', 'selectionMenu', 'addToChat', 'symlinks', 'segmentedPreview', 'previewSearch', 'hotReload', 'closeAllMenu', 'codeFolding', 'jsonPreview', 'autoWrap', 'configHighlight', 'fileManagement', 'autoSave', 'ideEdit', 'pathEdit']"))
  assert.match(client, /DEFAULT_FEATURES = \{ copyPath: true, locate: true, navigation: true, selectionMenu: true, addToChat: true, symlinks: true, segmentedPreview: true, previewSearch: true, hotReload: true, closeAllMenu: true, codeFolding: true, jsonPreview: true, autoWrap: true, configHighlight: true, fileManagement: true, autoSave: true, ideEdit: false, pathEdit: true \}/)
  assert.ok(client.includes('data-files-workbench-toggle-code-folding'), 'code-folding toggle is missing')
  assert.ok(client.includes('data-files-workbench-toggle-json-preview'), 'json-preview toggle is missing')
  assert.ok(client.includes('data-files-workbench-toggle-config-highlight'), 'config-highlight toggle is missing')
  assert.ok(client.includes('data-files-workbench-toggle-file-management'), 'file-management toggle is missing')
  assert.ok(client.includes('data-files-workbench-toggle-segmented'), 'segmented-preview toggle is missing')
  assert.ok(client.includes('function installNavigationFeature()'))
  assert.match(client, /state\.features\.copyPath === false/)
  assert.match(client, /state\.features\.locate === false/)
  // Symlinked files: resolve the link on the Host before the native preview
  // reads it, and let the menu switch turn that behavior off.
  assert.ok(client.includes('data-files-workbench-toggle-symlinks'))
  // Selection actions: right-click menu (copy selection + add to conversation)
  // over the preview body, and the same add-to-conversation rows in the
  // header group. The selectionMenu switch owns the right-click takeover;
  // addToChat only trims the conversation rows.
  assert.ok(client.includes('data-files-workbench-toggle-add-to-chat'))
  assert.ok(client.includes('data-files-workbench-toggle-selection-menu'))
  assert.match(client, /const want = getSnapshot\(\)\.features\?\.selectionMenu !== false/)
  // Oversized single-line fallback: the entry is offered only inside the host's
  // `too-large` empty state, opens the same file address with an explicit kind,
  // and reads bounded windows instead of the full file.
  assert.ok(client.includes("ctx.slots.inject('sidebar.right.tab.document.unpreviewable'"), 'fallback entry slot is missing')
  assert.ok(client.includes("host.getAttribute('data-textpreview-failed') === 'workspace-file/too-large'"), 'fallback must key off the host failure marker')
  assert.ok(client.includes('data-files-workbench-segmented-open'), 'fallback entry markup is missing')
  assert.ok(client.includes('kind: LARGE_PREVIEW_KIND'), 'fallback open does not name its kind')
  assert.ok(client.includes('largePendingOpen.add(address)'), 'fallback open does not gate canOpen')
  assert.ok(client.includes("'dsh-files-workbench/selection'"))
  assert.ok(client.includes("'previewSelection'"))
  assert.ok(client.includes('installSelectionActions'))
  assert.ok(client.includes('function navSelectionTarget'))
  assert.ok(client.includes('function navSelectionQuote'))
  assert.ok(client.includes('function navRecentSessionOf'))
  assert.ok(client.includes('function navAddToNewChat'))
  assert.ok(client.includes('function navAddToRecentChat'))
  assert.ok(client.includes('input.insertQuote('))
  assert.ok(client.includes('connectWorkspace('))
  assert.ok(client.includes('openSession('))
  assert.ok(client.includes("ctx.slots.inject('contextMenu.icon'"))
  // The selection menu is one flat list — copy / new conversation / recent
  // conversation — with no nested submenu for the two conversation targets.
  assert.ok(client.includes("id: 'new-chat'"))
  assert.ok(client.includes("id: 'recent-chat'"))
  assert.ok(client.includes("id: 'current-chat'"), 'current-conversation row is missing')
  assert.ok(client.includes("navMenuText('currentChat')"), 'current-conversation label is missing')
  assert.ok(client.includes('function navMainSessionId()'), 'main-view Session lookup is missing')
  assert.ok(client.includes('function navAddToCurrentChat('), 'current-conversation insertion is missing')
  assert.ok(client.includes('retainedBy?.mainView'), 'main-view access must use the public Session snapshot')
  assert.ok(client.includes('ctx.uiSession?.adapter?.current?.getSnapshot?.().key'), 'current binding tie-breaker is missing')
  assert.match(client, /navChatActions\(value, quote, \{ current: true \}\)/)
  assert.ok(!client.includes('children: navChatActions'))
  assert.ok(client.includes("const NAV_RESOLVE_ROUTE = '/files-workbench/resolve'"))
  assert.ok(client.includes('navResolveFileAddress'))
  assert.ok(client.includes('navSymlinkNotice'))
  // A hung language server must show elapsed time, offer Cancel, and explain
  // the Vue/Volar bridge limitation instead of waiting silently.
  assert.ok(client.includes('data-files-workbench-nav-cancel'))
  assert.ok(client.includes('navCancelQuery'))
  assert.ok(client.includes('NAV_VUE_TIMEOUT'))
  assert.ok(client.includes("navMenuText('vueUnsupported')"))
  assert.ok(client.includes("navMenuText('waiting')"))
  // A long notice must be dismissible and must not outlive a sticky progress
  // toast (the Vue notice previously stayed on screen forever).
  assert.ok(client.includes('data-files-workbench-nav-close'))
  assert.ok(client.includes('navDismissToast'))
  assert.ok(client.includes('needs-manual-install'))
  assert.ok(client.includes('manualCommand'))
  assert.ok(client.includes('runManual'))
  assert.ok(client.includes('NAV_HOST_REVISION'))
  assert.ok(client.includes('hostRevision'))
  // The Host revision moved with the tolerant query route: the constant must
  // match `host/lsp-route.js`, and both sides must agree on 5.
  assert.ok(client.includes('const NAV_HOST_REVISION = 5'), 'client Host revision must match the Host half')
  // Navigation is not gated on the status probe any more: the listener attaches
  // first and the probe only supplies the guide path / revision notice.
  assert.ok(client.includes('const detach = navAttach()'), 'navigation must attach without waiting for the status probe')
  assert.ok(!client.includes('available !== true) return'), 'the status probe must not gate navigation')
  assert.ok(client.includes('function navProbeStatus('), 'background status probe is missing')
  assert.ok(client.includes('const NAV_RETRYABLE_CODES'), 'transient retry set is missing')
  assert.ok(client.includes('function navRequestQueryOnce('), 'query attempt helper is missing')
  // The Session falls back from the address to the inventory entry and the
  // mounted seat, so a restored tab cannot produce a session-less request.
  assert.ok(client.includes('function navSessionOfPreview('), 'session fallback helper is missing')
  assert.match(client, /navAddressSessionOf\(address, FILE_PREFIX\)/)
  assert.ok(client.includes('sessionId: navSessionOfPreview(address, tab)'), 'hit must use the session fallback')
  assert.ok(client.includes('function navQueryBody('), 'session-less request body helper is missing')
  assert.match(client, /if \(typeof sessionId === 'string' && sessionId !== ''\) body\.sessionId = sessionId/)
  // A failed route is explained instead of folded into a disappearing toast.
  assert.ok(client.includes("navMenuText('hostStale')"), 'missing-Host route must point at a restart')
  assert.ok(client.includes("navMenuText('retry')"), 'failed navigation must offer a retry action')
  assert.ok(client.includes("console.warn('files-workbench: navigation failed'"), 'failures must be visible in the Console')
  assert.ok(client.includes("navShowToast(t('nav.unavailable'))"), 'a missing LSP seam must not open the installer')
  assert.ok(client.includes('navSeamAvailable === false'), 'the seam verdict must gate the query')
  assert.ok(client.includes('await navProbeStatus(true)'), 'a false seam must be revalidated before refusing')
  assert.ok(client.includes('navRouteMissingNotified'), 'the missing-Host notice must be one-shot')
  assert.ok(client.includes('function navAbsoluteFilePath'), 'relative preview paths must be made absolute')
  assert.ok(client.includes('navIsBinaryPath(navAddressPathOf(address, FILE_PREFIX))'), 'binary previews must not enter navigation')
  assert.ok(client.includes('function navPreviewAttribute'), 'restored host tabs need the rendered-address fallback')
  assert.ok(client.includes("navPreviewAttribute(tabNode, 'data-textpreview-url')"), 'the rendered address must be read from the tab body')
  assert.ok(client.includes('navPickTabRecord('), 'global openTabs must be disambiguated by occurrence')
  assert.ok(client.includes('data-sidebar-right-occurrence'), 'the occurrence attribute is the host tab identity')


  assert.ok(client.includes("if (navServerHintFor(extension) === '') return false"), 'unknown extensions must not open the install dialog')
  assert.ok(client.includes("if (navServerHintFor(extension) === '') return"), 'unknown extensions must not reopen the install dialog')
  assert.ok(client.includes('sessionId: options.hit === undefined ? undefined : options.hit.sessionId'), 'install dialogs must remember their session')

  assert.ok(client.includes('navAbsoluteFilePath(navAddressPathOf(hit.address, FILE_PREFIX)'), 'the query path must use the resolved absolute path')

  assert.ok(client.includes('let navGeneration = 0'), 'navigation needs a generation counter')
  assert.ok(client.includes('function navBeginGeneration()'), 'a new click must start a generation')
  assert.ok(client.includes('generation !== navGeneration'), 'stale navigation results must be discarded')
  assert.ok(client.includes('navHandleFailure(hit, options, result, extension, started, autoRetry, generation)'), 'the failure handler must receive the generation')
  assert.match(client, /String\(hit\.sessionId \?\? ''\) \+ '\\|' \+ filePath/, 'the navigation cache key must include the session')
  assert.ok(client.includes("label: navMenuText('retry')"), 'the failed navigation must offer a retry')

  assert.match(client, /navRouteMissingNotified = false/, 'a successful route must clear the one-shot notice')
  assert.ok(client.includes('navVueChecked'))
  assert.match(client, /navRequestSetup\(extension, false\)/)
  assert.ok(client.includes("navShowToast(navMenuText('vueUnsupported'), false, false, 15000, true)"))
})

test('selections in rendered and PDF previews reach the conversation too', () => {
  // Markdown renders without source-line anchors and PDF/Office expose their
  // selectable text through the pdf.js text layer: both open the same
  // copy/paste menu, quoting the file path (and page range) instead of a
  // line/column range that their rendered DOM cannot provide.
  assert.ok(client.includes("const NAV_MARKDOWN_BODY = '[data-document-markdown]'"))
  assert.ok(client.includes("const NAV_PDF_BODY = '[data-pdf-preview]'"))
  assert.ok(client.includes("const NAV_PDF_PAGE = '[data-pdf-page]'"))
  assert.match(client, /const renderedBody = sourceBody === null \|\| sourceBody === undefined/)
  assert.match(client, /target\.closest\(NAV_MARKDOWN_BODY\) \?\? target\.closest\(NAV_PDF_BODY\)/)
  assert.match(client, /textOnly: true/)
  assert.match(client, /function navPdfPagesOf\(range\)/)
  assert.match(client, /'Pages: ' \+ pages/)
  assert.match(client, /value\.textOnly === true/)
  // The same menu rows (copy / new conversation / recent conversation) are used.
  assert.ok(client.includes("'dsh-files-workbench/selection'"))
  // Rendered formats still carry the owning file path from the tab wrapper.
  assert.match(client, /path: owner\.path,\n\s*text,/)
})

test('spreadsheet copies and the segmented reader join the selection actions', () => {
  // The segmented reader is the plugin's own DOM: its text cell is marked so
  // the line-number gutter never enters a quote, and hard-wrapped rows are
  // marked so they join without inventing a newline.
  assert.ok(client.includes("const NAV_SEGMENTED_BODY = '[data-files-workbench-segmented]'"))
  assert.ok(client.includes("const NAV_SEGMENTED_ROW = '[data-files-workbench-large-line]'"))
  assert.ok(client.includes("const NAV_SEGMENTED_TEXT = '[data-files-workbench-large-text]'"))
  assert.ok(client.includes("const NAV_SEGMENTED_CONTINUATION = 'data-files-workbench-large-continuation'"))
  assert.ok(client.includes("'data-files-workbench-large-text': ''"))
  assert.ok(client.includes("'data-files-workbench-large-continuation': ''"))
  assert.match(client, /function navSegmentedRows\(body\)/)
  assert.match(client, /function navSegmentedSelectionText\(rows, start, end\)/)
  assert.match(client, /hasAttribute\(NAV_SEGMENTED_CONTINUATION\)/)
  // The spreadsheet has no DOM text; the plugin follows the host's own copy
  // (the temporary buffer) and never triggers or suppresses one.
  assert.ok(client.includes("const NAV_EXCEL_BODY = '[data-excel-preview]'"))
  assert.ok(client.includes("const NAV_EXCEL_COPY = 'fortune-copy-content'"))
  assert.match(client, /function navInstallTableCapture\(\)/)
  assert.match(client, /document\.addEventListener\('copy', onCopy, true\)/)
  assert.match(client, /document\.getElementById\(NAV_EXCEL_COPY\)/)
  assert.match(client, /function navTableCaptureFor\(value\)/)
  assert.match(client, /function navTableQuote\(filePath, text\)/)
  assert.ok(client.includes("navMenuText('tableFailed')"))
  // The quote must be built synchronously at click time: lazy quote factory.
  assert.match(client, /typeof quote === 'function' \? quote : \(\) => quote/)
  // No synthetic keyboard events, no sessionStorage, no clipboard writes.
  assert.ok(!client.includes('new KeyboardEvent'), 'spreadsheet capture must not dispatch synthetic keys')
  assert.ok(!client.includes('sessionStorage'), 'the private clipboard mirror is not read')
  // The header group names the tab and the spreadsheet source when it opens.
  assert.match(client, /const tabId = tabNode === null \|\| tabNode === undefined \? undefined : tabNode\.getAttribute\('data-sidebar-right-tab'\)/)
  assert.match(client, /const source = tabNode !== null && tabNode !== undefined && tabNode\.querySelector\(NAV_EXCEL_BODY\) !== null/)
  // Two panes may show the same file: the range lookup is scoped by tab id.
  assert.match(client, /function navSelectionForPath\(filePath, tabId\)/)
  assert.match(client, /function navTabBodyOf\(tabId, marker\)/)
  // Fences grow around backtick runs so a TSV cell cannot cut the quote short.
  assert.match(client, /function navFenceFor\(text\)/)
  // An unsent draft session is never the "recent conversation".
  assert.match(client, /row\.blank === true/)
})

test('workspace files and directories offer the conversation rows', () => {
  // The host binds its tree rows to the shared `file` / `directory` menu
  // targets with the entry's absolute path. The plugin contributes the same
  // two conversation rows the preview menus use, so the existing addToChat
  // switch and its composer plumbing stay the only source of behavior.
  assert.match(client, /function navRegisterEntryMenus\(\)/)
  assert.ok(client.includes("id: 'dsh-files-workbench/' + kind + '-conversation', target: kind, order: 300"))
  assert.match(client, /function navEntryChatActions\(value, directory\)/)
  assert.match(client, /getSnapshot\(\)\.features\?\.addToChat === false/)
  assert.match(client, /function navEntryQuote\(path, directory\)/)
  assert.ok(client.includes("'Directory: ' : 'File: '"))
  assert.match(client, /function navMenuPath\(session, path\)/)
  assert.match(client, /disposers\.push\(\.\.\.navRegisterEntryMenus\(\)\)/)
  // The rows are the shared new-chat/recent-chat actions, not a second copy.
  assert.ok(client.includes("id: 'new-chat'"))
  assert.ok(client.includes("id: 'recent-chat'"))
  assert.ok(client.includes("id: 'current-chat'"))
  assert.match(client, /navChatActions\([\s\S]{0,120}\{ current: directory \}/)
  // The host's own Add to chat already owns the file menu: only a directory
  // passes current=true at this call site.
  assert.match(client, /return navChatActions\(\s*\{ sessionId: value\.sessionId, path \},\s*navEntryInsertion\(path, directory\),\s*\{ current: directory \},\s*\)/)
  // A directory quote says so instead of passing itself off as a file.
  assert.ok(client.includes("directory ? name + '/' : name"))
})

test('DOC-38 file-tree multi-selection, batch actions and native folder references are wired', () => {
  assert.ok(client.includes('data-files-workbench-selection'))
  assert.ok(client.includes('function fileOpsSelectionPointerDown('))
  assert.ok(client.includes('function fileOpsSelectionClickCapture('))
  assert.ok(client.includes('function fileOpsSelectionContextMenuCapture('))
  assert.ok(client.includes('function fileOpsSelectionKeyDownCapture('))
  assert.ok(client.includes('function fileOpsSelectionSelectAll('))
  assert.ok(client.includes('function fileOpsSelectionNormalize('))
  assert.ok(client.includes('function fileOpsContextBatchEntries('))
  assert.ok(client.includes('function fileOpsSelectionEntriesForClipboard('))
  assert.ok(client.includes('function fileOpsSelectionTeardown('))
  assert.ok(client.includes('function fileOpsClipboardSetMany('))
  assert.ok(client.includes('function fileOpsDeleteMany('))
  assert.ok(client.includes("listen(document, 'click', fileOpsSelectionClickCapture, true)"))
  assert.ok(client.includes("listen(document, 'contextmenu', fileOpsSelectionContextMenuCapture, true)"))
  assert.ok(client.includes("listen(document, 'keydown', fileOpsSelectionKeyDownCapture, true)"))
  assert.ok(client.includes("fileOpsText('cutSelection'"))
  assert.ok(client.includes("fileOpsText('copySelection'"))
  assert.ok(client.includes("fileOpsText('deleteSelection'"))
  assert.ok(client.includes("fileOpsText('tooManySelected'"))
  assert.ok(client.includes('background: var(--dsw-alias-interactive-bg-hover)'))
  assert.ok(client.includes('inset-block: 1px; inset-inline: 0'))
  assert.ok(client.includes('> div::before'))
  assert.ok(client.includes('function navEntryReference('))
  assert.ok(client.includes('function navEntryInsertion('))
  assert.ok(client.includes('input.addReferences('))
  assert.ok(client.includes("appearance: directory ? 'folder' : 'file'"))
  assert.ok(client.includes("label: directory ? name + '/' : name"))
  // Native folder references and the older quote fallback are both present;
  // preview selections still use their quote path.
  assert.ok(client.includes('insertQuote(quote.text, quote.summary)'))
  assert.ok(client.includes('fileOpsContextBatchEntries(value).length > 1'))
})

test('preview hot reload aligns the host control with the ninth switch', () => {
  // The host's own auto-refresh control is the only lever; the plugin presses it
  // in both directions and never draws a control of its own.
  assert.ok(client.includes("const HOT_RELOAD_CONTROL = '[data-textpreview-tool=\"auto-refresh\"]'"), 'host auto-refresh contract is missing')
  assert.ok(client.includes("probe: 'data-files-workbench-toggle-hot-reload'"), 'hot-reload menu row is missing')
  assert.ok(client.includes("navMenuText('hotReload')"), 'hot-reload menu label is missing')
  assert.match(client, /state\.features\.hotReload !== false/)
  assert.ok(client.includes('function installHotReloadFeature()'), 'hot-reload installer is missing')
  assert.ok(client.includes('function hotReloadSync()'), 'hot-reload sync is missing')
  assert.ok(client.includes('function hotReloadAlign('), 'per-control alignment is missing')
  // Off must mean off: the host's default is on, so the off direction clicks too.
  assert.ok(client.includes('hotReloadAlign(control, want)'), 'sync must align both directions')
  assert.ok(client.includes("const value = control.getAttribute('aria-pressed')"), 'control state must be read from the host')
  assert.ok(client.includes("value !== 'true' && value !== 'false'"), 'an unknown state must not be clicked')
  assert.ok(client.includes('control.click()'), 'the host control must be pressed, not rewritten')
  assert.ok(client.includes("attributeFilter: ['aria-pressed']"), 'the observer must follow the host control state')
  assert.ok(client.includes('ctx.sidebarRight.openTabs.subscribe(hotReloadSchedule)'), 'new preview tabs must re-align')
  assert.ok(client.includes('hotReloadUnavailableLogged'), 'a changed host contract must be logged once')
  assert.ok(client.includes("navMenuText('hotReloadUnavailable')"), 'an unsupported switch must say so once')
  assert.ok(client.includes('hotReloadMissingSince'), 'the unsupported verdict needs a grace period')
  assert.ok(client.includes('hotReloadUnavailableNotified'), 'the unsupported notice is one-shot')
  assert.ok(!client.includes('files-workbench/hot-reload'), 'hot reload must not add a Host route')
  assert.ok(client.includes("ctx.effect(() => installHotReloadFeature()"), 'hot-reload installer is not registered')
})

test('the global auto-wrap switch presses the host wrap button for every preview', () => {
  // One persisted switch (default on) applies the host's own per-tab wrap
  // button to every preview: JSON tree/source, code folding and host code.
  assert.ok(client.includes("const AUTO_WRAP_CONTROL = '[data-textpreview-tool=\"wrap\"]'"))
  assert.ok(client.includes("probe: 'data-files-workbench-toggle-auto-wrap'"), 'auto-wrap menu row is missing')
  assert.ok(client.includes("navMenuText('autoWrap')"), 'auto-wrap menu label is missing')
  assert.ok(client.includes('IconWrap'), 'auto-wrap menu icon is missing')
  assert.match(client, /state\.features\.autoWrap !== false/)
  assert.ok(client.includes('function installAutoWrapFeature()'), 'auto-wrap installer is missing')
  assert.ok(client.includes('function autoWrapSync()'), 'auto-wrap sync is missing')
  assert.ok(client.includes('function autoWrapAlign('), 'auto-wrap per-control alignment is missing')
  assert.ok(client.includes('autoWrapAlign(control, want)'), 'auto-wrap must align both directions')
  assert.ok(client.includes("value !== 'true' && value !== 'false'"), 'an unknown wrap state must not be clicked')
  assert.ok(client.includes('control.click()'), 'the host wrap button must be pressed, not rewritten')
  assert.ok(client.includes('ctx.sidebarRight.openTabs.subscribe(() => autoWrapSchedule())'), 'new preview tabs must be aligned')
  assert.ok(client.includes('subscribe(autoWrapOnStore)'), 'the menu switch must trigger alignment')
  assert.ok(client.includes('autoWrapSeen.has(control)'), 'per-tab choices must survive later new previews')
  assert.ok(client.includes("ctx.effect(() => installAutoWrapFeature()"), 'auto-wrap installer is not registered')
  assert.ok(!client.includes('files-workbench/auto-wrap'), 'auto wrap must not add a Host route')
})

test('preview search keeps the read-only contracts of the other features', () => {
  // DOC-12 preview search: strings in their own namespace, pure rules in the
  // model, DOM read through the same markers navigation uses, and highlights
  // that never write a host node.
  assert.ok(client.includes("const SEARCH_NS = 'filesWorkbenchSearch'"), 'search namespace is missing')
  // Pure model (also unit-tested in search-model.test.mjs).
  assert.ok(client.includes('function searchFindMatches('))
  assert.ok(client.includes('function searchNextIndex('))
  assert.ok(client.includes('function searchScanFeed('))
  assert.ok(client.includes('function searchRowsText('))
  assert.ok(client.includes('function searchMapMatchToRows('))
  assert.match(client, /const SEARCH_MAX_MATCHES = 5000/)
  // DOM layer: classify per FR-24, read text and cross-node ranges.
  assert.ok(client.includes('function searchClassify('))
  assert.ok(client.includes('function searchTextMap('))
  assert.ok(client.includes('function searchRangeForMap('))
  assert.ok(client.includes('function searchLineRows('))
  // Highlight layer: CSS Custom Highlight first, body-level overlay fallback.
  assert.ok(client.includes('function searchHighlightSet('))
  assert.ok(client.includes('function searchHighlightClear('))
  assert.ok(client.includes('CSS.highlights.set('))
  assert.ok(client.includes('data-files-workbench-search-hl'), 'overlay fallback marker is missing')
  assert.ok(client.includes('data-files-workbench-search-style'), 'highlight style marker is missing')
})

test('preview search is wired behind its own switch', () => {
  // DOC-12: the eighth feature switch owns the whole feature — the header
  // entry, the floating bar, the keyboard entry and the segmented hooks.
  assert.ok(client.includes('data-files-workbench-toggle-preview-search'), 'preview-search toggle row is missing')
  assert.ok(client.includes("id: 'dsh-files-workbench/preview-search'"), 'header entry is missing')
  assert.ok(client.includes("name: 'shell.overlay', id: 'dsh-files-workbench/search'"), 'floating bar slot is missing')
  assert.ok(client.includes('function searchText('), 'search strings lookup is missing')
  assert.ok(client.includes('function installSearchFeature('))
  assert.ok(client.includes('function searchBarIsOpen('))
  // Off removes the listener, the bar and the highlights (FR-26).
  assert.match(client, /const want = getSnapshot\(\)\.features\?\.previewSearch !== false/)
  assert.match(client, /window\.addEventListener\('keydown', searchOnKeyDown, true\)/)
  // Cmd/Ctrl+F inside the editing CodeMirror contenteditable must open the plugin search bar.
  assert.match(client, /const inEditor = target instanceof Element && target\.closest\('\[data-files-workbench-doc-edit\]'\) !== null/)
  assert.match(client, /if \(inBar !== true && inEditor !== true && searchIsTextTarget\(target\)\) return/)
  // The bar closes first in the Esc layer, before the support dialog (FR-21).
  assert.match(client, /if \(searchBarIsOpen\(\) === true\) return/)
  // Segmented scans keep their own bounded window and a single in-flight read.
  assert.ok(client.includes('function searchSegmentedTrack('))
  assert.ok(client.includes('function searchSegmentedCompute('))
  assert.ok(client.includes('function searchSegmentedStop('))
  assert.ok(client.includes('function searchSegmentedJump('))
  assert.match(client, /SEARCH_SCAN_WINDOW = LARGE_PREVIEW_MAX_BYTES/)
})

test('preview search resolves the tab BODY and keeps the Esc layer honest', () => {
  // Audit regressions (2026-12-11): `data-sidebar-right-tab` repeats on the tab
  // header, and only the body wrapper carries a renderer marker — the header
  // entry must resolve the body by tab id or the icon would never appear.
  assert.ok(client.includes('function searchBodyNodeOf('), 'body resolution by tab id is missing')
  assert.ok(client.includes('function searchIsPreviewBodyNode('), 'body marker check is missing')
  assert.match(client, /const bodyNode = tabId === null \|\| tabId === undefined \? undefined : searchBodyNodeOf\(tabId\)/)
  // The header entry effect keeps its previous state when nothing changed
  // (a fresh object each render looped forever).
  assert.match(client, /setTarget\(previous => \{/)
  // Esc must stop the same-window listeners the support dialog installs.
  assert.match(client, /event\.stopImmediatePropagation\(\)/)
  // The scan publishes its final count before it parks (progress early-returns
  // once stopped, so parking first left the bar spinning forever).
  assert.match(client, /scan\.done = true\n\s+searchSegmentedProgress\(scan\)\n\s+scan\.stopped = true/)
  // Opening another preview stops the previous scan and the pending debounce.
  assert.match(client, /clearTimeout\(searchDebounceTimer\)/)
  assert.match(client, /if \(searchContext !== undefined && searchContext\.kind === 'segmented'\) searchSegmentedStop\(searchContext\)/)
  // Empty results clear both highlight paths instead of registering an empty set.
  assert.match(client, /if \(searchHlRanges\.length === 0 && searchHlCurrent === null\) \{\n\s+searchHighlightClear\(\)/)
})

test('the search bar is bound to its preview tab lifecycle', () => {
  // Audit regression (user report): closing the preview tab, or replacing the
  // file in place, must close the bar even when no query was typed yet.
  // Sessions are captured when the bar OPENS, not on the first keystroke.
  assert.ok(client.includes('const searchTabs = new Map()'), 'tab session map is missing')
  assert.ok(client.includes('function searchTabEntryOf('), 'tab lookup is missing')
  assert.match(client, /searchTabs\.set\(tabId, \{ contentId:/)
  assert.match(client, /const verifyTimer = setInterval\(verify, 600\)/)
  assert.match(client, /activeId !== undefined && activeId !== context\.tabId/)
  // Query memory no longer stores a bogus empty contentId.
  assert.ok(!client.includes("contentId: searchQueries.get(context.tabId)?.contentId ?? ''"))
})


test('the tab menu and the cross-session cleanup are wired through public faces', () => {
  // DOC-15: one extra tab-target provider, ordered after the host's close rows.
  assert.ok(client.includes("id: 'dsh-files-workbench/close-all-tabs'"))
  assert.ok(client.includes("target: 'tab',"))
  assert.ok(client.includes('order: 110,'))
  assert.ok(client.includes("label: navMenuText('closeAllTabs')"))
  assert.ok(!client.includes("icon: { key: 'sidebar.close' }"))
  assert.ok(client.includes('function closeAllTabsInPane('))
  assert.ok(client.includes('menuTabs(target.sessionId, target.paneId, target.tab.id)'))
  assert.ok(!client.includes('closeAllTabsInSession('))
  assert.ok(client.includes('function closeAllCloseOrder('))
  // The feature switch is the tenth switch and gates the provider.
  assert.ok(client.includes('data-files-workbench-toggle-close-all-menu'))
  assert.ok(client.includes("setFeature('closeAllMenu'"))
  assert.ok(client.includes('function installCloseAllMenu()'))
  // DOC-14: the menu command opens a shell-overlay dialog; both features share
  // the dialog copy namespace and never touch the host's sidebar storage.
  assert.ok(client.includes('data-files-workbench-close-all'))
  assert.ok(client.includes('data-files-workbench-close-all-dialog'))
  assert.ok(client.includes('data-files-workbench-close-all-select'))
  assert.ok(client.includes('data-files-workbench-close-all-other-kinds'))
  assert.ok(client.includes('data-files-workbench-close-all-force-guides'))
  assert.ok(client.includes('data-files-workbench-close-all-open-session'))
  assert.ok(client.includes("t('viewSession')"))
  assert.ok(client.includes("t('forceGuides')"))
  assert.ok(client.includes('forceGuidesHint'))
  assert.ok(client.includes('data-files-workbench-close-all-count'))
  assert.ok(client.includes('h(IconTabs, { size: 12 })'))
  assert.ok(!client.includes('h(IconChat, { size: 12 })'))
  assert.ok(client.includes('data-files-workbench-close-all-clear'))
  assert.ok(client.includes('const selectGroup = (groupKey, checked) =>'))
  assert.ok(client.includes("title: closeAllText('menuHint')"))
  assert.ok(client.includes('ctx.sidebarRight.openTabs.subscribe(read)'))
  assert.ok(client.includes('const CLOSE_ALL_HINTS = {'))
  assert.ok(client.includes('t(\'onlyKeptTree\')'))
  assert.ok(client.includes("const CLOSE_ALL_NS = 'filesWorkBenchCloseAll'"))
  assert.ok(client.includes('function closeAllPlan('))
  assert.ok(client.includes('function closeAllRun('))
  assert.ok(client.includes("id: 'dsh-files-workbench/close-all', order: 41"))
  assert.ok(!client.includes("localStorage.setItem('dsh.sidebar-right.v1"))
  assert.ok(!client.includes("localStorage.getItem('dsh.sidebar-right.v1"))
})

test('file management wires its menu rows, overlay dialogs and guarded host route', () => {
  // DOC-19: the host-shared file/directory menus contribute find/replace/
  // rename/delete rows through ctx.contextMenus; turning the switch off
  // disposes both providers without touching the host's own rows.
  assert.ok(client.includes("id: 'dsh-files-workbench/file-manage'"))
  assert.ok(client.includes("id: 'dsh-files-workbench/directory-manage'"))
  assert.ok(client.includes("target: 'file',"))
  assert.ok(client.includes("target: 'directory',"))
  assert.ok(client.includes("order: 250"))
  assert.ok(client.includes("fileOpsText('findInFiles')"))
  assert.ok(client.includes("fileOpsText('replaceInFiles')"))
  assert.ok(client.includes("fileOpsText('rename')"))
  assert.ok(client.includes("fileOpsText('delete')"))
  assert.ok(client.includes("const FILE_OPS_ICON_FIND = 'dsh-files-workbench/find'"))
  assert.ok(client.includes("const FILE_OPS_ICON_REPLACE = 'dsh-files-workbench/replace'"))
  assert.ok(client.includes("const FILE_OPS_ICON_RENAME = 'dsh-files-workbench/rename'"))
  assert.ok(client.includes("const FILE_OPS_ICON_DELETE = 'dsh-files-workbench/delete'"))
  assert.ok(client.includes("ctx.slots.inject('contextMenu.icon'"))
  assert.ok(client.includes("icon: { key: FILE_OPS_ICON_FIND }"))
  assert.ok(client.includes("icon: { key: FILE_OPS_ICON_DELETE }"))
  assert.ok(client.includes("h(IconReplace, { size: 14 })"))
  assert.ok(client.includes("h(IconTrash, { size: 14 })"))
  assert.ok(client.includes("const FILE_OPS_ICON_NEW_FILE = 'dsh-files-workbench/new-file'"))
  assert.ok(client.includes("const FILE_OPS_ICON_NEW_FOLDER = 'dsh-files-workbench/new-folder'"))
  assert.ok(client.includes("id: 'new-file'"))
  assert.ok(client.includes("id: 'new-folder'"))
  assert.ok(client.includes("fileOpsText('newFile')"))
  assert.ok(client.includes("fileOpsText('newFolder')"))
  assert.ok(client.includes("function CreateDialog("))
  assert.ok(client.includes("function fileOpsCreate("))
  assert.ok(client.includes("data-files-workbench-create-input"))
  assert.ok(client.includes("data-files-workbench-create-submit"))
  assert.ok(client.includes("h(IconFilePlus, { size: 14 })"))
  assert.ok(client.includes("h(IconFolderPlus, { size: 14 })"))
  // DOC-26: empty-surface directory target, cut/copy/paste menu rows,
  // Desktop drop bridge and the own drag guide.
  assert.ok(client.includes("const FILE_OPS_ICON_CUT = 'dsh-files-workbench/cut'"))
  assert.ok(client.includes("const FILE_OPS_ICON_COPY = 'dsh-files-workbench/copy'"))
  assert.ok(client.includes("const FILE_OPS_ICON_PASTE = 'dsh-files-workbench/paste'"))
  assert.ok(client.includes("id: 'cut'"))
  assert.ok(client.includes("id: 'copy'"))
  assert.ok(client.includes("id: 'paste'"))
  assert.ok(client.includes("fileOpsText('cut')"))
  assert.ok(client.includes("fileOpsText('copy')"))
  assert.ok(client.includes("fileOpsText('paste')"))
  assert.ok(client.includes("h(IconCut, { size: 14 })"))
  assert.ok(client.includes("h(IconPaste, { size: 14 })"))
  assert.ok(client.includes('function fileOpsClipboardSet('))
  assert.ok(client.includes('function fileOpsClipboardFor('))
  assert.ok(client.includes('function fileOpsPasteInto('))
  assert.ok(client.includes('function fileOpsImportInto('))
  assert.ok(client.includes('function fileOpsRunTransfer('))
  assert.ok(client.includes('function installFileOpsTreeEvents()'))
  assert.ok(client.includes('ctx.contextMenus.open('))
  assert.ok(client.includes('kind: \'directory\''))
  assert.ok(client.includes('__DSH_HOST_PATHS__'))
  assert.ok(client.includes('function fileOpsFilesFromTransfer('))
  assert.ok(client.includes("listen(document, 'dragover'"))
  assert.ok(client.includes("listen(document, 'drop'"))
  assert.ok(client.includes("listen(document, 'keydown'"))
  assert.ok(client.includes("listen(document, 'contextmenu'"))
  assert.ok(client.includes('data-files-workbench-drop-guide'))
  assert.ok(client.includes('data-files-workbench-drop-guide-label'))
  assert.ok(client.includes('fileOpsIsWorkspaceRoot('))
  assert.ok(client.includes('fileOpsSyncRenameTabs('))
  assert.ok(client.includes('function installFileOpsMenu()'))
  assert.ok(client.includes("const want = getSnapshot().features?.fileManagement !== false"))
  // Overlay dialog + dedicated namespace registration.
  assert.ok(client.includes("ctx.locale.register(FILE_OPS_NS, FILE_OPS_STRINGS)"))
  assert.ok(client.includes("const FILE_OPS_NS = 'filesWorkbenchFiles'"))
  assert.ok(client.includes("id: 'dsh-files-workbench/file-ops', order: 37"))
  assert.ok(client.includes('function FileOpsOverlay()'))
  assert.ok(client.includes('data-files-workbench-file-ops-dialog'))
  assert.ok(client.includes('data-files-workbench-file-ops-query'))
  assert.ok(client.includes('data-files-workbench-file-ops-apply'))
  assert.ok(client.includes('data-files-workbench-rename-input'))
  assert.ok(client.includes('data-files-workbench-delete-ack'))
  // Scanning uses only the read-only workspaceFiles remote; mutations use the
  // fenced Host route and version-guarded writes.
  assert.ok(client.includes("const FILE_OPS_ROUTE = '/files-workbench/files'"))
  assert.ok(client.includes('function fileOpsScanDirectory('))
  assert.ok(client.includes('function fileOpsApplyReplace('))
  assert.ok(client.includes('fileOpsDecodeBytes'))
  assert.ok(client.includes('fileOpsReplaceText'))
  assert.ok(client.includes("expectedVersion"))
  assert.ok(client.includes('function fileOpsJumpToResult('))
  assert.ok(client.includes('params'))
  assert.ok(client.includes('function fileOpsSyncRenameTabs('))
  assert.ok(client.includes('openResourceIn('))
  assert.ok(client.includes('function fileOpsSyncDeleteTabs('))
  assert.ok(client.includes('replaceTab: tab.tabId'))
  assert.ok(!client.includes('child_process'))
  assert.ok(!client.includes('innerHTML'))
})

test('the Files-page and preview path labels wire double-click copy without editing host nodes', () => {
  assert.ok(client.includes('function installFilePathCopyFeature()'))
  assert.ok(client.includes('function filePathCopyTarget('))
  assert.ok(client.includes('function filePathCopyValue('))
  assert.ok(client.includes("document.addEventListener('dblclick', filePathCopyFromEvent, true)"))
  assert.ok(client.includes("closest('[data-path-label]')"))
  assert.ok(client.includes("closest('[data-files-page]')"))
  assert.ok(client.includes("getAttribute('data-textpreview-path')"))
  assert.ok(client.includes("getAttribute('title')"))
  assert.ok(client.includes("getSnapshot().features?.copyPath === false"))
  assert.ok(client.includes("navWriteClipboard(path)"))
  assert.ok(client.includes("t(copied === true ? 'preview.copiedPath' : 'preview.copyPathFailed')"))
  assert.ok(client.includes('removeAllRanges'))
  assert.ok(client.includes("installFilePathCopyFeature(), 'files-workbench: path double-click copy'"))
})

test('DOC-30/31/32 contract markers are present in the built client', () => {
  assert.ok(client.includes('function fileOpsPreviewDropTargetFromNode('))
  assert.ok(client.includes("'[data-sidebar-right-guide]'"))
  assert.ok(client.includes("'[data-textpreview-state]'"))
  assert.ok(client.includes('function fileOpsHandlePreviewDrop('))
  assert.ok(client.includes('function fileOpsOpenDroppedPreview('))
  assert.ok(client.includes("const JSON_PREVIEW_EXTENSIONS = ['json5', 'jsonc', 'json', 'lock']"))
  assert.ok(client.includes('function composerLockPreviewPath('))
  assert.ok(client.includes('jsonPreviewSourceRows(text, tokens)'))
  assert.ok(client.includes('function configPreviewTextLanguageOf('))
  assert.ok(client.includes('function configPreviewRequirementsLine('))
  assert.ok(client.includes('function configPreviewRobotsLine('))
  assert.ok(client.includes("case 'cmake': return configPreviewCmakeLine"))
  assert.ok(client.includes('function configPreviewTextLineTokenizer('))
  assert.ok(client.includes("'txt',"))
  assert.ok(client.includes('lastNavigationRef'))
  assert.ok(client.includes('const navigation = tab.navigation'))
})

test('context-menu icon slot keys used by selection and file-operation actions are unique', () => {
  const keys = [...client.matchAll(/const (?:NAV_ICON_[A-Z_]+|FILE_OPS_ICON_[A-Z_]+) = '([^']+)'/g)].map(match => match[1])
  assert.ok(keys.length >= 10)
  assert.equal(new Set(keys).size, keys.length, 'duplicate contextMenu.icon slot key would drop the whole icon injection')
  assert.ok(keys.includes('dsh-files-workbench/chat'))
  assert.ok(keys.includes('dsh-files-workbench/selection-copy'))
  assert.ok(!keys.includes('dsh-files-workbench/copy') || keys.filter(key => key === 'dsh-files-workbench/copy').length === 1)
})
