/**
 * Dockerfile support (DOC-22): the official CodeMirror legacy `dockerfile`
 * mode (MIT: instructions, comments, strings, AS, exec form, continuations)
 * plus a thin viewport decoration for `$VAR`/`${VAR}`, `--flag` and heredoc
 * ranges. No folding: the StreamLanguage has no syntax tree and DOC-22 keeps
 * folding as P1 - no inaccurate stage/brace folding is invented here.
 */
import { Decoration, ViewPlugin } from '@codemirror/view'
import { StreamLanguage, StringStream } from '@codemirror/language'
import { dockerFile } from '@codemirror/legacy-modes/mode/dockerfile'
import { dockerfileHeredocOpeners, dockerfileSupplementRanges } from '../dockerfile-lex.js'

const SUPPLEMENT_CLASS = {
  variable: 'dsh-fw-dockerfile-variable',
  flag: 'dsh-fw-dockerfile-flag',
  heredoc: 'dsh-fw-dockerfile-heredoc',
}

const dockerfileSupplementCache = new WeakMap()
function dockerfileSupplementOf(state) {
  let ranges = dockerfileSupplementCache.get(state)
  if (ranges === undefined) {
    ranges = dockerfileSupplementRanges(state.doc.toString())
    dockerfileSupplementCache.set(state, ranges)
  }
  return ranges
}

function dockerfileDecorations(view) {
  const ranges = []
  const all = dockerfileSupplementOf(view.state)
  for (const { from, to } of view.visibleRanges) {
    for (const range of all) {
      if (range.to <= from || range.from >= to) continue
      const start = Math.max(range.from, from)
      const end = Math.min(range.to, to)
      if (end <= start) continue
      ranges.push(Decoration.mark({ class: SUPPLEMENT_CLASS[range.cls] }).range(start, end))
    }
  }
  ranges.sort((left, right) => left.from - right.from || left.to - right.to)
  return Decoration.set(ranges, true)
}

const dockerfileHighlight = ViewPlugin.fromClass(class {
  constructor(view) { this.decorations = dockerfileDecorations(view) }
  update(update) {
    if (update.docChanged || update.viewportChanged) this.decorations = dockerfileDecorations(update.view)
  }
}, { decorations: plugin => plugin.decorations })

/**
 * Heredoc-aware wrapper around the official legacy Dockerfile mode. The
 * legacy stream parser has no heredoc state, so a line inside a heredoc that
 * begins with `FROM`/`RUN` would otherwise be highlighted as an instruction
 * (DOC-22 FR-87). This wrapper tracks the heredoc body lines and returns no
 * tokens for them; the body is still coloured by the supplement decoration.
 */
export const dockerfileStreamParser = {
  name: dockerFile.name,
  languageData: dockerFile.languageData,
  mergeTokens: dockerFile.mergeTokens,
  startState() {
    return { inner: dockerFile.startState(), heredocs: [], pendingHeredocs: [] }
  },
  copyState(state) {
    return {
      inner: dockerFile.copyState(state.inner),
      heredocs: state.heredocs.map(item => ({ delimiter: item.delimiter, stripTabs: item.stripTabs })),
      pendingHeredocs: state.pendingHeredocs.map(item => ({ delimiter: item.delimiter, stripTabs: item.stripTabs })),
    }
  },
  token(stream, state) {
    if (state.heredocs.length > 0) {
      const current = state.heredocs[0]
      const candidate = current.stripTabs ? stream.string.replace(/^\t+/, '') : stream.string
      const closing = candidate.replace(/\r$/, '') === current.delimiter
      stream.skipToEnd()
      if (closing) state.heredocs.shift()
      return null
    }
    if (stream.sol()) {
      const stateName = state.inner?.state
      state.pendingHeredocs = stateName === 'start' || stateName === 'arguments'
        ? dockerfileHeredocOpeners(stream.string)
        : []
    }
    const token = dockerFile.token(stream, state.inner)
    if (stream.eol() && state.pendingHeredocs.length > 0) {
      state.heredocs = state.pendingHeredocs
      state.pendingHeredocs = []
    }
    return token
  },
  indent(state, textAfter) {
    return typeof dockerFile.indent === 'function' ? dockerFile.indent(state.inner, textAfter) : null
  },
}

/**
 * Tokenize a whole Dockerfile into per-line, non-overlapping segments. This
 * uses the same official legacy grammar + supplement ranges as the CodeMirror
 * chunk so the host's native text preview can render Dockerfile highlighting
 * without a second tokenizer. Pure text in, plain objects out.
 * @param {string} source - whole document text.
 * @returns {{ lines: { text: string, tokens: { text: string, kind: string | null }[] }[] }}
 */
export function tokenizeDockerfile(source) {
  const text = typeof source === 'string' ? source : ''
  const lines = text.split('\n')
  const starts = new Array(lines.length)
  let offset = 0
  for (let index = 0; index < lines.length; index += 1) {
    starts[index] = offset
    offset += lines[index].length + 1
  }
  const supplements = dockerfileSupplementRanges(text)
  let supplementIndex = 0
  const state = dockerfileStreamParser.startState()
  const out = []
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex]
    const base = starts[lineIndex]
    const stream = new StringStream(line, 4, 2)
    const pieces = []
    let guard = 0
    while (!stream.eol() && guard < 20000) {
      guard += 1
      stream.start = stream.pos
      let token = null
      for (let attempt = 0; attempt < 10; attempt += 1) {
        token = dockerfileStreamParser.token(stream, state)
        if (stream.pos > stream.start) break
      }
      if (stream.pos <= stream.start) {
        if (stream.pos < line.length) stream.next()
        if (stream.pos <= stream.start) break
        token = null
      }
      const kind = token === 'keyword' || token === 'comment' || token === 'string' || token === 'number' || token === 'error'
        ? token
        : null
      pieces.push({ from: stream.start, to: stream.pos, kind })
    }
    const supplementsHere = []
    while (supplementIndex < supplements.length && supplements[supplementIndex].from < base + line.length + 1) {
      const range = supplements[supplementIndex]
      supplementIndex += 1
      if (range.to <= base) continue
      supplementsHere.push({
        from: Math.max(0, range.from - base),
        to: Math.min(line.length, range.to - base),
        kind: range.cls,
      })
    }
    const boundaries = new Set([0, line.length])
    for (const piece of pieces) {
      boundaries.add(Math.max(0, Math.min(line.length, piece.from)))
      boundaries.add(Math.max(0, Math.min(line.length, piece.to)))
    }
    for (const range of supplementsHere) {
      boundaries.add(range.from)
      boundaries.add(range.to)
    }
    const points = [...boundaries].filter(value => value >= 0 && value <= line.length).sort((left, right) => left - right)
    const tokens = []
    for (let index = 0; index < points.length - 1; index += 1) {
      const from = points[index]
      const to = points[index + 1]
      if (to <= from) continue
      const supplement = supplementsHere.find(range => range.from <= from && range.to >= to)
      const piece = pieces.find(item => item.from <= from && item.to >= to)
      const kind = supplement !== undefined ? supplement.kind : (piece !== undefined ? piece.kind : null)
      const segment = line.slice(from, to)
      const last = tokens[tokens.length - 1]
      if (last !== undefined && last.kind === kind) last.text += segment
      else tokens.push({ text: segment, kind })
    }
    out.push({ text: line, tokens })
  }
  return { lines: out }
}

/** Language extensions for Dockerfile / Dockerfile.* / Containerfile. */
export function createLanguage(language) {
  if (language !== 'dockerfile') return []
  return [StreamLanguage.define(dockerfileStreamParser), dockerfileHighlight]
}
