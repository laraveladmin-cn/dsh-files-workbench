/**
 * Host half of preview code navigation: two read-only routes over the `ctx.lsp`
 * seam.
 *
 * The browser cannot reach a Host service (Cordis keeps the two halves apart),
 * so this is the one bridge the preview needs: `/files-workbench/lsp/status`
 * answers whether semantic navigation is available, and `/files-workbench/lsp`
 * forwards one `goToDefinition` query after checking that the request names a
 * live Session and a file inside that Session's workspace. The normal path uses
 * the official `ctx.lsp` seam; when a profile upgrade leaves that plugin
 * unmounted, an optional in-process fallback answers from the plugin's own
 * stdio provider. Every expected failure is a stable code the browser can route
 * on instead of parsing a message.
 */
import { fileURLToPath, pathToFileURL } from 'node:url'
import { existsSync, realpathSync } from 'node:fs'
import { dirname, extname, isAbsolute, join, resolve, sep } from 'node:path'
import { findHtmlClassTarget, findHtmlFileReference, findStyleImportTarget, isHtmlFile, isStyleFile } from './html-css.js'
import { findRelativeImportTarget } from './js-imports.js'
import { findVueComponentImport, isVueFile } from './vue-sfc.js'

/** Largest JSON request body accepted; one query is a few hundred bytes. */
export const MAX_BODY_BYTES = 8 * 1024
/** Locations returned to the browser per query; the first is the target. */
export const MAX_LOCATIONS = 10
/** One query may not outlive this; a first index in a large project can take seconds. */
export const QUERY_TIMEOUT_MS = 60000

/** Bumped whenever the Host navigation behavior changes; the client warns when
 * a still-running Host half predates it (the plugin only loads at launch).
 * 5: a missing `sessionId` is accepted (the file's project root answers), and
 * every refusal carries a code + message instead of a bare 400. */
export const HOST_NAV_REVISION = 5

/**
 * TypeScript-family extensions. The profile's stdio provider answers the very
 * first query while tsserver is still initializing, so a cross-file definition
 * can come back as the importing file's own import specifier. One warm-up retry
 * per workspace root (after the server has finished loading) fixes that.
 */
const TS_FAMILY = new Set(['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs'])
/** How long the first query leaves tsserver to settle before the retry. */
export const WARMUP_RETRY_MS = 500

/** The one operation this route serves. */
const OPERATION = 'goToDefinition'

/** Never show a dead local path if a packaging mistake drops the guide. */
export const LANGUAGE_GUIDE_FALLBACK = 'https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/语言服务.md'

/** Local language-service guide shipped inside the plugin; the install dialog quotes it. */
export const LANGUAGE_GUIDE = (() => {
  const local = fileURLToPath(new URL('../docs/语言服务.md', import.meta.url))
  return existsSync(local) ? local : LANGUAGE_GUIDE_FALLBACK
})()

/** Path this plugin owns; both routes live under it. */
export const ROUTE_PREFIX = '/files-workbench/lsp'
export const ROUTE_STATUS = `${ROUTE_PREFIX}/status`

/**
 * Read one Host service without assuming it exists.
 * @param ctx - owning plugin context.
 * @param name - service name.
 * @returns the service, or undefined when the profile has not mounted it.
 */
function service(ctx, name) {
  try {
    return ctx.get(name)
  } catch (_error) {
    return undefined
  }
}

/**
 * Answer one request with a JSON body.
 * @param res - ServerResponse-like target.
 * @param status - HTTP status.
 * @param payload - JSON-serializable body.
 * @returns nothing; the response is closed.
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
 * Read and parse a bounded JSON request body.
 * @param req - IncomingMessage-like source.
 * @param limit - inclusive byte ceiling.
 * @returns `{ value }`, `{ tooLarge: true }`, or `{ invalid: true }`.
 */
