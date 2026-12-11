/**
 * Preview-search model tests: the pure matching, wrap-around, bounded-result,
 * cross-window splice and display-row mapping rules behind preview search
 * (DOC-12 FR-22/FR-25, AC-103).
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '75-search-model.js'), 'utf8')
const factory = new Function(`${source}\nreturn {
  SEARCH_MAX_MATCHES,
  SEARCH_CONTEXT_CHARS,
  SEARCH_DEBOUNCE_MS,
  searchEscapeRegExp,
  searchFindMatches,
  searchNextIndex,
  searchContextAround,
  searchScanInitial,
  searchScanFeed,
  searchRowsText,
  searchMapMatchToRows,
}`)
const model = factory()

test('the documented constants hold', () => {
  assert.equal(model.SEARCH_MAX_MATCHES, 5000)
  assert.equal(model.SEARCH_CONTEXT_CHARS, 160)
  assert.equal(model.SEARCH_DEBOUNCE_MS, 200)
})

test('searchEscapeRegExp defuses every regexp metacharacter', () => {
  const literal = 'a.b*c+d?e^f$g{h}i(j)k|l[m]n\\o'
  const matches = model.searchFindMatches('x' + literal + 'y', literal, true)
  assert.deepEqual(matches, [{ start: 1, end: 1 + literal.length }])
})

test('searchFindMatches finds plain, case-folded and case-sensitive matches', () => {
  assert.deepEqual(model.searchFindMatches('ab AB ab', 'ab', false), [
    { start: 0, end: 2 }, { start: 3, end: 5 }, { start: 6, end: 8 },
  ])
  assert.deepEqual(model.searchFindMatches('ab AB ab', 'ab', true), [
    { start: 0, end: 2 }, { start: 6, end: 8 },
  ])
  assert.deepEqual(model.searchFindMatches('anything', '', false), [])
  assert.deepEqual(model.searchFindMatches('', 'x', false), [])
})

test('case folding never shifts offsets (regex stays on the original text)', () => {
  /* 'İ'.toLowerCase() grows to two code points; matching must not drift. */
  const text = 'İab'
  const matches = model.searchFindMatches(text, 'ab', false)
  assert.deepEqual(matches, [{ start: 1, end: 3 }])
})

test('searchFindMatches does not overlap and honours the limit', () => {
  assert.deepEqual(model.searchFindMatches('aaaa', 'aa', true), [{ start: 0, end: 2 }, { start: 2, end: 4 }])
  const limited = model.searchFindMatches('aaaaaa', 'aa', true, 2)
  assert.equal(limited.length, 2)
})

test('searchNextIndex wraps in both directions', () => {
  assert.equal(model.searchNextIndex(3, -1, 1), 0)
  assert.equal(model.searchNextIndex(3, -1, -1), 2)
  assert.equal(model.searchNextIndex(3, 2, 1), 0)
  assert.equal(model.searchNextIndex(3, 0, -1), 2)
  assert.equal(model.searchNextIndex(0, -1, 1), -1)
  assert.equal(model.searchNextIndex(1, 0, 1), 0)
})

test('searchContextAround returns a bounded snippet near the match', () => {
  const text = 'x'.repeat(500)
  const snippet = model.searchContextAround(text, 400, 404, 160)
  assert.ok(snippet.length <= 160)
  assert.ok(snippet.endsWith('xxxx'))
  assert.equal(model.searchContextAround('', 0, 0, 160), '')
  assert.equal(model.searchContextAround('abc', 0, 1, 160).length <= 160, true)
})

/** Feed a whole text split at the given cut points and return the scan state. */
function scanInChunks(text, cuts, needle, caseSensitive, limit) {
  let state = model.searchScanInitial()
  let position = 0
  for (const cut of [...cuts, text.length]) {
    const chunk = text.slice(position, cut)
    state = model.searchScanFeed(state, chunk, chunk.length, needle, caseSensitive, limit)
    position = cut
  }
  return state
}

test('the scan finds matches inside one chunk with absolute offsets', () => {
  const state = scanInChunks('ab--ab--ab', [10], 'ab', true)
  assert.deepEqual(state.matches.map(m => m.start), [0, 4, 8])
  assert.equal(state.matches[1].end, 6)
  assert.equal(state.capped, false)
  assert.equal(state.consumed, 10)
  assert.equal(state.scannedBytes, 10)
})

