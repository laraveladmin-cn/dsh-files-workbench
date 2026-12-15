/** Blade template support: PHP/HTML base plus Blade block-directive folding and token marks. */
import { Decoration, ViewPlugin } from '@codemirror/view'
import { foldService } from '@codemirror/language'
import { php } from '@codemirror/lang-php'
import { computeBladeFoldRanges, bladeFoldAtLine } from '../blade-fold.js'

/** Decorate Blade directives and {{ }}/{!! !!} echoes in the visible viewport. */
function bladeDecorations(view) {
  const ranges = []
  for (const { from, to } of view.visibleRanges) {
    const text = view.state.sliceDoc(from, to)
    const pattern = /\{\{[\s\S]*?\}\}|\{!![\s\S]*?!!\}|@[A-Za-z_][A-Za-z0-9_]*/g
    let match
    while ((match = pattern.exec(text)) !== null) {
      if (match[0].length === 0) continue
      const start = from + match.index
      const end = start + match[0].length
      const cls = match[0].startsWith('@') ? 'dsh-fw-blade-directive' : 'dsh-fw-blade-echo'
      ranges.push(Decoration.mark({ class: cls }).range(start, end))
    }
  }
  ranges.sort((left, right) => left.from - right.from || left.to - right.to)
  return Decoration.set(ranges, true)
}

const bladeHighlight = ViewPlugin.fromClass(class {
  constructor(view) { this.decorations = bladeDecorations(view) }
  update(update) {
    if (update.docChanged || update.viewportChanged) this.decorations = bladeDecorations(update.view)
  }
}, { decorations: plugin => plugin.decorations })

const bladeCache = new WeakMap()
function bladeRangeAtLine(state, lineNumber, lineStart) {
  let ranges = bladeCache.get(state)
  if (ranges === undefined) {
    ranges = computeBladeFoldRanges(state.doc.toString())
    bladeCache.set(state, ranges)
  }
  return bladeFoldAtLine(ranges, lineNumber, lineStart)
}
const bladeFold = foldService.of((state, lineStart) => {
  const line = state.doc.lineAt(lineStart)
  return bladeRangeAtLine(state, line.number, lineStart) ?? null
})

/** Language extensions for Blade templates. */
export function createLanguage(language) {
  if (language !== 'blade') return []
  return [php(), bladeFold, bladeHighlight]
}