export function readJsonBody(req, limit = MAX_BODY_BYTES) {
  return new Promise(resolveBody => {
    const chunks = []
    let size = 0
    let settled = false
    const settle = (result) => {
      if (settled) return
      settled = true
      resolveBody(result)
    }
    req.on('data', chunk => {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))
      size += buffer.length
      if (size > limit) {
        settle({ tooLarge: true, size })
        return
      }
      chunks.push(buffer)
    })
    req.on('end', () => {
      try {
        settle({ value: JSON.parse(Buffer.concat(chunks).toString('utf8')), size })
      } catch (_error) {
        settle({ invalid: true, size })
      }
    })
    req.on('error', () => settle({ invalid: true, size }))
  })
}

/**
 * Normalize a browser position into the seam's zero-based integer coordinate.
 * @param value - candidate position.
 * @returns `{ line, character }`, both finite non-negative integers.
 */
export function clampPosition(value) {
  const position = value !== null && typeof value === 'object' ? value : {}
  const line = Number(position.line)
  const character = Number(position.character)
  return {
    line: Number.isFinite(line) && line >= 0 ? Math.floor(line) : 0,
    character: Number.isFinite(character) && character >= 0 ? Math.floor(character) : 0,
  }
}

/**
 * Whether a path stays inside a root.
 * @param root - absolute workspace root.
 * @param filePath - absolute path to check.
 * @returns true for the root itself and everything under it.
 */
export function insideRoot(root, filePath) {
  if (typeof root !== 'string' || typeof filePath !== 'string') return false
  if (!isAbsolute(root) || !isAbsolute(filePath)) return false
  const normalizedRoot = resolve(root)
  const normalizedFile = resolve(filePath)
  if (normalizedRoot === normalizedFile) return true
  const prefix = normalizedRoot.endsWith(sep) ? normalizedRoot : normalizedRoot + sep
  /* Windows and macOS file systems are commonly case-insensitive; a query for
   * a differently-cased path is still inside the workspace. */
  const fold = (value) => (process.platform === 'win32' || process.platform === 'darwin' ? value.toLowerCase() : value)
  return fold(normalizedFile).startsWith(fold(prefix))
}

/** Files that mark the root of a project a source file belongs to. */
export const PROJECT_MARKERS = [
  'composer.json', 'package.json', 'tsconfig.json', 'jsconfig.json',
  'go.mod', 'Cargo.toml', 'pom.xml', 'build.gradle', 'build.gradle.kts',
  'pyproject.toml', 'setup.py', 'Gemfile', '.git', '.hg',
]

/**
 * The project root a source file belongs to, independent of any Session.
 *
 * A preview can show a file from outside the Session workspace (the Host's file
 * reader allows it), so navigation cannot use the Session cwd as the language
 * server root there. Walk up to the nearest project marker instead; when no
 * marker exists use the file's own directory.
 * @param filePath - absolute source path.
 * @returns an absolute directory, or undefined for a non-absolute path.
 */
export function detectProjectRoot(filePath) {
  if (typeof filePath !== 'string' || !isAbsolute(filePath)) return undefined
  let dir = dirname(resolve(filePath))
  for (let depth = 0; depth < 12; depth += 1) {
    for (const marker of PROJECT_MARKERS) {
      if (existsSync(join(dir, marker))) return dir
    }
    const parent = dirname(dir)
    if (parent === dir) break
    dir = parent
  }
  return dirname(resolve(filePath))
}

/**
 * The workspace root to run one query against.
 *
 * Prefer the Session cwd when the file lives inside it (a monorepo's nested
 * project still resolves through its own markers only when outside); otherwise
 * fall back to the file's detected project root.
 * @param ctx - owning plugin context.
 * @param sessionId - Session named by the request.
 * @param filePath - absolute source path.
 * @returns an absolute root.
 */
