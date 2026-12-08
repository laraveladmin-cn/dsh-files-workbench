/**
 * Client contract tests: the preview must be DeepSeek Harness's own file
 * preview, the pin must be lit automatically, and the support dialog must show
 * the version and the repositories.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const client = readFileSync(join(ROOT, 'client.js'), 'utf8')
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))

test('the plugin uses the native file preview instead of drawing its own viewer', () => {
  // The old custom preview tab kind must not be registered any more: it only
  // survives as the kind the legacy-tab cleanup closes.
  assert.ok(!/const PREVIEW_KIND\s*=/.test(client), 'custom preview tab kind is still declared')
  assert.ok(!/sidebarRightTabs\.register[\s\S]{0,200}LEGACY_PREVIEW_KIND/.test(client), 'legacy preview tab is still registered')
  assert.ok(!client.includes('FilePreviewBody'), 'custom preview body is still present')
  // Clicking a file hands the address to the official preview through
  // ctx.sidebarRight.openResource, and the preview tab is replaced in place.
  assert.match(client, /sidebar\.openResource\(address, \{ replaceTab: known\.tabId \}\)/)
  // No plugin-side file reading: the native viewer owns fetching and rendering.
  assert.ok(!client.includes('remote.workspaceFiles'), 'client still reads files itself')
  assert.ok(!client.includes("inject: ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight', 'remote'"), 'remote is still injected')
})

test('opening the tree lights the pin by itself', () => {
  assert.match(client, /autoPinned\.add\(key\)/)
  assert.match(client, /pinSession\(key, treePaneId\)/)
  assert.match(client, /sidebar\.split\(treePaneId\)/)
})

test('the support dialog shows the version and both repositories, and enlarges QR codes in-app', () => {
  assert.match(client, new RegExp(`const PLUGIN_VERSION = '${pkg.version.replaceAll('.', '\\.')}'`))
  assert.ok(client.includes('https://github.com/laraveladmin-cn/dsh-files-workbench'))
  assert.ok(client.includes('https://gitee.com/zsping1989/dsh-files-workbench'))
  assert.ok(client.includes("data-files-workbench-zoom"), 'in-app enlarged QR overlay is missing')
  assert.ok(!/h\('a', \{\s*href, target: '_blank'[\s\S]{0,120}style\.qrLink/.test(client), 'QR codes must not link away')
})
