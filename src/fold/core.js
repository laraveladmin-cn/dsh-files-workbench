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
  EditorView, Decoration, ViewPlugin, keymap, lineNumbers, drawSelection, highlightActiveLine,
  highlightActiveLineGutter,
} from '@codemirror/view'
import {
  codeFolding, foldGutter, foldKeymap, foldService, foldAll, unfoldAll, foldedRanges, unfoldEffect,
  syntaxHighlighting, HighlightStyle, foldable as foldableAt,
} from '@codemirror/language'
import { tags as t } from '@lezer/highlight'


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
    color: 'var(--shiki-foreground, var(--dsw-alias-label-primary, inherit))',
    backgroundColor: 'var(--shiki-background, var(--dsw-alias-bg-base, transparent))',
    fontFamily: 'var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace)',
    fontSize: 'inherit',
  },
  '.cm-scroller': { overflow: 'auto', fontFamily: 'inherit' },
  '.cm-content': { fontFamily: 'inherit', padding: '10px 0' },
  '.cm-line': { padding: '0 10px' },
  '.cm-gutters': {
    backgroundColor: 'var(--shiki-background, var(--dsw-alias-bg-base, transparent))',
    color: 'var(--dsw-alias-label-tertiary, var(--shiki-token-comment))',
    border: 'none',
    borderRight: '1px solid var(--dsw-alias-border-l1, transparent)',
  },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 10px 0 8px' },
  '.cm-foldGutter .cm-gutterElement': { padding: '0 5px', cursor: 'pointer' },
  '.cm-foldPlaceholder': {
    backgroundColor: 'var(--dsw-alias-bg-layer-3, transparent)',
    color: 'var(--dsw-alias-label-tertiary, var(--shiki-token-comment))',
    border: '1px solid var(--dsw-alias-border-l2, transparent)',
    borderRadius: 'var(--dsw-radius-sm, 4px)',
    padding: '0 4px',
  },
  '.cm-activeLine': { backgroundColor: 'var(--dsw-alias-bg-layer-3, transparent)' },
  '.cm-activeLineGutter': { backgroundColor: 'var(--dsw-alias-bg-layer-3, transparent)' },
  '.cm-selectionBackground': { backgroundColor: 'var(--dsw-alias-state-business-primary, rgba(77,107,254,0.25))' },
  '&.cm-focused .cm-selectionBackground': { backgroundColor: 'var(--dsw-alias-state-business-primary, rgba(77,107,254,0.35))' },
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
})

const wrapCompartment = new Compartment()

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
    parent, doc, languageExtensions = [], wrap = true, ariaLabel = 'Code preview', onUpdate,
  } = options
  const state = EditorState.create({
    doc,
    extensions: [
      lineNumbers(),
      highlightActiveLineGutter(),
      highlightActiveLine(),
      foldGutter({ openText: '⌄', closedText: '⌄' }),
      codeFolding({ placeholderText: '…' }),
      drawSelection(),
      syntaxHighlighting(HOST_HIGHLIGHT, { fallback: true }),
      editorTheme,
      wrapCompartment.of(wrap ? EditorView.lineWrapping : []),
      EditorState.readOnly.of(true),
      EditorView.editable.of(false),
      EditorView.contentAttributes.of({
        tabindex: '0',
        'aria-label': ariaLabel,
        spellcheck: 'false',
      }),
      keymap.of([...foldKeymap]),
      ...(Array.isArray(languageExtensions) ? languageExtensions : []),
      searchField,
      EditorView.decorations.from(searchField),
      EditorView.updateListener.of(update => {
        if (update.docChanged || update.selectionSet) {
          if (typeof onUpdate === 'function') {
            try { onUpdate({ docChanged: update.docChanged, selectionSet: update.selectionSet }) } catch (_error) { /* observer only */ }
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
