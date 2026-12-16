/**
 * Automatic language-service provisioning.
 *
 * When the preview asks for a definition in a file type the profile does not
 * serve, the plugin does the setup itself: detect a known server, optionally
 * install its npm package, register a minimal stdio provider on the live
 * `ctx.lsp` seam (no DSH restart needed), and merge the same server entry into
 * the profile patch so the next launch keeps it.
 *
 * The provider is this plugin's own (`stdio-provider.js`), so provisioning does
 * not depend on importing another profile package, and every dependency here is
 * injectable for tests.
 */
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { dirname, join } from 'node:path'
import { readJsonBody } from './lsp-route.js'
import { createStdioProvider } from './stdio-provider.js'
import { bootstrapToolchain } from './toolchains.js'
import {
  autoServerId,
  dshHome,
  findNpm,
  installPackage,
  npmRootFromCli,
  planForExtension,
  profileDirCandidates,
} from './server-catalog.js'

/** Route that performs detection, optional install, registration, and persistence. */
export const ROUTE_SETUP = '/files-workbench/lsp/setup'
/** Managed block markers: the plugin fully owns what sits between them. */
export const AUTO_BEGIN = '# --- dsh-files-workbench auto language servers (managed) begin ---'
export const AUTO_END = '# --- dsh-files-workbench auto language servers (managed) end ---'
/** Largest setup request body. */
const MAX_SETUP_BODY = 4 * 1024

/**
 * Answer one request with JSON.
 * @param {object} res - ServerResponse-like target.
 * @param {number} status - HTTP status.
 * @param {object} payload - JSON body.
 */
function reply(res, status, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  })
  res.end(body)
}

/**
 * Quote one YAML scalar.
 * @param {string} value - raw string.
 * @returns a single-quoted scalar safe for paths and arguments.
 */
