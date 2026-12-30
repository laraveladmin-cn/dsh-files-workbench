/**
 * DOC-38 file-tree selection integration: single/multi/toggle/range/select-all,
 * blank/Esc clearing, right-click snapshot, batch menu rows, Cmd/Ctrl+C,
 * session switching and disposer cleanup, using a tiny fake DOM.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = name => readFileSync(join(ROOT, 'src/client', name), 'utf8')

class FakeElement {
  constructor(tag, attrs = {}) {
    this.tagName = tag.toUpperCase()
    this.nodeType = 1
    this.attrs = { ...attrs }
    this.children = []
    this.parentNode = null
    this.style = {}
    this.textContent = ''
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
}

function fakeDocument() {
  const listeners = new Map()
  const doc = {
    listeners, body: new FakeElement('body'), head: new FakeElement('head'), activeElement: null,
    createElement: tag => new FakeElement(tag),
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
  return {
    innerWidth: 1024, innerHeight: 768,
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
  }
}

function makeRow(kind, path) {
  const row = new FakeElement('li', { 'data-files-entry': kind, 'data-files-path': path })
  const div = new FakeElement('div')
  const button = new FakeElement('button')
  div.append(button)
  row.append(div)
  return { row, button }
}

function harness() {
  const document = fakeDocument()
  const window = fakeWindow()
  const aside = new FakeElement('aside', { 'data-files-navigator': 'p1', 'data-files-root': '/ws' })
  const body = new FakeElement('div', { 'data-files-body': '' })
  const empty = new FakeElement('li', { 'data-files-row': 'empty' })
  const a = makeRow('file', 'a.txt')
  const b = makeRow('file', 'b.md')
  const c = makeRow('directory', 'docs')
  const d = makeRow('file', 'z.txt')
  body.append(empty, a.row, b.row, c.row, d.row)
  aside.append(body)
  const preview = new FakeElement('div', { 'data-preview-area': '' })
  document.body.append(document.head, aside, preview)
  document.activeElement = a.button

  let mounted = 's1'
  const mountedListeners = new Set()
  const notices = []
  const openedOps = []
  const providers = new Map()
  const posts = []
  const state = { features: { fileManagement: true }, fileOps: null, previews: {}, pins: {} }
  const ctx = {
    sessions: {
      list: {
        getSnapshot: () => ({ byId: { s1: { cwd: '/ws' }, s2: { cwd: '/other' } } }),
      },
    },
    sidebarRight: {
      openTabs: { getSnapshot: () => [] },
      tabsIn: () => [],
      openResource: () => {},
      focus: () => {},
      close: () => {},
      closeIn: () => {},
      openResourceIn: () => {},
      mounted: {
        getSnapshot: () => mounted,
        subscribe(listener) { mountedListeners.add(listener); return () => mountedListeners.delete(listener) },
      },
    },
    contextMenus: {
      notify: (text, success) => notices.push({ text, success }),
      open: () => {},
      active: { getSnapshot: () => null },
      register(input) {
        providers.set(input.id, input)
        return () => providers.delete(input.id)
      },
    },
    slots: {
      inject: () => () => {},
      register: () => () => {},
    },
  }
  const fetchStub = async (_url, init) => {
    posts.push(JSON.parse(init.body))
    return { ok: true, status: 200, json: async () => ({ ok: false, code: 'invalid-action' }) }
  }
  const source = [
    read('95-file-ops-strings.js'), read('96-file-ops-model.js'), read('96-file-selection-model.js'),
    read('97-file-ops-run.js'), read('97-file-ops-transfer-run.js'), read('97-file-ops-delete.js'),
    read('97-file-ops-selection.js'), read('98-file-ops-tree-events.js'), read('98-file-ops-menu.js'),
  ].join('\n')
  const api = new Function(
    'ctx', 'navActiveLocale', 'FILE_PREFIX', 'navAddressPathOf', 'sessionKey', 'getSnapshot',
    'rememberPreview', 'openInPreviewPane', 'largePendingOpen', 'LARGE_PREVIEW_KIND', 'fileAddressOf',
    'navShowToast', 'subscribe', 'openFileOps', 'fetch', 't', 'navWriteClipboard', 'document', 'window',
    'h', 'IconSearch', 'IconReplace', 'IconManage', 'IconTrash', 'IconFilePlus', 'IconFolderPlus', 'IconCut', 'IconCopy', 'IconPaste',
    'navRequestResolve', 'navSymlinkNotice', 'previewModeOf', 'workspaceFileLocation',
    `${source}
return {
  installFileOpsMenu, getSelection: () => fileOpsSelection,
  fileOpsClipboardFor, fileOpsSelectionNormalize,
}`,
  )(
    ctx, () => 'zh', 'dsh-resource://file/', () => undefined, id => id ?? 'current', () => state,
    () => {}, () => false, new Set(), 'files-workbench-large-preview', () => 'dsh-resource://file/x',
    (...args) => window.__navToast = args, () => () => {}, target => openedOps.push(target), fetchStub,
    key => ({ 'preview.copiedPath': '已复制路径', 'preview.copyPathFailed': '复制路径失败' }[key] ?? key),
    async () => true, document, window, () => null, () => null, () => null, () => null, () => null, () => null, () => null,
    () => null, () => null, () => null, () => null,
    async path => ({ ok: true, path, symlink: false, kind: 'file' }),
    target => '无法跟随软链接：' + String(target ?? ''), () => 'tabs',
    (path, hostId) => typeof hostId === 'string' && hostId !== '' ? { path, hostId } : { path },
  )
  const dispose = api.installFileOpsMenu()
  return {
    api, ctx, document, window, aside, body, empty, a, b, c, d, preview, notices, openedOps, providers, posts,
    state, dispose,
    switchMounted(id) { mounted = id; for (const listener of mountedListeners) listener() },
    selectionStyle() {
      return document.head.children.find(child => child.getAttribute('data-files-workbench-selection') !== null)?.textContent ?? ''
    },
    selectedPaths() { return api.getSelection().entries.map(entry => entry.path) },
  }
}

function event(target, extra = {}) {
  return {
    target, button: 0, defaultPrevented: false, clientX: 20, clientY: 20,
    preventDefault() { this.defaultPrevented = true },
    stopPropagation() { this.stopped = true },
    stopImmediatePropagation() { this.stopped = true },
    ...extra,
  }
}

function selectOne(h, button) {
  h.document.fire('pointerdown', event(button))
  h.document.fire('click', event(button))
}

function modifierSelect(h, button, extra = {}) {
  h.document.fire('pointerdown', event(button, { metaKey: true, ...extra }))
  const click = event(button, { metaKey: true, ...extra })
  h.document.fire('click', click)
  return click
}

test('single click selects one while the host click still runs; Cmd/Ctrl click toggles and is swallowed', () => {
  const h = harness()
  try {
    h.document.fire('pointerdown', event(h.a.button))
    const plain = event(h.a.button)
    h.document.fire('click', plain)
    assert.equal(plain.defaultPrevented, false, 'plain click must keep the host open action')
    assert.deepEqual(h.selectedPaths(), ['/ws/a.txt'])
    assert.match(h.selectionStyle(), /data-files-path="a\.txt"/)

    const add = modifierSelect(h, h.b.button)
    assert.equal(add.defaultPrevented, true)
    assert.equal(add.stopped, true)
    assert.deepEqual(h.selectedPaths(), ['/ws/a.txt', '/ws/b.md'])
    assert.match(h.selectionStyle(), /background: var\(--dsw-alias-interactive-bg-hover\)/)
    assert.match(h.selectionStyle(), /inset-block: 1px; inset-inline: 0/)

    const remove = modifierSelect(h, h.a.button)
    assert.equal(remove.defaultPrevented, true)
    assert.deepEqual(h.selectedPaths(), ['/ws/b.md'])
    plain.defaultPrevented = false
    selectOne(h, h.d.button)
    assert.deepEqual(h.selectedPaths(), ['/ws/z.txt'])
  } finally {
    h.dispose()
  }
})

test('Shift selects visible ranges in both directions; Cmd/Ctrl+A selects every visible row', () => {
  const h = harness()
  try {
    selectOne(h, h.a.button)
    const forward = modifierSelect(h, h.c.button, { metaKey: false, ctrlKey: false, shiftKey: true })
    assert.equal(forward.defaultPrevented, true)
    assert.deepEqual(h.selectedPaths(), ['/ws/a.txt', '/ws/b.md', '/ws/docs'])

    selectOne(h, h.d.button)
    modifierSelect(h, h.b.button, { metaKey: false, ctrlKey: false, shiftKey: true })
    assert.deepEqual(h.selectedPaths(), ['/ws/b.md', '/ws/docs', '/ws/z.txt'])

    h.document.activeElement = h.a.button
    const all = event(h.a.button, { metaKey: true, key: 'a' })
    h.document.fire('keydown', all)
    assert.equal(all.defaultPrevented, true)
    assert.deepEqual(h.selectedPaths(), ['/ws/a.txt', '/ws/b.md', '/ws/docs', '/ws/z.txt'])
    assert.equal(h.notices.at(-1).text, '已选择 4 项')
  } finally {
    h.dispose()
  }
})

test('multi-selection Cmd/Ctrl+C copies every selected entry and a cut dims the visible rows', () => {
  const h = harness()
  try {
    selectOne(h, h.a.button)
    modifierSelect(h, h.b.button)
    h.document.activeElement = h.b.button
    const copy = event(h.b.button, { metaKey: true, key: 'c' })
    h.document.fire('keydown', copy)
    assert.equal(copy.defaultPrevented, true)
    assert.deepEqual(h.api.fileOpsClipboardFor('s1').entries.map(entry => entry.path), ['/ws/a.txt', '/ws/b.md'])
    assert.equal(h.notices.at(-1).text, '已复制 2 项')
    assert.doesNotMatch(h.selectionStyle(), /opacity: 0\.55/)

    const cut = event(h.b.button, { metaKey: true, key: 'x' })
    h.document.fire('keydown', cut)
    assert.equal(h.notices.at(-1).text, '已剪切 2 项')
    assert.match(h.selectionStyle(), /> div > button \{ opacity: 0\.55; \}/)
  } finally {
    h.dispose()
  }
})

test('right-click keeps a selected set and exposes batch cut/copy/delete; an unselected row collapses to one', () => {
  const h = harness()
  try {
    selectOne(h, h.a.button)
    modifierSelect(h, h.b.button)
    const menu = event(h.b.button, { button: 2 })
    h.document.fire('contextmenu', menu)
    assert.equal(menu.defaultPrevented, false)
    const fileMenu = h.providers.get('dsh-files-workbench/file-manage')
    assert.ok(fileMenu)
    const batch = fileMenu.resolve({ sessionId: 's1', path: 'b.md' })
    assert.deepEqual(batch.map(action => action.id), ['cut', 'copy', 'delete'])
    assert.equal(batch[0].label, '剪切 2 项')
    assert.equal(batch[1].label, '复制 2 项')
    assert.equal(batch[2].label, '删除 2 项')
    batch[2].run()
    assert.equal(h.openedOps.at(-1).mode, 'delete')
    assert.deepEqual(h.openedOps.at(-1).targets.map(entry => entry.path), ['/ws/a.txt', '/ws/b.md'])
    batch[0].run()
    assert.deepEqual(h.api.fileOpsClipboardFor('s1').entries.map(entry => entry.path), ['/ws/a.txt', '/ws/b.md'])

    h.document.fire('contextmenu', event(h.d.button, { button: 2 }))
    const single = fileMenu.resolve({ sessionId: 's1', path: 'z.txt' })
    assert.deepEqual(single.map(action => action.id), ['cut', 'copy', 'rename', 'delete'])
    assert.equal(single[0].label, '剪切')
  } finally {
    h.dispose()
  }
})

test('a right-click outside the tree never turns the tree selection into batch menu actions', () => {
  const h = harness()
  try {
    selectOne(h, h.a.button)
    modifierSelect(h, h.b.button)
    h.document.fire('contextmenu', event(h.preview, { button: 2 }))
    const fileMenu = h.providers.get('dsh-files-workbench/file-manage')
    const previewMenu = fileMenu.resolve({ sessionId: 's1', path: 'b.md' })
    assert.deepEqual(previewMenu.map(action => action.id), ['cut', 'copy', 'rename', 'delete'])
  } finally {
    h.dispose()
  }
})

test('blank pointerdown and Escape clear selection; session change and dispose clean the clipboard and own style', () => {
  const h = harness()
  try {
    selectOne(h, h.a.button)
    modifierSelect(h, h.b.button)
    h.document.fire('pointerdown', event(h.empty))
    assert.deepEqual(h.selectedPaths(), [])

    selectOne(h, h.a.button)
    modifierSelect(h, h.b.button)
    h.document.activeElement = h.b.button
    const escape = event(h.b.button, { key: 'Escape' })
    h.document.fire('keydown', escape)
    assert.equal(escape.defaultPrevented, true)
    assert.deepEqual(h.selectedPaths(), [])

    selectOne(h, h.a.button)
    modifierSelect(h, h.b.button)
    h.document.fire('keydown', event(h.b.button, { metaKey: true, key: 'x' }))
    assert.notEqual(h.api.fileOpsClipboardFor('s1'), null)
    h.switchMounted('s2')
    assert.deepEqual(h.selectedPaths(), [])
    assert.equal(h.api.fileOpsClipboardFor('s1'), null)
    assert.equal(h.selectionStyle(), '')

    selectOne(h, h.a.button)
    modifierSelect(h, h.b.button)
    h.dispose()
    assert.equal(h.document.head.children.some(child => child.getAttribute('data-files-workbench-selection') !== null), false)
    assert.equal((h.document.listeners.get('click') ?? []).length, 0)
    assert.equal((h.document.listeners.get('contextmenu') ?? []).length, 0)
    assert.equal((h.document.listeners.get('keydown') ?? []).length, 0)
  } finally {
    // Dispose is idempotent for the cleanup path above.
  }
})
