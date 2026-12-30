/**
 * DOC-26 tree integration tests against a tiny fake DOM: blank-surface
 * directory target, non-interference on rows/inputs, Cmd/Ctrl copy/cut/paste
 * focus rules, Desktop drop bridge, visible drag guide and session clearing.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = name => readFileSync(join(ROOT, 'src/client', name), 'utf8')

class FakeElement {
  constructor(tag, attrs = {}, rect) {
    this.tagName = tag.toUpperCase()
    this.nodeType = 1
    this.attrs = { ...attrs }
    this.children = []
    this.parentNode = null
    this.style = {}
    this.textContent = ''
    this._rect = rect ?? { left: 10, top: 20, width: 240, height: 24 }
  }
  get parentElement() { return this.parentNode }
  get firstElementChild() { return this.children[0] ?? null }
  get isConnected() {
    for (let node = this; node !== null; node = node.parentNode) if (node.tagName === 'BODY') return true
    return false
  }
  setAttribute(name, value) { this.attrs[name] = String(value) }
  getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null }
  append(...children) {
    for (const child of children) {
      if (child.parentNode !== null) child.remove()
      child.parentNode = this
      this.children.push(child)
    }
  }
  remove() {
    if (this.parentNode === null) return
    const index = this.parentNode.children.indexOf(this)
    if (index >= 0) this.parentNode.children.splice(index, 1)
    this.parentNode = null
  }
  contains(node) {
    for (let current = node; current !== null && current !== undefined; current = current.parentNode) {
      if (current === this) return true
    }
    return false
  }
  matches(selector) {
    return selector.split(',').some(raw => {
      const part = raw.trim()
      if (part === '[contenteditable]:not([contenteditable="false"])') {
        return this.attrs.contenteditable !== undefined && this.attrs.contenteditable !== 'false'
      }
      const tag = part.match(/^([a-zA-Z][\w-]*)?/)[1] ?? ''
      if (tag !== '' && this.tagName !== tag.toUpperCase()) return false
      const rest = part.slice(tag.length)
      const attrs = [...rest.matchAll(/\[([^\]=]+)(?:="([^"]*)")?\]/g)]
      if (attrs.length === 0 && rest !== '') return false
      for (const [, name, value] of attrs) {
        if (!Object.prototype.hasOwnProperty.call(this.attrs, name)) return false
        if (value !== undefined && this.attrs[name] !== value) return false
      }
      return true
    })
  }
  closest(selector) {
    for (let node = this; node !== null; node = node.parentNode) {
      if (typeof node.matches === 'function' && node.matches(selector)) return node
    }
    return null
  }
  querySelector(selector) {
    if (selector === ':scope > div > button') {
      const div = this.children.find(child => child.tagName === 'DIV')
      return div === undefined ? null : div.children.find(child => child.tagName === 'BUTTON') ?? null
    }
    for (const child of this.children) {
      if (child.matches(selector)) return child
      const nested = child.querySelector(selector)
      if (nested !== null) return nested
    }
    return null
  }
  querySelectorAll(selector) {
    const found = []
    for (const child of this.children) {
      if (child.matches(selector)) found.push(child)
      found.push(...child.querySelectorAll(selector))
    }
    return found
  }
  getBoundingClientRect() { return this._rect }
}

function fakeDocument() {
  const listeners = new Map()
  const doc = {
    listeners, body: new FakeElement('body'), head: new FakeElement('head'), activeElement: null,
    createElement: tag => new FakeElement(tag),
    querySelectorAll: selector => doc.body.querySelectorAll(selector),
    addEventListener(type, handler, capture = false) {
      const list = listeners.get(type) ?? []
      list.push({ handler, capture: capture === true })
      listeners.set(type, list)
    },
    removeEventListener(type, handler, capture = false) {
      const list = listeners.get(type) ?? []
      const index = list.findIndex(entry => entry.handler === handler && entry.capture === (capture === true))
      if (index >= 0) list.splice(index, 1)
    },
    fire(type, event) {
      const list = [...(listeners.get(type) ?? [])]
      for (const entry of [...list.filter(item => item.capture), ...list.filter(item => !item.capture)]) {
        if (event.stopped === true) break
        entry.handler(event)
      }
    },
  }
  return doc
}

function fakeWindow() {
  const listeners = new Map()
  const stats = { selectionClears: 0 }
  return {
    innerWidth: 1024, innerHeight: 768,
    __stats: stats,
    getSelection: () => ({ removeAllRanges() { stats.selectionClears += 1 } }),
    addEventListener(type, handler) {
      const list = listeners.get(type) ?? []
      list.push(handler)
      listeners.set(type, list)
    },
    removeEventListener(type, handler) {
      const list = listeners.get(type) ?? []
      const index = list.indexOf(handler)
      if (index >= 0) list.splice(index, 1)
    },
    fire(type, event) { for (const handler of listeners.get(type) ?? []) handler(event) },
    count(type) { return (listeners.get(type) ?? []).length },
  }
}

function harness() {
  const document = fakeDocument()
  const window = fakeWindow()
  const aside = new FakeElement('aside', { 'data-files-navigator': 'p1', 'data-files-root': '/ws' })
  const panel = new FakeElement('div', { 'data-sidebar-right-panel': 'push' }, { left: 520, top: 0, width: 504, height: 900 })
  const preview = new FakeElement('div', { 'data-preview-area': '' }, { left: 500, top: 80, width: 300, height: 500 })
  const pinned = new FakeElement('button', { 'data-files-workbench-pinned': '' })
  const body = new FakeElement('div', { 'data-files-body': '' }, { left: 10, top: 40, width: 300, height: 400 })
  const empty = new FakeElement('li', { 'data-files-row': 'empty' }, { left: 10, top: 40, width: 300, height: 22 })
  const dirRow = new FakeElement('li', { 'data-files-entry': 'directory', 'data-files-path': '/ws/sub' }, { left: 10, top: 70, width: 300, height: 24 })
  const dirDiv = new FakeElement('div')
  const dirButton = new FakeElement('button', {}, { left: 10, top: 70, width: 280, height: 24 })
  dirDiv.append(dirButton)
  dirRow.append(dirDiv)
  const fileRow = new FakeElement('li', { 'data-files-entry': 'file', 'data-files-path': '/ws/a.txt' }, { left: 10, top: 100, width: 300, height: 24 })
  const fileDiv = new FakeElement('div')
  const fileButton = new FakeElement('button', {}, { left: 10, top: 100, width: 280, height: 24 })
  fileDiv.append(fileButton)
  fileRow.append(fileDiv)
  const search = new FakeElement('input', { type: 'search' })
  body.append(empty, dirRow, fileRow, search, pinned)
  aside.append(body)
  panel.append(aside, preview)
  document.body.append(panel)
  const filesPage = new FakeElement('div', { 'data-files-page': '' })
  const pathLabel = new FakeElement('span', { 'data-path-label': '', 'data-files-path': 'true', title: '/ws' })
  const pathInner = new FakeElement('span', {})
  pathLabel.append(pathInner)
  filesPage.append(pathLabel)
  const previewPath = new FakeElement('span', { 'data-path-label': '', 'data-textpreview-path': '', title: '/ws/a.txt' })
  const previewPathInner = new FakeElement('span', {})
  previewPath.append(previewPathInner)
  preview.append(previewPath)
  const unrelatedPath = new FakeElement('span', { 'data-path-label': '', title: '/other/path.txt' })
  document.body.append(filesPage, unrelatedPath)
  document.activeElement = fileButton

  let mounted = 's1'
  const mountedListeners = new Set()
  const notices = []
  const navToasts = []
  const opened = []
  const posts = []
  const clipboard = { paths: [], ok: true }
  let features = { copyPath: true }
  let previewMode = 'tabs'
  let resolveResponse = null
  let openTabs = []
  let previews = {}
  let previewPaneResult = false
  const resolveCalls = []
  const openedResources = []
  const focused = []
  let response = {
    ok: true, operation: 'transfer', mode: 'copy', completed: 1, failed: 0, skipped: 0,
    items: [{ ok: true, action: 'copy', source: '/ws/a.txt', path: '/ws/sub/a.txt', kind: 'file' }],
  }
  const ctx = {
    sessions: { list: { getSnapshot: () => ({ byId: { s1: { cwd: '/ws' }, s2: { cwd: '/other' } } }) } },
    contextMenus: {
      notify: (text, success) => notices.push({ text, success }),
      open: (...args) => opened.push(args),
      active: { getSnapshot: () => null },
    },
    sidebarRight: {
      openTabs: { getSnapshot: () => openTabs },
      openResource: (address, options) => { openedResources.push({ address, options }) },
      focus: tabId => { focused.push(tabId) },
      tabsIn: () => [],
      mounted: {
        getSnapshot: () => mounted,
        subscribe(listener) { mountedListeners.add(listener); return () => mountedListeners.delete(listener) },
      },
      close: () => {},
      closeIn: () => {},
      openResourceIn: () => {},
    },
  }
  const fetchStub = async (_url, init) => {
    posts.push(JSON.parse(init.body))
    return { ok: true, status: 200, json: async () => response }
  }
  const source = [
    read('95-file-ops-strings.js'), read('96-file-ops-model.js'), read('96-file-selection-model.js'),
    read('97-file-ops-run.js'), read('97-file-ops-transfer-run.js'), read('97-file-ops-selection.js'),
    read('98-file-ops-tree-events.js'), read('98-file-ops-preview-drop.js'), read('98-files-path-copy.js'),
  ].join('\n')
  const api = new Function(
    'ctx', 'navActiveLocale', 'FILE_PREFIX', 'navAddressPathOf', 'sessionKey', 'getSnapshot',
    'rememberPreview', 'openInPreviewPane', 'largePendingOpen', 'LARGE_PREVIEW_KIND', 'fileAddressOf',
    'navShowToast', 'subscribe', 'openFileOps', 'fetch', 't', 'navWriteClipboard', 'document', 'window',
    'navRequestResolve', 'navSymlinkNotice', 'previewModeOf',
    'workspaceFileLocation',
    `${source}
return { installFileOpsTreeEvents, fileOpsClipboardFor, fileOpsClipboardSet, installFilePathCopyFeature }`,
  )(
    ctx, () => 'zh', 'dsh-resource://file/', () => undefined, id => id ?? 'current',
    () => ({ previews, pins: {}, fileOps: null, features }), () => {}, () => previewPaneResult, new Set(),
    'files-workbench-large-preview', (sid, root, p) => 'dsh-resource://file/session/' + encodeURIComponent(sid).replace(/%3A/gi, ':') + '/' + String(p).split('/').map(seg => encodeURIComponent(seg).replace(/%3A/gi, ':')).join('/'), (...args) => navToasts.push(args), () => () => {}, () => {}, fetchStub,
    key => ({ 'preview.copiedPath': '已复制路径', 'preview.copyPathFailed': '复制路径失败' }[key] ?? key),
    async path => { clipboard.paths.push(path); return clipboard.ok },
    document, window,
    async path => { resolveCalls.push(path); return typeof resolveResponse === 'function' ? resolveResponse(path) : (resolveResponse ?? { ok: true, path, symlink: false, kind: 'file' }) },
    target => '无法跟随软链接：' + String(target ?? ''),
    () => previewMode,
    (path, hostId) => typeof hostId === 'string' && hostId !== '' ? { path, hostId } : { path },
  )
  const disposeTree = api.installFileOpsTreeEvents()
  const disposePathCopy = api.installFilePathCopyFeature()
  const dispose = () => { disposeTree(); disposePathCopy() }
  return {
    api, ctx, document, window, aside, panel, preview, body, empty, dirRow, dirButton, fileRow, fileButton, search,
    filesPage, pathLabel, pathInner, previewPath, previewPathInner, unrelatedPath,
    notices, navToasts, opened, posts, mountedListeners, clipboard, dispose,
    openedResources, focused, resolveCalls,
    setPreviewMode: value => { previewMode = value },
    setResolveResponse: value => { resolveResponse = value },
    setOpenTabs: value => { openTabs = value },
    setPreviews: value => { previews = value },
    setPreviewPaneResult: value => { previewPaneResult = value },
    setCopyPath: value => { features = { ...features, copyPath: value } },
    setResponse: value => { response = value },
    switchMounted: id => { mounted = id; for (const listener of mountedListeners) listener() },
    notice: () => notices.at(-1),
  }
}

function event(target, extra = {}) {
  return {
    target, defaultPrevented: false, clientX: 31, clientY: 47,
    preventDefault() { this.defaultPrevented = true },
    stopPropagation() { this.stopped = true },
    stopImmediatePropagation() { this.stopped = true },
    ...extra,
  }
}

test('blank empty-note contextmenu opens the shared directory target; rows and inputs are untouched', () => {
  const h = harness()
  try {
    const blank = event(h.empty)
    h.document.fire('contextmenu', blank)
    assert.equal(blank.defaultPrevented, true)
    assert.equal(h.opened.length, 1)
    assert.deepEqual(h.opened[0], [
      { kind: 'directory', value: { sessionId: 's1', path: '/ws' } }, { x: 31, y: 47 },
    ])

    for (const node of [h.dirButton, h.fileButton, h.search]) {
      const other = event(node)
      h.document.fire('contextmenu', other)
      assert.equal(other.defaultPrevented, false)
    }
    assert.equal(h.opened.length, 1)
    const outside = event(new FakeElement('div'))
    h.document.fire('contextmenu', outside)
    assert.equal(outside.defaultPrevented, false)
    const prevented = event(h.empty, { defaultPrevented: true })
    h.document.fire('contextmenu', prevented)
    assert.equal(h.opened.length, 1)
  } finally {
    h.dispose()
  }
})

test('Cmd/Ctrl+C then V copies a file into a directory, stays in tree focus and skips editable targets', async () => {
  const h = harness()
  try {
    h.document.fire('pointerdown', event(h.fileButton))
    h.document.activeElement = h.fileButton
    const copy = event(h.fileButton, { metaKey: true, key: 'c' })
    h.document.fire('keydown', copy)
    assert.equal(copy.defaultPrevented, true)
    assert.equal(h.notice().text, '已复制「a.txt」')
    assert.notEqual(h.api.fileOpsClipboardFor('s1'), null)

    h.document.fire('pointerdown', event(h.dirButton))
    h.document.activeElement = h.dirButton
    const paste = event(h.dirButton, { metaKey: true, key: 'v' })
    h.document.fire('keydown', paste)
    assert.equal(paste.defaultPrevented, true)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.posts.length, 1)
    assert.deepEqual(h.posts[0], {
      action: 'transfer', sessionId: 's1', path: '/ws/sub', sources: ['/ws/a.txt'], mode: 'copy',
    })
    assert.equal(h.notice().text, '已粘贴 1 项')

    // A focused search input keeps its own Cmd/Ctrl shortcuts.
    h.document.activeElement = h.search
    const editable = event(h.search, { metaKey: true, key: 'c' })
    h.document.fire('keydown', editable)
    assert.equal(editable.defaultPrevented, false)

    // Paste with a file row focused goes to that file's parent directory.
    h.document.fire('pointerdown', event(h.fileButton))
    h.document.activeElement = h.fileButton
    const pasteParent = event(h.fileButton, { metaKey: true, key: 'v' })
    h.document.fire('keydown', pasteParent)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.posts.at(-1).path, '/ws')

    // Cmd/Ctrl+C on root blank explains that the root is not a clipboard entry.
    h.document.fire('pointerdown', event(h.empty))
    h.document.activeElement = h.fileButton
    const rootCopy = event(h.empty, { metaKey: true, key: 'c' })
    h.document.fire('keydown', rootCopy)
    assert.equal(rootCopy.defaultPrevented, true)
    assert.equal(h.notice().text, '项目根目录不能剪切或复制')
  } finally {
    h.dispose()
  }
})

test('Desktop drop shows the target guide, copies every dropped File path and maps a file row to its parent directory', async () => {
  const originalBridge = globalThis.__DSH_HOST_PATHS__
  const h = harness()
  const one = { name: 'note.txt' }
  const folder = { name: 'folder' }
  try {
    globalThis.__DSH_HOST_PATHS__ = { pathFor: file => file === one ? '/outside/note.txt' : '/outside/folder' }
    h.setResponse({
      ok: true, operation: 'transfer', mode: 'copy', completed: 2, failed: 0, skipped: 0, items: [
        { ok: true, action: 'copy', source: '/outside/note.txt', path: '/ws/sub/note.txt', kind: 'file' },
        { ok: true, action: 'copy', source: '/outside/folder', path: '/ws/sub/folder', kind: 'directory' },
      ],
    })
    const transfer = (types = ['Files']) => ({
      types, dropEffect: '', files: [one, folder], items: [
        { kind: 'file', getAsFile: () => one }, { kind: 'file', getAsFile: () => folder },
      ],
    })
    const over = event(h.dirButton, { dataTransfer: transfer() })
    h.document.fire('dragover', over)
    assert.equal(over.defaultPrevented, true)
    assert.equal(over.dataTransfer.dropEffect, 'copy')
    const guide = h.document.body.children.find(child => child.getAttribute('data-files-workbench-drop-guide') !== null)
    assert.ok(guide)
    assert.match(guide.firstElementChild.textContent, /sub/)

    const drop = event(h.dirButton, { dataTransfer: transfer() })
    h.document.fire('drop', drop)
    assert.equal(drop.defaultPrevented, true)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.posts.at(-1).action, 'transfer')
    assert.equal(h.posts.at(-1).mode, 'copy')
    assert.equal(h.posts.at(-1).path, '/ws/sub')
    assert.deepEqual(h.posts.at(-1).sources, ['/outside/note.txt', '/outside/folder'])
    assert.equal(h.notice().text, '已导入 2 项')
    assert.equal(h.document.body.children.some(child => child.getAttribute('data-files-workbench-drop-guide') !== null), false)

    /* A file row now resolves to its parent directory. This is the path
     * that keeps a full directory listing usable without blank space. */
    const fileOver = event(h.fileButton, { dataTransfer: transfer() })
    h.document.fire('dragover', fileOver)
    assert.equal(fileOver.defaultPrevented, true)
    assert.equal(fileOver.dataTransfer.dropEffect, 'copy')
    const fileGuide = h.document.body.children.find(child => child.getAttribute('data-files-workbench-drop-guide') !== null)
    assert.match(fileGuide.firstElementChild.textContent, /复制到「ws」/)
    const fileDrop = event(h.fileButton, { dataTransfer: transfer() })
    h.document.fire('drop', fileDrop)
    assert.equal(fileDrop.defaultPrevented, true)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.posts.at(-1).action, 'transfer')
    assert.equal(h.posts.at(-1).path, '/ws')
    assert.deepEqual(h.posts.at(-1).sources, ['/outside/note.txt', '/outside/folder'])

    delete globalThis.__DSH_HOST_PATHS__
    const beforeNoBridge = h.posts.length
    const noBridge = event(h.empty, { dataTransfer: transfer() })
    h.document.fire('drop', noBridge)
    assert.equal(h.notice().text, '外部拖拽导入仅支持 DSH 桌面版')
    assert.equal(h.posts.length, beforeNoBridge)
  } finally {
    h.dispose()
    if (originalBridge === undefined) delete globalThis.__DSH_HOST_PATHS__
    else globalThis.__DSH_HOST_PATHS__ = originalBridge
  }
})

