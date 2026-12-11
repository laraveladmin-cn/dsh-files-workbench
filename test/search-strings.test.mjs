/**
 * Preview-search strings contract: the dedicated 19-locale table outside the
 * shared dictionary must keep its key sets and placeholders aligned (same
 * shape as test/large-strings.test.mjs for the segmented preview).
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '14-search-strings.js'), 'utf8')
const { SEARCH_NS, SEARCH_STRINGS } = new Function(`${source}\nreturn { SEARCH_NS, SEARCH_STRINGS }`)()
const LOCALES = ['zh', 'zh-Hant', 'en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi']
const FIELDS = [
  'menuToggle', 'search', 'icon', 'placeholder', 'label', 'prev', 'next', 'caseSensitive', 'close',
  'capped', 'unsupported', 'unsupportedTextual', 'scanning', 'scanCancel', 'scanCancelled', 'changed',
]

/** Placeholder names in one template. */
const placeholders = value => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()

test('the preview search uses its own locale namespace', () => {
  assert.equal(SEARCH_NS, 'filesWorkbenchSearch')
  assert.deepEqual(Object.keys(SEARCH_STRINGS).sort(), [...LOCALES].sort())
})

test('every locale carries every key as a non-empty string', () => {
  for (const locale of LOCALES) {
    assert.deepEqual(Object.keys(SEARCH_STRINGS[locale]).sort(), [...FIELDS].sort(), `${locale}: field set`)
    for (const field of FIELDS) {
      const value = SEARCH_STRINGS[locale][field]
      assert.equal(typeof value, 'string', `${locale}.${field}: string`)
      assert.ok(value.trim().length > 0, `${locale}.${field}: non-empty`)
    }
  }
})

test('placeholders match the English baseline', () => {
  for (const field of FIELDS) {
    const baseline = placeholders(SEARCH_STRINGS.en[field])
    for (const locale of LOCALES) {
      assert.deepEqual(placeholders(SEARCH_STRINGS[locale][field]), baseline, `${locale}.${field}: placeholders`)
    }
  }
})

test('the values needed by the UI carry their documented placeholders', () => {
  assert.deepEqual(placeholders(SEARCH_STRINGS.en.capped), ['max'])
  assert.deepEqual(placeholders(SEARCH_STRINGS.en.scanning), ['count', 'percent'])
})
