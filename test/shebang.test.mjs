/**
 * DOC-23 shebang shell support: interpreter detection from the first line,
 * shell token categories (comments, shebang, keywords, builtins, variables,
 * strings, here-docs, operators), folding over the fixed edge-case fixtures,
 * and the host plain-body dispatch that keeps non-shell extensionless files
 * untouched.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { EditorState } from '@codemirror/state'
import {
  defaultHighlightStyle, ensureSyntaxTree, foldable, StringStream,
} from '@codemirror/language'
import { highlightTree } from '@lezer/highlight'
import { createLanguage, shellStreamParser } from '../src/fold/languages/shell.js'
import { computeShellFoldRanges } from '../src/fold/shell-fold.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const fixture = name => readFileSync(join(ROOT, 'test', 'fixtures', 'shebang', name), 'utf8')
const shellFixture = name => readFileSync(join(ROOT, 'test', 'fixtures', 'shell', name), 'utf8')

const modelSource = [
  'src/client/82-code-fold-model.js',
  'src/client/81-code-fold-dockerfile-model.js',
  'src/client/81-code-fold-gitconfig-model.js',
  'src/client/81-code-fold-shell-model.js',
  'src/client/81-code-fold-plain-body.js',
].map(file => readFileSync(join(ROOT, file), 'utf8')).join('\n')
const model = new Function('getSnapshot', `${modelSource}\nreturn {
  plainBodyHighlightLanguage,
  plainBodyContentLanguage,
  shellShebangCandidatePath,
  shellShebangLanguage,
  shellShebangLanguageFromText,
}`)(() => ({ features: { codeFolding: true } }))

/** Tokenize a shell document line by line through the wrapped legacy parser. */
function tokenize(text) {
  const state = shellStreamParser.startState()
  return text.split('\n').map(line => {
    const stream = new StringStream(line, 4, 2)
    const tokens = []
    let guard = 0
    while (!stream.eol() && guard < 2000) {
      guard += 1
      stream.start = stream.pos
      let token = null
      for (let attempt = 0; attempt < 10; attempt += 1) {
        token = shellStreamParser.token(stream, state)
        if (stream.pos > stream.start) break
      }
      if (stream.pos <= stream.start) break
      tokens.push({ text: line.slice(stream.start, stream.pos), token })
    }
    return { line, tokens }
  })
}

const tokensOfKind = (rows, kind) => rows.flatMap(row => row.tokens.filter(item => item.token === kind).map(item => item.text))

test('shebang fixtures recognise sh/bash/zsh and keep non-shell files plain', () => {
  assert.equal(model.plainBodyContentLanguage('.githooks/post-commit', shellFixture('post-commit')), 'shell')
  assert.equal(model.plainBodyContentLanguage('.git/hooks/applypatch-msg.sample', shellFixture('applypatch-msg.sample')), 'shell')
  assert.equal(model.plainBodyContentLanguage('bin/deploy', fixture('env-bash')), 'shell')
  assert.equal(model.plainBodyContentLanguage('hooks/only-shebang', fixture('only-shebang')), 'shell')
  assert.equal(model.plainBodyContentLanguage('hooks/crlf', fixture('crlf-shell')), 'shell')
  assert.equal(model.plainBodyContentLanguage('hooks/bom', fixture('bom-shell')), 'shell')
  assert.equal(model.plainBodyContentLanguage('hooks/no-shebang', fixture('no-shebang')), '')
  assert.equal(model.plainBodyContentLanguage('hooks/unknown', fixture('unknown-interpreter')), '')
  assert.equal(model.plainBodyContentLanguage('hooks/empty', fixture('empty')), '')
  // Never claim normal extensions or unrelated plain-body paths through shebang.
  assert.equal(model.plainBodyContentLanguage('README.md', '#!/bin/sh\necho hi\n'), '')
  assert.equal(model.plainBodyContentLanguage('script.sh', '#!/bin/sh\necho hi\n'), '')
  assert.equal(model.plainBodyContentLanguage('notes.sample', '#!/usr/bin/env python3\n'), '')
  // Path-only plain-body languages still win before the shebang check.
  assert.equal(model.plainBodyContentLanguage('Dockerfile', '#!/bin/sh\n'), 'dockerfile')
  assert.equal(model.plainBodyContentLanguage('.git/config', '#!/bin/sh\n'), 'gitconfig')
  assert.equal(model.plainBodyHighlightLanguage('hooks/post-commit'), '')
  assert.equal(model.shellShebangCandidatePath('hooks/post-commit'), true)
  assert.equal(model.shellShebangCandidatePath('hooks/post-commit.sh'), false)
})

