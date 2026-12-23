/**
 * Lazy CodeMirror 6 bundle for DOC-17 (multi-language code folding).
 *
 * This file is bundled by scripts/build-client.mjs into `client.fold.js` and
 * loaded through the host's own `require.async("./client.fold.js")` chunk
 * mechanism. It owns CodeMirror and every syntax package; the main client only
 * calls the small controller returned by `mountEditor`. Keeping the editor and
 * its grammar data out of `client.js` means the default-on feature only loads
 * it after a supported code file is opened.
 */
import { EditorState, Compartment, StateEffect, StateField } from '@codemirror/state'
import * as stateNs from '@codemirror/state'
import * as viewNs from '@codemirror/view'
import * as languageNs from '@codemirror/language'
import * as autocompleteNs from '@codemirror/autocomplete'
import * as lintNs from '@codemirror/lint'
import * as highlightNs from '@lezer/highlight'
import * as commonNs from '@lezer/common'
import * as lrNs from '@lezer/lr'
import * as langJsNs from '@codemirror/lang-javascript'
import * as langHtmlNs from '@codemirror/lang-html'
import * as langCssNs from '@codemirror/lang-css'
import * as langPhpNs from '@codemirror/lang-php'
import {
  EditorView, Decoration, ViewPlugin, keymap, lineNumbers, drawSelection,
} from '@codemirror/view'
import {
  codeFolding, foldGutter, foldKeymap, foldService, foldAll, unfoldAll, foldedRanges, foldEffect, unfoldEffect,
  syntaxHighlighting, HighlightStyle, foldable as foldableAt, syntaxTree,
} from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
import { defaultKeymap, history, historyKeymap, redo, undo } from '@codemirror/commands'


/* The host's Shiki CSS variables are the token palette. The light/dark values
 * are already resolved by the host stylesheet, so no hard-coded colours are
 * needed here. */
const HOST_HIGHLIGHT = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword, t.definitionKeyword], color: 'var(--shiki-token-keyword)' },
  { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], color: 'var(--shiki-token-comment)', fontStyle: 'italic' },
  { tag: [t.string, t.special(t.string), t.regexp, t.character], color: 'var(--shiki-token-string)' },
  { tag: [t.number, t.bool, t.null, t.atom, t.constant(t.name)], color: 'var(--shiki-token-constant)' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.definition(t.function(t.variableName))], color: 'var(--shiki-token-function)' },
  { tag: [t.definition(t.variableName), t.definition(t.propertyName), t.variableName, t.propertyName, t.standard(t.variableName)], color: 'var(--shiki-token-parameter)' },
  { tag: [t.tagName, t.typeName, t.className, t.namespace], color: 'var(--shiki-token-function)' },
  { tag: [t.attributeName, t.attributeValue, t.propertyName], color: 'var(--shiki-token-parameter)' },
  { tag: [t.punctuation, t.bracket, t.separator, t.angleBracket], color: 'var(--shiki-token-punctuation)' },
  { tag: [t.operator, t.operatorKeyword], color: 'var(--shiki-token-keyword)' },
  { tag: [t.meta, t.processingInstruction, t.documentMeta], color: 'var(--shiki-token-comment)' },
  { tag: [t.invalid], color: 'var(--dsw-alias-state-warn-primary, var(--shiki-token-keyword))' },
])

