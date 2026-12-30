/**
 * Conversation menu actions: "paste into current conversation" is offered
 * only where the host's own "Add to chat" does not exist (preview selection,
 * preview header actions and the directory menu). It targets the Session the
 * main view currently shows — including a blank draft — at click time, and
 * inserts without navigating or submitting.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE = readFileSync(join(ROOT, 'src/client/73-chat-actions.js'), 'utf8')
const QUOTE = {
  text: 'File: /ws/a.txt\nRange: 1:1-1:3\n\n```txt\nabc\n```',
  summary: { label: 'a.txt 1:1-1:3', title: '/ws/a.txt', body: 'abc' },
}
const tick = () => new Promise(resolve => setTimeout(resolve, 0))

function harness() {
  const state = { features: { addToChat: true }, supportsReferences: true, contextBatchEntries: [] }
  const rows = new Map()
  const inputs = new Map()
  const calls = { opened: [], inserted: [], insertedReferences: [], focused: [], failures: [], notified: [] }
  let currentKey

  const inputOf = id => inputs.get(id)
  const ctx = {
    sessions: {
      list: { getSnapshot: () => ({ ids: [...rows.keys()], byId: Object.fromEntries(rows) }) },
      scope(id) {
        const input = inputOf(id)
        if (input === undefined) return undefined
        return {
          get(name) {
            return name === 'conversation' ? { input: { for: () => input } } : undefined
          },
        }
      },
      create: async () => 'created',
    },
    uiWorkspace: { openSession: id => { calls.opened.push(id) } },
    workspaces: { list: { getSnapshot: () => ({ items: [] }) } },
    uiSession: { adapter: { current: { getSnapshot: () => ({ key: currentKey }) } } },
    contextMenus: { notify: text => { calls.notified.push(text) } },
  }
  const api = new Function(
    'ctx', 'getSnapshot', 'navMenuText', 'navChatFailure', 'NAV_ICON_CHAT',
    'fileOpsContextBatchEntries',
    `${SOURCE}\nreturn { navChatActions, navEntryChatActions, navEntryInsertion, navEntryReference, navEntryQuote, navMainSessionId, navAddToCurrentChat, navAddQuoteToSession, navRecentSessionOf }`,
  )(
    ctx,
    () => state,
    key => key,
    () => { calls.failures.push(1) },
    'chat',
    value => state.contextBatchEntries,
  )

  function add(id, options = {}) {
    rows.set(id, {
      id,
      displayTitle: id,
      cwd: options.cwd ?? '/ws',
      blank: options.blank === true,
      retainedBy: {},
    })
    const input = {
      insertQuote(text, summary) {
        calls.inserted.push({ id, text, summary })
        return true
      },
      focus() { calls.focused.push(id) },
    }
    if (state.supportsReferences !== false) {
      input.canInsertReferences = () => true
      input.addReferences = references => {
        calls.insertedReferences.push({ id, references })
        return true
      }
    }
    inputs.set(id, input)
  }

  /** Set the one mainView reference and the adapter's current binding. */
  function setMain(id) {
    for (const [key, row] of rows) row.retainedBy = id !== undefined && key === id ? { mainView: 1 } : {}
    currentKey = id
  }

  return { api, state, rows, calls, add, setMain, setAdapterCurrent(id) { currentKey = id } }
}

test('current chat is present only for preview and directory menus', () => {
  const h = harness()
  h.add('owner')
  h.add('newest')
  h.add('main')
  h.setMain('main')
  const value = { sessionId: 'owner', path: '/ws/a.txt' }

  assert.deepEqual(h.api.navEntryChatActions(value, true).map(action => action.id), [
    'current-chat', 'new-chat', 'recent-chat',
  ])
  // The host's "Add to chat" owns the file menu; no duplicate current row.
  assert.deepEqual(h.api.navEntryChatActions(value, false).map(action => action.id), [
    'new-chat', 'recent-chat',
  ])
  const preview = h.api.navChatActions(value, QUOTE, { current: true })
  assert.deepEqual(preview.map(action => action.id), ['current-chat', 'new-chat', 'recent-chat'])
  assert.equal(preview[0].label, 'currentChat')
  assert.deepEqual(preview[0].icon, { key: 'chat' })
  // The shared helper is opt-in: the file menu call leaves it off.
  assert.deepEqual(h.api.navChatActions(value, QUOTE).map(action => action.id), ['new-chat', 'recent-chat'])
})

test('no mainView session hides only the current row and fails at click', async () => {
  const h = harness()
  h.add('owner')
  h.setMain(undefined)
  const value = { sessionId: 'owner', path: '/ws/a.txt' }

  assert.deepEqual(h.api.navEntryChatActions(value, true).map(action => action.id), ['new-chat', 'recent-chat'])
  assert.deepEqual(h.api.navChatActions(value, QUOTE, { current: true }).map(action => action.id), [
    'new-chat', 'recent-chat',
  ])
  await h.api.navAddToCurrentChat(QUOTE)
  assert.equal(h.calls.failures.length, 1)
  assert.equal(h.calls.inserted.length, 0)
  assert.equal(h.calls.opened.length, 0)
})

test('current chat inserts into the main view without switching or sending', async () => {
  const h = harness()
  h.add('owner')
  h.add('main')
  h.setMain('main')
  const actions = h.api.navChatActions({ sessionId: 'owner', path: '/ws/a.txt' }, QUOTE, { current: true })

  actions[0].run()
  await tick()
  assert.deepEqual(h.calls.inserted, [{ id: 'main', ...QUOTE }])
  assert.deepEqual(h.calls.focused, ['main'])
  assert.deepEqual(h.calls.opened, [], 'current chat must not navigate')
  assert.equal(h.calls.failures.length, 0)
})