test('session change clears the clipboard and disposing the feature removes every listener', () => {
  const h = harness()
  h.api.fileOpsClipboardSet('cut', { sessionId: 's1', path: '/ws/a.txt', isDirectory: false })
  assert.notEqual(h.api.fileOpsClipboardFor('s1'), null)
  h.switchMounted('s2')
  assert.equal(h.api.fileOpsClipboardFor('s1'), null)
  assert.equal(h.mountedListeners.size, 1)
  const before = (h.document.listeners.get('keydown') ?? []).length
  h.dispose()
  assert.equal(h.window.count('blur'), 0)
  assert.equal((h.document.listeners.get('keydown') ?? []).length, 0)
  assert.equal((h.document.listeners.get('contextmenu') ?? []).length, 0)
  assert.ok(before > 0)
})

test('pinned tree+preview region excludes the host chat drop mask without blocking chat drag outside', () => {
  const originalBridge = globalThis.__DSH_HOST_PATHS__
  const h = harness()
  const host = []
  try {
    globalThis.__DSH_HOST_PATHS__ = { pathFor: () => '/outside/note.txt' }
    h.document.addEventListener('dragenter', event => host.push(['enter', event.defaultPrevented]), false)
    h.document.addEventListener('dragover', event => host.push(['over', event.defaultPrevented]), false)
    h.document.addEventListener('drop', event => host.push(['drop', event.defaultPrevented]), false)
    const transfer = { types: ['Files'], items: [], files: [], dropEffect: '' }

    const overPreview = event(h.preview, { dataTransfer: transfer })
    h.document.fire('dragenter', overPreview)
    assert.equal(overPreview.defaultPrevented, true)
    assert.equal(overPreview.stopped, true)
    assert.equal(host.length, 0, 'host overlay/drop listeners must not see the pinned region')
    assert.equal(h.document.body.children.some(child => child.getAttribute('data-files-workbench-drop-guide') !== null), false)
    const style = h.document.head.children.find(child => child.getAttribute('data-files-workbench-drop-exclusion') !== null)
    assert.ok(style)
    assert.match(style.textContent, /\[data-sidebar-right-panel\]:has\(\[data-files-navigator\]\):has\(\[data-files-workbench-pinned\]\)/)
    assert.match(style.textContent, /z-index: 1001 !important/)
    assert.ok(style.textContent.includes('translateX(-252.0px)'))
    assert.ok(style.textContent.includes('max-width: 488px'))

    const overTree = event(h.dirButton, { dataTransfer: transfer })
    h.document.fire('dragover', overTree)
    assert.equal(overTree.defaultPrevented, true)
    assert.equal(host.length, 0)
    const guide = h.document.body.children.find(child => child.getAttribute('data-files-workbench-drop-guide') !== null)
    assert.ok(guide)
    assert.match(guide.firstElementChild.textContent, /sub/)

    const outside = new FakeElement('div')
    const inChat = event(outside, { dataTransfer: transfer })
    h.document.fire('dragenter', inChat)
    assert.equal(inChat.defaultPrevented, false)
    assert.equal(host.length, 1, 'chat-area drag still reaches the host attachment view')
    const chatDrop = event(outside, { dataTransfer: transfer })
    h.document.fire('drop', chatDrop)
    assert.equal(host.some(row => row[0] === 'drop'), true)
    assert.equal(h.document.head.children.some(child => child.getAttribute('data-files-workbench-drop-exclusion') !== null), false)

    host.length = 0
    const dropOnPreview = event(h.preview, { dataTransfer: transfer })
    h.document.fire('drop', dropOnPreview)
    assert.equal(dropOnPreview.defaultPrevented, true)
    assert.equal(dropOnPreview.stopped, true)
    assert.equal(host.length, 0, 'a drop on pinned preview must not also add the file to chat')
    assert.equal(h.notice().text, '请拖到文件夹上')
    assert.equal(h.document.head.children.some(child => child.getAttribute('data-files-workbench-drop-exclusion') !== null), false)
  } finally {
    h.dispose()
    if (originalBridge === undefined) delete globalThis.__DSH_HOST_PATHS__
    else globalThis.__DSH_HOST_PATHS__ = originalBridge
  }
})

