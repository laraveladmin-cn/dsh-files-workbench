/**
 * Controlled file-management route (DOC-19): rename, delete (system trash by
 * default, explicit permanent deletion) and guarded full-file writes for
 * replace-in-files.
 *
 * DSH 0.3.0-rc.2's `ctx.fs` exposes `writeText`/`editText`/`deleteFile`/
 * `moveFile`, but `deleteFile` only removes regular files after following
 * symlinks and `moveFile` rewrites a regular file through a copy/remove
 * sequence — neither can rename directories atomically nor remove a symlink
 * without touching its target, and neither has a system-trash operation. This
 * route owns those two operations directly with Node's filesystem primitives
 * under a strict workspace fence, and sends guarded writes through the public
 * `ctx.fs.writeText` with its version guard and sandbox policy. Every route is
 * wrapped by the same `registerRoute` admission fence as the LSP routes in
 * `index.js`; no shell or child process is ever spawned.
 */
import { lstat, mkdir, readdir, realpath, rename, rmdir, stat, unlink, writeFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join, resolve } from 'node:path'
import { insideRoot, readJsonBody } from './lsp-route.js'
import { transferEntries } from './file-transfer.js'

/** Route the browser uses for file operations. */
export const ROUTE_FILES = '/files-workbench/files'
/** Largest JSON request body accepted; one replace write carries one file text. */
export const MAX_BODY_BYTES = 10 * 1024 * 1024
/** Largest file text one guarded write may send. */
export const MAX_WRITE_BYTES = 4 * 1024 * 1024
/** Longest path accepted; deeper paths are filesystem anomalies. */
export const MAX_PATH_LENGTH = 4096
/** Longest entry name accepted in bytes (common POSIX/NTFS limit). */
export const MAX_NAME_BYTES = 255
/** Never follow symlinks more than this deep during a recursive purge. */
const MAX_PURGE_DEPTH = 64
/** First failures recorded for a partial delete. */
const MAX_FAILURE_ROWS = 100
/** First removed paths reported for tab cleanup. */
const MAX_REMOVED_ROWS = 2000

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
 * Read one Host service without assuming it exists.
 * @param ctx - owning plugin context.
 * @param name - service name.
 * @returns the service, or undefined.
 */
function serviceOf(ctx, name) {
  try {
    if (ctx !== null && ctx !== undefined && typeof ctx.get === 'function') return ctx.get(name)
    return ctx === null || ctx === undefined ? undefined : ctx[name]
  } catch (_error) {
    return undefined
  }
}

/**
 * Map a filesystem error to a stable code the browser localizes.
 * @param error - thrown value.
 * @returns one stable code.
 */
export function errnoCode(error) {
  const code = error !== null && typeof error === 'object' && typeof error.code === 'string' ? error.code : ''
  if (code === 'ENOENT' || code === 'ENOTDIR') return 'not-found'
  if (code === 'EACCES' || code === 'EPERM') return 'permission'
  if (code === 'EEXIST' || code === 'ENOTEMPTY') return 'exists'
  if (code === 'EXDEV') return 'cross-device'
  if (code === 'EINVAL' || code === 'ENAMETOOLONG') return 'invalid-name'
  if (code === 'EROFS') return 'read-only'
  return 'io'
}

/**
 * Resolve the workspace root and resolved policy of one live Session.
 * The sandbox policy root wins when present; the Session header cwd is the
 * fallback, matching the workspace-files service's own scope resolution.
 * @param ctx - owning plugin context.
 * @param sessionId - Session identity from the request.
 * @returns `{ root, policy }` or undefined when the Session/root is unknown.
 */
