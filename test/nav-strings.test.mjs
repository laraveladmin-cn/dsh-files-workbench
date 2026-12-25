/**
 * Install-brief translation contract: the 19 language tables used by the
 * missing-language-service dialog and the automatic setup flow must stay in
 * sync, placeholders included. They live outside the shared dictionary, so the
 * generic i18n test does not see them.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join('src/client', '12-nav-strings.js'), 'utf8')
const menuSource = readFileSync(join('src/client', '12-nav-menu-strings.js'), 'utf8')
const [table, menu] = new Function(`${source}\n${menuSource}\nreturn [NAV_INSTALL_STRINGS, NAV_MENU_STRINGS]`)()
const LOCALES = ['zh', 'zh-Hant', 'en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi']
const FIELDS = ['title', 'intro', 'copy', 'copied', 'failed', 'unknown', 'prompt', 'autoSetup', 'autoInstalling', 'autoReady', 'autoFailed', 'autoButton', 'configure', 'lookupSlow']

/** Placeholder names in one template. */
const placeholders = value => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()

test('every locale carries the same install-brief fields', () => {
  assert.deepEqual(Object.keys(table).sort(), [...LOCALES].sort())
  for (const locale of LOCALES) {
    assert.deepEqual(Object.keys(table[locale]).sort(), [...FIELDS].sort(), `${locale}: field set`)
    for (const field of FIELDS) {
      assert.equal(typeof table[locale][field], 'string', `${locale}.${field}: string`)
      assert.ok(table[locale][field].trim().length > 0, `${locale}.${field}: non-empty`)
    }
  }
})

test('menu feature labels cover every locale', () => {
  const fields = ['copyPath', 'locate', 'navigation', 'selectionMenu', 'addToChat', 'symlinks', 'brokenSymlink', 'waiting', 'cancel', 'retry', 'cancelled', 'timeout', 'vueUnsupported', 'dismiss', 'hostStale', 'copySelection', 'newChat', 'currentChat', 'recentChat', 'previewActions', 'autoWrap', 'hotReload', 'hotReloadUnavailable', 'chatFailed', 'copyFailed', 'tableFailed', 'closeAllTabs', 'closeAllTabsSwitch', 'closeAllTabsFailed']
  assert.deepEqual(Object.keys(menu).sort(), [...LOCALES].sort())
  for (const locale of LOCALES) {
    assert.deepEqual(Object.keys(menu[locale]).sort(), [...fields].sort(), `${locale}: menu fields`)
    for (const field of fields) {
      assert.equal(typeof menu[locale][field], 'string', `${locale}.${field}: string`)
      assert.ok(menu[locale][field].trim().length > 0, `${locale}.${field}: non-empty`)
      const expected = field === 'brokenSymlink'
        ? ['target']
        : field === 'waiting' || field === 'timeout'
          ? ['seconds']
          : []
      assert.deepEqual(placeholders(menu[locale][field]), expected, `${locale}.${field}: placeholders`)
    }
  }
})

test('the add-to-conversation switch reads as a paste action', () => {
  assert.equal(menu.zh.addToChat, '粘贴到对话')
  assert.match(menu.zh.chatFailed, /^粘贴到对话失败/)
  assert.equal(menu.en.addToChat, 'Paste into conversation')
  assert.match(menu.en.chatFailed, /^Could not paste into the conversation/)
})

test('the global auto-wrap switch is labelled in the reader’s language', () => {
  assert.equal(menu.zh.autoWrap, '自动换行')
  assert.equal(menu.en.autoWrap, 'Auto wrap')
})

test('placeholders match the Chinese baseline', () => {
  for (const field of FIELDS) {
    const baseline = placeholders(table.zh[field])
    for (const locale of LOCALES) {
      assert.deepEqual(placeholders(table[locale][field]), baseline, `${locale}.${field}: placeholders`)
    }
  }
})