test('double-clicking a Files-page or preview path copies its full title and honors the copyPath switch', async () => {
  const h = harness()
  try {
    const page = event(h.pathInner, { button: 0 })
    h.document.fire('dblclick', page)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(page.defaultPrevented, true)
    assert.deepEqual(h.clipboard.paths, ['/ws'])
    assert.equal(h.notice().text, '已复制路径')
    assert.equal(h.notice().success, true)
    assert.equal(h.window.__stats.selectionClears, 1)

    const preview = event(h.previewPathInner, { button: 0 })
    h.document.fire('dblclick', preview)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(preview.defaultPrevented, true)
    assert.deepEqual(h.clipboard.paths, ['/ws', '/ws/a.txt'])

    for (const other of [h.unrelatedPath, h.fileButton]) {
      const untouched = event(other, { button: 0 })
      h.document.fire('dblclick', untouched)
      assert.equal(untouched.defaultPrevented, false)
    }
    for (const extra of [{ button: 2 }, { button: 0, metaKey: true }, { button: 0, altKey: true }]) {
      const untouched = event(h.pathLabel, extra)
      h.document.fire('dblclick', untouched)
      assert.equal(untouched.defaultPrevented, false)
    }
    assert.deepEqual(h.clipboard.paths, ['/ws', '/ws/a.txt'])

    h.clipboard.ok = false
    const failed = event(h.pathLabel, { button: 0 })
    h.document.fire('dblclick', failed)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.notice().text, '复制路径失败')
    assert.equal(h.notice().success, false)

    h.clipboard.ok = true
    h.setCopyPath(false)
    const disabled = event(h.pathLabel, { button: 0 })
    h.document.fire('dblclick', disabled)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(disabled.defaultPrevented, false)
    assert.deepEqual(h.clipboard.paths, ['/ws', '/ws/a.txt', '/ws'])
    assert.equal((h.document.listeners.get('dblclick') ?? []).length, 1)
  } finally {
    h.dispose()
  }
  assert.equal((h.document.listeners.get('dblclick') ?? []).length, 0)
})