test('a match spanning the window seam is found exactly once', () => {
  /* 'YZW' straddles the cut after 'XY'. */
  const state = scanInChunks('XYZW', [2], 'YZW', true)
  assert.equal(state.matches.length, 1)
  assert.equal(state.matches[0].start, 1)
  assert.equal(state.matches[0].end, 4)
})

test('a match sitting exactly on the seam is found', () => {
  const state = scanInChunks('abcdef', [3], 'def', true)
  assert.deepEqual(state.matches.map(m => [m.start, m.end]), [[3, 6]])
})

test('a match spread over three chunks is found once at its true offset', () => {
  const state = scanInChunks('012abcXY', [3, 6], 'abcXY', true)
  assert.deepEqual(state.matches.map(m => [m.start, m.end]), [[3, 8]])
})

test('the carry never grows past the needle overlap and drops window text', () => {
  const needle = 'needle'
  let state = model.searchScanInitial()
  state = model.searchScanFeed(state, 'a'.repeat(100), 100, needle, true)
  assert.ok(state.carry.length <= needle.length - 1)
  assert.equal(state.carry, 'a'.repeat(needle.length - 1))
  state = model.searchScanFeed(state, 'b'.repeat(10), 10, needle, true)
  /* Window text is dropped: the carry is only the last overlap chars. */
  assert.equal(state.carry, 'b'.repeat(needle.length - 1))
  assert.equal(state.carry.length, needle.length - 1)
})

test('the match cap stops the scan and flags it', () => {
  const state = scanInChunks('ababababab', [10], 'ab', true, 3)
  assert.equal(state.matches.length, 3)
  assert.equal(state.capped, true)
  /* Feeding more chunks after the cap does not grow the table (FR-25). */
  const after = model.searchScanFeed(state, 'ab', 2, 'ab', true, 3)
  assert.equal(after.matches.length, 3)
  assert.equal(after.capped, true)
})

test('context snippets stay bounded and follow the match', () => {
  const text = 'head-' + 'z'.repeat(50) + 'hit' + 'z'.repeat(50)
  const state = scanInChunks(text, [text.length], 'hit', true)
  assert.equal(state.matches.length, 1)
  assert.ok(state.matches[0].context.length <= model.SEARCH_CONTEXT_CHARS)
  assert.ok(state.matches[0].context.includes('hit'))
})

test('searchRowsText joins hard-cut rows without newlines and line ends with one', () => {
  const rows = [
    { text: 'abc', continuation: false },
    { text: 'def', continuation: true },
    { text: 'ghi', continuation: false },
  ]
  const { text, spans } = model.searchRowsText(rows)
  assert.equal(text, 'abcdef\nghi')
  assert.deepEqual(spans, [{ start: 0, end: 3 }, { start: 3, end: 6 }, { start: 7, end: 10 }])
})

test('searchMapMatchToRows splits a hard-cut match across display rows', () => {
  const rows = [
    { text: 'abc', continuation: false },
    { text: 'def', continuation: true },
    { text: 'ghi', continuation: false },
  ]
  const { spans } = model.searchRowsText(rows)
  /* 'cdef\ngh' spans row 0's tail, row 1 whole, the newline and row 2's head. */
  const parts = model.searchMapMatchToRows(spans, 2, 8)
  assert.deepEqual(parts, [
    { row: 0, start: 2, end: 3 },
    { row: 1, start: 0, end: 3 },
    { row: 2, start: 0, end: 1 },
  ])
  /* The added newline (offset 6) belongs to no row. */
  assert.deepEqual(model.searchMapMatchToRows(spans, 6, 7), [])
})

test('searchMapMatchToRows clamps to the matched rows only', () => {
  const rows = [{ text: 'abc', continuation: false }, { text: 'def', continuation: false }]
  const { spans } = model.searchRowsText(rows)
  assert.deepEqual(model.searchMapMatchToRows(spans, 1, 2), [{ row: 0, start: 1, end: 2 }])
  assert.deepEqual(model.searchMapMatchToRows(spans, 5, 5), [])
})
