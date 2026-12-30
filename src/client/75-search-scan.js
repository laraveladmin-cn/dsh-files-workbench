        /* --------------------------------------------------- segmented preview scan */

        /* FR-25: a background scan over the segmented reader's file. It walks
         * the SAME byte windows the viewer itself plans (so a jump lands on a
         * window whose rows contain the match), one request in flight, no
         * window text kept after it is fed, hits bounded to
         * SEARCH_MAX_MATCHES with metadata + context only, and page reads win
         * the shared pipe (Q-37): the scan waits while the viewer is loading. */

        /** Windows per scan request; matches the viewer's own window. */
        const SEARCH_SCAN_WINDOW = LARGE_PREVIEW_MAX_BYTES
        /** The viewer's row caps — the scan cuts windows exactly like the plan. */
        const SEARCH_SCAN_MAX_ROWS = LARGE_PREVIEW_MAX_ROWS
        const SEARCH_SCAN_MAX_CHARS = LARGE_PREVIEW_MAX_CHARS
        /** How long the scan yields while a page read is in flight (Q-37). */
        const SEARCH_SCAN_YIELD_MS = 120

        /* Per-tab hooks the segmented viewer registers (75-large-preview.js). */
        const searchSegmentedViews = new Map()

        /**
         * Register the viewer hooks for one segmented tab.
         * @param tabId - the tab the hooks belong to.
         * @param hooks - `{ busy(): boolean, jumpToByte(offset), window(): { byteStart, rows } }`.
         * @returns the disposer.
         */
        function searchSegmentedTrack(tabId, hooks) {
          if (typeof tabId !== 'string' || tabId === '') return () => {}
          searchSegmentedViews.set(tabId, hooks)
          return () => {
            if (searchSegmentedViews.get(tabId) === hooks) searchSegmentedViews.delete(tabId)
          }
        }

        /** Whether the viewer is loading a page right now (Q-37 priority). */
        function searchSegmentedViewerBusy(tabId) {
          const hooks = tabId === undefined ? undefined : searchSegmentedViews.get(tabId)
          try {
            return hooks !== undefined && typeof hooks.busy === 'function' && hooks.busy() === true
          } catch (_error) {
            return false
          }
        }

        /** Resolve the file a segmented context reads. */
        function searchSegmentedSourceOf(context) {
          try {
            if (context.source !== undefined) return context.source
            const tabs = ctx.sidebarRight.openTabs.getSnapshot()
            const tab = tabs.find(item => item.tabId === context.tabId)
            if (tab === undefined || typeof tab.contentId !== 'string') return undefined
            const sessionId = navAddressSessionOf(tab.contentId, FILE_PREFIX) ?? tab.sessionId
            const path = navAddressPathOf(tab.contentId, FILE_PREFIX)
            if (typeof sessionId !== 'string' || typeof path !== 'string' || path === '') return undefined
            return { sessionId, path, address: tab.contentId, hostId: navAddressHostOf(tab.contentId, FILE_PREFIX) }
          } catch (_error) {
            return undefined
          }
        }

        /** Publish the scan's partial view into the bar (FR-25 progress). */
        function searchSegmentedProgress(scan) {
          const context = scan.context
          if (scan.stopped === true || context.scan !== scan) return
          /* The navigation table carries each hit's window record; the pure
           * state only counts. */
          const matches = scan.matches
          const total = scan.total
          const percent = typeof total === 'number' && total > 0
            ? Math.min(100, Math.floor((scan.offset / total) * 100))
            : 0
          /* A first batch keeps the bar usable while the scan continues. */
          searchPublish({
            ...searchState,
            count: matches.length,
            index: searchState.index >= matches.length ? -1 : searchState.index,
            capped: scan.state.capped === true,
            scanning: scan.state.capped !== true && scan.done !== true,
            scanCount: matches.length,
            scanPercent: percent,
          })
          context.matches = matches
          context.records = scan.records
          if (scan.state.capped === true && scan.announced !== true) {
            scan.announced = true
            navShowToast(searchText('capped', { max: SEARCH_MAX_MATCHES }))
          }
          if (scan.done === true) {
            searchPublish({ ...searchState, scanning: false })
          }
        }

        /** Run one scan step: read the next window and feed the pure state. */
        function searchSegmentedLoop(scan) {
          const context = scan.context
          const source = searchSegmentedSourceOf(context)
          if (source === undefined) {
            searchSegmentedStop(context)
            return
          }
          const step = () => {
            if (scan.stopped === true || context.scan !== scan) return
            if (searchSegmentedViewerBusy(context.tabId) === true) {
              scan.timer = setTimeout(step, SEARCH_SCAN_YIELD_MS)
              return
            }
            const controller = new AbortController()
            scan.controller = controller
            const timer = setTimeout(() => { try { controller.abort() } catch (_error) { /* gone */ } }, LARGE_PREVIEW_TIMEOUT_MS)
            const hostId = source.hostId ?? (typeof source.address === 'string'
              ? navAddressHostOf(source.address, FILE_PREFIX)
              : undefined)
            const attempt = length => largeReadWindow(source.sessionId, source.path, scan.offset, length, controller.signal, hostId).catch(error => {
              if (error !== null && typeof error === 'object'
                && error.code === 'workspace-file/too-large'
                && length > LARGE_PREVIEW_MIN_BYTES) {
                const limit = error.details === undefined ? undefined : Number(error.details.limit)
                const next = Number.isFinite(limit) && limit > LARGE_PREVIEW_MIN_BYTES
                  ? Math.min(length, Math.max(LARGE_PREVIEW_MIN_BYTES, Math.floor(limit / 2)))
                  : Math.max(LARGE_PREVIEW_MIN_BYTES, Math.floor(length / 2))
                scan.window = next
                return attempt(next)
              }
              throw error
            })
            attempt(scan.window).then(result => {
              clearTimeout(timer)
              if (scan.stopped === true || context.scan !== scan) return
              const data = result === undefined || result === null ? undefined : result.data
              if (!(data instanceof Uint8Array)) {
                searchSegmentedStop(context)
                return
              }
              if (typeof result.bytes === 'number' && Number.isFinite(result.bytes)) scan.total = result.bytes
              if (typeof result.version === 'string' && scan.version !== undefined && scan.version !== result.version) {
                navShowToast(searchText('changed'))
                searchSegmentedStop(context)
                return
              }
              if (typeof result.version === 'string') scan.version = result.version
              const plan = largeSegmentPlan({
                bytes: data,
                offset: scan.offset,
                hostEof: result.eof === true,
                lineBase: null,
                startsMidLine: true,
                maxBytes: scan.window,
                maxRows: SEARCH_SCAN_MAX_ROWS,
                maxChars: SEARCH_SCAN_MAX_CHARS,
              })
              const before = scan.state.matches.length
              scan.state = searchScanFeed(scan.state, plan.text, plan.take, scan.query, scan.caseSensitive, SEARCH_MAX_MATCHES)
              /* Attribute each new hit to the window it starts in (byte jump). */
              const record = {
                byteStart: plan.offset,
                byteEnd: plan.endOffset,
                charStart: scan.charStart,
                charLength: plan.text.length,
              }
              for (let index = before; index < scan.state.matches.length; index += 1) {
                const hit = scan.state.matches[index]
                const target = hit.start < scan.charStart + record.charLength
                  ? record
                  : scan.records[scan.records.length - 1]
                scan.matches.push({ ...hit, record: target ?? record })
              }
              scan.records.push(record)
              scan.charStart += plan.text.length
              scan.offset = plan.endOffset
              searchSegmentedProgress(scan)
              if (plan.eof === true || scan.state.capped === true || plan.take === 0) {
                /* Publish the final count while the scan still reads as live,
                 * then park it: progress early-returns once stopped. */
                scan.done = true
                searchSegmentedProgress(scan)
                scan.stopped = true
                return
              }
              scan.timer = setTimeout(step, 0)
            }, () => {
              clearTimeout(timer)
              if (scan.stopped === true || context.scan !== scan) return
              searchSegmentedStop(context)
            })
          }
          step()
        }

        /**
         * Start (or restart) the background scan for an open search (FR-25).
         * @returns the immediate partial view `{ matches, capped, done, percent }`.
         */
        function searchSegmentedCompute(context, query, caseSensitive) {
          searchSegmentedStop(context)
          const scan = {
            context,
            query,
            caseSensitive,
            state: searchScanInitial(),
            offset: 0,
            charStart: 0,
            total: undefined,
            version: undefined,
            window: SEARCH_SCAN_WINDOW,
            records: [],
            matches: [],
            controller: undefined,
            timer: 0,
            stopped: false,
            done: false,
            announced: false,
            contextSafe: context,
          }
          context.scan = scan
          context.matches = []
          context.records = []
          searchSegmentedLoop(scan)
          return { matches: [], capped: false, done: false, percent: 0 }
        }

        /** Abort the scan and drop its state (cancel/close/switch/go away). */
        function searchSegmentedStop(context) {
          const scan = context === undefined ? undefined : context.scan
          if (scan === undefined) return
          scan.stopped = true
          if (scan.timer !== 0) clearTimeout(scan.timer)
          scan.timer = 0
          if (scan.controller !== undefined) {
            try { scan.controller.abort() } catch (_error) { /* already gone */ }
            scan.controller = undefined
          }
          context.scan = undefined
          if (searchState.scanning === true) {
            searchPublish({ ...searchState, scanning: false })
          }
        }

        /** The DOM rows the viewer currently shows, in display order. */
        function searchSegmentedRowElements(context) {
          try {
            const root = context.body
            if (root === null || root === undefined) return []
            return Array.from(root.querySelectorAll(NAV_SEGMENTED_TEXT))
          } catch (_error) {
            return []
          }
        }

        /** Paint the segmented matches that sit in the windows already loaded. */
        function searchSegmentedApply(context, index) {
          const hooks = context.tabId === undefined ? undefined : searchSegmentedViews.get(context.tabId)
          if (hooks === undefined || typeof hooks.window !== 'function') return
          let current = null
          const ranges = []
          try {
            const shown = hooks.window()
            if (shown === null || shown === undefined) return
            const record = (context.records ?? []).find(entry => entry.byteStart === shown.byteStart)
            if (record === undefined) return
            const spans = searchRowsText(shown.rows)
            const cells = searchSegmentedRowElements(context)
            const matches = context.matches ?? []
            for (let position = 0; position < matches.length; position += 1) {
              const match = matches[position]
              if (match.start < record.charStart || match.end > record.charStart + record.charLength) continue
              const from = match.start - record.charStart
              const parts = searchMapMatchToRows(spans, from, from + (match.end - match.start))
              for (const part of parts) {
                const cell = cells[part.row]
                if (cell === undefined) continue
                const range = navRangeForWord(cell, part.start, part.end)
                if (range === undefined) continue
                if (position === index) current = range
                else ranges.push(range)
              }
            }
          } catch (_error) {
            /* The viewer is rebuilding rows. */
          }
          searchHighlightSet(ranges, current)
        }

        /** Jump to a hit's window, then repaint the row it lands on (FR-25). */
        function searchSegmentedJump(context, index) {
          const match = (context.matches ?? [])[index]
          if (match === undefined) return
          const hooks = context.tabId === undefined ? undefined : searchSegmentedViews.get(context.tabId)
          if (hooks === undefined || typeof hooks.jumpToByte !== 'function') return
          try {
            hooks.jumpToByte(match.record.byteStart)
          } catch (_error) {
            return
          }
          searchScrollSegmentedLater(context, index, 0)
        }

        /** Wait for the window to load, then scroll to the row and repaint. */
        function searchScrollSegmentedLater(context, index, attempt) {
          const match = (context.matches ?? [])[index]
          const hooks = context.tabId === undefined ? undefined : searchSegmentedViews.get(context.tabId)
          if (match === undefined || hooks === undefined || typeof hooks.window !== 'function') return
          let shown
          try {
            shown = hooks.window()
          } catch (_error) {
            shown = undefined
          }
          if (shown !== undefined && shown !== null && shown.byteStart === match.record.byteStart) {
            const cells = searchSegmentedRowElements(context)
            const spans = searchRowsText(shown.rows)
            const from = match.start - match.record.charStart
            const parts = searchMapMatchToRows(spans, from, from + (match.end - match.start))
            const row = parts.length > 0 ? cells[parts[0].row] : undefined
            searchScrollIntoView(row)
            searchSegmentedApply(context, index)
            return
          }
          if (attempt > 40) return
          setTimeout(() => searchScrollSegmentedLater(context, index, attempt + 1), 50)
        }
