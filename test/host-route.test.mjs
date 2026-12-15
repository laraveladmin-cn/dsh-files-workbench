/**
 * Host navigation route tests: scope validation, position normalization and
 * error mapping over the `ctx.lsp` seam.
 *
 * The route is the one place the browser can reach a Host service, so every
 * refusal is pinned here: a missing Session, a path outside its workspace, a
 * malformed body, a missing seam and an unavailable provider all answer with a
 * stable code instead of an exception.
 */
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import {
  clampPosition,
  createLspQueryRoute,
  createLspStatusRoute,
  detectProjectRoot,
  HOST_NAV_REVISION,
  insideRoot,
  LANGUAGE_GUIDE,
  MAX_BODY_BYTES,
  MAX_LOCATIONS,
  readJsonBody,
  resolveWorkspaceRoot,
  sessionWorkspaceRoot,
  toLocationRows,
} from '../host/lsp-route.js'

/** A request stand-in that emits its body when the test asks it to. */
class FakeRequest {
  constructor(method, body) {
    this.method = method
    this.body = body
    this.handlers = new Map()
  }

  on(event, handler) {
    const list = this.handlers.get(event) ?? []
    list.push(handler)
    this.handlers.set(event, list)
    return this
  }

  start() {
    if (this.body !== undefined) {
      for (const handler of this.handlers.get('data') ?? []) handler(Buffer.from(this.body))
    }
    for (const handler of this.handlers.get('end') ?? []) handler()
  }
}

/** A response stand-in that records status, headers and body. */
class FakeResponse {
  constructor() {
    this.status = 0
    this.headers = {}
    this.body = ''
  }

  writeHead(status, headers) {
    this.status = status
    this.headers = headers
  }

  end(body) {
    this.body = body
  }

  json() {
    return JSON.parse(this.body)
  }
}

/**
 * Drive one route to completion.
 * @param route - HTTP handler.
 * @param method - request method.
 * @param payload - body string, or undefined for no body.
 * @returns the fake response.
 */
async function drive(route, method, payload) {
  const request = new FakeRequest(method, payload)
  const response = new FakeResponse()
  const pending = route(request, response)
  request.start()
  await pending
  return response
}

/** A context whose `lsp`/`sessions` services and logger are controlled per test. */
function makeContext({ lsp, sessions, logger } = {}) {
  return {
    get(name) {
      if (name === 'lsp') return lsp
      if (name === 'sessions') return sessions
      return undefined
    },
    ...(logger === undefined ? {} : { logger }),
  }
}

const SESSIONS = { get: id => (id === 'session-1' ? { header: { cwd: '/tmp/ws' } } : undefined) }

test('the install guide ships with the plugin, not a developer path', () => {
  assert.ok(LANGUAGE_GUIDE.endsWith('/docs/语言服务.md'))
  assert.ok(existsSync(LANGUAGE_GUIDE), 'docs/语言服务.md must be inside the plugin package')
})

test('the status route reports whether the seam is mounted', async () => {
  const available = await drive(createLspStatusRoute(makeContext({ lsp: { query: async () => ({}) } })), 'GET')
  assert.equal(available.status, 200)
  const availableBody = available.json()
  assert.equal(availableBody.ok, true)
  assert.equal(availableBody.available, true)
  assert.match(availableBody.guide, /docs[\\/]语言服务\.md$/)
  const missing = await drive(createLspStatusRoute(makeContext({})), 'GET')
  assert.equal(missing.json().ok, true)
  assert.equal(missing.json().available, false)
  assert.equal(typeof missing.json().guide, 'string')
})

test('positions normalize to finite zero-based integers', () => {
  assert.deepEqual(clampPosition({ line: 4.9, character: 2.9 }), { line: 4, character: 2 })
  assert.deepEqual(clampPosition({ line: -1, character: -1 }), { line: 0, character: 0 })
  assert.deepEqual(clampPosition(undefined), { line: 0, character: 0 })
})

test('workspace containment accepts the root and descendants only', () => {
  assert.equal(insideRoot('/tmp/ws', '/tmp/ws'), true)
  assert.equal(insideRoot('/tmp/ws', '/tmp/ws/a.php'), true)
  assert.equal(insideRoot('/tmp/ws', '/tmp/ws2/a.php'), false)
  assert.equal(insideRoot('/tmp/ws', '/tmp/other/a.php'), false)
  assert.equal(insideRoot('relative', '/tmp/ws/a.php'), false)
})

