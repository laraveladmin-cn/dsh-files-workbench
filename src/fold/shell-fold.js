/**
 * Pure shell block folding ranges (DOC-23 FR-92).
 *
 * A shell script folds its control structures: `if ... fi`, `for/while/until/
 * select ... done`, `case ... esac` and function bodies (`name() { ... }` /
 * `function name { ... }`). The scanner masks everything that is not shell
 * structure before pairing blocks: `#` comments, single/double quoted strings,
 * backtick/`$()`/`${}` substitutions and here-document bodies. Keywords only
 * count at the start of a command, so `grep if file` never opens a block.
 *
 * This is a lexical fold helper, not a POSIX shell parser: unusual syntax
 * simply produces fewer folds instead of wrong ones. Unit-tested in
 * test/shell-fold.test.mjs and used by the bundled shell language chunk.
 */

const SHELL_OPENERS = {
  if: 'if',
  for: 'loop',
  while: 'loop',
  until: 'loop',
  select: 'loop',
  case: 'case',
}

const SHELL_CLOSERS = {
  fi: 'if',
  done: 'loop',
  esac: 'case',
}

/**
 * Parse one here-document operator and delimiter starting at `index`
 * (pointing at the first `<`). Returns undefined when the operator is `<<<`
 * (a here-string, not a here-doc) or no delimiter follows.
 * @param {string} line - source line.
 * @param {number} index - index of the first `<`.
 * @returns {{ end: number, delimiter: string, stripTabs: boolean } | undefined}
 */
function parseHeredocOperator(line, index) {
  if (line.slice(index, index + 3) === '<<<') return undefined
  if (line.slice(index, index + 2) !== '<<') return undefined
  let cursor = index + 2
  let stripTabs = false
  if (line[cursor] === '-') {
    stripTabs = true
    cursor += 1
  }
  while (cursor < line.length && (line[cursor] === ' ' || line[cursor] === '\t')) cursor += 1
  if (cursor >= line.length) return undefined
  let delimiter = ''
  let quote = null
  while (cursor < line.length) {
    const ch = line[cursor]
    if (ch === '\\' && cursor + 1 < line.length && quote !== "'") {
      delimiter += line[cursor + 1]
      cursor += 2
      continue
    }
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
    if (/\s/.test(ch) || ch === ';' || ch === '|' || ch === '&' || ch === ')' || ch === '(' || ch === '<' || ch === '>') break
    delimiter += ch
    cursor += 1
  }
  if (delimiter === '') return undefined
  return { end: cursor, delimiter, stripTabs }
}

/**
 * Mask one shell line into structural characters only (length preserved).
 * Quotes, escapes, comments, substitutions and here-doc operators/body are
 * replaced by spaces. State is carried across lines for quotes, substitutions
 * and here-documents.
 * @param {string} line - source line.
 * @param {object} state - carried scanner state.
 * @returns {string} masked line of the same length.
 */
