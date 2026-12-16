/**
 * Pure nginx `{}` block folding + a thin nginx tokenizer (DOC-21 FR-83/FR-84).
 *
 * There is no official CodeMirror/Lezer nginx language package, so this module
 * is deliberately small:
 *
 * - `computeNginxFoldRanges` scans the document once with a stack, pairing
 *   every `{` with its `}`, and returns fold ranges that CodeMirror's
 *   `foldService` can serve. Directives that use a block without braces
 *   (`location /foo`, `if (...)`, `map $a $b`) get a fold that opens after
 *   the directive's `{`, so the block opener stays readable above the folded
 *   region.
 * - Comments (`# ...`), quoted strings (`"..."`/`'...'`) and the arguments of
 *   `location`/`if` regexes can contain braces; the scanner tracks those
 *   states so `{}` inside them never creates or closes a block.
 * - `nginxTokenize` is a lightweight line tokenizer (instruction name,
 *   keyword, variable, string, number/unit, regex, comment, punctuation) so
 *   the CodeMirror view can colour nginx beyond block folding.
 *
 * It is not an nginx parser: syntax errors are not reported and unclosed
 * blocks simply have no fold. Unit-tested in test/nginx-fold.test.mjs; also
 * used by the bundled CodeMirror nginx language chunk.
 */

/** Directives that contain a block when followed by `{` somewhere. */
const NGINX_BLOCK_DIRECTIVES = [
  'http', 'server', 'location', 'upstream', 'map', 'types', 'geo', 'events',
  'stream', 'mail', 'split_clients', 'limit_except', 'charset_map', 'match',
  'zone', 'server_zone', 'if', 'resolver_timeout',
]

/**
 * Mask the parts of one nginx line that are not structural characters:
 * `#` comments outside strings, quoted strings with backslash escapes, and
 * regex arguments (`~` / `~*` operators and their pattern token) so braces
 * inside a regex never push or pop the block stack. A double-quoted string
 * may continue onto the next line; a single-quoted string and a regex end at
 * the line. The mask keeps line length so offsets stay valid.
 * @param {string} line - source line.
 * @param {{ inQuote: string | null }} state - carried state.
 * @returns {{ text: string, state: { inQuote: string | null } }}
 */