test('the workspace root comes from the live Session header', () => {
  assert.equal(sessionWorkspaceRoot(makeContext({ sessions: SESSIONS }), 'session-1'), '/tmp/ws')
  assert.equal(sessionWorkspaceRoot(makeContext({ sessions: SESSIONS }), 'missing'), undefined)
  assert.equal(sessionWorkspaceRoot(makeContext({}), 'session-1'), undefined)
})

test('seam locations become absolute paths with 1-based lines', () => {
  const rows = toLocationRows({
    kind: 'locations',
    locations: [
      { uri: pathToFileURL('/tmp/ws/a.php').href, range: { start: { line: 4, character: 2 } } },
      { uri: 'zip:///tmp/x.jar!/a.java', range: { start: { line: 0, character: 0 } } },
      { uri: pathToFileURL('/tmp/ws/b.php').href, range: { start: { line: 0, character: 0 } } },
    ],
  })
  assert.deepEqual(rows, [
    { path: '/tmp/ws/a.php', line: 5, character: 2 },
    { path: '/tmp/ws/b.php', line: 1, character: 0 },
  ])
  assert.deepEqual(toLocationRows({ kind: 'hover', hover: null }), [])
  assert.deepEqual(toLocationRows(undefined), [])
})

test('a query answers locations with absolute paths', async () => {
  let seen
  const lsp = {
    query: async request => {
      seen = request
      return {
        kind: 'locations',
        resolvedWorkspaceUri: pathToFileURL('/tmp/ws').href,
        locations: [{ uri: pathToFileURL('/tmp/ws/lib/b.php').href, range: { start: { line: 9, character: 3 } } }],
      }
    },
  }
  const route = createLspQueryRoute(makeContext({ lsp, sessions: SESSIONS }))
  const response = await drive(route, 'POST', JSON.stringify({
    sessionId: 'session-1',
    filePath: '/tmp/ws/a.php',
    position: { line: 2, character: 7 },
  }))
  assert.equal(response.status, 200)
  assert.deepEqual(response.json(), {
    ok: true,
    locations: [{ path: '/tmp/ws/lib/b.php', line: 10, character: 3 }],
  })
  assert.equal(seen.operation, 'goToDefinition')
  assert.equal(seen.workspaceRoot, '/tmp/ws')
  assert.deepEqual(seen.position, { line: 2, character: 7 })
})

test('a workspace-relative file path resolves against the session cwd', async () => {
  let seen
  const route = createLspQueryRoute(makeContext({
    sessions: SESSIONS,
    lsp: {
      query: async request => {
        seen = request
        return { kind: 'locations', locations: [] }
      },
    },
  }))
  const response = await drive(route, 'POST', JSON.stringify({
    sessionId: 'session-1',
    filePath: 'a.php',
    position: { line: 0, character: 0 },
  }))
  assert.equal(response.status, 200)
  assert.equal(seen.filePath, '/tmp/ws/a.php')
  assert.equal(seen.workspaceRoot, '/tmp/ws')
})

test('a workspace-relative file path may not escape the session cwd', async () => {
  let queried = false
  const route = createLspQueryRoute(makeContext({
    sessions: SESSIONS,
    lsp: { query: async () => { queried = true; return { kind: 'locations', locations: [] } } },
  }))
  const response = await drive(route, 'POST', JSON.stringify({
    sessionId: 'session-1',
    filePath: '../../outside.php',
    position: { line: 0, character: 0 },
  }))
  assert.equal(response.status, 400)
  assert.equal(response.json().code, 'invalid-arguments')
  assert.match(response.json().message, /escapes/i)
  assert.equal(queried, false)
})

test('the first TypeScript query in a workspace retries after the server warms up', async () => {
  const calls = []
  const lsp = {
    query: async () => {
      calls.push(Date.now())
      const warm = calls.length > 1
      return {
        kind: 'locations',
        resolvedWorkspaceUri: pathToFileURL('/tmp/ws').href,
        locations: [warm
          ? { uri: pathToFileURL('/tmp/ws/lib.ts').href, range: { start: { line: 0, character: 16 } } }
          : { uri: pathToFileURL('/tmp/ws/main.ts').href, range: { start: { line: 0, character: 9 } } }],
      }
    },
  }
  const route = createLspQueryRoute(makeContext({ lsp, sessions: SESSIONS }))
  const body = JSON.stringify({
    sessionId: 'session-1',
    filePath: '/tmp/ws/main.ts',
    position: { line: 2, character: 15 },
  })
  const first = await drive(route, 'POST', body)
  assert.equal(first.status, 200)
  assert.deepEqual(first.json().locations, [{ path: '/tmp/ws/lib.ts', line: 1, character: 16 }])
  assert.equal(calls.length, 2)
  await drive(route, 'POST', body)
  assert.equal(calls.length, 3)
})