test('a blank current draft accepts the quote while recent still skips blanks', async () => {
  const h = harness()
  h.add('newest')
  h.add('owner')
  h.add('blank', { blank: true })
  h.setMain('blank')
  const value = { sessionId: 'owner', path: '/ws/a.txt' }
  const current = h.api.navChatActions(value, QUOTE, { current: true })[0]

  current.run()
  await tick()
  assert.deepEqual(h.calls.inserted, [{ id: 'blank', ...QUOTE }])
  assert.equal(h.api.navRecentSessionOf('owner').id, 'newest')
})

test('the click reads the main view again after the menu was opened', async () => {
  const h = harness()
  h.add('first')
  h.add('second')
  h.setMain('first')
  const actions = h.api.navChatActions({ sessionId: 'first', path: '/ws/a.txt' }, QUOTE, { current: true })

  h.setMain('second')
  actions[0].run()
  await tick()
  assert.deepEqual(h.calls.inserted.map(item => item.id), ['second'])
  assert.deepEqual(h.calls.opened, [])
})

test('a transient second mainView reference follows the host current binding', () => {
  const h = harness()
  h.add('first')
  h.add('second')
  h.setMain('second')
  h.rows.get('first').retainedBy = { mainView: 1 }

  assert.equal(h.api.navMainSessionId(), 'second')
  h.setAdapterCurrent(undefined)
  assert.equal(h.api.navMainSessionId(), undefined, 'ambiguous mainView references are not guessed')
})

test('the addToChat switch still gates the directory rows', () => {
  const h = harness()
  h.add('owner')
  h.setMain('owner')
  h.state.features.addToChat = false
  assert.deepEqual(h.api.navEntryChatActions({ sessionId: 'owner', path: '/ws' }, true), [])
})

test('the shared open-then-insert path still navigates for new and recent chat', async () => {
  const h = harness()
  h.add('target')
  h.setMain('other')
  await h.api.navAddQuoteToSession('target', QUOTE)

  assert.deepEqual(h.calls.opened, ['target'])
  assert.deepEqual(h.calls.inserted, [{ id: 'target', ...QUOTE }])
  assert.deepEqual(h.calls.focused, ['target'])
})

test('workspace directories insert a native folder reference instead of a quote', async () => {
  const h = harness()
  h.add('owner')
  h.setMain('owner')
  const value = { sessionId: 'owner', path: '/ws/docs' }
  const actions = h.api.navEntryChatActions(value, true)
  assert.deepEqual(actions.map(action => action.id), ['current-chat', 'new-chat', 'recent-chat'])

  actions[0].run()
  await tick()
  assert.equal(h.calls.inserted.length, 0, 'the folder must not fall back to insertQuote when native references exist')
  assert.equal(h.calls.insertedReferences.length, 1)
  assert.equal(h.calls.insertedReferences[0].id, 'owner')
  assert.deepEqual(h.calls.insertedReferences[0].references, [{
    source: 'reference',
    ref: '@/ws/docs/',
    label: 'docs/',
    appearance: 'folder',
    clipboardText: '@/ws/docs/',
  }])
  assert.deepEqual(h.calls.focused, ['owner'])
  assert.deepEqual(h.calls.opened, [])
})

test('workspace entries format file and folder references, preserving quotes for spaces', async () => {
  const h = harness()
  h.add('owner')
  h.setMain('owner')
  const folder = h.api.navEntryReference('/ws/my docs', true)
  assert.deepEqual(folder, {
    source: 'reference',
    ref: '@"/ws/my docs/"',
    label: 'my docs/',
    appearance: 'folder',
    clipboardText: '@"/ws/my docs/"',
  })
  const file = h.api.navEntryReference('/ws/a b.txt', false)
  assert.deepEqual(file, {
    source: 'reference',
    ref: '@"/ws/a b.txt"',
    label: 'a b.txt',
    appearance: 'file',
    clipboardText: '@"/ws/a b.txt"',
  })
  assert.equal(h.api.navEntryReference('/ws/bad"name', false), undefined)
  const insertion = h.api.navEntryInsertion('/ws/docs', true)
  assert.equal(insertion.references[0].appearance, 'folder')
  assert.equal(insertion.quote.text, 'Directory: /ws/docs')
  assert.equal(insertion.quote.summary.label, 'docs/')

  const actions = h.api.navEntryChatActions({ sessionId: 'owner', path: '/ws/docs' }, true)
  actions[0].run()
  await tick()
  assert.equal(h.calls.insertedReferences[0].references[0].appearance, 'folder')
})

test('hosts without addReferences keep the quote fallback', async () => {
  const h = harness()
  h.state.supportsReferences = false
  h.add('owner')
  h.setMain('owner')
  const actions = h.api.navEntryChatActions({ sessionId: 'owner', path: '/ws/docs' }, true)
  actions[0].run()
  await tick()
  assert.equal(h.calls.insertedReferences.length, 0)
  assert.equal(h.calls.inserted[0].text, 'Directory: /ws/docs')
  assert.equal(h.calls.inserted[0].summary.label, 'docs/')
})

test('workspace entry conversation rows hide while a multi-selection owns the menu', () => {
  const h = harness()
  h.add('owner')
  h.setMain('owner')
  h.state.contextBatchEntries = [{ path: '/ws/a.txt' }, { path: '/ws/b.txt' }]
  assert.deepEqual(h.api.navEntryChatActions({ sessionId: 'owner', path: '/ws/a.txt' }, false), [])
  assert.deepEqual(h.api.navEntryChatActions({ sessionId: 'owner', path: '/ws/docs' }, true), [])
  h.state.contextBatchEntries = []
  assert.equal(h.api.navEntryChatActions({ sessionId: 'owner', path: '/ws/docs' }, true).length, 3)
})
