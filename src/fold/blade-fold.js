/**
 * Pure Blade block-directive folding ranges (DOC-17 FR-70).
 *
 * A Blade template is HTML + PHP + Blade directives. CodeMirror has no official
 * Blade grammar; `lang-php` already folds HTML/PHP and this module adds the
 * directive blocks Blade itself introduces. The rule is deliberately small:
 * recognise block directives at the start of a source line (after optional
 * whitespace), ignore Blade comments, strings and `@verbatim`, pair an opener
 * with its closer on a stack, and return the fold ranges CodeMirror's
 * foldService can serve.
 *
 * It is not a Blade parser: inline directives, custom directives and dynamic
 * Blade constructs are outside the contract. Unit-tested in
 * test/code-fold-model.test.mjs and used by the bundled CodeMirror entry.
 */

const OPEN_TO_CLOSE = {
  if: ['endif'],
  unless: ['endunless'],
  isset: ['endisset'],
  empty: ['endempty'],
  auth: ['endauth'],
  guest: ['endguest'],
  can: ['endcan'],
  cannot: ['endcannot'],
  canany: ['endcanany'],
  error: ['enderror'],
  env: ['endenv'],
  production: ['endproduction'],
  once: ['endonce'],
  for: ['endfor'],
  foreach: ['endforeach'],
  forelse: ['endforelse'],
  while: ['endwhile'],
  switch: ['endswitch'],
  section: ['endsection', 'show', 'stop'],
  push: ['endpush'],
  prepend: ['endprepend'],
  slot: ['endslot'],
  component: ['endcomponent'],
  php: ['endphp'],
  verbatim: ['endverbatim'],
}

const CLOSERS = new Map()
for (const [open, closes] of Object.entries(OPEN_TO_CLOSE)) {
  for (const close of closes) CLOSERS.set(close, open)
}

/** Directives that separate parts of an open block and never fold themselves. */
const SEPARATORS = new Set(['else', 'elseif', 'case', 'default', 'break', 'continue'])

/**
 * Remove Blade comment spans from one line, carrying the state across lines.
 * @param {string} line - source line text.
 * @param {boolean} inComment - whether the previous line ended inside `{{-- --}}`.
 * @returns {{ text: string, inComment: boolean }} masked line and the new state.
 */
function maskComments(line, inComment) {
  let state = inComment
  let out = ''
  let index = 0
  while (index < line.length) {
    if (state) {
      const end = line.indexOf('--}}', index)
      if (end < 0) {
        out += ' '.repeat(line.length - index)
        index = line.length
      } else {
        out += ' '.repeat(end + 4 - index)
        index = end + 4
        state = false
      }
    } else {
      const start = line.indexOf('{{--', index)
      if (start < 0) {
        out += line.slice(index)
        index = line.length
      } else {
        out += line.slice(index, start)
        index = start
        state = true
      }
    }
  }
  return { text: out, inComment: state }
}

/**
 * The directive token at the start of one masked line.
 * @param {string} line - line with Blade comments masked out.
 * @returns {{ name: string, rest: string } | undefined}
 */
function directiveAtLineStart(line) {
  const match = /^\s*@([A-Za-z_][A-Za-z0-9_]*)(.*)$/.exec(line)
  if (match === null) return undefined
  return { name: match[1].toLowerCase(), rest: match[2] }
}

/**
 * Compute fold ranges for Blade block directives.
 *
 * Offsets are UTF-16 indices into the `\n`-normalised source CodeMirror holds.
 * Ranges start at the end of the opening directive line and end at the end of
 * the closing line, so the opening line stays readable and the folded region
 * shows the CodeMirror placeholder.
 *
 * @param {string} source - whole document text.
 * @returns {{ from: number, to: number, openLine: number, closeLine: number, name: string }[]}
 */
export function computeBladeFoldRanges(source) {
  const text = typeof source === 'string' ? source : ''
  const lines = text.split('\n')
  const starts = []
  let offset = 0
  for (const line of lines) {
    starts.push(offset)
    offset += line.length + 1
  }
  const lineEnd = index => starts[index] + lines[index].length
  const stack = []
  const folds = []
  let inComment = false
  let verbatim = false

  for (let index = 0; index < lines.length; index += 1) {
    const masked = maskComments(lines[index], inComment)
    inComment = masked.inComment
    const directive = directiveAtLineStart(masked.text)
    if (directive === undefined) continue
    const { name, rest } = directive
    const hasArguments = /^\s*\(/.test(rest)

    if (verbatim) {
      if (name !== 'endverbatim') continue
      const open = stack.pop()
      if (open !== undefined && open.name === 'verbatim') {
        const from = lineEnd(open.line)
        const to = lineEnd(index)
        if (to > from) folds.push({ from, to, openLine: open.line + 1, closeLine: index + 1, name: 'verbatim' })
      }
      verbatim = false
      continue
    }

    if (name === 'verbatim') {
      stack.push({ name, line: index })
      verbatim = true
      continue
    }

    if (name === 'empty') {
      const top = stack[stack.length - 1]
      if (top !== undefined && top.name === 'forelse') continue
      if (hasArguments) stack.push({ name, line: index })
      continue
    }

    if (SEPARATORS.has(name)) continue

    if (CLOSERS.has(name)) {
      const expectedOpen = CLOSERS.get(name)
      const top = stack[stack.length - 1]
      if (top === undefined || top.name !== expectedOpen) continue
      stack.pop()
      const from = lineEnd(top.line)
      const to = lineEnd(index)
      if (to > from) folds.push({ from, to, openLine: top.line + 1, closeLine: index + 1, name: top.name })
      continue
    }

    if (Object.prototype.hasOwnProperty.call(OPEN_TO_CLOSE, name)) {
      stack.push({ name, line: index })
    }
  }

  folds.sort((left, right) => left.from - right.from || left.to - right.to)
  return folds
}

/**
 * The fold range serving one opening line, if that line opens a Blade block.
 * @param {readonly { from: number, to: number, openLine: number }[]} ranges - computed ranges.
 * @param {number} lineNumber - 1-based CodeMirror line number.
 * @param {number} lineStart - line start offset (used only to skip empty ranges).
 * @returns {{ from: number, to: number } | undefined}
 */
export function bladeFoldAtLine(ranges, lineNumber, lineStart) {
  const hit = ranges.find(range => range.openLine === lineNumber && range.from > lineStart && range.to > range.from)
  return hit === undefined ? undefined : { from: hit.from, to: hit.to }
}

/** Exported for tests and documentation of the supported block set. */
export const BLADE_OPEN_TO_CLOSE = OPEN_TO_CLOSE
/**
 * Directives that cannot be folded on their own (separators/one-line forms).
 * @type {ReadonlySet<string>}
 */
export const BLADE_SEPARATORS = SEPARATORS
