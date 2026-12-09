/**
 * HTML → CSS class/id navigation: linked stylesheets and inline <style> blocks.
 */
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  findHtmlClassTarget,
  findHtmlFileReference,
  findStyleImportTarget,
  isHtmlFile,
  isStyleFile,
} from '../host/html-css.js'

/**
 * Create one HTML file that links a stylesheet and carries an inline style.
 * @param root - temp directory.
 * @returns HTML path.
 */
function fixture(root) {
  mkdirSync(root, { recursive: true })
  writeFileSync(join(root, 'style.css'), '.btn { color: red; }\n\n#main { color: green; }\n')
  const html = join(root, 'index.html')
  writeFileSync(html, [
    '<!doctype html>',
    '<html><head>',
    '  <link rel="stylesheet" href="./style.css">',
    '  <style>',
    '    .inline-class { color: blue; }',
    '  </style>',
    '</head><body>',
    '  <div class="btn primary inline-class" id="main">hello</div>',
    '</body></html>',
    '',
  ].join('\n'))
  return html
}

test('only .html/.htm documents take the fallback', () => {
  assert.equal(isHtmlFile('/tmp/a.html'), true)
  assert.equal(isHtmlFile('/tmp/a.HTM'), true)
  assert.equal(isHtmlFile('/tmp/a.vue'), false)
  assert.equal(isHtmlFile(undefined), false)
})