export function yamlScalar(value) {
  return "'" + String(value).replace(/'/g, "''") + "'"
}

/**
 * Render the managed patch block for the given server table.
 * @param {Record<string, object>} servers - provider id → server config.
 * @returns the managed block, markers included.
 */
export function renderPatchBlock(servers) {
  const lines = [AUTO_BEGIN, '- insert:', '    - id: lsp-stdio-auto', '      name: "@deepseek-ai/dsh-lsp-stdio"', '      config:', '        servers:']
  for (const [id, config] of Object.entries(servers)) {
    lines.push(`          ${id}:`)
    lines.push(`            command: ${yamlScalar(config.command)}`)
    lines.push('            args:')
    for (const arg of config.args) lines.push(`              - ${yamlScalar(arg)}`)
    lines.push('            extensionToLanguage:')
    for (const [ext, language] of Object.entries(config.extensionToLanguage)) {
      lines.push(`              ${yamlScalar(ext)}: ${language}`)
    }
    if (config.initializationOptions !== undefined) {
      lines.push(`            initializationOptions: ${JSON.stringify(config.initializationOptions)}`)
    }
  }
  lines.push(AUTO_END)
  return lines.join('\n')
}

/**
 * Merge the managed block into one patch file's text.
 * @param {string} text - current `cordis.patch.yml`.
 * @param {string} block - rendered managed block.
 * @returns the new text (unchanged semantics for every other entry).
 */
export function mergePatchText(text, block) {
  const source = typeof text === 'string' ? text : ''
  const begin = source.indexOf(AUTO_BEGIN)
  const end = source.indexOf(AUTO_END)
  if (begin >= 0 && end > begin) {
    return source.slice(0, begin) + block + source.slice(end + AUTO_END.length)
  }
  const trimmed = source.replace(/\s+$/, '')
  return (trimmed === '' ? '' : trimmed + '\n\n') + block + '\n'
}

/**
 * Find the profile patch to merge into.
 * @param {object} env - process environment.
 * @returns the existing `cordis.patch.yml` path, or undefined.
 */
export function resolveProfilePatch(env = process.env) {
  for (const dir of profileDirCandidates(env)) {
    const file = join(dir, 'cordis.patch.yml')
    if (existsSync(file)) return file
  }
  return undefined
}

/**
 * Merge the auto servers into the profile patch, with a one-time backup.
 * @param {Record<string, object>} servers - servers the plugin provisioned.
 * @param {object} env - process environment.
 * @returns `{ persisted, path?, reason? }`.
 */
export function persistAutoServers(servers, env = process.env) {
  if (Object.keys(servers).length === 0) return { persisted: false, reason: 'nothing-to-persist' }
  const file = resolveProfilePatch(env)
  if (file === undefined) return { persisted: false, reason: 'no-profile-patch' }
  const backup = file + '.files-workbench-auto.bak'
  try {
    const current = readFileSync(file, 'utf8')
    if (!existsSync(backup)) writeFileSync(backup, current)
    const next = mergePatchText(current, renderPatchBlock(servers))
    if (next === current) return { persisted: true, path: file, unchanged: true }
    const temporary = join(dirname(file), '.cordis.patch.yml.files-workbench.tmp')
    writeFileSync(temporary, next)
    renameSync(temporary, file)
    return { persisted: true, path: file }
  } catch (error) {
    return { persisted: false, reason: String(error?.message ?? error) }
  }
}

/**
 * Split one install command into argv without invoking a shell.
 * @param command - command line from the catalog.
 * @returns `[bin, ...args]`.
 */
export function splitCommandLine(command) {
  const parts = []
  const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g
  let match
  while ((match = pattern.exec(String(command ?? ''))) !== null) {
    parts.push(match[1] ?? match[2] ?? match[3])
  }
  return parts
}

/**
 * Run one catalog install command and capture its output.
 * @param command - command line (argv split, no shell).
 * @param env - process environment.
 * @param timeoutMs - hard timeout.
 * @returns `{ ok, output }`.
 */
export function runCommandLine(command, env = process.env, timeoutMs = 300000) {
  return new Promise(resolve => {
    const [bin, ...args] = splitCommandLine(command)
    if (bin === undefined || bin === '') {
      resolve({ ok: false, output: 'empty command' })
      return
    }
    let output = ''
    let settled = false
    const finish = result => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(result)
    }
    const child = spawn(bin, args, { env, stdio: ['ignore', 'pipe', 'pipe'], shell: false })
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL') } catch (_error) { /* gone */ }
      finish({ ok: false, output: output + '\n[timed out]' })
    }, timeoutMs)
    child.stdout?.on('data', chunk => { output = (output + String(chunk)).slice(-4000) })
    child.stderr?.on('data', chunk => { output = (output + String(chunk)).slice(-4000) })
    child.on('error', error => finish({ ok: false, output: output + '\n' + String(error?.message ?? error) }))
    child.on('exit', code => finish({ ok: code === 0, output }))
  })
}

/**
 * Detect, optionally install, register, and persist one extension's server.
 *
 * @param {object} options - collaborators and request flags.
 * @param {object} options.ctx - owning plugin context (for `ctx.lsp`).
 * @param {string} options.extension - leading-dot extension.
 * @param {boolean} options.install - whether an npm install may run.
 * @param {object} [options.env] - process environment.
 * @param {Function} [options.plan] - catalog planner (tests).
 * @param {Function} [options.register] - provider registration (tests).
 * @param {Function} [options.persist] - profile persistence (tests).
 * @param {Function} [options.installPackageFn] - npm install (tests).\n * @param {Function} [options.bootstrapToolchainFn] - toolchain bootstrap (tests).
 * @returns `{ ok, status, ... }`.
 */
