/**
 * DOC-34 wiring and size contract: all new sections fit the 800-line budget,
 * the shared CodeMirror core uses official commands, every carrier exposes an
 * edit entry and the assembled client contains the guards/save controls.
 */
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = rel => readFileSync(join(ROOT, rel), 'utf8')
const lines = rel => read(rel).split('\n').length - (read(rel).endsWith('\n') ? 1 : 0)

test('all new and expanded hand-written files stay within 800 lines', () => {
  const files = [
    ...['96-doc-edit-strings.js', '96-doc-edit-model.js', '96-doc-edit-store.js', '96-doc-edit-ui.js', '96-doc-edit-guards.js', '96-markdown-edit.js', '96-code-edit.js']
      .map(name => 'src/client/' + name),
    'src/fold/core.js', 'src/client/81-code-fold-plain-body.js', 'src/client/83-code-fold-viewer.js',
    'src/client/88-json-viewer.js', 'src/client/93-config-viewer.js', 'src/client/70-files-actions.js',
    'src/client/76-registration.js', 'scripts/build-client.mjs',
    'test/doc-edit-model.test.mjs', 'test/doc-edit-store.test.mjs', 'test/doc-edit-contract.test.mjs', 'test/markdown-edit.test.mjs', 'test/edit-mode.test.mjs',
  ]
  const over = files.filter(rel => lines(rel) > 800).map(rel => `${rel}: ${lines(rel)}`)
  assert.deepEqual(over, [], `over 800 lines: ${over.join(', ')}`)
  for (const rel of files) assert.ok(statSync(join(ROOT, rel)).size > 0)
})

test('official @codemirror/commands drives editing history and keyboard maps', () => {
  const pkg = JSON.parse(read('package.json'))
  assert.equal(pkg.devDependencies['@codemirror/commands'], '6.11.2')
  assert.match(read('THIRD_PARTY_NOTICES.md'), /`@codemirror\/commands` 6\.11\.2/)
  const core = read('src/fold/core.js')
  assert.match(core, /from '@codemirror\/commands'/)
  assert.match(core, /history\(\)/)
  assert.match(core, /historyKeymap/)
  assert.match(core, /defaultKeymap/)
  assert.match(core, /key: 'Mod-s'/)
  assert.match(core, /editable = false/)
  assert.match(core, /EditorState\.readOnly\.of\(!editing\)/)
  assert.match(core, /text: update\.state\.doc\.toString\(\)/)
  assert.match(core, /undo\(\)/)
  assert.match(core, /redo\(\)/)
  assert.ok(core.includes('FOLD_ARROW_STYLE') && core.includes('markerDOM: foldGutterMarker'), 'A arrow animation must remain')
  assert.match(core, /\.cm-cursor, \.cm-dropCursor[^\n]*borderLeftColor: 'var\(--dsw-alias-label-primary, var\(--shiki-foreground, currentColor\)\)'/, 'drawn cursor must follow the theme ink token (not CodeMirror default black)')
  assert.ok(!/\bnew\s+Function\s*\(/.test(core))
})

test('all source editable carriers include the shared editor and edit entry', () => {
  for (const rel of [
    'src/client/83-code-fold-viewer.js', 'src/client/88-json-viewer.js', 'src/client/93-config-viewer.js',
    'src/client/81-code-fold-plain-body.js', 'src/client/96-code-edit.js',
  ]) {
    const source = read(rel)
    assert.match(source, /DocumentEditorView/, `${rel}: shared editor`)
    assert.match(source, /data-files-workbench-edit-open/, `${rel}: edit entry`)
  }
  const markdown = read('src/client/96-markdown-edit.js')
  assert.ok(!markdown.includes('data-files-workbench-edit-open'), 'rendered Markdown is preview-only: no Edit button')
  assert.ok(!markdown.includes('DocumentEditorView'), 'rendered Markdown must not mount a source editor')
})

test('the workspace menu exposes the persisted auto-save switch and guards are installed', () => {
  const actions = read('src/client/70-files-actions.js')
  assert.match(actions, /label: docEditText\('autoSave'\)/)
  assert.match(actions, /probe: 'data-files-workbench-toggle-auto-save'/)
  assert.match(actions, /setFeature\('autoSave'/)
  assert.ok(!read('src/client/96-doc-edit-ui.js').includes('data-files-workbench-edit-autosave'), 'auto-save switch must not be in the per-file editor toolbar')
  assert.match(read('src/client/76-registration.js'), /installDocumentEditGuards\(\)/)
  const client = read('dist/client.js')
  for (const marker of [
    'function DocumentEditorView', 'function docEditBlockTab', 'function installDocumentEditGuards',
    'data-files-workbench-toggle-auto-save', 'data-files-workbench-toggle-ide-edit', 'data-files-workbench-edit-open',
    'data-files-workbench-edit-save', 'data-files-workbench-edit-conflict',
    'data-files-workbench-edit-discard', 'data-files-workbench-edit-dirty-tab',
  ]) assert.ok(client.includes(marker), `assembled client misses ${marker}`)
})

test('the editor writes only through the existing guarded file route', () => {
  const sources = ['96-doc-edit-store.js', '96-doc-edit-ui.js', '96-doc-edit-guards.js']
    .map(name => read('src/client/' + name)).join('\n')
  assert.match(sources, /fileOpsPost\('write'/)
  assert.ok(!sources.includes('fetch('), 'do not bypass fileOpsPost')
  assert.ok(!sources.includes('child_process'))
  assert.ok(!/node:fs|\bwriteFileSync\b|\bwriteFile\b/.test(sources))
  assert.ok(!/\beval\s*\(|\bnew Function\s*\(/.test(sources))
  assert.match(read('host/files.js'), /kind: 'replaceIfVersion'/)
})
