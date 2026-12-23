/**
 * DOC-35 configurable edit modes: IDE mode opens editable carriers directly,
 * impossible files fall back read-only, and the host generic Code viewer is
 * shadowed with the shared editor.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = rel => readFileSync(join(ROOT, rel), 'utf8')

test('IDE mode is an opt-in persisted 17th feature and its menu row is wired', () => {
  const store = read('src/client/25-store.js')
  assert.match(store, /const FEATURE_NAMES = \[[^\n]*'autoSave', 'ideEdit'\]/)
  assert.match(store, /autoSave: true, ideEdit: false \}/)
  const actions = read('src/client/70-files-actions.js')
  assert.match(actions, /label: docEditText\('ideEdit'\)/)
  assert.match(actions, /probe: 'data-files-workbench-toggle-ide-edit'/)
  assert.match(actions, /checked: state\.features\.ideEdit === true/)
  assert.match(actions, /setFeature\('ideEdit', state\.features\.ideEdit !== true\)/)
  const strings = read('src/client/96-doc-edit-strings.js')
  assert.equal((strings.match(/^        ideEdit: '[^']+',$/gm) ?? []).length, 19)
})

test('every editable carrier starts in the shared editor in IDE mode and can fall back', () => {
  const carriers = [
    'src/client/83-code-fold-viewer.js', 'src/client/88-json-viewer.js', 'src/client/93-config-viewer.js',
    'src/client/81-code-fold-plain-body.js', 'src/client/96-markdown-edit.js', 'src/client/96-code-edit.js',
  ]
  for (const rel of carriers) {
    const source = read(rel)
    assert.match(source, /DocumentEditorView/, rel)
    assert.match(source, /docEditShouldStartEditing\(/, rel)
    assert.match(source, /autoExitOnUnavailable: getSnapshot\(\)\.features\?\.ideEdit === true/, rel)
    assert.match(source, /data-files-workbench-edit-open/, rel)
  }
  const store = read('src/client/96-doc-edit-store.js')
  assert.match(store, /function docEditShouldStartEditing\(sessionId, tabId, path\)/)
  assert.match(store, /docEditSessionForTab\(sessionId, tabId, path\) !== undefined \|\| getSnapshot\(\)\.features\?\.ideEdit === true/)
  const ui = read('src/client/96-doc-edit-ui.js')
  assert.match(ui, /autoExitUnavailableRef = React\.useRef\(props\.autoExitOnUnavailable === true\)/)
  assert.match(ui, /snapshot\.phase !== 'unavailable' && snapshot\.phase !== 'error'/)
  assert.match(ui, /propsRef\.current\.onExit\(null\)/)
})

test('host generic Code viewer shadows with shared editor while preserving its metadata', () => {
  const source = read('src/client/96-code-edit.js')
  assert.match(source, /const CODE_EDIT_BODY_ID = '@deepseek-ai\/dsh-client-ui-sidebar-documentpreview\/code'/)
  assert.match(source, /key: CODE_EDIT_BODY_ID,/)
  assert.match(source, /priority: -2/)
  assert.match(source, /primitives\.CodeBlock/)
  assert.match(source, /primitives\.languageForPath/)
  assert.match(source, /function installCodeEditFeature\(\)/)
  const registration = read('src/client/76-registration.js')
  assert.match(registration, /installCodeEditFeature\(\)/)
  const build = read('scripts/build-client.mjs')
  assert.match(build, /'96-code-edit\.js'/)
  const client = read('dist/client.js')
  assert.match(client, /function CodeEditBody\(/)
  assert.match(client, /data-files-workbench-code-edit-root/)
  assert.match(client, /data-files-workbench-toggle-ide-edit/)
})
