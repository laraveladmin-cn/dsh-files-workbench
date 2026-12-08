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
const client = readFileSync(join(ROOT, 'client.js'), 'utf8')
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))

test('the plugin adds its actions to the official files page instead of drawing one', () => {
  // No tab type or tab body of its own any more.
  assert.ok(!/sidebarRightTabs\.register/.test(client), 'the plugin still registers a tab type')
  assert.ok(!/name: 'sidebar\.right\.pane\.tab'/.test(client), 'the plugin still registers a tab body')
  assert.ok(!/const TREE_ID\s*=/.test(client), 'the retired tree tab id is still declared')
  assert.ok(!client.includes('FilesTreeBody'), 'the custom tree page is still present')
  assert.ok(!client.includes('FilePreviewBody'), 'a custom preview body is still present')
  // The two buttons live in the native page header's action slot.
  assert.ok(client.includes("ctx.slots.inject('sidebar.right.tab.files.actions'"), 'files.actions slot is not used')
  assert.ok(client.includes("data-files-workbench-pin"), 'pin button markup is missing')
  assert.ok(client.includes("data-files-workbench-support"), 'support button markup is missing')
  // The native page keeps its own tree, preview, path, refresh and search.
  assert.ok(!client.includes('remote.workspaceFiles'), 'client still reads files itself')
  assert.ok(!client.includes('sidebar.files.navigator'), 'plugin still draws the tree itself')
})

test('the pin lights itself and moves the native preview into the split pane', () => {
  assert.match(client, /autoPinned\.add\(key\)/)
  assert.match(client, /getSnapshot\(\)\.pins\[key\] !== true/)
  assert.match(client, /paneId = sidebar\.split\(\)/)
  assert.match(client, /sidebar\.openTabs\.subscribe\(reconcile\)/)
  assert.match(client, /sidebar\.openResource\(address, replaceTab === undefined/)
  assert.match(client, /sidebar\.close\(sourceTab\.tabId\)/)
})

test('the two header icons use the host icon set, sit 28px wide, and pin comes first', () => {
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
  // Both modes are reachable from the third header button.
  assert.match(client, /function ModeButton\(\{ tabs, title, onClick \}\)/)
  assert.match(client, /data-files-workbench-mode': tabs \? 'tabs' : 'replace'/)
  assert.match(client, /'aria-pressed': tabs/)
  assert.match(client, /function IconTabs\(/)
  assert.match(client, /function IconInPlace\(/)
  // Replace mode only reuses the tab it opened itself; tab mode dedupes by address.
  assert.match(client, /function replaceTabFor\(/)
  assert.match(client, /function openPreviewTabOf\(/)
  assert.match(client, /opened:/)
  // ⌘/Ctrl click keeps the in-place mode but opens a new tab.
  assert.match(client, /const forceTabs = event\.metaKey \|\| event\.ctrlKey/)
  assert.match(client, /openInPreviewPane\(key, fileAddressOf\(sessionId, root, path\), \{ forceTabs \}\)/)
})
