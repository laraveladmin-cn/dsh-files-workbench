/**
 * Nginx configuration support: a thin nginx tokenizer for syntax colouring
 * plus `{}` block folding served through CodeMirror's foldService (DOC-21).
 * There is no official CodeMirror/Lezer nginx package; see `nginx-fold.js`
 * for the exact contract. This is a lexical helper, not an nginx parser.
 */
import { Decoration, ViewPlugin } from '@codemirror/view'
import { foldService } from '@codemirror/language'
import { computeNginxFoldRanges, nginxFoldAtLine, nginxTokenize } from '../nginx-fold.js'

const TOKEN_CLASS = {
  comment: 'dsh-fw-nginx-comment',
  directive: 'dsh-fw-nginx-directive',
  keyword: 'dsh-fw-nginx-keyword',
  variable: 'dsh-fw-nginx-variable',
  string: 'dsh-fw-nginx-string',
  quote: 'dsh-fw-nginx-quote',
  escape: 'dsh-fw-nginx-escape',
  number: 'dsh-fw-nginx-number',
  regex: 'dsh-fw-nginx-regex',
  operator: 'dsh-fw-nginx-operator',
  punctuation: 'dsh-fw-nginx-punctuation',
  path: 'dsh-fw-nginx-path',
}

/**
 * Decorate nginx tokens in the visible viewport with theme-token classes.
 * The whole document is tokenized so string/statement state carried across
 * lines is correct; only segments intersecting the viewport become marks.
 */
const nginxTokenCache = new WeakMap()
function nginxRowsOf(state) {
  let rows = nginxTokenCache.get(state)
  if (rows === undefined) {
    rows = nginxTokenize(state.doc.toString())
    nginxTokenCache.set(state, rows)
  }
  return rows
}

function nginxDecorations(view) {
  const doc = view.state.doc
  const rows = nginxRowsOf(view.state)
  const ranges = []
  const lineCount = doc.lines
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
          if (end > from && start < to && lineNumber <= lineCount) {
            ranges.push(Decoration.mark({ class: cls }).range(start, end))
          }
        }
        offset += segment.text.length
      }
    }
  }
  ranges.sort((left, right) => left.from - right.from || left.to - right.to)
  return Decoration.set(ranges, true)
}

const nginxHighlight = ViewPlugin.fromClass(class {
  constructor(view) { this.decorations = nginxDecorations(view) }
  update(update) {
    if (update.docChanged || update.viewportChanged) this.decorations = nginxDecorations(update.view)
  }
}, { decorations: plugin => plugin.decorations })

const nginxFoldCache = new WeakMap()
function nginxRangeAtLine(state, lineNumber, lineStart) {
  let ranges = nginxFoldCache.get(state)
  if (ranges === undefined) {
    ranges = computeNginxFoldRanges(state.doc.toString())
    nginxFoldCache.set(state, ranges)
  }
  return nginxFoldAtLine(ranges, lineNumber, lineStart)
}

const nginxFold = foldService.of((state, lineStart) => {
  const line = state.doc.lineAt(lineStart)
  return nginxRangeAtLine(state, line.number, lineStart) ?? null
})

/** Language extensions for nginx configuration files. */
export function createLanguage(language) {
  if (language !== 'nginx') return []
  return [nginxFold, nginxHighlight]
}