test('shebang parsing handles BOM, CRLF, env options, -S and unknown interpreters', () => {
  const positives = [
    fixture('env-bash').split('\n')[0],
    fixture('crlf-shell').split('\n')[0],
    fixture('bom-shell').split('\n')[0],
    '#!/usr/bin/env -S sh -eu',
    '#!/usr/bin/env --split-string=bash -e',
    '#!/bin/zsh',
  ]
  for (const line of positives) assert.equal(model.shellShebangLanguage(line), 'shell', JSON.stringify(line))
  for (const line of ['#!/usr/bin/env python3', '#!/usr/bin/env php', '#!/bin/node', 'plain']) {
    assert.equal(model.shellShebangLanguage(line), '', JSON.stringify(line))
  }
  assert.equal(model.shellShebangLanguageFromText(fixture('bom-shell')), 'shell')
  assert.equal(model.shellShebangLanguageFromText(fixture('crlf-shell')), 'shell')
  assert.equal(model.shellShebangLanguageFromText(fixture('no-shebang')), '')
  assert.equal(model.shellShebangLanguageFromText(fixture('unknown-interpreter')), '')
})

test('shell tokens cover shebang, comments, keywords, builtins, variables, strings, heredocs and operators', () => {
  const rows = tokenize(fixture('comments-quotes-heredoc'))
  assert.deepEqual(rows[0].tokens.map(item => item.token), ['meta'])
  assert.deepEqual(rows[1].tokens.map(item => item.token), ['comment'])
  assert.ok(rows[1].tokens[0].text.includes('if fi'))
  // Quoted keywords stay strings.
  assert.ok(rows[2].tokens.some(item => item.token === 'string' && item.text.includes('if fi')))
  assert.ok(rows[3].tokens.some(item => item.token === 'string' && item.text.includes('for done')))
  // Heredoc body (including the closing delimiter) is not tokenized as shell blocks.
  assert.ok(rows[4].tokens.some(item => item.token === 'string.special' && item.text === "<<'EOF'"))
  for (const index of [5, 6, 7, 8, 9]) {
    const tokens = rows[index].tokens
    assert.ok(tokens.length > 0, `line ${index + 1} has no tokens`)
    assert.ok(tokens.every(item => item.token === 'string.special'), `line ${index + 1} must stay here-doc`)
    assert.ok(tokens.every(item => item.token !== 'keyword'))
  }
  assert.ok(rows[11].tokens.some(item => item.token === 'def' && item.text === '${HOME:-if}'))
  assert.ok(rows[11].tokens.some(item => item.token === 'builtin' && item.text === 'echo'))
  assert.ok(rows[10].tokens.some(item => item.text.includes('$(if true')))

  const nested = tokenize(fixture('nested-blocks'))
  const keywords = tokensOfKind(nested, 'keyword')
  for (const word of ['if', 'then', 'for', 'do', 'done', 'case', 'in', 'esac', 'fi', 'while']) {
    assert.ok(keywords.includes(word), `missing keyword token ${word}`)
  }
  assert.ok(tokensOfKind(nested, 'builtin').includes('echo'))
  const envRows = tokenize(fixture('env-bash'))
  assert.ok(tokensOfKind(envRows, 'keyword').includes('case'))
  assert.ok(tokensOfKind(envRows, 'keyword').includes('esac'))

  const operators = tokenize('echo hi | grep x > out 2>&1 && true || false; command -v git\n')
  const ops = tokensOfKind(operators, 'operator')
  for (const op of ['|', '>', '&', ';']) assert.ok(ops.includes(op), `missing operator ${op}`)
  assert.ok(tokensOfKind(operators, 'builtin').includes('command'))
  assert.ok(tokensOfKind(operators, 'builtin').includes('grep'))
  const selectRows = tokenize('select x in a b; do\n  echo $x\ndone\n')
  assert.ok(tokensOfKind(selectRows, 'keyword').includes('select'))
  assert.ok(tokensOfKind(selectRows, 'def').includes('$x'))
  // No line is lost or rewritten by the supplemental tokenizer.
  const source = fixture('comments-quotes-heredoc')
  assert.equal(tokenize(source).map(row => row.tokens.map(item => item.text).join('')).join('\n'), source)
})