test('a permanently cold TS answer falls back to the relative import file', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-cold-'))
  try {
    writeFileSync(join(root, 'lib.ts'), 'export function helper(): number { return 1 }\n')
    writeFileSync(join(root, 'main.ts'), "import { helper } from './lib'\n\nconst value = helper()\n")
    const main = join(root, 'main.ts')
    const lsp = {
      query: async () => ({
        kind: 'locations',
        resolvedWorkspaceUri: pathToFileURL(root).href,
        locations: [{ uri: pathToFileURL(main).href, range: { start: { line: 0, character: 9 } } }],
      }),
    }
    const route = createLspQueryRoute(makeContext({ lsp, sessions: { get: () => ({ header: { cwd: root } }) } }))
    const response = await drive(route, 'POST', JSON.stringify({
      sessionId: 'session-1',
      filePath: main,
      position: { line: 2, character: 15 },
    }))
    const payload = response.json()
    assert.equal(payload.ok, true)
    assert.equal(payload.locations[0].path, join(root, 'lib.ts'))
    assert.equal(payload.locations[0].line, 1)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('an HTML class token answers without an LSP seam', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-html-route-'))
  try {
    writeFileSync(join(root, 'style.css'), '.btn { color: red; }\n')
    const html = join(root, 'index.html')
    writeFileSync(html, '<div class="btn">hi</div>\n<link rel="stylesheet" href="./style.css">\n')
    const route = createLspQueryRoute(makeContext({ sessions: { get: () => ({ header: { cwd: root } }) } }))
    const response = await drive(route, 'POST', JSON.stringify({
      sessionId: 'session-1',
      filePath: html,
      position: { line: 0, character: 13 },
    }))
    const payload = response.json()
    assert.equal(payload.ok, true)
    assert.equal(payload.locations[0].path, join(root, 'style.css'))
    assert.equal(payload.locations[0].line, 1)

    const empty = await drive(route, 'POST', JSON.stringify({
      sessionId: 'session-1',
      filePath: html,
      position: { line: 0, character: 19 },
    }))
    assert.equal(empty.json().ok, true)
    assert.deepEqual(empty.json().locations, [])
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('an HTML href/src reference opens the referenced file', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-html-ref-route-'))
  try {
    writeFileSync(join(root, 'app.js'), 'console.log(1)\n')
    writeFileSync(join(root, 'style.css'), '.x { color: red; }\n')
    const html = join(root, 'index.html')
    writeFileSync(html, '<link rel="stylesheet" href="./style.css">\n<script src="app.js"></script>\n')
    const route = createLspQueryRoute(makeContext({ sessions: { get: () => ({ header: { cwd: root } }) } }))
    const response = await drive(route, 'POST', JSON.stringify({
      sessionId: 'session-1',
      filePath: html,
      position: { line: 1, character: 14 },
    }))
    const payload = response.json()
    assert.equal(payload.ok, true)
    assert.equal(payload.locations[0].path, join(root, 'app.js'))
    assert.equal(payload.locations[0].line, 1)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a stylesheet import specifier opens the imported file', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-style-route-'))
  try {
    mkdirSync(join(root, 'partials'), { recursive: true })
    writeFileSync(join(root, 'partials', '_buttons.scss'), '.btn { color: red; }\n')
    const main = join(root, 'main.scss')
    writeFileSync(main, '@use "./partials/buttons";\n')
    const route = createLspQueryRoute(makeContext({ sessions: { get: () => ({ header: { cwd: root } }) } }))
    const response = await drive(route, 'POST', JSON.stringify({
      sessionId: 'session-1',
      filePath: main,
      position: { line: 0, character: 10 },
    }))
    const payload = response.json()
    assert.equal(payload.ok, true)
    assert.equal(payload.locations[0].path, join(root, 'partials', '_buttons.scss'))
    assert.equal(payload.locations[0].line, 1)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a file outside the Session workspace uses its own project root', async () => {
  let seen
  const lsp = {
    query: async request => {
      seen = request
      return { kind: 'locations', resolvedWorkspaceUri: 'file:///tmp/other', locations: [] }
    },
  }
  const route = createLspQueryRoute(makeContext({ lsp, sessions: SESSIONS }))
  const outside = await drive(route, 'POST', JSON.stringify({
    sessionId: 'session-1', filePath: '/tmp/other/a.php', position: { line: 0, character: 0 },
  }))
  assert.equal(outside.status, 200)
  assert.equal(outside.json().ok, true)
  assert.equal(seen.workspaceRoot, '/tmp/other')

  const unknownSession = {
    query: async request => {
      seen = request
      return { kind: 'locations', resolvedWorkspaceUri: 'file:///tmp/ws', locations: [] }
    },
  }
  const fallback = await drive(createLspQueryRoute(makeContext({ lsp: unknownSession, sessions: SESSIONS })), 'POST', JSON.stringify({
    sessionId: 'missing', filePath: '/tmp/ws/a.php', position: { line: 0, character: 0 },
  }))
  assert.equal(fallback.json().ok, true)
  assert.equal(seen.workspaceRoot, '/tmp/ws')
})

test('a nested project inside the Session workspace wins over its root', () => {
  const repo = mkdtempSync(join(tmpdir(), 'fw-mono-'))
  try {
    mkdirSync(join(repo, 'server', 'app'), { recursive: true })
    writeFileSync(join(repo, 'server', 'composer.json'), '{}')
    writeFileSync(join(repo, 'README.md'), '')
    const file = join(repo, 'server', 'app', 'A.php')
    writeFileSync(file, '')
    const ctx = makeContext({ sessions: { get: () => ({ header: { cwd: repo } }) } })
    assert.equal(resolveWorkspaceRoot(ctx, 's', file), join(repo, 'server'))
    const topLevel = join(repo, 'README.md')
    assert.equal(resolveWorkspaceRoot(ctx, 's', topLevel), repo)
  } finally {
    rmSync(repo, { recursive: true, force: true })
  }
})

test('a project marker above the file becomes the query root', () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-root-'))
  try {
    mkdirSync(join(root, 'proj', 'src'), { recursive: true })
    writeFileSync(join(root, 'proj', 'composer.json'), '{}')
    writeFileSync(join(root, 'proj', 'src', 'a.php'), '')
    const file = join(root, 'proj', 'src', 'a.php')
    assert.equal(detectProjectRoot(file), join(root, 'proj'))
    assert.equal(resolveWorkspaceRoot(makeContext({ sessions: { get: () => ({ header: { cwd: '/tmp/elsewhere' } }) } }), 's', file), join(root, 'proj'))
    assert.equal(resolveWorkspaceRoot(makeContext({ sessions: { get: () => ({ header: { cwd: join(root, 'proj') } }) } }), 's', file), join(root, 'proj'))
    assert.equal(detectProjectRoot('relative.php'), undefined)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('expected refusals answer stable codes instead of throwing', async () => {
  const route = createLspQueryRoute(makeContext({ sessions: SESSIONS }))
  const noSeam = await drive(createLspQueryRoute(makeContext({ sessions: SESSIONS })), 'POST', JSON.stringify({
    sessionId: 'session-1', filePath: '/tmp/ws/a.php', position: { line: 0, character: 0 },
  }))
  assert.equal(noSeam.json().code, 'lsp-unavailable')

  const failed = createLspQueryRoute(makeContext({
    sessions: SESSIONS,
    lsp: { query: async () => { throw Object.assign(new Error('no provider'), { code: 'LSP_UNAVAILABLE' }) } },
  }))
  const failedResponse = await drive(failed, 'POST', JSON.stringify({
    sessionId: 'session-1', filePath: '/tmp/ws/a.php', position: { line: 0, character: 0 },
  }))
  assert.equal(failedResponse.status, 200)
  assert.equal(failedResponse.json().ok, false)
  assert.equal(failedResponse.json().code, 'LSP_UNAVAILABLE')
})

test('malformed requests are refused before the seam is touched', async () => {
  let queried = false
  const route = createLspQueryRoute(makeContext({
    sessions: SESSIONS,
    lsp: { query: async () => { queried = true; return { kind: 'locations', locations: [] } } },
  }))

  const method = await drive(route, 'GET')
  assert.equal(method.status, 405)

  const badJson = await drive(route, 'POST', '{not json')
  assert.equal(badJson.status, 400)
  assert.equal(badJson.json().code, 'invalid-json')

  const relative = await drive(route, 'POST', JSON.stringify({
    sessionId: 'session-1', filePath: '../outside.php', position: { line: 0, character: 0 },
  }))
  assert.equal(relative.status, 400)
  assert.equal(relative.json().code, 'invalid-arguments')

  const huge = await drive(route, 'POST', 'x'.repeat(MAX_BODY_BYTES + 1))
  assert.equal(huge.status, 413)
  assert.equal(huge.json().code, 'body-too-large')
  assert.equal(queried, false)
})

test('the body reader reports both refusal shapes with their byte size', async () => {
  const ok = new FakeRequest('POST', '{"a":1}')
  const pending = readJsonBody(ok)
  ok.start()
  assert.deepEqual(await pending, { value: { a: 1 }, size: 7 })

  const bad = new FakeRequest('POST', 'nope')
  const badPending = readJsonBody(bad)
  bad.start()
  assert.deepEqual(await badPending, { invalid: true, size: 4 })
})

test('a query without a Session falls back to the file project root', async () => {
  const warnings = []
  let seen
  const route = createLspQueryRoute(makeContext({
    logger: { warn: (...args) => warnings.push(args) },
    lsp: {
      query: async request => {
        seen = request
        return {
          kind: 'locations',
          resolvedWorkspaceUri: pathToFileURL('/tmp/ws').href,
          locations: [{ uri: pathToFileURL('/tmp/ws/lib/b.php').href, range: { start: { line: 0, character: 0 } } }],
        }
      },
    },
  }))
  const response = await drive(route, 'POST', JSON.stringify({
    filePath: '/tmp/ws/a.php',
    position: { line: 0, character: 0 },
  }))
  assert.equal(response.status, 200)
  assert.deepEqual(response.json(), {
    ok: true,
    locations: [{ path: '/tmp/ws/lib/b.php', line: 1, character: 0 }],
  })
  assert.equal(seen.workspaceRoot, '/tmp/ws', 'the file path must select the project root')
  assert.deepEqual(warnings, [], 'a session-less query is valid, not a rejection')
})

test('an empty session string is treated as absent', async () => {
  let seen
  const route = createLspQueryRoute(makeContext({
    lsp: {
      query: async request => {
        seen = request
        return { kind: 'locations', locations: [] }
      },
    },
  }))
  const response = await drive(route, 'POST', JSON.stringify({
    sessionId: '',
    filePath: '/tmp/ws/a.php',
    position: { line: 0, character: 0 },
  }))
  assert.equal(response.status, 200)
  assert.equal(seen.workspaceRoot, '/tmp/ws')
})

test('refusals name their reason and leave a Host log line', async () => {
  const warnings = []
  const route = createLspQueryRoute(makeContext({
    logger: { warn: (...args) => warnings.push(args) },
    sessions: SESSIONS,
    lsp: { query: async () => ({ kind: 'locations', locations: [] }) },
  }))
  const badJson = await drive(route, 'POST', '{not json')
  assert.equal(badJson.status, 400)
  assert.equal(badJson.json().code, 'invalid-json')
  assert.equal(typeof badJson.json().message, 'string')
  const relative = await drive(route, 'POST', JSON.stringify({
    filePath: 'a.php',
    position: { line: 0, character: 0 },
  }))
  assert.equal(relative.status, 400)
  assert.equal(relative.json().code, 'invalid-arguments')
  assert.match(relative.json().message, /absolute/i)
  const codes = warnings.map(([, detail]) => detail?.code)
  assert.ok(codes.includes('invalid-json'), 'invalid JSON must be logged')
  assert.ok(codes.includes('invalid-arguments'), 'invalid arguments must be logged')
})

test('an unexpected handler rejection becomes a readable answer, not a bare 400', async () => {
  const warnings = []
  const route = createLspQueryRoute(makeContext({ logger: { warn: (...args) => warnings.push(args) } }))
  let status = 0
  let body = ''
  const request = {
    get method() { throw new Error('broken request stand-in') },
  }
  const response = {
    writeHead(nextStatus) { status = nextStatus },
    end(nextBody) { body = nextBody },
  }
  await route(request, response)
  assert.equal(status, 200)
  assert.equal(JSON.parse(body).code, 'internal')
  assert.ok(warnings.length >= 1, 'the crash must be logged')
})

test('the Host revision moved with the tolerant route', async () => {
  assert.equal(HOST_NAV_REVISION, 5)
  const status = await drive(createLspStatusRoute(makeContext({ lsp: { query: async () => ({}) } })), 'GET')
  assert.equal(status.json().hostRevision, 5)
})

test('one query returns at most the location cap', async () => {
  const locations = Array.from({ length: 20 }, (_, index) => ({
    uri: pathToFileURL(`/tmp/ws/${index}.php`).href,
    range: { start: { line: index, character: 0 } },
  }))
  const rows = toLocationRows({ kind: 'locations', locations })
  assert.equal(rows.length, MAX_LOCATIONS)
})

test('the host half waits for the web carrier and registers both routes', async () => {
  const { apply } = await import('../index.js')
  const registered = []
  const consoleErrors = []
  const fakeWebServer = {
    register(options) {
      registered.push(options)
      return () => {}
    },
  }
  let injected
  const ctx = {
    get() { return undefined },
    inject(deps, callback) {
      assert.deepEqual(deps, ['webServer'])
      injected = callback
    },
  }
  // A profile without a web carrier must load the plugin without registering.
  apply(ctx)
  assert.deepEqual(registered, [])
  assert.equal(typeof injected, 'function')

  injected({
    webServer: fakeWebServer,
    effect: callback => {
      const released = callback()
      if (typeof released === 'function') released()
      return () => {}
    },
  })
  assert.deepEqual(registered.map(route => route.path).sort(), [
    '/files-workbench/files',
    '/files-workbench/lsp',
    '/files-workbench/lsp/setup',
    '/files-workbench/lsp/status',
    '/files-workbench/resolve',
  ])
  assert.deepEqual(registered.map(route => route.kind), ['exact', 'exact', 'exact', 'exact', 'exact'])
  assert.equal(consoleErrors.length, 0)
})

test('every host route answers the connection trust fence before its handler', async () => {
  const { apply } = await import('../index.js')
  const routes = []
  let injected
  const ctx = {
    get() { return undefined },
    inject(_deps, callback) { injected = callback },
  }
  apply(ctx)
  let connection = { requestRejection: () => 403 }
  injected({
    webServer: {
      register(options) {
        routes.push(options)
        return () => {}
      },
    },
    effect: callback => {
      const released = callback()
      if (typeof released === 'function') released()
      return () => {}
    },
    get(name) { return name === 'connection' ? connection : undefined },
  })
  assert.equal(routes.length, 5)
  for (const route of routes) {
    let ended = false
    const res = { statusCode: 0, end() { ended = true } }
    const returned = route.handler({ method: 'GET', headers: {} }, res)
    assert.equal(res.statusCode, 403, `${route.path}: rejection status`)
    assert.equal(ended, true, `${route.path}: rejection body closed`)
    assert.equal(returned, undefined, `${route.path}: handler not reached`)
  }
  // A throwing fence is still a rejection.
  connection = { requestRejection() { throw new Error('fence failure') } }
  let throwingEnded = false
  const throwing = { statusCode: 0, end() { throwingEnded = true } }
  routes[0].handler({}, throwing)
  assert.equal(throwing.statusCode, 403)
  assert.equal(throwingEnded, true)
  // A composition without the service fails closed instead of exposing the route.
  connection = undefined
  let missingEnded = false
  const missing = { statusCode: 0, end() { missingEnded = true } }
  routes[0].handler({}, missing)
  assert.equal(missing.statusCode, 503)
  assert.equal(missingEnded, true)
})

test('the Host registers modern WebServer admission while keeping the legacy fence', async () => {
  const { readFileSync } = await import('node:fs')
  const source = readFileSync(new URL('../index.js', import.meta.url), 'utf8')
  assert.match(source, /function routeAuth\(scoped\)/)
  assert.match(source, /return 'required'/)
  assert.match(source, /function registerRoute\(scoped, path, handler, label\)/)
  assert.match(source, /spec\.auth = auth/)
  assert.match(source, /requestRejection/)
  assert.doesNotMatch(source, /auth: 'anonymous'/)
})
