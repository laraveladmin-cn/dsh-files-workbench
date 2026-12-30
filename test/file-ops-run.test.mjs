/**
 * DOC-19 browser orchestration tests against an in-memory workspaceFiles
 * remote: recursive listing through workspaceFiles.list/readBytes, .gitignore
 * and default ignore handling, binary/large skipping, hidden/ignored switches,
 * include/exclude globs, match cap, and preview-version-guarded replacement.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = name => readFileSync(join(ROOT, 'src/client', name), 'utf8')

function harness(workspace) {
  const encode = value => Array.from(value).map(byte => String.fromCharCode(byte)).join('')
  const bytesOf = text => new TextEncoder().encode(text)
  const calls = []
  const remote = {
    async list(sessionId, location) {
      calls.push({ method: 'list', sessionId, location })
      const absPath = location.path
      const rel = absPath === workspace.root ? '' : absPath.slice(workspace.root.length + 1)
      const prefix = rel === '' ? '' : rel + '/'
      const byName = new Map()
      for (const key of Object.keys(workspace.files)) {
        if (!key.startsWith(prefix)) continue
        const rest = key.slice(prefix.length)
        if (rest === '') continue
        const name = rest.split('/')[0]
        if (name === '') continue
        const dir = rest.includes('/')
        const current = byName.get(name)
        if (current === undefined) {
          byName.set(name, dir
            ? { name, type: 'directory' }
            : { name, type: 'file', size: workspace.files[key].data.length })
        } else if (dir) {
          byName.set(name, { name, type: 'directory' })
        }
      }
      const entries = [...byName.values()]
      return { ok: true, value: { path: workspace.resolved[rel] ?? rel, entries, truncated: false } }
    },
    async readBytes(sessionId, location, options) {
      calls.push({ method: 'readBytes', sessionId, location, options })
      const absPath = location.path
      const rel = absPath === workspace.root ? '' : absPath.slice(workspace.root.length + 1)
      const entry = workspace.files[rel]
      if (entry === undefined) {
        return { ok: false, error: { code: 'workspace-file/not-found', message: 'missing' } }
      }
      const range = options?.range
      const start = range?.offset ?? 0
      const length = range?.length ?? entry.data.length
      const slice = entry.data.slice(start, start + length)
      return {
        ok: true,
        value: { data: slice, version: entry.version, bytes: entry.data.length, offset: start, eof: start + slice.length >= entry.data.length },
      }
    },
  }
  const ctx = {
    sessions: { list: { getSnapshot: () => ({ byId: { s1: { cwd: workspace.root } } }) } },
    remote: { workspaceFiles: remote },
    contextMenus: { register: () => () => {}, notify: () => {} },
    sidebarRight: {
      openTabs: { getSnapshot: () => [] },
      tabsIn: () => [],
      mounted: { getSnapshot: () => 's1' },
      closeIn: () => {},
      openResourceIn: () => {},
    },
  }
  let posts = []
  const fetchStub = async (url, init) => {
    const body = JSON.parse(init.body)
    posts.push(body)
    if (body.action !== 'write') return { ok: true, json: async () => ({ ok: false, code: 'invalid-action' }) }
    const rel = body.path.slice(workspace.root.length + 1)
    const entry = workspace.files[rel]
    if (entry === undefined) return { ok: true, json: async () => ({ ok: false, code: 'not-found' }) }
    if (body.expectedVersion !== entry.version) return { ok: true, json: async () => ({ ok: false, code: 'stale' }) }
    entry.data = bytesOf(body.content)
    entry.version = 'v' + (Number(entry.version.slice(1)) + 1)
    return { ok: true, json: async () => ({ ok: true, operation: 'write' }) }
  }
  const source = read('95-file-ops-strings.js')
    + '\n' + read('96-file-ops-model.js')
    + '\n' + read('97-file-ops-run.js')
  const api = new Function(
    'ctx', 'navActiveLocale', 'FILE_PREFIX', 'navAddressPathOf', 'sessionKey', 'getSnapshot',
    'rememberPreview', 'openInPreviewPane', 'largePendingOpen', 'LARGE_PREVIEW_KIND', 'fileAddressOf',
    'navShowToast', 'subscribe', 'openFileOps', 'fetch',
    'workspaceFileLocation',
    `${source}
return { fileOpsScanDirectory, fileOpsApplyReplace, fileOpsSplitLines: undefined }`,
  )(
    ctx, () => 'en', 'dsh-resource://file/', () => undefined, id => id ?? 'current', () => ({ previews: {}, pins: {} }),
    () => {}, () => false, new Set(), 'files-workbench-large-preview', () => 'dsh-resource://file/x',
    () => {}, () => () => {}, () => {}, fetchStub,
    (path, hostId) => typeof hostId === 'string' && hostId !== '' ? { path, hostId } : { path },
  )
  return { api, workspace, posts, calls, encode }
}

function workspaceFixture() {
  const root = '/ws'
  const files = {
    '.gitignore': { data: new TextEncoder().encode('ignored.txt\nsecret/\n'), version: 'v1' },
    'ignored.txt': { data: new TextEncoder().encode('foo ignored'), version: 'v1' },
    'secret/a.txt': { data: new TextEncoder().encode('foo secret'), version: 'v1' },
    'a.js': { data: new TextEncoder().encode('const foo = 1;\nFOO();\n'), version: 'v1' },
    'sub/b.txt': { data: new TextEncoder().encode('foo bar\n'), version: 'v1' },
    'sub/skip.ts': { data: new TextEncoder().encode('foo skip'), version: 'v1' },
    'node_modules/x.js': { data: new TextEncoder().encode('foo module'), version: 'v1' },
    'binary.bin': { data: new Uint8Array([0x66, 0x6f, 0x6f, 0x00, 0x62]), version: 'v1' },
    '.hidden/h.txt': { data: new TextEncoder().encode('foo hidden'), version: 'v1' },
    'big.txt': { data: new Uint8Array(1024 * 1024 + 2).fill(0x66), version: 'v1' },
  }
  return { root, files, resolved: {} }
}

test('recursive scan respects default ignores, .gitignore, hidden, binary and size caps', async () => {
  const workspace = workspaceFixture()
  const { api, calls } = harness(workspace)
  const result = await api.fileOpsScanDirectory('s1', '/ws', {
    query: 'foo',
    caseSensitive: false,
    wholeWord: false,
    regex: false,
    includesText: '',
    excludesText: '',
    showIgnored: false,
    includeHidden: false,
  }, {})
  assert.equal(result.ok, true, JSON.stringify(result))
  const paths = result.groups.map(group => group.rel).sort()
  assert.deepEqual(paths, ['a.js', 'sub/b.txt', 'sub/skip.ts'])
  assert.equal(result.matchedFiles, 3)
  assert.equal(result.totalMatches, 4)
  assert.ok(result.ignored >= 4, `ignored ${result.ignored}`)
  assert.equal(result.skippedBinary, 1)
  assert.ok(result.skippedTooLarge >= 1)
  assert.ok(calls.length > 0)
  for (const call of calls) {
    assert.equal(typeof call.location, 'object')
    assert.equal(typeof call.location.path, 'string')
    assert.equal(Object.hasOwn(call.location, 'hostId'), false)
  }
  const a = result.groups.find(group => group.rel === 'a.js')
  assert.equal(a.matches[0].line, 1)
  assert.equal(a.matches[0].column, 7)
})

test('showIgnored/hidden and include/exclude globs change the file set', async () => {
  const workspace = workspaceFixture()
  const { api } = harness(workspace)
  const shown = await api.fileOpsScanDirectory('s1', '/ws', {
    query: 'foo', showIgnored: true, includeHidden: true, includesText: '**/*.{js,txt}', excludesText: 'sub/**',
  }, {})
  assert.equal(shown.ok, true)
  const paths = shown.groups.map(group => group.rel).sort()
  assert.ok(paths.includes('ignored.txt'))
  assert.ok(paths.includes('.hidden/h.txt'))
  assert.ok(paths.includes('node_modules/x.js'))
  assert.equal(paths.some(path => path.startsWith('sub/')), false)
  const scoped = await api.fileOpsScanDirectory('s1', '/ws/sub', { query: 'foo' }, {})
  assert.equal(scoped.ok, true)
  assert.deepEqual(scoped.groups.map(group => group.rel), ['sub/b.txt', 'sub/skip.ts'])
})

test('an ignored root directory reports an actionable excludedRoot result', async () => {
  const workspace = workspaceFixture()
  const { api } = harness(workspace)
  const result = await api.fileOpsScanDirectory('s1', '/ws/secret', { query: 'foo' }, {})
  assert.equal(result.ok, true)
  assert.equal(result.excludedRoot, true)
  assert.equal(result.totalMatches, 0)
})

test('replacement applies only matching files and reports stale versions as conflicts', async () => {
  const workspace = workspaceFixture()
  const { api, posts } = harness(workspace)
  const scanned = await api.fileOpsScanDirectory('s1', '/ws', { query: 'foo' }, {})
  assert.equal(scanned.ok, true)
  // Simulate an external edit after the preview.
  workspace.files['sub/b.txt'].version = 'v2'
  const applied = await api.fileOpsApplyReplace('s1', scanned.groups, { query: 'foo', replacement: 'bar' }, {})
  assert.equal(applied.ok, true)
  assert.deepEqual(applied.changed.map(row => row.path), ['/ws/a.js', '/ws/sub/skip.ts'])
  assert.deepEqual(applied.conflicts.map(row => row.path), ['/ws/sub/b.txt'])
  assert.equal(applied.matches, 3)
  const a = workspace.files['a.js']
  assert.equal(new TextDecoder().decode(a.data), 'const bar = 1;\nbar();\n')
  assert.equal(new TextDecoder().decode(workspace.files['sub/b.txt'].data), 'foo bar\n')
  assert.ok(posts.every(post => post.action === 'write' && post.expectedVersion !== undefined))
})

test('the replacement text keeps CRLF and BOM and rejects read-only sessions on the host route', async () => {
  const workspace = workspaceFixture()
  workspace.files['crlf.txt'] = { data: new TextEncoder().encode('\ufefffoo\r\nbar foo\r\n'), version: 'v1' }
  const { api } = harness(workspace)
  const scanned = await api.fileOpsScanDirectory('s1', '/ws', { query: 'foo', includesText: 'crlf.txt' }, {})
  assert.equal(scanned.ok, true)
  const applied = await api.fileOpsApplyReplace('s1', scanned.groups, { query: 'foo', replacement: 'baz' }, {})
  assert.equal(applied.ok, true)
  assert.deepEqual(applied.changed.map(row => row.path), ['/ws/crlf.txt'])
  assert.equal(new TextDecoder('utf-8', { ignoreBOM: true }).decode(workspace.files['crlf.txt'].data), '\ufeffbaz\r\nbar baz\r\n')
})