function transferOf(files) {
  return {
    types: ['Files'], dropEffect: '',
    files: [...files],
    items: files.map(file => ({
      kind: 'file', getAsFile: () => file,
      webkitGetAsEntry: () => ({ isDirectory: file !== null && file !== undefined && file.directory === true }),
    })),
  }
}

function addGuideTarget(h, session = 's1') {
  const pane = new FakeElement('div', { 'data-dockkit-pane': 'pane-guide', 'data-dockkit-column': '2' }, { left: 560, top: 80, width: 360, height: 600 })
  const guide = new FakeElement('div', { 'data-sidebar-right-guide': '', 'data-sidebar-right-tab': 'guide-tab' }, { left: 600, top: 120, width: 300, height: 480 })
  pane.append(guide)
  h.panel.setAttribute('data-sidebar-right-session', session)
  h.panel.append(pane)
  return { pane, guide }
}

function addPreviewTarget(h, session = 's1') {
  const panel = new FakeElement('div', { 'data-sidebar-right-panel': 'fullscreen', 'data-sidebar-right-session': session }, { left: 520, top: 0, width: 504, height: 900 })
  const pane = new FakeElement('div', { 'data-dockkit-pane': 'pane-preview', 'data-dockkit-column': '2' }, { left: 560, top: 60, width: 360, height: 700 })
  const preview = new FakeElement('div', { 'data-textpreview-state': 'ready', 'data-sidebar-right-tab': 'tab-preview' }, { left: 560, top: 80, width: 360, height: 600 })
  const path = new FakeElement('span', { 'data-textpreview-path': '', title: '/ws/current.txt' }, { left: 600, top: 100, width: 300, height: 20 })
  preview.append(path)
  pane.append(preview)
  panel.append(pane)
  h.document.body.append(panel)
  return { panel, pane, preview, path }
}

