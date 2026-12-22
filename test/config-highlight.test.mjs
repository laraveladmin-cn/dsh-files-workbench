/**
 * DOC-18 config-highlight model tests: filename/template language rules,
 * the narrow registration suffix list, claim filtering, dotenv/gitignore
 * tokenization of fixed fixtures, plain fallbacks and 19-language labels.
 * Browser rendering checks live in the implementation record.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const modelSource = readFileSync(join(ROOT, 'src/client', '82-code-fold-model.js'), 'utf8')
  + '\n' + readFileSync(join(ROOT, 'src/client', '92-config-model.js'), 'utf8')
  + '\n' + readFileSync(join(ROOT, 'src/client', '92-config-text-model.js'), 'utf8')
const model = new Function(`${modelSource}\nreturn {
  CONFIG_PREVIEW_ID, CONFIG_PREVIEW_EXTENSIONS, CONFIG_PREVIEW_ENV_SUFFIXES,
  CONFIG_PREVIEW_IGNORE_SUFFIXES, CONFIG_PREVIEW_GITATTRIBUTES_SUFFIXES,
  configPreviewLanguageForPath, configPreviewClaimableExtensions,
  configPreviewTokenize, configPreviewNormalizeLines,
}`)()

const stringsSource = readFileSync(join(ROOT, 'src/client', '91-config-strings.js'), 'utf8')
const strings = new Function('navActiveLocale', `${stringsSource}\nreturn { CONFIG_PREVIEW_STRINGS, CONFIG_PREVIEW_EN }`)(() => 'zh')

const segmentsText = row => row.segments.map(segment => segment.text).join('')
const classesOf = row => row.segments.map(segment => segment.cls)
const rowOf = (rows, prefix) => rows.find(row => row.text.startsWith(prefix))

test('.env and .env.* are dotenv while bare .example is never a language', () => {
  assert.equal(model.configPreviewLanguageForPath('.env'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('.env.example'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('.env.local'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('.env.development'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('.env.production'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('.env.testing'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('.ENV.EXAMPLE'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('config/.env.production'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('C:\\app\\.env.testing'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('app.env'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('.gitignore'), 'gitignore')
  assert.equal(model.configPreviewLanguageForPath('.dockerignore'), 'gitignore')
  assert.equal(model.configPreviewLanguageForPath('foo.dockerignore'), 'gitignore')
  assert.equal(model.configPreviewLanguageForPath('.npmignore'), 'gitignore')
  assert.equal(model.configPreviewLanguageForPath('.prettierignore'), 'gitignore')
  assert.equal(model.configPreviewLanguageForPath('.vscodeignore'), 'gitignore')
  assert.equal(model.configPreviewLanguageForPath('.gitattributes'), 'gitattributes')
  assert.equal(model.configPreviewLanguageForPath('dir/.GITATTRIBUTES'), 'gitattributes')
  assert.equal(model.configPreviewLanguageForPath('.dockerignore.example'), 'gitignore')
  assert.equal(model.configPreviewLanguageForPath('.gitattributes.example'), 'gitattributes')
  assert.equal(model.configPreviewLanguageForPath('.npmrc'), '')
  assert.equal(model.configPreviewLanguageForPath('.envrc'), '')
  assert.equal(model.configPreviewLanguageForPath('config.example'), '')
  assert.equal(model.configPreviewLanguageForPath('model.example'), '')
  assert.equal(model.configPreviewLanguageForPath('foo.example'), '')
  assert.equal(model.configPreviewLanguageForPath('readme.example'), '')
  assert.equal(model.configPreviewLanguageForPath('.example'), '')
  assert.equal(model.configPreviewLanguageForPath(''), '')
})

test('.example is stripped exactly once before re-evaluating the name', () => {
  assert.equal(model.configPreviewLanguageForPath('.env.example'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('.gitignore.example'), 'gitignore')
  assert.equal(model.configPreviewLanguageForPath('config.json.example'), 'json')
  assert.equal(model.configPreviewLanguageForPath('deploy.yml.example'), 'yaml')
  assert.equal(model.configPreviewLanguageForPath('Makefile.example'), 'make')
  assert.equal(model.configPreviewLanguageForPath('config.example'), '')
  assert.equal(model.configPreviewLanguageForPath('config.json.example.example'), '')
  assert.equal(model.configPreviewLanguageForPath('foo.example.example'), '')
  assert.equal(model.configPreviewLanguageForPath('.env.example.example'), 'dotenv')
  assert.equal(model.configPreviewLanguageForPath('.dockerignore.example.example'), '')
})

test('the fallback claims dotenv/ignore compound suffixes and txt, never bare example', () => {
  const extensions = model.CONFIG_PREVIEW_EXTENSIONS
  for (const required of [
    'env.example', 'env.sample', 'env.template', 'env.dist',
    'env.local', 'env.development', 'env.production', 'env.testing',
    'gitignore', 'gitignore.example', 'dockerignore', 'dockerignore.example',
    'npmignore', 'prettierignore', 'vscodeignore', 'gitattributes', 'gitattributes.example',
  ]) {
    assert.ok(extensions.includes(required), `missing suffix ${required}`)
  }
  assert.equal(extensions.includes('example'), false)
  assert.equal(extensions.includes('env'), false, '.env stays with the host native preview')
  for (const forbidden of ['json', 'jsonc', 'json5', 'md', 'mdx', 'png', 'jpg', 'pdf', 'docx', 'xlsx', 'svg']) {
    assert.equal(extensions.includes(forbidden), false, `must not claim ${forbidden}`)
  }
  assert.equal(new Set(extensions).size, extensions.length, 'suffix list must be unique')
  for (const suffix of extensions) {
    const language = model.configPreviewLanguageForPath('.' + suffix)
    assert.ok(['dotenv', 'gitignore', 'gitattributes', 'text'].includes(language), `${suffix} resolved to ${language}`)
  }
  for (const suffix of model.CONFIG_PREVIEW_IGNORE_SUFFIXES) {
    assert.equal(model.configPreviewLanguageForPath('.' + suffix), 'gitignore', suffix)
    assert.ok(extensions.includes(suffix), `missing ignore suffix ${suffix}`)
  }
  for (const suffix of model.CONFIG_PREVIEW_GITATTRIBUTES_SUFFIXES) {
    assert.equal(model.configPreviewLanguageForPath('.' + suffix), 'gitattributes', suffix)
    assert.ok(extensions.includes(suffix), `missing attributes suffix ${suffix}`)
  }
})

test('suffixes already claimed by the host or another renderer are skipped', () => {
  const all = model.configPreviewClaimableExtensions([])
  assert.deepEqual(all, model.CONFIG_PREVIEW_EXTENSIONS)
  const claimed = model.configPreviewClaimableExtensions([
    { id: 'host/code', extensions: ['GitIgnore', '.env.local'] },
    { id: model.CONFIG_PREVIEW_ID, extensions: ['env.example'] },
    { id: 'host/other', extensions: ['example'] },
  ])
  assert.equal(claimed.includes('gitignore'), false)
  assert.equal(claimed.includes('env.local'), false)
  assert.equal(claimed.some(extension => extension.endsWith('example')), false)
  // Our own previous registration never blocks the current one.
  assert.equal(model.configPreviewClaimableExtensions([{ id: model.CONFIG_PREVIEW_ID, extensions: ['gitignore'] }]).includes('gitignore'), true)
  assert.equal(model.configPreviewClaimableExtensions([{ id: 'host/code', extensions: ['env.example'] }]).includes('env.example'), false)
})

test('the dotenv fixture covers comments, keys, =, values, quotes, export, escapes and interpolation', () => {
  const text = readFileSync(join(ROOT, 'test/fixtures/env/.env.example'), 'utf8')
  const rows = model.configPreviewTokenize(text, 'dotenv')
  assert.ok(rows.length >= 20)
  for (const row of rows) assert.equal(segmentsText(row), row.text, `line ${row.line} must round-trip`)

  const comment = rows.find(row => row.text.startsWith('# Application'))
  assert.ok(comment !== undefined)
  assert.deepEqual(classesOf(comment), ['comment'])

  const appName = rowOf(rows, 'APP_NAME=')
  assert.equal(appName.segments.find(segment => segment.text === 'APP_NAME').cls, 'key')
  assert.equal(appName.segments.find(segment => segment.text === '=').cls, 'operator')
  assert.equal(appName.segments.find(segment => segment.text === 'Example Admin').cls, 'value')

  const spaced = rowOf(rows, 'DB_HOST = mysql')
  assert.equal(spaced.segments.find(segment => segment.text === 'DB_HOST').cls, 'key')
  assert.ok(spaced.segments.some(segment => segment.cls === 'value' && segment.text === 'mysql'))

  const quoted = rowOf(rows, 'MAIL_FROM=')
  assert.ok(quoted.segments.some(segment => segment.cls === 'quote' && segment.text === '"'))
  assert.ok(quoted.segments.some(segment => segment.cls === 'string'))
  const single = rowOf(rows, "MAIL_DRIVER='log'")
  assert.ok(single.segments.some(segment => segment.cls === 'quote' && segment.text === "'"))
  assert.ok(single.segments.some(segment => segment.cls === 'string' && segment.text === 'log'))

  const escapeRow = rowOf(rows, 'WELCOME_MSG=')
  assert.ok(escapeRow.segments.some(segment => segment.cls === 'escape' && segment.text === '\\"'))
  assert.ok(escapeRow.segments.some(segment => segment.cls === 'escape' && segment.text === '\\n'))
  assert.ok(escapeRow.segments.some(segment => segment.cls === 'keyword' && segment.text === '${'))
  assert.ok(escapeRow.segments.some(segment => segment.cls === 'string' && segment.text === 'APP_NAME'))

  const dsn = rowOf(rows, 'DB_DSN=')
  assert.ok(dsn.segments.some(segment => segment.cls === 'keyword' && segment.text === '${'))
  assert.ok(dsn.segments.some(segment => segment.cls === 'string' && segment.text === 'DB_USER'))
  assert.ok(dsn.segments.some(segment => segment.cls === 'string' && segment.text === 'DB_DATABASE'))

  const empty = rowOf(rows, 'REDIS_PASSWORD=')
  assert.equal(empty.segments[empty.segments.length - 1].cls, 'operator')

  const inline = rowOf(rows, 'CACHE_DRIVER=')
  assert.equal(inline.segments[inline.segments.length - 1].cls, 'comment')
  assert.equal(inline.segments[inline.segments.length - 1].text, '# local cache')
  assert.ok(inline.segments.some(segment => segment.cls === 'value' && segment.text === 'redis'))

  const exported = rowOf(rows, 'export EXPORTED_FLAG=')
  assert.equal(exported.segments.find(segment => segment.text === 'export').cls, 'keyword')
  assert.ok(exported.segments.some(segment => segment.cls === 'key' && segment.text === 'EXPORTED_FLAG'))

  const indented = rows.find(row => row.text.trim() === '# indented comment')
  assert.ok(indented !== undefined)
  assert.ok(indented.segments.some(segment => segment.cls === 'comment'))

  const literalHash = rowOf(rows, 'INLINE_without_space=')
  assert.ok(literalHash.segments.some(segment => segment.cls === 'value' && segment.text === 'abc#def'))
})

test('the gitignore fixture covers comments, negation, slash forms, globs and escapes', () => {
  const text = readFileSync(join(ROOT, 'test/fixtures/ignore/.gitignore'), 'utf8')
  const rows = model.configPreviewTokenize(text, 'gitignore')
  assert.ok(rows.length >= 24)
  for (const row of rows) assert.equal(segmentsText(row), row.text, `line ${row.line} must round-trip`)

  const comment = rows.find(row => row.text.startsWith('# Dependencies'))
  assert.deepEqual(classesOf(comment), ['comment'])

  const dir = rowOf(rows, 'node_modules/')
  assert.deepEqual(classesOf(dir), ['path', 'directory'])
  assert.equal(dir.segments[0].text, 'node_modules')

  const negated = rowOf(rows, '!.env.example')
  assert.deepEqual(classesOf(negated), ['negation', 'path'])
  assert.equal(negated.segments[0].text, '!')
  assert.equal(negated.segments[1].text, '.env.example')

  const star = rowOf(rows, '*.log')
  assert.equal(star.segments[0].cls, 'glob')
  assert.equal(star.segments[0].text, '*')
  assert.equal(star.segments[1].cls, 'path')

  const doubleStar = rowOf(rows, '**/tmp/')
  assert.deepEqual(classesOf(doubleStar), ['glob', 'slash', 'path', 'directory'])
  assert.equal(doubleStar.segments[0].text, '**')

  const logs = rowOf(rows, 'logs/**')
  assert.ok(logs.segments.some(segment => segment.cls === 'glob' && segment.text === '**'))
  assert.ok(logs.segments.some(segment => segment.cls === 'slash'))

  const question = rowOf(rows, '.cache?/')
  assert.ok(question.segments.some(segment => segment.cls === 'glob' && segment.text === '?'))
  assert.equal(question.segments[question.segments.length - 1].cls, 'directory')

  const characterClass = rowOf(rows, 'coverage/[a-z]*/')
  assert.ok(characterClass.segments.some(segment => segment.cls === 'charclass' && segment.text === '[a-z]'))
  assert.equal(characterClass.segments[characterClass.segments.length - 1].cls, 'directory')

  const nested = rowOf(rows, 'docs/review/assets/**/preview-qr.png')
  assert.ok(nested.segments.some(segment => segment.cls === 'glob' && segment.text === '**'))
  assert.ok(nested.segments.some(segment => segment.cls === 'path' && segment.text === 'preview-qr.png'))

  const anchored = rowOf(rows, '/root-only.txt')
  assert.equal(anchored.segments[0].cls, 'anchor')
  assert.equal(anchored.segments[0].text, '/')
  assert.equal(anchored.segments[1].cls, 'path')

  const anchoredDir = rowOf(rows, '/var/local/')
  assert.equal(anchoredDir.segments[0].cls, 'anchor')
  assert.equal(anchoredDir.segments[anchoredDir.segments.length - 1].cls, 'directory')
  assert.ok(anchoredDir.segments.some(segment => segment.cls === 'slash'))

  const literalHash = rowOf(rows, '\\#literal-hash')
  assert.equal(literalHash.segments[0].cls, 'escape')
  assert.equal(literalHash.segments[0].text, '\\#')
  assert.equal(literalHash.segments[1].cls, 'path')

  const spaces = rowOf(rows, 'file\\ with\\ spaces.txt')
  assert.equal(spaces.segments.filter(segment => segment.cls === 'escape').length, 2)

  const middle = rowOf(rows, 'foo/**/bar')
  assert.deepEqual(classesOf(middle), ['path', 'slash', 'glob', 'slash', 'path'])
})

