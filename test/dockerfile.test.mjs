/**
 * DOC-22 Dockerfile tests: filename recognition, the supplemental token
 * ranges (variables/flags/heredoc) and fixture sanity.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { StringStream } from '@codemirror/language'
import { dockerfileSupplementRanges } from '../src/fold/dockerfile-lex.js'
import { dockerfileStreamParser, tokenizeDockerfile } from '../src/fold/languages/dockerfile.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const fixture = name => readFileSync(join(ROOT, 'test', 'fixtures', 'dockerfile', name), 'utf8')

test('Dockerfile supplement marks $VAR/${VAR}, --flags and heredoc bodies', () => {
  const text = fixture('Dockerfile')
  const ranges = dockerfileSupplementRanges(text)
  const slice = range => text.slice(range.from, range.to)
  const ofClass = cls => ranges.filter(range => range.cls === cls).map(slice)
  assert.ok(ofClass('variable').includes('${PHP_VERSION}'))
  assert.ok(ofClass('variable').includes('$APP_HOME'))
  assert.ok(ofClass('variable').includes('$PHPIZE_DEPS'))
  assert.ok(ofClass('flag').includes('--no-cache'))
  assert.ok(ofClass('flag').includes('--virtual'))
  assert.ok(ofClass('flag').includes('--no-dev'))
  assert.ok(ofClass('heredoc').some(value => value === "<<'EOF2'"))
  assert.ok(ofClass('heredoc').some(value => value.includes('echo "hello ${APP_HOME}"')))
  // Variables inside comments and single-quoted strings are not marked.
  const comment = dockerfileSupplementRanges('# $NOT_A_VAR --not-flag\nFROM alpine\n')
  assert.deepEqual(comment, [])
})

test('the Dockerfile fixture is small and representative', () => {
  const text = fixture('Dockerfile')
  assert.ok(text.includes('FROM '))
  assert.ok(text.includes('RUN '))
  assert.ok(text.includes('COPY '))
  assert.ok(text.includes('HEALTHCHECK'))
  assert.ok(text.length < 4000)
})

function tokenizeLines(text) {
  const state = dockerfileStreamParser.startState()
  return text.split('\n').map(line => {
    const stream = new StringStream(line, 4, 2)
    const tokens = []
    let guard = 0
    while (!stream.eol() && guard < 500) {
      guard += 1
      stream.start = stream.pos
      let token = null
      for (let attempt = 0; attempt < 10; attempt += 1) {
        token = dockerfileStreamParser.token(stream, state)
        if (stream.pos > stream.start) break
      }
      tokens.push({ text: line.slice(stream.start, stream.pos), token })
    }
    return { line, tokens }
  })
}

test('legacy Dockerfile grammar marks instructions, comments, strings and exec form', () => {
  const text = [
    '# comment',
    'FROM php:8.3 AS base',
    'RUN echo --flag "$VAR"',
    'CMD ["php", "bin/hyperf.php"]',
  ].join('\n')
  const rows = tokenizeLines(text)
  const tokensOf = row => row.tokens.map(item => item.token)
  assert.ok(tokensOf(rows[0]).includes('comment'))
  assert.ok(tokensOf(rows[1]).includes('keyword'))
  assert.ok(rows[1].tokens.some(item => item.text.toLowerCase() === 'as' && item.token === 'keyword'))
  assert.ok(rows[2].tokens.some(item => item.text.includes('"') && item.token === 'string'))
  assert.ok(rows[3].tokens.some(item => item.text.includes('"') && item.token === 'string'))
})

test('heredoc bodies are not tokenized as Dockerfile instructions', () => {
  const text = [
    "RUN <<'EOF'",
    'FROM not-a-real-instruction',
    'RUN echo not-an-instruction',
    'EOF',
    'FROM alpine AS final',
  ].join('\n')
  const rows = tokenizeLines(text)
  assert.ok(rows[0].tokens.some(item => item.token === 'keyword'))
  for (const index of [1, 2, 3]) {
    assert.ok(rows[index].tokens.every(item => item.token === null), `heredoc line ${index} must not be tokenized as Dockerfile`)
  }
  assert.ok(rows[4].tokens.some(item => item.text.startsWith('FROM') && item.token === 'keyword'))
})

test('tokenizeDockerfile returns per-line segments for the host plain body', () => {
  const text = fixture('Dockerfile')
  const parsed = tokenizeDockerfile(text)
  assert.equal(parsed.lines.length, text.split('\n').length)
  const hasKind = (needle, kind) => parsed.lines.some(line => line.tokens.some(segment => segment.text.includes(needle) && segment.kind === kind))
  assert.ok(hasKind('# Sanitized', 'comment'))
  assert.ok(hasKind('FROM', 'keyword'))
  assert.ok(hasKind('${PHP_VERSION}', 'variable'))
  assert.ok(hasKind('--no-cache', 'flag'))
  assert.ok(hasKind("<<'EOF2'", 'heredoc'))
  assert.ok(hasKind('"php"', 'string'))
  assert.ok(parsed.lines.some(line => line.tokens.some(segment => segment.text.toLowerCase() === 'as' && segment.kind === 'keyword')))
  const heredocLine = parsed.lines.find(line => line.text === 'echo "hello ${APP_HOME}"')
  assert.ok(heredocLine !== undefined)
  assert.ok(heredocLine.tokens.every(segment => segment.kind === 'heredoc' || segment.kind === null))
  const joined = parsed.lines.map(line => line.tokens.map(segment => segment.text).join('')).join('\n')
  assert.equal(joined, text)
})