test('DOC-30 dropping a Desktop file on the guide opens the encoded session address and replaces the guide', async () => {
  const originalBridge = globalThis.__DSH_HOST_PATHS__
  const h = harness()
  try {
    const { guide } = addGuideTarget(h)
    const file = { name: 'a b#c?.txt' }
    globalThis.__DSH_HOST_PATHS__ = { pathFor: f => f === file ? '/private/tmp/a b#c?.txt' : '' }
    const over = event(guide, { dataTransfer: transferOf([file]) })
    h.document.fire('dragover', over)
    assert.equal(over.defaultPrevented, true)
    assert.equal(over.stopped, true)
    assert.equal(over.dataTransfer.dropEffect, 'copy')
    const overlay = h.document.body.children.find(child => child.getAttribute('data-files-workbench-drop-guide') !== null)
    assert.ok(overlay)
    assert.match(overlay.firstElementChild.textContent, /释放以打开「a b#c\?\.txt」/)
    assert.equal(overlay.style.left, '600px')
    const drop = event(guide, { dataTransfer: transferOf([file]) })
    h.document.fire('drop', drop)
    assert.equal(drop.defaultPrevented, true)
    assert.equal(drop.stopped, true)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.openedResources.length, 1)
    assert.equal(h.openedResources[0].address, 'dsh-resource://file/session/s1//private/tmp/a%20b%23c%3F.txt')
    assert.deepEqual(h.openedResources[0].options, { replaceTab: 'guide-tab' })
    assert.deepEqual(h.resolveCalls, ['/private/tmp/a b#c?.txt'])
    assert.equal(h.notices.length, 0)
    assert.equal(h.document.body.children.some(child => child.getAttribute('data-files-workbench-drop-guide') !== null), false)
  } finally {
    h.dispose()
    if (originalBridge === undefined) delete globalThis.__DSH_HOST_PATHS__
    else globalThis.__DSH_HOST_PATHS__ = originalBridge
  }
})