export function workspaceScopeOf(ctx, sessionId) {
  if (typeof sessionId !== 'string' || sessionId === '') return undefined
  const sessions = serviceOf(ctx, 'sessions')
  if (sessions === undefined || sessions === null || typeof sessions.get !== 'function') return undefined
  let session
  try {
    session = sessions.get(sessionId)
  } catch (_error) {
    return undefined
  }
  if (session === undefined || session === null) return undefined
  const policy = serviceOf(ctx, 'sandboxPolicy')
  let resolved
  if (policy !== undefined && policy !== null && typeof policy.resolve === 'function') {
    try {
      resolved = policy.resolve({ session })
    } catch (_error) {
      resolved = undefined
    }
  }
  if (resolved !== undefined && resolved !== null
    && typeof resolved.workspaceRoot === 'string' && isAbsolute(resolved.workspaceRoot)) {
    return { root: resolved.workspaceRoot, policy: resolved }
  }
  const cwd = session?.header?.cwd
  if (typeof cwd === 'string' && isAbsolute(cwd)) return { root: cwd, policy: resolved }
  return undefined
}

/**
 * Validate one rename target name.
 * All platforms reject empty/whitespace names, path separators, control
 * characters and over-long names; Windows additionally rejects its illegal
 * characters, reserved device names and trailing dots/spaces.
 * @param name - candidate basename.
 * @param platform - `process.platform` value.
 * @returns `{ ok: true }` or `{ ok: false, code }`.
 */
