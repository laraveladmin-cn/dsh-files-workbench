/**
 * DOC-19 pure file-operations model tests: query matching, snippets, line
 * ending/BOM preserving replace, binary detection, glob/gitignore matching,
 * rename validation and preview-address rewriting.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '96-file-ops-model.js'), 'utf8')
const model = new Function('FILE_PREFIX', `${source}
return {
  fileOpsCompileQuery, fileOpsFindMatchesInLine, fileOpsSplitLines, fileOpsSnippet,
  fileOpsScanText, fileOpsReplaceText, fileOpsDecodeBytes, fileOpsWithBom,
  fileOpsValidateName, fileOpsBasename, fileOpsDirname, fileOpsJoinPath, fileOpsSamePath,
  fileOpsPathUnder, fileOpsRewriteAddress, fileOpsCompileGlob, fileOpsGlobMatch,
  fileOpsSplitGlobs, fileOpsParseGitignore, fileOpsGitignoreIgnored,
  fileOpsDefaultIgnoredName, fileOpsErrorKey, FILE_OPS_MAX_MATCHES,
  FILE_OPS_DEFAULT_IGNORED_DIRS,
}`)('dsh-resource://file/')

function query(input, options = {}) {
  const compiled = model.fileOpsCompileQuery(input, options)
  assert.equal(compiled.ok, true, `query ${input} should compile`)
  return compiled
}

test('literal, case-sensitive, whole-word and regex queries match correctly', () => {
  const literal = query('foo', { caseSensitive: false })
  assert.deepEqual(model.fileOpsFindMatchesInLine('Foo foo FOO', literal, {}).map(hit => hit.start), [0, 4, 8])
  const sensitive = query('foo', { caseSensitive: true })
  assert.deepEqual(model.fileOpsFindMatchesInLine('Foo foo FOO', sensitive, {}).map(hit => hit.start), [4])
  const word = query('foo', { wholeWord: true })
  assert.deepEqual(model.fileOpsFindMatchesInLine('foo fooBar barfoo foo_', word, { wholeWord: true }).map(hit => hit.start), [0])
  const regex = query('f(o+)', { regex: true })
  assert.deepEqual(model.fileOpsFindMatchesInLine('foo fooo', regex, {}).map(hit => hit.end), [3, 8])
  const bad = model.fileOpsCompileQuery('(', { regex: true })
  assert.equal(bad.ok, false)
  assert.equal(bad.code, 'invalid-regex')
  assert.equal(model.fileOpsCompileQuery('', {}).ok, false)
})

test('scan returns 1-based line/column metadata and bounded snippets', () => {
  const line = 'a'.repeat(200) + 'needle' + 'b'.repeat(200)
  const result = model.fileOpsScanText(`first\n${line}\nlast needle`, query('needle'), {}, 10)
  assert.equal(result.count, 2)
  assert.equal(result.capped, false)
  assert.equal(result.matches[0].line, 2)
  assert.equal(result.matches[0].column, 201)
  assert.ok(result.matches[0].snippet.length <= 160)
  assert.equal(result.matches[0].snippet.slice(result.matches[0].snippetStart, result.matches[0].snippetEnd), 'needle')
  assert.equal(result.matches[1].line, 3)
  const capped = model.fileOpsScanText('x x x', query('x'), {}, 2)
  assert.equal(capped.count, 2)
  assert.equal(capped.capped, true)
})

test('replace preserves CRLF, lone CR, LF and the BOM flag', () => {
  const text = 'foo\r\nbar foo\nbaz foo\rqux'
  const replaced = model.fileOpsReplaceText(text, query('foo'), 'X', {})
  assert.equal(replaced.count, 3)
  assert.equal(replaced.text, 'X\r\nbar X\nbaz X\rqux')
  const bytes = new Uint8Array([0xef, 0xbb, 0xbf, ...Buffer.from('foo\r\nbar', 'utf8')])
  const decoded = model.fileOpsDecodeBytes(bytes)
  assert.equal(decoded.ok, true)
  assert.equal(decoded.bom, true)
  assert.equal(decoded.text, 'foo\r\nbar')
  const next = model.fileOpsReplaceText(decoded.text, query('foo'), 'baz', {})
  assert.equal(model.fileOpsWithBom(next.text, decoded.bom), '\ufeffbaz\r\nbar')
  assert.deepEqual(model.fileOpsDecodeBytes(new Uint8Array([0x61, 0x00, 0x62])), { ok: false, code: 'binary' })
  assert.deepEqual(model.fileOpsDecodeBytes(new Uint8Array([0xff, 0xfe])), { ok: false, code: 'binary' })
})

test('regex replacement text is inserted literally (no capture groups)', () => {
  const result = model.fileOpsReplaceText('abc123', query('([a-z]+)(\\d+)', { regex: true }), '$1-$2', {})
  assert.equal(result.count, 1)
  assert.equal(result.text, '$1-$2')
})

test('glob matching supports basenames, slash paths, globstar, braces and classes', () => {
  const tests = [
    ['*.ts', 'src/a.ts', false, true],
    ['src/**/*.ts', 'src/a/b/c.ts', false, true],
    ['src/**/*.ts', 'lib/a.ts', false, false],
    ['**/*.{js,ts}', 'a/b.ts', false, true],
    ['foo/?ar', 'foo/bar', false, true],
    ['foo/[a-c]*', 'foo/beta', false, true],
    ['dist/', 'dist', true, true],
    ['dist/', 'dist', false, false],
  ]
  for (const [pattern, path, isDir, expected] of tests) {
    const compiled = model.fileOpsCompileGlob(pattern)
    assert.equal(model.fileOpsGlobMatch(compiled, path, isDir), expected, `${pattern} vs ${path}`)
  }
  assert.deepEqual(model.fileOpsSplitGlobs('src/**/*.ts, *.js\n*.json'), ['src/**/*.ts', '*.js', '*.json'])
})

