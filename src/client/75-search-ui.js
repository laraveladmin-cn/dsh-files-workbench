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
          if (context.kind === 'codefold') return codeFoldSearchCompute(context, query, caseSensitive)
          if (context.kind === 'json') return jsonSearchCompute(context, query, caseSensitive)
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
          if (context.kind === 'codefold') {
            codeFoldSearchApply(context, index)
            return
          }
          if (context.kind === 'json') {
            jsonSearchApply(context, index)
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
          if (context.kind === 'codefold') {
            codeFoldSearchJump(context, index)
            return
          }
          if (context.kind === 'json') {
            jsonSearchJump(context, index)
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

        /** The open-tab entry behind one preview tab, if it still exists. */
        function searchTabEntryOf(tabId) {
          try {
            if (typeof tabId !== 'string' || tabId === '') return undefined
            return ctx.sidebarRight.openTabs.getSnapshot().find(item => item.tabId === tabId)
          } catch (_error) {
            return undefined
          }
        }

        /* Tabs that own an open search, captured when the bar opens — not when
         * a query is first typed. Closing such a tab (or replacing its file in
         * place) closes the bar even when the query is still empty. */
        const searchTabs = new Map()

        /**
         * Drop closed tabs and in-place file swaps (FR-22, AC-104 ①). Runs on
         * every openTabs change, and the overlay polls it as well.
         * @returns true when the active search was closed.
         */
        function searchSyncSessions() {
          let closed = false
          try {
            const tabs = ctx.sidebarRight.openTabs.getSnapshot()
            for (const [tabId, entry] of [...searchTabs]) {
              const tab = tabs.find(item => item.tabId === tabId)
              const sameFile = tab !== undefined
                && (entry.contentId === undefined || tab.contentId === entry.contentId)
              if (sameFile) continue
              searchTabs.delete(tabId)
              searchQueries.delete(tabId)
              if (searchContext !== undefined && searchContext.tabId === tabId) {
                searchClose()
                closed = true
              }
            }
          } catch (_error) {
            /* The sidebar is not ready; the next tick retries. */
          }
          return closed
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
            searchQueries.set(context.tabId, { query, caseSensitive })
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
          if (tabId !== undefined) {
            const entry = searchTabEntryOf(tabId)
            searchTabs.set(tabId, { contentId: entry === undefined ? undefined : entry.contentId })
          }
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
            /* Editing mode: CodeMirror's contenteditable is a text target, but
             * the host has no find shortcut inside it. Let the plugin search
             * own Cmd/Ctrl+F here (searchClassify reads the doc-edit root as a
             * codefold controller) instead of falling through to browser find. */
            const inEditor = target instanceof Element && target.closest('[data-files-workbench-doc-edit]') !== null
            if (inBar !== true && inEditor !== true && searchIsTextTarget(target)) return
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
