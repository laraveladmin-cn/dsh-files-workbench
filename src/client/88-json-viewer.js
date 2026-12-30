    /* ------------------------------------------------------- JSON preview UI */

    let jsonMomoaPromise
    let jsonMomoaApi

    const jsonPreviewStyle = {
      root: {
        display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0,
        background: 'transparent',
        color: 'var(--shiki-foreground, var(--dsw-alias-label-primary, inherit))',
        font: 'var(--dsw-font-markdown-code-block, 11px/19px var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace))',
      },
      toolbar: {
        display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
        padding: '6px 10px', borderBottom: '1px solid var(--dsw-alias-border-l1, transparent)',
      },
      button: {
        border: '1px solid var(--dsw-alias-border-l2, transparent)', background: 'transparent',
        color: 'inherit', borderRadius: 'var(--dsw-radius-sm, 4px)', padding: '2px 8px',
        font: 'inherit', fontSize: 12, cursor: 'pointer',
      },
      activeButton: {
        border: '1px solid var(--dsw-alias-state-business-primary, transparent)', background: 'var(--dsw-alias-bg-layer-3, transparent)',
        color: 'inherit', borderRadius: 'var(--dsw-radius-sm, 4px)', padding: '2px 8px',
        font: 'inherit', fontSize: 12, cursor: 'pointer',
      },
      disabledButton: {
        border: '1px solid var(--dsw-alias-border-l2, transparent)', background: 'transparent',
        color: 'inherit', borderRadius: 'var(--dsw-radius-sm, 4px)', padding: '2px 8px',
        font: 'inherit', fontSize: 12, cursor: 'not-allowed', opacity: 0.42,
      },
      status: { padding: 14, color: 'var(--dsw-alias-label-tertiary, inherit)', lineHeight: 1.5 },
      banner: {
        padding: '6px 12px', color: 'var(--dsw-alias-label-secondary, inherit)',
        background: 'var(--dsw-alias-bg-layer-2, transparent)', borderBottom: '1px solid var(--dsw-alias-border-l1, transparent)',
        fontSize: 12, lineHeight: 1.5,
      },
      scroller: { flex: '1 1 auto', minHeight: 0, overflow: 'auto' },
      tree: { padding: '6px 0', minHeight: '100%' },
      row: { display: 'flex', alignItems: 'baseline', gap: 4, whiteSpace: 'pre', minHeight: '1.7em', lineHeight: 1.7, paddingRight: 12 },
      arrow: { border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer', font: 'inherit', padding: '0 2px', width: 18, textAlign: 'center', flexShrink: 0 },
      key: { color: 'var(--shiki-token-property-name, var(--shiki-token-function, var(--dsw-alias-label-primary, inherit)))', cursor: 'pointer' },
      colon: { color: 'var(--shiki-token-punctuation, var(--dsw-alias-label-tertiary, inherit))', flexShrink: 0 },
      value: { color: 'var(--shiki-token-string, var(--dsw-alias-label-secondary, inherit))', cursor: 'text' },
      containerValue: { color: 'var(--dsw-alias-label-tertiary, inherit)' },
      comment: { color: 'var(--dsw-alias-label-tertiary, inherit)', fontSize: 12, marginLeft: 4 },
      copy: { border: 'none', background: 'transparent', color: 'var(--dsw-alias-label-tertiary, inherit)', cursor: 'pointer', fontSize: 12, padding: '0 3px', flexShrink: 0 },
      plain: { margin: 0, padding: '10px 0', fontFamily: 'inherit', fontSize: 'inherit', lineHeight: 1.5 },
      plainRow: { whiteSpace: 'pre', minHeight: '1.5em', padding: '0 14px' },
      searchHit: { backgroundColor: 'var(--dsw-alias-state-warn-tertiary, rgba(245,158,11,0.25))' },
      searchCurrent: { backgroundColor: 'var(--dsw-alias-state-business-primary, rgba(77,107,254,0.35))' },
      retry: { marginLeft: 8, color: 'var(--dsw-alias-state-business-primary, inherit)', background: 'transparent', border: 'none', cursor: 'pointer', font: 'inherit' },
    }

    const JSON_TOKEN_COLORS = {
      comment: 'var(--shiki-token-comment, var(--dsw-alias-label-tertiary, inherit))',
      string: 'var(--shiki-token-string, var(--dsw-alias-label-primary, inherit))',
      key: 'var(--shiki-token-property-name, var(--shiki-token-function, var(--dsw-alias-label-primary, inherit)))',
      constant: 'var(--shiki-token-constant, var(--shiki-token-number, var(--dsw-alias-label-primary, inherit)))',
      identifier: 'var(--shiki-token-variable-name, var(--dsw-alias-label-primary, inherit))',
      punctuation: 'var(--shiki-token-punctuation, var(--dsw-alias-label-tertiary, inherit))',
      plain: 'inherit',
    }

    /** Load the lazy Momoa chunk once. */
    function jsonLoadMomoa() {
      if (jsonMomoaApi !== undefined) return Promise.resolve(jsonMomoaApi)
      if (jsonMomoaPromise !== undefined) return jsonMomoaPromise
      const loader = codeFoldChunkLoader()
      if (typeof loader !== 'function') return Promise.reject(new Error('files-workbench/chunk-loader-unavailable'))
      jsonMomoaPromise = Promise.resolve(loader('./client.json.js')).then(api => {
        jsonMomoaApi = api
        return api
      }, error => {
        jsonMomoaPromise = undefined
        throw error
      })
      return jsonMomoaPromise
    }

    /** The controller behind one rendered JSON tree body, if mounted. */
    function jsonControllerOf(root) {
      if (root === undefined || root === null) return undefined
      return jsonControllers.get(root)
    }

    /** Wrap search-hit substrings of one rendered key/value in marks. */
    function jsonMarkedText(text, baseOffset, ranges) {
      if (!Array.isArray(ranges) || ranges.length === 0) return text
      const parts = []
      let cursor = 0
      const end = baseOffset + text.length
      for (const range of ranges) {
        const start = Math.max(range.start, baseOffset) - baseOffset
        const stop = Math.min(range.end, end) - baseOffset
        if (stop <= start || start < cursor) continue
        if (start > cursor) parts.push(text.slice(cursor, start))
        parts.push(h('mark', {
          key: `${baseOffset}:${start}`,
          style: { backgroundColor: 'var(--dsw-alias-state-warn-tertiary, rgba(245,158,11,0.35))', color: 'inherit', borderRadius: 2 },
        }, text.slice(start, stop)))
        cursor = stop
      }
      if (cursor < text.length) parts.push(text.slice(cursor))
      return parts.length === 0 ? text : parts
    }

    /** One tree row; rendered inside the controlled JSON tree. */
    function JsonTreeRow(props) {
      const { node, expanded, onToggle, onCopyMenu, copyState, selected, searchHit, searchCurrent, searchRanges, wrap } = props
      const open = expanded.has(node.id) === true
      const rowStyle = { ...jsonPreviewStyle.row, paddingLeft: 10 + node.depth * 16 }
      if (wrap === true) {
        rowStyle.whiteSpace = 'pre-wrap'
        rowStyle.overflowWrap = 'anywhere'
        rowStyle.wordBreak = 'break-word'
      }
      /* One inline-flow block after the arrow: wrapped rows keep the full
       * text column (key, value and comment flow together) instead of flex
       * shrinking a lone long value to a few characters between its siblings. */
      const contentStyle = wrap === true
        ? { flex: '1 1 auto', minWidth: 0 }
        : { flex: '0 0 auto', whiteSpace: 'pre' }
      if (searchCurrent === true) rowStyle.backgroundColor = jsonPreviewStyle.searchCurrent.backgroundColor
      else if (searchHit === true) rowStyle.backgroundColor = jsonPreviewStyle.searchHit.backgroundColor
      const label = node.key === '$' ? '$' : node.key
      return h('div', {
        role: 'treeitem', 'aria-level': node.depth + 1,
        'aria-expanded': node.isContainer === true ? (open ? 'true' : 'false') : undefined,
        'aria-selected': selected === true ? 'true' : undefined,
        'data-files-workbench-json-node': node.id,
        'data-files-workbench-json-path': node.path,
        tabIndex: 0,
        style: rowStyle,
        onKeyDown: event => {
          if (event.key === 'Enter' || event.key === ' ') {
            if (node.isContainer === true) { event.preventDefault(); onToggle(node.id) }
          } else if (event.key === 'ArrowRight' && node.isContainer === true && open !== true) {
            event.preventDefault(); onToggle(node.id)
          } else if (event.key === 'ArrowLeft' && node.isContainer === true && open === true) {
            event.preventDefault(); onToggle(node.id)
          }
        },
      },
        node.isContainer === true
          ? h('button', {
            type: 'button', style: jsonPreviewStyle.arrow, tabIndex: -1,
            'aria-label': open ? 'Collapse' : 'Expand',
            'data-files-workbench-json-toggle': node.id,
            onClick: event => { event.stopPropagation(); onToggle(node.id) },
          }, open ? '▾' : '▸')
          : h('span', { style: { ...jsonPreviewStyle.arrow, visibility: 'hidden' } }, '▸'),
        h('span', { style: contentStyle },
          h('span', {
            style: jsonPreviewStyle.key, 'data-files-workbench-json-key': node.key,
            onClick: event => { if (node.isContainer === true) { event.stopPropagation(); onToggle(node.id) } },
          }, jsonMarkedText(label, 0, searchRanges)),
          h('span', { style: jsonPreviewStyle.colon }, ': '),
          h('span', {
            style: node.isContainer === true ? jsonPreviewStyle.containerValue : jsonPreviewStyle.value,
            'data-files-workbench-json-value': node.type,
          }, jsonMarkedText(node.display, label.length + 2, searchRanges)),
          node.comment === undefined ? null : h('span', {
            style: jsonPreviewStyle.comment, 'data-files-workbench-json-comment': '',
            title: node.comment,
          }, '// ', jsonMarkedText(node.comment, label.length + 2 + node.display.length + 3, searchRanges))),
        h('button', {
          type: 'button', style: jsonPreviewStyle.copy, tabIndex: -1,
          title: jsonPreviewText('copyValue'), 'aria-label': jsonPreviewText('copyValue'),
          'data-files-workbench-json-copy': node.id,
          onClick: event => { event.stopPropagation(); onCopyMenu(node, event) },
        }, copyState === node.id ? '✓' : '⧉'))
    }

    /**
     * The document body registered under `dsh-files-workbench/json-preview`.
     * @param {object} props - host document body props.
     * @returns {import('react').ReactNode}
     */
    function JsonPreviewBody(props) {
      const tab = props.useTabInfo().tab
      const resourceAddress = props.resourceAddress
      const path = navAddressPathOf(resourceAddress, FILE_PREFIX) ?? ''
      const sessionId = navAddressSessionOf(resourceAddress, FILE_PREFIX) ?? tab.sessionId
      const hostId = navAddressHostOf(resourceAddress, FILE_PREFIX)
      const revision = props.content?.kind === 'renderer' ? props.content.revision : undefined
      /* The default JSON view is the tree preview, not source: IDE mode only
       * auto-edits the source view (and the empty/source-only fallback). */
      const [editing, setEditing] = React.useState(() => docEditSessionForTab(sessionId, tab.id, path) !== undefined)
      const [state, setState] = React.useState({
        phase: 'loading', text: '', version: '', tree: undefined, tokens: [], parseError: undefined,
        baseView: 'source', view: 'source', fallbackAvailable: false, forceJson5: false, forceJson5Path: '',
        errorCode: '', tooLargeTree: false, textPlain: false, parserFailed: false, copyState: '', formatView: false,
      })
      const contentRef = React.useRef(props.content)
      contentRef.current = props.content
      const mountedRef = React.useRef(true)
      const readTokenRef = React.useRef(0)
      const rootRef = React.useRef(null)
      const scrollRef = React.useRef(null)
      const sourceControllerRef = React.useRef(undefined)
      const treeRef = React.useRef(null)
      const expandedRef = React.useRef(new Set(['$']))
      const [expanded, setExpanded] = React.useState(() => new Set(['$']))
      const [sourceReady, setSourceReady] = React.useState(false)
      const [sourceFold, setSourceFold] = React.useState(null)
      const [copyState, setCopyState] = React.useState('')
      const copyTimerRef = React.useRef(0)
      const searchRef = React.useRef({ matches: [], ids: new Set(), current: '', ranges: new Map() })
      const [searchView, setSearchView] = React.useState({ ids: new Set(), current: '', ranges: new Map() })
      const [copyMenu, setCopyMenu] = React.useState(null)
      const controllerRef = React.useRef(null)
      const navigationRef = React.useRef(undefined)
      if (controllerRef.current === null) controllerRef.current = {}
      const controller = controllerRef.current
      const stateRef = React.useRef(state)
      stateRef.current = state
      const dataRef = React.useRef({ expanded, searchView })
      const wrapEnabled = props.wrap !== false

      const ideAutoEditRef = React.useRef(getSnapshot().features?.ideEdit === true && docEditSessionForTab(sessionId, tab.id, path) === undefined)
      React.useEffect(() => {
        if (ideAutoEditRef.current !== true || editing) return
        if (state.phase !== 'ready' && state.phase !== 'empty') return
        if (state.view !== 'source' || state.formatView === true) return
        ideAutoEditRef.current = false
        docEditOpen({ sessionId, tabId: tab.id, path, contentId: resourceAddress })
        setEditing(true)
      }, [editing, state.phase, state.view, state.formatView, sessionId, tab.id, path, resourceAddress])

      // The source tab displays either the untouched raw text or a read-only
      // pretty-printed view of the same parsed tree. Re-tokenize/re-fold the
      // formatted text so the gutter and highlights describe what is on screen.
      const sourceDisplay = React.useMemo(() => {
        let text = state.text
        let tokens = state.tokens
        let foldRanges = state.tree !== undefined ? jsonPreviewSourceFoldRanges(state.tree) : []
        let formatted = false
        if (state.formatView === true && state.tree !== undefined) {
          const next = jsonPreviewSerialize(state.tree, '$', true)
          const mode = jsonPreviewModeForPath(path, state.forceJson5 === true && state.forceJson5Path === path)
          const parsed = jsonPreviewParse(next, mode, jsonMomoaApi)
          if (parsed.ok === true && parsed.tree !== undefined) {
            text = next
            tokens = parsed.tokens ?? []
            foldRanges = jsonPreviewSourceFoldRanges(parsed.tree)
            formatted = true
          }
        }
        return { text, tokens, foldRanges, formatted }
      }, [state.text, state.tokens, state.tree, state.formatView, state.forceJson5, state.forceJson5Path, path])

      React.useEffect(() => () => {
        mountedRef.current = false
        readTokenRef.current += 1
        if (copyTimerRef.current !== 0) clearTimeout(copyTimerRef.current)
        if (treeRef.current !== null) jsonControllers.delete(treeRef.current)
        jsonControllersLive.delete(controller)
      }, [])

      const toggleNode = React.useCallback(id => {
        setExpanded(previous => {
          const next = new Set(previous)
          if (next.has(id)) next.delete(id)
          else next.add(id)
          expandedRef.current = next
          return next
        })
      }, [])
      const expandAll = React.useCallback(() => {
        if (stateRef.current.view === 'source') {
          const controller = sourceControllerRef.current
          if (controller !== undefined) controller.unfoldAll()
          return
        }
        const tree = stateRef.current.tree
        if (tree === undefined) return
        const next = new Set(jsonPreviewFoldableContainerIds(tree))
        expandedRef.current = next
        setExpanded(next)
      }, [])
      const collapseAll = React.useCallback(() => {
        if (stateRef.current.view === 'source') {
          const controller = sourceControllerRef.current
          if (controller === undefined) return
          if (typeof controller.countFoldable === 'function' && controller.countFoldable() > CODE_FOLD_FOLD_ALL_LIMIT) {
            navShowToast(codeFoldText('foldLimit'))
            return
          }
          controller.foldAll()
          return
        }
        const next = new Set()
        expandedRef.current = next
        setExpanded(next)
      }, [])
      const toggleFormatView = React.useCallback(() => {
        if (stateRef.current.view !== 'source' || stateRef.current.tree === undefined) return
        setState(previous => ({ ...previous, formatView: previous.formatView !== true }))
      }, [])
      const copyText = React.useCallback((text, marker) => {
        if (text === '') return
        void navWriteClipboard(text).then(copied => {
          if (mountedRef.current !== true) return
          if (copied === false) {
            setCopyState('failed')
            navShowToast(codeFoldText('copyFailed'))
            return
          }
          setCopyState(marker ?? 'copied')
          if (copyTimerRef.current !== 0) clearTimeout(copyTimerRef.current)
          copyTimerRef.current = setTimeout(() => {
            copyTimerRef.current = 0
            if (mountedRef.current === true) setCopyState('')
          }, 1600)
        })
      }, [])

      React.useEffect(() => {
        if (copyMenu === null) return undefined
        const onDown = event => {
          const target = event.target
          if (target instanceof Element && target.closest('[data-files-workbench-json-copy-menu]') !== null) return
          setCopyMenu(null)
        }
        const onKey = event => {
          if (event.key === 'Escape') setCopyMenu(null)
        }
        document.addEventListener('mousedown', onDown, true)
        document.addEventListener('keydown', onKey, true)
        return () => {
          document.removeEventListener('mousedown', onDown, true)
          document.removeEventListener('keydown', onKey, true)
        }
      }, [copyMenu])

      const copyNodeAction = (nodeId, action) => {
        const tree = stateRef.current.tree
        if (tree === undefined) return
        const node = tree.byId.get(nodeId)
        if (node === undefined) return
        let text
        if (action === 'value') text = jsonPreviewCopyValue(tree, nodeId)
        else if (action === 'path') text = node.path
        else text = jsonPreviewSerialize(tree, nodeId, action === 'pretty')
        setCopyMenu(null)
        if (text.length > JSON_PREVIEW_COPY_LIMIT) {
          navShowToast(jsonPreviewText('copyTooLarge'))
          return
        }
        copyText(text, nodeId)
      }

      React.useEffect(() => {
        if (typeof sessionId !== 'string' || sessionId === '' || typeof path !== 'string' || path === ''
          || jsonPreviewLanguageForPath(path) === '') {
          setState(previous => ({ ...previous, phase: 'error', errorCode: 'files-workbench/unavailable' }))
          return undefined
        }
        let cancelled = false
        const token = readTokenRef.current + 1
        readTokenRef.current = token
        const abort = new AbortController()
        const onAbort = () => abort.abort()
        if (tab?.signal !== undefined) tab.signal.addEventListener('abort', onAbort, { once: true })
        if (stateRef.current.phase !== 'ready') setState(previous => ({ ...previous, phase: 'loading', errorCode: '' }))
        void codeFoldReadDocument(sessionId, path, abort.signal, true, hostId).then(async result => {
          if (cancelled || readTokenRef.current !== token || mountedRef.current !== true) return
          if (typeof contentRef.current?.loaded === 'function') contentRef.current.loaded(result.version)
          if (result.large === true) {
            setState(previous => ({
              ...previous, phase: 'ready', text: result.firstPage, version: result.version, tree: undefined, tokens: [],
              parseError: undefined, baseView: 'source', view: 'source', fallbackAvailable: false, errorCode: '',
              tooLargeTree: false, textPlain: true, parserFailed: false, copyState: '', formatView: false,
            }))
            return
          }
          if (jsonPreviewLooksEmpty(result.text)) {
            setState(previous => ({ ...previous, phase: 'empty', text: '', version: result.version, tree: undefined, tokens: [], parseError: undefined, formatView: false }))
            return
          }
          let api
          try {
            api = await jsonLoadMomoa()
          } catch (_error) {
            if (mountedRef.current === true && readTokenRef.current === token) {
              setState(previous => ({
                ...previous, phase: 'ready', text: result.text, version: result.version, tree: undefined,
                tokens: [], parseError: undefined, baseView: 'source', view: 'source', fallbackAvailable: false,
                errorCode: '', tooLargeTree: false, textPlain: true, parserFailed: true, copyState: '', formatView: false,
              }))
            }
            return
          }
          if (cancelled || readTokenRef.current !== token || mountedRef.current !== true) return
          const forceJson5 = stateRef.current.forceJson5 === true && stateRef.current.forceJson5Path === path
          const mode = jsonPreviewModeForPath(path, forceJson5)
          const parsed = jsonPreviewParse(result.text, mode, api)
          let tree = parsed.ok === true ? parsed.tree : undefined
          let tokens = parsed.tokens ?? []
          let parseError = parsed.ok === true ? undefined : parsed.error
          let fallbackAvailable = false
          if (parsed.ok !== true && mode === 'json') {
            const lenient = jsonPreviewParse(result.text, 'json5', api)
            if (lenient.ok === true) {
              fallbackAvailable = true
              tree = undefined
              tokens = lenient.tokens ?? tokens
            }
          }
          const tooLargeTree = tree !== undefined && parsed.tooLarge === true
          if (tooLargeTree === true) tree = undefined
          const wasReady = stateRef.current.phase === 'ready'
          const view = tree === undefined ? 'source'
            : (wasReady && stateRef.current.view === 'source' ? 'source' : 'tree')
          setState(previous => ({
            ...previous, phase: 'ready', text: result.text, version: result.version, tree,
            tokens, parseError, baseView: view, view, fallbackAvailable,
            errorCode: '', tooLargeTree, textPlain: false, parserFailed: false, copyState: '', formatView: false,
          }))
          if (tree !== undefined) {
            const existing = expandedRef.current
            const ids = new Set(tree.nodes.filter(node => node.isContainer === true).map(node => node.id))
            const next = new Set([...existing].filter(id => ids.has(id)))
            if (next.size === 0) next.add('$')
            expandedRef.current = next
            setExpanded(next)
          }
        }).catch(error => {
          if (cancelled || readTokenRef.current !== token || mountedRef.current !== true) return
          if (error?.code === 'aborted' || abort.signal.aborted === true) return
          const code = typeof error?.code === 'string' ? error.code : 'gateway/internal'
          if (typeof contentRef.current?.failed === 'function') contentRef.current.failed()
          setState(previous => ({ ...previous, phase: 'error', errorCode: code, text: '', tree: undefined, tokens: [], parseError: undefined, formatView: false }))
        })
        return () => {
          cancelled = true
          abort.abort()
          if (tab?.signal !== undefined) tab.signal.removeEventListener('abort', onAbort)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [resourceAddress, revision, sessionId, path])


      React.useEffect(() => {
        if (state.phase !== 'ready' || state.tree === undefined || treeRef.current === null) return
        jsonControllers.set(treeRef.current, controller)
        jsonControllersLive.add(controller)
        if (typeof props.scrollportRef === 'function') {
          try { props.scrollportRef(scrollRef.current) } catch (_error) { /* host may be gone */ }
        }
        return () => {
          jsonControllersLive.delete(controller)
          if (treeRef.current !== null) jsonControllers.delete(treeRef.current)
        }
      }, [state.phase, state.tree, state.view])

      // Controller methods used by DOC-12 search and DOC-08 selection adapters.
      controller.searchCompute = (query, caseSensitive) => {
        const tree = stateRef.current.tree
        if (tree === undefined || typeof query !== 'string' || query === '') return { matches: [], capped: false }
        const matches = []
        let capped = false
        for (const node of tree.nodes) {
          const text = jsonPreviewNodeSearchText(node)
          const found = searchFindMatches(text, query, caseSensitive, SEARCH_MAX_MATCHES - matches.length)
          for (const hit of found) {
            if (matches.length >= SEARCH_MAX_MATCHES) { capped = true; break }
            matches.push({ nodeId: node.id, start: hit.start, end: hit.end, line: node.startLine })
          }
          if (matches.length >= SEARCH_MAX_MATCHES) { capped = true; break }
        }
        searchRef.current.matches = matches
        return { matches: capped ? matches.slice(0, SEARCH_MAX_MATCHES) : matches, capped }
      }
      controller.applySearch = (matches, index) => {
        const ids = new Set((matches ?? []).map(match => match.nodeId))
        const current = (matches ?? [])[index] === undefined ? '' : matches[index].nodeId
        const ranges = new Map()
        for (const match of matches ?? []) {
          const list = ranges.get(match.nodeId) ?? []
          list.push(match)
          ranges.set(match.nodeId, list)
        }
        searchRef.current.ids = ids
        searchRef.current.current = current
        searchRef.current.ranges = ranges
        setSearchView({ ids, current, ranges })
        const tree = stateRef.current.tree
        if (tree !== undefined && current !== '') {
          const ancestors = jsonPreviewAncestors(tree, current)
          setExpanded(previous => {
            if (ancestors.every(id => previous.has(id))) return previous
            const next = new Set(previous)
            for (const id of ancestors) next.add(id)
            expandedRef.current = next
            return next
          })
        }
      }
      controller.jumpSearch = index => {
        const match = (searchRef.current.matches ?? [])[index]
        if (match === undefined) return
        const tree = stateRef.current.tree
        if (tree !== undefined) {
          const ancestors = jsonPreviewAncestors(tree, match.nodeId)
          setExpanded(previous => {
            const next = new Set(previous)
            for (const id of ancestors) next.add(id)
            expandedRef.current = next
            return next
          })
        }
        const target = match.nodeId
        requestAnimationFrame(() => {
          const root = rootRef.current
          const row = root === null ? null : [...root.querySelectorAll('[data-files-workbench-json-node]')].find(el => el.getAttribute('data-files-workbench-json-node') === target)
          if (row !== null && row !== undefined) row.scrollIntoView({ block: 'center' })
        })
      }
      controller.clearSearch = () => {
        searchRef.current = { matches: [], ids: new Set(), current: '', ranges: new Map() }
        setSearchView({ ids: new Set(), current: '', ranges: new Map() })
      }
      controller.selectionRange = () => {
        const tree = treeRef.current
        if (tree === null) return undefined
        const selection = window.getSelection?.()
        if (selection === null || selection === undefined || selection.isCollapsed === true) return undefined
        const range = selection.getRangeAt(0)
        if (tree.contains(range.startContainer) !== true || tree.contains(range.endContainer) !== true) return undefined
        const text = selection.toString()
        return text.trim() === '' ? undefined : { text, textOnly: true }
      }
      controller.revealLine = line => {
        if (stateRef.current.view === 'source' && sourceControllerRef.current !== undefined) {
          sourceControllerRef.current.revealLine(line)
          return
        }
        const tree = stateRef.current.tree
        if (stateRef.current.view === 'tree' && tree !== undefined) {
          const node = tree.nodes.find(item => item.startLine <= line && line <= item.endLine)
          if (node !== undefined) {
            controller.jumpNode(node.id)
            return
          }
        }
        const rows = rootRef.current === null ? [] : [...rootRef.current.querySelectorAll('[data-textpreview-line]')]
        const row = rows.find(el => Number(el.getAttribute('data-textpreview-line')) === line)
        if (row !== undefined) row.scrollIntoView({ block: 'center' })
      }
      controller.jumpNode = nodeId => {
        const tree = stateRef.current.tree
        if (tree !== undefined) {
          const ancestors = jsonPreviewAncestors(tree, nodeId)
          setExpanded(previous => {
            const next = new Set(previous)
            for (const id of ancestors) next.add(id)
            expandedRef.current = next
            return next
          })
        }
        requestAnimationFrame(() => {
          const root = rootRef.current
          const row = root === null ? null : [...root.querySelectorAll('[data-files-workbench-json-node]')].find(el => el.getAttribute('data-files-workbench-json-node') === nodeId)
          if (row !== null && row !== undefined) row.scrollIntoView({ block: 'center' })
        })
      }
      dataRef.current = { expanded, searchView }

      React.useEffect(() => {
        if (state.phase !== 'ready' || state.view !== 'tree' || state.tree === undefined) return
        if (typeof props.scrollportRef === 'function') {
          try { props.scrollportRef(scrollRef.current) } catch (_error) { /* host may be gone */ }
        }
      }, [state.view, state.tree, state.phase])

      React.useEffect(() => {
        if (state.phase !== 'ready' || state.tree === undefined || treeRef.current === null) return
        if (typeof jsonSearchDocChanged === 'function') jsonSearchDocChanged(treeRef.current)
      }, [state.version, state.tree, state.view, state.phase])

      React.useEffect(() => {
        if (state.phase !== 'ready') return
        const navigation = tab.navigation
        if (navigation === undefined || navigation === null) return
        const line = navigation.params !== undefined && 'line' in navigation.params ? navigation.params.line : undefined
        if (line === undefined || navigation.revision === navigationRef.current) return
        if (state.view === 'source' && sourceControllerRef.current === undefined) return
        navigationRef.current = navigation.revision
        if (Number.isFinite(Number(line))) controller.revealLine(Number(line))
      }, [tab.navigation, state.phase, state.tree, state.view])

      const retry = () => {
        try {
          if (typeof contentRef.current?.reload === 'function') contentRef.current.reload()
          else setState(previous => ({ ...previous, phase: 'loading', errorCode: '' }))
        } catch (_error) { /* host handles it */ }
      }
      const switchView = next => {
        if (next === 'tree' && state.tree === undefined) return
        setState(previous => ({ ...previous, view: next }))
        /* IDE mode: choosing Source/代码 enters editing directly; Tree stays a
         * rendered preview. */
        if (next === 'source' && editing !== true && state.formatView !== true && getSnapshot().features?.ideEdit === true) {
          ideAutoEditRef.current = false
          docEditOpen({ sessionId, tabId: tab.id, path, contentId: resourceAddress })
          setEditing(true)
        }
      }
      const useJson5 = () => {
        const api = jsonMomoaApi
        if (api === undefined) return
        const parsed = jsonPreviewParse(state.text, 'json5', api)
        if (parsed.ok !== true) return
        const nextExpanded = new Set(['$'])
        expandedRef.current = nextExpanded
        setExpanded(nextExpanded)
        setState(previous => ({
          ...previous, tree: parsed.tooLarge === true ? undefined : parsed.tree, tokens: parsed.tokens ?? [],
          parseError: parsed.error, baseView: 'tree', view: parsed.tooLarge === true ? 'source' : 'tree',
          fallbackAvailable: false, forceJson5: true, forceJson5Path: path, tooLargeTree: parsed.tooLarge === true,
          textPlain: false, formatView: false,
        }))
      }

      const formattedShown = state.view === 'source' && sourceDisplay.formatted === true
      const treeFoldable = state.tree !== undefined
        && state.tree.nodes.some(node => node.isContainer === true && node.children.length > 0)
      const treeFold = jsonPreviewTreeFoldState(state.tree, expanded)
      const sourceFoldable = sourceReady && sourceDisplay.foldRanges.length > 0
      const foldKnown = state.phase === 'ready' && (state.view === 'tree' ? treeFoldable : sourceFoldable && sourceFold !== null)
      const activeFold = state.view === 'tree' ? treeFold : sourceFold
      const canExpandAll = foldKnown && activeFold !== null && activeFold.canExpandAll === true
      const canCollapseAll = foldKnown && activeFold !== null && activeFold.canCollapseAll === true
      const foldDisabledTitle = jsonPreviewText('noFoldable')
      const formatDisabled = state.view !== 'source' || state.tree === undefined
      const editAvailable = state.phase === 'ready' || state.phase === 'empty'
      const beginEdit = () => {
        ideAutoEditRef.current = false
        docEditOpen({ sessionId, tabId: tab.id, path, contentId: resourceAddress })
        setCopyMenu(null)
        setEditing(true)
      }
      const finishEdit = () => {
        setEditing(false)
        try {
          if (typeof contentRef.current?.reload === 'function') contentRef.current.reload()
        } catch (_error) { /* host may be gone */ }
      }
      const toolbar = h('div', { style: jsonPreviewStyle.toolbar, role: 'toolbar', 'data-files-workbench-json-toolbar': '' },
        h('button', { type: 'button', style: state.tree === undefined ? jsonPreviewStyle.disabledButton : state.view === 'tree' ? jsonPreviewStyle.activeButton : jsonPreviewStyle.button, disabled: state.tree === undefined, 'data-files-workbench-json-tree-toggle': '', onClick: () => switchView('tree') }, jsonPreviewText('treeView')),
        h('button', { type: 'button', style: state.view === 'tree' ? jsonPreviewStyle.button : jsonPreviewStyle.activeButton, 'data-files-workbench-json-source-toggle': '', onClick: () => switchView('source') }, jsonPreviewText('sourceView')),
        h('button', {
          type: 'button', style: formatDisabled ? jsonPreviewStyle.disabledButton : formattedShown ? jsonPreviewStyle.activeButton : jsonPreviewStyle.button,
          disabled: formatDisabled, 'aria-pressed': formattedShown ? 'true' : 'false',
          title: jsonPreviewText('formatHint'), 'data-files-workbench-json-format': '',
          onClick: toggleFormatView,
        }, jsonPreviewText(formattedShown ? 'originalFormat' : 'formatView')),
        h('button', { type: 'button', style: canExpandAll ? jsonPreviewStyle.button : jsonPreviewStyle.disabledButton, disabled: !canExpandAll, title: canExpandAll ? '' : (foldKnown ? codeFoldText('unfoldAllDone') : foldDisabledTitle), 'data-files-workbench-json-expand-all': '', onClick: expandAll }, codeFoldText('unfoldAll')),
        h('button', { type: 'button', style: canCollapseAll ? jsonPreviewStyle.button : jsonPreviewStyle.disabledButton, disabled: !canCollapseAll, title: canCollapseAll ? '' : (foldKnown ? codeFoldText('foldAllDone') : foldDisabledTitle), 'data-files-workbench-json-collapse-all': '', onClick: collapseAll }, codeFoldText('foldAll')),
        h('button', { type: 'button', style: jsonPreviewStyle.button, 'data-files-workbench-json-copy-all': '', onClick: () => copyText(state.view === 'source' ? sourceDisplay.text : state.text, 'source') }, copyState === 'source' ? codeFoldText('copied') : codeFoldText('copyCode')),
        h('button', { type: 'button', style: editAvailable ? jsonPreviewStyle.button : jsonPreviewStyle.disabledButton, disabled: !editAvailable, 'data-files-workbench-edit-open': '', title: docEditText('edit'), onClick: editAvailable ? beginEdit : undefined }, docEditText('edit')))

      if (editing) {
        return h(DocumentEditorView, {
          sessionId, tabId: tab.id, path, contentId: resourceAddress,
          language: '', wrap: wrapEnabled, scrollportRef: props.scrollportRef, onExit: finishEdit,
          autoExitOnUnavailable: getSnapshot().features?.ideEdit === true,
        })
      }

      if (state.phase === 'loading') {
        return h('div', { ref: rootRef, style: jsonPreviewStyle.root, [JSON_PREVIEW_ROOT_ATTR]: '', [JSON_PREVIEW_STATE_ATTR]: 'loading' }, toolbar,
          h('div', { style: jsonPreviewStyle.status, role: 'status' }, codeFoldText('loading')))
      }
      if (state.phase === 'empty') {
        return h('div', { ref: rootRef, style: jsonPreviewStyle.root, [JSON_PREVIEW_ROOT_ATTR]: '', [JSON_PREVIEW_STATE_ATTR]: 'empty' }, toolbar,
          h('div', { style: jsonPreviewStyle.status, role: 'status' }, codeFoldText('empty')))
      }
      if (state.phase === 'error') {
        const tooLarge = state.errorCode === 'workspace-file/too-large'
        return h('div', { ref: rootRef, style: jsonPreviewStyle.root, [JSON_PREVIEW_ROOT_ATTR]: '', [JSON_PREVIEW_STATE_ATTR]: 'error' }, toolbar,
          h('div', { style: jsonPreviewStyle.status, role: 'status', 'data-files-workbench-json-error': state.errorCode },
            h('span', null, tooLarge ? codeFoldText('tooLarge') : codeFoldText('error')),
            h('button', { type: 'button', style: jsonPreviewStyle.retry, onClick: retry, 'data-files-workbench-json-retry': '' }, codeFoldText('retry')),
            tooLarge && getSnapshot().features?.segmentedPreview !== false
              ? h('button', { type: 'button', style: jsonPreviewStyle.retry, 'data-files-workbench-json-segmented': '', onClick: () => codeFoldOpenSegmented(resourceAddress, tab.id) }, largeText('button'))
              : null))
      }

      const visible = state.tree === undefined ? [] : jsonPreviewVisibleNodes(state.tree, expanded)
      const treeWarning = state.tooLargeTree === true ? jsonPreviewText('treeTooLarge') : state.textPlain === true ? (state.parserFailed === true ? codeFoldText('languageUnavailable') : codeFoldText('largeFile')) : ''
      const currentSearch = searchView
      const legacySourceRows = jsonPreviewSourceRows(state.text, state.tokens)
      const legacySourceView = h('div', {
        ref: scrollRef, style: jsonPreviewStyle.scroller, 'data-files-workbench-json-source': '',
      },
        h('div', { 'data-textpreview-plain': '', style: jsonPreviewStyle.plain },
          legacySourceRows.map(row => h('div', { key: row.line, style: { display: 'flex' } },
            h('span', { 'aria-hidden': 'true', style: { width: 42, flex: '0 0 42px', textAlign: 'right', paddingRight: 10, color: 'var(--dsw-alias-label-tertiary, inherit)', userSelect: 'none' } }, String(row.line)),
            h('div', { 'data-textpreview-line': row.line, style: { ...jsonPreviewStyle.plainRow, padding: 0, flex: '1 1 auto', minWidth: 0, ...(wrapEnabled ? { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } : {}) } },
              row.segments.map((segment, index) => h('span', {
                key: index, style: { color: JSON_TOKEN_COLORS[segment.cls] ?? 'inherit' },
              }, segment.text === '' ? '\u00a0' : segment.text)))))))
      const sourceView = h(JsonSourceEditor, {
        text: sourceDisplay.text,
        tokens: sourceDisplay.tokens,
        foldRanges: sourceDisplay.foldRanges,
        wrap: wrapEnabled,
        ariaLabel: jsonPreviewText('editorLabel'),
        editorKey: `${state.version}:${sourceDisplay.formatted ? 'formatted' : 'raw'}:${state.forceJson5 === true ? 'json5' : 'auto'}`,
        scrollportRef: props.scrollportRef,
        onReady: ready => {
          setSourceReady(ready)
          if (ready !== true) { setSourceFold(null); return }
          if (sourceControllerRef.current === undefined) return
          const navigation = tab.navigation
          if (navigation === undefined || navigation === null) return
          const line = navigation.params !== undefined && 'line' in navigation.params ? navigation.params.line : undefined
          if (line === undefined || navigation.revision === navigationRef.current) return
          navigationRef.current = navigation.revision
          if (Number.isFinite(Number(line))) sourceControllerRef.current.revealLine(Number(line))
        },
        onController: controller => { sourceControllerRef.current = controller },
        onFoldState: next => setSourceFold(next),
        fallback: legacySourceView,
      })
      const treeView = state.tree === undefined ? null : h('div', {
        ref: scrollRef, style: jsonPreviewStyle.scroller, 'data-files-workbench-json-scroll': '',
      },
        h('div', {
          role: 'tree', 'aria-label': jsonPreviewText('treeLabel'), 'data-files-workbench-json': '', ref: treeRef,
          style: jsonPreviewStyle.tree,
        }, visible.map(node => h(JsonTreeRow, {
          key: node.id, node, expanded, wrap: wrapEnabled,
          onToggle: toggleNode,
          onCopyMenu: (node, event) => {
            const rect = event.currentTarget.getBoundingClientRect()
            setCopyMenu({ nodeId: node.id, x: Math.max(8, Math.min(rect.left, window.innerWidth - 220)), y: rect.bottom + 4 })
          },
          copyState, selected: currentSearch.current === node.id,
          searchHit: currentSearch.ids.has(node.id), searchCurrent: currentSearch.current === node.id,
          searchRanges: currentSearch.ranges?.get(node.id),
        }))))

      const copyMenuNode = copyMenu === null ? null : ReactDOM.createPortal(
        h('div', {
          role: 'menu', 'data-files-workbench-json-copy-menu': '', style: {
            position: 'fixed', left: copyMenu.x, top: copyMenu.y, zIndex: 1000, minWidth: 190,
            padding: 4, borderRadius: 'var(--dsw-radius-sm, 6px)', border: '1px solid var(--dsw-alias-border-l2, transparent)',
            background: 'var(--dsw-alias-bg-layer-3, var(--dsw-alias-bg-base, #fff))',
            color: 'var(--dsw-alias-label-primary, inherit)', boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
          },
        },
          [
            ['value', jsonPreviewText('copyValue')],
            ['json', jsonPreviewText('copyJson')],
            ['pretty', jsonPreviewText('copyPretty')],
            ['path', jsonPreviewText('copyPath')],
          ].map(([action, label]) => h('button', {
            key: action, type: 'button', role: 'menuitem',
            style: { display: 'block', width: '100%', textAlign: 'left', padding: '6px 10px', border: 'none', background: 'transparent', color: 'inherit', font: 'inherit', fontSize: 12, cursor: 'pointer', borderRadius: 'var(--dsw-radius-sm, 4px)' },
            'data-files-workbench-json-copy-action': action,
            onClick: () => copyNodeAction(copyMenu.nodeId, action),
          }, label))), document.body)

      return h('div', {
        ref: rootRef, style: jsonPreviewStyle.root,
        [JSON_PREVIEW_ROOT_ATTR]: '', [JSON_PREVIEW_STATE_ATTR]: state.phase,
        'data-files-workbench-json-view': state.view, 'data-files-workbench-json-path': path,
        'data-files-workbench-json-wrap': wrapEnabled ? 'on' : 'off',
      },
        toolbar,
        state.parseError !== undefined
          ? h('div', { style: jsonPreviewStyle.banner, role: 'alert', 'data-files-workbench-json-parse-error': `${state.parseError.line}:${state.parseError.column}` },
            jsonPreviewText('parseError', { line: state.parseError.line, column: state.parseError.column }),
            state.fallbackAvailable !== true ? null : h('button', {
              type: 'button', style: { ...jsonPreviewStyle.retry, marginLeft: 8 }, 'data-files-workbench-json-fallback-json5': '',
              onClick: useJson5,
            }, jsonPreviewText('fallbackJson5')))
          : null,
        treeWarning !== '' ? h('div', { style: jsonPreviewStyle.banner, role: 'status' }, treeWarning) : null,
        formattedShown ? h('div', { style: jsonPreviewStyle.banner, role: 'status', 'data-files-workbench-json-formatted-banner': '' }, jsonPreviewText('formattedNotice')) : null,
        state.view === 'tree' && state.tree !== undefined ? treeView : sourceView,
        copyMenuNode)
    }