test('gitignore rules honor comments, negation, anchoring, directory-only and nesting', () => {
  const rules = model.fileOpsParseGitignore('# comment\nnode_modules/\n*.log\n!keep.log\n/root.txt\nbuild/**\n')
  const sets = [{ base: '', rules }]
  assert.equal(model.fileOpsGitignoreIgnored('node_modules', true, sets), true)
  assert.equal(model.fileOpsGitignoreIgnored('node_modules', false, sets), false)
  assert.equal(model.fileOpsGitignoreIgnored('src/a.log', false, sets), true)
  assert.equal(model.fileOpsGitignoreIgnored('keep.log', false, sets), false)
  assert.equal(model.fileOpsGitignoreIgnored('root.txt', false, sets), true)
  assert.equal(model.fileOpsGitignoreIgnored('src/root.txt', false, sets), false)
  assert.equal(model.fileOpsGitignoreIgnored('build/a/b.js', false, sets), true)
  const nested = [
    ...sets,
    { base: 'src', rules: model.fileOpsParseGitignore('secret.txt\n') },
  ]
  assert.equal(model.fileOpsGitignoreIgnored('src/secret.txt', false, nested), true)
  assert.equal(model.fileOpsGitignoreIgnored('secret.txt', false, nested), false)
  assert.ok(model.FILE_OPS_DEFAULT_IGNORED_DIRS.includes('node_modules'))
  assert.equal(model.fileOpsDefaultIgnoredName('dist'), true)
})