export function resolveWorkspaceRoot(ctx, sessionId, filePath) {
  const sessionRoot = sessionWorkspaceRoot(ctx, sessionId)
  const detected = detectProjectRoot(filePath)
  if (detected === undefined) return sessionRoot
  if (sessionRoot === undefined) return detected
  if (insideRoot(sessionRoot, filePath)) {
    /* A marker inside the Session workspace is a nested project (monorepo,
     * e.g. `hyperf-admin/server`): its own root indexes far fewer files than
     * the repository root, which keeps the first query fast. Otherwise keep
     * the Session root. */
    if (detected !== sessionRoot && insideRoot(sessionRoot, detected)) return detected
    return sessionRoot
  }
  return detected
}

/**
 * The workspace root a live Session was created in.
 * @param ctx - owning plugin context.
 * @param sessionId - Session named by the request.
 * @returns the absolute cwd, or undefined when the Session is gone or has none.
 */
export function sessionWorkspaceRoot(ctx, sessionId) {
  if (typeof sessionId !== 'string' || sessionId === '') return undefined
  const sessions = service(ctx, 'sessions')
  if (sessions === undefined || typeof sessions.get !== 'function') return undefined
  let session
  try {
    session = sessions.get(sessionId)
  } catch (_error) {
    return undefined
  }
  const cwd = session?.header?.cwd
  return typeof cwd === 'string' && isAbsolute(cwd) ? cwd : undefined
}

/**
 * Convert one seam result into browser rows: absolute path, 1-based line.
 * @param result - normalized `LspQueryResult` from the seam.
 * @returns at most {@link MAX_LOCATIONS} rows; non-`file:` URIs are dropped.
 */
export function toLocationRows(result) {
  if (result === null || typeof result !== 'object' || result.kind !== 'locations') return []
  const rows = []
  for (const location of Array.isArray(result.locations) ? result.locations : []) {
    const uri = location?.uri
    if (typeof uri !== 'string' || uri.startsWith('file:') !== true) continue
    let path
    try {
      path = fileURLToPath(uri)
    } catch (_error) {
      continue
    }
    const line = Number(location?.range?.start?.line)
    const character = Number(location?.range?.start?.character)
    if (!Number.isFinite(line) || !Number.isFinite(character)) continue
    rows.push({ path, line: Math.floor(line) + 1, character: Math.max(0, Math.floor(character)) })
    if (rows.length >= MAX_LOCATIONS) break
  }
  return rows
}

/**
 * Build the status route handler: answers whether semantic navigation is
 * possible in this profile without touching the seam or spawning a server.
 * A local fallback is available when the official seam is absent.
 * @param ctx - owning plugin context.
 * @param {object} [options] - route collaborators.
 * @param {object} [options.fallback] - local LSP fallback service.
 * @returns one HTTP handler.
 */
export function createLspStatusRoute(ctx, options = {}) {
  return (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      reply(res, 405, { ok: false, code: 'method-not-allowed' })
      return
    }
    const seam = service(ctx, 'lsp') !== undefined
    const fallback = !seam && options.fallback !== undefined && options.fallback !== null
    reply(res, 200, {
      ok: true,
      available: seam || fallback,
      ...(fallback ? { fallback: true } : {}),
      guide: LANGUAGE_GUIDE,
      hostRevision: HOST_NAV_REVISION,
    })
  }
}

/**
 * Whether a first Query answer looks like the pre-initialization answer from a
 * TypeScript server: the only location is the importing file itself, on a line
 * before the clicked symbol (typically an import specifier).
 * @param result - seam result.
 * @param filePath - requested absolute file path.
 * @param position - zero-based requested position.
 * @returns true when a warm-up retry is likely to improve the answer.
 */
export function looksLikeColdAnswer(result, filePath, position) {
  if (result === null || typeof result !== 'object' || !Array.isArray(result.locations)) return false
  if (result.locations.length !== 1) return false
  const [location] = result.locations
  if (location === null || typeof location !== 'object') return false
  if (!sameFileAs(location.uri, filePath)) return false
  const start = location.range?.start
  if (start === null || start === undefined) return false
  return typeof start.line === 'number' && start.line < position.line
}