const editorTheme = EditorView.theme({
  '&': {
    height: '100%',
    width: '100%',
    color: 'var(--shiki-foreground, var(--dsw-alias-label-primary, inherit))',
    backgroundColor: 'transparent',
    /* Same typography as DSH's native code / source preview. The host token
     * follows the user's code-font size setting; hard-coded 11/13px values
     * made foldable previews look different from the native `.env` code view. */
    font: 'var(--dsw-font-markdown-code-block, 11px/19px var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace))',
  },
  '.cm-scroller': { overflow: 'auto', font: 'inherit' },
  '.cm-content': { font: 'inherit', padding: '12px 0' },
  '.cm-content[contenteditable="true"]': { caretColor: 'var(--dsw-alias-label-primary, currentColor)' },
  /* drawSelection() draws its own .cm-cursor; CodeMirror's dark base theme has
   * no theme-aware cursor colour here, so the default black caret disappears
   * on DSH's dark theme. Mirror the editor ink token for the drawn caret/
   * drop cursor (native caretColor above remains the fallback). */
  '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--dsw-alias-label-primary, var(--shiki-foreground, currentColor))' },
  '.cm-line': { padding: '0 16px 0 8px' },
  '.cm-gutters': {
    backgroundColor: 'var(--dsw-alias-bg-base, transparent)',
    color: 'var(--dsw-alias-label-tertiary, var(--shiki-token-comment))',
    border: '0',
  },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 8px 0 16px' },
  '.cm-foldGutter .cm-gutterElement': { padding: '0 5px', cursor: 'pointer' },
  '.cm-foldPlaceholder': {
    backgroundColor: 'var(--dsw-alias-bg-layer-3, transparent)',
    color: 'var(--dsw-alias-label-tertiary, var(--shiki-token-comment))',
    border: '1px solid var(--dsw-alias-border-l2, transparent)',
    borderRadius: 'var(--dsw-radius-sm, 4px)',
    padding: '0 4px',
  },
  /* Match DSH's native source preview: only the selected text is tinted, with
   * its document-selection token; there is no whole-line active-line wash. */
  '.cm-selectionBackground': { backgroundColor: 'var(--dsw-alias-bg-document-selection, rgba(59,130,246,0.40))' },
  /* CodeMirror's base theme gives `.cm-focused > .cm-scroller > .cm-selectionLayer
   * .cm-selectionBackground` a higher-specificity mint colour, so mirror the
   * host source preview's exact selector to keep the focused selection on the
   * DSH token as well. */
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': { backgroundColor: 'var(--dsw-alias-bg-document-selection, rgba(59,130,246,0.40))' },
  '.cm-content::selection': { backgroundColor: 'var(--dsw-alias-bg-document-selection, rgba(59,130,246,0.40))' },
  '.cm-content ::selection': { backgroundColor: 'var(--dsw-alias-bg-document-selection, rgba(59,130,246,0.40))' },
  '.dsh-fw-search-match': { backgroundColor: 'var(--dsw-alias-state-warn-tertiary, rgba(245,158,11,0.30))' },
  '.dsh-fw-search-current': { backgroundColor: 'var(--dsw-alias-state-business-primary, rgba(77,107,254,0.45))', color: 'var(--dsw-alias-text-inverse, #fff)' },
  '.dsh-fw-blade-directive': { color: 'var(--shiki-token-keyword)' },
  '.dsh-fw-blade-echo': { color: 'var(--shiki-token-string-expression)' },
  /* DOC-21 nginx token classes (theme tokens only, no hard-coded colours). */
  '.dsh-fw-nginx-comment': { color: 'var(--shiki-token-comment)', fontStyle: 'italic' },
  '.dsh-fw-nginx-directive': { color: 'var(--shiki-token-keyword)' },
  '.dsh-fw-nginx-keyword': { color: 'var(--shiki-token-keyword)' },
  '.dsh-fw-nginx-variable': { color: 'var(--shiki-token-constant)' },
  '.dsh-fw-nginx-string': { color: 'var(--shiki-token-string)' },
  '.dsh-fw-nginx-quote': { color: 'var(--shiki-token-string)' },
  '.dsh-fw-nginx-escape': { color: 'var(--shiki-token-constant)' },
  '.dsh-fw-nginx-number': { color: 'var(--shiki-token-constant)' },
  '.dsh-fw-nginx-regex': { color: 'var(--shiki-token-string-expression)' },
  '.dsh-fw-nginx-operator': { color: 'var(--shiki-token-keyword)' },
  '.dsh-fw-nginx-punctuation': { color: 'var(--shiki-token-punctuation)' },
  '.dsh-fw-nginx-path': { color: 'var(--shiki-token-string-expression)' },
  /* DOC-24 Git config token classes. */
  '.dsh-fw-gitconfig-comment': { color: 'var(--shiki-token-comment)', fontStyle: 'italic' },
  '.dsh-fw-gitconfig-section': { color: 'var(--shiki-token-keyword)', fontWeight: '600' },
  '.dsh-fw-gitconfig-subsection': { color: 'var(--shiki-token-string-expression)' },
  '.dsh-fw-gitconfig-property': { color: 'var(--shiki-token-function)' },
  '.dsh-fw-gitconfig-operator': { color: 'var(--shiki-token-keyword)' },
  '.dsh-fw-gitconfig-string': { color: 'var(--shiki-token-string)' },
  '.dsh-fw-gitconfig-url': { color: 'var(--shiki-token-string-expression)' },
  '.dsh-fw-gitconfig-refspec': { color: 'var(--shiki-token-constant)' },
  '.dsh-fw-gitconfig-path': { color: 'var(--shiki-token-string-expression)' },
  '.dsh-fw-gitconfig-boolean': { color: 'var(--shiki-token-constant)' },
  '.dsh-fw-gitconfig-number': { color: 'var(--shiki-token-constant)' },
  '.dsh-fw-gitconfig-quote': { color: 'var(--shiki-token-string)' },
  '.dsh-fw-gitconfig-escape': { color: 'var(--shiki-token-constant)' },
  '.dsh-fw-gitconfig-punctuation': { color: 'var(--shiki-token-punctuation)' },
  /* DOC-22 Dockerfile supplement classes (variables/flags/heredoc). */
  '.dsh-fw-dockerfile-variable': { color: 'var(--shiki-token-constant)' },
  '.dsh-fw-dockerfile-flag': { color: 'var(--shiki-token-keyword)' },
  '.dsh-fw-dockerfile-heredoc': { color: 'var(--shiki-token-string)' },
  /* JSON/JSON5 source view: Momoa tokens passed by the JSON renderer. */
  '.dsh-fw-json-comment': { color: 'var(--shiki-token-comment)', fontStyle: 'italic' },
  '.dsh-fw-json-string': { color: 'var(--shiki-token-string)' },
  '.dsh-fw-json-key': { color: 'var(--shiki-token-property-name, var(--shiki-token-function))' },
  '.dsh-fw-json-constant': { color: 'var(--shiki-token-constant)' },
  '.dsh-fw-json-identifier': { color: 'var(--shiki-token-variable-name, var(--dsw-alias-label-primary))' },
  '.dsh-fw-json-punctuation': { color: 'var(--shiki-token-punctuation)' },
})