test('dropping external files on a preview file copies them into that file directory', async () => {
  const originalBridge = globalThis.__DSH_HOST_PATHS__
  const h = harness()
  try {
    const { preview, path } = addPreviewTarget(h)
    const note = { name: 'note.txt' }
    const folder = { name: 'folder', directory: true }
    globalThis.__DSH_HOST_PATHS__ = {
      pathFor: file => file === note ? '/outside/note.txt' : file === folder ? '/outside/folder' : '',
    }
    h.setResponse({
      ok: true, operation: 'transfer', mode: 'copy', completed: 2, failed: 0, skipped: 0, items: [
        { ok: true, action: 'copy', source: '/outside/note.txt', path: '/ws/note.txt', kind: 'file' },
        { ok: true, action: 'copy', source: '/outside/folder', path: '/ws/folder', kind: 'directory' },
      ],
    })
    const over = event(preview, { dataTransfer: transferOf([note, folder]) })
    h.document.fire('dragover', over)
    assert.equal(over.defaultPrevented, true)
    assert.equal(over.stopped, true)
    assert.equal(over.dataTransfer.dropEffect, 'copy')
    const overlay = h.document.body.children.find(child => child.getAttribute('data-files-workbench-drop-guide') !== null)
    assert.ok(overlay)
    assert.match(overlay.firstElementChild.textContent, /释放以复制到「ws」/)
    const before = h.posts.length
    const drop = event(preview, { dataTransfer: transferOf([note, folder]) })
    h.document.fire('drop', drop)
    assert.equal(drop.defaultPrevented, true)
    assert.equal(drop.stopped, true)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.posts.length, before + 1)
    assert.equal(h.posts.at(-1).action, 'transfer')
    assert.equal(h.posts.at(-1).path, '/ws')
    assert.deepEqual(h.posts.at(-1).sources, ['/outside/note.txt', '/outside/folder'])
    assert.equal(h.openedResources.length, 0, 'preview drop must copy, not open an external preview')
    assert.equal(h.notice().text, '已导入 2 项')
    assert.equal(h.document.body.children.some(child => child.getAttribute('data-files-workbench-drop-guide') !== null), false)

    path.setAttribute('title', '/ws/sub/current.txt')
    const nested = event(preview, { dataTransfer: transferOf([note]) })
    h.document.fire('dragover', nested)
    const nestedGuide = h.document.body.children.find(child => child.getAttribute('data-files-workbench-drop-guide') !== null)
    assert.match(nestedGuide.firstElementChild.textContent, /复制到「sub」/)
    h.document.fire('drop', event(preview, { dataTransfer: transferOf([note]) }))
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.posts.at(-1).path, '/ws/sub')

    path.setAttribute('title', '/other/current.txt')
    const blocked = event(preview, { dataTransfer: transferOf([note]) })
    h.document.fire('dragover', blocked)
    assert.equal(blocked.dataTransfer.dropEffect, 'none')
    const blockedGuide = h.document.body.children.find(child => child.getAttribute('data-files-workbench-drop-guide') !== null)
    assert.equal(blockedGuide.firstElementChild.textContent, '路径超出工作区范围')
    const countBeforeBlocked = h.posts.length
    h.document.fire('drop', event(preview, { dataTransfer: transferOf([note]) }))
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.posts.length, countBeforeBlocked)
    assert.equal(h.notice().text, '路径超出工作区范围')
    assert.equal(h.notice().success, false)
  } finally {
    h.dispose()
    if (originalBridge === undefined) delete globalThis.__DSH_HOST_PATHS__
    else globalThis.__DSH_HOST_PATHS__ = originalBridge
  }
})

