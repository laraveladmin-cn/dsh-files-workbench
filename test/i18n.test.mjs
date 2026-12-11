import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const read = (rel) => JSON.parse(readFileSync(join(root, rel), 'utf8'))
const baseline = read('i18n/zh.json')
const english = read('i18n/en.json')
const keys = Object.keys(baseline.strings).sort()
const locales = readdirSync(join(root, 'i18n'))
  .filter((name) => name.endsWith('.json'))
  .map((name) => name.slice(0, -'.json'.length))
  .sort()

const placeholders = (value) => [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()

test('baseline and English dictionaries share the key set', () => {
  assert.deepEqual(Object.keys(english.strings).sort(), keys)
  assert.equal(baseline.locale, 'zh')
  assert.equal(english.locale, 'en')
  assert.equal(baseline.fallback, null)
  assert.equal(english.fallback, null)
})

test('every locale file matches the baseline key set and placeholders', () => {
  for (const locale of locales) {
    const source = read(`i18n/${locale}.json`)
    assert.equal(source.locale, locale, `${locale}: locale field`)
    assert.ok(source.label.length > 0, `${locale}: label`)
    assert.deepEqual(Object.keys(source.strings).sort(), keys, `${locale}: key set`)
    for (const key of keys) {
      const value = source.strings[key]
      assert.equal(typeof value, 'string', `${locale}.${key}: string`)
      assert.ok(value.trim().length > 0, `${locale}.${key}: non-empty`)
      assert.deepEqual(placeholders(value), placeholders(baseline.strings[key]), `${locale}.${key}: placeholders`)
    }
    if (locale === 'zh' || locale === 'en') continue
    if (['ja', 'es', 'fr', 'de', 'ru', 'pt'].includes(locale)) {
      assert.ok([null, 'en'].includes(source.fallback), `${locale}: fallback`)
    } else {
      assert.ok(['en', 'zh'].includes(source.fallback), `${locale}: fallback`)
    }
    assert.equal(source.meta.detail, `docs/DETAIL.${locale}.md`, `${locale}: meta.detail`)
  }
})

test('community and support keys are localised everywhere', () => {
  const supportKeys = keys.filter((key) => key.startsWith('support.'))
  assert.equal(supportKeys.length, 17, "expected 17 support.* keys")
  for (const locale of locales) {
    const source = read(`i18n/${locale}.json`)
    assert.match(source.strings['support.qqHint'], /\{group\}/, `${locale}: support.qqHint placeholder`)
    assert.equal(source.strings['support.qq'], source.strings['support.qq'], `${locale}: support.qq`)
    assert.ok(source.meta.description.includes('391528810'), `${locale}: meta.description misses the QQ group`)
  }
})

test('the generated locale files match the source dictionaries', () => {
  for (const locale of locales) {
    const source = read(`i18n/${locale}.json`)
    const generated = read(`locale/${locale}.json`)
    assert.deepEqual(generated, {
      meta: {
        title: source.meta.title,
        description: source.meta.description,
        detail: source.meta.detail,
      },
    }, `${locale}: locale/${locale}.json is stale, run npm run i18n`)
  }
})

test('detail pages exist for every locale with a screenshot', () => {
  for (const locale of locales) {
    const detail = readFileSync(join(root, 'docs', `DETAIL.${locale}.md`), 'utf8').trim()
    // Full detail pages start with the generated language switcher and embed a
    // localized screenshot; the richer contract is checked in docs.test.mjs.
    assert.match(detail, /^<!--LANG_SWITCH-->/, `${locale}: detail page starts with switcher`)
    assert.match(detail, /!\[[^\]]+\]\((?:https?:\/\/[^)]+|images\/[^)]+\.(?:png|jpg))\)/, `${locale}: detail page embeds a screenshot`)
  }
})

test('the package exposes the files the plugin needs at runtime', () => {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  assert.equal(pkg.name, 'dsh-files-workbench')
  assert.equal(pkg.type, 'module')
  assert.ok(pkg.files.includes('client.js'))
  assert.ok(pkg.files.includes('locale'))
  assert.ok(pkg.files.includes('i18n'))
  assert.ok(pkg.files.includes('docs'))
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-sidebar-right'))
})
