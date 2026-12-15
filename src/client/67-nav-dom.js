        /* -------------------------------------------------------- navigation DOM */

        /* The preview renderers are the host's, and this feature only reads the
         * shape the host itself relies on for line navigation: the code body,
         * its `pre .line` rows, the plain body's `[data-textpreview-line]`, and
         * the tab wrapper that names the address. Nothing here writes a host
         * node — the only element this section creates is its own underline,
         * appended to `document.body` and marked with the plugin's attribute so
         * it can never be mistaken for host UI. */

        /** The host's highlighted-code preview root. */
        const NAV_CODE_BODY = '[data-code-preview]'
        /** The host's plain-text preview root. */
        const NAV_PLAIN_BODY = '[data-textpreview-plain]'
        /** The host's rendered-Markdown preview root; its text has no source-line anchors. */
        const NAV_MARKDOWN_BODY = '[data-document-markdown]'
        /** The host's PDF/Office preview root; text comes from the pdf.js text layer, without source lines. */
        const NAV_PDF_BODY = '[data-pdf-preview]'
        /** One page of a PDF/Office preview; the attribute is the 1-based page number. */
        const NAV_PDF_PAGE = '[data-pdf-page]'
        /** The plugin's own segmented reader for oversized files. */
        const NAV_SEGMENTED_BODY = '[data-files-workbench-segmented]'
        /** One rendered row of the segmented reader; the attribute is the source line (or '' when unknown). */
        const NAV_SEGMENTED_ROW = '[data-files-workbench-large-line]'
        /** The text cell of a segmented row; the line-number gutter stays out of quotes. */
        const NAV_SEGMENTED_TEXT = '[data-files-workbench-large-text]'
        /** Marks a row that hard-wraps the same source line as the row above. */
        const NAV_SEGMENTED_CONTINUATION = 'data-files-workbench-large-continuation'
        /** The host's spreadsheet preview root (a canvas surface). */
        const NAV_EXCEL_BODY = '[data-excel-preview]'
        /** The temporary copy buffer the host spreadsheet fills on its own copy. */
        const NAV_EXCEL_COPY = 'fortune-copy-content'
        /** The tab body wrapper that names the tab it renders. */
        const NAV_TAB = '[data-sidebar-right-tab]'
        /** A docked pane or a floating panel, either of which can hold previews. */
        const NAV_PANE = '[data-dockkit-pane],[data-dockkit-float]'

        /** Whether this page runs on a Mac, where Command is the modifier. */
        function navIsMac() {
          try {
            const platform = navigator.userAgentData?.platform ?? navigator.platform ?? navigator.userAgent
            return navPlatformIsMac(platform)
          } catch (_error) {
            return false
          }
        }

        /**
         * The caret under a viewport point, through whichever API this browser has.
         * @param x - viewport x.
         * @param y - viewport y.
         * @returns `{ node, offset }`, or undefined when neither API answers.
         */
        function navCaretAt(x, y) {
          try {
            if (typeof document.caretRangeFromPoint === 'function') {
              const range = document.caretRangeFromPoint(x, y)
              if (range !== null && range !== undefined) return { node: range.startContainer, offset: range.startOffset }
            }
            if (typeof document.caretPositionFromPoint === 'function') {
              const position = document.caretPositionFromPoint(x, y)
              if (position !== null && position !== undefined && position.offsetNode !== undefined) {
                return { node: position.offsetNode, offset: position.offset }
              }
            }
          } catch (_error) {
            /* A point outside the document is not an error worth surfacing. */
          }
          return undefined
        }

        /**
         * The source row and its 1-based line under one element.
         * @param element - clicked or hovered element inside a preview body.
         * @returns `{ kind, row, line }` for a plain-text or highlighted-code row.
         */
        function navRowAndLine(element) {
          const fold = typeof codeFoldRowInfo === 'function' ? codeFoldRowInfo(element) : undefined
          if (fold !== undefined) return fold
          const plain = element.closest('[data-textpreview-line]')
          if (plain !== null && plain !== undefined && plain.closest(NAV_PLAIN_BODY) !== null) {
            const line = Number(plain.getAttribute('data-textpreview-line'))
            return Number.isFinite(line) ? { kind: 'plain', row: plain, line } : undefined
          }
          if (element.closest(NAV_CODE_BODY) === null) return undefined
          const row = element.closest('.line')
          if (row === null || row === undefined) return undefined
          const pre = row.closest('pre')
          if (pre === null || pre === undefined) return undefined
          const index = Array.from(pre.querySelectorAll('.line')).indexOf(row)
          return index < 0 ? undefined : { kind: 'code', row, line: index + 1 }
        }

        /**
         * The UTF-16 column of a caret inside one row.
         * @param row - the row element.
         * @param caret - `{ node, offset }` from {@link navCaretAt}.
         * @param lineText - the row's whole text.
         * @returns a 0-based column clamped into the line.
         */
        function navColumnOfRow(row, caret, lineText) {
          if (caret === undefined || caret === null) return 0
          try {
            if (!row.contains(caret.node)) return 0
            const range = document.createRange()
            range.setStart(row, 0)
            range.setEnd(caret.node, caret.offset)
            const column = range.toString().length
            if (!Number.isFinite(column)) return 0
            return Math.max(0, Math.min(column, lineText.length))
          } catch (_error) {
            return 0
          }
        }

        /**
         * A DOM range covering one word inside a row, for the hover underline.
         * @param row - the row element.
         * @param start - word start offset in the row's text.
         * @param end - word end offset in the row's text.
         * @returns the range, or undefined when the offsets do not resolve.
         */
        function navRangeForWord(row, start, end) {
          try {
            const range = document.createRange()
            const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT)
            let cursor = 0
            let started = false
            let node = walker.nextNode()
            while (node !== null) {
              const length = node.data.length
              const nodeStart = cursor
              const nodeEnd = cursor + length
              if (!started && end > nodeStart && start < nodeEnd) {
                range.setStart(node, Math.max(0, start - nodeStart))
                started = true
              }
              if (started && end <= nodeEnd) {
                range.setEnd(node, Math.max(0, Math.min(length, end - nodeStart)))
                return range
              }
              cursor = nodeEnd
              node = walker.nextNode()
            }
          } catch (_error) {
            /* A renderer rebuild between the hit test and this call. */
          }
          return undefined
        }

        /* The underline overlay: one node the plugin owns, positioned over the
         * hovered word while the modifier is held. It never enters a host element. */
        let navUnderline = null
        let navHoverFrame = 0
        let navHoverPoint = undefined
        let navHoverModifier = false

        /**
         * The plugin-owned underline node, created on first use.
         * @returns the node.
         */
        function navUnderlineNode() {
          if (navUnderline !== null && navUnderline.isConnected === true) return navUnderline
          const node = document.createElement('div')
          node.setAttribute('data-files-workbench-underline', '')
          node.setAttribute('aria-hidden', 'true')
          node.style.position = 'fixed'
          node.style.pointerEvents = 'none'
          node.style.zIndex = '900'
          node.style.display = 'none'
          node.style.height = '0px'
          node.style.borderBottom = '1px solid var(--dsw-alias-state-business-primary, #4d6bfe)'
          document.body.append(node)
          navUnderline = node
          return node
        }

        /** Hide the underline and restore the ordinary cursor. */
        function navHideUnderline() {
          if (navUnderline !== null) {
            navUnderline.style.display = 'none'
            navUnderline.style.width = '0px'
          }
          if (document.body !== null && document.body.style.cursor === 'pointer') document.body.style.cursor = ''
        }

        /**
         * Draw the underline over one word.
         * @param row - the row holding it.
         * @param start - word start offset.
         * @param end - word end offset.
         */
        function navShowUnderline(row, start, end) {
          const range = navRangeForWord(row, start, end)
          if (range === undefined) {
            navHideUnderline()
            return
          }
          const rects = range.getClientRects()
          if (rects.length === 0) {
            navHideUnderline()
            return
          }
          const rect = rects[0]
          const node = navUnderlineNode()
          node.style.display = 'block'
          node.style.left = rect.left + 'px'
          node.style.top = rect.bottom - 1 + 'px'
          node.style.width = rect.width + 'px'
          document.body.style.cursor = 'pointer'
        }

        /**
         * The Session a preview tab belongs to.
         *
         * The address is the authoritative source: it names the Session that
         * owns the file, and it survives a restored layout whose inventory
         * entry lost the field. The inventory entry is the fallback for older
         * Host shapes, and the mounted seat is the last resort so a click still
         * reaches the Host route (which can resolve the project root from the
         * file path alone).
         * @param address - the tab's `dsh-resource://` content id.
         * @param tab - the inventory entry, when one was found.
         * @returns a non-empty Session id, or undefined.
         */
        function navSessionOfPreview(address, tab) {
          const fromAddress = navAddressSessionOf(address, FILE_PREFIX)
          if (typeof fromAddress === 'string' && fromAddress !== '') return fromAddress
          if (typeof tab?.sessionId === 'string' && tab.sessionId !== '') return tab.sessionId
          try {
            const mounted = ctx.sidebarRight.mounted?.getSnapshot?.()
            return typeof mounted === 'string' && mounted !== '' ? mounted : undefined
          } catch (_error) {
            return undefined
          }
        }

        /**
         * Read one preview attribute from the clicked tab, allowing the
         * attribute to live on the tab body itself (some host builds do).
         * @param tabNode - the `[data-sidebar-right-tab]` element.
         * @param attribute - data attribute name.
         * @returns the first non-empty value, or undefined.
         */
        function navPreviewAttribute(tabNode, attribute) {
          if (tabNode === null || tabNode === undefined) return undefined
          try {
            if (typeof tabNode.getAttribute === 'function') {
              const own = tabNode.getAttribute(attribute)
              if (typeof own === 'string' && own !== '') return own
            }
            if (typeof tabNode.querySelector === 'function') {
              const node = tabNode.querySelector('[' + attribute + ']')
              if (node !== null && node !== undefined) {
                const value = node.getAttribute(attribute)
                if (typeof value === 'string' && value !== '') return value
              }
            }
          } catch (_error) { /* a detached node is not a hit */ }
          return undefined
        }

        /**
         * Find the open-tab record that belongs to the clicked DOM tab. Tab ids
         * are only unique inside one session; `openTabs` is host-wide and can
         * hold hundreds of tabs, so another session's `tab12` must not shadow
         * this one. The DOM occurrence id is the host's unique tab instance id.
         * @param tabNode - the `[data-sidebar-right-tab]` element.
         * @param tabId - its local tab id.
         * @returns the matching open-tab record, when available.
         */
        function navTabRecordOf(tabNode, tabId) {
          try {
            const occurrence = tabNode.getAttribute('data-sidebar-right-occurrence')
            return navPickTabRecord(ctx.sidebarRight.openTabs.getSnapshot(), tabId, occurrence)
          } catch (_error) {
            return undefined
          }
        }

        /**
         * Resolve the navigation target under one viewport point.
         * @param event - a click-like `{ target, clientX, clientY }`.
         * @returns the full hit, or undefined outside a preview or on whitespace.
         */
        function navHitTest(event) {
          const target = event.target
          if (!(target instanceof Element)) return undefined
          const tabNode = target.closest(NAV_TAB)
          if (tabNode === null || tabNode === undefined) return undefined
          const tabId = tabNode.getAttribute('data-sidebar-right-tab')
          if (typeof tabId !== 'string' || tabId === '') return undefined
          const tab = navTabRecordOf(tabNode, tabId)
          /* Restored/host-opened tabs can be painted before `openTabs` lists
           * them (or with a different contentId); the body's own
           * `data-textpreview-url` is the address actually rendered. Prefer it
           * so a host-restored file preview still gets the modifier affordance. */
          let rendered = navPreviewAttribute(tabNode, 'data-textpreview-url')
          /* Some host builds paint the preview body without the URL attribute
           * but keep the absolute path on the header label. Rebuild the file
           * address from that path before falling back to openTabs. */
          if (typeof rendered !== 'string' || rendered === '') {
            const pathNode = typeof tabNode.querySelector === 'function'
              ? tabNode.querySelector('[data-textpreview-path]')
              : null
            const absolute = pathNode === null || pathNode === undefined
              ? ''
              : pathNode.getAttribute('title')
            const sessionId = navSessionOfPreview(undefined, tab)
            if (typeof absolute === 'string' && absolute !== '' && typeof sessionId === 'string'
              && (absolute.startsWith('/') || /^[A-Za-z]:[\\/]/.test(absolute))) {
              rendered = fileAddressOf(sessionId, '', absolute)
            }
          }
          const address = typeof rendered === 'string' && rendered !== ''
            ? rendered
            : (tab === undefined || tab === null ? undefined : tab.contentId)
          if (typeof address !== 'string' || !address.startsWith(FILE_PREFIX)) return undefined
          if (navIsBinaryPath(navAddressPathOf(address, FILE_PREFIX))) return undefined
          const row = navRowAndLine(target)
          if (row === undefined) return undefined
          const lineText = row.row.textContent === null ? '' : row.row.textContent
          if (lineText === '') return undefined
          const caret = navCaretAt(event.clientX, event.clientY)
          const approximate = navColumnOfRow(row.row, caret, lineText)
          const found = navWordAtCaret(lineText, approximate)
          if (found === undefined) return undefined
          /* Query where the user clicked, not where the whole token starts:
           * `\App\Foo` and `a\b` are a single token, but the segment under the
           * pointer is the symbol. The token-start measurement corrects the
           * column when a line-number gutter shifted it. */
          const tokenStart = navColumnForToken(lineText, found.start, found.word)
          const character = Math.max(0, Math.min(approximate + (tokenStart - found.start), lineText.length - 1))
          const paneNode = tabNode.closest(NAV_PANE)
          const paneId = paneNode === null || paneNode === undefined
            ? undefined
            : (paneNode.getAttribute('data-dockkit-pane') ?? paneNode.getAttribute('data-dockkit-float') ?? undefined)
          return {
            sessionId: navSessionOfPreview(address, tab),
            address,
            tabId,
            paneId,
            line: row.line,
            lineText,
            row: row.row,
            word: found.word,
            wordStart: found.start,
            wordEnd: found.end,
            character,
            x: event.clientX,
            y: event.clientY,
          }
        }

        /**
         * Remember the pointer's last position for modifier-key refreshes.
         * @param x - viewport x.
         * @param y - viewport y.
         */
        function navTrackPointer(x, y) {
          navHoverPoint = { x, y }
        }

        /**
         * Remember whether the navigation modifier is held.
         * @param held - modifier state.
         */
        function navTrackModifier(held) {
          navHoverModifier = held === true
        }

        /**
         * Recompute the hover affordance from the last pointer position on the
         * next frame; pointer moves within one frame collapse into one pass.
         */
        function navRefreshHover() {
          if (navHoverFrame !== 0) return
          if (typeof requestAnimationFrame !== 'function') {
            navRefreshHoverNow()
            return
          }
          navHoverFrame = requestAnimationFrame(() => {
            navHoverFrame = 0
            navRefreshHoverNow()
          })
        }

        /** Apply the current hover state to the underline and the cursor. */
        function navRefreshHoverNow() {
          const point = navHoverPoint
          if (navHoverModifier !== true || point === undefined) {
            navHideUnderline()
            return
          }
          let element
          try {
            element = document.elementFromPoint(point.x, point.y)
          } catch (_error) {
            element = undefined
          }
          if (!(element instanceof Element)) {
            navHideUnderline()
            return
          }
          const hit = navHitTest({ target: element, clientX: point.x, clientY: point.y })
          if (hit === undefined) {
            navHideUnderline()
            return
          }
          navShowUnderline(hit.row, hit.wordStart, hit.wordEnd)
        }
