/**
 * A minimal stdio language-server provider for the `ctx.lsp` seam.
 *
 * The shipped `@deepseek-ai/dsh-lsp-stdio` plugin is the normal way to provide
 * servers, but it lives in the profile and peers on other Harness packages: a
 * plugin cannot import it reliably at runtime. Auto-provisioning therefore
 * carries its own small provider: spawn one server per workspace, speak framed
 * JSON-RPC, open the queried document transiently, and serve exactly the
 * `goToDefinition` operation the preview needs. Everything else is reported as
 * unsupported, and every process is killed with the plugin's fiber.
 */
import { spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

/** One query may not outlive this. */
const QUERY_TIMEOUT_MS = 20000
/** rust-analyzer answers `-32801 content modified` (or an empty list) until its
 * workspace load finishes; the first definition is retried a few times before
 * it is reported as "no definition". */
export const DEFINITION_WARMUP_ATTEMPTS = 6
/** Base backoff between warm-up attempts; grows linearly. */
export const DEFINITION_WARMUP_DELAY_MS = 250
/** Largest server message accepted (bytes). */
const MAX_MESSAGE_BYTES = 16 * 1024 * 1024

/**
 * Ambient environment minus obvious credentials.
 *
 * A language server has no business reading the GUI's API keys; mirrors the
 * shipped stdio provider's credential scrubbing without importing it.
 * @param {object} env - source environment.
 * @returns a copy without credential-shaped variables.
 */
export function scrubEnvironment(env = process.env) {
  const out = {}
  for (const [key, value] of Object.entries(env)) {
    if (/(API_?KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL|_AUTH)/i.test(key)) continue
    out[key] = value
  }
  return out
}

/**
 * A failure carrying a stable seam code.
 */
export class StdioProviderError extends Error {
  /**
   * @param code - stable code (`LSP_*`) consumer route on.
   * @param message - human-readable detail.
   */
  constructor(code, message) {
    super(message)
    this.name = 'LspError'
    this.code = code
  }
}

/**
 * Encode one JSON-RPC message with the LSP frame header.
 * @param message - any JSON-serializable message.
 * @returns the framed buffer.
 */
export function encodeMessage(message) {
  const body = JSON.stringify(message)
  return Buffer.concat([
    Buffer.from(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n`, 'utf8'),
    Buffer.from(body, 'utf8'),
  ])
}

/** Whether a definition error means "workspace still loading", not a failure. */
export function isWarmupError(error) {
  const message = String(error?.message ?? error)
  return message.includes('-32801') || /content modified/i.test(message)
}

/**
 * Normalize one `textDocument/definition` result.
 * @param result - server result: location, location array, or links.
 * @param workspaceRoot - workspace the query ran in.
 * @returns the seam's `locations` variant.
 */
export function normalizeDefinition(result, workspaceRoot) {
  const items = Array.isArray(result) ? result : result === null || result === undefined ? [] : [result]
  const locations = []
  for (const item of items) {
    if (item === null || typeof item !== 'object') continue
    const uri = typeof item.uri === 'string' ? item.uri : typeof item.targetUri === 'string' ? item.targetUri : undefined
    const range = item.range ?? item.targetSelectionRange ?? item.targetRange
    if (uri === undefined || range === undefined) continue
    if (range.start === undefined || range.end === undefined) continue
    locations.push({ uri, range })
  }
  return {
    kind: 'locations',
    locations,
    resolvedWorkspaceUri: pathToFileURL(resolve(workspaceRoot)).href,
  }
}

/**
 * The LSP `languageId` for one file, from the spec's extension map.
 *
 * The Host seam may omit `languageId`; a server that receives `didOpen` without
 * a language id (typescript-language-server, for example) can answer definition
 * requests against a degraded document, so the provider derives it here.
 * @param extensionToLanguage - extension → languageId map.
 * @param filePath - absolute file path.
 * @returns the language id, or undefined when the extension is unknown.
 */
export function languageIdFor(extensionToLanguage, filePath) {
  if (extensionToLanguage === null || typeof extensionToLanguage !== 'object') return undefined
  const extension = extname(typeof filePath === 'string' ? filePath : '').toLowerCase()
  const languageId = extensionToLanguage[extension]
  return typeof languageId === 'string' ? languageId : undefined
}

/**
 * One running server process bound to one workspace.
 */
class ServerInstance {
  /**
   * @param spec - launch spec.
   * @param spawnProcess - injectable spawn (tests pass a fake).
   */
  constructor(spec, spawnProcess) {
    this.spec = spec
    this.child = undefined
    this.decoderBuffer = Buffer.alloc(0)
    this.nextId = 0
    this.pending = new Map()
    this.stderr = ''
    this.ready = undefined
    this.dead = false
    this.queue = Promise.resolve()
    this.spawnProcess = spawnProcess
    /* Work-done progress: servers like tsserver answer semantic requests with
     * degraded results while their initialization/indexing progress is active,
     * so the first query waits for the progress tokens to settle. */
    this.activeProgress = new Map()
    this.sawProgress = false
    this.progressChangedAt = 0
    this.projectReady = false
    /* Once any definition resolves, the server's workspace is loaded, so later
     * misses are real answers and must not be retried. */
    this.answeredDefinition = false
  }

  /** Start the process and complete the initialize handshake. @returns the capabilities. */
  start() {
    if (this.ready !== undefined) return this.ready
    this.ready = this.handshake()
    return this.ready
  }

  /** @returns the handshake promise; rejects on spawn/framing failure. */
  async handshake() {
    const child = this.spawnProcess(this.spec.command, this.spec.args, {
      cwd: this.spec.cwd,
      env: { ...scrubEnvironment(process.env), ...(this.spec.env ?? {}) },
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    this.child = child
    if (child.stdout === null || child.stdin === null) throw new StdioProviderError('LSP_SPAWN_FAILED', 'server pipes unavailable')
    child.stdout.on('data', chunk => this.consume(chunk))
    child.stderr.on('data', chunk => {
      this.stderr = (this.stderr + String(chunk)).slice(-8000)
    })
    const fail = error => {
      this.dead = true
      for (const entry of this.pending.values()) entry.reject(error)
      this.pending.clear()
    }
    child.on('error', error => fail(new StdioProviderError('LSP_SPAWN_FAILED', String(error?.message ?? error))))
    child.on('exit', code => fail(new StdioProviderError('LSP_SERVER_EXITED', `server exited (${code})\n${this.stderr.slice(-1500)}`)))
    const initialize = {
      jsonrpc: '2.0',
      id: ++this.nextId,
      method: 'initialize',
      params: {
        processId: process.pid,
        rootUri: pathToFileURL(this.spec.cwd).href,
        /* A workspace folder is what gopls builds its "view" from; servers that
         * ignore it are unaffected. */
        workspaceFolders: [{ uri: pathToFileURL(this.spec.cwd).href, name: 'workspace' }],
        capabilities: {
          textDocument: { definition: {} },
          window: { workDoneProgress: true },
          workspace: { workspaceFolders: true, configuration: true },
        },
        ...(this.spec.initializationOptions === undefined ? {} : { initializationOptions: this.spec.initializationOptions }),
      },
    }
    const result = await this.request(initialize, undefined, QUERY_TIMEOUT_MS)
    this.notify({ jsonrpc: '2.0', method: 'initialized', params: {} })
    /* gopls builds its view from a workspace-folder change; other servers simply
     * ignore the notification. */
    const folder = { uri: pathToFileURL(this.spec.cwd).href, name: 'workspace' }
    this.notify({
      jsonrpc: '2.0',
      method: 'workspace/didChangeWorkspaceFolders',
      params: { event: { added: [folder], removed: [] } },
    })
    await new Promise(resolveWait => setTimeout(resolveWait, 150))
    return result?.capabilities ?? {}
  }

  /**
   * Consume raw stdout and dispatch complete frames.
   * @param chunk - stdout chunk.
   */
  consume(chunk) {
    this.decoderBuffer = Buffer.concat([this.decoderBuffer, chunk])
    while (true) {
      const headerEnd = this.decoderBuffer.indexOf('\r\n\r\n')
      if (headerEnd < 0) return
      const header = this.decoderBuffer.slice(0, headerEnd).toString('utf8')
      const match = header.match(/Content-Length: (\d+)/i)
      if (match === null) {
        this.decoderBuffer = this.decoderBuffer.slice(headerEnd + 4)
        continue
      }
      const length = Number(match[1])
      if (!Number.isFinite(length) || length < 0 || length > MAX_MESSAGE_BYTES) {
        this.decoderBuffer = Buffer.alloc(0)
        return
      }
      if (this.decoderBuffer.length < headerEnd + 4 + length) return
      const body = this.decoderBuffer.slice(headerEnd + 4, headerEnd + 4 + length).toString('utf8')
      this.decoderBuffer = this.decoderBuffer.slice(headerEnd + 4 + length)
      let message
      try {
        message = JSON.parse(body)
      } catch (_error) {
        continue
      }
      this.dispatch(message)
    }
  }

  /**
   * Resolve one pending request or ignore an unrelated notification.
   * @param message - decoded JSON-RPC message.
   */
  dispatch(message) {
    if (message.method === '$/progress' && message.id === undefined) {
      this.handleProgress(message.params)
      return
    }
    if (message.id !== undefined && this.pending.has(message.id)) {
      const entry = this.pending.get(message.id)
      this.pending.delete(message.id)
      clearTimeout(entry.timer)
      if (message.error !== undefined) {
        entry.reject(new StdioProviderError('LSP_SERVER_ERROR', `${message.error.code}: ${message.error.message}`))
      } else {
        entry.resolve(message.result)
      }
      return
    }
    /* Servers may send requests such as workspace/configuration; answering an
     * empty result keeps strictly-configured servers from stalling. */
    if (message.method !== undefined && message.id !== undefined) {
      this.notify({ jsonrpc: '2.0', id: message.id, result: null })
    }
  }

  /**
   * Send a request and wait for its response.
   * @param message - request payload (id assigned by the caller).
   * @param signal - optional caller cancellation.
   * @param timeout - timeout in milliseconds.
   * @returns the JSON-RPC result.
   */
  request(message, signal, timeout = QUERY_TIMEOUT_MS) {
    return new Promise((resolvePromise, rejectPromise) => {
      if (this.dead) {
        rejectPromise(new StdioProviderError('LSP_SERVER_EXITED', `server unavailable\n${this.stderr.slice(-1500)}`))
        return
      }
      const timer = setTimeout(() => {
        this.pending.delete(message.id)
        this.kill()
        rejectPromise(new StdioProviderError('LSP_SERVER_EXITED', 'language server timed out'))
      }, timeout)
      const onAbort = () => {
        clearTimeout(timer)
        this.pending.delete(message.id)
        rejectPromise(new StdioProviderError('LSP_DISPOSED', 'query cancelled'))
      }
      if (signal !== undefined) {
        if (signal.aborted) {
          onAbort()
          return
        }
        signal.addEventListener('abort', onAbort, { once: true })
      }
      this.pending.set(message.id, {
        resolve: value => {
          signal?.removeEventListener('abort', onAbort)
          resolvePromise(value)
        },
        reject: error => {
          signal?.removeEventListener('abort', onAbort)
          rejectPromise(error)
        },
        timer,
      })
      this.child.stdin.write(encodeMessage(message))
    })
  }

  /**
   * Send one notification.
   * @param message - notification payload.
   */
  notify(message) {
    if (this.dead || this.child === undefined) return
    try {
      this.child.stdin.write(encodeMessage(message))
    } catch (_error) {
      /* write after close: the exit handler reports it on the next query */
    }
  }

  /**
   * Serve one definition query over a transient-open document.
   * @param request - seam request with `filePath`, `position`, `languageId`.
   * @param source - file text.
   * @returns the normalized `locations` variant.
   */
  /**
   * Track one `$/progress` notification.
   * @param params - `{ token, value: { kind, title } }`.
   */
  handleProgress(params) {
    const token = params === undefined || params === null ? undefined : params.token
    const value = params === undefined || params === null ? undefined : params.value
    if (token === undefined || value === undefined || value === null) return
    const key = typeof token === 'string' ? token : JSON.stringify(token)
    if (value.kind === 'end') this.activeProgress.delete(key)
    else this.activeProgress.set(key, typeof value.title === 'string' ? value.title : '')
    this.sawProgress = true
    this.progressChangedAt = Date.now()
  }

  /**
   * Wait until the server's initialization progress settles before asking a
   * semantic question; a server that sends no progress is given a short grace
   * window instead, so servers without progress support are not delayed much.
   * @param signal - cancellation signal.
   */
  async waitProjectReady(signal) {
    if (this.projectReady === true) return
    const start = Date.now()
    for (;;) {
      if (signal !== undefined && signal.aborted === true) {
        throw new StdioProviderError('LSP_DISPOSED', 'query cancelled')
      }
      const now = Date.now()
      const elapsed = now - start
      if (this.sawProgress === true
        && this.activeProgress.size === 0
        && now - this.progressChangedAt >= 40) {
        this.projectReady = true
        return
      }
      if (this.sawProgress !== true && elapsed >= 500) {
        this.projectReady = true
        return
      }
      if (elapsed >= 3000) {
        this.projectReady = true
        return
      }
      await new Promise(resolveWait => setTimeout(resolveWait, 20))
    }
  }

  definition(request, source, signal) {
    const run = async () => {
      await this.start()
      const uri = pathToFileURL(request.filePath).href
      this.notify({
        jsonrpc: '2.0',
        method: 'textDocument/didOpen',
        params: { textDocument: { uri, languageId: request.languageId, version: 1, text: source } },
      })
      try {
        await this.waitProjectReady(signal)
        for (let attempt = 1; ; attempt += 1) {
          try {
            const result = await this.request({
              jsonrpc: '2.0',
              id: ++this.nextId,
              method: 'textDocument/definition',
              params: { textDocument: { uri }, position: request.position },
            }, signal)
            const normalized = normalizeDefinition(result, this.spec.cwd)
            if (normalized.locations.length > 0) {
              this.answeredDefinition = true
              return normalized
            }
            if (this.answeredDefinition === true || attempt >= DEFINITION_WARMUP_ATTEMPTS) return normalized
          } catch (error) {
            /* A server that is still loading answers with "content modified"
             * instead of a result (rust-analyzer does this); retry it, but keep
             * genuine protocol failures and post-warm-up errors fatal. */
            if (isWarmupError(error) !== true
              || this.answeredDefinition === true
              || attempt >= DEFINITION_WARMUP_ATTEMPTS) {
              throw error
            }
          }
          if (signal !== undefined && signal.aborted === true) {
            throw new StdioProviderError('LSP_DISPOSED', 'query cancelled')
          }
          await new Promise(resolveWait => setTimeout(resolveWait, DEFINITION_WARMUP_DELAY_MS * attempt))
        }
      } finally {
        this.notify({ jsonrpc: '2.0', method: 'textDocument/didClose', params: { textDocument: { uri } } })
      }
    }
    const next = this.queue.then(run, run)
    this.queue = next.catch(() => {})
    return next
  }

  /** Terminate the process and reject every pending request. */
  kill() {
    if (this.dead) return
    this.dead = true
    for (const entry of this.pending.values()) {
      clearTimeout(entry.timer)
      entry.reject(new StdioProviderError('LSP_DISPOSED', 'language server stopped'))
    }
    this.pending.clear()
    try {
      this.child?.kill('SIGTERM')
      setTimeout(() => { try { this.child?.kill('SIGKILL') } catch (_error) { /* gone */ } }, 1500).unref?.()
    } catch (_error) {
      /* already closed */
    }
  }
}

/**
 * Create one provider object the `ctx.lsp` seam can register.
 * @param spec - `{ id, extensionToLanguage, command, args, cwd?, initializationOptions? }`.
 * @param options - `{ spawn }` for tests.
 * @returns a provider with `{ id, extensionToLanguage, query, dispose }`.
 */
export function createStdioProvider(spec, options = {}) {
  const spawnProcess = options.spawn ?? spawn
  const instances = new Map()
  let disposed = false

  /**
   * One instance per workspace root; a dead instance is replaced on demand.
   * @param workspaceRoot - absolute workspace directory.
   * @returns the instance.
   */
  function instanceFor(workspaceRoot) {
    const key = resolve(workspaceRoot)
    let instance = instances.get(key)
    if (instance === undefined || instance.dead === true) {
      instance = new ServerInstance({ ...spec, cwd: key }, spawnProcess)
      instances.set(key, instance)
    }
    return instance
  }

  return {
    id: spec.id,
    extensionToLanguage: { ...spec.extensionToLanguage },
    /**
     * Serve exactly one seam operation.
     * @param request - seam query request.
     * @returns the normalized result.
     */
    async query(request, signal) {
      if (disposed) throw new StdioProviderError('LSP_DISPOSED', 'provider was disposed')
      if (signal !== undefined && signal.aborted === true) throw new StdioProviderError('LSP_DISPOSED', 'query cancelled')
      if (request.operation !== 'goToDefinition') {
        throw new StdioProviderError('LSP_UNSUPPORTED_OPERATION', `unsupported operation: ${request.operation}`)
      }
      let source
      try {
        source = await readFile(request.filePath, 'utf8')
      } catch (error) {
        throw new StdioProviderError('FS_NOT_FOUND', String(error?.message ?? error))
      }
      const languageId = request.languageId ?? languageIdFor(spec.extensionToLanguage, request.filePath)
      return instanceFor(request.workspaceRoot).definition({ ...request, languageId }, source, signal)
    },
    /** Stop every server this provider started. */
    dispose() {
      disposed = true
      for (const instance of instances.values()) instance.kill()
      instances.clear()
    },
  }
}