test('DOC-30 guide still rejects directories, several files, Web/no-bridge, bad paths and symlink errors without opening', async () => {
  const originalBridge = globalThis.__DSH_HOST_PATHS__
  const h = harness()
  try {
    const { guide: preview } = addGuideTarget(h)
    const file = { name: 'note.txt' }
    const folder = { name: 'folder', directory: true }
    globalThis.__DSH_HOST_PATHS__ = { pathFor: f => f === file ? '/outside/note.txt' : f === folder ? '/outside/folder' : '' }
    const folderOver = event(preview, { dataTransfer: transferOf([folder]) })
    h.document.fire('dragover', folderOver)
    assert.equal(folderOver.dataTransfer.dropEffect, 'none')
    const folderGuide = h.document.body.children.find(child => child.getAttribute('data-files-workbench-drop-guide') !== null)
    assert.equal(folderGuide.firstElementChild.textContent, '这里只能打开文件')
    h.document.fire('drop', event(preview, { dataTransfer: transferOf([folder]) }))
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.notice().text, '这里只能打开文件')
    assert.equal(h.notice().success, false)
    assert.equal(h.openedResources.length, 0)

    h.document.fire('drop', event(preview, { dataTransfer: transferOf([file, { name: 'two.txt' }]) }))
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.notice().text, '一次只能打开一个文件')
    assert.equal(h.openedResources.length, 0)

    delete globalThis.__DSH_HOST_PATHS__
    h.document.fire('drop', event(preview, { dataTransfer: transferOf([file]) }))
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.notice().text, '外部拖拽导入仅支持 DSH 桌面版')
    assert.equal(h.openedResources.length, 0)

    globalThis.__DSH_HOST_PATHS__ = { pathFor: () => 'relative/note.txt' }
    h.document.fire('drop', event(preview, { dataTransfer: transferOf([file]) }))
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.notice().text, '无法读取拖入文件的路径')
    assert.equal(h.openedResources.length, 0)

    globalThis.__DSH_HOST_PATHS__ = { pathFor: () => '/outside/note.txt' }
    h.setResolveResponse({ ok: true, path: '/outside/note.txt', symlink: false, kind: 'directory' })
    h.document.fire('drop', event(preview, { dataTransfer: transferOf([file]) }))
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.navToasts.at(-1)[0], '这里只能打开文件')
    assert.equal(h.openedResources.length, 0)

    h.setResolveResponse({ ok: false, code: 'broken-symlink', target: '/missing/file' })
    h.document.fire('drop', event(preview, { dataTransfer: transferOf([file]) }))
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.navToasts.at(-1)[0], '无法跟随软链接：/missing/file')
    assert.equal(h.openedResources.length, 0)

    h.setResolveResponse({ ok: true, path: '/real/linked target.txt', symlink: true, kind: 'file', target: '/outside/link.txt' })
    h.document.fire('drop', event(preview, { dataTransfer: transferOf([file]) }))
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(h.openedResources.at(-1).address, 'dsh-resource://file/session/s1//real/linked%20target.txt')
  } finally {
    h.dispose()
    if (originalBridge === undefined) delete globalThis.__DSH_HOST_PATHS__
    else globalThis.__DSH_HOST_PATHS__ = originalBridge
  }
})