export function validateEntryName(name, platform = process.platform) {
  if (typeof name !== 'string') return { ok: false, code: 'invalid-name' }
  if (name.trim() === '') return { ok: false, code: 'empty' }
  if (name === '.' || name === '..') return { ok: false, code: 'invalid-name' }
  if (name.includes('/') || name.includes('\\') || name.includes('\0')) return { ok: false, code: 'invalid-name' }
  if (/[\u0000-\u001f\u007f]/.test(name)) return { ok: false, code: 'invalid-name' }
  if (Buffer.byteLength(name, 'utf8') > MAX_NAME_BYTES) return { ok: false, code: 'invalid-name' }
  if (platform === 'win32') {
    if (/[<>:"|?*]/.test(name)) return { ok: false, code: 'invalid-name' }
    if (/[ .]$/.test(name)) return { ok: false, code: 'trailing' }
    const stem = name.split('.')[0].toUpperCase()
    if (/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/.test(stem)) return { ok: false, code: 'reserved' }
  }
  return { ok: true }
}

/**
 * Resolve one workspace entry path under the workspace fence.
 *
 * The final component is never followed (`lstat` is the caller's job), while
 * the parent is canonicalized and required to stay inside the canonical
 * workspace root — a symlinked ancestor that escapes the workspace therefore
 * cannot smuggle an operation outside. The workspace root itself is refused.
 * @param root - Session workspace root.
 * @param rawPath - requested absolute path.
 * @returns `{ ok: true, ... }` with canonical parent and display spelling.
 */
export async function resolveEntryTarget(root, rawPath) {
  if (typeof rawPath !== 'string' || rawPath === '' || rawPath.length > MAX_PATH_LENGTH) {
    return { ok: false, code: 'invalid-path' }
  }
  if (!isAbsolute(rawPath) || rawPath.includes('\0')) return { ok: false, code: 'invalid-path' }
  const normalized = resolve(rawPath)
  const rootResolved = resolve(root)
  let rootReal
  try {
    rootReal = await realpath(rootResolved)
  } catch (_error) {
    rootReal = rootResolved
  }
  if (normalized === rootResolved || normalized === rootReal) return { ok: false, code: 'root' }
  const parent = dirname(normalized)
  const name = basename(normalized)
  if (name === '' || name === '.' || name === '..') return { ok: false, code: 'invalid-path' }
  let parentReal
  try {
    parentReal = await realpath(parent)
  } catch (error) {
    return { ok: false, code: errnoCode(error) }
  }
  if (!insideRoot(rootReal, parentReal)) return { ok: false, code: 'outside' }
  const sourcePath = join(parentReal, name)
  if (sourcePath === rootReal) return { ok: false, code: 'root' }
  return {
    ok: true,
    rootReal,
    rootResolved,
    parentReal,
    name,
    sourcePath,
    displayPath: join(parent, name),
  }
}

/** A unique destination basename inside one directory (Finder-style counter). */
async function uniqueNameIn(directory, name) {
  const dot = name.lastIndexOf('.')
  const stem = dot > 0 ? name.slice(0, dot) : name
  const extension = dot > 0 ? name.slice(dot) : ''
  for (let index = 1; index <= 1000; index += 1) {
    const candidate = index === 1 ? name : `${stem} ${index}${extension}`
    try {
      await lstat(join(directory, candidate))
    } catch (error) {
      if (errnoCode(error) === 'not-found') return candidate
      throw error
    }
  }
  throw Object.assign(new Error('no free trash name'), { code: 'EEXIST' })
}

/**
 * Move one entry (file, directory or symlink) to the platform's system trash.
 * macOS uses `~/.Trash`; Linux follows the freedesktop trash layout
 * (`$XDG_DATA_HOME/Trash/{files,info}`); Windows has no pure-Node Recycle Bin
 * API, so it reports `trash-unavailable` and the browser asks for an explicit
 * permanent deletion. Cross-device moves are never copied into a trash folder.
 * @param entryPath - canonical absolute path of the entry itself.
 * @param platform - `process.platform` value.
 * @param options - optional home/xdg overrides for tests.
 * @returns `{ ok: true, trashPath }` or `{ ok: false, code, reason }`.
 */
export async function trashEntry(entryPath, platform = process.platform, options = {}) {
  const unavailable = reason => ({ ok: false, code: 'trash-unavailable', reason })
  const home = typeof options.home === 'string' ? options.home : homedir()
  if (platform === 'darwin') {
    const trashDir = join(home, '.Trash')
    try {
      const info = await stat(trashDir)
      if (!info.isDirectory()) return unavailable('unavailable')
    } catch (_error) {
      return unavailable('unavailable')
    }
    let name
    try {
      name = await uniqueNameIn(trashDir, basename(entryPath))
    } catch (_error) {
      return unavailable('unavailable')
    }
    const destination = join(trashDir, name)
    try {
      await rename(entryPath, destination)
    } catch (error) {
      const code = errnoCode(error)
      if (code === 'cross-device') return unavailable('cross-device')
      if (code === 'permission' || code === 'read-only') return unavailable('permission')
      return unavailable('unavailable')
    }
    return { ok: true, trashPath: destination }
  }
  if (platform === 'linux') {
    const xdg = typeof options.xdgDataHome === 'string' ? options.xdgDataHome : process.env.XDG_DATA_HOME
    const dataHome = typeof xdg === 'string' && xdg !== '' && isAbsolute(xdg) ? xdg : join(home, '.local', 'share')
    const trashDir = join(dataHome, 'Trash')
    const filesDir = join(trashDir, 'files')
    const infoDir = join(trashDir, 'info')
    try {
      await mkdir(filesDir, { recursive: true, mode: 0o700 })
      await mkdir(infoDir, { recursive: true, mode: 0o700 })
    } catch (_error) {
      return unavailable('unavailable')
    }
    let name
    try {
      name = await uniqueNameIn(filesDir, basename(entryPath))
    } catch (_error) {
      return unavailable('unavailable')
    }
    const infoPath = join(infoDir, name + '.trashinfo')
    const now = new Date()
    const pad = value => String(value).padStart(2, '0')
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
    const encodedPath = encodeURIComponent(entryPath).replace(/%2F/g, '/')
    const infoText = `[Trash Info]\nPath=${encodedPath}\nDeletionDate=${stamp}\n`
    try {
      await writeFile(infoPath, infoText, { encoding: 'utf8', flag: 'wx', mode: 0o600 })
    } catch (_error) {
      return unavailable('unavailable')
    }
    const destination = join(filesDir, name)
    try {
      await rename(entryPath, destination)
    } catch (error) {
      try { await unlink(infoPath) } catch (_cleanup) { /* best effort */ }
      const code = errnoCode(error)
      if (code === 'cross-device') return unavailable('cross-device')
      if (code === 'permission' || code === 'read-only') return unavailable('permission')
      return unavailable('unavailable')
    }
    return { ok: true, trashPath: destination }
  }
  return unavailable('unsupported-platform')
}

/**
 * Rename one file, directory or symlink inside its current directory.
 * The source entry itself is never followed (a symlink is renamed as a link);
 * the destination must not exist unless it is the same entry under a
 * case-only spelling, which uses a same-directory temporary name so the
 * case-insensitive two-step rename is rolled back if the second step fails.
 * @param root - workspace root.
 * @param rawPath - source path.
 * @param newName - new basename.
 * @param options - platform/readOnly overrides.
 * @returns outcome with `{ ok: true, path, previousPath, ... }` or stable code.
 */
export async function renameEntry(root, rawPath, newName, options = {}) {
  if (options.readOnly === true) return { ok: false, code: 'read-only' }
  const platform = options.platform ?? process.platform
  const checked = validateEntryName(newName, platform)
  if (checked.ok !== true) return checked
  const target = await resolveEntryTarget(root, rawPath)
  if (target.ok !== true) return target
  if (newName === target.name) return { ok: false, code: 'unchanged' }
  let sourceInfo
  try {
    sourceInfo = await lstat(target.sourcePath)
  } catch (error) {
    return { ok: false, code: errnoCode(error) }
  }
  const destination = join(target.parentReal, newName)
  const displayNew = join(dirname(target.displayPath), newName)
  let destinationInfo
  try {
    destinationInfo = await lstat(destination)
  } catch (error) {
    if (errnoCode(error) !== 'not-found') return { ok: false, code: errnoCode(error) }
  }
  const sameNameFold = sourceInfo !== undefined
    && platform !== 'linux'
    && target.name.toLowerCase() === newName.toLowerCase()
  let caseOnly = false
  if (destinationInfo !== undefined) {
    let sameEntry = false
    if (sourceInfo.ino !== undefined && sourceInfo.ino !== 0
      && String(destinationInfo.dev) === String(sourceInfo.dev)
      && String(destinationInfo.ino) === String(sourceInfo.ino)) sameEntry = true
    if (!sameEntry && sameNameFold) sameEntry = true
    if (!sameEntry) return { ok: false, code: 'exists' }
    caseOnly = true
  } else if (sameNameFold) {
    caseOnly = true
  }
  try {
    if (caseOnly) {
      const tempName = `.${target.name}.fw-rename-${randomBytes(6).toString('hex')}`
      const tempPath = join(target.parentReal, tempName)
      await rename(target.sourcePath, tempPath)
      try {
        await rename(tempPath, destination)
      } catch (error) {
        let rollbackFailed = false
        try {
          await rename(tempPath, target.sourcePath)
        } catch (_rollbackError) {
          rollbackFailed = true
        }
        return { ok: false, code: errnoCode(error), ...(rollbackFailed ? { rollbackFailed: true, tempPath: join(dirname(target.displayPath), tempName) } : {}) }
      }
    } else {
      await rename(target.sourcePath, destination)
    }
  } catch (error) {
    return { ok: false, code: errnoCode(error) }
  }
  return {
    ok: true,
    operation: 'rename',
    path: displayNew,
    previousPath: target.displayPath,
    name: newName,
    kind: sourceInfo.isSymbolicLink() ? 'symlink' : sourceInfo.isDirectory() ? 'directory' : 'file',
  }
}

/** Remove one entry without following symlinks, collecting per-item failures. */
async function purgeEntry(entryPath, info, state, depth) {
  const fail = (path, error) => {
    state.failedCount += 1
    if (state.failed.length < MAX_FAILURE_ROWS) state.failed.push({ path, code: errnoCode(error) })
  }
  const record = path => {
    state.removed += 1
    if (state.removedPaths.length < MAX_REMOVED_ROWS) state.removedPaths.push(path)
  }
  if (!info.isDirectory() || info.isSymbolicLink()) {
    try {
      await unlink(entryPath)
      record(entryPath)
    } catch (error) {
      fail(entryPath, error)
    }
    return
  }
  if (depth > MAX_PURGE_DEPTH) {
    fail(entryPath, { code: 'EINVAL' })
    return
  }
  let children
  try {
    children = await readdir(entryPath, { withFileTypes: true })
  } catch (error) {
    fail(entryPath, error)
    return
  }
  for (const child of children) {
    const childPath = join(entryPath, child.name)
    let childInfo
    try {
      childInfo = await lstat(childPath)
    } catch (error) {
      fail(childPath, error)
      continue
    }
    await purgeEntry(childPath, childInfo, state, depth + 1)
  }
  try {
    await rmdir(entryPath)
    record(entryPath)
  } catch (error) {
    fail(entryPath, error)
  }
}

/**
 * Delete one file, directory or symlink. Defaults to the system trash; a user
 * who explicitly chose permanent deletion gets a recursive purge that removes
 * symlinks themselves (never their targets) and reports every failure.
 * @param root - workspace root.
 * @param rawPath - entry path.
 * @param options - permanent/platform/readOnly/home/xdgDataHome overrides.
 * @returns operation outcome.
 */
export async function deleteEntry(root, rawPath, options = {}) {
  if (options.readOnly === true) return { ok: false, code: 'read-only' }
  const target = await resolveEntryTarget(root, rawPath)
  if (target.ok !== true) return target
  let info
  try {
    info = await lstat(target.sourcePath)
  } catch (error) {
    return { ok: false, code: errnoCode(error) }
  }
  const kind = info.isSymbolicLink() ? 'symlink' : info.isDirectory() ? 'directory' : info.isFile() ? 'file' : 'other'
  if (options.permanent !== true) {
    const trashed = await trashEntry(target.sourcePath, options.platform ?? process.platform, options)
    if (trashed.ok !== true) return trashed
    return {
      ok: true,
      method: 'trash',
      path: target.displayPath,
      kind,
      removed: 1,
      removedPaths: [target.displayPath],
    }
  }
  const state = { removed: 0, removedPaths: [], failed: [], failedCount: 0 }
  await purgeEntry(target.sourcePath, info, state, 0)
  const toDisplay = path => target.displayPath + path.slice(target.sourcePath.length)
  const removedPaths = state.removedPaths.map(toDisplay)
  const failed = state.failed.map(row => ({ path: toDisplay(row.path), code: row.code }))
  if (state.failedCount === 0) {
    return {
      ok: true,
      method: 'permanent',
      path: target.displayPath,
      kind,
      removed: state.removed,
      removedPaths,
    }
  }
  return {
    ok: false,
    code: state.removed > 0 ? 'partial-failure' : 'io',
    method: 'permanent',
    path: target.displayPath,
    kind,
    removed: state.removed,
    removedPaths,
    failed,
    failedCount: state.failedCount,
  }
}

/**
 * Create one empty file or one directory inside an existing workspace folder.
 * The parent directory is canonicalized and required to stay inside the
 * workspace root; the new name gets the same platform validation as rename and
 * an existing target is never overwritten. File creation goes through the
 * public `ctx.fs.writeText(..., { kind: 'createIfAbsent' })` guard so a
 * concurrently created file reports `exists`; directory creation uses one
 * `mkdir` under the same fence.
 * @param ctx - owning plugin context.
 * @param root - workspace root.
 * @param rawParentPath - existing parent directory.
 * @param rawName - new basename.
 * @param kind - `'file'` or `'directory'`.
 * @param options - platform/readOnly/policy overrides.
 * @returns create outcome.
 */
export async function createEntry(ctx, root, rawParentPath, rawName, kind, options = {}) {
  if (options.readOnly === true) return { ok: false, code: 'read-only' }
  if (kind !== 'file' && kind !== 'directory') return { ok: false, code: 'invalid-arguments' }
  const platform = options.platform ?? process.platform
  const checked = validateEntryName(rawName, platform)
  if (checked.ok !== true) return checked
  if (typeof rawParentPath !== 'string' || rawParentPath === '' || rawParentPath.length > MAX_PATH_LENGTH
    || !isAbsolute(rawParentPath) || rawParentPath.includes('\0')) {
    return { ok: false, code: 'invalid-path' }
  }
  const normalizedParent = resolve(rawParentPath)
  const rootResolved = resolve(root)
  let rootReal
  try {
    rootReal = await realpath(rootResolved)
  } catch (_error) {
    rootReal = rootResolved
  }
  let parentReal
  try {
    parentReal = await realpath(normalizedParent)
  } catch (error) {
    return { ok: false, code: errnoCode(error) }
  }
  if (!insideRoot(rootReal, parentReal)) return { ok: false, code: 'outside' }
  let parentInfo
  try {
    parentInfo = await lstat(parentReal)
  } catch (error) {
    return { ok: false, code: errnoCode(error) }
  }
  if (parentInfo.isSymbolicLink() || !parentInfo.isDirectory()) return { ok: false, code: 'not-directory' }
  const targetPath = join(parentReal, rawName)
  try {
    await lstat(targetPath)
    return { ok: false, code: 'exists' }
  } catch (error) {
    if (errnoCode(error) !== 'not-found') return { ok: false, code: errnoCode(error) }
  }
  const displayPath = join(normalizedParent, rawName)
  if (kind === 'directory') {
    try {
      await mkdir(targetPath)
    } catch (error) {
      return { ok: false, code: errnoCode(error) }
    }
    return { ok: true, operation: 'create', kind, path: displayPath, name: rawName }
  }
  const fs = serviceOf(ctx, 'fs')
  if (fs === undefined || fs === null || typeof fs.resolve !== 'function' || typeof fs.writeText !== 'function') {
    return { ok: false, code: 'fs-unavailable' }
  }
  try {
    const fsTarget = await fs.resolve(targetPath)
    await fs.writeText(fsTarget, '', { kind: 'createIfAbsent' }, undefined, options.policy)
    return { ok: true, operation: 'create', kind, path: displayPath, name: rawName }
  } catch (error) {
    const code = error !== null && typeof error === 'object' && typeof error.code === 'string' ? error.code : ''
    const mapped = {
      FS_NOT_OBSERVED: 'exists',
      FS_PERMISSION_DENIED: 'permission',
      FS_SANDBOX_DENIED: 'read-only',
      FS_NOT_FOUND: 'not-found',
      FS_TOO_LARGE: 'too-large',
      FS_ABORTED: 'cancelled',
    }[code] ?? 'io'
    return { ok: false, code: mapped }
  }
}

/**
 * Guarded full-file write used by replace-in-files.
 * The target must be a regular file inside the workspace (never a symlink);
 * the write goes through the public `ctx.fs.writeText` with a
 * `replaceIfVersion` guard and the Session's sandbox policy, so a stale file
 * is reported as `stale` instead of overwritten and a read-only Session is
 * refused.
 * @param ctx - owning plugin context.
 * @param root - workspace root.
 * @param rawPath - file path.
 * @param content - full replacement text (may carry a leading BOM character).
 * @param expectedVersion - version returned by the read the browser previewed.
 * @param options - resolved sandbox policy.
 * @returns write outcome.
 */
export async function writeEntry(ctx, root, rawPath, content, expectedVersion, options = {}) {
  if (typeof content !== 'string') return { ok: false, code: 'invalid-arguments' }
  if (typeof expectedVersion !== 'string' || expectedVersion === '') return { ok: false, code: 'invalid-arguments' }
  if (content.includes('\0')) return { ok: false, code: 'not-text' }
  if (Buffer.byteLength(content, 'utf8') > MAX_WRITE_BYTES) return { ok: false, code: 'too-large' }
  if (options.policy !== undefined && options.policy !== null && options.policy.mode === 'read-only') {
    return { ok: false, code: 'read-only' }
  }
  const target = await resolveEntryTarget(root, rawPath)
  if (target.ok !== true) return target
  let info
  try {
    info = await lstat(target.sourcePath)
  } catch (error) {
    return { ok: false, code: errnoCode(error) }
  }
  if (info.isSymbolicLink() || !info.isFile()) return { ok: false, code: 'not-regular-file' }
  const fs = serviceOf(ctx, 'fs')
  if (fs === undefined || fs === null || typeof fs.resolve !== 'function' || typeof fs.writeText !== 'function') {
    return { ok: false, code: 'fs-unavailable' }
  }
  try {
    const fsTarget = await fs.resolve(target.sourcePath)
    if (typeof fs.stat === 'function') {
      const current = await fs.stat(fsTarget)
      if (current === undefined || current === null) return { ok: false, code: 'not-found' }
      if (String(current.version) !== expectedVersion) return { ok: false, code: 'stale' }
    }
    const outcome = await fs.writeText(
      fsTarget,
      content,
      { kind: 'replaceIfVersion', version: expectedVersion },
      undefined,
      options.policy,
    )
    return {
      ok: true,
      operation: 'write',
      path: target.displayPath,
      version: outcome !== null && outcome !== undefined && outcome.version !== undefined ? String(outcome.version) : undefined,
    }
  } catch (error) {
    const code = error !== null && typeof error === 'object' && typeof error.code === 'string' ? error.code : ''
    const mapped = {
      FS_STALE_VERSION: 'stale',
      FS_PERMISSION_DENIED: 'permission',
      FS_SANDBOX_DENIED: 'read-only',
      FS_NOT_TEXT: 'not-text',
      FS_TOO_LARGE: 'too-large',
      FS_NOT_FOUND: 'not-found',
      FS_NOT_REGULAR_FILE: 'not-regular-file',
      FS_ABORTED: 'cancelled',
    }[code] ?? 'io'
    return { ok: false, code: mapped }
  }
}

/** Log a rejected/failed operation without request content or full paths. */
function logFailure(ctx, action, code) {
  try {
    ctx.logger?.warn?.('[files-workbench] file operation failed', { action, code })
  } catch (_error) {
    /* logging is diagnostic only */
  }
}

/**
 * Build the file-management route handler.
 * @param ctx - owning plugin context.
 * @returns one HTTP handler.
 */
export function createFilesRoute(ctx) {
  return async function handle(req, res) {
    if (req.method !== 'POST') {
      reply(res, 405, { ok: false, code: 'method-not-allowed' })
      return
    }
    const body = await readJsonBody(req, MAX_BODY_BYTES)
    if (body.tooLarge === true) return reply(res, 413, { ok: false, code: 'body-too-large' })
    if (body.invalid === true) return reply(res, 400, { ok: false, code: 'invalid-json' })
    const payload = body.value !== null && typeof body.value === 'object' ? body.value : {}
    const action = typeof payload.action === 'string' ? payload.action : ''
    const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId : ''
    const rawPath = typeof payload.path === 'string' ? payload.path : ''
    if (sessionId === '' || rawPath === '') return reply(res, 400, { ok: false, code: 'invalid-arguments' })
    const scope = workspaceScopeOf(ctx, sessionId)
    if (scope === undefined) return reply(res, 400, { ok: false, code: 'unknown-session' })
    const readOnly = scope.policy !== undefined && scope.policy !== null && scope.policy.mode === 'read-only'
    let outcome
    try {
      if (action === 'rename') {
        outcome = await renameEntry(scope.root, rawPath, payload.name, { platform: process.platform, readOnly })
      } else if (action === 'delete') {
        outcome = await deleteEntry(scope.root, rawPath, {
          permanent: payload.permanent === true,
          platform: process.platform,
          readOnly,
        })
      } else if (action === 'write') {
        outcome = await writeEntry(ctx, scope.root, rawPath, payload.content, payload.expectedVersion, { policy: scope.policy })
      } else if (action === 'create') {
        outcome = await createEntry(ctx, scope.root, rawPath, payload.name, payload.kind, {
          platform: process.platform,
          readOnly,
          policy: scope.policy,
        })
      } else if (action === 'transfer') {
        outcome = await transferEntries(scope.root, rawPath, payload.sources, {
          mode: payload.mode,
          readOnly,
          platform: process.platform,
        })
      } else {
        reply(res, 400, { ok: false, code: 'invalid-action' })
        return
      }
    } catch (error) {
      logFailure(ctx, action, 'internal')
      outcome = { ok: false, code: 'internal' }
    }
    if (outcome.ok !== true) logFailure(ctx, action, outcome.code)
    reply(res, 200, outcome)
  }
}