function maskNginxLine(line, state) {
  const out = []
  let quote = state.inQuote
  let regexNext = false
  let index = 0
  const maskRegexToken = () => {
    while (index < line.length) {
      const c = line[index]
      if (c === '\\' && index + 1 < line.length) {
        out.push(' ', ' ')
        index += 2
        continue
      }
      /* A regex argument is one token: an unescaped whitespace or `;` ends
       * it; braces inside a regex token are ordinary characters. */
      if (/\s/.test(c) || c === ';') break
      out.push(' ')
      index += 1
    }
  }
  while (index < line.length) {
    const ch = line[index]
    if (quote !== null) {
      if (quote === '"' && ch === '\\' && index + 1 < line.length) {
        out.push(' ', ' ')
        index += 2
        continue
      }
      if ((quote === '"' && ch === '"') || (quote === "'" && ch === "'")) {
        quote = null
        out.push(' ')
        index += 1
        continue
      }
      out.push(' ')
      index += 1
      continue
    }
    if (regexNext) {
      if (/\s/.test(ch)) {
        out.push(ch)
        index += 1
        continue
      }
      regexNext = false
      /* A quoted regex is handled by the string branch (its braces are
       * masked there); do not consume the opening quote here. */
      if (ch !== '"' && ch !== "'") maskRegexToken()
      continue
    }
    if (ch === '#') {
      /* A `#` comment runs to the end of the line. */
      for (; index < line.length; index += 1) out.push(' ')
      break
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      out.push(' ')
      index += 1
      continue
    }
    if (ch === '~') {
      const previous = index === 0 ? '' : line[index - 1]
      if (previous === '' || /[\s(,;]/.test(previous)) {
        const starred = line[index + 1] === '*'
        out.push(' ', ...(starred ? [' '] : []))
        index += starred ? 2 : 1
        if (index >= line.length || /\s/.test(line[index])) {
          regexNext = true
        } else if (line[index] !== '"' && line[index] !== "'") {
          maskRegexToken()
        }
        continue
      }
    }
    out.push(ch)
    index += 1
  }
  /* An unclosed single-quoted string or regex does not swallow the next line. */
  if (quote === "'") quote = null
  return { text: out.join(''), state: { inQuote: quote } }
}

/**
 * Compute fold ranges for nginx `{}` blocks.
 *
 * A range starts on the line that opens the block and ends at the end of the
 * line that closes it, so the opener line stays readable above the folded
 * region. A block whose opener line ends with `{` (or a trailing comment after
 * `{`) folds from the end of the next line; if real statements follow the `{`
 * on the same line the closer still pairs with the block but the fold is
 * skipped when there is nothing left to hide. Single-line blocks
 * (`location / { return 200; }`) and empty blocks fold nothing.
 *
 * @param {string} source - whole document text (`\n`-separated).
 * @param {object} [options] - optional limits.
 * @param {number} [options.maxRangeLength=2000000] - skip pathological ranges.
 * @returns {{ from: number, to: number, openLine: number, closeLine: number }[]}
 */
export function computeNginxFoldRanges(source, options = {}) {
  const text = typeof source === 'string' ? source : ''
  const maxRangeLength = Number.isFinite(options.maxRangeLength) ? options.maxRangeLength : 2000000
  const lines = text.split('\n')
  const starts = new Array(lines.length)
  let offset = 0
  for (let index = 0; index < lines.length; index += 1) {
    starts[index] = offset
    offset += lines[index].length + 1
  }
  const lineEnd = index => starts[index] + lines[index].length
  const folds = []
  const stack = []
  let state = { inQuote: null }

  for (let index = 0; index < lines.length; index += 1) {
    const masked = maskNginxLine(lines[index], state)
    state = masked.state
    const code = masked.text

    for (let position = 0; position < code.length; position += 1) {
      const ch = code[position]
      if (ch === '{') {
        stack.push({ openLine: index, openPos: position })
      } else if (ch === '}') {
        const open = stack.pop()
        if (open === undefined) continue
        if (open.openLine === index) continue
        const from = open.openLine + 1 < lines.length ? starts[open.openLine + 1] : lineEnd(open.openLine)
        const to = lineEnd(index)
        if (to <= from || to - from > maxRangeLength) continue
        folds.push({
          from,
          to,
          openLine: open.openLine + 1,
          closeLine: index + 1,
        })
      }
    }
  }
  folds.sort((left, right) => left.from - right.from || left.to - right.to)
  return folds
}

/**
 * The fold range serving one opening line, if that line opens an nginx block.
 * @param {readonly { from: number, to: number, openLine: number }[]} ranges - computed ranges.
 * @param {number} lineNumber - 1-based CodeMirror line number.
 * @param {number} lineStart - line start offset.
 * @returns {{ from: number, to: number } | undefined}
 */
export function nginxFoldAtLine(ranges, lineNumber, lineStart) {
  const hit = ranges.find(range => range.openLine === lineNumber && range.to > range.from && range.to > lineStart)
  return hit === undefined ? undefined : { from: hit.from, to: hit.to }
}

/* ---------------------------------------------------------------- lexer */

const NGINX_KEYWORDS = new Set([
  'on', 'off', 'default', 'true', 'false', 'upstream', 'http', 'server',
  'location', 'types', 'geo', 'events', 'stream', 'mail', 'map',
  'limit_except', 'if', 'else', 'set', 'return', 'break', 'rewrite',
  'allow', 'deny', 'internal', 'ssl', 'include', 'root', 'alias', 'index',
  'expires', 'listen', 'server_name', 'error_page', 'add_header',
  'rewrite', 'try_files', 'always',
])

const NGINX_NUMBER = /^[0-9]+(?:\.[0-9]+)?[a-zA-Z]*/
const NGINX_VARIABLE = /^\$(?:\{([A-Za-z_][A-Za-z0-9_]*)\}|([A-Za-z_][A-Za-z0-9_]*))/
const NGINX_WORD = /^[A-Za-z_][A-Za-z0-9_-]*/

/**
 * Tokenize one nginx line into typed segments. The tokenizer is intentionally
 * lexical only: it colours comments, strings, variables, numbers/units,
 * regexes (`~`, `~*`), the instruction name, keywords, `include` paths and
 * punctuation. Unknown text stays `plain`.
 *
 * @param {string} line - source line.
 * @param {{ inQuote: string | null, statementStart: boolean, lastDirective?: string }} state - carried state.
 * @returns {{ segments: { text: string, cls: string }[], state: object }}
 */
export function nginxTokenizeLine(line, state = { inQuote: null, statementStart: true }) {
  const segments = []
  const push = (text, cls = 'plain') => {
    if (text === '') return
    const last = segments[segments.length - 1]
    if (last !== undefined && last.cls === cls) last.text += text
    else segments.push({ text, cls })
  }
  let index = 0
  let quote = state.inQuote
  let statementStart = state.statementStart
  let lastDirective = typeof state.lastDirective === 'string' ? state.lastDirective : ''
  let afterRegexTilde = false

  while (index < line.length) {
    const ch = line[index]
    if (quote !== null) {
      if (quote === '"' && ch === '\\' && index + 1 < line.length) {
        push(line.slice(index, index + 2), 'escape')
        index += 2
        continue
      }
      if (ch === quote) {
        push(ch, 'quote')
        quote = null
        index += 1
        continue
      }
      if (ch === '$') {
        const match = NGINX_VARIABLE.exec(line.slice(index))
        if (match !== null) {
          push(match[0], 'variable')
          index += match[0].length
          continue
        }
      }
      push(ch, 'string')
      index += 1
      continue
    }
    if (afterRegexTilde) {
      if (/\s/.test(ch)) {
        push(ch, 'plain')
        index += 1
        continue
      }
      afterRegexTilde = false
      if (ch === '"' || ch === "'") continue
      const end = findRegexEnd(line, index)
      push(line.slice(index, end), 'regex')
      index = end
      continue
    }
    if (ch === '#') {
      push(line.slice(index), 'comment')
      break
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      push(ch, 'quote')
      index += 1
      continue
    }
    if (ch === '$') {
      const match = NGINX_VARIABLE.exec(line.slice(index))
      if (match !== null) {
        push(match[0], 'variable')
        index += match[0].length
        continue
      }
      push(ch, 'plain')
      index += 1
      continue
    }
    if (ch === '~') {
      const previous = index === 0 ? '' : line[index - 1]
      const boundary = previous === '' || /[\s(,;]/.test(previous)
      if (boundary) {
        if (line[index + 1] === '*') {
          push('~*', 'operator')
          index += 2
        } else {
          push('~', 'operator')
          index += 1
        }
        afterRegexTilde = true
        continue
      }
    }
    if (lastDirective === 'include' && (ch === '/' || ch === '*' || ch === '.')) {
      let end = index
      while (end < line.length && !/\s/.test(line[end]) && line[end] !== ';') end += 1
      push(line.slice(index, end), 'path')
      index = end
      continue
    }
    if (ch === ';' || ch === '{' || ch === '}') {
      push(ch, 'punctuation')
      statementStart = true
      lastDirective = ''
      index += 1
      continue
    }
    if (ch === '(' || ch === ')' || ch === '[' || ch === ']') {
      push(ch, 'punctuation')
      index += 1
      continue
    }
    if (/\s/.test(ch)) {
      push(ch, 'plain')
      index += 1
      continue
    }
    if (/[0-9]/.test(ch)) {
      const number = NGINX_NUMBER.exec(line.slice(index))
      push(number[0], 'number')
      index += number[0].length
      statementStart = false
      continue
    }
    const word = NGINX_WORD.exec(line.slice(index))
    if (word !== null) {
      const text = word[0]
      const lower = text.toLowerCase()
      if (statementStart && NGINX_KEYWORDS.has(lower)) {
        push(text, 'directive')
        lastDirective = lower
      } else if (statementStart && /^[a-z_][a-z0-9_]*$/.test(lower)) {
        push(text, 'directive')
        lastDirective = lower
      } else if (lastDirective === 'include') {
        push(text, 'path')
      } else if (NGINX_KEYWORDS.has(lower)) {
        push(text, 'keyword')
      } else {
        push(text, 'plain')
      }
      index += text.length
      statementStart = false
      continue
    }
    push(ch, 'plain')
    index += 1
  }
  /* A single-quoted string does not swallow the next line. */
  if (quote === "'") quote = null
  return { segments, state: { inQuote: quote, statementStart, lastDirective } }
}

/**
 * End of a regex argument starting at `start`: an unescaped whitespace, `;`,
 * `{` or `}` ends the argument; a backslash escapes the next character
 * (including a brace inside a regex such as `\{`).
 */
function findRegexEnd(line, start) {
  let index = start
  while (index < line.length) {
    const ch = line[index]
    if (ch === '\\' && index + 1 < line.length) {
      index += 2
      continue
    }
    if (/\s/.test(ch) || ch === ';') break
    index += 1
  }
  return index
}

/**
 * Tokenize a whole document line by line, carrying string and statement
 * state across lines (safe against a missing terminator).
 * @param {string} text - document source.
 * @returns {{ line: number, text: string, segments: { text: string, cls: string }[] }[]}
 */
export function nginxTokenize(text) {
  const source = typeof text === 'string' ? text : ''
  const lines = source.split('\n')
  let state = { inQuote: null, statementStart: true, lastDirective: '' }
  const rows = []
  for (let index = 0; index < lines.length; index += 1) {
    const result = nginxTokenizeLine(lines[index], state)
    state = result.state
    rows.push({ line: index + 1, text: lines[index], segments: result.segments })
  }
  return rows
}

/** Exported for tests/documentation of the block-directive set. */
export { NGINX_BLOCK_DIRECTIVES }
