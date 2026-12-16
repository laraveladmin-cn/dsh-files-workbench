/**
 * Shell script support (DOC-23): the official CodeMirror legacy shell mode
 * (mature MIT tokenizer: keywords, comments, strings, variables, heredocs)
 * plus a thin foldService for if/for/while/until/case/function blocks.
 */
import { StreamLanguage, foldService } from '@codemirror/language'
import { shell } from '@codemirror/legacy-modes/mode/shell'
import { computeShellFoldRanges, shellFoldAtLine } from '../shell-fold.js'

/* The legacy shell mode has a small POSIX keyword list. Supplement the
 * missing control keywords, common builtins and the pipe/redirection
 * operators so the DOC-23 FR-91 categories are all highlighted; comments,
 * strings, variables, parameters and here-docs stay with the mature grammar. */
const SHELL_EXTRA_KEYWORDS = new Set(['case', 'select', 'time'])
const SHELL_EXTRA_BUILTINS = new Set([
  'alias', 'bg', 'bind', 'break', 'builtin', 'caller', 'command', 'compgen', 'complete',
  'compopt', 'continue', 'declare', 'dirs', 'disown', 'enable', 'eval', 'exec', 'fg',
  'getopts', 'hash', 'help', 'history', 'jobs', 'let', 'local', 'logout', 'mapfile',
  'printf', 'pwd', 'pushd', 'popd', 'read', 'readarray', 'readonly', 'return', 'shift',
  'test', 'times', 'trap', 'type', 'typeset', 'ulimit', 'umask', 'unalias', 'wait',
])
const SHELL_OPERATOR_CHARS = new Set(['|', '&', ';', '<', '>', '(', ')', '{', '}', '[', ']', '!'])

/** A supplemental token for a character/word the legacy mode left plain. */
function shellSupplementToken(stream) {
  const current = stream.current()
  if (current.length === 1) return SHELL_OPERATOR_CHARS.has(current) ? 'operator' : null
  if (SHELL_EXTRA_KEYWORDS.has(current)) return 'keyword'
  if (SHELL_EXTRA_BUILTINS.has(current)) return 'builtin'
  return null
}

/** Heredoc-aware wrapper around the official legacy shell tokenizer. */
export const shellStreamParser = {
  name: shell.name,
  languageData: shell.languageData,
  startState() {
    return { inner: shell.startState() }
  },
  copyState(state) {
    return { inner: { tokens: Array.isArray(state.inner?.tokens) ? state.inner.tokens.slice() : [] } }
  },
  token(stream, state) {
    const token = shell.token(stream, state.inner)
    if (token !== null && token !== undefined) return token
    return shellSupplementToken(stream)
  },
}

const shellFoldCache = new WeakMap()
function shellRangeAtLine(state, lineNumber, lineStart) {
  let ranges = shellFoldCache.get(state)
  if (ranges === undefined) {
    ranges = computeShellFoldRanges(state.doc.toString())
    shellFoldCache.set(state, ranges)
  }
  return shellFoldAtLine(ranges, lineNumber, lineStart)
}

const shellFold = foldService.of((state, lineStart) => {
  const line = state.doc.lineAt(lineStart)
  return shellRangeAtLine(state, line.number, lineStart) ?? null
})

/** Language extensions for shell scripts. */
export function createLanguage(language) {
  if (language !== 'shell') return []
  return [StreamLanguage.define(shellStreamParser), shellFold]
}
