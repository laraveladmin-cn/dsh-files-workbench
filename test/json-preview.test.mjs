/**
 * DOC-16 JSON/JSON5 model tests: Momoa-backed parsing, controlled tree shape,
 * source tokenization, strict-json fallback, limits and 19-language strings.
 * Browser rendering/search/selection checks live in the implementation record.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const api = require('@humanwhocodes/momoa')
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '82-code-fold-model.js'), 'utf8')
  + '\n' + readFileSync(join(ROOT, 'src/client', '87-json-model.js'), 'utf8')
const model = new Function(`${source}\nreturn {
  JSON_PREVIEW_EXTENSIONS, JSON_PREVIEW_MAX_TREE_NODES, JSON_PREVIEW_MAX_DEPTH,
  jsonPreviewLanguageForPath, jsonPreviewIsSupportedPath, jsonPreviewModeForPath,
  jsonPreviewLooksEmpty, jsonPreviewParse, jsonPreviewVisibleNodes, jsonPreviewContainerIds,
  jsonPreviewFoldableContainerIds, jsonPreviewTreeFoldState,
  jsonPreviewAncestors, jsonPreviewNodeSearchText, jsonPreviewSourceRows, jsonPreviewSourceFoldRanges,
  jsonPreviewSerialize, jsonPreviewCopyValue, JSON_PREVIEW_COPY_LIMIT,
}`)()

const stringsSource = readFileSync(join(ROOT, 'src/client', '86-json-strings.js'), 'utf8')
const strings = new Function('navActiveLocale', `${stringsSource}\nreturn { JSON_PREVIEW_STRINGS, JSON_PREVIEW_EN }`)(() => 'zh')

test('the JSON preview owns json/json5/jsonc and lock paths (composer.lock is a strict JSON preview)', () => {
  assert.deepEqual([...model.JSON_PREVIEW_EXTENSIONS].sort(), ['json', 'json5', 'jsonc', 'lock'])
  assert.equal(model.jsonPreviewLanguageForPath('a.json'), 'json')
  assert.equal(model.jsonPreviewLanguageForPath('a.jsonc'), 'jsonc')
  assert.equal(model.jsonPreviewLanguageForPath('a.json5'), 'json5')
  assert.equal(model.jsonPreviewLanguageForPath('a.jsonl'), '')
  assert.equal(model.jsonPreviewLanguageForPath('a.ndjson'), '')
  assert.equal(model.jsonPreviewLanguageForPath('a.ipynb'), '')
  assert.equal(model.jsonPreviewLanguageForPath('a.js'), '')
  assert.equal(model.jsonPreviewIsSupportedPath('dir/a.JSON5'), true)
  assert.equal(model.jsonPreviewModeForPath('a.json'), 'json')
  assert.equal(model.jsonPreviewModeForPath('a.json', true), 'json5')
  assert.equal(model.jsonPreviewModeForPath('a.jsonc'), 'json5')
  assert.equal(model.jsonPreviewLanguageForPath('/x/server/composer.lock'), 'lock')
  assert.equal(model.jsonPreviewLanguageForPath('x.composer.lock'), 'lock')
  assert.equal(model.jsonPreviewModeForPath('/x/server/composer.lock'), 'json')
  assert.equal(model.jsonPreviewModeForPath('/x/server/composer.lock', true), 'json5')
  // Any `.lock` suffix goes through the shared JSON preview; composer.lock gets the strict mode above.
  // Other `.lock` names share the suffix; non-JSON formats get the JSON parse-error/source fallback and the host text viewer stays selectable via Open with.
  assert.equal(model.jsonPreviewIsSupportedPath('Cargo.lock'), true)
  for (const no of ['composer.lock.bak', 'foo.lock.bak']) {
    assert.equal(model.jsonPreviewIsSupportedPath(no), false, no + ' must stay outside the JSON preview')
  }
})

test('the commented JSON5 demo attaches a right-side comment to every field', () => {
  const text = readFileSync(join(ROOT, 'docs/demo/json5-comments-demo.json5'), 'utf8')
  const parsed = model.jsonPreviewParse(text, 'json5', api)
  assert.equal(parsed.ok, true)
  const byKey = key => parsed.tree.nodes.find(node => node.key === key)
  assert.equal(byKey('code').comment, '业务状态码，0 表示成功')
  assert.equal(byKey('data').comment, '用户详情数据')
  assert.equal(byKey('profile').comment, '个人资料')
  assert.equal(byKey('tags').comment, '兴趣标签')
  assert.equal(byKey('roles').comment, '角色列表')
  assert.equal(byKey('roles').children.length, 2)
  assert.equal(byKey('meta').comment, '扩展信息')
  assert.equal(parsed.tree.nodes.filter(node => node.comment !== undefined).length, 34)
  const uncommentedContainers = parsed.tree.nodes.filter(node => node.isContainer === true && node.key !== '$' && node.comment === undefined)
  assert.equal(uncommentedContainers.length, 0)
  assert.ok(model.jsonPreviewNodeSearchText(byKey('code')).includes('业务状态码'))
})

test('the DOC-16 JSON5 demo parses with all keys, comments and raw numbers', () => {
  const text = readFileSync(join(ROOT, 'docs/demo/json5-demo.json5'), 'utf8')
  const parsed = model.jsonPreviewParse(text, 'json5', api)
  assert.equal(parsed.ok, true)
  assert.ok(parsed.tree.nodes.length > 100)
  assert.equal(parsed.tree.root.type, 'Object')
  assert.equal(parsed.tree.root.count, 36)
  assert.equal(parsed.tree.root.display, '{36}')
  assert.ok(parsed.tokens.some(token => token.cls === 'comment'))
  assert.ok(parsed.tokens.some(token => token.cls === 'key'))
  assert.ok(parsed.tokens.some(token => token.cls === 'string'))
  assert.ok(parsed.tokens.some(token => token.cls === 'constant'))
  const big = parsed.tree.nodes.find(node => node.key === 'bigInteger')
  assert.equal(big.raw, '9007199254740993')
  assert.equal(big.display, '9007199254740993')
  const duplicates = parsed.tree.nodes.filter(node => node.key === 'duplicateKey')
  assert.equal(duplicates.length, 2)
  assert.equal(parsed.tree.nodes.filter(node => node.key === '__proto__').length, 1)
  assert.equal(parsed.tree.maxDepth > 4, true)
  assert.equal(parsed.tree.tooLarge, false)
})

test('strict json rejects JSON5 syntax while json5 mode accepts it', () => {
  const text = '{ // comment\n  a: 1,\n}'
  const strict = model.jsonPreviewParse(text, 'json', api)
  assert.equal(strict.ok, false)
  assert.equal(strict.error.code, 'parse-error')
  assert.equal(strict.error.line, 1)
  const lenient = model.jsonPreviewParse(text, 'json5', api)
  assert.equal(lenient.ok, true)
  assert.equal(lenient.tree.root.count, 1)
  assert.ok(lenient.tokens.some(token => token.cls === 'comment'))
  assert.equal(model.jsonPreviewParse('{ a: }', 'json5', api).ok, false)
})

test('the controlled tree expands by an id set and preserves duplicate keys', () => {
  const parsed = model.jsonPreviewParse('{ a: { b: 1 }, c: [2, 3] }', 'json5', api)
  const root = parsed.tree.root
  assert.equal(model.jsonPreviewVisibleNodes(parsed.tree, new Set()).length, 1)
  assert.equal(model.jsonPreviewVisibleNodes(parsed.tree, new Set(['$'])).length, 3)
  assert.equal(model.jsonPreviewVisibleNodes(parsed.tree, new Set(model.jsonPreviewContainerIds(parsed.tree))).length, 6)
  assert.equal(model.jsonPreviewContainerIds(parsed.tree).length, 3)
  const b = parsed.tree.nodes.find(node => node.key === 'b')
  const a = parsed.tree.nodes.find(node => node.key === 'a')
  assert.deepEqual(model.jsonPreviewAncestors(parsed.tree, b.id), ['$', a.id])
  assert.ok(model.jsonPreviewNodeSearchText(b).includes('1'))
})

test('row copy serialization keeps raw numbers and normalizes JSON5 strings/keys', () => {
  const parsed = model.jsonPreviewParse("{ a: 9007199254740993, b: Infinity, s: 'x\\'y', arr: [1,], c: NaN }", 'json5', api)
  assert.equal(parsed.ok, true)
  const tree = parsed.tree
  const a = tree.nodes.find(node => node.key === 'a')
  assert.equal(model.jsonPreviewSerialize(tree, a.id, false), '9007199254740993')
  assert.equal(model.jsonPreviewSerialize(tree, a.id, true), '9007199254740993')
  const s = tree.nodes.find(node => node.key === 's')
  assert.equal(model.jsonPreviewCopyValue(tree, s.id), "x'y")
  assert.equal(model.jsonPreviewSerialize(tree, s.id, false), "\"x'y\"")
  const pretty = model.jsonPreviewSerialize(tree, tree.root.id, true)
  assert.ok(pretty.includes('  "a": 9007199254740993'))
  assert.ok(pretty.includes('"b": Infinity'))
  assert.ok(pretty.includes('"c": NaN'))
  assert.equal(model.jsonPreviewSerialize(tree, tree.root.id, false).includes('\n'), false)
  assert.ok(model.JSON_PREVIEW_COPY_LIMIT === 1024 * 1024)
})

test('the tree all-fold buttons follow the expanded set and skip empty containers', () => {
  const parsed = model.jsonPreviewParse('{ a: { b: 1 }, c: [2, 3], empty: {} }', 'json5', api)
  const tree = parsed.tree
  const ids = model.jsonPreviewFoldableContainerIds(tree)
  const empty = tree.nodes.find(node => node.key === 'empty')
  assert.equal(ids.length, 3, 'root, a and c are foldable; empty {} is not')
  assert.equal(ids.includes(empty.id), false)
  assert.deepEqual(model.jsonPreviewFoldableContainerIds(undefined), [])

  const stateOf = set => model.jsonPreviewTreeFoldState(tree, set)
  assert.deepEqual(stateOf(new Set()), { canExpandAll: true, canCollapseAll: false })
  assert.deepEqual(stateOf(new Set(['$'])), { canExpandAll: true, canCollapseAll: true })
  assert.deepEqual(stateOf(new Set(ids)), { canExpandAll: false, canCollapseAll: true })
  assert.deepEqual(stateOf(new Set(['$', tree.nodes.find(node => node.key === 'a').id])), { canExpandAll: true, canCollapseAll: true })

  const withoutRoot = new Set(ids.filter(id => id !== '$'))
  assert.deepEqual(stateOf(withoutRoot), { canExpandAll: true, canCollapseAll: false },
    'a hidden expanded descendant is not something Collapse all can collapse on screen')

  const scalar = model.jsonPreviewParse('1', 'json5', api)
  assert.deepEqual(model.jsonPreviewTreeFoldState(scalar.tree, new Set(['$'])), { canExpandAll: false, canCollapseAll: false })
  assert.deepEqual(model.jsonPreviewTreeFoldState(undefined, new Set()), { canExpandAll: false, canCollapseAll: false })
})

test('source rows preserve original text and token colors', () => {
  const text = '{ a: 1 }\n'
  const parsed = model.jsonPreviewParse(text, 'json5', api)
  const rows = model.jsonPreviewSourceRows(text, parsed.tokens)
  assert.equal(rows.length, 2)
  assert.equal(rows[0].segments.map(segment => segment.text).join(''), '{ a: 1 }')
  assert.equal(rows[0].segments.some(segment => segment.cls === 'key'), true)
  assert.equal(rows[0].segments.some(segment => segment.cls === 'constant'), true)
  assert.equal(rows[1].line, 2)
})

test('source fold ranges come from the JSON AST and cover nested blocks only once per line', () => {
  const text = [
    '{',
    '  "a": {',
    '    "s": "} not a brace [",',
    '    "arr": [',
    '      1,',
    '      {"z": []}',
    '    ]',
    '  },',
    '  "empty": {}',
    '}',
  ].join('\n')
  const parsed = model.jsonPreviewParse(text, 'json5', api)
  assert.equal(parsed.ok, true)
  const folds = model.jsonPreviewSourceFoldRanges(parsed.tree)
  assert.deepEqual(folds.map(range => [range.startLine, range.endLine]), [[1, 10], [2, 8], [4, 7], [6, 6]])
  for (const range of folds) {
    assert.equal(text[range.from - 1] === '{' || text[range.from - 1] === '[', true)
    assert.equal(text[range.to] === '}' || text[range.to] === ']', true)
  }
  assert.equal(folds.some(range => range.startLine === 3), false, 'braces inside a string never fold')
  assert.equal(folds.some(range => range.startLine === 9), false, 'empty containers never fold')
})

test('minified JSON folds inline and formatted display exposes block-level folds', () => {
  const minified = '{"a":{"b":1},"arr":[1,2]}'
  const parsed = model.jsonPreviewParse(minified, 'json', api)
  const rawFolds = model.jsonPreviewSourceFoldRanges(parsed.tree)
  assert.equal(rawFolds.length, 1)
  assert.deepEqual([rawFolds[0].startLine, rawFolds[0].endLine, rawFolds[0].from, rawFolds[0].to], [1, 1, 1, minified.length - 1])

  const formatted = model.jsonPreviewSerialize(parsed.tree, '$', true)
  const formattedTree = model.jsonPreviewParse(formatted, 'json', api)
  assert.equal(formattedTree.ok, true)
  assert.deepEqual(model.jsonPreviewSourceFoldRanges(formattedTree.tree).map(range => range.startLine), [1, 2, 5])
  assert.ok(formatted.split('\n').length > minified.split('\n').length)
})

test('source folding is empty for scalars, empty containers and invalid JSON', () => {
  for (const text of ['1', 'true', 'null', '{}', '[]', '"text"']) {
    const parsed = model.jsonPreviewParse(text, 'json5', api)
    assert.equal(parsed.ok, true, text)
    assert.deepEqual(model.jsonPreviewSourceFoldRanges(parsed.tree), [], text)
  }
  const invalid = model.jsonPreviewParse('{ a: }', 'json5', api)
  assert.equal(invalid.ok, false)
  assert.deepEqual(model.jsonPreviewSourceFoldRanges(undefined), [])
})

test('JSON preview accepts a 6000-node document now that the tree limit covers composer.lock', () => {
  const text = '[' + Array(6000).fill('0').join(',') + ']'
  const parsed = model.jsonPreviewParse(text, 'json', api)
  assert.equal(parsed.ok, true)
  assert.equal(parsed.tooLarge, false)
  assert.equal(parsed.tree.nodes.length, 6001)
})

test('empty/comment-only inputs are recognized as empty', () => {
  assert.equal(model.jsonPreviewLooksEmpty(''), true)
  assert.equal(model.jsonPreviewLooksEmpty('  // only\n/* block */\n'), true)
  assert.equal(model.jsonPreviewLooksEmpty('{ "a": 1 }'), false)
})

test('the tree limits are conservative and finite', () => {
  assert.equal(model.JSON_PREVIEW_MAX_TREE_NODES, 10000)
  assert.equal(model.JSON_PREVIEW_MAX_DEPTH, 128)
})

test('every locale carries the complete JSON preview label set', () => {
  const locales = ['zh', 'zh-Hant', 'en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi']
  const keys = Object.keys(strings.JSON_PREVIEW_EN).sort()
  assert.deepEqual(Object.keys(strings.JSON_PREVIEW_STRINGS).sort(), [...locales].sort())
  for (const locale of locales) {
    assert.deepEqual(Object.keys(strings.JSON_PREVIEW_STRINGS[locale]).sort(), keys, `${locale}: key set`)
    for (const key of keys) {
      assert.ok(strings.JSON_PREVIEW_STRINGS[locale][key].trim().length > 0, `${locale}.${key}`)
    }
  }
})