const wrapCompartment = new Compartment()

/** Duration of the fold-gutter arrow rotation; kept in one test-visible place. */
export const FOLD_ARROW_ANIMATION_MS = 150

/**
 * Visual state for one fold-gutter arrow. CodeMirror's `FoldMarker` compares
 * open/closed markers as different values and replaces the marker DOM node
 * whenever a fold toggles, so a CSS `transition` on one persistent node never
 * fires. `animate` marks a freshly created node for the short keyframe that
 * starts at the previous direction and ends at the new one.
 * @param {boolean} open - whether the fold is expanded.
 * @param {boolean} animate - whether this node was created by a fold toggle.
 * @returns {{className: string, open: string, animation?: string}}
 */
export function foldArrowMarkerState(open, animate) {
  return {
    className: 'dsh-fw-fold-arrow',
    open: open ? 'true' : 'false',
    ...(animate ? { animation: open ? 'expand' : 'collapse' } : {}),
  }
}

/** Stylesheet for the replacement fold-gutter marker DOM. */
export const FOLD_ARROW_STYLE = [
  '@keyframes dsh-fw-fold-arrow-collapse{from{transform:rotate(0deg)}to{transform:rotate(-90deg)}}',
  '@keyframes dsh-fw-fold-arrow-expand{from{transform:rotate(-90deg)}to{transform:rotate(0deg)}}',
  '.dsh-fw-fold-arrow{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;font-size:14px;line-height:1;transform-origin:50% 50%;will-change:transform}',
  '.dsh-fw-fold-arrow[data-open="true"]{transform:rotate(0deg)}',
  '.dsh-fw-fold-arrow[data-open="false"]{transform:rotate(-90deg)}',
  '.dsh-fw-fold-arrow[data-animation="collapse"]{animation:dsh-fw-fold-arrow-collapse 150ms cubic-bezier(.4,0,.2,1) both}',
  '.dsh-fw-fold-arrow[data-animation="expand"]{animation:dsh-fw-fold-arrow-expand 150ms cubic-bezier(.4,0,.2,1) both}',
  '@media (prefers-reduced-motion:reduce){.dsh-fw-fold-arrow{animation:none!important}}',
].join('\n')

let foldArrowStyleInstalled = false

/** Install the arrow keyframes once per document. */
function ensureFoldArrowStyle() {
  if (foldArrowStyleInstalled || typeof document === 'undefined' || document.head === null) return
  if (document.head.querySelector('style[data-dsh-files-workbench-fold-arrows]') !== null) {
    foldArrowStyleInstalled = true
    return
  }
  const style = document.createElement('style')
  style.setAttribute('data-dsh-files-workbench-fold-arrows', '')
  style.textContent = FOLD_ARROW_STYLE
  document.head.appendChild(style)
  foldArrowStyleInstalled = true
}