export async function provisionExtension(options) {
  const env = options.env ?? process.env
  const plan = options.plan ?? ((extension, roots) => planForExtension(extension, env, roots))
  const register = options.register ?? defaultRegister(options.ctx)
  const persist = options.persist ?? (servers => persistAutoServers(servers, env))
  const install = options.installPackageFn ?? installPackage
  const locateNpm = options.findNpmFn ?? (() => findNpm(env))
  const extraRoots = options.extraRoots ?? []
  let planned = plan(options.extension, extraRoots)
  if (planned.status === 'unsupported') return { ok: false, status: 'unsupported' }
  let installed = false
  if (planned.status === 'needs-install') {
    const packageSpec = planned.package ?? planned.recipe.installSpec ?? planned.recipe.packageName
    if (typeof planned.manualCommand === 'string' && planned.manualCommand !== '') {
      /* System-binary servers (gopls, rust-analyzer, …): the dialog can run the
       * exact catalog command after the reader presses the button, or hand the
       * command back for copying when not authorized/installed yet. */
      if (options.install !== true || options.runManual !== true) {
        return {
          ok: false,
          status: 'needs-manual-install',
          command: planned.manualCommand,
          ...(planned.manualRequires === undefined ? {} : { requires: planned.manualRequires }),
          ...(planned.installedVersion === undefined ? {} : { installedVersion: planned.installedVersion }),
        }
      }
      const bootstrap = options.bootstrapToolchainFn ?? bootstrapToolchain
      let outcome
      try {
        outcome = await bootstrap(planned.recipe.id, { env, dshRoot: dshHome(env) })
      } catch (error) {
        outcome = { ok: false, code: 'bootstrap-failed', message: String(error?.message ?? error) }
      }
      if (outcome.ok !== true) {
        return {
          ok: false,
          status: outcome.code === 'unsupported-toolchain' ? 'toolchain-unavailable' : 'install-failed',
          command: planned.manualCommand,
          message: String(outcome.message ?? outcome.output ?? '').slice(-800),
          ...(planned.manualRequires === undefined ? {} : { requires: planned.manualRequires }),
        }
      }
      planned = plan(options.extension, extraRoots)
      if (planned.status !== 'ready') {
        return {
          ok: false,
          status: 'installed-but-not-detected',
          command: planned.manualCommand,
          message: String(outcome.output ?? '').slice(-800),
          ...(planned.manualRequires === undefined ? {} : { requires: planned.manualRequires }),
        }
      }
      installed = true
    } else {
      if (typeof packageSpec !== 'string' || packageSpec === '') {
        return { ok: false, status: 'needs-manual-install' }
      }
      if (options.install !== true) {
        return {
          ok: false,
          status: 'needs-install',
          package: packageSpec,
          ...(planned.installedVersion === undefined ? {} : { installedVersion: planned.installedVersion }),
        }
      }
      const npmPath = locateNpm()
      if (npmPath === undefined) {
        return { ok: false, status: 'install-unavailable', package: packageSpec, command: 'npm install -g ' + packageSpec }
      }
      const cacheDir = join(dshHome(env), 'cache', 'npm-files-workbench')
      const result = install(packageSpec, { env, npmPath, cacheDir })
      if (result.ok !== true) {
        return {
          ok: false,
          status: 'install-failed',
          package: packageSpec,
          command: 'npm install -g ' + packageSpec,
          message: String(result.output ?? '').slice(-400),
        }
      }
      installed = true
      const learned = options.npmRootFn ?? (() => npmRootFromCli(npmPath, env, cacheDir))
      const root = learned()
      if (typeof root === 'string' && root !== '') extraRoots.push(root)
      planned = plan(options.extension, extraRoots)
      if (planned.status !== 'ready') {
        return { ok: false, status: 'install-failed', message: 'installed but not detected' }
      }
    }
  }
  if (planned.status !== 'ready') return { ok: false, status: 'unsupported' }
  const serverId = autoServerId(planned.recipe)
  const config = planned.config
  let registered = false
  try {
    const outcome = await register(serverId, {
      id: serverId,
      extensionToLanguage: config.extensionToLanguage,
      command: config.command,
      args: config.args,
      initializationOptions: config.initializationOptions,
    })
    registered = outcome.registered === true
  } catch (error) {
    const code = typeof error?.code === 'string' ? error.code : ''
    if (code === 'LSP_CONFLICT') {
      /* Another provider already owns this extension: the click will work
       * through it, so this is a success from the reader's point of view. The
       * entry is still persisted so a later launch keeps the file type served. */
      const saved = persist({ [serverId]: config })
      return {
        ok: true,
        status: 'already-served',
        server: serverId,
        persisted: saved.persisted === true,
        ...(saved.persisted === true || saved.reason === undefined ? {} : { persistReason: saved.reason }),
      }
    }
    return { ok: false, status: 'registration-failed', message: String(error?.message ?? error) }
  }
  const saved = persist({ [serverId]: config })
  return {
    ok: registered,
    status: installed ? 'installed' : registered ? 'ready' : 'already-served',
    server: serverId,
    persisted: saved.persisted === true,
    path: saved.path,
    ...(saved.persisted === true || saved.reason === undefined ? {} : { persistReason: saved.reason }),
  }
}

