/**
 * Segmented-preview model tests: the pure byte-window, UTF-8 and row rules
 * behind the fallback viewer for files whose single page exceeds the Host's
 * 2 MiB text cap.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '75-large-model.js'), 'utf8')
const factory = new Function(`${source}\nreturn {
  LARGE_PREVIEW_MAX_BYTES,
  LARGE_PREVIEW_MIN_BYTES,
  LARGE_PREVIEW_MAX_ROWS,
  LARGE_PREVIEW_MAX_CHARS,
  largeCutAtRows,
  largeDecodePrefix,
  largeTrimBoundary,
  largeChunkText,
  largeTextRows,
  largeSegmentPlan,
  largeFormatBytes,
  largeParseOffset,
  largePercentOf,
}`)
const model = factory()

const encoder = new TextEncoder()

test('sizes and offsets are readable and bounded', () => {
  assert.equal(model.largeFormatBytes(0), '0 B')
  assert.equal(model.largeFormatBytes(512), '512 B')
  assert.equal(model.largeFormatBytes(1024), '1.0 KB')
  assert.equal(model.largeFormatBytes(10 * 1024), '10 KB')
  assert.equal(model.largeFormatBytes(1024 * 1024), '1.0 MB')
  assert.equal(model.largeFormatBytes(5 * 1024 * 1024), '5.0 MB')
  assert.equal(model.largeFormatBytes(1024 * 1024 * 1024), '1.0 GB')
  assert.equal(model.largeFormatBytes(undefined), '0 B')

  assert.equal(model.largeParseOffset('1024', 4096), 1024)
  assert.equal(model.largeParseOffset(' 1,024 ', 4096), 1024)
  assert.equal(model.largeParseOffset('4096', 4096), 4096)
  assert.equal(model.largeParseOffset('4097', 4096), undefined)
  assert.equal(model.largeParseOffset('-1', 4096), undefined)
  assert.equal(model.largeParseOffset('1.5', 4096), undefined)
  assert.equal(model.largeParseOffset('', 4096), undefined)
  assert.equal(model.largeParseOffset('12', undefined), 12)

  assert.equal(model.largePercentOf(256, 1024), 25)
  assert.equal(model.largePercentOf(2048, 1024), 100)
  assert.equal(model.largePercentOf(1, undefined), undefined)
})

test('a single giant line is hard-wrapped and continues on the next segment', () => {
  const text = 'x'.repeat(9000)
  const bytes = encoder.encode(text)
  const plan = model.largeSegmentPlan({ bytes, offset: 0, maxChars: 2000, maxRows: 2000, hostEof: true })
  assert.equal(plan.rows.length, 5)
  assert.deepEqual(plan.rows.map(row => row.line), [1, 1, 1, 1, 1])
  assert.deepEqual(plan.rows.map(row => row.continuation), [false, true, true, true, true])
  assert.equal(plan.rows[0].text.length, 2000)
  assert.equal(plan.rows.at(-1).text.length, 1000)
  assert.equal(plan.endOffset, bytes.length)
  assert.equal(plan.eof, true)
  assert.equal(plan.endsWithNewline, false)
  assert.equal(plan.nextLineBase, 1)
  assert.equal(plan.nextStartsMidLine, true)
})

test('line numbers advance across segments and a cut line keeps its number', () => {
  const first = model.largeSegmentPlan({
    bytes: encoder.encode('a\nb\nc'),
    offset: 0,
    hostEof: false,
  })
  assert.deepEqual(first.rows.map(row => [row.line, row.text]), [[1, 'a'], [2, 'b'], [3, 'c']])
  assert.equal(first.newlines, 2)
  assert.equal(first.nextLineBase, 3)
  assert.equal(first.nextStartsMidLine, true)

  const second = model.largeSegmentPlan({
    bytes: encoder.encode('c\n'),
    offset: first.endOffset,
    lineBase: first.nextLineBase,
    startsMidLine: first.nextStartsMidLine,
    hostEof: true,
  })
  assert.deepEqual(second.rows.map(row => [row.line, row.text]), [[3, 'c']])
  assert.equal(second.endsWithNewline, true)
  assert.equal(second.nextLineBase, 4)
  assert.equal(second.nextStartsMidLine, false)
})

test('a window with too many short lines is cut at the row budget', () => {
  const bytes = encoder.encode('a\nb\nc\nd\ne\n')
  const plan = model.largeSegmentPlan({
    bytes,
    offset: 0,
    maxRows: 3,
    hostEof: true,
  })
  // maxRows 3 reserves one row for a possible wrapped chunk, so the newline
  // budget is two and the window stops after the second newline.
  assert.deepEqual(plan.rows.map(row => row.text), ['a', 'b'])
  assert.equal(plan.endOffset, 4)
  assert.equal(plan.eof, false, 'a cut window must not report EOF even when the host did')
  assert.equal(plan.take, 4)
})

test('the row budget also reserves room for wrapped long lines', () => {
  const giant = 'y'.repeat(5000)
  const shorts = 'line\n'.repeat(100)
  const bytes = new TextEncoder().encode(giant + '\n' + shorts)
  const plan = model.largeSegmentPlan({
    bytes,
    offset: 0,
    maxBytes: 12000,
    maxRows: 50,
    maxChars: 1000,
    lineBase: 1,
    hostEof: false,
  })
  assert.ok(plan.rows.length <= 50, `rows ${plan.rows.length} must stay within the budget`)
  assert.equal(plan.rows[0].text.length, 1000)
  assert.equal(plan.rows.filter(row => row.continuation === false).length > 0, true)
})

test('a code point split by the byte window is left for the next read', () => {
  const bytes = encoder.encode('a😀b')
  const first = model.largeSegmentPlan({ bytes, offset: 0, maxBytes: 3, hostEof: false })
  assert.equal(first.endOffset, 1, 'only the ASCII prefix is consumed')
  assert.equal(first.text, 'a')
  assert.equal(first.eof, false)

  const second = model.largeSegmentPlan({
    bytes: bytes.subarray(first.endOffset),
    offset: first.endOffset,
    hostEof: true,
  })
  assert.equal(second.text, '😀b')
  assert.equal(second.endOffset, bytes.length)
})

test('a BOM is hidden and invalid bytes are replaced without stalling', () => {
  const bom = new Uint8Array([0xEF, 0xBB, 0xBF, ...encoder.encode('hi')])
  const bomPlan = model.largeSegmentPlan({ bytes: bom, offset: 0, hostEof: true })
  assert.equal(bomPlan.text, 'hi')
  assert.equal(bomPlan.rows[0].line, 1)

  const invalid = new Uint8Array([0x61, 0xFF, 0x62])
  const invalidPlan = model.largeSegmentPlan({ bytes: invalid, offset: 0, hostEof: true })
  assert.equal(invalidPlan.invalid, true)
  assert.equal(invalidPlan.text.includes('\uFFFD'), true)
  assert.equal(invalidPlan.endOffset, 3, 'invalid bytes still make progress')
})

test('only an incomplete trailing sequence is trimmed', () => {
  const emoji = new Uint8Array([0x61, 0xF0, 0x9F, 0x98, 0x80, 0x62])
  assert.equal(model.largeTrimBoundary(emoji, 3), 1)
  assert.equal(model.largeTrimBoundary(emoji, 6), undefined)
  assert.equal(model.largeTrimBoundary(new Uint8Array([0x61, 0xFF, 0x62]), 3), undefined)
  assert.equal(model.largeTrimBoundary(new Uint8Array([0xE2, 0x82]), 2), 0)
})

test('NUL bytes become visible without breaking the row model', () => {
  const bytes = new Uint8Array([0x61, 0x00, 0x62])
  const plan = model.largeSegmentPlan({ bytes, offset: 0, hostEof: true })
  assert.equal(plan.nul, true)
  assert.equal(plan.rows[0].text, 'a␀b')
})

test('CRLF keeps one row per source line', () => {
  const plan = model.largeSegmentPlan({ bytes: encoder.encode('a\r\nb\r\n'), offset: 0, hostEof: true })
  assert.deepEqual(plan.rows.map(row => [row.line, row.text]), [[1, 'a'], [2, 'b']])
  assert.equal(plan.newlines, 2)
  assert.equal(plan.endsWithNewline, true)
})

test('an empty file and a jump cursor stay well defined', () => {
  const empty = model.largeSegmentPlan({ bytes: new Uint8Array(0), offset: 0, hostEof: true })
  assert.deepEqual(empty.rows, [])
  assert.equal(empty.eof, true)
  assert.equal(empty.endOffset, 0)

  const jumped = model.largeSegmentPlan({
    bytes: encoder.encode('one\ntwo'),
    offset: 100,
    lineBase: null,
    startsMidLine: true,
    hostEof: true,
  })
  assert.deepEqual(jumped.rows.map(row => row.line), [null, null])
  assert.equal(jumped.rows[0].continuation, true)
  assert.equal(jumped.nextLineBase, null)
})

test('the row and character budgets are positive integers', () => {
  assert.equal(model.LARGE_PREVIEW_MAX_BYTES, 256 * 1024)
  assert.equal(model.LARGE_PREVIEW_MIN_BYTES, 16 * 1024)
  assert.equal(model.LARGE_PREVIEW_MAX_ROWS, 2000)
  assert.equal(model.LARGE_PREVIEW_MAX_CHARS, 2000)
  assert.deepEqual(model.largeChunkText('abcdef', 2), ['ab', 'cd', 'ef'])
  assert.deepEqual(model.largeChunkText('', 2), [''])
  assert.equal(model.largeCutAtRows(encoder.encode('a\nb\nc'), 2), 4)
  assert.equal(model.largeDecodePrefix(new Uint8Array(0), 0).take, 0)
})
