/**
 * DOC-38 batch deletion orchestration: sequential fenced delete calls,
 * truthful partial results, explicit permanent retry for trash-unavailable
 * entries and localized aggregate notifications.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = name => readFileSync(join(ROOT, 'src/client', name), 'utf8')

function harness(responder) {
  const notices = []
  const posts = []
  const ctx = {
    sessions: { list: { getSnapshot: () => ({ byId: { s1: { cwd: '/ws' } } }) } },
    contextMenus: { notify: (text, success) => notices.push({ text, success }) },
    sidebarRight: {
      openTabs: { getSnapshot: () => [] },
      tabsIn: () => [],
      mounted: { getSnapshot: () => 's1' },
      close: () => {},
      closeIn: () => {},
    },
  }
  const fetchStub = async (_url, init) => {
    const body = JSON.parse(init.body)
    posts.push(body)
    return { ok: true, status: 200, json: async () => responder(body, posts.length) }
  }
  const source = [
    read('95-file-ops-strings.js'),
    read('96-file-ops-model.js'),
    read('96-file-selection-model.js'),
    read('97-file-ops-run.js'),
    read('97-file-ops-transfer-run.js'),
    read('97-file-ops-delete.js'),
  ].join('\n')
  const api = new Function(
    'ctx', 'navActiveLocale', 'FILE_PREFIX', 'navAddressPathOf', 'sessionKey', 'getSnapshot',
    'rememberPreview', 'openInPreviewPane', 'largePendingOpen', 'LARGE_PREVIEW_KIND', 'fileAddressOf',
    'navShowToast', 'subscribe', 'openFileOps', 'fetch', 'workspaceFileLocation',
    `${source}\nreturn { fileOpsDeleteMany }`,
  )(
    ctx, () => 'zh', 'dsh-resource://file/', () => undefined, id => id ?? 'current',
    () => ({ previews: {}, pins: {} }), () => {}, () => false, new Set(),
    'files-workbench-large-preview', () => 'dsh-resource://file/x', () => {}, () => () => {}, () => {}, fetchStub,
    (path, hostId) => typeof hostId === 'string' && hostId !== '' ? { path, hostId } : { path },
  )
  return { api, notices, posts }
}

const targets = [
  { path: '/ws/a.txt', isDirectory: false },
  { path: '/ws/docs', isDirectory: true },
]

test('multi-delete uses one fenced delete per top-level entry and reports an aggregate toast', async () => {
  const h = harness(body => body.path === '/ws/docs'
    ? { ok: true, method: 'trash', path: body.path, removed: 1, removedPaths: [body.path] }
    : { ok: true, method: 'trash', path: body.path, removed: 1, removedPaths: [body.path] })
  const result = await h.api.fileOpsDeleteMany('s1', targets, false)
  assert.equal(result.ok, true)
  assert.equal(result.completed, 2)
  assert.equal(h.posts.length, 2)
  assert.ok(h.posts.every(post => post.action === 'delete' && post.permanent === false))
  assert.deepEqual(h.posts.map(post => post.path), ['/ws/a.txt', '/ws/docs'])
  assert.equal(h.notices.at(-1).text, '已移到废纸篓 2 项')
  assert.equal(h.notices.at(-1).success, true)
})

test('trash-unavailable entries stay pending for an explicit permanent retry', async () => {
  const h = harness(body => {
    if (body.permanent === true) {
      return { ok: true, method: 'permanent', path: body.path, removed: 1, removedPaths: [body.path] }
    }
    return body.path === '/ws/docs'
      ? { ok: false, code: 'trash-unavailable' }
      : { ok: true, method: 'trash', path: body.path, removed: 1, removedPaths: [body.path] }
  })
  const first = await h.api.fileOpsDeleteMany('s1', targets, false)
  assert.equal(first.ok, false)
  assert.equal(first.completed, 1)
  assert.deepEqual(first.trashUnavailable.map(item => item.path), ['/ws/docs'])
  assert.equal(h.notices.length, 0, 'pending trash fallback must not announce completion')

  const retried = await h.api.fileOpsDeleteMany('s1', first.trashUnavailable, true)
  assert.equal(retried.ok, true)
  assert.equal(retried.completed, 1)
  assert.equal(h.posts.at(-1).path, '/ws/docs')
  assert.equal(h.posts.at(-1).permanent, true)
  assert.equal(h.notices.at(-1).text, '已删除 1 项')
})

test('partial failures are reported per entry without claiming the batch succeeded', async () => {
  const h = harness(body => body.path === '/ws/docs'
    ? { ok: false, code: 'permission' }
    : { ok: true, method: 'trash', path: body.path, removed: 1, removedPaths: [body.path] })
  const result = await h.api.fileOpsDeleteMany('s1', targets, false)
  assert.equal(result.ok, false)
  assert.equal(result.completed, 1)
  assert.deepEqual(result.failed, [{ path: '/ws/docs', code: 'permission' }])
  assert.equal(h.notices.length, 0, 'the dialog reports failures with their paths')
})
