/**
 * DOC-19 file-management strings contract: the dedicated 19-locale table must
 * keep every key and placeholder aligned with the English baseline.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '95-file-ops-strings.js'), 'utf8')
const { FILE_OPS_NS, FILE_OPS_EN, FILE_OPS_STRINGS, fileOpsText } = new Function(
  'navActiveLocale',
  `${source}\nreturn { FILE_OPS_NS, FILE_OPS_EN, FILE_OPS_STRINGS, fileOpsText }`,
)(() => 'zh')
const LOCALES = ['zh', 'zh-Hant', 'en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi']
const FIELDS = Object.keys(FILE_OPS_EN).sort()
const placeholders = value => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()

test('file management uses a dedicated namespace with all 19 locales', () => {
  assert.equal(FILE_OPS_NS, 'filesWorkbenchFiles')
  assert.deepEqual(Object.keys(FILE_OPS_STRINGS).sort(), [...LOCALES].sort())
})

test('every locale carries every key as a non-empty string with matching placeholders', () => {
  for (const locale of LOCALES) {
    assert.deepEqual(Object.keys(FILE_OPS_STRINGS[locale]).sort(), FIELDS, `${locale}: key set`)
    for (const field of FIELDS) {
      const value = FILE_OPS_STRINGS[locale][field]
      assert.equal(typeof value, 'string', `${locale}.${field}: string`)
      assert.ok(value.trim().length > 0, `${locale}.${field}: non-empty`)
      assert.deepEqual(placeholders(value), placeholders(FILE_OPS_EN[field]), `${locale}.${field}: placeholders`)
    }
  }
})

test('menu, dialog titles and primary actions are localized in zh/en', () => {
  assert.equal(FILE_OPS_STRINGS.zh.menuToggle, '文件管理')
  assert.equal(FILE_OPS_STRINGS.en.menuToggle, 'File management')
  assert.equal(FILE_OPS_STRINGS.zh.findInFiles, '在文件中查找')
  assert.equal(FILE_OPS_STRINGS.en.rename, 'Rename')
  assert.equal(FILE_OPS_STRINGS.zh.deletePermanently, '永久删除')
  assert.equal(FILE_OPS_STRINGS.en.deletePermanently, 'Delete permanently')
  assert.match(fileOpsText('scopeLabel', { path: '/a/b' }), /\/a\/b/)
  assert.equal(fileOpsText('noResults'), '没有匹配')
})

test('context-menu labels carry no trailing ellipsis in any locale', () => {
  for (const locale of LOCALES) {
    for (const key of ['findInFiles', 'replaceInFiles', 'rename', 'delete']) {
      assert.equal(/…$/.test(FILE_OPS_STRINGS[locale][key]), false, `${locale}.${key} must not end with an ellipsis`)
    }
  }
})
