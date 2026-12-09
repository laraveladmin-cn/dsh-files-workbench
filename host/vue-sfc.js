/**
 * Template-component fallback for Vue files.
 *
 * Volar 1.x answers script-symbol definitions but returns no result for a
 * component tag in `<template>`. When the language server comes back empty for
 * a `.vue` file, this resolver uses the project's own `@vue/compiler-sfc` /
 * `@vue/compiler-dom` (the official Vue parser) to find the tag under the caret
 * and the matching `import`, then asks the language server for the import's
 * definition. Only a location is returned; nothing is executed.
 */
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname } from 'node:path'

/**
 * Convert a template tag to the identifier Vue looks up in scope.
 * @param tag - raw tag name (`admin-detail`, `AdminDetail`).
 * @returns the PascalCase identifier.
 */
export function componentIdentifier(tag) {
  if (typeof tag !== 'string' || tag === '') return ''
  return tag
    .split(/[-_]/)
    .filter(part => part !== '')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')
}

/**
 * The UTF-16 offset of one line/character position.
 * @param source - file text.
 * @param line - zero-based line.
 * @param character - zero-based UTF-16 column.
 * @returns absolute offset, or -1 when out of range.
 */
export function offsetAt(source, line, character) {
  if (typeof source !== 'string' || line < 0 || character < 0) return -1
  let offset = 0
  for (let index = 0; index < line; index += 1) {
    const next = source.indexOf('\n', offset)
    if (next < 0) return -1
    offset = next + 1
  }
  return offset + character
}

/**
 * Absolute offset → zero-based `{ line, character }`.
 * @param source - file text.
 * @param offset - absolute offset.
 * @returns `{ line, character }`.
 */
export function positionAt(source, offset) {
  let line = 0
  let lineStart = 0
  for (let index = 0; index < offset; index += 1) {
    if (source.charCodeAt(index) === 10) {
      line += 1
      lineStart = index + 1
    }
  }
  return { line, character: offset - lineStart }
}

/**
 * Load the official Vue SFC parser from the project that owns the file.
 * @param filePath - absolute `.vue` path.
 * @returns `{ sfc, dom }`, or undefined when the project has no parser.
 */
function loadProjectParser(filePath) {
  const projectRequire = createRequire(filePath)
  /* `vue/compiler-sfc` is present in every Vue project (pnpm layouts included);
   * fall back to the package name for unusual installs. */
  try {
    return projectRequire('vue/compiler-sfc')
  } catch (_error) {
    return projectRequire('@vue/compiler-sfc')
  }
}

/**
 * Find the deepest element node containing one absolute template offset.
 * @param root - template AST root from `baseParse`.
 * @param offset - offset relative to the template content.
 * @returns `{ tag, start, end }`, or undefined.
 */
function elementAt(root, offset) {
  let found
  const visit = node => {
    if (node === null || typeof node !== 'object') return
    const start = node.loc?.start?.offset
    const end = node.loc?.end?.offset
    const isRoot = node.type === 0
    const contains = typeof start === 'number' && typeof end === 'number' && offset >= start && offset <= end
    /* The parsing root's loc is empty (0..0); always descend from it. */
    if (!isRoot && !contains) return
    if (node.type === 1 && contains && typeof node.tag === 'string' && node.tag !== '') found = node
    const children = Array.isArray(node.children) ? node.children : []
    for (const child of children) visit(child)
  }
  visit(root)
  return found === undefined ? undefined : { tag: found.tag, start: found.loc.start.offset, end: found.loc.end.offset }
}

/**
 * Locate the import that binds one component identifier.
 * @param scriptContent - contents of `<script setup>` / `<script>`.
 * @param scriptOffset - absolute offset of that block's content.
 * @param identifier - PascalCase component identifier.
 * @returns `{ nameOffset, specifier }`, or undefined.
 */
function findImport(scriptContent, scriptOffset, identifier) {
  if (typeof scriptContent !== 'string' || identifier === '') return undefined
  const defaultImport = new RegExp(`import\\s+${identifier}\\s+from\\s+['"]([^'"]+)['"]`)
  const defaultMatch = defaultImport.exec(scriptContent)
  if (defaultMatch !== null) {
    const nameOffset = scriptContent.indexOf(identifier, defaultMatch.index)
    return { nameOffset: scriptOffset + nameOffset, specifier: defaultMatch[1] }
  }
  const named = /import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g
  let match
  while ((match = named.exec(scriptContent)) !== null) {
    for (const part of match[1].split(',')) {
      const pieces = part.trim().split(/\s+as\s+/)
      const local = (pieces[1] ?? pieces[0] ?? '').trim()
      if (local === identifier) {
        const nameOffset = scriptContent.indexOf(local, match.index)
        return { nameOffset: scriptOffset + nameOffset, specifier: match[2] }
      }
    }
  }
  return undefined
}

/**
 * Resolve a component tag under the caret inside a `.vue` file.
 * @param filePath - absolute `.vue` path.
 * @param position - zero-based `{ line, character }`.
 * @returns `{ specifier, position }` (position of the import identifier), or undefined.
 */
export async function findVueComponentImport(filePath, position) {
  const source = await readFile(filePath, 'utf8')
  const sfc = loadProjectParser(filePath)
  const { descriptor } = sfc.parse(source, { filename: filePath })
  const template = descriptor.template
  if (template === null || template === undefined) return undefined
  const caret = offsetAt(source, position.line, position.character)
  if (caret < 0) return undefined
  const templateStart = template.loc.start.offset
  const content = template.content
  if (caret < templateStart || caret > templateStart + content.length) return undefined
  /* `descriptor.template.ast` uses absolute file offsets; a compiled fallback
   * AST is relative to the template content. */
  let ast = template.ast
  let astOffset = caret
  if (ast === null || ast === undefined) {
    ast = sfc.compileTemplate({
      source: content,
      filename: filePath,
      id: 'files-workbench',
      compilerOptions: { prefixIdentifiers: true },
    }).ast
    astOffset = caret - templateStart
  }
  if (ast === null || ast === undefined) return undefined
  const element = elementAt(ast, astOffset)
  if (element === undefined) return undefined
  const identifier = componentIdentifier(element.tag)
  if (identifier === '') return undefined
  const script = descriptor.scriptSetup ?? descriptor.script
  if (script === null || script === undefined) return undefined
  const importInfo = findImport(script.content, script.loc.start.offset, identifier)
  if (importInfo === undefined) return undefined
  return {
    identifier,
    specifier: importInfo.specifier,
    position: positionAt(source, importInfo.nameOffset),
  }
}

/**
 * Whether one file path looks like a Vue single-file component.
 * @param filePath - absolute path.
 * @returns true for `.vue`.
 */
export function isVueFile(filePath) {
  return typeof filePath === 'string' && filePath.toLowerCase().endsWith('.vue')
}

/**
 * Directory a `.vue` file lives in (used by callers that resolve relative specs).
 * @param filePath - absolute path.
 * @returns its directory.
 */
export function vueFileDir(filePath) {
  return dirname(filePath)
}
