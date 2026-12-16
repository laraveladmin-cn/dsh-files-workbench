/**
 * DOC-24 Git config tests: section folding (including quoted subsections and
 * continuation lines), thin tokenizer token classes, fixtures and real sample.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  computeGitconfigFoldRanges,
  gitconfigFoldAtLine,
  gitconfigTokenize,
  gitconfigTokenizeLine,
} from '../src/fold/gitconfig-fold.js'
import { tokenizeGitconfig } from '../src/fold/languages/gitconfig.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const fixture = name => readFileSync(join(ROOT, 'test', 'fixtures', 'gitconfig', name), 'utf8')
const rowOf = (rows, prefix) => rows.find(row => row.text.trimStart().startsWith(prefix))
const classesOf = row => row.segments.map(segment => segment.cls)

test('sections fold to the line before the next section header', () => {
  const text = fixture('config-example')
  const ranges = computeGitconfigFoldRanges(text)
  assert.deepEqual(ranges.map(range => [range.openLine, range.closeLine]), [
    [2, 6], [7, 10], [11, 13], [14, 17], [18, 19], [20, 22], [23, 27],
  ])
})

test('a quoted subsection containing ] and a value bracket do not look like headers', () => {
  const text = [
    '[remote "a]b"]',
    '\turl = https://example.test/a[1].git',
    '[core]',
    '\tbare = true',
  ].join('\n')
  const ranges = computeGitconfigFoldRanges(text)
  assert.deepEqual(ranges.map(range => [range.openLine, range.closeLine]), [[1, 2], [3, 4]])
  const rows = gitconfigTokenize(text)
  const header = rows[0]
  assert.ok(header.segments.some(segment => segment.cls === 'section' && segment.text === 'remote'))
  assert.ok(header.segments.some(segment => segment.cls === 'subsection' && segment.text === 'a]b'))
})

test('the tokenizer colours comments, sections, keys, values, URLs, refspecs and booleans', () => {
  const rows = gitconfigTokenize(fixture('config-example'))
  assert.deepEqual(classesOf(rowOf(rows, '# A sanitized')), ['comment'])
  const header = rowOf(rows, '[remote "origin"]')
  assert.ok(header.segments.some(segment => segment.cls === 'section' && segment.text === 'remote'))
  assert.ok(header.segments.some(segment => segment.cls === 'subsection' && segment.text === 'origin'))
  assert.ok(header.segments.some(segment => segment.cls === 'punctuation' && segment.text === '['))
  const core = rowOf(rows, 'repositoryformatversion')
  assert.ok(core.segments.some(segment => segment.cls === 'property' && segment.text === 'repositoryformatversion'))
  assert.ok(core.segments.some(segment => segment.cls === 'operator' && segment.text === '='))
  assert.ok(core.segments.some(segment => segment.cls === 'number' && segment.text === '0'))
  const filemode = rowOf(rows, 'filemode')
  assert.ok(filemode.segments.some(segment => segment.cls === 'boolean' && segment.text === 'true'))
  const url = rowOf(rows, 'url = https://')
  assert.ok(url.segments.some(segment => segment.cls === 'url' && segment.text.startsWith('https://')))
  const fetch = rowOf(rows, 'fetch = +refs/')
  assert.ok(fetch.segments.some(segment => segment.cls === 'refspec' && segment.text.startsWith('+refs/')))
  const path = rowOf(rows, 'path = ~/')
  assert.ok(path.segments.some(segment => segment.cls === 'path' && segment.text === '~/.gitconfig-work'))
  for (const row of rows) {
    assert.equal(row.segments.map(segment => segment.text).join(''), row.text)
  }
})

test('quoted values, escapes, inline comments and continuation lines tokenize safely', () => {
  const rows = gitconfigTokenize([
    '[alias]',
    '  co = checkout # branch switch',
    '  msg = "hello \\"world\\"" ; note',
    '  long = one \\',
    '    two',
  ].join('\n'))
  const co = rows[1]
  assert.ok(co.segments.some(segment => segment.cls === 'comment' && segment.text.startsWith('# branch')))
  const msg = rows[2]
  assert.ok(msg.segments.some(segment => segment.cls === 'string' && segment.text === 'hello '))
  assert.ok(msg.segments.some(segment => segment.cls === 'escape' && segment.text === '\\"'))
  assert.ok(msg.segments.some(segment => segment.cls === 'comment' && segment.text.startsWith(';')))
  const long = rows[3]
  assert.ok(long.segments.some(segment => segment.cls === 'escape' && segment.text === '\\'))
  const continuation = rows[4]
  assert.ok(continuation.segments.some(segment => segment.cls === 'string' && segment.text === 'two'))
})

test('foldAtLine maps a section header line to its fold range', () => {
  const text = '[core]\n  bare = true\n[user]\n  name = n\n'
  const ranges = computeGitconfigFoldRanges(text)
  const range = gitconfigFoldAtLine(ranges, 1, 0)
  assert.ok(range !== undefined)
  assert.equal(range.from, '[core]\n'.length)
  assert.equal(gitconfigFoldAtLine(ranges, 2, 0), undefined)
  assert.deepEqual(gitconfigFoldRangesEmpty(), [])
})

function gitconfigFoldRangesEmpty() {
  return computeGitconfigFoldRanges('[core]\n[user]\n')
}

test('the real stay-awake .git/config fixture tokenizes and folds', () => {
  const text = fixture('config')
  const rows = gitconfigTokenize(text)
  assert.ok(rows.length > 10)
  assert.ok(rows[0].text.startsWith('[core]'))
  assert.ok(computeGitconfigFoldRanges(text).length >= 3)
  const line = gitconfigTokenizeLine('\turl = git@gitee.com:laravel-admin/dsh-stay-awake.git')
  assert.ok(line.segments.some(segment => segment.cls === 'url'))
})

test('tokenizeGitconfig returns per-line segments for the host plain body', () => {
  const text = fixture('config-example')
  const parsed = tokenizeGitconfig(text)
  assert.equal(parsed.lines.length, text.split('\n').length)
  const sections = parsed.lines.flatMap(line => line.tokens)
  assert.ok(sections.some(token => token.kind === 'comment'))
  assert.ok(sections.some(token => token.kind === 'section' && token.text === 'remote'))
  assert.ok(sections.some(token => token.kind === 'subsection' && token.text === 'origin'))
  assert.ok(sections.some(token => token.kind === 'property' && token.text === 'repositoryformatversion'))
  assert.ok(sections.some(token => token.kind === 'operator' && token.text === '='))
  assert.ok(sections.some(token => token.kind === 'url' && token.text.startsWith('https://')))
  assert.ok(sections.some(token => token.kind === 'refspec' && token.text.startsWith('+refs/')))
  assert.ok(sections.some(token => token.kind === 'path' && token.text.startsWith('~/')))
  assert.ok(sections.some(token => token.kind === 'boolean' && token.text === 'true'))
  assert.ok(sections.some(token => token.kind === 'number' && token.text === '0'))
  const joined = parsed.lines.map(line => line.tokens.map(token => token.text).join('')).join('\n')
  assert.equal(joined, text)
})

test('tokenizeGitconfig keeps bare keys, includeIf and continuation values colour-safe', () => {
  const text = [
    '[include]',
    '\tpath = ~/.gitconfig',
    '[includeIf "gitdir:~/work/"]',
    '\tpath = ~/.gitconfig-work',
    '[alias]',
    '\tst',
    '\tlg = log --oneline --graph \\',
    '\t  --decorate',
  ].join('\n')
  const parsed = tokenizeGitconfig(text)
  assert.equal(parsed.lines.length, 8)
  const st = parsed.lines[5].tokens
  assert.ok(st.some(token => token.kind === 'property' && token.text === 'st'))
  const includeIf = parsed.lines[2]
  assert.ok(includeIf.tokens.some(token => token.kind === 'section' && token.text === 'includeIf'))
  assert.ok(includeIf.tokens.some(token => token.kind === 'subsection' && token.text === 'gitdir:~/work/'))
  const continuation = parsed.lines[7]
  assert.ok(continuation.tokens.some(token => token.kind === 'string' && token.text.includes('--decorate')))
  for (const row of parsed.lines) {
    assert.equal(row.tokens.map(token => token.text).join(''), row.text)
    for (const token of row.tokens) {
      assert.ok(token.kind === null || typeof token.kind === 'string')
    }
  }
})

test('tokenizeGitconfig handles the real git modules and .gitconfig fixtures', () => {
  for (const name of ['gitmodules', 'config']) {
    const text = fixture(name)
    const parsed = tokenizeGitconfig(text)
    assert.equal(parsed.lines.map(line => line.tokens.map(token => token.text).join('')).join('\n'), text)
  }
  const modules = tokenizeGitconfig(fixture('gitmodules'))
  assert.ok(modules.lines[0].tokens.some(token => token.kind === 'section' && token.text === 'submodule'))
  assert.ok(modules.lines[1].tokens.some(token => token.kind === 'property' && token.text === 'path'))
  assert.ok(modules.lines[2].tokens.some(token => token.kind === 'url' && token.text.startsWith('https://')))
})
