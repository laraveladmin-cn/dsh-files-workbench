        /* ------------------------------------------------------ preview search UI */

        /* The search bar and its wiring (DOC-12 FR-21/FR-22/FR-23): one floating
         * bar over the active preview body, a per-tab query memory, and the
         * keyboard entry. The bar is plugin-owned UI rendered in the shell
         * overlay; it never enters a host node. Segmented previews delegate
         * their matching to 75-search-scan.js; everything else searches DOM the
         * host already rendered. */

        /** One string from the preview search's own 19-locale table. */
        function searchText(key, vars) {
          const table = SEARCH_STRINGS[navActiveLocale()] ?? SEARCH_STRINGS.en
          const template = table[key] ?? SEARCH_STRINGS.en[key] ?? key
          if (vars === undefined || vars === null) return template
          return template.replace(/\{(\w+)\}/g, (match, name) => {
            const value = vars[name]
            return value === undefined || value === null ? match : String(value)
          })
        }

        /* The bar's render state: one visible bar, mirroring the open context. */
        let searchState = {
          open: false,
          tabId: undefined,
          kind: undefined,
          query: '',
          caseSensitive: false,
          count: 0,
          index: -1,
          capped: false,
          scanning: false,
          scanCount: 0,
          scanPercent: 0,
        }
        const searchListeners = new Set()

        function searchSnapshot() { return searchState }

        function searchSubscribe(listener) {
          searchListeners.add(listener)
          return () => { searchListeners.delete(listener) }
        }

        function searchPublish(next) {
          searchState = next
          for (const listener of [...searchListeners]) listener()
        }

        function useSearchState() {
          return React.useSyncExternalStore(searchSubscribe, searchSnapshot, searchSnapshot)
        }

        /* The open search's source of truth: where it reads and what it found. */
        let searchContext = undefined
        /* Per-tab query memory (FR-22: tabs are independent, dropped with the tab). */
        const searchQueries = new Map()
        /** The control that opened the bar, for the Esc focus return (FR-21). */
        let searchInvoker = null
        /** The bar's input node, focused by the keyboard entry. */
        let searchInputEl = null
        /** The query whose cap was last announced, so the toast fires once. */
        let searchCappedAnnounced = ''

        function searchBarIsOpen() {
          return searchState.open === true
        }

        /** Whether a key event targets a text-entry control we must not steal. */
        function searchIsTextTarget(target) {
          if (!(target instanceof Element)) return false
          const tag = target.tagName
          return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable === true
        }

        /* ------------------------------------------------------------ matching */

        /**
         * Run one query over a context (FR-22 bounded by SEARCH_MAX_MATCHES).
         * Line-anchored kinds produce per-row descriptors; rendered kinds walk
         * their text map once; segmented previews delegate to the scan.
         * @returns `{ matches, capped }` (segmented returns its partial view).
         */
        function searchCompute(context, query, caseSensitive) {
          if (query === '') return { matches: [], capped: false }
          if (context.kind === 'segmented') return searchSegmentedCompute(context, query, caseSensitive)
          const limit = SEARCH_MAX_MATCHES
          if (context.kind === 'code' || context.kind === 'plain') {
            const rows = searchLineRows(context.body, context.kind)
            context.rows = rows
            const matches = []
            let capped = false
            for (let index = 0; index < rows.length && matches.length < limit; index += 1) {
              const found = searchFindMatches(rows[index].text, query, caseSensitive, limit - matches.length)
              for (const hit of found) {
                if (matches.length >= limit) { capped = true; break }
                matches.push({ row: index, start: hit.start, end: hit.end, line: rows[index].line })
              }
            }
            return { matches, capped }
          }
          /* markdown / pdf: one rendered text map (FR-24 cross-node hits). */
          const map = searchTextMap(context.body)
          context.map = map
          const found = searchFindMatches(map.text, query, caseSensitive, limit + 1)
          const capped = found.length > limit
          return { matches: capped ? found.slice(0, limit) : found, capped }
        }

        /** The DOM Range one match covers, or undefined when the DOM moved. */
        function searchRangeOf(context, match) {
          try {
            if (match.row !== undefined && context.rows !== undefined) {
              const row = context.rows[match.row]
              return row === undefined ? undefined : navRangeForWord(row.el, match.start, match.end)
            }
            if (context.map !== undefined) return searchRangeForMap(context.map, match.start, match.end)
          } catch (_error) {
            /* A renderer rebuilt between the match and the paint. */
          }
          return undefined
        }

        /** Paint every match plus the emphasized current one (FR-22). */
        function searchApplyHighlights(context, index) {
          if (context === undefined) return
          if (context.kind === 'segmented') {
            searchSegmentedApply(context, index)
            return
          }
          const matches = context.matches ?? []
          const ranges = []
          for (const match of matches) {
            const range = searchRangeOf(context, match)
            if (range !== undefined) ranges.push(range)
          }
          const current = index >= 0 && index < matches.length ? searchRangeOf(context, matches[index]) : undefined
          searchHighlightSet(ranges, current ?? null)
        }

        /** Scroll to one match and repaint it as current. */
        function searchJumpTo(context, index) {
          if (context === undefined || index < 0) return
          const match = (context.matches ?? [])[index]
          if (match === undefined) return
          if (context.kind === 'segmented') {
            searchSegmentedJump(context, index)
            return
          }
          if (match.row !== undefined && context.rows !== undefined) {
            const row = context.rows[match.row]
            if (row !== undefined) searchScrollIntoView(row.el)
          } else {
            const range = searchRangeOf(context, match)
            const node = range === undefined ? undefined : range.startContainer
            const element = node === undefined ? null : (node.nodeType === 3 ? node.parentElement : node)
            searchScrollIntoView(element)
          }
          searchApplyHighlights(context, index)
        }

        /* ---------------------------------------------------------- sessions */

        /** The tab's remembered query, if the tab still shows the same file. */
        function searchQueryOf(tabId) {
          return searchQueries.get(tabId)
        }

        /** Drop closed tabs and in-place file swaps (FR-22, AC-104 ①). */
        function searchSyncSessions() {
          try {
            const tabs = ctx.sidebarRight.openTabs.getSnapshot()
            for (const [tabId, entry] of [...searchQueries]) {
              const tab = tabs.find(item => item.tabId === tabId)
              if (tab === undefined || tab.contentId !== entry.contentId) {
                searchQueries.delete(tabId)
                if (searchContext !== undefined && searchContext.tabId === tabId) searchClose()
              }
            }
          } catch (_error) {
            /* The sidebar is not ready; the next tick retries. */
          }
        }

        /** Close the bar without returning focus (teardown paths). */
        function searchCloseQuiet() {
          if (searchDebounceTimer !== 0) {
            clearTimeout(searchDebounceTimer)
            searchDebounceTimer = 0
          }
          if (searchContext !== undefined && searchContext.kind === 'segmented') searchSegmentedStop(searchContext)
          searchContext = undefined
          searchHighlightClear()
          searchPublish({ ...searchState, open: false, tabId: undefined, kind: undefined, count: 0, index: -1, capped: false, scanning: false })
        }

        /** Close the bar, clear everything (FR-22), return focus (FR-21). */
        function searchClose() {
          const invoker = searchInvoker
          searchInvoker = null
          searchCloseQuiet()
          try {
            if (invoker !== null && typeof invoker.focus === 'function') invoker.focus()
          } catch (_error) {
            /* The invoker left the DOM with the tab. */
          }
        }

        /** Recompute the open search for a fresh query (debounced by the bar). */
        function searchRefresh(query, caseSensitive) {
          const context = searchContext
          if (context === undefined) return
          if (context.tabId !== undefined) {
            searchQueries.set(context.tabId, {
              query,
              caseSensitive,
              contentId: searchQueries.get(context.tabId)?.contentId ?? '',
            })
          }
          if (query === '') {
            searchHighlightClear()
            searchPublish({ ...searchState, query: '', caseSensitive, count: 0, index: -1, capped: false, scanning: false })
            return
          }
          if (context.kind !== 'segmented') {
            /* A rebuilt renderer invalidates the search (AC-104 ②). */
            if (context.body !== undefined && context.body.isConnected !== true) {
              searchClose()
              return
            }
          }
          const outcome = searchCompute(context, query, caseSensitive)
          const matches = outcome.matches
          context.matches = matches
          const index = matches.length > 0 ? 0 : -1
          searchPublish({
            ...searchState,
            query,
            caseSensitive,
            count: matches.length,
            index,
            capped: outcome.capped === true,
            scanning: context.kind === 'segmented' && outcome.done !== true,
            scanCount: matches.length,
            scanPercent: outcome.percent ?? 0,
          })
          if (outcome.capped === true && searchCappedAnnounced !== query) {
            searchCappedAnnounced = query
            navShowToast(searchText('capped', { max: SEARCH_MAX_MATCHES }))
          }
          searchApplyHighlights(context, index)
          if (index === 0) searchJumpTo(context, 0)
        }

        /** Move the current match (FR-21 wrap-around). */
        function searchStep(direction) {
          const context = searchContext
          if (context === undefined || searchState.count === 0) return
          const index = searchNextIndex(searchState.count, searchState.index, direction)
          if (index < 0) return
          searchPublish({ ...searchState, index })
          searchJumpTo(context, index)
        }

        /* ------------------------------------------------------------- opening */

        /** The visible preview a keyboard open should target (FR-21 scope). */
        function searchActivePreview() {
          try {
            let focused = undefined
            let searchable = undefined
            let unsupported = undefined
            for (const node of document.querySelectorAll(NAV_TAB)) {
              if (searchIsPreviewBodyNode(node) !== true) continue
              if (node.getClientRects().length === 0) continue
              const classified = searchClassify(node)
              if (classified.kind === 'none') continue
              const candidate = { node, classified }
              if (node.contains(document.activeElement)) focused = candidate
              else if (classified.kind === 'textual') unsupported = candidate
              else searchable = candidate
            }
            return focused ?? searchable ?? unsupported
          } catch (_error) {
            return undefined
          }
        }

        /**
         * Open or refresh the bar for one preview (FR-23 entries and FR-21).
         * @param target - `{ node, classified }` from the caller, or undefined.
         * @param invoker - the control to return focus to on Esc.
         */
        function searchOpen(target, invoker) {
          if (target === undefined || target === null) return
          const { node, classified } = target
          if (classified.kind === 'textual' || classified.kind === 'none') {
            navShowToast(searchText(classified.hint === true ? 'unsupportedTextual' : 'unsupported'))
            return
          }
          const tabId = node.getAttribute?.('data-sidebar-right-tab') ?? undefined
          if (searchState.open === true && searchContext !== undefined && searchContext.node === node) {
            /* Already open on this preview: refocus and select (FR-21). */
            if (searchInputEl !== null) {
              try {
                searchInputEl.focus()
                searchInputEl.select()
              } catch (_error) { /* the bar is rebuilding */ }
            }
            return
          }
          /* A different preview replaces the context: stop the previous scan
           * and any pending debounced query first (AC-100 / FR-25). */
          if (searchDebounceTimer !== 0) {
            clearTimeout(searchDebounceTimer)
            searchDebounceTimer = 0
          }
          if (searchContext !== undefined && searchContext.kind === 'segmented') searchSegmentedStop(searchContext)
          searchInvoker = invoker ?? null
          const memory = tabId === undefined ? undefined : searchQueries.get(tabId)
          const query = memory?.query ?? ''
          searchContext = {
            tabId,
            kind: classified.kind,
            body: classified.body,
            node,
            rows: undefined,
            map: undefined,
          }
          searchCappedAnnounced = ''
          searchPublish({
            ...searchState,
            open: true,
            tabId,
            kind: classified.kind,
            query,
            caseSensitive: memory?.caseSensitive === true,
            count: 0,
            index: -1,
            capped: false,
            scanning: false,
          })
          if (query !== '') searchRefresh(query, memory?.caseSensitive === true)
          else if (searchInputEl !== null) {
            try { searchInputEl.focus() } catch (_error) { /* mount race */ }
          }
        }

        /** Toggle the bar for one preview body (header icon / segmented button). */
        function searchToggle(target, invoker) {
          if (searchState.open === true && searchContext !== undefined && target !== undefined && searchContext.node === target.node) {
            searchClose()
            return
          }
          searchOpen(target, invoker)
        }

        /** Build the open target for a header control inside a tab body. */
        function searchTargetForNode(node) {
          if (node === undefined || node === null) return undefined
          return { node, classified: searchClassify(node) }
        }

        /* -------------------------------------------------------------- inputs */

        /** Focus and select the bar input (repeated hotkey presses, FR-21). */
        function searchFocusInput() {
          if (searchInputEl === null) return
          try {
            searchInputEl.focus()
            searchInputEl.select()
          } catch (_error) {
            /* The bar is rebuilding this tick. */
          }
        }

        /** The window-level keyboard entry (installed by installSearchFeature). */
        function searchOnKeyDown(event) {
          if (event.isComposing === true) return
          const mod = navIsMac() === true ? event.metaKey === true : event.ctrlKey === true
          const fallbackMod = event.ctrlKey === true && event.shiftKey === true
          const key = typeof event.key === 'string' ? event.key : ''
          if (key.toLowerCase() === 'f' && (mod === true || fallbackMod === true)) {
            const target = event.target
            const inBar = target instanceof Element && target.closest('[data-files-workbench-search]') !== null
            if (inBar !== true && searchIsTextTarget(target)) return
            event.preventDefault()
            event.stopPropagation()
            if (searchState.open === true) {
              searchFocusInput()
              return
            }
            searchOpen(searchActivePreview(), null)
            return
          }
          if (key === 'F3' && searchState.open === true) {
            event.preventDefault()
            searchStep(event.shiftKey === true ? -1 : 1)
            return
          }
          if (key === 'Escape' && searchState.open === true) {
            /* First in the Esc layer (FR-21): nothing else may close first. The
             * support dialog listens on this same window node, where
             * stopPropagation does not help — stop the immediate listeners. */
            event.preventDefault()
            event.stopPropagation()
            event.stopImmediatePropagation()
            searchClose()
          }
        }

        /**
         * Install the keyboard entry and the session GC behind the
         * `previewSearch` switch (FR-26: off removes the listener and the bar).
         * @returns the disposer.
         */
        function installSearchFeature() {
          let cleanup = undefined
          let active = false
          const sync = () => {
            const want = getSnapshot().features?.previewSearch !== false
            if (want === active) return
            active = want
            if (want) {
              window.addEventListener('keydown', searchOnKeyDown, true)
              cleanup = () => window.removeEventListener('keydown', searchOnKeyDown, true)
              return
            }
            if (cleanup !== undefined) cleanup()
            cleanup = undefined
            searchClose()
          }
          const off = subscribe(sync)
          sync()
          let offTabs
          try {
            offTabs = ctx.sidebarRight.openTabs.subscribe(searchSyncSessions)
          } catch (_error) {
            offTabs = () => {}
          }
          return () => {
            off()
            offTabs()
            if (cleanup !== undefined) cleanup()
            searchClose()
          }
        }

        /** The debounce timer shared by the bar's input. */
        let searchDebounceTimer = 0

        /** Run a query after the input settles (FR-22 debounce). */
        function searchScheduleRefresh(query, caseSensitive) {
          if (searchDebounceTimer !== 0) clearTimeout(searchDebounceTimer)
          searchDebounceTimer = setTimeout(() => {
            searchDebounceTimer = 0
            searchRefresh(query, caseSensitive)
          }, SEARCH_DEBOUNCE_MS)
        }

        /**
         * The floating search bar (FR-22), modelled on the usual editor find
         * widget: one compact row anchored to the content viewport's top-right
         * — input, counter, previous/next, case switch, close.
         */
        function SearchOverlay() {
          const view = useSearchState()
          const rootRef = React.useRef(null)
          const inputRef = React.useRef(null)
          const composingRef = React.useRef(false)

          React.useEffect(() => {
            searchInputEl = inputRef.current
            return () => {
              if (searchInputEl === inputRef.current) searchInputEl = null
            }
          })

          React.useEffect(() => {
            if (view.open !== true) return undefined
            const focusInput = () => {
              const input = inputRef.current
              if (input === null) return
              try {
                input.focus()
                input.select()
              } catch (_error) {
                /* A remount in the same tick. */
              }
            }
            focusInput()
            /* Anchor the bar to the CONTENT, not to the tab wrapper: its top
             * edge lines up with the content's top edge and its right edge
             * with the content's right edge. The width follows the pane (the
             * splitter can be dragged at any time), and the bar stays visible
             * while the content scrolls. */
            let resizeObserver = null
            const contentOf = () => {
              if (searchContext === undefined) return null
              return searchContext.kind === 'segmented'
                ? (searchContext.body?.querySelector('[data-files-workbench-large-scroll]') ?? searchContext.body)
                : searchContext.body
            }
            const layout = () => {
              const root = rootRef.current
              const content = contentOf()
              if (root === null || content === undefined || content === null) return
              if (content.isConnected !== true) return
              const contentRect = content.getBoundingClientRect()
              const viewport = searchViewportOf(content)
              const viewRect = viewport.getBoundingClientRect()
              const viewTop = Math.max(viewRect.top, 0)
              const viewLeft = Math.max(viewRect.left, 0)
              const viewRight = Math.min(viewRect.right, window.innerWidth || viewRect.right)
              const contentWidth = Math.min(contentRect.width, viewRight - viewLeft)
              if (!(contentWidth > 0)) return
              /* Keep a visible margin from the pane's right edge (scrollbar,
               * rounded corner): the bar must never sit flush against it. */
              const EDGE_INSET = 24
              /* Responsive: the bar never exceeds the content width, and it
               * keeps a sane minimum on a narrow split. */
              const width = Math.max(200, Math.min(420, contentWidth - EDGE_INSET - 8))
              const contentRight = Math.min(contentRect.right, viewRight)
              /* Never cover the header row that carries the search trigger
               * icon: the copy/search group sits at the right end of that row,
               * so the bar starts below it. */
              const pane = content.closest(NAV_PANE)
              const headerNode = (pane ?? document).querySelector('[data-files-workbench-search-action]')
              const headerRect = headerNode === null || headerNode === undefined ? null : headerNode.getBoundingClientRect()
              const headerBottom = headerRect !== null && headerRect.height > 0 && headerRect.bottom > 0
                ? headerRect.bottom
                : 0
              /* Top: below the header row and level with the content's top
               * edge while it is visible; once the content scrolls up, stick
               * to the viewport top so the bar stays reachable. */
              const topAnchor = Math.max(
                viewTop + 8,
                Math.min(contentRect.top, viewRect.bottom - 80) + 8,
                headerBottom + 8,
              )
              root.style.width = width + 'px'
              root.style.left = Math.max(viewLeft + 8, contentRight - EDGE_INSET - width) + 'px'
              root.style.top = Math.max(8, topAnchor) + 'px'
            }
            const watch = node => {
              if (resizeObserver === null || node === null || node === undefined) return
              try {
                resizeObserver.observe(node)
              } catch (_error) {
                /* A detached node stops observing on its own. */
              }
            }
            if (typeof ResizeObserver === 'function') {
              resizeObserver = new ResizeObserver(() => layout())
              watch(contentOf())
              watch(searchViewportOf(contentOf()))
              watch(document.documentElement)
            }
            layout()
            window.addEventListener('scroll', layout, true)
            window.addEventListener('resize', layout)
            return () => {
              window.removeEventListener('scroll', layout, true)
              window.removeEventListener('resize', layout)
              if (resizeObserver !== null) resizeObserver.disconnect()
            }
          }, [view.open, view.tabId])

          if (view.open !== true) return null
          const translate = searchText
          const counter = view.count === 0
            ? '0 / 0'
            : (view.capped === true ? String(SEARCH_MAX_MATCHES) + ' +' : (view.index + 1) + ' / ' + view.count)
          const commit = (query, caseSensitive) => {
            if (composingRef.current === true) return
            searchScheduleRefresh(query, caseSensitive)
          }
          const button = (label, onClick, active, content) => h('button', {
            type: 'button',
            title: label,
            'aria-label': label,
            'aria-pressed': active === true ? 'true' : 'false',
            style: {
              ...searchBarStyle.button,
              ...(active === true ? searchBarStyle.buttonActive : null),
            },
            onMouseDown: event => event.preventDefault(),
            onClick,
          }, content)

          return h('div', {
            ref: rootRef,
            role: 'search',
            'aria-label': translate('label'),
            'data-files-workbench-search': '',
            style: searchBarStyle.root,
            dir: 'auto',
          },
          h('div', { style: searchBarStyle.row },
            h('input', {
              ref: inputRef,
              type: 'text',
              dir: 'auto',
              value: view.query,
              placeholder: translate('placeholder'),
              'aria-label': translate('label'),
              style: searchBarStyle.input,
              'data-files-workbench-search-input': '',
              onCompositionStart: () => { composingRef.current = true },
              onCompositionEnd: event => {
                composingRef.current = false
                searchRefresh(event.currentTarget.value, view.caseSensitive)
              },
              onChange: event => {
                const value = event.currentTarget.value
                searchPublish({ ...searchState, query: value })
                commit(value, view.caseSensitive)
              },
              onKeyDown: event => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  searchStep(event.shiftKey === true ? -1 : 1)
                  return
                }
                /* Belt and braces for the Esc layer: close even if a host
                 * handler swallowed the window-level event first. */
                if (event.key === 'Escape') {
                  event.preventDefault()
                  event.stopPropagation()
                  searchClose()
                }
              },
            }),
            h('span', {
              style: searchBarStyle.counter,
              'data-files-workbench-search-count': '',
            }, counter),
            button(translate('prev'), () => searchStep(-1), false, '‹'),
            button(translate('next'), () => searchStep(1), false, '›'),
            button(translate('caseSensitive'), () => {
              const next = view.caseSensitive !== true
              searchPublish({ ...searchState, caseSensitive: next })
              searchRefresh(view.query, next)
            }, view.caseSensitive === true, 'Aa'),
            button(translate('close'), () => searchClose(), false, '×')),
          view.kind === 'segmented' && view.scanning === true
            ? h('div', {
              style: searchBarStyle.progress,
              'data-files-workbench-search-progress': '',
            },
            h('span', null, translate('scanning', { percent: view.scanPercent, count: view.scanCount })),
            h('button', {
              type: 'button',
              style: searchBarStyle.button,
              onClick: () => { if (searchContext !== undefined) searchSegmentedStop(searchContext) },
            }, translate('scanCancel')))
            : null)
        }

        /* The bar's inline styles; theme tokens with the same fallbacks the
         * other floating surfaces use, no hard-coded palette beyond fallbacks. */
        const searchBarStyle = {
          root: {
            position: 'fixed',
            zIndex: 950,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            padding: '5px 6px',
            borderRadius: 8,
            border: '1px solid ' + COLORS.border,
            background: COLORS.elevated,
            color: COLORS.text,
            boxShadow: '0 10px 30px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.10)',
            fontSize: 13,
            /* The shell overlay is pointer-events: none; a floating control
             * must opt back in or nothing inside it can be clicked. */
            pointerEvents: 'auto',
          },
          row: {
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            flexWrap: 'nowrap',
            minWidth: 0,
          },
          input: {
            flex: '1 1 auto',
            minWidth: 0,
            height: 26,
            boxSizing: 'border-box',
            border: '1px solid ' + COLORS.border,
            borderRadius: 6,
            background: 'transparent',
            color: COLORS.text,
            padding: '0 6px',
            font: 'inherit',
            fontSize: 13,
            outline: 'none',
          },
          counter: {
            flex: '0 0 auto',
            minWidth: 40,
            textAlign: 'right',
            color: COLORS.muted,
            whiteSpace: 'nowrap',
            fontVariantNumeric: 'tabular-nums',
            fontSize: 12,
          },
          button: {
            flex: '0 0 auto',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 24,
            height: 24,
            padding: 0,
            borderRadius: 6,
            border: '1px solid transparent',
            background: 'transparent',
            color: COLORS.muted,
            cursor: 'pointer',
            font: 'inherit',
            fontSize: 13,
            lineHeight: 1,
          },
          buttonActive: {
            border: '1px solid ' + COLORS.accent,
            color: COLORS.accent,
            background: COLORS.active,
          },
          progress: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 6,
            color: COLORS.muted,
            fontSize: 12,
          },
        }

