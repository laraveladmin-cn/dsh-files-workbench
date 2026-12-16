/**
 * Local LSP fallback tests: when DSH's exact-version LSP packages are absent
 * after an upgrade, catalogued languages still reach the plugin's own stdio
 * provider and keep definition navigation working.
 */
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { createLocalLspFallback } from '../host/lsp-fallback.js'
import { createLspQueryRoute, createLspStatusRoute } from '../host/lsp-route.js'

const PYTHON_PLAN = {
  status: 'ready',
  recipe: { id: 'python', extensions: { '.py': 'python', '.pyi': 'python' } },
  config: {
    command: '/usr/bin/node',
    args: ['/servers/pyright.js', '--stdio'],
    extensionToLanguage: { '.py': 'python', '.pyi': 'python' },
  },
}

/** An absolute POSIX file path for the route's pre-query validation. */
const PYTHON_DEMO = join(tmpdir(), 'fw-lsp-fallback-main.py')

/** One recording provider returned by the fake provider factory. */
function fakeProvider(seen) {
  return {
    id: 'files-workbench-python',
    extensionToLanguage: { '.py': 'python', '.pyi': 'python' },
    disposed: 0,
    async query(request) {
      seen.push(request)
      return { kind: 'locations', locations: [{ uri: 'file:///ws/defs.py', range: { start: { line: 3, character: 0 }, end: { line: 3, character: 3 } } }] }
    },
    dispose() { this.disposed += 1 },
  }
}

/** Drive one route with a minimal request/response pair. */
async function drive(route, method, body) {
  const handlers = new Map()
  const req = {
    method,
    on(event, handler) {
      const list = handlers.get(event) ?? []
      list.push(handler)
      handlers.set(event, list)
      return req
    },
  }
  const res = { status: 0, body: '', writeHead(status) { this.status = status }, end(value) { this.body = value } }
  const pending = route(req, res)
  if (body !== undefined) {
    for (const handler of handlers.get('data') ?? []) handler(Buffer.from(body))
  }
  for (const handler of handlers.get('end') ?? []) handler()
  await pending
  return { status: res.status, json: () => JSON.parse(res.body) }
}

test('the local fallback lazily detects one provider and reuses it', async () => {
  const plans = []
  const requests = []
  const providerSeen = []
  let created = 0
  const fallback = createLocalLspFallback({
    env: {},
    plan: extension => {
      plans.push(extension)
      return extension === '.py' || extension === '.pyi' ? PYTHON_PLAN : { status: 'unsupported' }
    },
    createProvider: spec => {
      created += 1
      providerSeen.push(spec)
      return fakeProvider(requests)
    },
  })
  const request = { operation: 'goToDefinition', filePath: '/ws/a.py', position: { line: 1, character: 2 }, workspaceRoot: '/ws' }
  const first = await fallback.query(request)
  const second = await fallback.query({ ...request, filePath: '/ws/b.pyi' })
  assert.equal(first.locations.length, 1)
  assert.equal(second.locations[0].uri, 'file:///ws/defs.py')
  assert.equal(created, 1)
  assert.equal(plans.length, 1)
  assert.equal(requests.length, 2)
  assert.equal(providerSeen[0].id, 'files-workbench-python')
  assert.deepEqual(providerSeen[0].args, ['/servers/pyright.js', '--stdio'])
  fallback.dispose()
  assert.equal(providerSeen.length, 1)
})

test('a missing local server answers with the stable LSP_UNAVAILABLE code', async () => {
  const fallback = createLocalLspFallback({
    env: {},
    plan: () => ({ status: 'needs-install', recipe: { id: 'python' } }),
    createProvider: () => { throw new Error('provider must not be created without a ready plan') },
  })
  await assert.rejects(
    () => fallback.query({ operation: 'goToDefinition', filePath: '/ws/a.py', position: { line: 0, character: 0 }, workspaceRoot: '/ws' }),
    error => error.code === 'LSP_UNAVAILABLE' && /\.py/.test(error.message),
  )
  await assert.rejects(
    () => fallback.query({ operation: 'goToDefinition', filePath: '/ws/a.md', position: { line: 0, character: 0 }, workspaceRoot: '/ws' }),
    error => error.code === 'LSP_UNAVAILABLE',
  )
  fallback.dispose()
})

