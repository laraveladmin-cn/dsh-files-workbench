/**
 * Market screenshot declaration (`screenshots.json`): the community catalog
 * reads it at build time and the market renders only raster images on GitHub
 * hosting. A declaration that breaks those rules leaves the listing with no
 * screenshot and no visible error, so every rule lives here.
 *
 * The byte budget is the point of this file: a full-resolution PNG screenshot
 * is one request that raw.githubusercontent.com serves at a few dozen KB/s
 * behind a mainland proxy, which is how a 768 KB cover turned into a ten
 * second wait. Keeping the declared set small keeps the card and the lightbox
 * fast on both routes.
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DECLARATION = join(ROOT, 'screenshots.json')

/** Hosts the market accepts for absolute screenshot URLs. */
const GITHUB_HOSTS = new Set([
  'raw.githubusercontent.com',
  'user-images.githubusercontent.com',
  'camo.githubusercontent.com',
  'github.com',
])
const MAX_IMAGES = 8
const MAX_BYTES = 5 * 1024 * 1024
/** Total bytes across the declared set; the fast path for both regions. */
const BUDGET_BYTES = 640 * 1024
const RASTER = /\.(?:png|jpe?g|webp)$/i

const declared = () => {
  assert.ok(existsSync(DECLARATION), 'screenshots.json must exist beside package.json')
  const doc = JSON.parse(readFileSync(DECLARATION, 'utf8'))
  const list = Array.isArray(doc) ? doc : doc?.screenshots
  assert.ok(Array.isArray(list), 'screenshots.json must be an array or {"screenshots": [...]}')
  return list
}

const magicMatches = (file, bytes) => {
  if (file.toLowerCase().endsWith('.png')) return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  if (/\.jpe?g$/i.test(file)) return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (file.toLowerCase().endsWith('.webp')) return bytes.subarray(0, 4).toString('latin1') === 'RIFF' && bytes.subarray(8, 12).toString('latin1') === 'WEBP'
  return false
}

test('the market screenshot declaration lists 1-8 images', () => {
  const list = declared()
  assert.ok(list.length >= 1 && list.length <= MAX_IMAGES, `declare 1-${MAX_IMAGES} images, got ${list.length}`)
  for (const entry of list) {
    assert.equal(typeof entry, 'string', 'every screenshot entry must be a string')
    assert.ok(entry.trim() !== '', 'every screenshot entry must be non-empty')
  }
  assert.equal(new Set(list).size, list.length, 'screenshot entries must not repeat')
})

test('every declared screenshot resolves to a live raster image', () => {
  let total = 0
  for (const entry of declared()) {
    const value = entry.trim()
    if (/^https?:\/\//i.test(value)) {
      const url = new URL(value)
      assert.equal(url.protocol, 'https:', `absolute screenshot URLs must be https: ${value}`)
      assert.ok(GITHUB_HOSTS.has(url.hostname), `absolute screenshot URLs must use GitHub hosting: ${value}`)
      assert.ok(!/\.svg$/i.test(url.pathname), `the market does not render SVG screenshots: ${value}`)
      continue
    }
    assert.ok(!value.startsWith('/'), `relative screenshot paths must stay inside the repository: ${value}`)
    assert.ok(!value.split('/').includes('..'), `relative screenshot paths must stay inside the repository: ${value}`)
    assert.match(value, RASTER, `the market only renders raster screenshots: ${value}`)
    const file = join(ROOT, value)
    assert.ok(existsSync(file), `declared screenshot must exist in the repository: ${value}`)
    const size = statSync(file).size
    total += size
    assert.ok(size > 0 && size <= MAX_BYTES, `declared screenshot must be under 5 MiB: ${value}`)
    assert.ok(magicMatches(value, readFileSync(file).subarray(0, 16)), `declared screenshot is not a real ${value.split('.').pop().toUpperCase()}: ${value}`)
  }
  assert.ok(total <= BUDGET_BYTES, `the declared set is ${Math.round(total / 1024)} KiB; keep it under ${BUDGET_BYTES / 1024} KiB so the market card and lightbox stay fast on the mainland proxy route`)
})

test('the cover is a compressed screenshot and the README shows the same files', () => {
  const list = declared().map(entry => entry.trim())
  assert.equal(list[0], 'docs/images/preview-pinned.en.webp', 'the cover must stay the pinned-tree screenshot, English first for the card')
  // The marketplace does not localize screenshots: the card takes the first
  // three and the detail strip caps at six. The English trio leads the card;
  // the Chinese counterparts sit inside the six-shot detail strip.
  for (const name of ['preview-pinned', 'preview-menu', 'preview-selection']) {
    for (const lang of ['en', 'zh']) {
      assert.ok(list.includes(`docs/images/${name}.${lang}.webp`), `the market set must pair ${name}.${lang}.webp`)
    }
  }
  assert.ok(list.findIndex(entry => entry.endsWith('.zh.webp')) >= 3, 'Chinese shots must follow the three English card shots so the detail strip shows them')
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8')
  for (const name of ['preview-pinned', 'preview-menu', 'preview-selection', 'preview-chat', 'preview-segmented']) {
    assert.ok(readme.includes(`docs/images/${name}.zh.webp`), `README.md must reference the compressed ${name}.zh.webp`)
  }
  assert.ok(!/docs\/images\/preview-[a-z-]+\.(?:zh|en)\.jpg/.test(readme), 'README.md must not reference the retired JPEG previews')
})
