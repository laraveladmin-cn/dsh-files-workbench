/**
 * DOC-34 pure document-edit rules: UTF-8/BOM/EOL round trips, edit state
 * transitions, auto-save default/persistence and the 19-locale key contract.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = name => readFileSync(join(ROOT, 'src/client', name), 'utf8')
const FORMATS = [
  'zh', 'zh-Hant', 'en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it',
  'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi',
]
const EDIT_KEYS = [
  'ideEdit', 'edit', 'save', 'saving', 'saved', 'clean', 'dirty', 'conflict', 'reloadDisk', 'copyDraft',
  'copied', 'copyFailed', 'exit', 'discard', 'confirmDiscard', 'undo', 'redo', 'autoSave',
  'blockedClose', 'tooLarge', 'binary', 'loadFailed', 'editorLabel', 'retry', 'markdownPreview', 'hidePreview', 'showPreview',
  'pathEdit', 'pathEditInvalid',
]

function modelApi() {
  const source = read('96-file-ops-model.js') + '\n' + read('96-doc-edit-model.js')
  return new Function(source + '\nreturn { ' + [
    'DOC_EDIT_MAX_BYTES', 'DOC_EDIT_AUTOSAVE_DELAY_MS', 'fileOpsDecodeBytes',
    'docEditDetectEol', 'docEditNormalizeNewlines', 'docEditDecodeBytes', 'docEditEncodeForSave',
    'docEditHostDisplay', 'docEditHostLineCount', 'docEditInitialState', 'docEditStateAfterLoad',
    'docEditStateAfterText', 'docEditStateAfterSaveStart', 'docEditStateAfterSaveSuccess',
    'docEditStateAfterSaveFailure', 'docEditStateAfterDiskReload', 'docEditIsGuarded',
    'docEditErrorMessage', 'docEditSessionKey',
  ].join(', ') + ' }')()
}

const api = modelApi()

test('EOL detection is deterministic and CRLF wins a tie', () => {
  assert.equal(api.docEditDetectEol('a\nb\n'), '\n')
  assert.equal(api.docEditDetectEol('a\r\nb\r\n'), '\r\n')
  assert.equal(api.docEditDetectEol('a\rb\r'), '\r')
  assert.equal(api.docEditDetectEol('a\r\nb\n'), '\r\n')
  assert.equal(api.docEditDetectEol('a\nb\r'), '\n')
  assert.equal(api.docEditDetectEol('no newline'), '\n')
})

test('decode/encode round-trips BOM, CRLF, CR, LF, empty and no-final-newline texts', () => {
  const cases = [
    ['\ufeffalpha\r\nbeta\r\n', 'alpha\nbeta\n', '\r\n', true],
    ['alpha\nbeta\n', 'alpha\nbeta\n', '\n', false],
    ['alpha\rbeta', 'alpha\nbeta', '\r', false],
    ['', '', '\n', false],
    ['one\n', 'one\n', '\n', false],
    ['one', 'one', '\n', false],
  ]
  for (const [raw, editorText, eol, bom] of cases) {
    const decoded = api.docEditDecodeBytes(new TextEncoder().encode(raw))
    assert.equal(decoded.ok, true, JSON.stringify(raw))
    assert.equal(decoded.text, editorText)
    assert.equal(decoded.eol, eol)
    assert.equal(decoded.bom, bom)
    assert.equal(api.docEditEncodeForSave(decoded.text, { eol: decoded.eol, bom: decoded.bom }), raw)
  }
  assert.deepEqual(api.docEditDecodeBytes(new Uint8Array([0x61, 0, 0x62])), { ok: false, code: 'binary' })
  assert.deepEqual(api.docEditDecodeBytes(new Uint8Array([0xc3, 0x28])), { ok: false, code: 'binary' })
})

test('host plain display strips at most one final newline and keeps line counts', () => {
  assert.deepEqual([api.docEditHostDisplay('a\n'), api.docEditHostLineCount('a\n')], ['a', 1])
  assert.deepEqual([api.docEditHostDisplay('a\n\n'), api.docEditHostLineCount('a\n\n')], ['a\n', 2])
  assert.deepEqual([api.docEditHostDisplay('\n'), api.docEditHostLineCount('\n')], ['', 1])
  assert.deepEqual([api.docEditHostDisplay(''), api.docEditHostLineCount('')], ['', 0])
  assert.deepEqual([api.docEditHostDisplay('a\r\nb'), api.docEditHostLineCount('a\r\nb')], ['a\nb', 2])
})

test('edit state transitions cover clean, dirty, in-flight edits, stale and reload', () => {
  const decoded = { text: 'one\ntwo\n', eol: '\n', bom: false }
  let state = api.docEditStateAfterLoad(api.docEditInitialState(), decoded, 'v1')
  assert.equal(state.phase, 'editing')
  assert.equal(state.status, 'clean')
  assert.equal(api.docEditIsGuarded(state), false)

  state = api.docEditStateAfterText(state, 'one\nTWO\n')
  assert.equal(state.dirty, true)
  assert.equal(state.status, 'dirty')
  assert.equal(api.docEditIsGuarded(state), true)
  assert.equal(api.docEditStateAfterText(state, 'one\ntwo\n').dirty, false)

  state = api.docEditStateAfterSaveStart(state, 'one\nTWO\n')
  assert.equal(state.saving, true)
  assert.equal(state.status, 'saving')
  state = api.docEditStateAfterText(state, 'one\nTHREE\n')
  assert.equal(state.text, 'one\nTHREE\n')
  assert.equal(state.dirty, true)
  state = api.docEditStateAfterSaveSuccess(state, { text: 'one\nTWO\n', version: 'v2', savedAt: 5 })
  assert.equal(state.version, 'v2')
  assert.equal(state.original, 'one\nTWO\n')
  assert.equal(state.text, 'one\nTHREE\n')
  assert.equal(state.dirty, true)
  assert.equal(state.status, 'dirty')
  assert.equal(state.savedEver, true)

  state = api.docEditStateAfterSaveStart(state, 'one\nTHREE\n')
  state = api.docEditStateAfterSaveFailure(state, 'stale')
  assert.equal(state.conflict, true)
  assert.equal(state.status, 'conflict')
  assert.equal(state.saving, false)
  assert.equal(state.text, 'one\nTHREE\n')
  assert.equal(state.original, 'one\nTWO\n')

  state = api.docEditStateAfterDiskReload(state, { text: 'disk\n', eol: '\r\n', bom: true }, 'v3')
  assert.equal(state.conflict, false)
  assert.equal(state.dirty, false)
  assert.equal(state.text, 'disk\n')
  assert.equal(state.version, 'v3')
  assert.equal(state.eol, '\r\n')
  assert.equal(state.bom, true)
  assert.equal(state.status, 'clean')
})

test('only stale is a conflict; missing version is not a successful save', () => {
  const loaded = api.docEditStateAfterLoad(api.docEditInitialState(), { text: 'a', eol: '\n', bom: false }, 'v1')
  const dirty = api.docEditStateAfterText(loaded, 'ab')
  const failed = api.docEditStateAfterSaveFailure(api.docEditStateAfterSaveStart(dirty, 'ab'), 'read-only')
  assert.equal(failed.conflict, false)
  assert.equal(failed.status, 'error')
  assert.equal(failed.errorCode, 'read-only')
  assert.equal(failed.text, 'ab')
  assert.equal(failed.dirty, true)
  const bad = api.docEditStateAfterSaveSuccess(api.docEditStateAfterSaveStart(dirty, 'ab'), { text: 'ab' })
  assert.equal(bad.version, 'v1')
  assert.deepEqual(api.docEditErrorMessage('timeout'), 'errTimeout')
})

function storeSnapshot(initial = {}) {
  const state = {
    pins: {}, previews: {}, modes: {}, ratios: {},
    features: {
      copyPath: true, locate: true, navigation: true, selectionMenu: true, addToChat: true,
      symlinks: true, segmentedPreview: true, previewSearch: true, hotReload: true, closeAllMenu: true,
      codeFolding: true, jsonPreview: true, autoWrap: true, configHighlight: true, fileManagement: true,
      autoSave: true, ...(initial.features ?? {}),
    },
  }
  return { get: () => state, setAutoSave: value => { state.features.autoSave = value } }
}

test('autoSave feature defaults true and persists through the existing feature store', () => {
  const source = read('20-meta.js') + '\n' + read('25-store.js')
  const storage = new Map()
  const localStorage = {
    getItem: key => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => { storage.set(key, String(value)) },
  }
  const load = () => new Function('localStorage', 'React', source + '\nreturn { getSnapshot, setFeature, loadState }')(localStorage, {})
  const first = load()
  assert.equal(first.getSnapshot().features.autoSave, true)
  first.setFeature('autoSave', false)
  const persisted = JSON.parse(storage.get('dsh-files-workbench.state.v1'))
  assert.equal(persisted.features.autoSave, false)
  const second = load()
  assert.equal(second.getSnapshot().features.autoSave, false)
  second.setFeature('autoSave', true)
  assert.equal(load().getSnapshot().features.autoSave, true)
})

test('IDE edit mode defaults off, persists globally, and never changes autoSave', () => {
  const source = read('20-meta.js') + '\n' + read('25-store.js')
  const storage = new Map()
  const localStorage = {
    getItem: key => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => { storage.set(key, String(value)) },
  }
  const load = () => new Function('localStorage', 'React', source + '\nreturn { getSnapshot, setFeature }')(localStorage, {})
  const first = load()
  assert.equal(first.getSnapshot().features.ideEdit, false)
  assert.equal(first.getSnapshot().features.autoSave, true)
  first.setFeature('ideEdit', true)
  assert.equal(JSON.parse(storage.get('dsh-files-workbench.state.v1')).features.ideEdit, true)
  const second = load()
  assert.equal(second.getSnapshot().features.ideEdit, true)
  assert.equal(second.getSnapshot().features.autoSave, true)
  second.setFeature('ideEdit', false)
  assert.equal(load().getSnapshot().features.ideEdit, false)
})

test('every one of the 19 locales carries every edit key and matching placeholders', () => {
  let active = 'en'
  const strings = new Function('navActiveLocale', read('96-doc-edit-strings.js') + '\nreturn { DOC_EDIT_STRINGS, docEditText, DOC_EDIT_NS }')(() => active)
  assert.equal(strings.DOC_EDIT_NS, 'filesWorkbenchEdit')
  assert.deepEqual(Object.keys(strings.DOC_EDIT_STRINGS).sort(), [...FORMATS].sort())
  const placeholders = value => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()
  for (const locale of FORMATS) {
    const table = strings.DOC_EDIT_STRINGS[locale]
    assert.deepEqual(Object.keys(table).sort(), [...EDIT_KEYS].sort(), `${locale}: key set`)
    for (const key of EDIT_KEYS) {
      assert.equal(typeof table[key], 'string', `${locale}.${key}: string`)
      assert.ok(table[key].trim() !== '', `${locale}.${key}: non-empty`)
      assert.deepEqual(placeholders(table[key]), placeholders(strings.DOC_EDIT_STRINGS.en[key]), `${locale}.${key}: placeholders`)
    }
  }
  active = 'zh'
  assert.equal(strings.docEditText('edit'), '编辑')
  assert.equal(strings.docEditText('tooLarge', { size: '1 MiB' }), '文件超过 1 MiB，只能以只读方式预览')
})

test('non-ASCII error keys map to the existing file-ops localized errors', () => {
  const api = modelApi()
  assert.equal(api.docEditErrorMessage('read-only'), 'errReadOnly')
  assert.equal(api.docEditErrorMessage('stale'), 'errStale')
  assert.equal(api.docEditErrorMessage('too-large'), 'errTooLarge')
  assert.equal(api.docEditErrorMessage('unknown-code'), 'errSave')
})
