/**
 * DOC-34 edit-session store against an in-memory workspace: original-byte
 * loading, guarded writes, stale/other failures, auto-save timers, dirty
 * close guards and tab sweeps. No browser/DOM is needed for these paths.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = name => readFileSync(join(ROOT, 'src/client', name), 'utf8')
const FILE_OPS_SRC = read('96-file-ops-model.js')
const MODEL_SRC = read('96-doc-edit-model.js')
const STRINGS_SRC = read('96-doc-edit-strings.js')
const STORE_SRC = read('96-doc-edit-store.js')
const helperSource = read('64-addresses.js') + '\n' + read('65-nav-model.js')
const helpers = new Function('FILE_PREFIX', `${helperSource}
return { workspaceFileLocation, navAddressHostOf }`)('dsh-resource://file/')
const encoder = new TextEncoder()
const decoder = new TextDecoder('utf-8', { ignoreBOM: true })
const bytesOf = text => encoder.encode(text)
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

function harness(initialFiles = {}) {
  const files = {}
  for (const [path, value] of Object.entries(initialFiles)) {
    files[path] = { data: value instanceof Uint8Array ? value : bytesOf(value), version: 'v1' }
  }
  const state = {
    pins: {}, previews: {}, modes: {}, ratios: {},
    features: {
      copyPath: true, locate: true, navigation: true, selectionMenu: true, addToChat: true,
      symlinks: true, segmentedPreview: true, previewSearch: true, hotReload: true, closeAllMenu: true,
      codeFolding: true, jsonPreview: true, autoWrap: true, configHighlight: true, fileManagement: true,
      autoSave: true,
    },
  }
  const posts = []
  const reads = []
  const toasts = []
  let postOverride
  let readOverride
  const ctx = {
    remote: {
      workspaceFiles: {
        async readBytes(sessionId, location, options, signal) {
          reads.push({ sessionId, location, options })
          if (readOverride !== undefined) return readOverride(sessionId, location, options, signal)
          const entry = files[location.path]
          if (entry === undefined) return { ok: false, error: { code: 'workspace-file/not-found' } }
          const start = options?.range?.offset ?? 0
          const length = options?.range?.length ?? entry.data.length
          const data = entry.data.slice(start, start + length)
          return {
            ok: true,
            value: {
              data, version: entry.version, bytes: entry.data.length, offset: start,
              eof: start + data.length >= entry.data.length,
            },
          }
        },
      },
    },
  }
  async function fileOpsPost(action, payload) {
    posts.push({ action, ...payload })
    if (postOverride !== undefined) {
      const custom = await postOverride(action, payload)
      if (custom !== undefined) return custom
    }
    if (action !== 'write') return { ok: false, code: 'invalid-action' }
    const entry = files[payload.path]
    if (entry === undefined) return { ok: false, code: 'not-found' }
    if (payload.expectedVersion !== entry.version) return { ok: false, code: 'stale' }
    entry.data = bytesOf(payload.content)
    entry.version = 'v' + (Number(entry.version.slice(1)) + 1)
    return { ok: true, operation: 'write', path: payload.path, version: entry.version }
  }
  const source = [FILE_OPS_SRC, MODEL_SRC, STRINGS_SRC, STORE_SRC].join('\n')
  const names = [
    'docEditOpen', 'docEditLoad', 'docEditSetText', 'docEditSave', 'docEditReloadDisk',
    'docEditFinish', 'docEditDiscard', 'docEditBlockTab', 'docEditSweep', 'docEditAutoSaveChanged',
    'docEditDisposeAll', 'docEditSessionForTab', 'docEditSessionsForTab', 'docEditSetNotice', 'docEditExitResult',
  ]
  const api = new Function(
    'ctx', 'getSnapshot', 'subscribe', 'fileOpsPost', 'navShowToast', 'navActiveLocale',
    'FILE_PREFIX', 'workspaceFileLocation', 'navAddressHostOf',
    `${source}\nreturn { ${names.join(', ')} }`,
  )(ctx, () => state, () => () => {}, fileOpsPost, text => { toasts.push(text) }, () => 'en',
    'dsh-resource://file/', helpers.workspaceFileLocation, helpers.navAddressHostOf)
  const noPost = async () => { postOverride = () => undefined }
  return {
    api, files, posts, reads, toasts, state,
    setAutoSave(value) {
      state.features.autoSave = value
      api.docEditAutoSaveChanged()
    },
    setPostOverride(fn) { postOverride = fn },
    setReadOverride(fn) { readOverride = fn },
    noPost,
    open(tabId = 'tab1', path = '/ws/a.js', contentId = 'addr:' + path) {
      const session = api.docEditOpen({ sessionId: 's1', tabId, path, contentId })
      return session
    },
    async openLoaded(tabId = 'tab1', path = '/ws/a.js', contentId = 'addr:' + path) {
      const session = this.open(tabId, path, contentId)
      await api.docEditLoad(session)
      return session
    },
  }
}

test('load uses original bytes; manual save preserves BOM, CRLF and guarded version', async () => {
  const h = harness({ '/ws/a.js': '\ufeffconst a = 1;\r\nconst b = 2;\r\n' })
  h.setAutoSave(false)
  let ranges = []
  h.setReadOverride((sessionId, location, options) => {
    ranges.push(options.range.length)
    const entry = h.files[location.path]
    const body = entry.data.slice(0, options.range.length)
    return Promise.resolve({
      ok: true,
      value: { data: body, version: entry.version, bytes: entry.data.length, offset: 0, eof: body.length >= entry.data.length },
    })
  })
  const session = await h.openLoaded()
  assert.deepEqual(ranges, [1024 * 1024 + 1])
  let snapshot = session.getSnapshot()
  assert.equal(snapshot.phase, 'editing')
  assert.equal(snapshot.text, 'const a = 1;\nconst b = 2;\n')
  assert.equal(snapshot.eol, '\r\n')
  assert.equal(snapshot.bom, true)
  assert.equal(snapshot.version, 'v1')
  assert.equal(snapshot.dirty, false)

  h.api.docEditSetText(session, 'const a = 1;\nconst b = 3;\n')
  assert.equal(session.getSnapshot().dirty, true)
  const outcome = await h.api.docEditSave(session)
  assert.equal(outcome.ok, true)
  assert.equal(h.posts.length, 1)
  assert.equal(h.posts[0].action, 'write')
  assert.equal(h.posts[0].expectedVersion, 'v1')
  assert.equal(h.posts[0].content, '\ufeffconst a = 1;\r\nconst b = 3;\r\n')
  assert.equal(decoder.decode(h.files['/ws/a.js'].data), h.posts[0].content)
  snapshot = session.getSnapshot()
  assert.equal(snapshot.version, 'v2')
  assert.equal(snapshot.dirty, false)
  assert.equal(snapshot.status, 'saved')
  assert.equal(snapshot.savedEver, true)
})

test('original-byte reads send a WorkspaceLocation and keep the host from the address', async () => {
  const h = harness({ '/ws/a.yaml': 'openapi: 3.1.0\n' })
  h.setAutoSave(false)
  const session = await h.openLoaded(
    'tabHosted', '/ws/a.yaml',
    'dsh-resource://file/session/s1//ws/a.yaml?host=dev-01',
  )
  assert.equal(session.getSnapshot().phase, 'editing')
  assert.equal(h.reads.length, 1)
  assert.equal(h.reads[0].sessionId, 's1')
  assert.deepEqual(h.reads[0].location, { path: '/ws/a.yaml', hostId: 'dev-01' })
  assert.equal(h.reads[0].options.range.length, 1024 * 1024 + 1)

  const local = harness({ '/ws/b.yaml': 'x: 1\n' })
  local.setAutoSave(false)
  await local.openLoaded('tabLocal', '/ws/b.yaml')
  assert.deepEqual(local.reads[0].location, { path: '/ws/b.yaml' })
  assert.equal(Object.hasOwn(local.reads[0].location, 'hostId'), false)
})

test('auto-save is on by default, debounces edits, turns off for manual saves, and reschedules when re-enabled', async () => {
  const h = harness({ '/ws/a.js': 'hello\n' })
  const session = await h.openLoaded()
  h.api.docEditSetText(session, 'hello 1\n')
  await sleep(820)
  assert.equal(h.posts.length, 1)
  assert.equal(decoder.decode(h.files['/ws/a.js'].data), 'hello 1\n')
  assert.equal(session.getSnapshot().status, 'saved')

  h.setAutoSave(false)
  h.api.docEditSetText(session, 'manual\n')
  await sleep(820)
  assert.equal(h.posts.length, 1, 'auto-save off must not write after the debounce')
  assert.equal(session.getSnapshot().dirty, true)
  const manual = await h.api.docEditSave(session)
  assert.equal(manual.ok, true)
  assert.equal(h.posts.length, 2)
  assert.equal(decoder.decode(h.files['/ws/a.js'].data), 'manual\n')

  h.api.docEditSetText(session, 'auto again\n')
  h.setAutoSave(true)
  await sleep(820)
  assert.equal(h.posts.length, 3)
  assert.equal(decoder.decode(h.files['/ws/a.js'].data), 'auto again\n')
})

test('an in-flight save keeps edits made during it; missing version is an error, not saved', async () => {
  const h = harness({ '/ws/a.js': 'v1' })
  h.setAutoSave(false)
  const session = await h.openLoaded()
  let release
  const pending = new Promise(resolve => { release = resolve })
  let calls = 0
  h.setPostOverride(async () => {
    calls += 1
    if (calls === 1) return pending
    return { ok: true, operation: 'write' }
  })
  h.api.docEditSetText(session, 'first')
  const saving = h.api.docEditSave(session)
  assert.equal(session.getSnapshot().saving, true)
  h.api.docEditSetText(session, 'second')
  assert.equal(session.getSnapshot().text, 'second')
  release({ ok: true, operation: 'write', version: 'v2' })
  const first = await saving
  assert.equal(first.ok, true)
  let snapshot = session.getSnapshot()
  assert.equal(snapshot.version, 'v2')
  assert.equal(snapshot.original, 'first')
  assert.equal(snapshot.text, 'second')
  assert.equal(snapshot.dirty, true)
  assert.equal(snapshot.status, 'dirty')

  const second = await h.api.docEditSave(session)
  assert.equal(second.ok, false)
  assert.equal(second.code, 'invalid-response')
  snapshot = session.getSnapshot()
  assert.equal(snapshot.status, 'error')
  assert.equal(snapshot.errorCode, 'invalid-response')
  assert.equal(snapshot.text, 'second')
  assert.equal(snapshot.dirty, true)
  assert.equal(snapshot.original, 'first')
})

test('a stale write is a conflict that keeps the draft and disk; reloading disk clears it', async () => {
  const h = harness({ '/ws/conflict.txt': 'disk1\n' })
  h.setAutoSave(false)
  const session = await h.openLoaded('tabConflict', '/ws/conflict.txt')
  h.api.docEditSetText(session, 'local draft\n')
  h.files['/ws/conflict.txt'].data = bytesOf('disk2\n')
  h.files['/ws/conflict.txt'].version = 'v2'
  const result = await h.api.docEditSave(session)
  assert.equal(result.ok, false)
  assert.equal(result.code, 'stale')
  let snapshot = session.getSnapshot()
  assert.equal(snapshot.conflict, true)
  assert.equal(snapshot.status, 'conflict')
  assert.equal(snapshot.text, 'local draft\n')
  assert.equal(snapshot.dirty, true)
  assert.equal(decoder.decode(h.files['/ws/conflict.txt'].data), 'disk2\n')

  const reload = await h.api.docEditReloadDisk(session)
  assert.equal(reload.ok, true)
  snapshot = session.getSnapshot()
  assert.equal(snapshot.conflict, false)
  assert.equal(snapshot.text, 'disk2\n')
  assert.equal(snapshot.version, 'v2')
  assert.equal(snapshot.dirty, false)
  assert.equal(snapshot.status, 'clean')
})

test('non-stale failures keep the draft; read-only is surfaced; large/binary files stay unavailable', async () => {
  const h = harness({ '/ws/a.js': 'orig\n' })
  h.setAutoSave(false)
  const session = await h.openLoaded()
  h.api.docEditSetText(session, 'changed\n')
  h.setPostOverride(async () => ({ ok: false, code: 'read-only' }))
  const failed = await h.api.docEditSave(session)
  assert.equal(failed.ok, false)
  assert.equal(failed.code, 'read-only')
  let snapshot = session.getSnapshot()
  assert.equal(snapshot.status, 'error')
  assert.equal(snapshot.errorCode, 'read-only')
  assert.equal(snapshot.text, 'changed\n')
  assert.equal(snapshot.dirty, true)

  const large = harness({ '/ws/large.txt': new Uint8Array(1024 * 1024 + 1).fill(97) })
  const largeSession = await large.openLoaded('tabLarge', '/ws/large.txt')
  assert.equal(largeSession.getSnapshot().phase, 'unavailable')
  assert.equal(largeSession.getSnapshot().errorCode, 'too-large')
  assert.equal(large.posts.length, 0)

  const binary = harness({ '/ws/binary.bin': new Uint8Array([97, 0, 98]) })
  const binarySession = await binary.openLoaded('tabBinary', '/ws/binary.bin')
  assert.equal(binarySession.getSnapshot().phase, 'unavailable')
  assert.equal(binarySession.getSnapshot().errorCode, 'binary')
})

test('close guards block dirty/saving tabs, remove clean sessions, finish and sweep orphans', async () => {
  const h = harness({ '/ws/a.js': 'orig\n', '/ws/b.js': 'b\n' })
  h.setAutoSave(false)
  const dirty = await h.openLoaded('tabDirty', '/ws/a.js')
  h.api.docEditSetText(dirty, 'dirty\n')
  assert.equal(h.api.docEditBlockTab('s1', 'tabDirty'), true)
  assert.equal(h.api.docEditSessionForTab('s1', 'tabDirty', '/ws/a.js'), dirty)
  assert.equal(dirty.getSnapshot().notice, 'blockedClose')
  assert.ok(h.toasts.length >= 1)
  assert.equal(h.api.docEditFinish(dirty), null)
  assert.equal(dirty.getSnapshot().notice, 'blockedClose')

  const save = await h.api.docEditSave(dirty)
  assert.equal(save.ok, true)
  assert.equal(h.api.docEditBlockTab('s1', 'tabDirty'), false)
  assert.equal(h.api.docEditSessionForTab('s1', 'tabDirty', '/ws/a.js'), undefined)

  const clean = await h.openLoaded('tabClean', '/ws/b.js')
  assert.equal(h.api.docEditFinish(clean).saved, false)
  assert.equal(h.api.docEditSessionForTab('s1', 'tabClean', '/ws/b.js'), undefined)

  const orphanDirty = await h.openLoaded('tabOrphan', '/ws/a.js')
  h.api.docEditSetText(orphanDirty, 'orphan\n')
  const orphanClean = await h.openLoaded('tabGone', '/ws/b.js')
  h.api.docEditSweep([])
  assert.equal(h.api.docEditSessionForTab('s1', 'tabOrphan', '/ws/a.js'), orphanDirty)
  assert.equal(h.api.docEditSessionForTab('s1', 'tabGone', '/ws/b.js'), undefined)
  assert.equal(orphanClean.getSnapshot().phase, 'editing')
  h.api.docEditDisposeAll()
  assert.equal(h.api.docEditSessionForTab('s1', 'tabOrphan', '/ws/a.js'), undefined)
})

test('read size failures use unavailable/error states without writing', async () => {
  const h = harness({ '/ws/a.js': 'abcdef' })
  h.setReadOverride(async () => ({
    ok: true,
    value: { data: bytesOf('abcdef'), version: 'v1', bytes: 6, offset: 0, eof: false },
  }))
  const session = await h.openLoaded()
  assert.equal(session.getSnapshot().phase, 'unavailable')
  assert.equal(session.getSnapshot().errorCode, 'too-large')
  assert.equal(h.posts.length, 0)

  const missing = harness({})
  const missingSession = await missing.openLoaded()
  assert.equal(missingSession.getSnapshot().phase, 'error')
  assert.equal(missingSession.getSnapshot().errorCode, 'workspace-file/not-found')
})
