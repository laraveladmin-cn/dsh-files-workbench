/**
 * Controlled copy/move transfers for DOC-26.
 *
 * The browser never writes through a path it has not shown to the user: every
 * destination is canonicalized inside the Session's workspace root and every
 * internal source is resolved under the same fence. External sources are
 * accepted for COPY only (the renderer obtains their paths from the Desktop's
 * drag bridge); moving an external source would delete data outside the
 * workspace and is refused. Copies use exclusive creation, directories are
 * walked without following symlinks, and every item has its own outcome so a
 * batch reports exactly what succeeded and what did not.
 */
import {
  constants as fsConstants, copyFile, lstat, mkdir, readdir, readlink, realpath,
  rename, rm, symlink,
} from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, resolve } from 'node:path'
import { insideRoot } from './lsp-route.js'

/** Largest number of sources accepted by one transfer request. */
export const MAX_TRANSFER_SOURCES = 100
/** Largest number of copied entries (files, links and directories) per request. */
export const MAX_TRANSFER_ENTRIES = 20000
/** Deepest copied directory nesting accepted. */
export const MAX_TRANSFER_DEPTH = 64
/** Longest path accepted by a transfer. */
export const MAX_TRANSFER_PATH_LENGTH = 4096

/** Map one filesystem error to the stable code the browser localizes. */
function transferErrorCode(error) {
  const code = error !== null && typeof error === 'object' && typeof error.code === 'string' ? error.code : ''
  if (code === 'ENOENT' || code === 'ENOTDIR') return 'not-found'
  if (code === 'EACCES' || code === 'EPERM') return 'permission'
  if (code === 'EEXIST' || code === 'ENOTEMPTY') return 'exists'
  if (code === 'EXDEV') return 'cross-device'
  if (code === 'EINVAL' || code === 'ENAMETOOLONG') return 'invalid-name'
  if (code === 'EROFS') return 'read-only'
  if (code === 'EISDIR') return 'not-directory'
  return 'io'
}

function coded(code) {
  return Object.assign(new Error(code), { code })
}

const TRANSFER_ERROR_CODES = new Set([
  'not-found', 'permission', 'exists', 'cross-device', 'invalid-name', 'invalid-path',
  'read-only', 'not-directory', 'too-many', 'too-deep', 'unsupported-type', 'io',
])

/** Preserve an already stable code; map a raw errno otherwise. */
function transferError(error) {
  if (error !== null && typeof error === 'object' && TRANSFER_ERROR_CODES.has(error.code)) return error.code
  return transferErrorCode(error)
}

