/**
 * Pure Git config syntax helpers (DOC-24 FR-96 / FR-97).
 *
 * There is no first-class Shiki/CodeMirror "gitconfig" grammar in the
 * supported versions and the host's `ini` grammar cannot be loaded into the
 * plugin's CodeMirror chunk, so this module provides:
 *
 * - `gitconfigTokenize` / `gitconfigTokenizeLine`: a thin Git config lexer
 *   (sections `[section]` / `[section "sub"]`, key/value, `#`/`;` comments,
 *   quotes/escapes, line continuation, URLs, refspecs, booleans, numbers);
 * - `computeGitconfigFoldRanges`: fold a `[section]` to the line before the
 *   next section header (P1), without mistaking a `[` inside a value or
 *   quoted subsection for a header.
 *
 * It is not a full Git config semantic parser (no write, no include
 * resolution, no value type checking). Unit-tested in
 * test/gitconfig-fold.test.mjs; used by the bundled gitconfig chunk.
 */

/** Split a document into lines and their start offsets. */
function lineIndex(text) {
  const lines = text.split('\n')
  const starts = new Array(lines.length)
  let offset = 0
  for (let index = 0; index < lines.length; index += 1) {
    starts[index] = offset
    offset += lines[index].length + 1
  }
  return { lines, starts }
}

/** The index of the `]` closing a section header, skipping quoted text. */
function sectionHeaderEnd(line) {
  let index = 0
  let quote = null
  while (index < line.length) {
    const ch = line[index]
    if (quote !== null) {
      if (ch === '\\' && index + 1 < line.length) {
        index += 2
        continue
      }
      if (ch === quote) quote = null
      index += 1
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      index += 1
      continue
    }
    if (ch === ']') return index
    if (ch === '#' || ch === ';') return -1
    index += 1
  }
  return -1
}