function maskShellLine(line, state) {
  const out = []
  let index = 0
  const pushSpace = count => {
    for (let at = 0; at < count; at += 1) out.push(' ')
  }
  if (state.heredoc !== null) {
    /* Inside a here-doc body: only the closing delimiter line is special. */
    const candidate = state.heredoc.stripTabs ? line.replace(/^\t+/, '') : line
    if (candidate.replace(/\r$/, '') === state.heredoc.delimiter) {
      state.heredoc = null
      if (state.heredocQueue.length > 0) state.heredoc = state.heredocQueue.shift()
    }
    return ' '.repeat(line.length)
  }
  while (index < line.length) {
    const ch = line[index]
    if (state.subst.length > 0) {
      const expected = state.subst[state.subst.length - 1]
      if (ch === '\\' && index + 1 < line.length) {
        pushSpace(2)
        index += 2
        continue
      }
      if (state.substQuote !== null) {
        if (ch === state.substQuote) state.substQuote = null
        pushSpace(1)
        index += 1
        continue
      }
      if (ch === "'" || ch === '"') {
        state.substQuote = ch
        pushSpace(1)
        index += 1
        continue
      }
      if (ch === expected) state.subst.pop()
      else if ((expected === ')' && ch === '(') || (expected === '}' && ch === '{')) state.subst.push(expected)
      else if (ch === '`' && expected === '`') state.subst.pop()
      pushSpace(1)
      index += 1
      continue
    }
    if (state.quote !== null) {
      if (state.quote === '"' && ch === '\\' && index + 1 < line.length) {
        pushSpace(2)
        index += 2
        continue
      }
      if (ch === state.quote) state.quote = null
      pushSpace(1)
      index += 1
      continue
    }
    if (ch === '\\' && index + 1 < line.length) {
      pushSpace(2)
      index += 2
      continue
    }
    if (ch === "'" || ch === '"') {
      state.quote = ch
      pushSpace(1)
      index += 1
      continue
    }
    if (ch === '`') {
      state.subst.push('`')
      pushSpace(1)
      index += 1
      continue
    }
    if (ch === '$' && (line[index + 1] === '(' || line[index + 1] === '{')) {
      const opener = line[index + 1]
      state.subst.push(opener === '(' ? ')' : '}')
      pushSpace(2)
      index += 2
      continue
    }
    if (ch === '#') {
      const previous = index === 0 ? '' : line[index - 1]
      if (previous === '' || /[\s;|&(]/.test(previous)) {
        pushSpace(line.length - index)
        break
      }
    }
    if (ch === '<' && line[index + 1] === '<') {
      if (line.slice(index, index + 3) === '<<<') {
        pushSpace(3)
        index += 3
        continue
      }
      const heredoc = parseHeredocOperator(line, index)
      if (heredoc !== undefined) {
        state.heredocQueue.push({ delimiter: heredoc.delimiter, stripTabs: heredoc.stripTabs })
        pushSpace(heredoc.end - index)
        index = heredoc.end
        continue
      }
    }
    out.push(ch)
    index += 1
  }
  /* A single-quoted string may span lines; a dangling here-doc operator at
   * line end arms the first queued here-doc for the next line. */
  if (state.heredoc === null && state.heredocQueue.length > 0 && state.quote === null) {
    state.heredoc = state.heredocQueue.shift()
  }
  return out.join('')
}

/**
 * Compute fold ranges for shell control blocks and function bodies.
 *
 * A range starts on the line after the opening keyword/header and ends at
 * the end of the closing line (`fi`/`done`/`esac`/`}`), so the opener line
 * stays visible. Single-line and empty blocks fold nothing; unmatched
 * openers/closers are ignored.
 *
 * @param {string} source - whole document text.
 * @param {object} [options] - optional limits.
 * @param {number} [options.maxRangeLength=2000000] - skip pathological ranges.
 * @returns {{ from: number, to: number, openLine: number, closeLine: number, kind: string }[]}
 */
export function computeShellFoldRanges(source, options = {}) {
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
  const state = { quote: null, subst: [], substQuote: null, heredoc: null, heredocQueue: [] }

  const closeAt = (index, kind) => {
    const open = stack[stack.length - 1]
    if (open === undefined || open.kind !== kind) return
    stack.pop()
    if (open.line >= index) return
    const from = starts[open.line + 1]
    const to = lineEnd(index)
    if (to <= from || to - from > maxRangeLength) return
    folds.push({ from, to, openLine: open.line + 1, closeLine: index + 1, kind })
  }

  for (let index = 0; index < lines.length; index += 1) {
    const masked = maskShellLine(lines[index], state)
    let index2 = 0
    let commandStart = true
    let pendingFunction = false
    while (index2 < masked.length) {
      const ch = masked[index2]
      if (ch === ' ' || ch === '\t' || ch === '\r') {
        index2 += 1
        continue
      }
      if (ch === '#' || ch === '\n') break
      if (ch === ';' || ch === '|' || ch === '&' || ch === '(' || ch === ')' || ch === '{' || ch === '}' || ch === '!') {
        if (ch === '{') {
          const func = [...stack].reverse().find(entry => entry.kind === 'function')
          if (func !== undefined && func.armed !== true) {
            func.armed = true
            func.depth = 1
          } else if (func !== undefined) {
            func.depth += 1
          }
        } else if (ch === '}') {
          const func = stack[stack.length - 1]
          if (func !== undefined && func.kind === 'function' && func.armed === true) {
            func.depth -= 1
            if (func.depth <= 0) closeAt(index, 'function')
          }
        }
        if (ch === ';' || ch === '|' || ch === '&' || ch === '(' || ch === '{' || ch === '}' || ch === '!') commandStart = true
        index2 += 1
        continue
      }
      const word = /^[A-Za-z_][A-Za-z0-9_]*/.exec(masked.slice(index2))
      if (word !== null) {
        const textWord = word[0]
        const rest = masked.slice(index2 + textWord.length)
        if (commandStart && textWord === 'function') {
          stack.push({ kind: 'function', line: index, armed: false, depth: 0 })
          pendingFunction = true
          commandStart = false
          index2 += textWord.length
          continue
        }
        if (commandStart && /^\s*\(\s*\)/.test(rest)) {
          /* `name() {` function header (no `function` keyword). */
          stack.push({ kind: 'function', line: index, armed: false, depth: 0 })
          pendingFunction = true
          const paren = /^(\s*\(\s*\))/.exec(rest)
          index2 += textWord.length + (paren === null ? 0 : paren[1].length)
          commandStart = true
          continue
        }
        if (commandStart && Object.prototype.hasOwnProperty.call(SHELL_OPENERS, textWord)) {
          stack.push({ kind: SHELL_OPENERS[textWord], line: index, armed: false, depth: 0 })
          commandStart = true
          index2 += textWord.length
          continue
        }
        if (commandStart && Object.prototype.hasOwnProperty.call(SHELL_CLOSERS, textWord)) {
          closeAt(index, SHELL_CLOSERS[textWord])
          commandStart = true
          index2 += textWord.length
          continue
        }
        if (commandStart && (textWord === 'then' || textWord === 'else' || textWord === 'elif' || textWord === 'do' || textWord === 'time')) {
          commandStart = true
          index2 += textWord.length
          continue
        }
        /* Inside a function, a bare `{` after `function name` arms the body. */
        if (pendingFunction && textWord !== '') {
          pendingFunction = false
        }
        commandStart = false
        index2 += textWord.length
        continue
      }
      if (ch === '=') {
        commandStart = false
        index2 += 1
        continue
      }
      /* Operators, redirections and other characters end command position. */
      commandStart = false
      index2 += 1
    }
  }
  folds.sort((left, right) => left.from - right.from || left.to - right.to)
  return folds
}

/**
 * The fold range serving one opening line, if that line opens a shell block.
 * @param {readonly { from: number, to: number, openLine: number }[]} ranges - computed ranges.
 * @param {number} lineNumber - 1-based CodeMirror line number.
 * @param {number} lineStart - line start offset.
 * @returns {{ from: number, to: number } | undefined}
 */
export function shellFoldAtLine(ranges, lineNumber, lineStart) {
  const hit = ranges.find(range => range.openLine === lineNumber && range.to > range.from && range.to > lineStart)
  return hit === undefined ? undefined : { from: hit.from, to: hit.to }
}
