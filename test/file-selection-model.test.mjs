/**
 * DOC-38 selection pure rules: toggle/range/prune, operation normalization
 * (dedupe, root, directory ancestry) and CSS attribute escaping.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = name => readFileSync(join(ROOT, 'src/client', name), 'utf8')
const source = `${read('96-file-ops-model.js')}\n${read('96-file-selection-model.js')}`
const api = new Function(`${source}\nreturn {
  FILE_OPS_MAX_BATCH_ITEMS, fileOpsSelectionNormalize, fileOpsSelectionToggle,
  fileOpsSelectionRange, fileOpsSelectionPrune, fileOpsSelectionHas,
  fileOpsCssAttributeValue,
}`)()

const entry = (path, isDirectory = false) => ({ path, isDirectory, name: path.split('/').at(-1) })

test('operation normalization drops duplicates, the root and descendants of selected folders', () => {
  const normalized = api.fileOpsSelectionNormalize([
    entry('/ws/src', true),
    entry('/ws/README.md'),
    entry('/ws/src/index.js'),
    entry('/ws/README.md'),
    entry('/ws/src'),
    entry('/ws'),
    entry('/ws/src2', true),
    entry('/ws/src2/keep.txt'),
  ], { platform: 'linux', root: '/ws' })
  assert.deepEqual(normalized.map(item => item.path), ['/ws/src', '/ws/README.md', '/ws/src2'])
  assert.ok(normalized.every(item => item.isDirectory === (item.path === '/ws/src' || item.path === '/ws/src2')))
  assert.equal(api.FILE_OPS_MAX_BATCH_ITEMS, 100)
})

test('normalization does not treat sibling prefix paths as descendants and folds case on macOS/Windows', () => {
  const linux = api.fileOpsSelectionNormalize([
    entry('/ws/a', true), entry('/ws/ab/file'), entry('/ws/a/file'),
  ], { platform: 'linux', root: '/ws' })
  assert.deepEqual(linux.map(item => item.path), ['/ws/a', '/ws/ab/file'])

  const mac = api.fileOpsSelectionNormalize([
    entry('/WS/Docs', true), entry('/ws/docs/readme.md'),
  ], { platform: 'darwin', root: '/ws' })
  assert.deepEqual(mac.map(item => item.path), ['/WS/Docs'])
})

test('toggle preserves order and long selection operations keep first occurrence', () => {
  const a = entry('/ws/a.txt')
  const b = entry('/ws/b.txt')
  let selected = api.fileOpsSelectionToggle([], a)
  selected = api.fileOpsSelectionToggle(selected, b)
  assert.deepEqual(selected.map(item => item.path), ['/ws/a.txt', '/ws/b.txt'])
  selected = api.fileOpsSelectionToggle(selected, a)
  assert.deepEqual(selected.map(item => item.path), ['/ws/b.txt'])
  assert.equal(api.fileOpsSelectionHas(selected, b), true)
  assert.equal(api.fileOpsSelectionHas(selected, a), false)
})

test('range selection follows visible row order in either drag direction', () => {
  const rows = [entry('/ws/a'), entry('/ws/b'), entry('/ws/c'), entry('/ws/d')]
  assert.deepEqual(
    api.fileOpsSelectionRange(rows, '/ws/b', '/ws/d').map(item => item.path),
    ['/ws/b', '/ws/c', '/ws/d'],
  )
  assert.deepEqual(
    api.fileOpsSelectionRange(rows, '/ws/d', '/ws/b').map(item => item.path),
    ['/ws/b', '/ws/c', '/ws/d'],
  )
  assert.deepEqual(api.fileOpsSelectionRange(rows, '/ws/c', '/ws/c').map(item => item.path), ['/ws/c'])
  assert.deepEqual(api.fileOpsSelectionRange(rows, '/ws/missing', '/ws/c').map(item => item.path), ['/ws/c'])
  assert.deepEqual(api.fileOpsSelectionRange(rows, '/ws/a', '/ws/missing'), [])
})

test('prune keeps only selections still drawn and CSS escaping protects quoted attributes', () => {
  const rows = [entry('/ws/a'), entry('/ws/c')]
  assert.deepEqual(
    api.fileOpsSelectionPrune([entry('/ws/a'), entry('/ws/b'), entry('/ws/c')], rows).map(item => item.path),
    ['/ws/a', '/ws/c'],
  )
  assert.equal(api.fileOpsCssAttributeValue('a"b\\c\nd\t'), 'a\\"b\\\\c\\a d\\9 ')
})