/** Whether a source line is a section header (`[section]` / `[section "sub"]`). */
function isSectionHeader(line) {
  if (!/^\s*\[/.test(line)) return false
  return sectionHeaderEnd(line) > line.indexOf('[')
}

/** Whether a line ends with an unescaped continuation backslash. */
function endsWithContinuation(line) {
  const trimmed = line.trimEnd()
  if (!trimmed.endsWith('\\')) return false
  let count = 0
  for (let index = trimmed.length - 1; index >= 0 && trimmed[index] === '\\'; index -= 1) count += 1
  return count % 2 === 1
}

/**
 * Compute section fold ranges for a Git config document.
 * @param {string} source - whole document text.
 * @param {object} [options] - optional limits.
 * @param {number} [options.maxRangeLength=2000000] - skip pathological ranges.
 * @returns {{ from: number, to: number, openLine: number, closeLine: number }[]}
 */
export function computeGitconfigFoldRanges(source, options = {}) {
  const text = typeof source === 'string' ? source : ''
  const maxRangeLength = Number.isFinite(options.maxRangeLength) ? options.maxRangeLength : 2000000
  const { lines, starts } = lineIndex(text)
  const lineEnd = index => starts[index] + lines[index].length
  const headers = []
  let continued = false
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    if (continued) {
      continued = endsWithContinuation(line)
      continue
    }
    if (/^\s*[#;]/.test(line)) continue
    if (isSectionHeader(line)) headers.push(index)
    continued = endsWithContinuation(line)
  }
  const folds = []
  for (let position = 0; position < headers.length; position += 1) {
    const header = headers[position]
    const next = position + 1 < headers.length ? headers[position + 1] : lines.length
    const bodyFirst = header + 1
    const bodyLast = next - 1
    if (bodyFirst >= next || bodyLast < bodyFirst) continue
    const from = starts[bodyFirst]
    const to = lineEnd(bodyLast)
    if (to <= from || to - from > maxRangeLength) continue
    folds.push({ from, to, openLine: header + 1, closeLine: bodyLast + 1 })
  }
  return folds
}

/**
 * The fold range serving one section header line.
 * @param {readonly { from: number, to: number, openLine: number }[]} ranges - computed ranges.
 * @param {number} lineNumber - 1-based CodeMirror line number.
 * @param {number} lineStart - line start offset.
 * @returns {{ from: number, to: number } | undefined}
 */
export function gitconfigFoldAtLine(ranges, lineNumber, lineStart) {
  const hit = ranges.find(range => range.openLine === lineNumber && range.to > range.from && range.to > lineStart)
  return hit === undefined ? undefined : { from: hit.from, to: hit.to }
}

/* --------------------------------------------------------------- lexer */

const URL_TOKEN = /^(?:[a-z][a-z0-9+.-]*:\/\/|[^@\s]+@[^:\s]+:|ssh:\/\/|file:\/\/)/i
const REFSPEC_TOKEN = /^[+]?(?:refs\/|HEAD(?::|$)|[^:\s]+:[^:\s]+)/
const PATH_TOKEN = /^(?:~\/|\.\/|\.\.\/|\/)/

/**
 * Tokenize one Git config line.
 * @param {string} line - source line.
 * @param {{ continued: boolean }} state - carried state.
 * @returns {{ segments: { text: string, cls: string }[], state: { continued: boolean } }}
 */
export function gitconfigTokenizeLine(line, state = { continued: false }) {
  const segments = []
  const push = (text, cls = 'plain') => {
    if (text === '') return
    const last = segments[segments.length - 1]
    if (last !== undefined && last.cls === cls) last.text += text
    else segments.push({ text, cls })
  }
  const trimmed = line.trimStart()
  const leading = line.slice(0, line.length - trimmed.length)
  if (leading !== '') push(leading, 'plain')

  if (state.continued === true) {
    const nextState = { continued: endsWithContinuation(line) }
    tokenizeGitconfigValue(trimmed, push)
    return { segments, state: nextState }
  }
  if (/^[#;]/.test(trimmed)) {
    push(trimmed, 'comment')
    return { segments, state: { continued: false } }
  }
  if (trimmed.startsWith('[')) {
    const end = sectionHeaderEnd(trimmed)
    if (end > 0) {
      const inside = trimmed.slice(1, end)
      push('[', 'punctuation')
      let rest = inside
      const gap = rest.match(/^\s*/)
      if (gap !== null && gap[0] !== '') {
        push(gap[0], 'plain')
        rest = rest.slice(gap[0].length)
      }
      const name = rest.match(/^[^\s"']+/)
      if (name !== null) {
        push(name[0], 'section')
        rest = rest.slice(name[0].length)
      }
      while (rest !== '') {
        const quote = rest.match(/^(\s*)(["'])/)
        if (quote === null) {
          push(rest, 'plain')
          break
        }
        push(quote[1], 'plain')
        push(quote[2], 'quote')
        let index = quote[0].length
        let content = ''
        while (index < rest.length && rest[index] !== quote[2]) {
          if (rest[index] === '\\' && index + 1 < rest.length) {
            content += rest.slice(index, index + 2)
            index += 2
            continue
          }
          content += rest[index]
          index += 1
        }
        push(content, 'subsection')
        if (index < rest.length) {
          push(rest[index], 'quote')
          index += 1
        }
        rest = rest.slice(index)
      }
      push(']', 'punctuation')
      const after = trimmed.slice(end + 1)
      if (after !== '') {
        if (/^\s*[#;]/.test(after)) push(after, 'comment')
        else push(after, 'plain')
      }
      return { segments, state: { continued: false } }
    }
  }
  /* key = value */
  let equals = -1
  let quote = null
  for (let index = 0; index < trimmed.length; index += 1) {
    const ch = trimmed[index]
    if (quote !== null) {
      if (ch === quote) quote = null
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      continue
    }
    if (ch === '=') {
      equals = index
      break
    }
  }
  if (equals < 0) {
    /* A key without a value is legal in Git config. */
    const commentAt = trimmed.search(/[#;]/)
    if (/^[#;]/.test(trimmed)) {
      push(trimmed, 'comment')
      return { segments, state: { continued: false } }
    }
    const keyText = (commentAt >= 0 ? trimmed.slice(0, commentAt) : trimmed).replace(/\s+$/, '')
    if (keyText !== '') push(keyText, 'property')
    if (commentAt >= 0) {
      if (commentAt > keyText.length) push(trimmed.slice(keyText.length, commentAt), 'plain')
      push(trimmed.slice(commentAt), 'comment')
    }
    return { segments, state: { continued: false } }
  }
  const keyPart = trimmed.slice(0, equals)
  const key = keyPart.replace(/\s+$/, '')
  if (key !== '') push(key, 'property')
  if (keyPart.length > key.length) push(keyPart.slice(key.length), 'plain')
  push('=', 'operator')
  const value = trimmed.slice(equals + 1)
  const nextState = { continued: endsWithContinuation(value) }
  tokenizeGitconfigValue(value, push, nextState.continued)
  return { segments, state: nextState }
}

/** Tokenize the value part of one Git config line. */
function tokenizeGitconfigValue(value, push, continued = false) {
  let index = 0
  while (index < value.length) {
    const ch = value[index]
    if (/\s/.test(ch)) {
      push(ch, 'plain')
      index += 1
      continue
    }
    if (ch === '#' || ch === ';') {
      push(value.slice(index), 'comment')
      return
    }
    if (ch === '\\') {
      if (index + 1 < value.length) {
        push(value.slice(index, index + 2), 'escape')
        index += 2
      } else {
        push(ch, 'escape')
        index += 1
      }
      continue
    }
    if (ch === '"' || ch === "'") {
      push(ch, 'quote')
      index += 1
      let content = ''
      while (index < value.length && value[index] !== ch) {
        if (value[index] === '\\' && index + 1 < value.length) {
          if (content !== '') {
            push(content, 'string')
            content = ''
          }
          push(value.slice(index, index + 2), 'escape')
          index += 2
          continue
        }
        content += value[index]
        index += 1
      }
      if (content !== '') push(content, 'string')
      if (index < value.length) {
        push(value[index], 'quote')
        index += 1
      }
      continue
    }
    let end = index
    while (end < value.length) {
      const c = value[end]
      if (/\s/.test(c) || c === '"' || c === "'" || c === '\\') break
      if ((c === '#' || c === ';') && (end === index || /\s/.test(value[end - 1]))) break
      end += 1
    }
    const token = value.slice(index, end)
    let cls = 'string'
    if (URL_TOKEN.test(token)) cls = 'url'
    else if (REFSPEC_TOKEN.test(token)) cls = 'refspec'
    else if (PATH_TOKEN.test(token)) cls = 'path'
    else if (/^(?:true|false|yes|no|on|off)$/i.test(token)) cls = 'boolean'
    else if (/^-?\d+$/.test(token)) cls = 'number'
    push(token, cls)
    index = end
  }
  if (continued === true) push('', 'plain')
}

/** Tokenize a whole Git config document line by line. */
export function gitconfigTokenize(text) {
  const source = typeof text === 'string' ? text : ''
  const lines = source.split('\n')
  let state = { continued: false }
  const rows = []
  for (let index = 0; index < lines.length; index += 1) {
    const result = gitconfigTokenizeLine(lines[index], state)
    state = result.state
    rows.push({ line: index + 1, text: lines[index], segments: result.segments })
  }
  return rows
}
