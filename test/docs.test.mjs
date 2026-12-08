/**
 * Documentation contract tests: every locale has its README, detail page and
 * generated language switcher, and every referenced screenshot exists.
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

/** Same order/labels as scripts/build-lang-switch.mjs. */
const LOCALES = ['zh', 'zh-Hant', 'en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi']
const readmeFiles = new Map([
  ['zh', join(ROOT, 'README.md')],
  ...LOCALES.filter(locale => locale !== 'zh').map(locale => [locale, join(ROOT, 'docs/readme', `${locale}.md`)]),
])

const read = file => readFileSync(file, 'utf8')

/**
 * The switcher links must live on the line AFTER the `<!--LANG_SWITCH-->`
 * comment: CommonMark parses a line starting with `<!--` as an HTML block, so
 * links on the same line would not render as links on GitHub/Gitee.
 */
function switcherLine(source) {
  const match = source.match(/<!--LANG_SWITCH-->\n([^\n]+)/)
  assert.ok(match, 'switcher comment must be followed by a separate links line')
  return match[1]
}

test('every locale has README, DETAIL page and i18n dictionaries', () => {
  for (const locale of LOCALES) {
    assert.ok(existsSync(readmeFiles.get(locale)), `missing README for ${locale}`)
    assert.ok(existsSync(join(ROOT, 'docs', `DETAIL.${locale}.md`)), `missing DETAIL.${locale}.md`)
    assert.ok(existsSync(join(ROOT, 'i18n', `${locale}.json`)), `missing i18n/${locale}.json`)
    assert.ok(existsSync(join(ROOT, 'locale', `${locale}.json`)), `missing locale/${locale}.json`)
  }
})

test('language switcher is generated in every README and detail page', () => {
  for (const locale of LOCALES) {
    const readme = read(readmeFiles.get(locale))
    assert.ok(!readme.includes('<!--LANG_SWITCH--> '), `README ${locale} still uses the legacy one-line switcher (links would not render)`)
    switcherLine(readme)
    for (const other of LOCALES) {
      if (other === locale) continue // the current language is shown in bold, not linked
      // The Chinese README is the repository root README; build-lang-switch.mjs
      // links it as `../../README.md` from docs/readme and as `docs/readme/*.md`
      // from the root, so its target never contains a literal `zh.md`.
      const target = other === 'zh' ? 'README.md' : `${other}.md`
      assert.ok(readme.includes(target), `README ${locale} misses a link to ${other}`)
    }
    const detail = read(join(ROOT, 'docs', `DETAIL.${locale}.md`))
    assert.ok(detail.startsWith('<!--LANG_SWITCH-->\n'), `DETAIL ${locale} must start with the switcher comment on its own line`)
    const detailSwitcher = switcherLine(detail)
    // The plugin-manager's Markdown renderer drops relative destinations, so a
    // detail-page switcher must point at absolute pages or it renders as text.
    const detailLinks = [...detailSwitcher.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)]
    assert.equal(detailLinks.length, LOCALES.length - 1, `DETAIL ${locale} switcher must link every other language`)
    for (const [, , href] of detailLinks) {
      assert.match(href, /^https?:\/\//, `DETAIL ${locale} switcher link "${href}" must be absolute (relative links are not clickable in DSH's plugin detail page)`)
      assert.ok(href.includes(`DETAIL.`), `DETAIL ${locale} switcher link "${href}" must point at a DETAIL page`)
    }
  }
})

test('detail pages are not empty and point at an existing screenshot', () => {
  for (const locale of LOCALES) {
    const detail = read(join(ROOT, 'docs', `DETAIL.${locale}.md`))
    assert.ok(detail.trim().length > 400, `DETAIL ${locale} looks empty`)
    const images = [...detail.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map(match => match[1])
    assert.ok(images.length >= 1, `DETAIL ${locale} references no screenshot`)
    for (const image of images) {
      if (/^https?:/.test(image)) continue // community QR codes are hosted outside the repo
      assert.ok(existsSync(join(ROOT, 'docs', image)), `DETAIL ${locale} references missing image ${image}`)
    }
  }
})

test('community and support entry is present in every README and detail page', () => {
  const QQ_GROUP = '391528810'
  const README_LINKS = [
    'cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png',
    'www.laraveladmin.cn/dist/img/alipay.jpg',
    'www.laraveladmin.cn/dist/img/wxpay-2026.jpg',
  ]
  for (const locale of LOCALES) {
    const readme = read(readmeFiles.get(locale))
    assert.ok(readme.includes(QQ_GROUP), `README ${locale} misses the QQ group number`)
    for (const link of README_LINKS) assert.ok(readme.includes(link), `README ${locale} misses ${link}`)
    const detail = read(join(ROOT, 'docs', `DETAIL.${locale}.md`))
    assert.ok(detail.includes(QQ_GROUP), `DETAIL ${locale} misses the QQ group number`)
    assert.ok(detail.includes('docs/images/qq-group.png'), `DETAIL ${locale} misses the QQ group QR code`)
  }
})

test('README screenshots exist relative to their file', () => {
  for (const locale of LOCALES) {
    const file = readmeFiles.get(locale)
    const source = read(file)
    const images = [...source.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map(match => match[1]).filter(src => !/^https?:/.test(src))
    assert.ok(images.length >= 1, `README ${locale} references no screenshot`)
    for (const image of images) {
      assert.ok(existsSync(join(dirname(file), image)), `README ${locale} references missing image ${image}`)
    }
  }
})

test('root README and detail pages keep the docs links intact', () => {
  const rootReadme = read(join(ROOT, 'README.md'))
  for (const target of ['docs/README.md', 'docs/需求文档.md', 'docs/实现记录.md', 'LICENSE']) {
    assert.ok(rootReadme.includes(target), `README.md is missing a link to ${target}`)
  }
  for (const locale of LOCALES) {
    const detail = read(join(ROOT, 'docs', `DETAIL.${locale}.md`))
    assert.ok(detail.length > 0)
  }
})

test('documentation files are non-empty and use LF line endings', () => {
  for (const [locale, file] of readmeFiles) {
    const source = read(file)
    assert.ok(source.length > 500, `README ${locale} looks too short`)
    assert.ok(!source.includes('\r\n'), `README ${locale} uses CRLF`)
    assert.ok(statSync(file).size > 0)
  }
})
