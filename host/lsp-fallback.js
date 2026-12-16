/**
 * Local, in-process fallback for the Host's `ctx.lsp` seam.
 *
 * The official `@deepseek-ai/dsh-lsp` / `@deepseek-ai/dsh-lsp-stdio` packages
 * live in the profile and carry exact DSH peer versions. After a DSH upgrade
 * they can be denied by DSH's compatibility preflight until the profile
 * dependencies are upgraded too. That used to make every catalogued language
 * look like it had no definition provider.
 *
 * This small seam keeps the two navigation routes usable in that state: it
 * detects the same installed servers as the auto-setup flow, starts the
 * plugin's own stdio provider on demand, and accepts providers registered by
 * that flow. It exposes only `query` and `registerProvider` (the parts the
 * navigation routes use) and never writes the profile.
 */
import { extname } from 'node:path'
import { autoServerId, planForExtension } from './server-catalog.js'
import { createStdioProvider } from './stdio-provider.js'

/**
 * The stable error shape the query route maps to the browser.
 * @param extension - lower-case extension being queried.
 * @param detail - optional underlying failure detail.
 * @returns one LSP_UNAVAILABLE error.
 */
function unavailable(extension, detail) {
  const suffix = extension === '' ? '' : ` for ${extension}`
  const error = new Error('no installed language server' + suffix + (detail === undefined ? '' : ': ' + detail))
  error.code = 'LSP_UNAVAILABLE'
  return error
}

/**
 * Build the fallback seam used when the profile did not mount `ctx.lsp`.
 * @param {object} options - test seams.
 * @param {object} [options.env] - environment used for server detection.
 * @param {(extension: string) => object} [options.plan] - server planner.
 * @param {(spec: object) => object} [options.createProvider] - stdio provider factory.
 * @returns `{ query, registerProvider, dispose }`.
 */
export function createLocalLspFallback(options = {}) {
  const env = options.env ?? process.env
  const plan = options.plan ?? (extension => planForExtension(extension, env))
  const createProvider = options.createProvider ?? (spec => createStdioProvider(spec))
  const providers = new Map()
  let disposed = false

  /** Find a provider whose declared extensions cover one file. */
  function registeredFor(extension) {
    for (const provider of providers.values()) {
      const declared = provider?.extensionToLanguage
      if (declared !== null && typeof declared === 'object' && Object.hasOwn(declared, extension)) return provider
    }
    return undefined
  }

  /** Lazily detect and start one catalogued server for the queried extension. */
  function providerFor(filePath) {
    if (disposed) return undefined
    const extension = extname(typeof filePath === 'string' ? filePath : '').toLowerCase()
    const known = registeredFor(extension)
    if (known !== undefined) return known
    if (extension === '') return undefined
    const planned = plan(extension)
    if (planned?.status !== 'ready' || planned.recipe === undefined || planned.config === undefined) return undefined
    const id = autoServerId(planned.recipe)
    const existing = providers.get(id)
    if (existing !== undefined) return existing
    const config = planned.config
    const provider = createProvider({
      id,
      extensionToLanguage: config.extensionToLanguage,
      command: config.command,
      args: config.args,
      ...(config.initializationOptions === undefined ? {} : { initializationOptions: config.initializationOptions }),
    })
    providers.set(id, provider)
    return provider
  }

  /** Register a provider built by the existing auto-setup flow. */
  function registerProvider(provider) {
    if (disposed) throw unavailable('', 'the local language-service fallback is disposed')
    if (provider === null || typeof provider !== 'object' || typeof provider.query !== 'function'
      || typeof provider.id !== 'string' || provider.id === '') {
      throw new TypeError('a language-server provider needs an id and query()')
    }
    if (providers.has(provider.id)) {
      throw Object.assign(new Error(`language-server provider already registered: ${provider.id}`), { code: 'LSP_CONFLICT' })
    }
    providers.set(provider.id, provider)
    let active = true
    return () => {
      if (!active) return
      active = false
      if (providers.get(provider.id) === provider) providers.delete(provider.id)
      try { if (typeof provider.dispose === 'function') provider.dispose() } catch (_error) { /* already disposed */ }
    }
  }

  return {
    /** Whether this is the in-process fallback rather than the official seam. */
    localFallback: true,
    /**
     * Run one definition request through the matching local provider.
     * @param request - the same request shape `ctx.lsp.query` accepts.
     * @param signal - optional cancellation signal.
     * @returns the provider's normalized definition result.
     */
    async query(request, signal) {
      if (disposed) throw unavailable('', 'the local language-service fallback is disposed')
      const extension = extname(typeof request?.filePath === 'string' ? request.filePath : '').toLowerCase()
      const provider = providerFor(request?.filePath)
      if (provider === undefined) throw unavailable(extension)
      return await provider.query(request, signal)
    },
    registerProvider,
    /** Stop every server started or registered through this fallback. */
    dispose() {
      if (disposed) return
      disposed = true
      for (const provider of providers.values()) {
        try { if (typeof provider.dispose === 'function') provider.dispose() } catch (_error) { /* already disposed */ }
      }
      providers.clear()
    },
  }
}
