/**
 * DSH 0.4.0 workspace-files Remote compatibility: renderer reads must pass a
 * WorkspaceLocation (`{ path, hostId? }`), keep a hosted address's host id,
 * and assemble page reads exactly as before. Regression for YAML code-fold
 * previews showing the generic "unable to load this file" state.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = name => readFileSync(join(ROOT, 'src/client', name), 'utf8')
const PREFIX = 'dsh-resource://file/'
const source = [
  read('64-addresses.js'),
  read('65-nav-model.js'),
  read('83-code-fold-viewer.js'),
].join('\n')

function harness(readImpl) {
  const calls = []
  const ctx = {
    remote: {
      workspaceFiles: {
        read(sessionId, location, range, signal) {
          calls.push({ sessionId, location, range, signal })
          return Promise.resolve(readImpl(sessionId, location, range, signal))
        },
      },
    },
  }
  const api = new Function(
    'ctx', 'FILE_PREFIX', 'codeFoldIsLarge', 'codeFoldCountLines',
    `${source}
return {
  navAddressPathOf, navAddressSessionOf, navAddressHostOf, workspaceFileLocation,
  codeFoldReadPage, codeFoldReadDocument,
}`,
  )(
    ctx, PREFIX, () => false,
    text => text === '' ? 0 : text.split('\n').length,
  )
  return { api, calls }
}

test('a hosted YAML address resolves to a local path plus its host id', () => {
  const path = '/Users/zhangshiping/code/dsh-customizer/docs/server-api-openapi.yaml'
  const address = 'dsh-resource://file/session/session-1//Users/zhangshiping/code/dsh-customizer/docs/server-api-openapi.yaml?host=dev-01'
  const { api } = harness(() => ({ ok: false, error: { code: 'unexpected' } }))
  assert.equal(api.navAddressSessionOf(address, PREFIX), 'session-1')
  assert.equal(api.navAddressPathOf(address, PREFIX), path)
  assert.equal(api.navAddressHostOf(address, PREFIX), 'dev-01')
  assert.equal(api.navAddressHostOf('dsh-resource://file/session/session-1//a.yaml', PREFIX), undefined)
  assert.deepEqual(api.workspaceFileLocation(path), { path })
  assert.equal(Object.hasOwn(api.workspaceFileLocation(path), 'hostId'), false)
  assert.deepEqual(api.workspaceFileLocation(path, 'dev-01'), { path, hostId: 'dev-01' })
})

test('code-fold document reads send WorkspaceLocation objects and join pages', async () => {
  const path = '/Users/zhangshiping/code/dsh-customizer/docs/server-api-openapi.yaml'
  const pages = {
    1: { text: 'openapi: 3.1.0\ninfo:', lines: 2, eof: false },
    3: { text: 'paths: {}', lines: 1, eof: true },
  }
  const { api, calls } = harness((sessionId, location, range) => ({
    ok: true,
    value: { ...pages[range.offset], version: 'v1', bytes: 36, offset: range.offset },
  }))
  const signal = new AbortController().signal
  const result = await api.codeFoldReadDocument('session-1', path, signal, true, 'dev-01')
  assert.equal(calls.length, 2)
  for (const call of calls) {
    assert.equal(call.sessionId, 'session-1')
    assert.deepEqual(call.location, { path, hostId: 'dev-01' })
    assert.equal(call.signal, signal)
  }
  assert.deepEqual(calls.map(call => call.range), [{ offset: 1 }, { offset: 3 }])
  assert.equal(result.text, 'openapi: 3.1.0\ninfo:\npaths: {}')
  assert.equal(result.firstPage, 'openapi: 3.1.0\ninfo:')
  assert.equal(result.version, 'v1')
  assert.equal(result.lines, 3)
  assert.equal(result.large, false)

  const local = harness(() => ({
    ok: true,
    value: { text: 'a: 1', lines: 1, eof: true, version: 'v2', bytes: 4, offset: 1 },
  }))
  const localResult = await local.api.codeFoldReadDocument('session-1', '/ws/a.yaml', new AbortController().signal)
  assert.deepEqual(local.calls[0].location, { path: '/ws/a.yaml' })
  assert.equal(Object.hasOwn(local.calls[0].location, 'hostId'), false)
  assert.equal(localResult.text, 'a: 1')
})

test('host-side read failures keep their Remote error code', async () => {
  const { api } = harness(() => ({ ok: false, error: { code: 'gateway/bad-request', message: 'invalid location' } }))
  await assert.rejects(
    api.codeFoldReadDocument('session-1', '/ws/a.yaml', new AbortController().signal),
    error => error.code === 'gateway/bad-request',
  )
})
