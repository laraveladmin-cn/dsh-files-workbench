/**
 * Supplemental Dockerfile ranges (DOC-22 FR-87): `$VAR`/`${VAR}` variables,
 * `--flag` arguments and heredoc bodies. The base Dockerfile grammar is the
 * official CodeMirror legacy `dockerfile` mode (mode/dockerfile.js, MIT);
 * this thin helper adds the token classes that mode does not distinguish.
 * Pure text in, ranges out; unit-tested in test/dockerfile.test.mjs.
 */

const VARIABLE = /\$(?:\{[A-Za-z_][A-Za-z0-9_]*\}|[A-Za-z_][A-Za-z0-9_]*)/y
const FLAG = /--[A-Za-z0-9][A-Za-z0-9-]*/y

/** Parse a heredoc operator (`<<EOF`, `<<'EOF'`, `<<-EOF`) at `index`. */
function parseHeredoc(line, index) {
  if (line.slice(index, index + 2) !== '<<') return undefined
  if (line[index + 2] === '<') return undefined
  let cursor = index + 2
  let stripTabs = false
  if (line[cursor] === '-') {
    stripTabs = true
    cursor += 1
  }
  while (cursor < line.length && /\s/.test(line[cursor])) cursor += 1
  if (cursor >= line.length) return undefined
  let delimiter = ''
  let quote = null
  while (cursor < line.length) {
    const ch = line[cursor]
    if (quote === null && /\s/.test(ch)) break
    if (quote === null && (ch === "'" || ch === '"')) {
      quote = ch
      cursor += 1
      continue
    }
    if (quote !== null) {
      if (ch === quote) {
        quote = null
        cursor += 1
        continue
      }
      delimiter += ch
      cursor += 1
      continue
    }
    delimiter += ch
    cursor += 1
  }
  if (delimiter === '') return undefined
  return { end: cursor, delimiter, stripTabs }
}

/**
 * Supplemental ranges for one Dockerfile document.
 * @param {string} source - whole document text.
 * @returns {{ from: number, to: number, cls: 'variable'|'flag'|'heredoc' }[]}
 */
export function dockerfileSupplementRanges(source) {
  const text = typeof source === 'string' ? source : ''
  const lines = text.split('\n')
  const starts = new Array(lines.length)
  let offset = 0
  for (let index = 0; index < lines.length; index += 1) {
    starts[index] = offset
    offset += lines[index].length + 1
  }
  const ranges = []
  let heredocs = []
  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex]
    const base = starts[lineIndex]
    if (heredocs.length > 0) {
      const current = heredocs[0]
      const candidate = current.stripTabs ? line.replace(/^\t+/, '') : line
      const closing = candidate.replace(/\r$/, '') === current.delimiter
      ranges.push({ from: base, to: base + line.length, cls: 'heredoc' })
      if (closing) heredocs.shift()
      continue
    }
    const scan = scanDockerfileLine(line)
    for (const range of scan.ranges) {
      ranges.push({ from: base + range.from, to: base + range.to, cls: range.cls })
    }
    if (scan.heredocs.length > 0) heredocs = scan.heredocs
  }
  ranges.sort((left, right) => left.from - right.from || left.to - right.to)
  return ranges
}

/**
 * The heredoc operators opened by one Dockerfile line. Used by the
 * heredoc-aware stream parser so heredoc bodies are not tokenized as
 * instructions (DOC-22 FR-87). Scans only the line, not the whole document.
 * @param {string} line - one source line without the newline.
 * @returns {{ delimiter: string, stripTabs: boolean }[]}
 */
export function dockerfileHeredocOpeners(line) {
  const text = typeof line === 'string' ? line : ''
  return scanDockerfileLine(text).heredocs
}

/** Scan one line for variable/flag/heredoc ranges (offsets relative to line). */
function scanDockerfileLine(line) {
  const ranges = []
  const heredocs = []
  if (/^\s*#/.test(line)) return { ranges, heredocs }
  let index = 0
  let quote = null
  while (index < line.length) {
    const ch = line[index]
    if (quote !== null) {
      if (ch === quote) quote = null
      index += 1
      continue
    }
    if (ch === '#' && (index === 0 || /\s/.test(line[index - 1]))) break
    if (ch === "'" || ch === '"') {
      quote = ch
      index += 1
      continue
    }
    if (ch === '\\' && index + 1 < line.length) {
      index += 2
      continue
    }
    if (ch === '$') {
      VARIABLE.lastIndex = index
      const match = VARIABLE.exec(line)
      if (match !== null) {
        ranges.push({ from: index, to: index + match[0].length, cls: 'variable' })
        index += match[0].length
        continue
      }
    }
    if (ch === '-' && line[index + 1] === '-' && (index === 0 || /\s/.test(line[index - 1]))) {
      FLAG.lastIndex = index
      const match = FLAG.exec(line)
      if (match !== null) {
        ranges.push({ from: index, to: index + match[0].length, cls: 'flag' })
        index += match[0].length
        continue
      }
    }
    if (ch === '<' && line[index + 1] === '<') {
      const op = parseHeredoc(line, index)
      if (op !== undefined) {
        ranges.push({ from: index, to: op.end, cls: 'heredoc' })
        heredocs.push({ delimiter: op.delimiter, stripTabs: op.stripTabs })
        index = op.end
        continue
      }
    }
    index += 1
  }
  return { ranges, heredocs }
}