/**
 * Whether one file URI names the same on-disk file (realpath, so `/tmp` and
 * `/private/tmp` compare equal on macOS).
 * @param uri - `file:` URI from the language server.
 * @param filePath - absolute path from the request.
 * @returns true when both point at the same file.
 */
export function sameFileAs(uri, filePath) {
  if (typeof uri !== 'string' || typeof filePath !== 'string') return false
  let uriPath
  try {
    uriPath = fileURLToPath(uri)
  } catch (_error) {
    return false
  }
  const canonical = path => {
    try { return realpathSync(path) } catch (_error) { return resolve(path) }
  }
  return canonical(uriPath) === canonical(filePath)
}

/**
 * A seam-shaped answer pointing at the first line of one file.
 * @param targetPath - absolute target path.
 * @param workspaceRoot - workspace root for the resolved URI.
 * @returns one `{ kind: 'locations', locations }` result.
 */
function syntheticLocation(targetPath, workspaceRoot) {
  const uri = pathToFileURL(resolve(targetPath)).href
  return {
    kind: 'locations',
    resolvedWorkspaceUri: pathToFileURL(resolve(workspaceRoot)).href,
    locations: [{ uri, range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } } }],
  }
}

/**
 * Write one refusal to the Host log without ever failing the request because
 * the logger is missing or throws. Request bodies are never logged.
 * @param ctx - owning plugin context.
 * @param code - stable failure code.
 * @param detail - non-sensitive breadcrumb fields (method, size, one path).
 * @returns nothing.
 */
function logRejection(ctx, code, detail) {
  try {
    ctx.logger?.warn?.('[files-workbench] navigation rejected', { code, ...detail })
  } catch (_error) {
    /* logging is diagnostic only; the answer still owns the response */
  }
}

/**
 * Answer one refusal with the stable code the browser routes on, and leave a
 * Host-side breadcrumb naming the reason.
 * @param ctx - owning plugin context.
 * @param res - ServerResponse-like target.
 * @param status - HTTP status.
 * @param code - stable failure code.
 * @param message - human-readable one-liner.
 * @param detail - non-sensitive breadcrumb fields.
 * @returns nothing; the response is closed.
 */
function refuse(ctx, res, status, code, message, detail) {
  logRejection(ctx, code, detail)
  reply(res, status, { ok: false, code, message })
}

/**
 * Convert an unexpected handler rejection into a readable answer. The Host's
 * webserver turns any uncaught route rejection into a bare 400, which the
 * browser cannot diagnose; answering `{ ok:false, code:'internal' }` keeps the
 * failure inspectable. If the response already started, the socket is closed
 * instead of writing a second status line.
 * @param ctx - owning plugin context.
 * @param res - ServerResponse-like target.
 * @param error - the rejection.
 * @returns nothing.
 */
function internalFailure(ctx, res, error) {
  try {
    ctx.logger?.warn?.('[files-workbench] navigation crashed', error)
  } catch (_error) {
    /* logging never masks the answer below */
  }
  try {
    if (res.headersSent !== true) {
      reply(res, 200, { ok: false, code: 'internal', message: 'navigation failed unexpectedly' })
      return
    }
    if (typeof res.destroy === 'function') res.destroy()
  } catch (_error) {
    /* the socket is already gone: nothing left to answer */
  }
}

/**
 * Build the query route handler: validate the scope, run one `goToDefinition`,
 * and answer normalized rows.
 *
 * `sessionId` is optional on purpose. A preview can outlive its Session (a
 * restored layout, a floating pane, a Host restart), and the file path alone
 * is enough to pick a project root; refusing the request would turn a usable
 * query into the bare 400 the browser cannot explain.
 * @param ctx - owning plugin context.
 * @param {object} [options] - route collaborators.
 * @param {object} [options.fallback] - local LSP fallback when `ctx.lsp` is absent.
 * @returns one HTTP handler.
 */
