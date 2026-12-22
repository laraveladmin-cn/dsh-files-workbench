    /* ------------------------------------------------------ JSON preview model */

    /* Pure, DOM-free rules for DOC-16. Momoa supplies the JSON/JSONC/JSON5 AST
     * and tokens; this section only shapes it into a flat, controlled tree so
     * the renderer, search and tests can share the same rules. */
    const JSON_PREVIEW_ID = 'dsh-files-workbench/json-preview'
    const JSON_PREVIEW_ROOT_ATTR = 'data-files-workbench-json-root'
    const JSON_PREVIEW_TREE_ATTR = 'data-files-workbench-json'
    const JSON_PREVIEW_STATE_ATTR = 'data-files-workbench-json-state'
    const JSON_PREVIEW_EXTENSIONS = ['json5', 'jsonc', 'json', 'lock']
    const JSON_PREVIEW_MAX_TREE_NODES = 10000
    const JSON_PREVIEW_MAX_DEPTH = 128
    const JSON_PREVIEW_COPY_LIMIT = 1024 * 1024
    const jsonControllersLive = new Set()
    const jsonControllers = new WeakMap()

    /** The lowercase suffix (`json`, `jsonc`, `json5`, `lock`) handled by this renderer. */
    function jsonPreviewSuffixOf(path) {
      const name = codeFoldFileName(path)
      for (const suffix of JSON_PREVIEW_EXTENSIONS) {
        if (name === suffix || name.endsWith('.' + suffix)) return suffix
      }
      return ''
    }

    /** The JSON renderer language id for a path, or '' when unsupported. */
    function jsonPreviewLanguageForPath(path) {
      return jsonPreviewSuffixOf(path)
    }

    /** Whether the path belongs to the DOC-16 JSON preview family. */
    function jsonPreviewIsSupportedPath(path) {
      return jsonPreviewSuffixOf(path) !== ''
    }

    /** Momoa mode for the suffix; JSON5 is the direct parser for .json5/.jsonc. */
    function jsonPreviewModeForPath(path, asJson5 = false) {
      if (asJson5 === true) return 'json5'
      const suffix = jsonPreviewSuffixOf(path)
      return suffix === 'json' || suffix === 'lock' ? 'json' : 'json5'
    }

    /** Strip comments/whitespace just enough to recognise an empty JSON5 file. */
    function jsonPreviewLooksEmpty(text) {
      if (typeof text !== 'string') return true
      return text.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim() === ''
    }

    /** A short, source-authoritative display for one leaf node. */
    function jsonPreviewLeafDisplay(text, node) {
      if (node.type === 'String') return JSON.stringify(node.value)
      return text.slice(node.loc.start.offset, node.loc.end.offset)
    }

    /** Token class names shared with the renderer's color map. */
    function jsonPreviewTokenClass(type, nextType) {
      if (type === 'LineComment' || type === 'BlockComment') return 'comment'
      if (type === 'String') return nextType === 'Colon' ? 'key' : 'string'
      if (type === 'Identifier') return nextType === 'Colon' ? 'key' : 'identifier'
      if (type === 'Number' || type === 'Boolean' || type === 'Null' || type === 'NaN' || type === 'Infinity') return 'constant'
      if (type === 'LBrace' || type === 'RBrace' || type === 'LBracket' || type === 'RBracket'
        || type === 'Colon' || type === 'Comma') return 'punctuation'
      return 'plain'
    }

    /** Tokenize one source text without throwing. */
    function jsonPreviewTokens(text, mode, api) {
      try {
        const raw = api.tokenize(text, { mode, ranges: true })
        if (!Array.isArray(raw)) return []
        return raw.map((token, index) => {
          const start = token.range !== undefined ? token.range[0] : token.loc.start.offset
          const end = token.range !== undefined ? token.range[1] : token.loc.end.offset
          const next = raw[index + 1]
          return {
            start,
            end,
            type: token.type,
            cls: jsonPreviewTokenClass(token.type, next === undefined ? '' : next.type),
            startLine: token.loc.start.line,
            endLine: token.loc.end.line,
          }
        })
      } catch (_error) {
        return []
      }
    }

    /** Build the flat controlled tree from a parsed Momoa document. */
    function jsonPreviewTreeFromAst(text, ast) {
      const byId = new Map()
      const nodes = []
      let tooLarge = false
      let maxDepth = 0
      let sequence = 0

      function addNode(value, key, parentId, depth, path, fieldLine, fieldStart) {
        const start = value.loc.start.offset
        const end = value.loc.end.offset
        const raw = text.slice(start, end)
        const isContainer = value.type === 'Object' || value.type === 'Array'
        const id = parentId === undefined ? '$' : `${parentId}/${sequence}`
        sequence += 1
        const node = {
          id, parentId, depth, key, path, type: value.type, raw, start, end,
          startLine: value.loc.start.line, endLine: value.loc.end.line,
          isContainer, children: [], count: 0,
          display: isContainer
            ? (value.type === 'Object' ? `{${value.members.length}}` : `[${value.elements.length}]`)
            : jsonPreviewLeafDisplay(text, value),
          stringValue: value.type === 'String' ? value.value : undefined,
          fieldLine, fieldStart,
        }
        nodes.push(node)
        byId.set(id, node)
        if (depth > maxDepth) maxDepth = depth
        if (nodes.length > JSON_PREVIEW_MAX_TREE_NODES) tooLarge = true
        if (isContainer) {
          const entries = value.type === 'Object'
            ? value.members.map((member, indexValue) => ({
                value: member.value,
                key: member.name.type === 'String' ? member.name.value : (member.name.name ?? ''),
                keyRaw: text.slice(member.name.loc.start.offset, member.name.loc.end.offset),
                index: indexValue,
                fieldLine: member.name.loc.start.line,
                fieldStart: member.name.loc.start.offset,
              }))
            : value.elements.map((element, indexValue) => ({
                value: element.value,
                key: String(indexValue),
                keyRaw: String(indexValue),
                index: indexValue,
                fieldLine: element.value.loc.start.line,
                fieldStart: element.value.loc.start.offset,
              }))
          node.count = entries.length
          entries.forEach((entry, entryIndex) => {
            const childPath = parentArrayPath(path, value.type, entry.key, entry.index)
            const child = addNode(entry.value, entry.key, id, depth + 1, childPath, entry.fieldLine, entry.fieldStart)
            child.keyRaw = entry.keyRaw
            node.children.push(child.id)
          })
        }
        return node
      }

      function parentArrayPath(path, type, key, index) {
        return type === 'Array' ? `${path}[${index}]` : `${path}.${key.replace(/[^A-Za-z0-9_$-]/g, '_')}`
      }

      addNode(ast.body, '$', undefined, 0, '$')
      return { root: nodes[0], nodes, byId, maxDepth, tooLarge }
    }

    /** Strip one JSON5 comment token into its display text. */
    function jsonPreviewCommentText(raw) {
      let text = String(raw ?? '')
      if (text.startsWith('//')) text = text.slice(2)
      else if (text.startsWith('/*')) text = text.slice(2, text.endsWith('*/') ? -2 : undefined)
      return text.replace(/\s+/g, ' ').trim()
    }

    /** Attach a trailing/opening-line comment to each field from Momoa tokens. */
    function jsonPreviewAttachComments(tree, source, tokens) {
      const comments = (Array.isArray(tokens) ? tokens : []).filter(token => token.cls === 'comment')
      if (comments.length === 0) return
      for (const node of tree.nodes) {
        if (node.fieldLine === undefined) continue
        const fieldStart = node.fieldStart ?? node.start
        const parent = node.parentId === undefined ? undefined : tree.byId.get(node.parentId)
        const parentEnd = parent === undefined ? Infinity : parent.end
        const firstChild = node.isContainer === true && node.children.length > 0
          ? tree.byId.get(node.children[0])
          : undefined
        const limit = Math.min(firstChild === undefined ? Infinity : firstChild.start, parentEnd)
        let candidate = comments.find(token => token.startLine === node.fieldLine
          && token.start >= fieldStart && token.start < limit)
        if (candidate === undefined && node.isContainer === true && node.startLine !== node.fieldLine) {
          candidate = comments.find(token => token.startLine === node.startLine
            && token.start >= node.start && token.start < limit)
        }
        if (candidate === undefined) {
          candidate = comments.find(token => token.startLine === node.endLine
            && token.start >= node.end && token.start < parentEnd)
        }
        if (candidate !== undefined) node.comment = jsonPreviewCommentText(source.slice(candidate.start, candidate.end))
      }
    }

    /**
     * Parse JSON/JSON5 with Momoa and return the controlled tree or an error.
     * @returns {{ok: boolean, tree?: object, tokens: object[], error?: object, tooLarge?: boolean}}
     */
    function jsonPreviewParse(text, mode, api) {
      const tokens = jsonPreviewTokens(text, mode, api)
      if (api === undefined || api === null || typeof api.parse !== 'function') {
        return { ok: false, tokens, error: { code: 'parser-unavailable', line: 1, column: 1, offset: 0 } }
      }
      let ast
      try {
        ast = api.parse(text, { mode, ranges: true, tokens: true })
      } catch (error) {
        return {
          ok: false,
          tokens,
          error: {
            code: 'parse-error',
            line: Number.isFinite(error?.line) ? error.line : 1,
            column: Number.isFinite(error?.column) ? error.column : 1,
            offset: Number.isFinite(error?.offset) ? error.offset : 0,
            message: String(error?.message ?? 'parse failed'),
          },
        }
      }
      const tree = jsonPreviewTreeFromAst(text, ast)
      jsonPreviewAttachComments(tree, text, tokens)
      return { ok: true, tree, tokens, tooLarge: tree.tooLarge === true || tree.maxDepth > JSON_PREVIEW_MAX_DEPTH }
    }

    /** Visible pre-order nodes for one expanded set (root always visible). */
    function jsonPreviewVisibleNodes(tree, expanded) {
      if (tree === undefined || tree === null) return []
      const open = expanded ?? new Set()
      const out = []
      const stack = [tree.root]
      while (stack.length > 0 && out.length < JSON_PREVIEW_MAX_TREE_NODES) {
        const node = stack.pop()
        out.push(node)
        if (node.isContainer === true && open.has(node.id) === true) {
          for (let index = node.children.length - 1; index >= 0; index -= 1) {
            const child = tree.byId.get(node.children[index])
            if (child !== undefined) stack.push(child)
          }
        }
      }
      return out
    }

    /** Container ids in source order, for expand-all. */
    function jsonPreviewContainerIds(tree) {
      if (tree === undefined || tree === null) return []
      return tree.nodes.filter(node => node.isContainer === true).map(node => node.id)
    }

    /** Container ids that actually hold children; empty objects/arrays never fold. */
    function jsonPreviewFoldableContainerIds(tree) {
      if (tree === undefined || tree === null || !Array.isArray(tree.nodes)) return []
      return tree.nodes
        .filter(node => node.isContainer === true && Array.isArray(node.children) && node.children.length > 0)
        .map(node => node.id)
    }

    /**
     * Whether the tree view's Expand all / Collapse all buttons can still
     * change what is shown. Expansion considers every foldable container;
     * collapsing only considers containers whose row is currently visible
     * (an ancestor being collapsed already hides its whole branch).
     */
    function jsonPreviewTreeFoldState(tree, expanded) {
      const ids = jsonPreviewFoldableContainerIds(tree)
      if (ids.length === 0) return { canExpandAll: false, canCollapseAll: false }
      const open = expanded !== undefined && expanded !== null && typeof expanded.has === 'function' ? expanded : new Set()
      const visible = jsonPreviewVisibleNodes(tree, open)
      const canCollapseAll = visible.some(node => node.isContainer === true
        && Array.isArray(node.children) && node.children.length > 0 && open.has(node.id))
      return { canExpandAll: ids.some(id => !open.has(id)), canCollapseAll }
    }

    /**
     * Fold ranges for the source view, derived from the same Momoa AST as the
     * tree. Non-empty objects and arrays fold between (not including) their
     * opening and closing brackets, so a collapsed line still reads `{…}`.
     * A formatted document has one fold per opening line; a minified document
     * still folds its root inline. When several containers start on one line,
     * the outermost (largest) range wins because CodeMirror's gutter has one
     * marker per line.
     * @returns {{startLine: number, endLine: number, from: number, to: number}[]}
     */
    function jsonPreviewSourceFoldRanges(tree) {
      if (tree === undefined || tree === null || !Array.isArray(tree.nodes)) return []
      const byLine = new Map()
      for (const node of tree.nodes) {
        if (node === null || typeof node !== 'object') continue
        if (node.isContainer !== true || !Array.isArray(node.children) || node.children.length === 0) continue
        const from = Number(node.start) + 1
        const to = Number(node.end) - 1
        const startLine = Number(node.startLine)
        const endLine = Number(node.endLine)
        if (!Number.isInteger(startLine) || startLine < 1 || !Number.isInteger(endLine) || endLine < startLine) continue
        if (!Number.isFinite(from) || !Number.isFinite(to) || !(to > from)) continue
        const previous = byLine.get(startLine)
        if (previous === undefined || to - from > previous.to - previous.from) {
          byLine.set(startLine, { startLine, endLine, from, to })
        }
      }
      return [...byLine.values()].sort((left, right) => left.startLine - right.startLine)
    }

    /** Ancestor ids of one node, nearest last. */
    function jsonPreviewAncestors(tree, nodeId) {
      const result = []
      let node = tree.byId.get(nodeId)
      while (node !== undefined && node.parentId !== undefined) {
        node = tree.byId.get(node.parentId)
        if (node !== undefined) result.unshift(node.id)
      }
      return result
    }

    /** Node ids whose key/value contains one match text; used by tree search. */
    function jsonPreviewNodeSearchText(node) {
      const base = `${node.key}: ${node.display}`
      return node.comment === undefined ? base : `${base} // ${node.comment}`
    }

    /** Serialize one subtree as compact or pretty JSON5 without losing raw numbers. */
    function jsonPreviewSerialize(tree, nodeId, pretty = false, level = 0) {
      const node = tree?.byId?.get(nodeId)
      if (node === undefined) return ''
      if (node.isContainer !== true) {
        return node.type === 'String' && node.stringValue !== undefined ? JSON.stringify(node.stringValue) : node.raw
      }
      const children = node.children.map(id => tree.byId.get(id)).filter(child => child !== undefined)
      const pad = pretty ? '  '.repeat(level) : ''
      const inner = pretty ? '  '.repeat(level + 1) : ''
      if (node.type === 'Array') {
        if (children.length === 0) return '[]'
        if (pretty !== true) return '[' + children.map(child => jsonPreviewSerialize(tree, child.id, false, level + 1)).join(',') + ']'
        return '[\n' + children.map(child => inner + jsonPreviewSerialize(tree, child.id, true, level + 1)).join(',\n') + '\n' + pad + ']'
      }
      if (node.type === 'Object') {
        if (children.length === 0) return '{}'
        const emitter = child => (pretty ? inner : '') + JSON.stringify(child.key) + ': ' + jsonPreviewSerialize(tree, child.id, pretty, level + 1)
        if (pretty !== true) return '{' + children.map(child => JSON.stringify(child.key) + ':' + jsonPreviewSerialize(tree, child.id, false, level + 1)).join(',') + '}'
        return '{\n' + children.map(emitter).join(',\n') + '\n' + pad + '}'
      }
      return node.raw
    }

    /** Copy payload for one tree node: decoded string/raw scalar, pretty containers. */
    function jsonPreviewCopyValue(tree, nodeId) {
      const node = tree?.byId?.get(nodeId)
      if (node === undefined) return ''
      if (node.isContainer === true) return jsonPreviewSerialize(tree, nodeId, true)
      if (node.type === 'String' && node.stringValue !== undefined) return node.stringValue
      return node.raw
    }

    /** The source lines with token objects, including untokenized gaps. */
    function jsonPreviewSourceRows(text, tokens) {
      const source = typeof text === 'string' ? text : ''
      const list = Array.isArray(tokens) ? tokens : []
      const rows = []
      let cursor = 0
      const newline = source.indexOf('\n')
      void newline
      const lines = source.split('\n')
      let lineStart = 0
      for (let index = 0; index < lines.length; index += 1) {
        const value = lines[index]
        const segments = []
        let local = lineStart
        const lineEnd = lineStart + value.length
        for (const token of list) {
          if (token.end <= local) continue
          if (token.start >= lineEnd) break
          if (token.start > local) segments.push({ text: source.slice(local, token.start), cls: 'plain' })
          const start = Math.max(token.start, local)
          const end = Math.min(token.end, lineEnd)
          if (end > start) segments.push({ text: source.slice(start, end), cls: token.cls })
          local = end
        }
        if (local < lineEnd) segments.push({ text: source.slice(local, lineEnd), cls: 'plain' })
        if (value === '') segments.push({ text: '', cls: 'plain' })
        rows.push({ line: index + 1, segments })
        lineStart = lineEnd + 1
      }
      void cursor
      return rows
    }
