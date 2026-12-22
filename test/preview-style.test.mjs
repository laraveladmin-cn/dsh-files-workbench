/**
 * Shared preview typography guard. DSH exposes its native code typography as
 * `--dsw-font-markdown-code-block` (the same token CodeBlock and the source
 * preview use); custom-highlighting bodies must follow it instead of shipping
 * a separate 13px/1.6 code style. Browser computed-style checks are recorded
 * in docs/实现记录.md.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = file => readFileSync(join(ROOT, file), 'utf8')

test('custom highlight previews share the host code typography token', () => {
  for (const file of [
    'src/client/83-code-fold-viewer.js',
    'src/client/88-json-viewer.js',
    'src/client/93-config-viewer.js',
    'src/fold/core.js',
  ]) {
    assert.ok(read(file).includes('--dsw-font-markdown-code-block'), `${file} must use the host code typography`)
  }
  const configViewer = read('src/client/93-config-viewer.js')
  const jsonViewer = read('src/client/88-json-viewer.js')
  assert.equal(configViewer.includes("fontFamily: 'var(--ds-font-family-code"), false, 'config body must not override the host font')
  assert.equal(jsonViewer.includes("fontFamily: 'var(--ds-font-family-code"), false, 'JSON body must not override the host font')
})

test('JSON source uses the shared CodeMirror fold gutter, token decorations and format view', () => {
  const source = read('src/client/88-json-source.js')
  const viewer = read('src/client/88-json-viewer.js')
  const core = read('src/fold/core.js')
  assert.ok(source.includes("'data-files-workbench-code-fold': ''"))
  assert.ok(source.includes("'data-files-workbench-json-source-editor': ''"))
  assert.ok(source.includes('codeFoldControllers.set(root, controller)'))
  assert.ok(source.includes("width: '100%'"), 'source editor wrapper must fill the pane width')
  assert.ok(core.includes('sourceFoldExtension(foldRanges)'))
  assert.ok(core.includes('sourceTokenDecorations('))
  assert.ok(core.includes("width: '100%'"), 'CodeMirror root must fill its pane')
  assert.equal(core.includes('highlightActiveLine'), false, 'there must be no whole-line active-line wash')
  assert.ok(core.includes('--dsw-alias-bg-document-selection'), 'selection must use the host document-selection token')
  assert.ok(viewer.includes("'data-files-workbench-json-format': ''"))
  assert.ok(viewer.includes('jsonPreviewSourceFoldRanges(state.tree)'))
  assert.ok(viewer.includes('sourceControllerRef.current.revealLine(line)'))
  assert.ok(viewer.includes('formattedNotice'))
  assert.ok(viewer.includes('disabledButton'))
  assert.ok(viewer.includes("cursor: 'not-allowed'"))
})

test('CodeMirror selection has an editor-state fallback for the preview context menu', () => {
  const adapters = read('src/client/85-code-fold-adapters.js')
  assert.ok(adapters.includes('controller.selectionRange()'))
  assert.ok(adapters.includes('from = editorRange.from'))
  assert.ok(adapters.includes('to = editorRange.to'))
})

test('plain-body PHP sniff is wired into the shared CodeMirror path', () => {
  const plain = read('src/client/81-code-fold-plain-body.js')
  assert.ok(plain.includes('function phpPlainBodyLanguageFromText('))
  assert.ok(plain.includes("specialPreview: { id: 'dsh-files-workbench/php-plain'"))
  assert.ok(plain.includes("language === 'shell' ? h(ShellPlainBody, props) : h(PhpPlainBody, props)"))
})

test('JSON tree wrapping follows the host wrap preference and fold buttons follow state', () => {
  const viewer = read('src/client/88-json-viewer.js')
  const source = read('src/client/88-json-source.js')
  const core = read('src/fold/core.js')
  assert.ok(viewer.includes('const wrapEnabled = props.wrap !== false'))
  assert.ok(viewer.includes("'data-files-workbench-json-wrap'"))
  assert.ok(viewer.includes("rowStyle.whiteSpace = 'pre-wrap'"))
  assert.ok(viewer.includes("rowStyle.overflowWrap = 'anywhere'"))
  assert.ok(viewer.includes('jsonPreviewTreeFoldState(state.tree, expanded)'))
  assert.ok(viewer.includes('activeFold.canExpandAll === true'))
  assert.ok(viewer.includes('activeFold.canCollapseAll === true'))
  assert.ok(viewer.includes("codeFoldText('unfoldAllDone')"))
  assert.ok(viewer.includes("codeFoldText('foldAllDone')"))
  assert.ok(viewer.includes('onFoldState: next => setSourceFold(next)'))
  assert.ok(source.includes('controller.foldState()'))
  assert.ok(source.includes('update.foldState !== undefined'))
  assert.ok(core.includes('export function foldStateSummary(state)'))
  assert.ok(core.includes('folded.between(0, doc.length'))
  assert.ok(core.includes('syntaxTree(update.startState) !== syntaxTree(update.state)'))
})

test('code-folding toolbar disables all-fold actions when they would do nothing', () => {
  const viewer = read('src/client/83-code-fold-viewer.js')
  assert.ok(viewer.includes('const [foldUi, setFoldUi] = React.useState({ canExpandAll: false, canCollapseAll: false })'))
  assert.ok(viewer.includes('setFoldUi(controller.foldState())'))
  assert.ok(viewer.includes('if (update.foldState !== undefined) setFoldUi(update.foldState)'))
  assert.ok(viewer.includes('disabledToolButton'))
  assert.ok(viewer.includes('disabled: !canCollapseAll'))
  assert.ok(viewer.includes('disabled: !canExpandAll'))
  assert.ok(viewer.includes('foldTitle(canCollapseAll, \'foldAll\', \'foldAllDone\')'))
  assert.ok(viewer.includes('foldTitle(canExpandAll, \'unfoldAll\', \'unfoldAllDone\')'))
})
