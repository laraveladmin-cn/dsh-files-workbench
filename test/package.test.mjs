/**
 * Packaging and prompt-path guards: the install brief must point at a file that
 * travels with the plugin (or the GitHub fallback), never at a developer path.
 */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))

test('the language-service guide is part of the npm package', () => {
  assert.ok(Array.isArray(pkg.files) && pkg.files.includes('docs'))
  assert.ok(pkg.files.every(entry => entry !== '!docs' && entry !== '!docs/语言服务.md'))
  assert.ok(existsSync(join(ROOT, 'docs', '语言服务.md')))
})

test('the lazy code-folding chunk and its license notice are part of the npm package', () => {
  assert.ok(Array.isArray(pkg.files) && pkg.files.includes('dist'))
  assert.ok(pkg.files.includes('THIRD_PARTY_NOTICES.md'))
  assert.ok(pkg.devDependencies?.['@codemirror/state'] !== undefined)
  assert.ok(pkg.devDependencies?.esbuild !== undefined)
  assert.ok(existsSync(join(ROOT, 'dist', 'client.fold-core.js')))
  assert.ok(existsSync(join(ROOT, 'THIRD_PARTY_NOTICES.md')))
  assert.ok(pkg.files.includes('dist'))
  assert.ok(pkg.files.includes('vendor/momoa'))
  assert.ok(pkg.devDependencies?.['@humanwhocodes/momoa'] !== undefined)
  assert.ok(existsSync(join(ROOT, 'dist', 'client.json.js')))
  assert.ok(existsSync(join(ROOT, 'vendor', 'momoa', 'LICENSE')))
})

test('runtime source never hardcodes a developer home path', () => {
  const files = ['index.js', ...readdirSync(join(ROOT, 'host')).filter(name => name.endsWith('.js')).map(name => 'host/' + name),
    ...readdirSync(join(ROOT, 'src', 'client')).filter(name => name.endsWith('.js')).map(name => 'src/client/' + name)]
  for (const file of files) {
    const text = readFileSync(join(ROOT, file), 'utf8')
    assert.equal(text.includes('/Users/'), false, `${file}: must not embed /Users/ paths`)
  }
})

test('the client keeps a GitHub fallback for the guide', () => {
  const client = readFileSync(join(ROOT, 'dist', 'client.js'), 'utf8')
  assert.ok(client.includes('https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/'))
})

test('DOC-33 keeps client artifacts in dist/ and exposes them through package exports/files', () => {
  assert.equal(pkg.exports['./client'], './dist/client.js')
  assert.ok(pkg.files.includes('dist'))
  const rootClient = readdirSync(ROOT).filter(name => /^client.*\.js$/u.test(name))
  assert.deepEqual(rootClient, [], 'no built client file may remain at the repository root')
  const distClient = readdirSync(join(ROOT, 'dist')).filter(name => /^client.*\.js$/u.test(name))
  assert.equal(distClient.length, 21)
  assert.ok(existsSync(join(ROOT, 'dist', 'client.js')))
  assert.ok(existsSync(join(ROOT, 'dist', 'client.json.js')))
  assert.ok(existsSync(join(ROOT, 'dist', 'client.fold-core.js')))
})
