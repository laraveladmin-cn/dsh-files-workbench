/**
 * Editable path-bar pure model: quoting, slash normalisation, relative paths,
 * home expansion and the workspace fence. No DOM or Host is needed.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = readFileSync(join(ROOT, 'src/client', '98-path-edit-model.js'), 'utf8')
const model = new Function(`${source}\nreturn {
  pathEditUnquote, pathEditCollapse, pathEditPathKey, pathEditIsWithin,
  pathEditHomeFromCwd, pathEditResolveInput,
}`)()

test('path input trims whitespace and strips one matching quote pair', () => {
  assert.equal(model.pathEditUnquote('  " /a/b c "  '), '/a/b c')
  assert.equal(model.pathEditUnquote("'./a.txt'"), './a.txt')
  assert.equal(model.pathEditUnquote('"unterminated'), '"unterminated')
  assert.equal(model.pathEditUnquote(undefined), '')
})

test('path input expands dot segments and relative paths from the session cwd', () => {
  const cwd = '/Users/me/project'
  assert.deepEqual(model.pathEditResolveInput('/Users/me/project/src/../main.c', cwd), { ok: true, path: '/Users/me/project/main.c' })
  assert.deepEqual(model.pathEditResolveInput('src/main.c', cwd), { ok: true, path: '/Users/me/project/src/main.c' })
  assert.deepEqual(model.pathEditResolveInput('"src/main.c"', cwd), { ok: true, path: '/Users/me/project/src/main.c' })
  assert.deepEqual(model.pathEditResolveInput('~/project/readme.md', cwd), { ok: true, path: '/Users/me/project/readme.md' })
  assert.equal(model.pathEditResolveInput('/etc/passwd', cwd).code, 'outside')
  assert.equal(model.pathEditResolveInput('../../etc', cwd).code, 'outside')
  assert.equal(model.pathEditResolveInput('   ', cwd).code, 'empty')
})

test('path fence compares normalised slash keys without a sibling-prefix false positive', () => {
  assert.equal(model.pathEditIsWithin('/a/project', '/a/project'), true)
  assert.equal(model.pathEditIsWithin('/a/project', '/a/project/src/main.c'), true)
  assert.equal(model.pathEditIsWithin('/a/project', '/a/project2/main.c'), false)
  assert.equal(model.pathEditIsWithin('/a/project', '/a/other/main.c'), false)
  assert.equal(model.pathEditCollapse('/a//b/./c/../d/'), '/a/b/d')
})

test('Windows drive paths are accepted and normalised for the containment check', () => {
  assert.equal(model.pathEditHomeFromCwd('C:\\Users\\me\\project'), 'C:/Users/me')
  assert.deepEqual(model.pathEditResolveInput('C:\\Users\\me\\project\\src\\..\\main.c', 'C:\\Users\\me\\project'), { ok: true, path: 'C:/Users/me/project/main.c' })
  assert.equal(model.pathEditResolveInput('D:\\elsewhere\\x.c', 'C:\\Users\\me\\project').code, 'outside')
  assert.equal(model.pathEditResolveInput('src/main.c', 'C:\\Users\\me\\project').path, 'C:/Users/me/project/src/main.c')
})