test('a class token jumps into the linked stylesheet', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-html-'))
  try {
    const html = fixture(root)
    const result = await findHtmlClassTarget(html, { line: 7, character: 15 })
    assert.equal(result.path, join(root, 'style.css'))
    assert.equal(result.line, 0)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('an inline style class resolves inside the same document', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-html-'))
  try {
    const html = fixture(root)
    const result = await findHtmlClassTarget(html, { line: 7, character: 30 })
    assert.equal(result.path, html)
    assert.equal(result.line, 4)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('an id token resolves to its selector', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-html-'))
  try {
    const html = fixture(root)
    const result = await findHtmlClassTarget(html, { line: 7, character: 45 })
    assert.equal(result.path, join(root, 'style.css'))
    assert.equal(result.line, 2)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('indented Sass linked from HTML resolves selector lines', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-html-sass-'))
  try {
    writeFileSync(join(root, 'style.sass'), '.sass-class\n  color: red\n')
    const html = join(root, 'index.html')
    writeFileSync(html, '<link rel="stylesheet" href="./style.sass">\n<div class="sass-class">hi</div>\n')
    const result = await findHtmlClassTarget(html, { line: 1, character: 15 })
    assert.equal(result.path, join(root, 'style.sass'))
    assert.equal(result.line, 0)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('SCSS @use/@import partials are followed', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-html-scss-'))
  try {
    mkdirSync(join(root, 'partials'), { recursive: true })
    writeFileSync(join(root, 'main.scss'), "@use './partials/buttons';\n@import './partials/colors';\n")
    writeFileSync(join(root, 'partials', '_buttons.scss'), '.partial-btn { color: red; }\n')
    writeFileSync(join(root, 'partials', '_colors.scss'), '.partial-color { color: blue; }\n')
    const html = join(root, 'index.html')
    writeFileSync(html, '<link rel="stylesheet" href="./main.scss">\n<div class="partial-btn partial-color">hi</div>\n')
    const first = await findHtmlClassTarget(html, { line: 1, character: 15 })
    assert.equal(first.path, join(root, 'partials', '_buttons.scss'))
    assert.equal(first.line, 0)
    const second = await findHtmlClassTarget(html, { line: 1, character: 30 })
    assert.equal(second.path, join(root, 'partials', '_colors.scss'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('LESS nested selectors and indented Stylus resolve', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-html-less-'))
  try {
    writeFileSync(join(root, 'style.less'), '.less-class {\n  .nested-less { color: red; }\n}\n')
    writeFileSync(join(root, 'style.styl'), '.styl-class\n  color red\n')
    const html = join(root, 'index.html')
    writeFileSync(html, '<link rel="stylesheet" href="./style.less">\n<link rel="stylesheet" href="./style.styl">\n<div class="less-class nested-less styl-class">hi</div>\n')
    const less = await findHtmlClassTarget(html, { line: 2, character: 15 })
    assert.equal(less.path, join(root, 'style.less'))
    assert.equal(less.line, 0)
    const nested = await findHtmlClassTarget(html, { line: 2, character: 27 })
    assert.equal(nested.path, join(root, 'style.less'))
    assert.equal(nested.line, 1)
    const stylus = await findHtmlClassTarget(html, { line: 2, character: 39 })
    assert.equal(stylus.path, join(root, 'style.styl'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a missing selector or plain text has no target', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-html-'))
  try {
    const html = fixture(root)
    assert.equal(await findHtmlClassTarget(html, { line: 7, character: 20 }), undefined)
    assert.equal(await findHtmlClassTarget(html, { line: 7, character: 53 }), undefined)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

/**
 * Position of a token inside a text, plus an optional offset into the token.
 * @param text - file content.
 * @param token - marker to locate.
 * @param extra - extra characters into the token.
 * @returns zero-based `{ line, character }`.
 */
function positionOf(text, token, extra = 0) {
  const offset = text.indexOf(token)
  assert.ok(offset >= 0, 'token not found: ' + token)
  const before = text.slice(0, offset + extra)
  return { line: (before.match(/\n/g) ?? []).length, character: offset + extra - (before.lastIndexOf('\n') + 1) }
}

test('only CSS and its preprocessors take the stylesheet branch', () => {
  assert.equal(isStyleFile('/tmp/a.css'), true)
  assert.equal(isStyleFile('/tmp/a.SCSS'), true)
  assert.equal(isStyleFile('/tmp/a.less'), true)
  assert.equal(isStyleFile('/tmp/a.styl'), true)
  assert.equal(isStyleFile('/tmp/a.html'), false)
  assert.equal(isStyleFile(undefined), false)
})

test('a clicked href/src reference opens the referenced file', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-html-ref-'))
  try {
    writeFileSync(join(root, 'style.css'), '.x { color: red; }\n')
    writeFileSync(join(root, 'app.js'), 'console.log(1)\n')
    const html = join(root, 'index.html')
    const text = [
      '<!doctype html>',
      '<link rel="stylesheet" href="./style.css">',
      '<script src="app.js"></script>',
    ].join('\n')
    writeFileSync(html, text)
    const css = await findHtmlFileReference(html, positionOf(text, './style.css', 5))
    assert.equal(css.path, join(root, 'style.css'))
    assert.equal(css.line, 0)
    const js = await findHtmlFileReference(html, positionOf(text, 'app.js', 2))
    assert.equal(js.path, join(root, 'app.js'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('remote, anchor, missing and media references stay inert', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-html-ref-'))
  try {
    const html = join(root, 'index.html')
    const text = [
      '<a href="https://example.com/x.css">web</a>',
      '<a href="#section">anchor</a>',
      '<link rel="stylesheet" href="./missing.css">',
      '<img src="./logo.png">',
    ].join('\n')
    writeFileSync(html, text)
    for (const token of ['https://example.com/x.css', '#section', './missing.css', './logo.png']) {
      assert.equal(await findHtmlFileReference(html, positionOf(text, token)), undefined, token)
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a stylesheet import specifier opens the imported file', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-style-import-'))
  try {
    mkdirSync(join(root, 'partials'), { recursive: true })
    writeFileSync(join(root, 'partials', '_buttons.scss'), '.btn { color: red; }\n')
    writeFileSync(join(root, 'colors.css'), '.c { color: blue; }\n')
    const scss = join(root, 'main.scss')
    const text = '@use "./partials/buttons";\n@import "./colors.css";\n'
    writeFileSync(scss, text)
    const partial = await findStyleImportTarget(scss, positionOf(text, 'partials/buttons', 3))
    assert.equal(partial.path, join(root, 'partials', '_buttons.scss'))
    assert.equal(partial.line, 0)
    const colors = await findStyleImportTarget(scss, positionOf(text, 'colors.css', 2))
    assert.equal(colors.path, join(root, 'colors.css'))
    const plain = await findStyleImportTarget(scss, positionOf(text, '@use', 1))
    assert.equal(plain, undefined)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