test('a provider registered by auto-setup is used, conflicts, and can be disposed', async () => {
  const requests = []
  const provider = fakeProvider(requests)
  let planned = 0
  const fallback = createLocalLspFallback({
    env: {},
    plan: () => { planned += 1; return { status: 'unsupported' } },
  })
  const dispose = fallback.registerProvider(provider)
  await fallback.query({ operation: 'goToDefinition', filePath: '/ws/a.py', position: { line: 0, character: 0 }, workspaceRoot: '/ws' })
  assert.equal(requests.length, 1)
  assert.equal(planned, 0, 'a registered provider should answer before detection runs')
  assert.throws(() => fallback.registerProvider(provider), error => error.code === 'LSP_CONFLICT')
  dispose()
  assert.equal(provider.disposed, 1)
  await assert.rejects(
    () => fallback.query({ operation: 'goToDefinition', filePath: '/ws/a.py', position: { line: 0, character: 0 }, workspaceRoot: '/ws' }),
    error => error.code === 'LSP_UNAVAILABLE',
  )
  assert.equal(planned, 1)
  fallback.dispose()
})

test('status and query use the fallback only while ctx.lsp is absent', async () => {
  const requests = []
  const fallback = {
    async query(request) {
      requests.push(request)
      return { kind: 'locations', locations: [{ uri: 'file:///ws/defs.py', range: { start: { line: 2, character: 1 }, end: { line: 2, character: 4 } } }] }
    },
  }
  const ctx = { get: () => undefined }
  const status = await drive(createLspStatusRoute(ctx, { fallback }), 'GET')
  assert.equal(status.json().available, true)
  assert.equal(status.json().fallback, true)

  const ctxWithLsp = { get: name => (name === 'lsp' ? { query: async () => ({ kind: 'locations', locations: [] }) } : undefined) }
  const officialStatus = await drive(createLspStatusRoute(ctxWithLsp, { fallback }), 'GET')
  assert.equal(officialStatus.json().available, true)
  assert.equal(officialStatus.json().fallback, undefined)

  // The route's pre-query checks require an absolute path and a workspace.
  const route = createLspQueryRoute(ctx, { fallback })
  const result = await drive(route, 'POST', JSON.stringify({
    filePath: PYTHON_DEMO,
    position: { line: 0, character: 0 },
  }))
  assert.equal(result.status, 200)
  assert.equal(result.json().ok, true)
  assert.equal(result.json().locations[0].line, 3)
  assert.equal(requests.length, 1)
})

test('an official ctx.lsp seam is preferred over the local fallback', async () => {
  let officialCalls = 0
  let fallbackCalls = 0
  const ctx = {
    get: name => (name === 'lsp' ? {
      async query() {
        officialCalls += 1
        return { kind: 'locations', locations: [] }
      },
    } : undefined),
  }
  const route = createLspQueryRoute(ctx, {
    fallback: { async query() { fallbackCalls += 1; return { kind: 'locations', locations: [] } } },
  })
  const response = await drive(route, 'POST', JSON.stringify({
    filePath: PYTHON_DEMO,
    position: { line: 0, character: 0 },
  }))
  assert.equal(response.json().ok, true)
  assert.equal(officialCalls, 1)
  assert.equal(fallbackCalls, 0)
})

test('auto-setup registers into the fallback when ctx.lsp is absent', async () => {
  const registered = []
  const fallback = {
    registerProvider(provider) {
      registered.push(provider)
      return () => { provider.disposed = true }
    },
  }
  const { createAutoSetup } = await import('../host/auto-setup.js')
  const auto = createAutoSetup({ get: () => undefined }, {
    fallback,
    env: {},
    plan: () => PYTHON_PLAN,
    persist: () => ({ persisted: false }),
  })
  const response = await drive(auto.route, 'POST', '{"extension":".py"}')
  const body = response.json()
  assert.equal(body.ok, true)
  assert.equal(body.status, 'ready')
  assert.equal(registered.length, 1)
  assert.equal(registered[0].id, 'files-workbench-python')
  auto.dispose()
  assert.equal(registered[0].disposed, true)
})

test('the plugin wires one fallback into its status route and disposes it', async () => {
  const { apply } = await import('../index.js')
  let injected
  apply({
    get: () => undefined,
    inject(deps, callback) {
      assert.deepEqual(deps, ['webServer'])
      injected = callback
    },
  })
  const registered = []
  const disposers = []
  injected({
    webServer: { register(route) { registered.push(route); return () => {} } },
    effect(callback) {
      const dispose = callback()
      if (typeof dispose === 'function') disposers.push(dispose)
      return () => {}
    },
  })
  const statusRoute = registered.find(route => route.path === '/files-workbench/lsp/status')
  assert.ok(statusRoute, 'status route missing')
  let statusBody = ''
  statusRoute.handler({ method: 'GET' }, { writeHead() {}, end(body) { statusBody = body } })
  assert.equal(JSON.parse(statusBody).available, true)
  assert.equal(JSON.parse(statusBody).fallback, true)
  for (const dispose of disposers) dispose()
})
