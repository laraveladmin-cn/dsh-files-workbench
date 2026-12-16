/**
 * DOC-17 code-folding model tests: language mapping (including compound
 * `.blade.php` precedence), size thresholds, and the pure Blade block-directive
 * folding rules. The browser chunk is exercised through the isolated-host CDP
 * check in the implementation record; these tests keep the pure rules honest.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { computeBladeFoldRanges } from '../src/fold/blade-fold.js'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '82-code-fold-model.js'), 'utf8')
  + '\n' + readFileSync(join(ROOT, 'src/client', '81-code-fold-nginx-model.js'), 'utf8')
const model = new Function(`${source}\nreturn {
  CODE_FOLD_LANGUAGES,
  CODE_FOLD_EXTENSIONS,
  CODE_FOLD_ID,
  CODE_FOLD_MAX_BYTES,
  CODE_FOLD_MAX_LINES,
  CODE_FOLD_FOLD_ALL_LIMIT,
  CODE_FOLD_CHUNK_GROUPS,
  codeFoldFileName,
  codeFoldSuffixOf,
  codeFoldLanguageForPath,
  codeFoldIsSupportedPath,
  codeFoldIsLarge,
  codeFoldLineColumn,
  codeFoldCountLines,
  codeFoldFailureCode,
  codeFoldChunkGroupForLanguage,
  codeFoldLanguageSupportsFolding,
  codeFoldPhpPlain,
}`)()

const stringsSource = readFileSync(join(ROOT, 'src/client', '81-code-fold-strings.js'), 'utf8')
const stringsResult = new Function(`${stringsSource}\nreturn { CODE_FOLD_STRINGS, CODE_FOLD_EN, codeFoldText }`)()

test('the supported list maps every documented language and extension', () => {
  const cases = {
    'a.js': 'js', 'a.mjs': 'js', 'a.cjs': 'js', 'a.jsx': 'jsx',
    'a.ts': 'ts', 'a.mts': 'ts', 'a.cts': 'ts', 'a.tsx': 'tsx',
    'a.py': 'python', 'a.pyw': 'python', 'a.pyi': 'python', 'a.java': 'java',
    'a.c': 'cpp', 'a.h': 'cpp', 'a.cc': 'cpp', 'a.cpp': 'cpp', 'a.cxx': 'cpp',
    'a.hh': 'cpp', 'a.hpp': 'cpp', 'a.hxx': 'cpp',
    'a.go': 'go', 'a.rs': 'rust', 'a.php': 'php',
    'a.css': 'css', 'a.scss': 'scss', 'a.sass': 'sass', 'a.less': 'less',
    'a.html': 'html', 'a.htm': 'html', 'a.xhtml': 'html',
    'a.yaml': 'yaml', 'a.yml': 'yaml', 'a.sql': 'sql',
    'a.xml': 'xml', 'a.xsd': 'xml', 'a.xsl': 'xml', 'a.xslt': 'xml', 'a.plist': 'xml',
    'a.iml': 'xml', '.idea/test.iml': 'xml', 'a.ipr': 'xml', 'a.iws': 'xml', 'a.pom': 'xml',
    'a.csproj': 'xml', 'a.vbproj': 'xml', 'a.fsproj': 'xml', 'a.props': 'xml', 'a.targets': 'xml',
    'a.nuspec': 'xml', 'a.resx': 'xml', 'a.xaml': 'xml', 'a.wsdl': 'xml', 'a.rss': 'xml',
    'a.atom': 'xml', 'a.xlf': 'xml', 'a.xliff': 'xml', 'a.dtd': 'xml', 'a.xib': 'xml',
    'a.storyboard': 'xml', 'a.kml': 'xml', 'a.gpx': 'xml', 'a.rdf': 'xml', 'a.xul': 'xml',
    'a.vue': 'vue',
    'a.blade.php': 'blade', 'a.blade': 'blade',
    'a.sh': 'shell', 'a.bash': 'shell', 'a.zsh': 'shell',
    'nginx.conf': 'nginx', '.docker/nginx/vhost_testing/hyperf.laraveladmin.cn.conf': 'nginx', 'app.conf': 'ini', 'foo.conf': 'ini',
    '.gitmodules': 'gitconfig', '.gitconfig': 'gitconfig', 'x.gitconfig': 'gitconfig',
  }
  for (const [path, language] of Object.entries(cases)) {
    assert.equal(model.codeFoldLanguageForPath(path), language, path)
    assert.equal(model.codeFoldIsSupportedPath(path), true, path)
  }
  assert.equal(model.codeFoldLanguageForPath('a.blade.php'), 'blade', 'compound suffix must win')
  assert.equal(model.codeFoldLanguageForPath('a.php'), 'php', 'plain PHP stays PHP')
  assert.equal(model.codeFoldLanguageForPath('a.jsx'), 'jsx')
  assert.equal(model.codeFoldLanguageForPath('a.json'), '')
  assert.equal(model.codeFoldLanguageForPath('a.md'), '')
  assert.equal(model.codeFoldLanguageForPath('a.rb'), '')
  assert.equal(model.codeFoldLanguageForPath('a.blade.php.txt'), '')
  assert.equal(model.codeFoldLanguageSupportsFolding('ini'), false, 'INI fallback has no plugin fold toolbar')
  assert.equal(model.codeFoldLanguageSupportsFolding('nginx'), true)
  assert.equal(model.codeFoldLanguageForPath('Makefile'), '')
  assert.equal(model.codeFoldLanguageForPath('a.svg'), '', 'SVG keeps the host image preview')
  assert.equal(model.codeFoldLanguageForPath('a.xhtml'), 'html')
  assert.ok(model.CODE_FOLD_EXTENSIONS.includes('blade.php'))
})

test('tag-less PHP snippets are detected for plain-PHP highlighting and folding', () => {
  assert.equal(model.codeFoldPhpPlain('<?php\nfunction f() {}\n'), false)
  assert.equal(model.codeFoldPhpPlain('<?= $name ?>\n'), false)
  assert.equal(model.codeFoldPhpPlain('<? short ?>\n'), false)
  assert.equal(model.codeFoldPhpPlain("function demo($x) {\n  return $x;\n}\n"), true)
  assert.equal(model.codeFoldPhpPlain("$value = 1;\n"), true)
  assert.equal(model.codeFoldPhpPlain("class Foo {\n  public function bar() {}\n}\n"), true)
  assert.equal(model.codeFoldPhpPlain('<!doctype html>\n<div>plain html</div>\n'), false)
  assert.equal(model.codeFoldPhpPlain(''), false)
})

test('every supported language maps to its lazy chunk group', () => {
  assert.deepEqual(Object.keys(model.CODE_FOLD_CHUNK_GROUPS).sort(), [
    'blade', 'cpp', 'css', 'dockerfile', 'gitconfig', 'go', 'html', 'java', 'js', 'jsx', 'less',
    'nginx', 'php', 'python', 'rust', 'sass', 'scss', 'shell', 'sql', 'ts', 'tsx', 'vue', 'xml', 'yaml',
  ].sort())
  const expected = {
    js: 'js', jsx: 'js', ts: 'js', tsx: 'js', python: 'python', java: 'java', cpp: 'cpp',
    go: 'go', rust: 'rust', php: 'php', css: 'styles', scss: 'styles', sass: 'styles', less: 'styles',
    html: 'html', yaml: 'yaml', sql: 'sql', xml: 'xml', vue: 'vue', blade: 'blade', nginx: 'nginx',
    shell: 'shell', gitconfig: 'gitconfig', dockerfile: 'dockerfile',
  }
  for (const [language, group] of Object.entries(expected)) {
    assert.equal(model.codeFoldChunkGroupForLanguage(language), group, language)
  }
  assert.equal(model.codeFoldChunkGroupForLanguage('unknown'), '')
})

test('the size thresholds are the documented defaults', () => {
  assert.equal(model.CODE_FOLD_MAX_BYTES, 5 * 1024 * 1024)
  assert.equal(model.CODE_FOLD_MAX_LINES, 50000)
  assert.equal(model.CODE_FOLD_FOLD_ALL_LIMIT, 2000)
  assert.equal(model.CODE_FOLD_ID, 'dsh-files-workbench/code-fold')
  assert.equal(model.codeFoldIsLarge(5 * 1024 * 1024, 10), false)
  assert.equal(model.codeFoldIsLarge(5 * 1024 * 1024 + 1, 10), true)
  assert.equal(model.codeFoldIsLarge(10, 50001), true)
})

test('line/column and line-count helpers handle trailing newlines', () => {
  assert.deepEqual(model.codeFoldLineColumn('ab\ncd\n', 0), { line: 1, column: 1 })
  assert.deepEqual(model.codeFoldLineColumn('ab\ncd\n', 3), { line: 2, column: 1 })
  assert.deepEqual(model.codeFoldLineColumn('ab\ncd\n', 6), { line: 3, column: 1 })
  assert.equal(model.codeFoldCountLines(''), 1)
  assert.equal(model.codeFoldCountLines('a'), 1)
  assert.equal(model.codeFoldCountLines('a\n'), 1)
  assert.equal(model.codeFoldCountLines('a\nb'), 2)
  assert.equal(model.codeFoldCountLines('a\nb\n'), 2)
  assert.equal(model.codeFoldFailureCode({ ok: false, error: { code: 'workspace-file/too-large' } }), 'workspace-file/too-large')
  assert.equal(model.codeFoldFailureCode(undefined), 'gateway/internal')
})

test('Blade block directives fold, including nesting and separators', () => {
  const text = [
    '<div>',
    '@if($show)',
    '  @foreach($items as $item)',
    '    <p>{{ $item }}</p>',
    '  @endforeach',
    '@else',
    '  <p>none</p>',
    '@endif',
    '</div>',
  ].join('\n')
  const ranges = computeBladeFoldRanges(text)
  assert.deepEqual(ranges.map(range => [range.name, range.openLine, range.closeLine]), [
    ['if', 2, 8],
    ['foreach', 3, 5],
  ])
  assert.ok(ranges[0].from < ranges[0].to)
})

test('Blade directives inside comments, strings and @verbatim do not fold', () => {
  const comments = '{{-- @if($x)\n@endif --}}\n@if($y)\n@endunless\n@endif\n'
  assert.deepEqual(computeBladeFoldRanges(comments).map(range => [range.name, range.openLine, range.closeLine]), [
    ['if', 3, 5],
  ])
  const verbatim = '@verbatim\n@if($x)\n@endif\n@endverbatim\n<div></div>\n'
  assert.deepEqual(computeBladeFoldRanges(verbatim).map(range => [range.name, range.openLine, range.closeLine]), [
    ['verbatim', 1, 4],
  ])
  const attr = '<div title="@if($x)">x</div>\n@if($y)\ny\n@endif\n'
  assert.deepEqual(computeBladeFoldRanges(attr).map(range => [range.name, range.openLine, range.closeLine]), [
    ['if', 2, 4],
  ])
  const quoted = '@if($x === "@endif")\nbody\n@endif\n'
  assert.deepEqual(computeBladeFoldRanges(quoted).map(range => [range.name, range.openLine, range.closeLine]), [
    ['if', 1, 3],
  ])
})

test('Blade @forelse/@empty and @section closers behave as blocks', () => {
  const forelse = '@forelse($xs as $x)\n{{ $x }}\n@empty\nnone\n@endforelse\n'
  assert.deepEqual(computeBladeFoldRanges(forelse).map(range => range.name), ['forelse'])
  const section = "@section('content')\nhi\n@show\n"
  assert.deepEqual(computeBladeFoldRanges(section).map(range => [range.name, range.openLine, range.closeLine]), [['section', 1, 3]])
  const php = '@php\n$x = 1;\n@endphp\n'
  assert.deepEqual(computeBladeFoldRanges(php).map(range => range.name), ['php'])
  const switchBlock = '@switch($x)\n@case(1)\n@break\n@endswitch\n'
  assert.deepEqual(computeBladeFoldRanges(switchBlock).map(range => range.name), ['switch'])
})

test('every locale carries the full code-fold key set', () => {
  const locales = ['zh', 'zh-Hant', 'en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi']
  const keys = Object.keys(stringsResult.CODE_FOLD_EN).sort()
  assert.deepEqual(Object.keys(stringsResult.CODE_FOLD_STRINGS).sort(), [...locales].sort())
  for (const locale of locales) {
    assert.deepEqual(Object.keys(stringsResult.CODE_FOLD_STRINGS[locale]).sort(), keys, `${locale}: key set`)
    for (const key of keys) {
      assert.ok(stringsResult.CODE_FOLD_STRINGS[locale][key].trim().length > 0, `${locale}.${key}: non-empty`)
    }
  }
  assert.equal(stringsResult.CODE_FOLD_STRINGS.en.menuToggle, 'Code folding preview')
  assert.equal(stringsResult.CODE_FOLD_STRINGS.zh.menuToggle, '代码折叠预览')
})