/** Validate one source basename using the same platform rules as create/rename. */
function validateTransferName(name, platform = process.platform) {
  if (typeof name !== 'string') return { ok: false, code: 'invalid-name' }
  if (name.trim() === '') return { ok: false, code: 'empty' }
  if (name === '.' || name === '..') return { ok: false, code: 'invalid-name' }
  if (name.includes('/') || name.includes('\\') || name.includes('\0')) return { ok: false, code: 'invalid-name' }
  if (/[\u0000-\u001f\u007f]/.test(name)) return { ok: false, code: 'invalid-name' }
  if (Buffer.byteLength(name, 'utf8') > 255) return { ok: false, code: 'invalid-name' }
  if (platform === 'win32') {
    if (/[<>:"|?*]/.test(name)) return { ok: false, code: 'invalid-name' }
    if (/[ .]$/.test(name)) return { ok: false, code: 'trailing' }
    const stem = name.split('.')[0].toUpperCase()
    if (/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/.test(stem)) return { ok: false, code: 'reserved' }
  }
  return { ok: true }
}

function pathArgument(value) {
  return typeof value === 'string' && value !== '' && value.length <= MAX_TRANSFER_PATH_LENGTH
    && isAbsolute(value) && !value.includes('\0')
}

/** Split a basename for the Finder-like "stem 2.ext" conflict fallback. */
function numberedName(name, number) {
  const dot = name.lastIndexOf('.')
  const hasExtension = dot > 0 && dot < name.length - 1
  const stem = hasExtension ? name.slice(0, dot) : name
  const extension = hasExtension ? name.slice(dot) : ''
  return `${stem} ${number}${extension}`
}

function sameEntryPath(left, right) {
  return left === right || (process.platform === 'win32' && left.toLowerCase() === right.toLowerCase())
}

async function existsNoFollow(path) {
  try {
    await lstat(path)
    return true
  } catch (error) {
    if (transferErrorCode(error) === 'not-found') return false
    throw error
  }
}

/**
 * Resolve the destination directory under the workspace fence. The directory
 * itself may be the root; every symlinked ancestor is canonicalized first.
 * @returns `{ ok: true, ... }` or a stable failure.
 */
async function resolveTransferTarget(root, rawTarget) {
  if (!pathArgument(rawTarget)) return { ok: false, code: 'invalid-path' }
  const rootResolved = resolve(root)
  let rootReal
  try {
    rootReal = await realpath(rootResolved)
  } catch (_error) {
    rootReal = rootResolved
  }
  const displayDir = resolve(rawTarget)
  let targetReal
  try {
    targetReal = await realpath(displayDir)
  } catch (error) {
    return { ok: false, code: transferErrorCode(error) }
  }
  if (!insideRoot(rootReal, targetReal)) return { ok: false, code: 'outside' }
  let info
  try {
    info = await lstat(targetReal)
  } catch (error) {
    return { ok: false, code: transferErrorCode(error) }
  }
  if (info.isSymbolicLink() || !info.isDirectory()) return { ok: false, code: 'not-directory' }
  return { ok: true, rootReal, rootResolved, displayDir, targetReal }
}

/**
 * Inspect one source. A final symlink is never followed; its parent is
 * canonicalized so an escaping source symlink cannot smuggle a rename outside
 * the workspace. A path inside the workspace but equal to the root is not an
 * allowed source. An external source is accepted only for copy.
 */
async function inspectTransferSource(rootReal, rawSource, mode, platform) {
  if (!pathArgument(rawSource)) return { ok: false, code: 'invalid-path' }
  const displaySource = resolve(rawSource)
  const name = basename(displaySource)
  let parentReal
  try {
    parentReal = await realpath(dirname(displaySource))
  } catch (error) {
    return { ok: false, code: transferErrorCode(error) }
  }
  const canonical = join(parentReal, name)
  const checked = validateTransferName(name, platform)
  if (checked.ok !== true) return checked
  let info
  try {
    info = await lstat(canonical)
  } catch (error) {
    return { ok: false, code: transferErrorCode(error) }
  }
  const kind = info.isSymbolicLink() ? 'symlink' : info.isDirectory() ? 'directory' : info.isFile() ? 'file' : 'other'
  if (kind === 'other') return { ok: false, code: 'unsupported-type' }
  const inside = insideRoot(rootReal, canonical)
  const isRoot = inside && insideRoot(canonical, rootReal)
  if (isRoot) return { ok: false, code: 'root' }
  if (!inside && mode === 'move') return { ok: false, code: 'source-outside' }
  return {
    ok: true, rawSource, displaySource, canonical, name, kind, info,
    internal: inside,
  }
}

function takeEntry(state) {
  if (state.entries >= state.maxEntries) throw coded('too-many')
  state.entries += 1
}

async function removeCopiedPath(path, kind) {
  try {
    await rm(path, { recursive: kind === 'directory', force: true })
    return true
  } catch (_error) {
    return false
  }
}

/**
 * Copy a directory's children without following symlinks. Existing entries
 * in the freshly reserved destination are impossible; any failure aborts the
 * caller, which removes the incomplete destination.
 */
async function copyChildren(sourceDir, destinationDir, state, depth) {
  if (depth > state.maxDepth) throw coded('too-deep')
  const children = await readdir(sourceDir, { withFileTypes: true })
  for (const child of children) {
    const source = join(sourceDir, child.name)
    const destination = join(destinationDir, child.name)
    let info
    try {
      info = await lstat(source)
    } catch (error) {
      throw coded(transferErrorCode(error))
    }
    if (info.isSymbolicLink()) {
      takeEntry(state)
      const linkTarget = await readlink(source)
      await symlink(linkTarget, destination, process.platform === 'win32' ? 'file' : undefined)
    } else if (info.isDirectory()) {
      if (depth + 1 > state.maxDepth) throw coded('too-deep')
      takeEntry(state)
      await mkdir(destination)
      await copyChildren(source, destination, state, depth + 1)
    } else if (info.isFile()) {
      takeEntry(state)
      await copyFile(source, destination, fsConstants.COPYFILE_EXCL)
    } else {
      throw coded('unsupported-type')
    }
  }
}

/**
 * Create one copied entry with an exclusive operation. On conflict, try the
 * next Finder-like numbered name. Returns a detailed item on success/failure.
 */
async function copyOne(source, target, state) {
  for (let attempt = 0; attempt < 1000; attempt += 1) {
    const candidate = attempt === 0 ? source.name : numberedName(source.name, attempt + 1)
    if (Buffer.byteLength(candidate, 'utf8') > 255) {
      return { ok: false, source: source.displaySource, code: 'invalid-name' }
    }
    const destination = join(target.targetReal, candidate)
    let reserved = false
    const entriesBefore = state.entries
    try {
      if (source.kind === 'file') {
        takeEntry(state)
        await copyFile(source.canonical, destination, fsConstants.COPYFILE_EXCL)
        reserved = true
      } else if (source.kind === 'symlink') {
        takeEntry(state)
        const linkTarget = await readlink(source.canonical)
        await symlink(linkTarget, destination, process.platform === 'win32' ? 'file' : undefined)
        reserved = true
      } else {
        takeEntry(state)
        await mkdir(destination)
        reserved = true
        await copyChildren(source.canonical, destination, state, 1)
      }
    } catch (error) {
      const code = transferError(error)
      if (code === 'exists' && !reserved) {
        state.entries = entriesBefore
        continue
      }
      let cleanupFailed = false
      if (reserved) cleanupFailed = !(await removeCopiedPath(destination, source.kind))
      state.entries = entriesBefore
      return { ok: false, source: source.displaySource, code, ...(cleanupFailed ? { cleanupFailed: true } : {}) }
    }
    return {
      ok: true, action: 'copy', source: source.displaySource,
      path: join(target.displayDir, candidate), name: candidate, kind: source.kind,
      renamed: attempt > 0,
    }
  }
  return { ok: false, source: source.displaySource, code: 'exists' }
}

/**
 * Move one internal entry with rename. The target name is chosen only when no
 * entry exists; Node lacks a portable atomic no-replace rename, so the tiny
 * check-then-rename race is recorded in V-112. Cross-device moves fail
 * without deleting the source.
 */
async function moveOne(source, target) {
  for (let attempt = 0; attempt < 1000; attempt += 1) {
    const candidate = attempt === 0 ? source.name : numberedName(source.name, attempt + 1)
    if (Buffer.byteLength(candidate, 'utf8') > 255) {
      return { ok: false, source: source.displaySource, code: 'invalid-name' }
    }
    const destination = join(target.targetReal, candidate)
    let taken
    try {
      taken = await existsNoFollow(destination)
    } catch (error) {
      return { ok: false, source: source.displaySource, code: transferErrorCode(error) }
    }
    if (taken) continue
    try {
      await rename(source.canonical, destination)
    } catch (error) {
      const code = transferErrorCode(error)
      if (code === 'exists' && attempt < 999) continue
      return { ok: false, source: source.displaySource, code }
    }
    return {
      ok: true, action: 'move', source: source.displaySource,
      path: join(target.displayDir, candidate), name: candidate, kind: source.kind,
      renamed: attempt > 0,
    }
  }
  return { ok: false, source: source.displaySource, code: 'exists' }
}

/**
 * Copy or move a batch of files/directories into one workspace directory.
 *
 * @param root - Session workspace root.
 * @param rawTarget - absolute destination directory (inside root).
 * @param sources - absolute source paths; external sources are copy-only.
 * @param options - `{ mode, readOnly, platform, maxEntries, maxDepth }` (bounds override tests).
 * @returns `{ ok, operation:'transfer', mode, targetPath, items, completed, failed, skipped }`
 *   or `{ ok:false, code }` when the request/target itself is invalid.
 */
export async function transferEntries(root, rawTarget, sources, options = {}) {
  if (options.readOnly === true) return { ok: false, code: 'read-only' }
  const mode = options.mode === 'move' ? 'move' : options.mode === 'copy' ? 'copy' : undefined
  if (mode === undefined) return { ok: false, code: 'invalid-arguments' }
  if (!Array.isArray(sources) || sources.length === 0) {
    return { ok: false, code: 'invalid-arguments' }
  }
  if (sources.length > MAX_TRANSFER_SOURCES) return { ok: false, code: 'too-many' }
  const target = await resolveTransferTarget(root, rawTarget)
  if (target.ok !== true) return target
  const platform = typeof options.platform === 'string' ? options.platform : process.platform
  const state = {
    entries: 0,
    maxEntries: typeof options.maxEntries === 'number' && options.maxEntries > 0
      ? Math.floor(options.maxEntries) : MAX_TRANSFER_ENTRIES,
    maxDepth: typeof options.maxDepth === 'number' && options.maxDepth > 0
      ? Math.floor(options.maxDepth) : MAX_TRANSFER_DEPTH,
  }
  const items = []
  const seen = new Set()
  let completed = 0
  let failed = 0
  let skipped = 0
  const fail = (source, code) => {
    failed += 1
    items.push({ ok: false, source: typeof source === 'string' ? source : '', code })
  }
  for (const raw of sources) {
    const inspected = await inspectTransferSource(target.rootReal, raw, mode, platform)
    if (inspected.ok !== true) {
      fail(raw, inspected.code)
      continue
    }
    if (seen.has(inspected.canonical)) {
      skipped += 1
      items.push({
        ok: true, action: 'skip', code: 'duplicate', source: inspected.displaySource,
        path: inspected.displaySource, kind: inspected.kind,
      })
      continue
    }
    seen.add(inspected.canonical)
    const source = inspected
    if (source.kind === 'directory' && insideRoot(source.canonical, target.targetReal)) {
      fail(source.displaySource, 'into-self')
      continue
    }
    if (mode === 'move' && sameEntryPath(dirname(source.canonical), target.targetReal)) {
      skipped += 1
      items.push({
        ok: true, action: 'skip', code: 'same-directory', source: source.displaySource,
        path: source.displaySource, kind: source.kind,
      })
      continue
    }
    const outcome = mode === 'copy'
      ? await copyOne(source, target, state)
      : await moveOne(source, target)
    items.push(outcome)
    if (outcome.ok === true) completed += 1
    else failed += 1
  }
  return {
    ok: failed === 0,
    operation: 'transfer',
    mode,
    targetPath: target.displayDir,
    items,
    completed,
    failed,
    skipped,
  }
}
