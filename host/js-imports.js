/**
 * Relative-import fallback for TypeScript-family files.
 *
 * The profile's TypeScript server answers the first query of a fresh workspace
 * before its project has loaded, and for plain JavaScript files outside any
 * tsconfig/jsconfig it can keep answering with the importing file's own binding.
 * When that happens the route asks this resolver for the relative module the
 * clicked identifier is imported from and returns that file; aliases are left to
 * the language server (no guessing).
 */
import { readFileSync, statSync } from 'node:fs'
import { dirname, isAbsolute, join, resolve } from 'node:path'

/** Extensions tried when a relative import omits one. */
const CANDIDATE_EXTENSIONS = ['.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.mts', '.cts', '.vue']

/**
 * The identifier characters around one offset.
 * @param source - file text.
 * @param offset - absolute UTF-16 offset.
 * @returns the identifier, or undefined when the offset is not on one.
 */
export function wordAtOffset(source, offset) {
  if (typeof source !== 'string' || offset < 0 || offset >= source.length) return undefined
  const isWord = code => (code >= 48 && code <= 57)
    || (code >= 65 && code <= 90)
    || (code >= 97 && code <= 122)
    || code === 36 || code === 95
  if (!isWord(source.charCodeAt(offset))) return undefined
  let start = offset
  while (start > 0 && isWord(source.charCodeAt(start - 1))) start -= 1
  let end = offset
  while (end + 1 < source.length && isWord(source.charCodeAt(end + 1))) end += 1
  return source.slice(start, end + 1)
}

/**
 * Offset of one zero-based position in a text.
 * @param source - file text.
 * @param position - `{ line, character }`.
 * @returns absolute offset, or -1.
 */
export function offsetAtPosition(source, position) {
  if (position === null || typeof position !== 'object') return -1
  let offset = 0
  for (let line = 0; line < position.line; line += 1) {
    const next = source.indexOf('\n', offset)
    if (next < 0) return -1
    offset = next + 1
  }
  const target = offset + position.character
  return target <= source.length ? target : -1
}

/**
 * Whether one path is a regular file.
 * @param path - absolute path.
 * @returns true for regular files.
 */
function isFile(path) {
  try {
    return statSync(path).isFile()
  } catch (_error) {
    return false
  }
}

/**
 * Resolve a relative module specifier to an existing file.
 * @param specifier - import source (must start with `./` or `../`).
 * @param fromDir - directory of the importing file.
 * @returns absolute file path, or undefined.
 */
export function resolveRelativeModule(specifier, fromDir) {
  if (typeof specifier !== 'string') return undefined
  if (!specifier.startsWith('./') && !specifier.startsWith('../')) return undefined
  const base = resolve(fromDir, specifier)
  const candidates = [base,
    ...CANDIDATE_EXTENSIONS.map(extension => base + extension),
    ...CANDIDATE_EXTENSIONS.map(extension => join(base, 'index' + extension))]
  for (const candidate of candidates) {
    try {
      if (isFile(candidate)) return candidate
    } catch (_error) {
      /* ignore unreadable candidates */
    }
  }
  return undefined
}

/**
 * The import source that binds one identifier, if the file imports it.
 * @param source - file text.
 * @param identifier - clicked word.
 * @returns the module specifier, or undefined.
 */
export function importSpecifierFor(source, identifier) {
  if (typeof source !== 'string' || typeof identifier !== 'string' || identifier === '') return undefined
  const escaped = identifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const patterns = [
    new RegExp(`import\\s+${escaped}\\s+from\\s+['"]([^'"]+)['"]`),
    new RegExp(`import\\s+\\{[^}]*\\b${escaped}\\b[^}]*\\}\\s*from\\s+['"]([^'"]+)['"]`),
    new RegExp(`import\\s+\\*\\s+as\\s+${escaped}\\s+from\\s+['"]([^'"]+)['"]`),
    new RegExp(`(?:const|let|var)\\s+${escaped}\\s*=\\s*require\\(\\s*['"]([^'"]+)['"]`),
  ]
  for (const pattern of patterns) {
    const match = pattern.exec(source)
    if (match !== null) return match[1]
  }
  return undefined
}

/**
 * Resolve the file an identifier is imported from, relative to the opened file.
 * @param filePath - absolute importing file.
 * @param position - zero-based click position.
 * @returns `{ path, identifier, specifier }`, or undefined.
 */
export function findRelativeImportTarget(filePath, position) {
  let source
  try {
    source = readFileSync(filePath, 'utf8')
  } catch (_error) {
    return undefined
  }
  const offset = offsetAtPosition(source, position)
  if (offset < 0) return undefined
  const identifier = wordAtOffset(source, offset)
  if (identifier === undefined) return undefined
  const specifier = importSpecifierFor(source, identifier)
  if (specifier === undefined) return undefined
  const target = resolveRelativeModule(specifier, dirname(filePath))
  if (target === undefined) return undefined
  if (resolve(target) === resolve(filePath)) return undefined
  return { path: target, identifier, specifier }
}