const JSON_TOKEN_CLASSES = new Set(['comment', 'string', 'key', 'constant', 'identifier', 'punctuation'])

/**
 * Static token decorations for the JSON/JSON5 source renderer. Momoa already
 * tokenized the same text; mapping those UTF-16 offsets keeps the JSON preview
 * colours on the host `--shiki-token-*` palette without loading a JS grammar.
 */
function sourceTokenDecorations(docLength, ranges) {
  if (!Array.isArray(ranges) || ranges.length === 0) return Decoration.none
  const marks = []
  for (const range of ranges) {
    if (range === null || typeof range !== 'object' || !JSON_TOKEN_CLASSES.has(range.cls)) continue
    const from = Math.max(0, Math.min(docLength, Number(range.start)))
    const to = Math.max(0, Math.min(docLength, Number(range.end)))
    if (!(to > from)) continue
    marks.push(Decoration.mark({ class: 'dsh-fw-json-' + range.cls }).range(from, to))
  }
  marks.sort((left, right) => left.from - right.from || left.to - right.to)
  return marks.length === 0 ? Decoration.none : Decoration.set(marks, true)
}

/**
 * Fold JSON/JSON5 containers from the offsets/lines of the Momoa AST. The
 * fold starts just after `{`/`[` and stops before its closing bracket so the
 * collapsed line still shows the structural brackets. One range per line:
 * when containers share a start line the outermost (largest) wins.
 */
function sourceFoldExtension(ranges) {
  const byLine = new Map()
  for (const range of Array.isArray(ranges) ? ranges : []) {
    if (range === null || typeof range !== 'object') continue
    const line = Number(range.startLine)
    const from = Number(range.from)
    const to = Number(range.to)
    if (!Number.isInteger(line) || line < 1 || !Number.isFinite(from) || !Number.isFinite(to) || !(to > from)) continue
    const previous = byLine.get(line)
    if (previous === undefined || to - from > previous.to - previous.from) byLine.set(line, { from, to })
  }
  return foldService.of((state, lineStart) => {
    const line = state.doc.lineAt(lineStart)
    const range = byLine.get(line.number)
    if (range === undefined) return null
    const from = Math.max(line.from, Math.min(state.doc.length, range.from))
    const to = Math.max(from, Math.min(state.doc.length, range.to))
    return to > from ? { from, to } : null
  })
}

/**
 * Summarize the fold state for the Expand all / Collapse all buttons.
 *
 * "Collapse all" can still do something while at least one outermost foldable
 * range is not folded yet; the scan mirrors CodeMirror's foldAll (after a
 * foldable line it continues after the range's last line, so nested ranges do
 * not count again). "Expand all" can do something while any fold exists.
 * @param {EditorState} state - the editor state to inspect.
 * @returns {{canExpandAll: boolean, canCollapseAll: boolean, foldedCount: number}}
 */
export function foldStateSummary(state) {
  const doc = state.doc
  const folded = foldedRanges(state)
  let foldedCount = 0
  folded.between(0, doc.length, () => { foldedCount += 1 })
  let canCollapseAll = false
  let pos = 0
  while (!canCollapseAll && pos < doc.length) {
    const line = doc.lineAt(pos)
    const range = foldableAt(state, line.from, line.to)
    if (range) {
      let alreadyFolded = false
      folded.between(range.from, range.from, (from, to) => {
        if (from === range.from && to === range.to) alreadyFolded = true
      })
      if (!alreadyFolded) {
        canCollapseAll = true
        break
      }
      const endLine = doc.lineAt(Math.min(doc.length, Math.max(range.from, range.to)))
      pos = endLine.to + 1
    } else {
      pos = line.to + 1
    }
  }
  return { canExpandAll: foldedCount > 0, canCollapseAll, foldedCount }
}

/* Search decoration state (DOC-12 integration). The main client computes
 * offsets and dispatches them here; the decorations are plain marks, never
 * DOM or document mutations. */
