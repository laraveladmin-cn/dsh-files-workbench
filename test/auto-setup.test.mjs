/**
 * Automatic provisioning tests: patch merging, persistence, and the
 * ready/needs-install/install flow, with every collaborator faked.
 */
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  AUTO_BEGIN,
  AUTO_END,
  createAutoSetup,
  mergePatchText,
  persistAutoServers,
  provisionExtension,
  renderPatchBlock,
  resolveProfilePatch,
} from '../host/auto-setup.js'
import { createStdioProvider, encodeMessage, normalizeDefinition, scrubEnvironment } from '../host/stdio-provider.js'

/** One fake server config used by the patch tests. */
const SERVER = {
  command: '/Applications/DSH/node',
  args: ['/Users/me/.npm-global/lib/node_modules/pyright/langserver.index.js', '--stdio'],
  extensionToLanguage: { '.py': 'python', '.pyi': 'python' },
}

/** A fake plan result for an already-detected server. */
const READY_PLAN = { status: 'ready', recipe: { id: 'python', packageName: 'pyright', extensions: { '.py': 'python' } }, config: SERVER }

/**
 * Two-way request/response fixture for the setup route.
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

test('the managed block is well formed and replaced in place', () => {
  const block = renderPatchBlock({ 'files-workbench-python': SERVER })
  assert.ok(block.startsWith(AUTO_BEGIN))
  assert.ok(block.endsWith(AUTO_END))
  assert.match(block, /id: lsp-stdio-auto/)
  assert.match(block, /command: '\/Applications\/DSH\/node'/)
  assert.match(block, /'\.py': python/)

  const original = '- insert:\n    - id: keep-me\n      name: keep\n'
  const once = mergePatchText(original, block)
  assert.ok(once.startsWith(original.trimEnd()))
  assert.equal(once.split(AUTO_BEGIN).length, 2)
  const twice = mergePatchText(once, block)
  assert.equal(twice.split(AUTO_BEGIN).length, 2)
  assert.equal(twice, once)
})

test('persistence writes one managed block with a one-time backup', () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-auto-'))
  try {
    const profile = join(root, 'profiles', 'desk')
    mkdirSync(profile, { recursive: true })
    const patch = join(profile, 'cordis.patch.yml')
    writeFileSync(patch, '- insert:\n    - id: lsp\n      name: "@deepseek-ai/dsh-lsp"\n')
    const env = { DSH_HOME: root, DSH_PROFILE_DIR: profile }
    assert.equal(resolveProfilePatch(env), patch)
    const saved = persistAutoServers({ 'files-workbench-python': SERVER }, env)
    assert.equal(saved.persisted, true)
    const text = readFileSync(patch, 'utf8')
    assert.ok(text.includes(AUTO_BEGIN))
    assert.ok(text.includes('id: lsp-stdio-auto'))
    assert.equal(existsSync(patch + '.files-workbench-auto.bak'), true)
    const again = persistAutoServers({ 'files-workbench-python': SERVER }, env)
    assert.equal(again.persisted, true)
    assert.equal(readFileSync(patch, 'utf8'), text)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('an installed server registers and persists', async () => {
  const registered = []
  const persisted = []
  const outcome = await provisionExtension({
    ctx: {},
    extension: '.py',
    plan: () => READY_PLAN,
    register: async (serverId, spec) => { registered.push({ serverId, spec }); return { registered: true } },
    persist: servers => { persisted.push(servers); return { persisted: true, path: '/tmp/patch' } },
  })
  assert.equal(outcome.ok, true)
  assert.equal(outcome.status, 'ready')
  assert.equal(outcome.server, 'files-workbench-python')
  assert.equal(outcome.persisted, true)
  assert.equal(registered.length, 1)
  assert.equal(registered[0].spec.command, SERVER.command)
  assert.ok(persisted[0]['files-workbench-python'])
})

test('a system-binary server returns its terminal command instead of running npm', async () => {
  let installed = 0
  const outcome = await provisionExtension({
    ctx: {},
    extension: '.go',
    plan: () => ({
      status: 'needs-install',
      recipe: { id: 'go', binaryName: 'gopls', extensions: { '.go': 'go' } },
      manualCommand: 'go install golang.org/x/tools/gopls@latest',
      manualRequires: 'Go 工具链',
    }),
    installPackageFn: () => { installed += 1; return { ok: true } },
  })
  assert.equal(outcome.ok, false)
  assert.equal(outcome.status, 'needs-manual-install')
  assert.equal(outcome.command, 'go install golang.org/x/tools/gopls@latest')
  assert.equal(outcome.requires, 'Go 工具链')
  assert.equal(installed, 0)
})

test('one click bootstraps a system-binary toolchain and registers it', async () => {
  const bootstrapped = []
  let planned = 0
  const plan = () => {
    planned += 1
    if (planned === 1) {
      return {
        status: 'needs-install',
        recipe: { id: 'go', binaryName: 'gopls', extensions: { '.go': 'go' } },
        manualCommand: 'go install golang.org/x/tools/gopls@latest',
        manualRequires: 'Go 工具链',
      }
    }
    return {
      status: 'ready',
      recipe: { id: 'go', binaryName: 'gopls', extensions: { '.go': 'go' } },
      config: { command: '/Users/me/.dsh/toolchains/bin/gopls-dsh', args: ['serve'], extensionToLanguage: { '.go': 'go' } },
    }
  }
  const registered = []
  const outcome = await provisionExtension({
    ctx: {},
    extension: '.go',
    install: true,
    runManual: true,
    plan,
    register: async (serverId, spec) => { registered.push({ serverId, spec }); return { registered: true } },
    persist: () => ({ persisted: true, path: '/tmp/patch' }),
    bootstrapToolchainFn: async (recipeId, options) => {
      bootstrapped.push(recipeId)
      assert.equal(options.dshRoot.endsWith('/.dsh'), true)
      return { ok: true, command: '/Users/me/.dsh/toolchains/bin/gopls-dsh', output: 'installed' }
    },
  })
  assert.equal(outcome.ok, true)
  assert.deepEqual(bootstrapped, ['go'])
  assert.equal(registered.length, 1)
  assert.equal(registered[0].spec.command, '/Users/me/.dsh/toolchains/bin/gopls-dsh')
})

test('a toolchain the plugin cannot install falls back to copying', async () => {
  const outcome = await provisionExtension({
    ctx: {},
    extension: '.rb',
    install: true,
    runManual: true,
    plan: () => ({
      status: 'needs-install',
      recipe: { id: 'ruby', binaryName: 'ruby-lsp', extensions: { '.rb': 'ruby' } },
      manualCommand: 'gem install ruby-lsp',
      manualRequires: 'Ruby >= 3.0 与 gem',
    }),
    bootstrapToolchainFn: async () => ({ ok: false, code: 'unsupported-toolchain', message: '需要系统 Ruby >= 3.0' }),
  })
  assert.equal(outcome.ok, false)
  assert.equal(outcome.status, 'toolchain-unavailable')
  assert.equal(outcome.command, 'gem install ruby-lsp')
})

test('a manual command needs the explicit run flag', async () => {
  let ran = false
  const outcome = await provisionExtension({
    ctx: {},
    extension: '.go',
    install: true,
    plan: () => ({
      status: 'needs-install',
      recipe: { id: 'go', binaryName: 'gopls', extensions: { '.go': 'go' } },
      manualCommand: 'go install golang.org/x/tools/gopls@latest',
      manualRequires: 'Go 工具链',
    }),
    runCommandFn: async () => { ran = true; return { ok: true, output: '' } },
  })
  assert.equal(outcome.status, 'needs-manual-install')
  assert.equal(ran, false)
})

test('a failed npm install leaves the exact command for copying', async () => {
  const outcome = await provisionExtension({
    ctx: {},
    extension: '.java',
    install: true,
    plan: () => ({ status: 'needs-install', recipe: { id: 'java', packageName: 'dsh-lsp-java', extensions: { '.java': 'java' } }, package: 'dsh-lsp-java' }),
    findNpmFn: () => '/usr/bin/npm',
    installPackageFn: () => ({ ok: false, output: 'EACCES: permission denied' }),
  })
  assert.equal(outcome.ok, false)
  assert.equal(outcome.status, 'install-failed')
  assert.equal(outcome.command, 'npm install -g dsh-lsp-java')
  assert.equal(outcome.package, 'dsh-lsp-java')
})

test('a missing package asks for install, and install then registers', async () => {
  let calls = 0
  const plan = () => {
    calls += 1
    return calls === 1 ? { status: 'needs-install', recipe: { id: 'vue', packageName: '@vue/language-server', extensions: { '.vue': 'vue' } } } : READY_PLAN
  }
  const asked = await provisionExtension({ ctx: {}, extension: '.vue', plan, register: async () => ({ registered: true }), persist: () => ({ persisted: false }) })
  assert.equal(asked.status, 'needs-install')
  assert.equal(asked.package, '@vue/language-server')

  let installPhase = 0
  const installPlan = () => {
    installPhase += 1
    return installPhase === 1 ? { status: 'needs-install', recipe: { id: 'vue', packageName: '@vue/language-server', extensions: { '.vue': 'vue' } } } : READY_PLAN
  }
  const installed = []
  const done = await provisionExtension({
    ctx: {},
    extension: '.vue',
    install: true,
    plan: installPlan,
    findNpmFn: () => '/fake/npm',
    installPackageFn: (name, options) => { installed.push({ name, options }); return { ok: true, output: '' } },
    npmRootFn: () => '/fake/root',
    register: async () => ({ registered: true }),
    persist: () => ({ persisted: true }),
  })
  assert.equal(done.ok, true)
  assert.equal(done.status, 'installed')
  assert.deepEqual(installed.map(item => item.name), ['@vue/language-server'])
})

test('installation failures and unavailable npm keep the copy-prompt fallback', async () => {
  const needsInstall = { status: 'needs-install', recipe: { id: 'vue', packageName: '@vue/language-server', extensions: { '.vue': 'vue' } } }
  const unavailable = await provisionExtension({ ctx: {}, extension: '.vue', install: true, plan: () => needsInstall, findNpmFn: () => undefined })
  assert.equal(unavailable.status, 'install-unavailable')
  const failed = await provisionExtension({
    ctx: {}, extension: '.vue', install: true, plan: () => needsInstall,
    findNpmFn: () => '/fake/npm', installPackageFn: () => ({ ok: false, output: 'network down' }),
  })
  assert.equal(failed.status, 'install-failed')
  assert.match(failed.message, /network down/)
})

test('a provider conflict counts as already served', async () => {
  const outcome = await provisionExtension({
    ctx: {},
    extension: '.py',
    plan: () => READY_PLAN,
    register: async () => { throw Object.assign(new Error('taken'), { code: 'LSP_CONFLICT' }) },
    persist: () => ({ persisted: false }),
  })
  assert.equal(outcome.ok, true)
  assert.equal(outcome.status, 'already-served')
})

test('the setup route validates extensions and answers the plan', async () => {
  const auto = createAutoSetup({ get: () => undefined }, {
    plan: () => ({ status: 'unsupported' }),
  })
  const bad = httpFixture('{"extension":"py"}')
  await auto.route(bad.req, bad.res)
  assert.equal(bad.res.status, 400)
  assert.equal(JSON.parse(bad.res.body).status, 'invalid-extension')

  const unsupported = httpFixture('{"extension":".md"}')
  await auto.route(unsupported.req, unsupported.res)
  assert.equal(unsupported.res.status, 200)
  assert.equal(JSON.parse(unsupported.res.body).status, 'unsupported')
  auto.dispose()
})

test('the provider encodes frames and normalizes definition results', () => {
  const framed = encodeMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }).toString('utf8')
  assert.match(framed, /^Content-Length: \d+\r\n\r\n\{/)
  const rows = normalizeDefinition([
    { uri: 'file:///ws/a.ts', range: { start: { line: 1, character: 2 }, end: { line: 1, character: 5 } } },
    { targetUri: 'file:///ws/b.ts', targetSelectionRange: { start: { line: 3, character: 1 }, end: { line: 3, character: 4 } } },
    { nonsense: true },
  ], '/ws')
  assert.equal(rows.kind, 'locations')
  assert.equal(rows.locations.length, 2)
  assert.equal(rows.locations[0].uri, 'file:///ws/a.ts')
  assert.equal(rows.locations[1].uri, 'file:///ws/b.ts')
  assert.equal(rows.resolvedWorkspaceUri, 'file:///ws')
  assert.deepEqual(normalizeDefinition(null, '/ws').locations, [])
})

test('server processes do not inherit credential-shaped variables', () => {
  const scrubbed = scrubEnvironment({
    PATH: '/usr/bin',
    DEEPSEEK_API_KEY: 'secret',
    GITHUB_TOKEN: 'secret',
    DB_PASSWORD: 'secret',
    MY_AUTH: 'secret',
    HOME: '/Users/me',
  })
  assert.equal(scrubbed.PATH, '/usr/bin')
  assert.equal(scrubbed.HOME, '/Users/me')
  assert.equal(scrubbed.DEEPSEEK_API_KEY, undefined)
  assert.equal(scrubbed.GITHUB_TOKEN, undefined)
  assert.equal(scrubbed.DB_PASSWORD, undefined)
  assert.equal(scrubbed.MY_AUTH, undefined)
})

test('a provider reports unsupported operations and disposes cleanly', async () => {
  const provider = createStdioProvider({
    id: 'files-workbench-python',
    extensionToLanguage: { '.py': 'python' },
    command: '/definitely/not/a/node',
    args: ['--stdio'],
  })
  await assert.rejects(provider.query({ operation: 'hover', filePath: '/tmp/x.py', position: { line: 0, character: 0 }, workspaceRoot: '/tmp', languageId: 'python' }), error => error.code === 'LSP_UNSUPPORTED_OPERATION')
  provider.dispose()
})
