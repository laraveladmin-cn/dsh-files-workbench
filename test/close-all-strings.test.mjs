/**
 * Cross-session close copy: the two tables that back the cleanup dialog must
 * cover every shipped locale with the same keys and placeholders.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client/15-close-all-strings.js'), 'utf8')
const resultSource = readFileSync(join(ROOT, 'src/client/16-close-all-result-strings.js'), 'utf8')
const [strings, resultStrings, hints, merged] = new Function(`${source}\n${resultSource}\nreturn [CLOSE_ALL_STRINGS, CLOSE_ALL_RESULT_STRINGS, CLOSE_ALL_HINTS, mergeCloseAllStrings()]`)()
const LOCALES = ['zh', 'zh-Hant', 'en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi']
const A_KEYS = ['menu', 'count', 'none', 'title', 'summary', 'defaultGroup', 'otherGroup', 'categoryFiles', 'categoryWeb', 'categoryTree', 'categoryGuide', 'categoryTerminal', 'categoryPlan', 'categoryDeliverables', 'categorySchedule', 'categorySubagent', 'categoryCompaction', 'categoryOther', 'keepTree', 'includeSaved', 'fullClose', 'terminalWarning', 'treeWarning', 'treeKeepHint', 'noUndo', 'listTitle', 'liveBadge', 'savedBadge', 'confirm', 'empty', 'noSelection', 'reset', 'selectAll', 'clearGroup']
const C_KEYS = ['menuHint', 'selected', 'onlyKeptTree', 'unknownSession', 'savedHint', 'fullCloseHint', 'skipHint', 'terminalHint', 'keptTreeNote', 'moreKinds', 'forceGuides', 'forceGuidesHint', 'viewSession']
const B_KEYS = ['running', 'switching', 'cancelled', 'done', 'doneDetail', 'reasonFailed', 'reasonProtected', 'reasonUnlisted', 'reasonArchived', 'reasonTerminal', 'reasonTerminalGuide', 'reasonTimeout', 'reasonSavedSkipped', 'fullCloseBadge', 'again', 'reopenTree', 'reopenFailed', 'guideHint', 'treeKept']
const PLACEHOLDERS = {
  count: ['sessions', 'tabs'],
  summary: ['sessions', 'tabs', 'planned'],
  confirm: ['planned'],
  running: ['done', 'total'],
  switching: ['title'],
  cancelled: ['closed'],
  done: ['closed'],
  doneDetail: ['sessions', 'failed', 'protected', 'skipped'],
  selected: ['selected', 'tabs'],
  unknownSession: ['id'],
  savedHint: ['count'],
  moreKinds: ['count'],
}
const placeholders = value => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()

test('every locale carries both close-all tables', () => {
  assert.deepEqual(Object.keys(strings).sort(), [...LOCALES].sort())
  assert.deepEqual(Object.keys(resultStrings).sort(), [...LOCALES].sort())
  for (const locale of LOCALES) {
    assert.deepEqual(Object.keys(strings[locale]).sort(), [...A_KEYS].sort(), `${locale}: dialog fields`)
    assert.deepEqual(Object.keys(resultStrings[locale]).sort(), [...B_KEYS].sort(), `${locale}: result fields`)
    for (const field of A_KEYS) {
      assert.equal(typeof strings[locale][field], 'string', `${locale}.${field}: string`)
      assert.ok(strings[locale][field].trim().length > 0, `${locale}.${field}: non-empty`)
      assert.deepEqual(placeholders(strings[locale][field]), [...(PLACEHOLDERS[field] ?? [])].sort(), `${locale}.${field}: placeholders`)
    }
    for (const field of B_KEYS) {
      assert.equal(typeof resultStrings[locale][field], 'string', `${locale}.${field}: string`)
      assert.ok(resultStrings[locale][field].trim().length > 0, `${locale}.${field}: non-empty`)
      assert.deepEqual(placeholders(resultStrings[locale][field]), [...(PLACEHOLDERS[field] ?? [])].sort(), `${locale}.${field}: placeholders`)
    }
    assert.deepEqual(Object.keys(hints[locale]).sort(), [...C_KEYS].sort(), `${locale}: hint fields`)
    for (const field of C_KEYS) {
      assert.equal(typeof hints[locale][field], 'string', `${locale}.${field}: hint string`)
      assert.ok(hints[locale][field].trim().length > 0, `${locale}.${field}: hint non-empty`)
      assert.deepEqual(placeholders(hints[locale][field]), [...(PLACEHOLDERS[field] ?? [])].sort(), `${locale}.${field}: hint placeholders`)
    }
    assert.deepEqual(Object.keys(merged[locale]).sort(), [...A_KEYS, ...B_KEYS, ...C_KEYS].sort(), `${locale}: merged fields`)
  }
})

test('the Chinese and English baselines stay short and explicit', () => {
  assert.equal(strings.zh.menu, '关闭所有标签')
  assert.equal(strings.zh.title, '关闭所有标签')
  assert.equal(strings.en.title, 'Close sidebar tabs')
  assert.match(strings.zh.terminalWarning, /结束正在运行的命令/)
  assert.match(strings.en.terminalWarning, /ends its running command/)
  assert.match(strings.zh.treeWarning, /入口会消失/)
  assert.match(strings.en.treeWarning, /removes this plugin’s entry/)
  assert.equal(strings.zh.fullClose, '含终端会话：全部关闭')
  assert.equal(strings.en.fullClose, 'Sessions with terminals: close everything')
})