const setSearch = StateEffect.define()
const searchField = StateField.define({
  create: () => Decoration.none,
  update(value, transaction) {
    for (const effect of transaction.effects) {
      if (!effect.is(setSearch)) continue
      const items = []
      const matches = effect.value?.matches ?? []
      const current = effect.value?.index ?? -1
      for (let index = 0; index < matches.length; index += 1) {
        const match = matches[index]
        if (!Number.isFinite(match.start) || !Number.isFinite(match.end) || match.end <= match.start) continue
        const start = Math.max(0, Math.min(transaction.state.doc.length, match.start))
        const end = Math.max(start, Math.min(transaction.state.doc.length, match.end))
        if (end <= start) continue
        items.push(Decoration.mark({
          class: index === current ? 'dsh-fw-search-match dsh-fw-search-current' : 'dsh-fw-search-match',
          inclusive: false,
        }).range(start, end))
      }
      items.sort((left, right) => left.from - right.from)
      return items.length === 0 ? Decoration.none : Decoration.set(items, true)
    }
    if (transaction.docChanged) return Decoration.none
    return value
  },
})

/**
 * Mount one read-only CodeMirror view for a supported code file.
 * @param {object} options - mount options.
 * @returns {object} controller with document, folding, search and selection helpers.
 */
export function mountEditor(options) {
  const {
    parent, doc, languageExtensions = [], foldRanges = [], tokenRanges = [], wrap = true,
    ariaLabel = 'Code preview', onUpdate, editable = false, onSave,
  } = options
  const editing = editable === true
  ensureFoldArrowStyle()
  /* The transaction filter runs before CodeMirror rebuilds the fold gutter, so
   * new marker nodes know they are the result of a fold/unfold and animate
   * from the previous direction. Initial render and viewport-revealed markers
   * stay static (no distracting scroll-in motion). */
  let pendingFoldArrowAnimation = false
  let resetFoldArrowAnimation = false
  const foldGutterMarker = open => {
    const span = document.createElement('span')
    const state = foldArrowMarkerState(open, pendingFoldArrowAnimation)
    span.className = state.className
    span.dataset.open = state.open
    if (state.animation !== undefined) span.dataset.animation = state.animation
    span.textContent = '⌄'
    span.title = open ? 'Fold line' : 'Unfold line'
    return span
  }
  const sourceFold = Array.isArray(foldRanges) && foldRanges.length > 0 ? sourceFoldExtension(foldRanges) : []
  const sourceTokens = sourceTokenDecorations(typeof doc === 'string' ? doc.length : 0, tokenRanges)
  const state = EditorState.create({
    doc,
    extensions: [
      lineNumbers(),
      foldGutter({ markerDOM: foldGutterMarker }),
      codeFolding({ placeholderText: '…' }),
      drawSelection(),
      syntaxHighlighting(HOST_HIGHLIGHT, { fallback: true }),
      editorTheme,
      wrapCompartment.of(wrap ? EditorView.lineWrapping : []),
      EditorState.readOnly.of(!editing),
      EditorView.editable.of(editing),
      EditorView.contentAttributes.of({
        tabindex: '0',
        'aria-label': ariaLabel,
        spellcheck: 'false',
      }),
      keymap.of([
        ...(editing ? [
          {
            key: 'Mod-s',
            run: () => {
              if (typeof onSave !== 'function') return false
              try { onSave() } catch (_error) { /* caller decides */ }
              return true
            },
          },
          ...historyKeymap,
          ...defaultKeymap,
        ] : []),
        ...foldKeymap,
      ]),
      ...(editing ? [history()] : []),
      ...(Array.isArray(languageExtensions) ? languageExtensions : []),
      ...(Array.isArray(sourceFold) ? sourceFold : [sourceFold]),
      EditorView.decorations.of(sourceTokens),
      searchField,
      EditorView.decorations.from(searchField),
      EditorState.transactionFilter.of(transaction => {
        if (transaction.effects.some(effect => effect.is(foldEffect) || effect.is(unfoldEffect))) {
          pendingFoldArrowAnimation = true
          if (!resetFoldArrowAnimation) {
            resetFoldArrowAnimation = true
            queueMicrotask(() => {
              pendingFoldArrowAnimation = false
              resetFoldArrowAnimation = false
            })
          }
        }
        return transaction
      }),
      EditorView.updateListener.of(update => {
        const foldChanged = foldedRanges(update.startState) !== foldedRanges(update.state)
        /* A language parser that finishes after mount can add new foldable
         * ranges without changing the document or the fold state. Re-read the
         * all-fold buttons when the syntax tree object changes as well. */
        let treeChanged = false
        try { treeChanged = syntaxTree(update.startState) !== syntaxTree(update.state) } catch (_error) { treeChanged = false }
        if (update.docChanged || update.selectionSet || foldChanged || treeChanged) {
          if (typeof onUpdate === 'function') {
            const summary = update.docChanged || foldChanged || treeChanged ? foldStateSummary(update.state) : undefined
            try {
              onUpdate({
                docChanged: update.docChanged,
                selectionSet: update.selectionSet,
                foldChanged,
                foldState: summary,
                ...(update.docChanged === true ? { text: update.state.doc.toString() } : {}),
              })
            } catch (_error) { /* observer only */ }
          }
        }
      }),
    ],
  })
  const view = new EditorView({ parent, state })

  const controller = {
    view,
    scrollDOM: view.scrollDOM,
    getText: () => view.state.doc.toString(),
    setDocument(next) {
      const text = typeof next === 'string' ? next : ''
      if (text === view.state.doc.toString()) return
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } })
    },
    setWrap(enabled) {
      view.dispatch({ effects: wrapCompartment.reconfigure(enabled === true ? EditorView.lineWrapping : []) })
    },
    foldAll() {
      try { foldAll(view) } catch (_error) { /* a parser may still be running */ }
    },
    unfoldAll() {
      try { unfoldAll(view) } catch (_error) { /* nothing folded */ }
    },
    /** Number of foldable lines currently known. */
    countFoldable() {
      let count = 0
      for (let index = 1; index <= view.state.doc.lines; index += 1) {
        const line = view.state.doc.line(index)
        if (foldableAt(view.state, line.from, line.to)) {
          count += 1
          if (count > 2000) break
        }
      }
      return count
    },
    /** Current all-fold button state ({canExpandAll, canCollapseAll}). */
    foldState() {
      return foldStateSummary(view.state)
    },
    undo() {
      try { return undo(view) } catch (_error) { return false }
    },
    redo() {
      try { return redo(view) } catch (_error) { return false }
    },
    focus() {
      try { view.focus() } catch (_error) { /* view disposed */ }
    },
    setSearch(matches, index = -1) {
      view.dispatch({ effects: setSearch.of({ matches, index }) })
    },
    clearSearch() {
      view.dispatch({ effects: setSearch.of({ matches: [], index: -1 }) })
    },
    lineAtDOM(node) {
      try {
        const position = view.posAtDOM(node, 0)
        return view.state.doc.lineAt(position).number
      } catch (_error) {
        return undefined
      }
    },
    positionAtDOM(node, offset = 0) {
      try {
        return view.posAtDOM(node, offset)
      } catch (_error) {
        return undefined
      }
    },
    lineAtOffset(position) {
      const pos = Math.max(0, Math.min(view.state.doc.length, position))
      return view.state.doc.lineAt(pos).number
    },
    selectionRange() {
      const main = view.state.selection.main
      return { from: main.from, to: main.to }
    },
    revealLine(lineNumber) {
      const total = view.state.doc.lines
      const line = view.state.doc.line(Math.max(1, Math.min(total, Number.isFinite(lineNumber) ? Math.floor(lineNumber) : 1)))
      view.dispatch({ selection: { anchor: line.from }, effects: EditorView.scrollIntoView(line.from, { y: 'center' }) })
    },
    /** Unfold ranges covering [from, to], select it and scroll it into view. */
    revealAndSelect(from, to) {
      const start = Math.max(0, Math.min(view.state.doc.length, from))
      const end = Math.max(start, Math.min(view.state.doc.length, to))
      const effects = []
      foldedRanges(view.state).between(0, view.state.doc.length, (foldFrom, foldTo) => {
        if (foldFrom <= end && foldTo >= start) effects.push(unfoldEffect.of({ from: foldFrom, to: foldTo }))
      })
      effects.push(EditorView.scrollIntoView(start, { y: 'center' }))
      view.dispatch({ selection: { anchor: start, head: end }, effects })
    },
    destroy() {
      view.destroy()
    },
  }
  return controller
}


/* Long-lived module namespaces shared with the lazily loaded language chunks. */
export const shared = {
  '@codemirror/state': stateNs,
  '@codemirror/view': viewNs,
  '@codemirror/language': languageNs,
  '@codemirror/autocomplete': autocompleteNs,
  '@codemirror/lint': lintNs,
  '@lezer/highlight': highlightNs,
  '@lezer/common': commonNs,
  '@lezer/lr': lrNs,
  '@codemirror/lang-javascript': langJsNs,
  '@codemirror/lang-html': langHtmlNs,
  '@codemirror/lang-css': langCssNs,
  '@codemirror/lang-php': langPhpNs,
}