/**
 * Default registration against the live `ctx.lsp` seam.
 * @param {object} ctx - owning plugin context.
 * @param {object} [fallback] - local LSP seam used when `ctx.lsp` is absent.
 * @returns a `(serverId, spec) => { registered, dispose }` function.
 */
function defaultRegister(ctx, fallback) {
  return (serverId, spec) => {
    let lsp
    try { lsp = typeof ctx.get === 'function' ? ctx.get('lsp') : undefined } catch (_error) { lsp = undefined }
    if (lsp === undefined) lsp = fallback
    if (lsp === undefined || typeof lsp.registerProvider !== 'function') {
      throw new Error('the LSP seam is not mounted')
    }
    const provider = createStdioProvider({
      id: serverId,
      extensionToLanguage: spec.extensionToLanguage,
      command: spec.command,
      args: spec.args,
      initializationOptions: spec.initializationOptions,
    })
    try {
      const dispose = lsp.registerProvider(provider)
      return { registered: true, dispose }
    } catch (error) {
      provider.dispose()
      throw error
    }
  }
}

/**
 * Build the setup route handler plus a disposer for every provider it created.
 * @param {object} ctx - owning plugin context.
 * @param {object} deps - injectable collaborators for tests.
 * @returns `{ route, dispose }`.
 */
export function createAutoSetup(ctx, deps = {}) {
  const env = deps.env ?? process.env
  const providers = new Map()
  const disposeProviders = []
  const register = deps.register ?? ((serverId, spec) => {
    const outcome = defaultRegister(ctx, deps.fallback)(serverId, spec)
    if (typeof outcome.dispose === 'function') disposeProviders.push(outcome.dispose)
    providers.set(serverId, outcome)
    return outcome
  })

  async function route(req, res) {
    if (req.method !== 'POST') {
      reply(res, 405, { ok: false, status: 'method-not-allowed' })
      return
    }
    const body = await readJsonBody(req, MAX_SETUP_BODY)
    if (body.tooLarge === true) return reply(res, 413, { ok: false, status: 'body-too-large' })
    if (body.invalid === true) return reply(res, 400, { ok: false, status: 'invalid-json' })
    const payload = body.value !== null && typeof body.value === 'object' ? body.value : {}
    const extension = typeof payload.extension === 'string' ? payload.extension.toLowerCase() : ''
    if (!/^\.[a-z0-9]+$/.test(extension)) {
      reply(res, 400, { ok: false, status: 'invalid-extension' })
      return
    }
    try {
      const outcome = await provisionExtension({
        ...deps,
        ctx,
        env,
        extension,
        install: payload.install === true,
        runManual: payload.runManual === true,
        register,
      })
      reply(res, 200, outcome)
    } catch (error) {
      reply(res, 200, { ok: false, status: 'error', message: String(error?.message ?? error) })
    }
  }

  return {
    route,
    dispose() {
      for (const dispose of disposeProviders) {
        try { dispose() } catch (_error) { /* already disposed */ }
      }
      disposeProviders.length = 0
      providers.clear()
    },
  }
}
