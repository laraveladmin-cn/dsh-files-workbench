/**
 * Git config support (DOC-24): thin Git config tokenizer decorations plus
 * `[section]` folding through CodeMirror's foldService. The host has no
 * gitconfig Shiki grammar and CodeMirror has no official gitconfig language,
 * so this mirrors the nginx thin-lexer approach.
 */
import { Decoration, ViewPlugin } from '@codemirror/view'
import { foldService } from '@codemirror/language'
import {
  computeGitconfigFoldRanges,
  gitconfigFoldAtLine,
  gitconfigTokenize,
} from '../gitconfig-fold.js'

const TOKEN_CLASS = {
  comment: 'dsh-fw-gitconfig-comment',
  section: 'dsh-fw-gitconfig-section',
  subsection: 'dsh-fw-gitconfig-subsection',
  property: 'dsh-fw-gitconfig-property',
  operator: 'dsh-fw-gitconfig-operator',
  string: 'dsh-fw-gitconfig-string',
  url: 'dsh-fw-gitconfig-url',
  refspec: 'dsh-fw-gitconfig-refspec',
  path: 'dsh-fw-gitconfig-path',
  boolean: 'dsh-fw-gitconfig-boolean',
  number: 'dsh-fw-gitconfig-number',
  quote: 'dsh-fw-gitconfig-quote',
  escape: 'dsh-fw-gitconfig-escape',
  punctuation: 'dsh-fw-gitconfig-punctuation',
}

const gitconfigTokenCache = new WeakMap()
function gitconfigRowsOf(state) {
  let rows = gitconfigTokenCache.get(state)
  if (rows === undefined) {
    rows = gitconfigTokenize(state.doc.toString())
    gitconfigTokenCache.set(state, rows)
  }
  return rows
}

function gitconfigDecorations(view) {
  const doc = view.state.doc
  const rows = gitconfigRowsOf(view.state)
  const ranges = []
  for (const { from, to } of view.visibleRanges) {
    const first = doc.lineAt(from).number
    const last = doc.lineAt(to).number
    for (let lineNumber = first; lineNumber <= last && lineNumber <= rows.length; lineNumber += 1) {
      const row = rows[lineNumber - 1]
      if (row === undefined || row.text === '') continue
      const lineFrom = doc.line(lineNumber).from
      let offset = 0
      for (const segment of row.segments) {
        const cls = TOKEN_CLASS[segment.cls]
        if (cls !== undefined && segment.text !== '') {
          const start = lineFrom + offset
          const end = start + segment.text.length
          if (end > from && start < to) ranges.push(Decoration.mark({ class: cls }).range(start, end))
        }
        offset += segment.text.length
      }
    }
  }
  ranges.sort((left, right) => left.from - right.from || left.to - right.to)
  return Decoration.set(ranges, true)
}

const gitconfigHighlight = ViewPlugin.fromClass(class {
  constructor(view) { this.decorations = gitconfigDecorations(view) }
  update(update) {
    if (update.docChanged || update.viewportChanged) this.decorations = gitconfigDecorations(update.view)
  }
}, { decorations: plugin => plugin.decorations })

const gitconfigFoldCache = new WeakMap()
function gitconfigRangeAtLine(state, lineNumber, lineStart) {
  let ranges = gitconfigFoldCache.get(state)
  if (ranges === undefined) {
    ranges = computeGitconfigFoldRanges(state.doc.toString())
    gitconfigFoldCache.set(state, ranges)
  }
  return gitconfigFoldAtLine(ranges, lineNumber, lineStart)
}

const gitconfigFold = foldService.of((state, lineStart) => {
  const line = state.doc.lineAt(lineStart)
  return gitconfigRangeAtLine(state, line.number, lineStart) ?? null
})

/**
 * Tokenize a whole Git config document into per-line, non-overlapping
 * segments for the host's native plain-body preview. Uses the same thin
 * lexer as the CodeMirror chunk so both paths colour identically. Pure text
 * in, plain objects out.
 * @param {string} source - whole document text.
 * @returns {{ lines: { text: string, tokens: { text: string, kind: string | null }[] }[] }}
 */
export function tokenizeGitconfig(source) {
  const text = typeof source === 'string' ? source : ''
  const lines = text.split('\n')
  const rows = gitconfigTokenize(text)
  return {
    lines: rows.map((row, index) => ({
      text: lines[index] ?? row.text,
      tokens: row.segments.map(segment => ({
        text: segment.text,
        kind: segment.cls === 'plain' ? null : segment.cls,
      })),
    })),
  }
}

/** Language extensions for Git config files. */
export function createLanguage(language) {
  if (language !== 'gitconfig') return []
  return [gitconfigFold, gitconfigHighlight]
}