export function createLspQueryRoute(ctx, options = {}) {
  /* One warm-up retry per workspace root per Host process. */
  const warmedRoots = new Set()

  const handle = async (req, res) => {
    if (req.method !== 'POST') {
      refuse(ctx, res, 405, 'method-not-allowed', 'use POST', { method: req.method })
      return
    }
    const body = await readJsonBody(req)
    if (body.tooLarge === true) {
      refuse(ctx, res, 413, 'body-too-large', 'request body exceeds the query limit', { bytes: body.size })
      return
    }
    if (body.invalid === true) {
      refuse(ctx, res, 400, 'invalid-json', 'request body is not valid JSON', { bytes: body.size })
      return
    }
    const payload = body.value !== null && typeof body.value === 'object' ? body.value : {}
    const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId : ''
    const requestedPath = typeof payload.filePath === 'string' ? payload.filePath : ''
    if (requestedPath === '') {
      refuse(ctx, res, 400, 'invalid-arguments', 'filePath is required', { bytes: body.size })
      return
    }
    /* The host's own file tabs can carry workspace-relative addresses (a chat
     * file link, a restored tab). Resolve those against the Session workspace
     * before the absolute-path checks; reject traversal instead of guessing. */
    let filePath = requestedPath
    if (!isAbsolute(filePath)) {
      const sessionRoot = sessionWorkspaceRoot(ctx, sessionId)
      if (sessionRoot === undefined) {
        refuse(ctx, res, 400, 'invalid-arguments', 'filePath must be absolute when no session workspace is known', { bytes: body.size })
        return
      }
      filePath = resolve(sessionRoot, requestedPath)
      if (!insideRoot(sessionRoot, filePath)) {
        refuse(ctx, res, 400, 'invalid-arguments', 'relative filePath escapes the session workspace', { bytes: body.size })
        return
      }
    }
    /* A preview may show a file outside the Session workspace, and the Session
     * itself may be gone: fall back to the file's own project root. */
    const workspaceRoot = resolveWorkspaceRoot(ctx, sessionId, filePath)
    if (workspaceRoot === undefined) {
      refuse(ctx, res, 400, 'invalid-arguments', 'no workspace root contains the file', { bytes: body.size })
      return
    }
    const position = clampPosition(payload.position)
    if (isHtmlFile(filePath)) {
      /* Standalone HTML has no catalogued language server. Two editor moves are
       * covered here: a clicked class/id token resolves against the document's
       * linked stylesheets and inline <style> blocks, and a clicked `href`/`src`
       * file reference opens the file it points at. Anything else stays an empty
       * answer (no install dialog). */
      const htmlPath = resolve(filePath)
      try {
        const target = await findHtmlClassTarget(htmlPath, position)
        if (target !== undefined) {
          reply(res, 200, {
            ok: true,
            locations: [{ path: target.path, line: target.line + 1, character: target.character }],
          })
          return
        }
      } catch (_error) {
        /* unreadable document: fall through to the next resolver */
      }
      try {
        const reference = await findHtmlFileReference(htmlPath, position)
        if (reference !== undefined) {
          reply(res, 200, {
            ok: true,
            locations: [{ path: reference.path, line: reference.line + 1, character: reference.character }],
          })
          return
        }
      } catch (_error) {
        /* unreadable document: fall through to the empty answer */
      }
      reply(res, 200, { ok: true, locations: [] })
      return
    }
    if (isStyleFile(filePath)) {
      /* CSS/SCSS/LESS/Sass/Stylus have no server in the catalog: a click on an
       * `@use`/`@forward`/`@import` specifier opens the imported file. */
      try {
        const imported = await findStyleImportTarget(resolve(filePath), position)
        if (imported !== undefined) {
          reply(res, 200, {
            ok: true,
            locations: [{ path: imported.path, line: imported.line + 1, character: imported.character }],
          })
          return
        }
      } catch (_error) {
        /* unreadable stylesheet: empty answer below */
      }
      reply(res, 200, { ok: true, locations: [] })
      return
    }
    const lsp = service(ctx, 'lsp') ?? options.fallback
    if (lsp === undefined) {
      reply(res, 200, { ok: false, code: 'lsp-unavailable', message: 'the LSP seam is not mounted' })
      return
    }
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), QUERY_TIMEOUT_MS)
    const extension = extname(filePath).toLowerCase()
    const query = () => lsp.query({
      operation: OPERATION,
      filePath: resolve(filePath),
      position,
      workspaceRoot: resolve(workspaceRoot),
    }, controller.signal)
    const tsFamily = TS_FAMILY.has(extension)
    const warmup = tsFamily && warmedRoots.has(workspaceRoot) !== true
    const locationsOf = value => (Array.isArray(value?.locations) ? value.locations : [])
    let result
    try {
      result = await query()
      const cold = () => locationsOf(result).length === 0 || looksLikeColdAnswer(result, filePath, position)
      if (tsFamily && cold()) {
        /* First answers in a fresh workspace can precede the server's project
         * load; ask again with a short backoff until the answer stops looking
         * cold (a few seconds at most). */
        const waits = warmup ? [WARMUP_RETRY_MS, 800, 1600] : [450]
        for (const wait of waits) {
          if (!cold()) break
          await new Promise(resolveWait => setTimeout(resolveWait, wait))
          if (controller.signal.aborted === true) break
          try {
            const next = await query()
            if (next !== undefined && next !== null) result = next
          } catch (_error) {
            /* keep the previous answer */
          }
        }
        if (cold()) {
          /* Plain JS without a tsconfig/jsconfig (or a project that never
           * loads) keeps pointing at the importing binding: resolve the
           * relative module instead, without guessing aliases. */
          try {
            const target = findRelativeImportTarget(resolve(filePath), position)
            if (target !== undefined) result = syntheticLocation(target.path, workspaceRoot)
          } catch (_error) {
            /* best effort */
          }
        }
      }
      if (isVueFile(filePath) && locationsOf(result).length === 0) {
        /* Volar 1.x answers script symbols but not component tags in
         * `<template>`: locate the tag with the project's official Vue parser,
         * then reuse the language server for the import's definition. */
        try {
          const fallback = await findVueComponentImport(resolve(filePath), position)
          if (fallback !== undefined) {
            const second = await lsp.query({
              operation: OPERATION,
              filePath: resolve(filePath),
              position: fallback.position,
              workspaceRoot: resolve(workspaceRoot),
            }, controller.signal)
            if (Array.isArray(second?.locations) && second.locations.length > 0) result = second
          }
        } catch (_error) {
          /* best effort: an unparseable file keeps the empty answer */
        }
      }
      if (warmup) warmedRoots.add(workspaceRoot)
    } catch (error) {
      /* The seam reports stable codes (LSP_UNAVAILABLE, LSP_FILE_OUTSIDE_WORKSPACE,
       * LSP_SERVER_EXITED…); hand them to the browser verbatim, and leave one
       * Host-side line naming the code that produced the failed jump. */
      logRejection(ctx, typeof error?.code === 'string' ? error.code : 'lsp-failed', {
        filePath,
        hasSession: sessionId !== '',
      })
      reply(res, 200, {
        ok: false,
        code: typeof error?.code === 'string' ? error.code : 'lsp-failed',
        message: String(error?.message ?? error),
      })
      return
    } finally {
      clearTimeout(timer)
    }
    reply(res, 200, { ok: true, locations: toLocationRows(result) })
  }

  return (req, res) => handle(req, res).catch(error => internalFailure(ctx, res, error))
}
