/**
 * Segmented-preview copy contract: the dedicated 19-locale table outside the
 * shared dictionary must keep its key sets and placeholders aligned.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '13-large-strings.js'), 'utf8')
const { LARGE_PREVIEW_NS, LARGE_PREVIEW_STRINGS } = new Function(`${source}\nreturn { LARGE_PREVIEW_NS, LARGE_PREVIEW_STRINGS }`)()
const LOCALES = ['zh', 'zh-Hant', 'en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi']
const FIELDS = [
  'menuToggle', 'button', 'tabSuffix', 'loading', 'timeout', 'failed', 'retry', 'unavailable', 'empty',
  'prev', 'next', 'reload', 'copySegment', 'copied', 'copyFailed', 'jumpLabel', 'jumpGo', 'jumpInvalid',
  'segmentRange', 'readOnly', 'partial', 'lineUnknown', 'warningInvalid', 'warningNul', 'changed', 'eof',
]

/** Placeholder names in one template. */
const placeholders = value => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()

test('the segmented preview uses its own locale namespace', () => {
  assert.equal(LARGE_PREVIEW_NS, 'filesWorkbenchLarge')
  assert.deepEqual(Object.keys(LARGE_PREVIEW_STRINGS).sort(), [...LOCALES].sort())
})

test('every locale carries every key as a non-empty string', () => {
  for (const locale of LOCALES) {
    assert.deepEqual(Object.keys(LARGE_PREVIEW_STRINGS[locale]).sort(), [...FIELDS].sort(), `${locale}: field set`)
    for (const field of FIELDS) {
      const value = LARGE_PREVIEW_STRINGS[locale][field]
      assert.equal(typeof value, 'string', `${locale}.${field}: string`)
      assert.ok(value.trim().length > 0, `${locale}.${field}: non-empty`)
    }
  }
})

test('placeholders match the English baseline', () => {
  for (const field of FIELDS) {
    const baseline = placeholders(LARGE_PREVIEW_STRINGS.en[field])
    for (const locale of LOCALES) {
      assert.deepEqual(placeholders(LARGE_PREVIEW_STRINGS[locale][field]), baseline, `${locale}.${field}: placeholders`)
    }
  }
})

test('the values needed by the UI carry their documented placeholders', () => {
  assert.deepEqual(placeholders(LARGE_PREVIEW_STRINGS.en.failed), ['message'])
  assert.deepEqual(placeholders(LARGE_PREVIEW_STRINGS.en.jumpInvalid), ['total'])
  assert.deepEqual(placeholders(LARGE_PREVIEW_STRINGS.en.segmentRange), ['end', 'start', 'total'])
  assert.deepEqual(placeholders(LARGE_PREVIEW_STRINGS.en.readOnly), ['size'])
})
