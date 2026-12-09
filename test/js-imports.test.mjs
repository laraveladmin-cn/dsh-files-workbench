/**
 * Relative-import fallback helpers used when the TypeScript server keeps
 * returning a cold answer for plain JavaScript files.
 */
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  findRelativeImportTarget,
  importSpecifierFor,
  offsetAtPosition,
  resolveRelativeModule,
  wordAtOffset,
} from '../host/js-imports.js'

test('the identifier under the caret is extracted', () => {
  const source = "import { greet } from './lib'\n\nconst msg = greet()"
  const offset = source.indexOf('greet', source.indexOf('= greet'))
  assert.equal(wordAtOffset(source, offset), 'greet')
  assert.equal(wordAtOffset(source, 0), 'import')
  assert.equal(wordAtOffset(source, source.indexOf(' ', 0)), undefined)
  assert.equal(offsetAtPosition(source, { line: 2, character: 12 }), source.indexOf('= greet') + 2)
})

test('import bindings map to their specifier', () => {
  assert.equal(importSpecifierFor("import Foo from './foo'", 'Foo'), './foo')
  assert.equal(importSpecifierFor("import { a, greet as hello } from './lib'", 'hello'), './lib')
  assert.equal(importSpecifierFor("import * as ns from '../ns'", 'ns'), '../ns')
  assert.equal(importSpecifierFor("const fs = require('node:fs')", 'fs'), 'node:fs')
  assert.equal(importSpecifierFor("import { a } from './lib'", 'missing'), undefined)
})

test('relative specs resolve to files with the usual extensions', () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-jsimp-'))
  try {
    mkdirSync(join(root, 'src'), { recursive: true })
    writeFileSync(join(root, 'src', 'lib.js'), 'export function greet() {}\n')
    mkdirSync(join(root, 'src', 'indexed'), { recursive: true })
    writeFileSync(join(root, 'src', 'indexed', 'index.ts'), 'export const value = 1\n')
    assert.equal(resolveRelativeModule('./lib', join(root, 'src')), join(root, 'src', 'lib.js'))
    assert.equal(resolveRelativeModule('./indexed', join(root, 'src')), join(root, 'src', 'indexed', 'index.ts'))
    assert.equal(resolveRelativeModule('@/lib', join(root, 'src')), undefined)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('the click position resolves to the imported file', () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-jsimp-'))
  try {
    writeFileSync(join(root, 'lib.js'), 'export function greet() { return 1 }\n')
    writeFileSync(join(root, 'app.js'), "import { greet } from './lib'\n\nconst msg = greet()\n")
    const target = findRelativeImportTarget(join(root, 'app.js'), { line: 2, character: 14 })
    assert.equal(target.path, join(root, 'lib.js'))
    assert.equal(target.identifier, 'greet')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