test('DOC-30 dragleave inside the target keeps its guide, leaving removes it, and unmounted/unmarked areas stay native', async () => {
  const originalBridge = globalThis.__DSH_HOST_PATHS__
  const h = harness()
  try {
    const { guide } = addGuideTarget(h)
    const file = { name: 'note.txt' }
    globalThis.__DSH_HOST_PATHS__ = { pathFor: () => '/outside/note.txt' }
    h.document.fire('dragover', event(guide, { dataTransfer: transferOf([file]) }))
    assert.ok(h.document.body.children.some(child => child.getAttribute('data-files-workbench-drop-guide') !== null))
    const inside = event(guide, { dataTransfer: transferOf([file]), relatedTarget: guide })
    h.document.fire('dragleave', inside)
    assert.equal(inside.stopped, true)
    assert.ok(h.document.body.children.some(child => child.getAttribute('data-files-workbench-drop-guide') !== null))
    const leave = event(guide, { dataTransfer: transferOf([file]), relatedTarget: h.document.body, clientX: 10, clientY: 10 })
    h.document.fire('dragleave', leave)
    assert.equal(h.document.body.children.some(child => child.getAttribute('data-files-workbench-drop-guide') !== null), false)
    const outside = event(new FakeElement('div'), { dataTransfer: transferOf([file]) })
    h.document.fire('dragover', outside)
    assert.equal(outside.defaultPrevented, false)
  } finally {
    h.dispose()
    if (originalBridge === undefined) delete globalThis.__DSH_HOST_PATHS__
    else globalThis.__DSH_HOST_PATHS__ = originalBridge
  }
})
