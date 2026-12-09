/**
 * Symlink resolution tests: the Host route that lets a preview of a linked
 * file open the real target instead of the link the file reader refuses.
 */
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { createResolveRoute, resolvePath } from '../host/paths.js'

/**
 * A request/response pair for the route.
 * @param {string} body - request body.
 * @returns `{ req, res }`.
 */
function httpFixture(body) {
  const handlers = new Map()
  const req = {
    method: 'POST',
    on(event, handler) {
      const list = handlers.get(event) ?? []
      list.push(handler)
      handlers.set(event, list)
      return req
    },
  }
  const res = { status: 0, body: '', writeHead(status) { this.status = status }, end(value) { this.body = value } }
  queueMicrotask(() => {
    for (const handler of handlers.get('data') ?? []) handler(Buffer.from(body))
    for (const handler of handlers.get('end') ?? []) handler()
  })
  return { req, res }
}

test('a regular file resolves to itself', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-path-'))
  try {
    const file = join(root, 'a.yml')
    writeFileSync(file, 'x')
    const outcome = await resolvePath(file)
    assert.equal(outcome.ok, true)
    assert.equal(outcome.path, file)
    assert.equal(outcome.symlink, false)
    assert.equal(outcome.kind, 'file')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a valid symlink resolves to its real target', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-path-'))
  try {
    const target = join(root, '.docker', 'compose.yml')
    mkdirSync(join(root, '.docker'), { recursive: true })
    writeFileSync(target, 'services: {}')
    const link = join(root, 'docker-compose.yml')
    symlinkSync('.docker/compose.yml', link)
    const outcome = await resolvePath(link)
    assert.equal(outcome.ok, true)
    assert.equal(outcome.symlink, true)
    assert.equal(outcome.kind, 'file')
    assert.equal(outcome.path, realpathSync(target))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a dangling symlink reports its missing target', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-path-'))
  try {
    const link = join(root, 'gone.yml')
    symlinkSync('.docker/missing.yml', link)
    const outcome = await resolvePath(link)
    assert.equal(outcome.ok, false)
    assert.equal(outcome.code, 'broken-symlink')
    assert.equal(outcome.target, join(root, '.docker', 'missing.yml'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('invalid and missing paths are refused', async () => {
  assert.deepEqual(await resolvePath('relative/path'), { ok: false, code: 'invalid-path' })
  assert.deepEqual(await resolvePath(''), { ok: false, code: 'invalid-path' })
  const missing = await resolvePath('/definitely/not/here.yml')
  assert.equal(missing.ok, false)
  assert.equal(missing.code, 'not-found')
})

test('the route answers one resolution and rejects other methods', async () => {
  const route = createResolveRoute()
  const root = mkdtempSync(join(tmpdir(), 'fw-path-'))
  try {
    const target = join(root, 'real.yml')
    writeFileSync(target, 'x')
    const link = join(root, 'link.yml')
    symlinkSync('real.yml', link)
    const ok = httpFixture(JSON.stringify({ path: link }))
    await route(ok.req, ok.res)
    assert.equal(ok.res.status, 200)
    const payload = JSON.parse(ok.res.body)
    assert.equal(payload.ok, true)
    assert.equal(payload.path, realpathSync(target))

    const badMethod = { method: 'GET' }
    const badRes = { status: 0, writeHead(status) { this.status = status }, end(value) { this.body = value } }
    await route(badMethod, badRes)
    assert.equal(badRes.status, 405)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
