/**
 * Navigation model tests: the pure rules behind preview code navigation.
 *
 * The client half is one assembled file, so this test loads the single model
 * section on its own and pins the decisions that are easy to get wrong — UTF-16
 * columns, operator/word boundaries, address decoding and history keys — without
 * a DOM or a host.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '65-nav-model.js'), 'utf8')
const factory = new Function(`${source}\nreturn {
  navPlatformIsMac,
  navModifierHeld,
  navWordAt,
  navWordAtCaret,
  navColumnForToken,
  navClampPosition,
  navAddressPathOf,
  navAddressHostOf,
  navAddressSessionOf,
  navDedupeLocations,
  navMessageKeyFor,
  navExtensionOf,
  navServerHintFor,
  navIsBinaryPath,
  navPickTabRecord,
  navKeyOf,
  createNavCache,
  navBasename,
  navDirname,
}`)
const model = factory()

test('the navigation modifier follows the platform', () => {
  assert.equal(model.navPlatformIsMac('MacIntel'), true)
  assert.equal(model.navPlatformIsMac('iPhone'), true)
  assert.equal(model.navPlatformIsMac('Win32'), false)
  assert.equal(model.navPlatformIsMac('Linux x86_64'), false)
  assert.equal(model.navPlatformIsMac(undefined), false)
  assert.equal(model.navModifierHeld(true, { metaKey: true }), true)
  assert.equal(model.navModifierHeld(true, { ctrlKey: true }), false)
  assert.equal(model.navModifierHeld(false, { ctrlKey: true }), true)
  assert.equal(model.navModifierHeld(false, { metaKey: true }), false)
  assert.equal(model.navModifierHeld(false, undefined), false)
})

test('a word is bounded by identifier characters, not punctuation', () => {
  const php = '$this->foo()'
  const foo = model.navWordAt(php, php.indexOf('foo'))
  assert.deepEqual({ word: foo.word, start: foo.start, end: foo.end }, { word: 'foo', start: 7, end: 10 })
  const receiver = model.navWordAt(php, php.indexOf('this'))
  assert.equal(receiver.word, '$this')
  assert.equal(model.navWordAt(php, php.indexOf('->')), undefined)
  assert.equal(model.navWordAt('foo bar', 3), undefined)

  const staticCall = 'Foo::barValue'
  assert.equal(model.navWordAt(staticCall, staticCall.indexOf('barValue')).word, 'barValue')
  assert.equal(model.navWordAt(staticCall, staticCall.indexOf('::')), undefined)

  const namespaced = '\\App\\Services\\User'
  const middle = model.navWordAt(namespaced, namespaced.indexOf('Services'))
  assert.equal(middle.word, '\\App\\Services\\User')
  assert.equal(middle.start, 0)

  const vue = '<my-comp />'
  assert.equal(model.navWordAt(vue, vue.indexOf('my-comp') + 1).word, 'my-comp')

  const mixed = 'foo_bar1'
  assert.equal(model.navWordAt(mixed, 4).word, 'foo_bar1')
})

test('a caret on the boundary still resolves the word before it', () => {
  const line = 'foo bar'
  assert.equal(model.navWordAtCaret(line, 3).word, 'foo')
  assert.equal(model.navWordAtCaret(line, 4).word, 'bar')
  assert.equal(model.navWordAtCaret(line, 7).word, 'bar')
  assert.equal(model.navWordAtCaret(line, 0).word, 'foo')
})

test('the token column survives a shifted line-number gutter', () => {
  const line = '  12\t$this->foo()'
  const shifted = line.indexOf('foo') + 3
  assert.equal(model.navColumnForToken(line, shifted, 'foo'), line.indexOf('foo'))
  assert.equal(model.navColumnForToken(line, 2, 'foo'), line.indexOf('foo'))
  assert.equal(model.navColumnForToken('abc', 99, ''), 3)
})

test('positions clamp to zero-based integers', () => {
  assert.deepEqual(model.navClampPosition(4.7, 2.2), { line: 4, character: 2 })
  assert.deepEqual(model.navClampPosition(-3, -1), { line: 0, character: 0 })
  assert.deepEqual(model.navClampPosition(Number.NaN, undefined), { line: 0, character: 0 })
})

test('a file address decodes back to its absolute path', () => {
  const posix = 'dsh-resource://file/session/session-1//Users/a%20b/f.php'
  assert.equal(model.navAddressPathOf(posix), '/Users/a b/f.php')
  const windows = 'dsh-resource://file/session/session-1/C%3A/x/y.ts'
  assert.equal(model.navAddressPathOf(windows), 'C:/x/y.ts')
  assert.equal(model.navAddressPathOf('dsh-resource://browser/session/s1/https://x'), undefined)
  assert.equal(model.navAddressPathOf(undefined), undefined)
})

test('a hosted file address keeps the host out of its path', () => {
  const hosted = 'dsh-resource://file/session/session-1//Users/a%20b/openapi.yaml?host=dev-01'
  assert.equal(model.navAddressPathOf(hosted), '/Users/a b/openapi.yaml')
  assert.equal(model.navAddressHostOf(hosted), 'dev-01')
  assert.equal(model.navAddressHostOf('dsh-resource://file/session/session-1//Users/a%20b/openapi.yaml'), undefined)
  assert.equal(model.navAddressHostOf('dsh-resource://file/session/session-1//a%3Fb.yaml?host=dev%2D02'), 'dev-02')
  assert.equal(model.navAddressPathOf('dsh-resource://file/session/session-1//a%3Fb.yaml?host=dev%2D02'), '/a?b.yaml')
  assert.equal(model.navAddressHostOf('dsh-resource://file/session/session-1//a.yaml?host=%E0%A4%A'), undefined)
  assert.equal(model.navAddressHostOf('dsh-resource://file/session/session-1//a.yaml?host='), undefined)
})

test('a file address also names the Session that authorizes it', () => {
  assert.equal(model.navAddressSessionOf('dsh-resource://file/session/session-1/Users/a.ts'), 'session-1')
  assert.equal(model.navAddressSessionOf('dsh-resource://browser/session/shttps://x'), undefined)
  assert.equal(model.navAddressSessionOf(undefined), undefined)
})

test('duplicate locations collapse and keep order', () => {
  const rows = model.navDedupeLocations([
    { path: '/a.php', line: 3, character: 1 },
    { path: '/a.php', line: 3, character: 1 },
    { path: '/b.php', line: 8, character: 0 },
    { path: '/b.php' },
    { bad: true },
  ])
  assert.deepEqual(rows, [
    { path: '/a.php', line: 3, character: 1 },
    { path: '/b.php', line: 8, character: 0 },
  ])
})

test('history keys separate sessions and panes', () => {
  assert.notEqual(model.navKeyOf('s1', 'p1'), model.navKeyOf('s1', 'p2'))
  assert.notEqual(model.navKeyOf('s1', 'p1'), model.navKeyOf('s2', 'p1'))
  assert.equal(model.navKeyOf('s1', 'p1'), 's1|p1')
})

test('the result cache stores, expires entries and clears', () => {
  const cache = model.createNavCache()
  cache.set('k', { ok: true })
  assert.deepEqual(cache.get('k'), { ok: true })
  assert.equal(cache.get('missing'), undefined)
  cache.clear()
  assert.equal(cache.get('k'), undefined)
  for (let index = 0; index < 400; index += 1) cache.set('key-' + index, index)
  assert.equal(cache.get('key-399'), 399)
})

test('a failure code names the right message and file type', () => {
  assert.equal(model.navMessageKeyFor('lsp-unavailable'), 'nav.unavailable')
  assert.equal(model.navMessageKeyFor('LSP_UNAVAILABLE'), 'nav.noProvider')
  assert.equal(model.navMessageKeyFor('unknown-workspace'), 'nav.noWorkspace')
  assert.equal(model.navMessageKeyFor('LSP_SERVER_EXITED'), 'nav.failed')
  assert.equal(model.navMessageKeyFor(undefined), 'nav.failed')
  assert.equal(model.navExtensionOf('/a/b/c.TSX'), '.tsx')
  assert.equal(model.navExtensionOf('/a/b/c.php'), '.php')
  assert.equal(model.navExtensionOf('C:\\a\\b.vue'), '.vue')
  assert.equal(model.navExtensionOf('/a/b/no-extension'), '')
  assert.equal(model.navExtensionOf('/a/b/.gitignore'), '')
})

test('a file type names the package that usually serves it', () => {
  assert.equal(model.navServerHintFor('.vue'), '@vue/language-server')
  assert.equal(model.navServerHintFor('.ts'), 'typescript-language-server')
  assert.equal(model.navServerHintFor('.tsx'), 'typescript-language-server')
  assert.equal(model.navServerHintFor('.js'), 'typescript-language-server')
  assert.equal(model.navServerHintFor('.php'), 'dsh-lsp-php')
  assert.equal(model.navServerHintFor('.py'), 'pyright')
  assert.equal(model.navServerHintFor('.java'), 'dsh-lsp-java')
  assert.equal(model.navServerHintFor('.c'), 'clangd')
  assert.equal(model.navServerHintFor('.h'), 'clangd')
  assert.equal(model.navServerHintFor('.cpp'), 'clangd')
  assert.equal(model.navServerHintFor('.hpp'), 'clangd')
  assert.equal(model.navServerHintFor('.md'), '')
  assert.equal(model.navServerHintFor(undefined), '')
})

test('host-wide openTabs are disambiguated by the DOM occurrence id', () => {
  const png = { tabId: 'tab12', occurrence: 'occ-png', contentId: 'dsh-resource://file/session/a/fw-layout.png' }
  const php = { tabId: 'tab12', occurrence: 'occ-php', contentId: 'dsh-resource://file/session/b/BrokerController.php' }
  const tabs = [png, php]
  assert.equal(model.navPickTabRecord(tabs, 'tab12', 'occ-php').contentId, php.contentId)
  assert.equal(model.navPickTabRecord(tabs, 'tab12', 'occ-png').contentId, png.contentId)
  /* The old global tabId search is what returned the wrong PNG tab. */
  assert.equal(model.navPickTabRecord(tabs, 'tab12', '').contentId, png.contentId)
  assert.equal(model.navPickTabRecord(undefined, 'tab12', 'occ-php'), undefined)
})

test('binary previews are not navigable source files', () => {
  assert.equal(model.navIsBinaryPath('/tmp/screenshot.png'), true)
  assert.equal(model.navIsBinaryPath('C:\\tmp\\report.pdf'), true)
  assert.equal(model.navIsBinaryPath('/tmp/archive.tar.gz'), true)
  assert.equal(model.navIsBinaryPath('/tmp/AdminController.php'), false)
  assert.equal(model.navIsBinaryPath('/tmp/index.html'), false)
  assert.equal(model.navIsBinaryPath('/tmp/.gitignore'), false)
})

test('the picker labels split a path into name and directory', () => {
  assert.equal(model.navBasename('/a/b/c.php'), 'c.php')
  assert.equal(model.navDirname('/a/b/c.php'), '/a/b')
  assert.equal(model.navBasename('C:\\a\\b.ts'), 'b.ts')
  assert.equal(model.navDirname('C:\\a\\b.ts'), 'C:\\a')
  assert.equal(model.navDirname('name.ts'), '')
})
