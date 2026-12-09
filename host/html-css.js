/**
 * HTML → CSS class/id navigation.
 *
 * Standalone HTML has no language server in the catalog, and the editor-side
 * HTML/CSS servers do not jump from a `class` attribute into a stylesheet. This
 * resolver covers the reader's common case: click a class/id token inside
 * `<div class="...">` (or `<style>`), look it up in the document's linked
 * stylesheets and inline `<style>` blocks, and return the selector location.
 * It is deliberately scoped to stylesheets the document links, not a workspace
 * wide index.
 */
import { readFile, stat } from 'node:fs/promises'
import { dirname, extname, isAbsolute, join, resolve } from 'node:path'
import { offsetAtPosition, wordAtOffset } from './js-imports.js'
import { positionAt } from './vue-sfc.js'

/** Attribute carrying one or more class tokens. */
const CLASS_ATTRIBUTE = /\b(class|id)\s*=\s*("([^"]*)"|'([^']*)')/g
/** Attributes that point at another file (`<link href>`, `<script src>`, `<a href>`). */
const FILE_REFERENCE_ATTRIBUTE = /\b(href|src)\s*=\s*("([^"]*)"|'([^']*)')/g
/** Extensions worth opening from an href/src reference; media/documents stay inert. */
const JUMPABLE_FILE = /\.(?:html?|css|scss|sass|less|styl|stylus|js|mjs|cjs|ts|tsx|jsx|vue|json|md|txt|xml)$/i
/** One `<link>` tag. */
const LINK_TAG = /<link\b[^>]*>/gi
/** One inline `<style>` block. */
const STYLE_BLOCK = /<style\b[^>]*>([\s\S]*?)<\/style>/gi
/** One attribute inside a tag. */
const TAG_ATTRIBUTE = /([\w-]+)\s*=\s*("([^"]*)"|'([^']*)')/g
/** Preprocessor import-like directives (`@use`, `@forward`, `@import`). */
const IMPORT_DIRECTIVE = /@(?:use|forward|import)\s+(?:\([^)]*\)\s*)?['"]([^'"]+)['"]/g
/** File suffixes tried for a preprocessor import. */
const STYLE_EXTENSIONS = ['.scss', '.sass', '.less', '.css', '.styl', '.stylus']
/** How deep imported stylesheets are followed. */
const MAX_IMPORT_DEPTH = 4

/**
 * Whether the clicked word sits inside a `class`/`id` attribute.
 * @param source - HTML text.
 * @param offset - absolute caret offset.
 * @returns `{ token, tokenOffset, attribute }`, or undefined.
 */
function attributeTokenAt(source, offset) {
  CLASS_ATTRIBUTE.lastIndex = 0
  let match
  while ((match = CLASS_ATTRIBUTE.exec(source)) !== null) {
    const value = match[3] !== undefined ? match[3] : match[4]
    if (typeof value !== 'string') continue
    const valueStart = match.index + match[0].length - value.length - 1
    if (offset < valueStart || offset > valueStart + value.length) continue
    const local = offset - valueStart
    /* Class tokens are whitespace-separated and may contain `-`/`:` (BEM,
     * Tailwind variants), so split on whitespace instead of JS identifiers. */
    const parts = []
    const splitter = /\S+/g
    let part
    while ((part = splitter.exec(value)) !== null) {
      parts.push({ text: part[0], start: part.index })
    }
    const containing = parts.find(entry => local >= entry.start && local <= entry.start + entry.text.length)
    if (containing === undefined) continue
    return { token: containing.text, tokenOffset: valueStart + containing.start, attribute: match[1] }
  }
  return undefined
}

/**
 * Resolve one URL-ish href against the HTML file.
 * @param href - raw attribute value.
 * @param htmlDir - directory of the HTML file.
 * @returns absolute path, or undefined for remote/empty links.
 */
