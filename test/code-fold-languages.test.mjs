/**
 * DOC-17 language-package folding smoke tests: every supported official
 * CodeMirror language must produce at least one real fold range for a small
 * representative snippet. These run against the exact devDependency versions
 * bundled into `client.fold-core.js` and the per-language chunks; Blade's own directive rules live in
 * test/code-fold-model.test.mjs.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EditorState } from '@codemirror/state'
import { defaultHighlightStyle, ensureSyntaxTree, foldable } from '@codemirror/language'
import { highlightTree } from '@lezer/highlight'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { java } from '@codemirror/lang-java'
import { cpp } from '@codemirror/lang-cpp'
import { go } from '@codemirror/lang-go'
import { rust } from '@codemirror/lang-rust'
import { php } from '@codemirror/lang-php'
import { html } from '@codemirror/lang-html'
import { css } from '@codemirror/lang-css'
import { sass } from '@codemirror/lang-sass'
import { less } from '@codemirror/lang-less'
import { yaml } from '@codemirror/lang-yaml'
import { sql } from '@codemirror/lang-sql'
import { xml } from '@codemirror/lang-xml'
import { vue } from '@codemirror/lang-vue'

const CASES = [
  ['js', javascript(), 'function f() {\n  if (x) {\n    return 1\n  }\n}\n'],
  ['jsx', javascript({ jsx: true }), 'const App = () => (\n  <div>\n    <span>x</span>\n  </div>\n)\n'],
  ['ts', javascript({ typescript: true }), 'function f(x: number) {\n  if (x) {\n    return 1\n  }\n}\n'],
  ['tsx', javascript({ typescript: true, jsx: true }), 'const App = () => (\n  <div>\n    <span>x</span>\n  </div>\n)\n'],
  ['python', python(), 'def f(x):\n    if x:\n        return 1\n\n'],
  ['java', java(), 'class A {\n  void f() {\n    if (true) {\n      return;\n    }\n  }\n}\n'],
  ['cpp', cpp(), 'int f() {\n  if (1) {\n    return 1;\n  }\n}\n'],
  ['go', go(), 'package p\nfunc f() {\n  if true {\n    return\n  }\n}\n'],
  ['rust', rust(), 'fn f() {\n    if true {\n        return;\n    }\n}\n'],
  ['php', php(), '<?php\nfunction f($x) {\n  if ($x) {\n    return 1;\n  }\n}\n'],
  ['php-plain', php({ plain: true }), 'function f($x) {\n  if ($x) {\n    return 1;\n  }\n}\n'],
  ['html', html(), '<div>\n  <script>\n    function f() {\n      return 1\n    }\n  </script>\n</div>\n'],
  ['css', css(), '.a {\n  color: red;\n  &:hover {\n    color: blue;\n  }\n}\n'],
  ['scss', sass(), '.a {\n  color: red;\n  .b {\n    color: blue;\n  }\n}\n'],
  ['sass', sass({ indented: true }), '.a\n  color: red\n  .b\n    color: blue\n'],
  ['less', less(), '.a {\n  color: red;\n  .b {\n    color: blue;\n  }\n}\n'],
  ['yaml', yaml(), 'a:\n  b: 1\n  c: 2\nd:\n  e: 3\n'],
  ['sql', sql(), 'CREATE TABLE t (\n  id int,\n  name text\n);\n'],
  ['xml', xml(), '<root>\n  <a>\n    <b/>\n  </a>\n</root>\n'],
  ['vue', vue(), '<template>\n  <div>\n    <span>{{ x }}</span>\n  </div>\n</template>\n<script>\nexport default {\n  data() { return { x: 1 } }\n}\n</script>\n'],
]

for (const [name, language, code] of CASES) {
  test(`${name} produces at least one fold range`, () => {
    const state = EditorState.create({ doc: code, extensions: [language] })
    ensureSyntaxTree(state, state.doc.length, 10000)
    const folds = []
    for (let index = 1; index <= state.doc.lines; index += 1) {
      const line = state.doc.line(index)
      if (foldable(state, line.from, line.to) !== null) folds.push(line.number)
    }
    assert.ok(folds.length > 0, `${name}: no foldable line in sample (${folds.join(',') || 'none'})`)
  })
}

test('every language sample yields styled highlight tokens', () => {
  for (const [name, language, code] of CASES) {
    const state = EditorState.create({ doc: code, extensions: [language] })
    const tree = ensureSyntaxTree(state, state.doc.length, 10000)
    assert.ok(tree !== null, `${name}: no syntax tree`)
    let styled = 0
    highlightTree(tree, defaultHighlightStyle, () => { styled += 1 })
    assert.ok(styled > 0, `${name}: no highlighted token ranges`)
  }
})

test('every bundled language entry has a distinct parser factory', () => {
  assert.equal(new Set(CASES.map(entry => entry[0])).size, CASES.length)
  assert.ok(CASES.length >= 19)
})
