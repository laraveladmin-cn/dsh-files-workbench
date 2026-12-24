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
  assert.match(store, /const FEATURE_NAMES = \[[^\n]*'autoSave', 'ideEdit', 'pathEdit'\]/)
  assert.match(store, /autoSave: true, ideEdit: false, pathEdit: true \}/)
  const actions = read('src/client/70-files-actions.js')
  assert.match(actions, /label: docEditText\('ideEdit'\)/)
  assert.match(actions, /probe: 'data-files-workbench-toggle-ide-edit'/)
  assert.match(actions, /checked: state\.features\.ideEdit === true/)
  assert.match(actions, /setFeature\('ideEdit', state\.features\.ideEdit !== true\)/)
  assert.match(actions, /probe: 'data-files-workbench-toggle-path-edit'/)
  assert.match(actions, /setFeature\('pathEdit', state\.features\.pathEdit === false\)/)
  const strings = read('src/client/96-doc-edit-strings.js')
  assert.equal((strings.match(/^        ideEdit: '[^']+',$/gm) ?? []).length, 19)
  assert.equal((strings.match(/^        pathEdit: '[^']+', pathEditInvalid: '[^']+',$/gm) ?? []).length, 19)
})

test('the path editor covers the PathLabel in place with one text cursor (0.38.1 cursor-flicker fix)', () => {
  const ui = read('src/client/98-path-edit-ui.js')
  /* The old below-label popover left the pointer on the host span and its
   * cursor:auto text/gaps while sweeping horizontally. Keep the overlay over
   * the label, never narrower than it, and make every hit inside it text. */
  assert.match(ui, /const width = Math\.min\(Math\.max\(360, Math\.round\(rect\.width\)\), Math\.max\(160, wide - 16\)\)/)
  assert.match(ui, /const top = Math\.max\(8, Math\.round\(rect\.top - 7\)\)/)
  assert.match(ui, /host\.style\.cursor = 'text'/)
  assert.match(ui, /input\.style\.cursor = 'text'/)
  assert.match(ui, /confirm\.style\.cursor = 'text'/)
})

test('source views open directly editable in IDE mode; rendered Markdown and JSON tree stay previews', () => {
  for (const rel of [
    'src/client/83-code-fold-viewer.js', 'src/client/93-config-viewer.js',
    'src/client/81-code-fold-plain-body.js', 'src/client/96-code-edit.js',
  ]) {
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
  // Rendered Markdown is preview-only; Code / plain-text views are the editing paths.
  const markdown = read('src/client/96-markdown-edit.js')
  assert.ok(!markdown.includes('data-files-workbench-edit-open'), 'rendered Markdown has no Edit button')
  assert.ok(!markdown.includes('DocumentEditorView'), 'rendered Markdown does not mount a source editor')
  assert.ok(!markdown.includes('docEditShouldStartEditing'), 'Markdown rendered body must not auto-enter edit mode')
  // JSON tree stays the default preview; only the source view auto-edits.
  const json = read('src/client/88-json-viewer.js')
  assert.match(json, /const \[editing, setEditing\] = React\.useState\(\(\) => docEditSessionForTab\(sessionId, tab\.id, path\) !== undefined\)/)
  assert.match(json, /const ideAutoEditRef = React\.useRef\(getSnapshot\(\)\.features\?\.ideEdit === true && docEditSessionForTab\(sessionId, tab\.id, path\) === undefined\)/)
  assert.match(json, /state\.view !== 'source' \|\| state\.formatView === true/)
  assert.match(json, /if \(next === 'source' && editing !== true && state\.formatView !== true && getSnapshot\(\)\.features\?\.ideEdit === true\)/)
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


test('dirty tab dot is driven by the shared edit store; auto-save stays only in the workspace menu', () => {
  const ui = read('src/client/96-doc-edit-ui.js')
  assert.ok(!ui.includes('data-files-workbench-edit-autosave'))
  assert.ok(!ui.includes('autoSaveOn'))
  const guards = read('src/client/96-doc-edit-guards.js')
  assert.match(guards, /const DOC_EDIT_TAB_DIRTY_ATTR = 'data-files-workbench-edit-dirty-tab'/)
  assert.match(guards, /\[data-dockkit-tab\]\[' \+ DOC_EDIT_TAB_DIRTY_ATTR \+ '="true"\]::before/)
  assert.match(guards, /function syncDocumentEditTabDots\(\)/)
  assert.match(guards, /docEditIsGuarded\(session\.getSnapshot\(\)\) !== true/)
  assert.match(guards, /const offEditChanges = docEditSubscribe\(syncDocumentEditTabDots\)/)
  assert.match(guards, /new MutationObserver\(\(\) => \{ syncDocumentEditTabDots\(\) \}\)/)
  assert.match(guards, /node\.removeAttribute\(DOC_EDIT_TAB_DIRTY_ATTR\)/)
  const store = read('src/client/96-doc-edit-store.js')
  assert.match(store, /function docEditSubscribe\(listener\)/)
  assert.match(store, /function docEditNotifyChange\(\)/)
  assert.match(store, /docEditNotifyChange\(\)\n        }/, 'session _set must broadcast dirty changes')
  assert.match(store, /docEditSessions\.delete\(session\.key\)\n      docEditNotifyChange\(\)/, 'removing a session must clear its dot')
  const actions = read('src/client/70-files-actions.js')
  assert.match(actions, /probe: 'data-files-workbench-toggle-auto-save'/)
})


test('DocumentEditorView renders loading and unavailable diagnostics once in the body', () => {
  const ui = read('src/client/96-doc-edit-ui.js')
  assert.match(ui, /if \(snapshot\.phase === 'loading' \|\| snapshot\.phase === 'unavailable' \|\| snapshot\.phase === 'error'\) status = ''/)
  assert.equal((ui.match(/codeFoldText\('loading'\)/g) ?? []).length, 1, 'loading text must exist only in the body status, not duplicated in the toolbar')
  assert.match(ui, /statusBody, role: 'status' \}, codeFoldText\('loading'\)\)/)
})