test('the dockerignore fixture reuses ignore syntax without misclassifying other files', () => {
  const text = readFileSync(join(ROOT, 'test/fixtures/ignore/.dockerignore'), 'utf8')
  const rows = model.configPreviewTokenize(text, 'gitignore')
  assert.ok(rows.length >= 7)
  for (const row of rows) assert.equal(segmentsText(row), row.text, `line ${row.line} must round-trip`)
  assert.deepEqual(classesOf(rows.find(row => row.text === '.git')), ['path'])
  assert.deepEqual(classesOf(rowOf(rows, '.docker/data/')), ['path', 'slash', 'path', 'directory'])
  assert.deepEqual(classesOf(rowOf(rows, '!keep/')), ['negation', 'path', 'slash', 'path', 'slash', 'path'])
  assert.equal(rowOf(rows, '**/node_modules').segments[0].cls, 'glob')
  assert.equal(rowOf(rows, '*.log').segments[0].cls, 'glob')
  assert.ok(rowOf(rows, 'build/[a-z]*').segments.some(segment => segment.cls === 'charclass'))
})

test('the gitattributes fixture distinguishes patterns, quoted paths, attributes and macros', () => {
  const text = readFileSync(join(ROOT, 'test/fixtures/gitattributes/gitattributes.txt'), 'utf8')
  const rows = model.configPreviewTokenize(text, 'gitattributes')
  assert.equal(rows.length, 9)
  for (const row of rows) assert.equal(segmentsText(row), row.text, `line ${row.line} must round-trip`)

  assert.deepEqual(classesOf(rows.find(row => row.text.startsWith('# Attributes'))), ['comment'])
  assert.deepEqual(classesOf(rowOf(rows, '* text=auto')), ['glob', 'plain', 'attribute', 'operator', 'attrvalue'])
  assert.deepEqual(classesOf(rowOf(rows, '*.png binary')), ['glob', 'path', 'plain', 'attribute'])
  assert.deepEqual(classesOf(rowOf(rows, '*.jpg ')), ['glob', 'path', 'plain', 'operator', 'attribute', 'plain', 'attribute', 'operator', 'attrvalue'])
  const glob = rowOf(rows, 'docs/**/notes?.md')
  assert.deepEqual(classesOf(glob), ['path', 'slash', 'glob', 'slash', 'path', 'glob', 'path', 'plain', 'negation', 'attribute', 'plain', 'attribute', 'operator', 'attrvalue'])
  assert.ok(glob.segments.some(segment => segment.cls === 'attrvalue' && segment.text === 'Markdown'))

  const quoted = rowOf(rows, '"path with space.txt"')
  assert.deepEqual(classesOf(quoted).slice(0, 3), ['quote', 'path', 'quote'])
  assert.equal(quoted.segments[1].text, 'path with space.txt')

  const macro = rowOf(rows, '[attr]custom')
  assert.deepEqual(classesOf(macro), ['keyword', 'attribute', 'plain', 'operator', 'attribute', 'plain', 'operator', 'attribute'])
  assert.deepEqual(classesOf(rowOf(rows, '/root-only')), ['anchor', 'path', 'plain', 'attribute'])
  assert.deepEqual(classesOf(rowOf(rows, '\\#hash.txt')), ['escape', 'path', 'plain', 'attribute'])
  assert.deepEqual(model.configPreviewTokenize('', 'gitattributes'), [])
})

