/**
 * Read-only path resolution: follow a symlinked source to the real file.
 *
 * The Host's `file` resource refuses a final symbolic link, so a workspace file
 * symlinked to a real target (for example `docker-compose.yml -> .docker/…`)
 * cannot be previewed directly. The preview layer resolves the link first and
 * opens the target path instead — the file's bytes stay the Host's business.
 * Only paths are returned; no content is read.
 */
import { lstat, readlink, realpath, stat } from 'node:fs/promises'
import { dirname, isAbsolute, resolve } from 'node:path'
import { readJsonBody } from './lsp-route.js'

/** Route the preview asks for one path resolution. */
export const ROUTE_RESOLVE = '/files-workbench/resolve'
/** Largest resolution request body. */
const MAX_BODY_BYTES = 4 * 1024
/** Longest path accepted; deeper paths are host filesystem anomalies. */
const MAX_PATH_LENGTH = 4096

/**
 * Answer one request with JSON.
 * @param res - ServerResponse-like target.
 * @param status - HTTP status.
 * @param payload - JSON body.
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
 * Classify a stat result for the browser.
 * @param stats - `fs.Stats`.
 * @returns file | directory | other.
 */
function kindOf(stats) {
  if (stats.isFile()) return 'file'
  if (stats.isDirectory()) return 'directory'
  return 'other'
}

/**
 * Resolve one absolute path.
 *
 * A regular file (or directory) answers `{ ok: true, path, symlink: false }`
 * unchanged. A symlink answers the real target path; a dangling symlink answers
 * `{ ok: false, code: 'broken-symlink', target }` so the preview can explain it
 * instead of showing the Host's generic unreadable-file state.
 * @param rawPath - requested absolute path.
 * @returns the resolution outcome.
 */
export async function resolvePath(rawPath) {
  if (typeof rawPath !== 'string' || rawPath === '' || rawPath.length > MAX_PATH_LENGTH) {
    return { ok: false, code: 'invalid-path' }
  }
  if (!isAbsolute(rawPath) || rawPath.includes('\0')) return { ok: false, code: 'invalid-path' }
  const path = resolve(rawPath)
  let stats
  try {
    stats = await lstat(path)
  } catch (_error) {
    return { ok: false, code: 'not-found' }
  }
  if (stats.isSymbolicLink() !== true) {
    return { ok: true, path, symlink: false, kind: kindOf(stats) }
  }
  let link = ''
  try {
    link = await readlink(path)
  } catch (_error) {
    return { ok: false, code: 'not-found' }
  }
  const target = isAbsolute(link) ? link : resolve(dirname(path), link)
  try {
    const real = await realpath(path)
    const realStats = await stat(path)
    return { ok: true, path: real, symlink: true, kind: kindOf(realStats), target }
  } catch (_error) {
    return { ok: false, code: 'broken-symlink', target, link: path }
  }
}

/**
 * Build the resolution route handler.
 * @returns one HTTP handler.
 */
export function createResolveRoute() {
  return async function handle(req, res) {
    if (req.method !== 'POST') {
      reply(res, 405, { ok: false, code: 'method-not-allowed' })
      return
    }
    const body = await readJsonBody(req, MAX_BODY_BYTES)
    if (body.tooLarge === true) return reply(res, 413, { ok: false, code: 'body-too-large' })
    if (body.invalid === true) return reply(res, 400, { ok: false, code: 'invalid-json' })
    const payload = body.value !== null && typeof body.value === 'object' ? body.value : {}
    const outcome = await resolvePath(payload.path)
    reply(res, outcome.ok === true ? 200 : 200, outcome)
  }
}