test('editing tab suspends the host auto refresh so save-driven reload cannot remount the editor', () => {
  const hot = read('src/client/74-hot-reload.js')
  assert.match(hot, /function hotReloadTabIsEditing\(control\)/)
  assert.match(hot, /if \(session\.tabId !== tabId\) continue/)
  assert.match(hot, /if \(session\.getSnapshot\(\)\.phase === 'editing'\) return true/)
  assert.match(hot, /const want = preferred && !hotReloadTabIsEditing\(control\)/)
  assert.match(hot, /offEdits = typeof docEditSubscribe === 'function' \? docEditSubscribe\(\(\) => \{/)
  assert.match(hot, /if \(hotReloadTimer !== 0\) \{ clearTimeout\(hotReloadTimer\); hotReloadTimer = 0 \}\n\s+hotReloadSync\(\)/)
  assert.ok(!hot.includes('docEditSubscribe(hotReloadSchedule)'), 'edit changes must restore sync immediately, not after the 120ms debounce')
  assert.match(hot, /const preferred = getSnapshot\(\)\.features\?\.hotReload !== false/)
})


test('edit toolbar status is padded, preview title reflects action, and dirty dot reuses the icon slot', () => {
  const ui = read('src/client/96-doc-edit-ui.js')
  assert.match(ui, /padding: '2px 7px', borderRadius: 999/)
  assert.ok(!ui.includes('toolbarRow'), 'toolbar must stay a single wrapping row')
  assert.match(ui, /flexWrap: 'wrap', justifyContent: 'flex-end'/, 'action buttons must be right aligned')
  assert.match(ui, /statusSlot: \{ position: 'relative', display: 'inline-block', flex: '0 0 auto', minWidth: 0, maxWidth: '100%', marginRight: 'auto' \}/, 'status slot must absorb left space so buttons stay right')
  assert.match(ui, /statusSlot: \{ position: 'relative', display: 'inline-block', flex: '0 0 auto'/)
  assert.match(ui, /statusSamples = \['clean', 'dirty', 'saving', 'saved'\]/)
  assert.match(ui, /visibility: 'hidden' \} \}, statusTemplate\)/)
  assert.match(ui, /'data-files-workbench-edit-status-slot': ''/)
  assert.match(ui, /'data-files-workbench-edit-status': snapshot\.status, title: status/)
  assert.ok(!ui.includes("busy ? docEditText('saving') : docEditText('save')"), 'Save label must not change width during saving')
  assert.match(ui, /padding: '2px 6px'/, 'compact toolbar buttons prevent a second wrap at narrow widths')
  assert.match(ui, /title: docEditText\(markdownPreviewOpen \? 'hidePreview' : 'showPreview'\)/)
  const guards = read('src/client/96-doc-edit-guards.js')
  assert.ok(guards.includes("::before{content:\\'\\';position:absolute;left:15px;top:11px;width:6px;height:6px"))
  assert.match(guards, /\[data-slot="sidebar\.right\.pane\.tab\.title"\] > svg\{visibility:hidden;\}/)
  const styles = read('src/client/50-styles.js')
  assert.match(styles, /\[data-document-preview\]:has\(\[data-files-workbench-doc-edit\]\) \[data-textpreview-changed\] \{ display: none !important; \}/)
})
