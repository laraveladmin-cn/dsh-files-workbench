#!/usr/bin/env node
/**
 * Fill the `<!--LANG_SWITCH-->` placeholder in README.md, docs/readme/*.md and
 * docs/DETAIL.*.md with the language switcher line.
 *
 * The placeholder is the single source of truth for "where the switcher goes";
 * this script regenerates the actual links so adding a language only means
 * adding a row to LOCALES and one translated file.
 *
 * The placeholder MUST stay on a line of its own, with the switcher links on
 * the next line: CommonMark treats a line starting with `<!--` as an HTML
 * block, so markdown links sharing that line would render as literal text
 * instead of links on GitHub/Gitee.
 *
 * Usage:
 *   node scripts/build-lang-switch.mjs          # rewrite files in place
 *   node scripts/build-lang-switch.mjs --check  # verify only, exit 1 on drift
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PLACEHOLDER = '<!--LANG_SWITCH-->'

/** Display order and native labels, matching `i18n/*.json`. */
const LOCALES = [
  ['zh', '简体中文'],
  ['zh-Hant', '繁體中文'],
  ['en', 'English'],
  ['ar', 'العربية'],
  ['de', 'Deutsch'],
  ['es', 'Español'],
  ['fr', 'Français'],
  ['hi', 'हिन्दी'],
  ['id', 'Bahasa Indonesia'],
  ['it', 'Italiano'],
  ['ja', '日本語'],
  ['ko', '한국어'],
  ['nl', 'Nederlands'],
  ['pl', 'Polski'],
  ['pt', 'Português'],
  ['ru', 'Русский'],
  ['th', 'ไทย'],
  ['tr', 'Türkçe'],
  ['vi', 'Tiếng Việt'],
]

/**
 * Canonical repository page of a file. Detail pages are rendered inside DSH's
 * plugin manager, whose Markdown renderer drops relative destinations (the
 * primitives' sanitizer only lets absolute URLs become links), so the switcher
 * there has to point at a real, absolute page. GitHub renders the file like any
 * other Markdown document; the repo's Gitee mirror is linked from the footer.
 */
const REPO_BLOB = 'https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main'

const HREF = {
  root: locale => `docs/readme/${locale}.md`,
  readme: locale => (locale === 'zh' ? '../../README.md' : `${locale}.md`),
  detail: locale => `${REPO_BLOB}/docs/DETAIL.${locale}.md`,
}

function switcher(current, kind) {
  return `<!--LANG_SWITCH-->\n${LOCALES.map(([locale, label]) =>
    locale === current ? `**${label}**` : `[${label}](${HREF[kind](locale)})`,
  ).join(' · ')}`
}

/**
 * Matches both layouts this script has produced:
 *   - legacy: `<!--LANG_SWITCH--> **简体中文** · …`  (links on the comment line)
 *   - current: comment line, then the links line
 * The current layout is the only one that renders as links in CommonMark.
 */
const PLACEHOLDER_LINE = /<!--LANG_SWITCH-->(?: [^\n]*)?(?:\n(?:\*\*|\[)[^\n]*)?/

const check = process.argv.includes('--check')
const problems = []
let changed = 0

function apply(file, kind, current) {
  if (!existsSync(file)) {
    problems.push(`missing: ${file}`)
    return
  }
  const source = readFileSync(file, 'utf8')
  if (!source.includes(PLACEHOLDER)) {
    problems.push(`no ${PLACEHOLDER} in ${file}`)
    return
  }
  // Replace the whole placeholder block so repeated runs stay idempotent.
  const next = source.replace(PLACEHOLDER_LINE, switcher(current, kind))
  if (next === source) return
  if (check) {
    problems.push(`out of date: ${file}`)
    return
  }
  writeFileSync(file, next)
  changed += 1
}

apply(join(ROOT, 'README.md'), 'root', 'zh')
for (const [locale] of LOCALES) {
  // zh has no docs/readme/ file: its README is the repository root one.
  if (locale !== 'zh') apply(join(ROOT, 'docs/readme', `${locale}.md`), 'readme', locale)
  apply(join(ROOT, 'docs', `DETAIL.${locale}.md`), 'detail', locale)
}

const readmeCount = readdirSync(join(ROOT, 'docs/readme')).filter(name => name.endsWith('.md')).length
// zh is the root README.md, so docs/readme/ holds every other language.
const expectedReadmes = LOCALES.length - 1
const detailCount = readdirSync(join(ROOT, 'docs')).filter(name => /^DETAIL\..+\.md$/.test(name)).length
if (readmeCount !== expectedReadmes) problems.push(`docs/readme has ${readmeCount} files, expected ${expectedReadmes}`)
if (detailCount !== LOCALES.length) problems.push(`docs has ${detailCount} DETAIL files, expected ${LOCALES.length}`)

if (problems.length > 0) {
  console.error(`build-lang-switch: ${problems.length} problem(s)`)
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}
if (check) {
  console.log(`build-lang-switch: ${LOCALES.length} languages in sync`)
} else {
  console.log(`build-lang-switch: ${changed} file(s) updated, ${LOCALES.length} languages`)
}
