/**
 * Cross-session close model tests: the pure category table, grouping by
 * (sessionId, tabId), live/saved planning, guide-first order and the tab-menu
 * "close all" eligibility.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '77-close-all-model.js'), 'utf8')
const factory = new Function(`${source}\nreturn {
  CLOSE_ALL_CATEGORIES,
  CLOSE_ALL_DEFAULT_KEYS,
  closeAllCategoryOfKind,
  closeAllDefaultCategories,
  closeAllNormalizeTabs,
  closeAllInventoryStats,
  closeAllPlan,
  closeAllCloseOrder,
  closeAllMenuCanClose,
  closeAllPaneTabIds,
}`)
const model = factory()

const tab = (sessionId, tabId, kind) => ({ sessionId, tabId, kind })

test('categories and defaults match the agreed scope', () => {
  assert.deepEqual(model.CLOSE_ALL_DEFAULT_KEYS, ['files', 'web', 'tree', 'guide', 'deliverables'])
  assert.equal(model.closeAllCategoryOfKind('text'), 'files')
  assert.equal(model.closeAllCategoryOfKind('files-workbench-large-preview'), 'files')
  assert.equal(model.closeAllCategoryOfKind('browser'), 'web')
  assert.equal(model.closeAllCategoryOfKind('files'), 'tree')
  assert.equal(model.closeAllCategoryOfKind('guide'), 'guide')
  assert.equal(model.closeAllCategoryOfKind('terminal'), 'terminal')
  assert.equal(model.closeAllCategoryOfKind('changes-review'), 'deliverables')
  assert.equal(model.closeAllCategoryOfKind('scheduleTask'), 'schedule')
  assert.equal(model.closeAllCategoryOfKind('subagentchat'), 'subagent')
  assert.equal(model.closeAllCategoryOfKind('compaction-summary'), 'compaction')
  assert.equal(model.closeAllCategoryOfKind('future-kind'), 'other')
  assert.deepEqual([...model.closeAllDefaultCategories()].sort(), ['deliverables', 'files', 'guide', 'tree', 'web'])
})

test('normalization drops malformed and duplicate rows and groups by session', () => {
  const records = model.closeAllNormalizeTabs([
    tab('a', 'tab1', 'text'), tab('a', 'tab1', 'text'), tab('b', 'tab1', 'browser'),
    null, { sessionId: 'a' }, { sessionId: 'c', tabId: 'tab2', kind: 'terminal' },
  ])
  assert.equal(records.length, 3)
  const stats = model.closeAllInventoryStats([tab('a', 'tab1', 'text'), tab('b', 'tab1', 'browser')])
  assert.equal(stats.sessions, 2)
  assert.equal(stats.tabs, 2)
  assert.equal(stats.categories.files, 1)
  assert.equal(stats.categories.web, 1)
})

test('the plan keeps the trigger session tree and groups by session plus tab id', () => {
  const tabs = [
    tab('a', 'tab1', 'files'), tab('a', 'tab2', 'text'), tab('a', 'tab3', 'guide'),
    tab('b', 'tab1', 'files'), tab('b', 'tab2', 'browser'),
  ]
  const plan = model.closeAllPlan({
    tabs,
    selected: model.closeAllDefaultCategories(),
    triggerSessionId: 'a',
    liveSessions: new Set(['a', 'b']),
  })
  assert.equal(plan.totals.allSessions, 2)
  assert.equal(plan.totals.allTabs, 5)
  assert.equal(plan.totals.selectedTabs, 4)
  assert.equal(plan.totals.keptTreeTabs, 1)
  assert.equal(plan.totals.plannedTabs, 4)
  const a = plan.sessions.find(session => session.sessionId === 'a')
  const b = plan.sessions.find(session => session.sessionId === 'b')
  assert.equal(a.selected.length, 2)
  assert.equal(a.keptTree.length, 1)
  assert.equal(b.selected.length, 2)
  assert.equal(b.keptTree.length, 0)
})

test('saved sessions are skipped when unopened-cleanup is off', () => {
  const plan = model.closeAllPlan({
    tabs: [tab('a', 'tab1', 'text'), tab('b', 'tab1', 'text')],
    selected: new Set(['files']),
    includeSaved: false,
    liveSessions: new Set(['a']),
  })
  assert.equal(plan.totals.plannedTabs, 1)
  assert.equal(plan.sessions.find(session => session.sessionId === 'b').skipReason, 'savedSkipped')
})

test('saved sessions need the listed/archived facts', () => {
  const tabs = [tab('a', 'tab1', 'text'), tab('b', 'tab1', 'text'), tab('c', 'tab1', 'text')]
  const plan = model.closeAllPlan({
    tabs,
    selected: new Set(['files']),
    includeSaved: true,
    listedSessions: new Set(['b']),
    archivedSessions: new Set(['b']),
    liveSessions: new Set(),
  })
  assert.equal(plan.sessions.find(session => session.sessionId === 'a').skipReason, 'unlisted')
  assert.equal(plan.sessions.find(session => session.sessionId === 'b').skipReason, 'archived')
  assert.equal(plan.totals.plannedTabs, 0)
})

test('a session with terminals is fully closed by default, or skipped when the option is off', () => {
  const tabs = [tab('a', 'tab1', 'text'), tab('a', 'tab2', 'terminal'), tab('a', 'tab3', 'plan')]
  const base = {
    tabs,
    selected: new Set(['files']),
    includeSaved: true,
    liveSessions: new Set(),
  }
  const full = model.closeAllPlan(base)
  assert.equal(full.sessions[0].fullClose, true)
  assert.equal(full.sessions[0].planned.length, 3)
  assert.equal(full.totals.plannedTabs, 3)

  const skipped = model.closeAllPlan({ ...base, terminalFullClose: false })
  assert.equal(skipped.sessions[0].skipReason, 'terminal')
  assert.equal(skipped.totals.plannedTabs, 0)

  const checked = model.closeAllPlan({ ...base, selected: new Set(['files', 'terminal']) })
  assert.equal(checked.sessions[0].fullClose, false)
  assert.equal(checked.sessions[0].planned.length, 2)
  assert.equal(checked.totals.plannedTabs, 2)
})

test('a guide-only session with a terminal is skipped instead of reopening the terminal', () => {
  const plan = model.closeAllPlan({
    tabs: [tab('a', 'tab1', 'guide'), tab('a', 'tab2', 'terminal')],
    selected: new Set(['guide']),
    includeSaved: true,
    liveSessions: new Set(),
  })
  assert.equal(plan.sessions.length, 1)
  assert.equal(plan.sessions[0].skipReason, 'terminalGuideOnly')
  assert.equal(plan.sessions[0].fullClose, false)
  assert.equal(plan.totals.plannedTabs, 0)
})

test('close order puts guides first and terminals last, stable by tab id', () => {
  const ordered = model.closeAllCloseOrder([
    tab('a', 'tab9', 'terminal'), tab('a', 'tab4', 'text'), tab('a', 'tab2', 'guide'),
    tab('a', 'tab5', 'plan'), tab('a', 'tab1', 'guide'),
  ])
  assert.deepEqual(ordered.map(item => item.tabId), ['tab1', 'tab2', 'tab4', 'tab5', 'tab9'])
})

test('the tab-menu item is disabled only when there is nothing closeable', () => {
  assert.equal(model.closeAllMenuCanClose([], true), false)
  assert.equal(model.closeAllMenuCanClose([tab('a', 'tab1', 'guide')], false), false)
  assert.equal(model.closeAllMenuCanClose([tab('a', 'tab1', 'guide')], true), true)
  assert.equal(model.closeAllMenuCanClose([tab('a', 'tab1', 'text')], true), true)
  assert.equal(model.closeAllMenuCanClose([tab('a', 'tab1', 'text'), tab('a', 'tab2', 'guide')], false), true)
})


test('the tab-menu close-all ids are confined to one pane', () => {
  assert.deepEqual(model.closeAllPaneTabIds({ close: true, all: ['tab2', 'tab3'] }, 'tab1'), ['tab1', 'tab2', 'tab3'])
  assert.deepEqual(model.closeAllPaneTabIds({ close: false, all: ['tab2'] }, 'tab1'), ['tab2'])
  assert.deepEqual(model.closeAllPaneTabIds({ close: true, all: [] }, 'tab1'), ['tab1'])
  assert.deepEqual(model.closeAllPaneTabIds(null, 'tab1'), [])
})


test('a lone guide is reported as host-protected instead of planned', () => {
  const plan = model.closeAllPlan({
    tabs: [tab('s1', 'tab1', 'guide')],
    selected: model.closeAllDefaultCategories(),
    triggerSessionId: 's1',
    keepTriggerTree: true,
    includeSaved: true,
    terminalFullClose: true,
    liveSessions: new Set(['s1']),
    listedSessions: new Set(['s1']),
    archivedSessions: new Set(),
    titles: { s1: 'one guide' },
  })
  assert.equal(plan.totals.plannedTabs, 0)
  assert.equal(plan.sessions.length, 1)
  assert.equal(plan.sessions[0].skipReason, 'protected')
  assert.equal(plan.sessions[0].planned.length, 0)
})


test('the force-guide option plans the lone guide instead of protecting it', () => {
  const plan = model.closeAllPlan({
    tabs: [tab('s1', 'tab1', 'guide')],
    selected: model.closeAllDefaultCategories(),
    forceGuides: true,
    triggerSessionId: 's1',
    keepTriggerTree: true,
    includeSaved: true,
    terminalFullClose: true,
    liveSessions: new Set(['s1']),
    listedSessions: new Set(['s1']),
    archivedSessions: new Set(),
    titles: { s1: 'one guide' },
  })
  assert.equal(plan.totals.plannedTabs, 1)
  assert.equal(plan.sessions[0].soleGuide, true)
  assert.equal(plan.sessions[0].skipReason, undefined)
})