test('shell highlighting yields styled tokens through the bundled language entry', () => {
  const code = fixture('nested-blocks')
  const state = EditorState.create({ doc: code, extensions: [createLanguage('shell')] })
  const tree = ensureSyntaxTree(state, state.doc.length, 10000)
  assert.ok(tree !== null)
  let styled = 0
  highlightTree(tree, defaultHighlightStyle, () => { styled += 1 })
  assert.ok(styled > 0, 'shell sample has no highlighted token ranges')
  assert.equal(createLanguage('shell').length, 2)
  assert.deepEqual(createLanguage('js'), [])
  // Fold integration through the same CodeMirror language entry.
  const ifLine = state.doc.line(2)
  assert.notEqual(foldable(state, ifLine.from, ifLine.to), null)
  // Theme token variables back the token tags used by the shell grammar.
  const core = readFileSync(join(ROOT, 'src', 'fold', 'core.js'), 'utf8')
  for (const token of [
    'var(--shiki-token-keyword)', 'var(--shiki-token-comment)', 'var(--shiki-token-string)',
    'var(--shiki-token-constant)', 'var(--shiki-token-parameter)', 'var(--shiki-token-punctuation)',
  ]) {
    assert.ok(core.includes(token), `fold theme is missing ${token}`)
  }
  const shellLanguage = readFileSync(join(ROOT, 'src', 'fold', 'languages', 'shell.js'), 'utf8')
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(shellLanguage), 'shell chunk must not hardcode colours')
})

test('shebang fixtures fold control blocks and stay safe on malformed or empty files', () => {
  assert.deepEqual(computeShellFoldRanges(fixture('nested-blocks')).map(range => [range.kind, range.openLine, range.closeLine]), [
    ['if', 2, 12],
    ['loop', 3, 7],
    ['if', 4, 6],
    ['case', 8, 11],
    ['function', 13, 17],
    ['loop', 14, 16],
  ])
  assert.deepEqual(computeShellFoldRanges(fixture('comments-quotes-heredoc')), [])
  assert.deepEqual(computeShellFoldRanges(fixture('missing-fi')), [])
  assert.deepEqual(computeShellFoldRanges(fixture('empty')), [])
  assert.deepEqual(computeShellFoldRanges(fixture('only-shebang')), [])
  assert.deepEqual(computeShellFoldRanges(fixture('crlf-shell')).map(range => [range.openLine, range.closeLine]), [[2, 4]])
  assert.deepEqual(computeShellFoldRanges(fixture('bom-shell')).map(range => [range.openLine, range.closeLine]), [[3, 5]])
  assert.deepEqual(computeShellFoldRanges(fixture('env-bash')).map(range => [range.kind, range.openLine, range.closeLine]), [
    ['case', 2, 4],
  ])
  assert.deepEqual(computeShellFoldRanges(fixture('no-shebang')).map(range => [range.openLine, range.closeLine]), [[2, 4]])
  const hookRanges = computeShellFoldRanges(shellFixture('post-commit'))
  assert.deepEqual(hookRanges.map(range => [range.kind, range.openLine, range.closeLine]), [['if', 5, 7]])
})