function linkedPath(href, htmlDir) {
  if (typeof href !== 'string' || href.trim() === '') return undefined
  const cleaned = href.split('#')[0].split('?')[0]
  if (cleaned === '' || /^(?:[a-z]+:)?\/\//i.test(cleaned) || cleaned.startsWith('data:')) return undefined
  return isAbsolute(cleaned) ? cleaned : resolve(htmlDir, cleaned)
}

/**
 * Resolve one path to an existing regular file.
 * @param path - absolute candidate.
 * @returns the path when it exists, otherwise undefined.
 */
async function existingFile(path) {
  try {
    const info = await stat(path)
    if (info.isFile() !== true) return undefined
  } catch (_error) {
    return undefined
  }
  return path
}

/**
 * Candidate files for one preprocessor import specifier.
 * @param specifier - directive argument.
 * @param fromDir - importing file's directory.
 * @returns absolute candidates.
 */
function importCandidates(specifier, fromDir) {
  const base = resolve(fromDir, specifier)
  const candidates = [base, ...STYLE_EXTENSIONS.map(extension => base + extension)]
  const dir = dirname(base)
  const name = base.slice(base.lastIndexOf('/') + 1)
  for (const extension of STYLE_EXTENSIONS) {
    candidates.push(join(dir, '_' + name + extension))
    candidates.push(join(base, 'index' + extension))
    candidates.push(join(base, '_index' + extension))
  }
  return candidates
}

/**
 * Follow `@use`/`@forward`/`@import` from one stylesheet, appending readable files.
 * @param content - stylesheet text.
 * @param filePath - absolute stylesheet path.
 * @param depth - current recursion depth.
 * @param visited - absolute paths already added.
 * @param sources - output list.
 */
async function appendImports(content, filePath, depth, visited, sources) {
  if (depth >= MAX_IMPORT_DEPTH) return
  IMPORT_DIRECTIVE.lastIndex = 0
  let match
  while ((match = IMPORT_DIRECTIVE.exec(content)) !== null) {
    const specifier = match[1]
    if (specifier === undefined || /^(?:[a-z]+:)?\/\//i.test(specifier)) continue
    for (const candidate of importCandidates(specifier, dirname(filePath))) {
      if (visited.has(candidate)) continue
      let imported
      try {
        imported = await readFile(candidate, 'utf8')
      } catch (_error) {
        continue
      }
      visited.add(candidate)
      sources.push({ path: candidate, content: imported, baseOffset: 0 })
      await appendImports(imported, candidate, depth + 1, visited, sources)
      break
    }
  }
}

/**
 * Collect the stylesheet sources a document references.
 * @param source - HTML text.
 * @param filePath - absolute HTML path.
 * @returns `[{ path, content, baseOffset }]`.
 */
async function styleSources(source, filePath) {
  const htmlDir = dirname(filePath)
  const sources = []
  const visited = new Set([filePath])
  LINK_TAG.lastIndex = 0
  let link
  while ((link = LINK_TAG.exec(source)) !== null) {
    const tag = link[0]
    if (!/rel\s*=\s*("|')?stylesheet/i.test(tag)) continue
    TAG_ATTRIBUTE.lastIndex = 0
    let attr
    while ((attr = TAG_ATTRIBUTE.exec(tag)) !== null) {
      if (attr[1].toLowerCase() !== 'href') continue
      const path = linkedPath(attr[3] ?? attr[4] ?? '', htmlDir)
      if (path === undefined || visited.has(path)) continue
      let content
      try {
        content = await readFile(path, 'utf8')
      } catch (_error) {
        continue
      }
      visited.add(path)
      sources.push({ path, content, baseOffset: 0 })
      /* A linked SCSS/LESS entry often only imports partials. */
      await appendImports(content, path, 0, visited, sources)
    }
  }
  STYLE_BLOCK.lastIndex = 0
  let block
  while ((block = STYLE_BLOCK.exec(source)) !== null) {
    const content = block[1] ?? ''
    const baseOffset = block.index + block[0].indexOf('>') + 1
    sources.push({ path: filePath, content, baseOffset })
    await appendImports(content, filePath, 0, visited, sources)
  }
  return sources
}

/**
 * Find a class/id selector inside one stylesheet, skipping declarations.
 * @param content - stylesheet text.
 * @param token - class/id token.
 * @param kind - `class` or `id`.
 * @returns offset relative to content, or undefined.
 */
function selectorOffset(content, token, kind) {
  const prefix = kind === 'id' ? '#' : '.'
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pattern = new RegExp(prefix + escaped + '(?![\\w-])', 'g')
  const indentedSass = content.includes('{') !== true
  let match
  while ((match = pattern.exec(content)) !== null) {
    /* A selector prelude has no `;`/`}` between its start and the `{`. */
    const after = content.slice(match.index + match[0].length)
    const brace = after.search(/[{};]/)
    if (brace >= 0 && after[brace] === '{') {
      const before = content.slice(0, match.index)
      const lastBoundary = Math.max(before.lastIndexOf('{'), before.lastIndexOf('}'), before.lastIndexOf(';'))
      const prelude = before.slice(lastBoundary + 1)
      if (prelude.includes(';')) continue
      return match.index
    }
    /* Indented Sass syntax: selector lines carry no braces. */
    if (indentedSass) {
      const lineStart = content.lastIndexOf('\n', match.index) + 1
      const lineEnd = content.indexOf('\n', match.index)
      const beforeOnLine = content.slice(lineStart, match.index)
      const afterOnLine = content.slice(match.index + match[0].length, lineEnd < 0 ? content.length : lineEnd)
      if (/^\s*$/.test(beforeOnLine) && /^\s*:/.test(afterOnLine) !== true) return match.index
    }
  }
  return undefined
}

/**
 * Whether one path is an HTML document.
 * @param filePath - absolute path.
 * @returns true for `.html`/`.htm`.
 */
export function isHtmlFile(filePath) {
  return typeof filePath === 'string' && /\.html?$/i.test(filePath)
}

/**
 * Whether one path is a stylesheet the fallback owns (no language server).
 * @param filePath - absolute path.
 * @returns true for CSS and its preprocessors.
 */
export function isStyleFile(filePath) {
  return typeof filePath === 'string' && STYLE_EXTENSIONS.includes(extname(filePath).toLowerCase())
}

/**
 * Resolve a clicked `href`/`src` file reference (`<link href>`, `<script src>`,
 * `<a href>`) to the file it points at — the editor's "go to file" for a
 * document that links another one.
 * @param filePath - absolute HTML path.
 * @param position - zero-based `{ line, character }`.
 * @returns `{ path, line, character }` at the target's first line, or undefined.
 */
export async function findHtmlFileReference(filePath, position) {
  let source
  try {
    source = await readFile(filePath, 'utf8')
  } catch (_error) {
    return undefined
  }
  const offset = offsetAtPosition(source, position)
  if (offset < 0) return undefined
  FILE_REFERENCE_ATTRIBUTE.lastIndex = 0
  let match
  while ((match = FILE_REFERENCE_ATTRIBUTE.exec(source)) !== null) {
    const value = match[3] !== undefined ? match[3] : match[4]
    if (typeof value !== 'string') continue
    const valueStart = match.index + match[0].length - value.length - 1
    if (offset < valueStart || offset > valueStart + value.length) continue
    if (JUMPABLE_FILE.test(value.split('#')[0].split('?')[0].trim()) !== true) return undefined
    const target = linkedPath(value, dirname(filePath))
    if (target === undefined) return undefined
    const file = await existingFile(target)
    return file === undefined ? undefined : { path: file, line: 0, character: 0 }
  }
  return undefined
}

/**
 * Resolve a clicked `@use`/`@forward`/`@import` specifier inside a stylesheet to
 * the imported file (partials and `index` files included).
 * @param filePath - absolute stylesheet path.
 * @param position - zero-based `{ line, character }`.
 * @returns `{ path, line, character }` at the imported file's first line, or undefined.
 */
export async function findStyleImportTarget(filePath, position) {
  let source
  try {
    source = await readFile(filePath, 'utf8')
  } catch (_error) {
    return undefined
  }
  const offset = offsetAtPosition(source, position)
  if (offset < 0) return undefined
  IMPORT_DIRECTIVE.lastIndex = 0
  let match
  while ((match = IMPORT_DIRECTIVE.exec(source)) !== null) {
    const specifier = match[1]
    if (typeof specifier !== 'string' || specifier === '') continue
    if (/^(?:[a-z]+:)?\/\//i.test(specifier) || specifier.startsWith('data:')) continue
    const specStart = match.index + match[0].indexOf(specifier)
    if (offset < specStart || offset > specStart + specifier.length) continue
    for (const candidate of importCandidates(specifier, dirname(filePath))) {
      const file = await existingFile(candidate)
      if (file !== undefined) return { path: file, line: 0, character: 0 }
    }
    return undefined
  }
  return undefined
}

/**
 * Resolve a clicked `class`/`id` token to a selector in a linked stylesheet or
 * inline `<style>` block.
 * @param filePath - absolute HTML path.
 * @param position - zero-based `{ line, character }`.
 * @returns `{ path, line, character }` (zero-based line), or undefined.
 */
export async function findHtmlClassTarget(filePath, position) {
  let source
  try {
    source = await readFile(filePath, 'utf8')
  } catch (_error) {
    return undefined
  }
  const offset = offsetAtPosition(source, position)
  if (offset < 0) return undefined
  const clicked = attributeTokenAt(source, offset)
  if (clicked === undefined) return undefined
  const sources = await styleSources(source, filePath)
  for (const candidate of sources) {
    const selector = selectorOffset(candidate.content, clicked.token, clicked.attribute)
    if (selector === undefined) continue
    const absolute = candidate.baseOffset + selector
    if (candidate.path === filePath) {
      const pos = positionAt(source, absolute)
      return { path: filePath, line: pos.line, character: pos.character }
    }
    const cssSource = candidate.content
    const pos = positionAt(cssSource, selector)
    return { path: candidate.path, line: pos.line, character: pos.character }
  }
  return undefined
}
