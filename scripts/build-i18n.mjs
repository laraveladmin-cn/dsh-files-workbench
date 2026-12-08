#!/usr/bin/env node
/**
 * Generate the client dictionary block and the Plugin Manager locale files from
 * the translation sources in `i18n/`.
 *
 * Sources:
 * - `i18n/zh.json` is the baseline: it defines the key set and placeholder set.
 * - every other `i18n/<locale>.json` must translate exactly that key set.
 *
 * Outputs (generated; do not edit by hand):
 * - the `// i18n:begin` … `// i18n:end` block inside `client.js`
 * - `locale/<locale>.json`, holding only `meta.title`, `meta.description` and
 *   `meta.detail` (the Plugin Manager / market display metadata)
 *
 * Usage:
 *   node scripts/build-i18n.mjs           # write outputs
 *   node scripts/build-i18n.mjs --check   # exit 1 when outputs are stale
 */

import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const ROOT = path.resolve(new URL('..', import.meta.url).pathname)
const I18N_DIR = path.join(ROOT, 'i18n')
const LOCALE_DIR = path.join(ROOT, 'locale')
const CLIENT_FILE = path.join(ROOT, 'client.js')
const BEGIN = '// i18n:begin'
const END = '// i18n:end'

/** Display order: baseline pairs first, then alphabetical. */
const ORDER = [
  'zh', 'zh-Hant', 'en',
  'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi',
]

/** Locales the DSH client ships itself; every other locale must be added. */
const BUILTIN = new Set(['zh', 'en', 'ja', 'es', 'fr', 'de', 'ru', 'pt'])

/** Fallbacks accepted for locales that are not built in. */
const FALLBACKS = new Set(['en', 'zh'])

const PLACEHOLDER = /\{([a-zA-Z][\w.]*)\}/g

const problems = []
const check = process.argv.includes('--check')

function fail(file, message) {
  problems.push(`${path.relative(ROOT, file)}: ${message}`)
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    fail(file, `invalid JSON (${error.message})`)
    return undefined
  }
}

function placeholdersOf(text) {
  return [...text.matchAll(PLACEHOLDER)].map(match => match[1]).sort().join(',')
}

function indent(text, spaces) {
  const pad = ' '.repeat(spaces)
  return text.split('\n').map(line => (line === '' ? line : pad + line)).join('\n')
}

/** Load and validate every source; returns undefined when the sources are unusable. */
function loadSources() {
  let files
  try {
    files = fs.readdirSync(I18N_DIR).filter(name => name.endsWith('.json')).sort()
  } catch (error) {
    problems.push(`i18n/: cannot read directory (${error.message})`)
    return undefined
  }

  const byLocale = new Map()
  for (const name of files) {
    const file = path.join(I18N_DIR, name)
    const locale = name.slice(0, -'.json'.length)
    const source = readJson(file)
    if (source === undefined) continue
    byLocale.set(locale, { file, locale, source })
  }

  const missing = ORDER.filter(locale => !byLocale.has(locale))
  if (missing.length > 0) problems.push(`i18n/: missing locales: ${missing.join(', ')}`)
  const unknown = [...byLocale.keys()].filter(locale => !ORDER.includes(locale))
  if (unknown.length > 0) problems.push(`i18n/: locales not in ORDER: ${unknown.join(', ')}`)

  const baseline = byLocale.get('zh')
  if (baseline === undefined) {
    problems.push('i18n/zh.json: baseline is missing')
    return undefined
  }
  validateOne(baseline, true)
  const baseKeys = Object.keys(baseline.source.strings ?? {})
  if (baseKeys.length === 0) problems.push('i18n/zh.json: strings must not be empty')
  const basePlaceholders = new Map(
    baseKeys.map(key => [key, placeholdersOf(String(baseline.source.strings[key]))]),
  )

  const locales = []
  for (const locale of ORDER) {
    const entry = byLocale.get(locale)
    if (entry === undefined) continue
    if (locale !== 'zh') {
      validateOne(entry, false)
      const strings = entry.source.strings ?? {}
      const keys = Object.keys(strings)
      const extra = keys.filter(key => !baseKeys.includes(key))
      const missingKeys = baseKeys.filter(key => !keys.includes(key))
      if (extra.length > 0) fail(entry.file, `unexpected keys: ${extra.join(', ')}`)
      if (missingKeys.length > 0) fail(entry.file, `missing keys: ${missingKeys.join(', ')}`)
      for (const key of baseKeys) {
        if (typeof strings[key] !== 'string' || strings[key].trim() === '') continue
        const expected = basePlaceholders.get(key)
        const actual = placeholdersOf(strings[key])
        if (expected !== actual) {
          fail(entry.file, `"${key}" placeholders {${actual}} do not match baseline {${expected}}`)
        }
      }
    }
    locales.push(entry)
  }
  return { baseline, baseKeys, basePlaceholders, locales }
}

