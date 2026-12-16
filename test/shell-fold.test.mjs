/**
 * DOC-23 shell folding tests: control blocks (if/fi, for/done, while/done,
 * case/esac), function bodies, nesting, single-line/unclosed safety, and the
 * comment/string/heredoc/substitution boundaries that must not open folds.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { computeShellFoldRanges, shellFoldAtLine } from '../src/fold/shell-fold.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const fixture = name => readFileSync(join(ROOT, 'test', 'fixtures', 'shell', name), 'utf8')

test('if/fi, for/done, while/done, case/esac and functions fold with nesting', () => {
  const text = [
    '#!/bin/sh',
    'if [ "$x" = 1 ]; then',
    '  for f in a b; do',
    '    echo "$f"',
    '  done',
    '  echo ok',
    'fi',
    'case "$1" in',
    '  start) echo go ;;',
    '  *) echo other ;;',
    'esac',
    'run() {',
    '  while true; do',
    '    break',
    '  done',
    '}',
  ].join('\n')
  const ranges = computeShellFoldRanges(text)
  assert.deepEqual(ranges.map(range => [range.kind, range.openLine, range.closeLine]), [
    ['if', 2, 7],
    ['loop', 3, 5],
    ['case', 8, 11],
    ['function', 12, 16],
    ['loop', 13, 15],
  ])
})

test('comments, strings and heredocs do not open or close blocks', () => {
  const text = [
    '# if true',
    'echo "if not a block"',
    "echo 'fi still a string'",
    'cat <<EOF',
    'if in heredoc',
    'fi',
    'EOF',
    'echo done # fi',
    'if true; then',
    '  cat <<-\'END\'',
    '\tif ignored',
    '\tEND',
    'fi',
  ].join('\n')
  const ranges = computeShellFoldRanges(text)
  assert.deepEqual(ranges.map(range => [range.kind, range.openLine, range.closeLine]), [['if', 9, 13]])
})

test('command substitution and parameter expansion hide keywords', () => {
  const text = [
    'value="$(if true; then echo x; fi)"',
    'echo ${HOME:-if}',
    'echo `fi`',
    'if [ -n "$value" ]; then',
    '  echo ${value}/if',
    'fi',
  ].join('\n')
  const ranges = computeShellFoldRanges(text)
  assert.deepEqual(ranges.map(range => [range.kind, range.openLine, range.closeLine]), [['if', 4, 6]])
})

test('single-line, empty and unclosed blocks fall back safely', () => {
  assert.deepEqual(computeShellFoldRanges('if true; then echo x; fi\n').map(range => range.openLine), [])
  assert.deepEqual(computeShellFoldRanges('run() { }\n').map(range => range.openLine), [])
  assert.deepEqual(computeShellFoldRanges('if true; then\n  echo x\n').map(range => range.openLine), [])
  assert.deepEqual(computeShellFoldRanges('fi\ndone\nesac\n').map(range => range.openLine), [])
  const crlf = 'if true; then\r\n  echo x\r\nfi\r\n'
  const ranges = computeShellFoldRanges(crlf)
  assert.deepEqual(ranges.map(range => [range.openLine, range.closeLine]), [[1, 3]])
})

test('foldAtLine maps an opening line to its fold range', () => {
  const text = 'if true; then\n  echo x\nfi\n'
  const ranges = computeShellFoldRanges(text)
  const range = shellFoldAtLine(ranges, 1, 0)
  assert.ok(range !== undefined)
  assert.equal(range.from, 'if true; then\n'.length)
  assert.equal(shellFoldAtLine(ranges, 2, 0), undefined)
})

test('the real hook fixtures fold their if/case blocks', () => {
  const postCommit = fixture('post-commit')
  const postMerge = fixture('post-merge')
  assert.ok(computeShellFoldRanges(postCommit).some(range => range.kind === 'if'))
  assert.ok(computeShellFoldRanges(postMerge).some(range => range.kind === 'case'))
  const sample = fixture('applypatch-msg.sample')
  assert.ok(sample.startsWith('#!/bin/sh'))
  // The sample has no shell control blocks; it must not fold a comment or string.
  assert.deepEqual(computeShellFoldRanges(sample), [])
})