test('malformed or unsupported input falls back to plain rows without throwing', () => {
  assert.deepEqual(model.configPreviewTokenize('', 'dotenv'), [])
  const crlf = model.configPreviewTokenize('\uFEFFA=1\r\n# c\r\n', 'dotenv')
  assert.equal(crlf.length, 2)
  assert.equal(segmentsText(crlf[0]), 'A=1')
  assert.equal(crlf[1].segments[0].cls, 'comment')
  const unknown = model.configPreviewTokenize('const a = 1', '')
  assert.deepEqual(classesOf(unknown[0]), ['plain'])
  const nullLanguage = model.configPreviewTokenize('A=1', null)
  assert.deepEqual(classesOf(nullLanguage[0]), ['plain'])
  const onlyNewline = model.configPreviewTokenize('\n', 'gitignore')
  assert.equal(onlyNewline.length, 1)
  assert.equal(onlyNewline[0].text, '')
  assert.deepEqual(onlyNewline[0].segments, [])
  assert.deepEqual(model.configPreviewNormalizeLines('  '), ['  '])
})

test('the fallback registration stays narrow and wires the thirteenth switch', () => {
  const client = readFileSync(join(ROOT, 'dist', 'client.js'), 'utf8')
  assert.ok(client.includes("const CONFIG_PREVIEW_ID = 'dsh-files-workbench/config-highlight'"))
  assert.ok(client.includes('function installConfigPreviewFeature()'))
  assert.ok(client.includes("ctx.effect(() => installConfigPreviewFeature(), 'files-workbench: config highlight')"))
  assert.ok(client.includes("probe: 'data-files-workbench-toggle-config-highlight'"))
  assert.ok(client.includes("setFeature('configHighlight'"))
  assert.ok(client.includes("const want = getSnapshot().features?.configHighlight !== false"))
  assert.ok(client.includes('configPreviewClaimableExtensions(snapshot)'))
  assert.ok(client.includes("queueMicrotask(sync)"))
  // The viewer only uses host theme variables (no hardcoded colours).
  const viewer = readFileSync(join(ROOT, 'src/client', '93-config-viewer.js'), 'utf8')
  assert.equal(/#[0-9a-fA-F]{3,8}\b/.test(viewer), false, 'viewer must not hardcode colours')
  assert.ok(viewer.includes('data-textpreview-line'))
  assert.ok(viewer.includes("var(--shiki-token-comment"))
})

test('every locale carries the complete config-highlight label set', () => {
  const locales = ['zh', 'zh-Hant', 'en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi']
  const keys = Object.keys(strings.CONFIG_PREVIEW_EN).sort()
  assert.deepEqual(Object.keys(strings.CONFIG_PREVIEW_STRINGS).sort(), [...locales].sort())
  assert.equal(strings.CONFIG_PREVIEW_STRINGS.zh.menuToggle, '配置文件高亮')
  assert.equal(strings.CONFIG_PREVIEW_STRINGS.en.menuToggle, 'Config file highlighting')
  for (const locale of locales) {
    assert.deepEqual(Object.keys(strings.CONFIG_PREVIEW_STRINGS[locale]).sort(), keys, `${locale}: key set`)
    for (const key of keys) {
      assert.ok(strings.CONFIG_PREVIEW_STRINGS[locale][key].trim().length > 0, `${locale}.${key}`)
    }
  }
})


test('DOC-32 .txt recognition is basename driven and never content sniffed', () => {
  const lang = model.configPreviewLanguageForPath
  for (const name of ['requirements.txt', 'requirements-dev.txt', 'requirements_test.txt', 'dev-requirements.txt', 'pip-requirements.txt', 'constraints.txt', 'constraints-dev.txt']) {
    assert.equal(lang('/x/' + name), 'requirements', name)
  }
  assert.equal(lang('/x/server/public/robots.txt'), 'robots')
  assert.equal(lang('CMakeLists.txt'), 'cmake')
  assert.equal(lang('conanfile.txt'), 'conan')
  assert.equal(lang('ads.txt'), 'ads')
  assert.equal(lang('app-ads.txt'), 'ads')
  assert.equal(lang('/.well-known/security.txt'), 'security')
  assert.equal(lang('docs/llms.txt'), 'llms')
  assert.equal(lang('humans.txt'), 'humans')
  assert.equal(lang('sitemap.txt'), 'sitemap')
  assert.equal(lang('/x/notes.txt'), 'text')
  assert.equal(lang('/x/REQUIREMENTS.TXT'), 'requirements')
  assert.equal(lang('C:\\x\\CMakeLists.TXT'), 'cmake')
  for (const no of ['myads.txt', 'robots.txt.bak', 'security.txt.bak', 'myrequirements.txt', 'requirementsfoo.txt', 'README.txt.bak', 'foo.text', 'foo.md', 'README']) {
    assert.equal(lang(no) === 'requirements' || lang(no) === 'robots' || lang(no) === 'ads' || lang(no) === 'security' || lang(no) === 'cmake' || lang(no) === 'conan' || lang(no) === 'llms' || lang(no) === 'humans' || lang(no) === 'sitemap', false, no)
  }
  assert.equal(model.CONFIG_PREVIEW_EXTENSIONS.includes('txt'), true)
  assert.equal(model.configPreviewClaimableExtensions([{ id: 'other', extensions: ['txt'] }]).includes('txt'), false)
})

test('DOC-32 requirements lineage tokenizes names, extras, operators, versions and comments', () => {
  const text = 'fastapi>=0.115.0\nuvicorn[standard]>=0.32.0\nmarkitdown[docx]>=0.1.0\npython-multipart>=0.0.12\n# a comment\n-r base.txt\n--index-url https://example.test/simple\n; python_version >= "3.10"\n'
  const rows = model.configPreviewTokenize(text, 'requirements')
  const fast = rows[0]
  assert.equal(fast.text, 'fastapi>=0.115.0')
  assert.deepEqual(classesOf(fast), ['name', 'operator', 'constant'])
  assert.equal(segmentsText(fast), fast.text)
  const uvicorn = rows[1]
  assert.deepEqual(classesOf(uvicorn), ['name', 'attribute', 'operator', 'constant'])
  assert.equal(segmentsText(uvicorn), uvicorn.text)
  const comment = rows[4]
  assert.deepEqual(classesOf(comment), ['comment'])
  assert.equal(rows[5].segments[0].cls, 'keyword')
  assert.equal(rows[6].segments[0].cls, 'keyword')
  assert.equal(rows[6].segments[2].cls, 'string')
  for (const row of rows) assert.equal(segmentsText(row), row.text)
})

test('DOC-32 robots tokenizes directives, wildcard paths, URLs and comments', () => {
  const rows = model.configPreviewTokenize('User-agent: *\nDisallow: /admin/\nAllow: /public/\nSitemap: https://example.test/sitemap.xml\n# comment\nCrawl-delay: 2\n', 'robots')
  assert.equal(rows[0].segments[0].cls, 'keyword')
  assert.equal(rows[0].segments[3].cls, 'keyword')
  assert.equal(rows[1].segments[3].cls, 'path')
  assert.equal(rows[3].segments[3].cls, 'string')
  assert.equal(rows[4].segments[0].cls, 'comment')
  assert.equal(rows[5].segments[3].cls, 'constant')
  for (const row of rows) assert.equal(segmentsText(row), row.text)
})

test('DOC-32 extra .txt tokenizers keep the exact line text', () => {
  const cases = {
    cmake: 'function(add_app)\n  set(VAR "hello")\n  add_executable(app ${VAR})\n  # note\nendfunction()\n',
    conan: '[requires]\npoco/1.9.4\n# c\n[options]\nshared=True\n',
    ads: '# comment\nexample.test, 12345, DIRECT, abc123\nownerdomain=example.test\n',
    security: 'Contact: mailto:security@example.test\nExpires: 2027-01-01T00:00:00Z\n# note\n',
    llms: '# Docs\n> summary\n- [Page](https://example.test/page)\nBase URL: https://example.test\n',
    humans: '/* TEAM */\nChef: Jane Doe\nContact: jane@example.test\n',
    sitemap: 'https://example.test/a\nhttps://example.test/b\n',
  }
  for (const [language, text] of Object.entries(cases)) {
    const rows = model.configPreviewTokenize(text, language)
    assert.ok(rows.length >= 2, language)
    let colored = false
    for (const row of rows) {
      assert.equal(segmentsText(row), row.text, `${language}: ${row.text}`)
      if (row.segments.some(segment => segment.cls !== 'plain' && segment.cls !== 'value')) colored = true
    }
    assert.equal(colored, true, `${language} should have a non-plain token`)
  }
  assert.deepEqual(classesOf(model.configPreviewTokenize('x', 'text')[0]), ['plain'])
  assert.deepEqual(classesOf(model.configPreviewTokenize('x', 'unknown')[0]), ['plain'])
})