function validateOne(entry, isBaseline) {
  const { file, locale, source } = entry
  if (source.locale !== locale) fail(file, `locale must be "${locale}"`)
  if (typeof source.label !== 'string' || source.label.trim() === '') {
    fail(file, 'label must be a non-empty native string')
  }
  if (isBaseline) {
    if (source.fallback !== null) fail(file, 'baseline fallback must be null')
  } else if (BUILTIN.has(locale)) {
    // Built-in languages already ship their own fallback chain in the client;
    // a declared "en" here is harmless and normalized away below.
    if (source.fallback !== null && source.fallback !== 'en') fail(file, 'built-in fallback must be null or "en"')
  } else if (!FALLBACKS.has(source.fallback)) {
    fail(file, 'fallback must be "en" or "zh"')
  }
  if (source.rtl !== undefined && typeof source.rtl !== 'boolean') fail(file, 'rtl must be a boolean')

  const meta = source.meta
  if (meta === null || typeof meta !== 'object') {
    fail(file, 'meta must be an object')
    return
  }
  for (const field of ['title', 'description']) {
    if (typeof meta[field] !== 'string' || meta[field].trim() === '') {
      fail(file, `meta.${field} must be a non-empty string`)
    }
  }
  const detail = `docs/DETAIL.${locale}.md`
  if (meta.detail !== detail) fail(file, `meta.detail must be "${detail}"`)
  else if (!fs.existsSync(path.join(ROOT, detail))) fail(file, `meta.detail file is missing: ${detail}`)

  const strings = source.strings
  if (strings === null || typeof strings !== 'object' || Array.isArray(strings)) {
    fail(file, 'strings must be an object')
    return
  }
  for (const [key, value] of Object.entries(strings)) {
    if (typeof value !== 'string' || value.trim() === '') fail(file, `"${key}" must be a non-empty string`)
  }
}

function buildBlock(sources) {
  const { locales, baseKeys } = sources
  const defs = locales.map(({ locale, source }) => {
    const label = JSON.stringify(source.label)
    const fallback = source.fallback === null ? 'null' : JSON.stringify(source.fallback)
    const builtin = BUILTIN.has(locale) ? 'true' : 'false'
    return `      { id: ${JSON.stringify(locale)}, label: ${label}, fallback: ${fallback}, builtin: ${builtin} },`
  })
  const dicts = locales.map(({ locale, source }) => {
    const ordered = {}
    for (const key of baseKeys) ordered[key] = source.strings[key]
    const literal = indent(JSON.stringify(ordered, null, 2), 6)
    return `      ${JSON.stringify(locale)}: ${literal.trimStart()},`
  })
  const rtl = locales.filter(({ source }) => source.rtl === true).map(({ locale }) => JSON.stringify(locale))

  return [
    `${BEGIN} — generated by scripts/build-i18n.mjs; edit i18n/*.json instead.`,
    '    const LOCALE_DEFS = [',
    ...defs,
    '    ]',
    '',
    '    /** Flat UI dictionaries, one per shipped locale. */',
    '    const DICTS = {',
    ...dicts,
    '    }',
    '',
    `    const RTL_LOCALES = [${rtl.join(', ')}]`,
    END,
  ].join('\n')
}

function applyBlock(block) {
  const text = fs.readFileSync(CLIENT_FILE, 'utf8')
  const begin = text.indexOf(BEGIN)
  const end = text.indexOf(END)
  if (begin === -1 || end === -1 || end < begin) {
    throw new Error(`client.js: ${BEGIN} / ${END} markers are missing`)
  }
  const lineStart = text.lastIndexOf('\n', begin) + 1
  const afterEnd = text.indexOf('\n', end)
  const tail = afterEnd === -1 ? '\n' : text.slice(afterEnd + 1)
  return text.slice(0, lineStart) + block + '\n' + tail
}

function main() {
  const sources = loadSources()
  if (sources === undefined || problems.length > 0) {
    report(problems)
    process.exit(1)
  }

  const block = buildBlock(sources)
  const outputs = new Map()
  outputs.set(CLIENT_FILE, applyBlock(block))
  for (const { locale, source } of sources.locales) {
    const meta = { meta: { title: source.meta.title, description: source.meta.description, detail: source.meta.detail } }
    outputs.set(path.join(LOCALE_DIR, `${locale}.json`), JSON.stringify(meta, null, 2) + '\n')
  }

  const stale = []
  for (const [file, content] of outputs) {
    const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : undefined
    if (current !== content) stale.push(path.relative(ROOT, file))
  }

  if (check) {
    if (stale.length > 0) {
      console.error('build-i18n: generated outputs are stale — run `node scripts/build-i18n.mjs`:')
      for (const file of stale) console.error(`  ${file}`)
      process.exit(1)
    }
    console.log(`build-i18n: ${sources.locales.length} locales in sync (${sources.baseKeys.length} keys each)`)
    return
  }

  fs.mkdirSync(LOCALE_DIR, { recursive: true })
  for (const [file, content] of outputs) fs.writeFileSync(file, content)
  if (stale.length === 0) {
    console.log(`build-i18n: ${sources.locales.length} locales already up to date (${sources.baseKeys.length} keys each)`)
  } else {
    console.log(`build-i18n: ${sources.locales.length} locales (${sources.baseKeys.length} keys each)`)
    for (const file of stale) console.log(`  wrote ${file}`)
  }
}

function report(list) {
  console.error(`build-i18n: ${list.length} problem(s)`)
  for (const item of list) console.error(`  ${item}`)
}

main()