test('rename validation rejects empty, traversal, invalid, reserved and unchanged names', () => {
  assert.deepEqual(model.fileOpsValidateName('  ', {}), { ok: false, code: 'empty' })
  assert.deepEqual(model.fileOpsValidateName('.', {}), { ok: false, code: 'invalid-name' })
  assert.deepEqual(model.fileOpsValidateName('..', {}), { ok: false, code: 'invalid-name' })
  assert.deepEqual(model.fileOpsValidateName('a/b', {}), { ok: false, code: 'invalid-name' })
  assert.deepEqual(model.fileOpsValidateName('a\\b', {}), { ok: false, code: 'invalid-name' })
  assert.deepEqual(model.fileOpsValidateName('a\u0000b', {}), { ok: false, code: 'invalid-name' })
  assert.equal(model.fileOpsValidateName('ok:name', { platform: 'linux' }).ok, true)
  assert.deepEqual(model.fileOpsValidateName('ok:name', { platform: 'win32' }), { ok: false, code: 'invalid-name' })
  assert.deepEqual(model.fileOpsValidateName('CON.txt', { platform: 'win32' }), { ok: false, code: 'reserved' })
  assert.deepEqual(model.fileOpsValidateName('name.', { platform: 'win32' }), { ok: false, code: 'trailing' })
  assert.deepEqual(model.fileOpsValidateName('same.txt', { platform: 'linux', currentName: 'same.txt' }), { ok: false, code: 'unchanged' })
  assert.equal(model.fileOpsValidateName('new.txt', { platform: 'linux', currentName: 'old.txt' }).ok, true)
})

test('paths and file addresses follow a renamed file or directory', () => {
  assert.equal(model.fileOpsPathUnder('/ws/a.txt', '/ws/a.txt', '/ws/b.txt', false), '/ws/b.txt')
  assert.equal(model.fileOpsPathUnder('/ws/dir/x', '/ws/dir', '/ws/new', true), '/ws/new/x')
  assert.equal(model.fileOpsPathUnder('/ws/dir/x', '/ws/dir', '/ws/new', false), undefined)
  assert.equal(model.fileOpsBasename('a/b/c.txt'), 'c.txt')
  assert.equal(model.fileOpsDirname('a/b/c.txt'), 'a/b')
  assert.equal(model.fileOpsJoinPath('a/b', 'c.txt'), 'a/b/c.txt')
  const address = 'dsh-resource://file/session/s1//ws/a.txt'
  assert.equal(
    model.fileOpsRewriteAddress(address, '/ws/a.txt', '/ws/b.txt', false),
    'dsh-resource://file/session/s1//ws/b.txt',
  )
  const dirAddress = 'dsh-resource://file/session/s1//ws/dir/x.txt'
  assert.equal(
    model.fileOpsRewriteAddress(dirAddress, '/ws/dir', '/ws/new', true),
    'dsh-resource://file/session/s1//ws/new/x.txt',
  )
  assert.equal(model.fileOpsRewriteAddress('dsh-resource://other/1', '/ws/a', '/ws/b', false), undefined)
  assert.deepEqual(model.fileOpsSplitLines('a\r\nb\n'), [{ text: 'a', eol: '\r\n' }, { text: 'b', eol: '\n' }])
  assert.equal(model.fileOpsErrorKey('reserved'), 'errReserved')
  assert.equal(model.fileOpsErrorKey('stale'), 'errStale')
  assert.equal(model.fileOpsErrorKey('into-self'), 'errIntoSelf')
  assert.equal(model.fileOpsErrorKey('source-outside'), 'errSourceOutside')
  assert.equal(model.fileOpsErrorKey('cross-device'), 'errCrossDevice')
  assert.equal(model.fileOpsErrorKey('too-many'), 'errTooMany')
  assert.equal(model.fileOpsErrorKey('too-deep'), 'errTooDeep')
  assert.equal(model.fileOpsErrorKey('unsupported-type'), 'errUnsupportedType')
  assert.equal(model.fileOpsErrorKey('busy'), 'errBusy')
  assert.equal(model.FILE_OPS_MAX_MATCHES, 5000)
})

test('workspace-root comparisons tolerate trailing separators and case on macOS/Windows only', () => {
  assert.equal(model.fileOpsSamePath('/ws/', '/ws', 'linux'), true)
  assert.equal(model.fileOpsSamePath('/ws/Project', '/ws/project', 'darwin'), true)
  assert.equal(model.fileOpsSamePath('/ws/Project', '/ws/project', 'linux'), false)
  assert.equal(model.fileOpsSamePath('', '', 'linux'), false)
  assert.equal(model.fileOpsSamePath('/ws', '/ws/sub', 'linux'), false)
})
