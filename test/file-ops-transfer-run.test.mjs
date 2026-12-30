/**
 * DOC-26 browser orchestration tests: window-local clipboard transitions,
 * cut/copy/paste requests, partial-failure truthfulness, cut clearing only
 * after full success and tab following for successful moves.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = name => readFileSync(join(ROOT, 'src/client', name), 'utf8')

function harness(response) {
  let openTabs = [{
    sessionId: 's1', tabId: 't1', kind: 'text',
    contentId: 'dsh-resource://file/session/s1//ws/a.txt',
  }]
  const notices = []
  const posts = []
  let responseValue = response
  let mounted = 's1'
  const mountedListeners = new Set()
  const ctx = {
    sessions: { list: { getSnapshot: () => ({ byId: { s1: { cwd: '/ws' } } }) } },
    contextMenus: { notify: (text, success) => notices.push({ text, success }) },
    sidebarRight: {
      openTabs: { getSnapshot: () => openTabs },
      tabsIn: sessionId => openTabs.filter(tab => tab.sessionId === sessionId).map(tab => ({ id: tab.tabId })),
      mounted: {
        getSnapshot: () => mounted,
        subscribe(listener) { mountedListeners.add(listener); return () => mountedListeners.delete(listener) },
      },
      openResourceIn: (sessionId, address, options) => {
        openTabs = openTabs.filter(tab => !(tab.sessionId === sessionId && tab.tabId === options.replaceTab))
        openTabs.push({ sessionId, tabId: 't2', kind: 'text', contentId: address })
      },
      close: () => {},
      closeIn: () => {},
    },
  }
  const fetchStub = async (_url, init) => {
    const body = JSON.parse(init.body)
    posts.push(body)
    return { ok: true, status: 200, json: async () => responseValue }
  }
  const source = [
    read('95-file-ops-strings.js'),
    read('96-file-ops-model.js'),
    read('96-file-selection-model.js'),
    read('97-file-ops-run.js'),
    read('97-file-ops-transfer-run.js'),
  ].join('\n')
  const api = new Function(
    'ctx', 'navActiveLocale', 'FILE_PREFIX', 'navAddressPathOf', 'sessionKey', 'getSnapshot',
    'rememberPreview', 'openInPreviewPane', 'largePendingOpen', 'LARGE_PREVIEW_KIND', 'fileAddressOf',
    'navShowToast', 'subscribe', 'openFileOps', 'fetch',
    'workspaceFileLocation',
    `${source}
return {
  fileOpsClipboardSet, fileOpsClipboardSetMany, fileOpsClipboardFor, fileOpsClipboardClear, fileOpsPasteInto,
  fileOpsImportInto, fileOpsRunTransfer, fileOpsTransferToast, fileOpsIsWorkspaceRoot,
}`,
  )(
    ctx, () => 'zh', 'dsh-resource://file/',
    (address, prefix) => {
      const rest = typeof address === 'string' && address.startsWith(prefix + 'session/')
        ? address.slice((prefix + 'session/').length) : ''
      const cut = rest.indexOf('/')
      if (cut < 0) return undefined
      return rest.slice(cut + 1).split('/').map(segment => decodeURIComponent(segment)).join('/')
    },
    id => id ?? 'current',
    () => ({ previews: {}, pins: {} }), () => {}, () => false, new Set(),
    'files-workbench-large-preview', () => 'dsh-resource://file/x', () => {}, () => () => {}, () => {}, fetchStub,
    (path, hostId) => typeof hostId === 'string' && hostId !== '' ? { path, hostId } : { path },
  )
  return {
    api, notices, posts, ctx,
    setResponse: value => { responseValue = value },
    setActiveElement: () => {},
    getTabs: () => openTabs,
    switchMounted: id => { mounted = id; for (const listener of mountedListeners) listener() },
    mountedListeners,
  }
}

test('clipboard is same-session, rejects the root and preserves copy across pastes', async () => {
  const h = harness({ ok: true, mode: 'copy', items: [], completed: 0, failed: 0, skipped: 0 })
  assert.equal(h.api.fileOpsClipboardSet('copy', { sessionId: 's1', path: '/ws/a.txt', isDirectory: false }), true)
  assert.equal(h.notices.at(-1).text, '已复制「a.txt」')
  assert.notEqual(h.api.fileOpsClipboardFor('s1'), null)
  assert.equal(h.api.fileOpsClipboardFor('s2'), null)
  assert.equal(h.api.fileOpsClipboardSet('copy', { sessionId: 's1', path: '/ws', isDirectory: true }), false)
  assert.equal(h.notices.at(-1).text, '项目根目录不能剪切或复制')
  h.setResponse({
    ok: true, operation: 'transfer', mode: 'copy', completed: 1, failed: 0, skipped: 0,
    items: [{ ok: true, action: 'copy', source: '/ws/a.txt', path: '/ws/sub/a.txt', kind: 'file', name: 'a.txt' }],
  })
  const result = await h.api.fileOpsPasteInto('s1', '/ws/sub')
  assert.equal(result.ok, true)
  assert.equal(h.posts[0].action, 'transfer')
  assert.equal(h.posts[0].mode, 'copy')
  assert.deepEqual(h.posts[0].sources, ['/ws/a.txt'])
  assert.equal(h.posts[0].path, '/ws/sub')
  assert.equal(h.notices.at(-1).text, '已粘贴 1 项')
  assert.equal(h.api.fileOpsClipboardFor('s1')?.path, '/ws/a.txt')
  assert.equal(h.api.fileOpsIsWorkspaceRoot('s1', '/ws/'), true)
  assert.equal(h.api.fileOpsIsWorkspaceRoot('s1', '/ws/sub'), false)
})

test('a cut paste moves, follows open preview tabs and clears only on full success', async () => {
  const h = harness({
    ok: true, operation: 'transfer', mode: 'move', completed: 1, failed: 0, skipped: 0,
    items: [{ ok: true, action: 'move', source: '/ws/a.txt', path: '/ws/dest/a.txt', kind: 'file', name: 'a.txt' }],
  })
  assert.equal(h.api.fileOpsClipboardSet('cut', { sessionId: 's1', path: '/ws/a.txt', isDirectory: false }), true)
  assert.equal(h.notices.at(-1).text, '已剪切「a.txt」')
  const result = await h.api.fileOpsPasteInto('s1', '/ws/dest')
  assert.equal(result.updatedTabs, 1)
  assert.equal(h.posts[0].mode, 'move')
  assert.equal(h.api.fileOpsClipboardFor('s1'), null)
  assert.equal(h.getTabs()[0].contentId, 'dsh-resource://file/session/s1//ws/dest/a.txt')
  assert.equal(h.notices.at(-1).text, '已移动 1 项')

  assert.equal(h.api.fileOpsClipboardSet('cut', { sessionId: 's1', path: '/ws/a.txt', isDirectory: false }), true)
  h.setResponse({
    ok: false, operation: 'transfer', mode: 'move', completed: 0, failed: 1, skipped: 0,
    items: [{ ok: false, source: '/ws/a.txt', code: 'not-found' }],
  })
  const failed = await h.api.fileOpsPasteInto('s1', '/ws/dest')
  assert.equal(failed.ok, false)
  assert.notEqual(h.api.fileOpsClipboardFor('s1'), null)
  assert.match(h.notices.at(-1).text, /0 项/)
  assert.match(h.notices.at(-1).text, /失败/)
  assert.match(h.notices.at(-1).text, /a\.txt/)
  assert.equal(h.notices.at(-1).success, false)
})

test('same-directory cut no-op clears the clipboard and an unknown session does not paste', async () => {
  const h = harness({
    ok: true, operation: 'transfer', mode: 'move', completed: 0, failed: 0, skipped: 1,
    items: [{ ok: true, action: 'skip', code: 'same-directory', source: '/ws/a.txt', path: '/ws/a.txt', kind: 'file' }],
  })
  h.api.fileOpsClipboardSet('cut', { sessionId: 's1', path: '/ws/a.txt', isDirectory: false })
  const result = await h.api.fileOpsPasteInto('s1', '/ws')
  assert.equal(result.ok, true)
  assert.equal(h.notices.at(-1).text, '已移动 0 项 · 跳过 1 项')
  assert.equal(h.api.fileOpsClipboardFor('s1'), null)
  // The second cut state belongs to s1; asking for s2 must not read or send it.
  h.api.fileOpsClipboardSet('cut', { sessionId: 's1', path: '/ws/a.txt', isDirectory: false })
  const before = h.posts.length
  const mismatch = await h.api.fileOpsPasteInto('s2', '/ws')
  assert.equal(mismatch.ok, false)
  assert.equal(h.posts.length, before)
  assert.equal(h.api.fileOpsClipboardFor('s1')?.path, '/ws/a.txt')
})

test('drop import is copy-only and a host-level refusal is visible without clearing the toast', async () => {
  const h = harness({ ok: false, code: 'read-only' })
  h.api.fileOpsClipboardSet('copy', { sessionId: 's1', path: '/ws/a.txt', isDirectory: false })
  const result = await h.api.fileOpsImportInto('s1', '/ws/dest', ['/outside/one.txt', '/outside/folder'])
  assert.equal(result.code, 'read-only')
  assert.equal(h.posts[0].mode, 'copy')
  assert.deepEqual(h.posts[0].sources, ['/outside/one.txt', '/outside/folder'])
  assert.equal(h.notices.at(-1).text, '当前会话的文件系统为只读')
  assert.equal(h.notices.at(-1).success, false)
  assert.equal(h.api.fileOpsClipboardFor('s1')?.path, '/ws/a.txt')
})

test('multi-entry clipboards normalize descendants and paste every selected source in one request', async () => {
  const h = harness({
    ok: false, operation: 'transfer', mode: 'move', completed: 1, failed: 1, skipped: 0,
    items: [
      { ok: false, source: '/ws/README.md', code: 'not-found' },
      { ok: true, action: 'move', source: '/ws/src', path: '/ws/dest/src', kind: 'directory' },
    ],
  })
  const targets = [
    { path: '/ws/src', isDirectory: true },
    { path: '/ws/src/index.js', isDirectory: false },
    { path: '/ws/README.md', isDirectory: false },
    { path: '/ws/src', isDirectory: true },
  ]
  assert.equal(h.api.fileOpsClipboardSetMany('cut', 's1', targets), true)
  assert.equal(h.notices.at(-1).text, '已剪切 2 项')
  const clipboard = h.api.fileOpsClipboardFor('s1')
  assert.deepEqual(clipboard.entries.map(entry => entry.path), ['/ws/src', '/ws/README.md'])
  assert.equal(clipboard.path, '/ws/src')

  const result = await h.api.fileOpsPasteInto('s1', '/ws/dest')
  assert.deepEqual(h.posts[0].sources, ['/ws/src', '/ws/README.md'])
  assert.equal(h.posts[0].mode, 'move')
  assert.equal(result.ok, false)
  assert.notEqual(h.api.fileOpsClipboardFor('s1'), null, 'a partially failed cut keeps the clipboard')
  assert.match(h.notices.at(-1).text, /1 项失败/)
})

test('one operation refuses more than the Host batch limit without replacing the clipboard', () => {
  const h = harness({ ok: true, operation: 'transfer', mode: 'copy', completed: 0, failed: 0, skipped: 0, items: [] })
  const many = Array.from({ length: 101 }, (_, index) => ({
    path: `/ws/item-${index}.txt`, isDirectory: false,
  }))
  assert.equal(h.api.fileOpsClipboardSet('copy', { sessionId: 's1', path: '/ws/keep.txt', isDirectory: false }), true)
  assert.equal(h.api.fileOpsClipboardSetMany('copy', 's1', many), false)
  assert.equal(h.notices.at(-1).text, '一次最多操作 100 项')
  assert.equal(h.api.fileOpsClipboardFor('s1').path, '/ws/keep.txt')
})
