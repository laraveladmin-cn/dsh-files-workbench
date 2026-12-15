        /* ----------------------------------------------------- preview search DOM */

        /* Read-only access to the preview renderers, on the same DOM contracts
         * 67-nav-dom.js navigates by (FR-24). Nothing here writes a host node:
         * the only Range it builds reads text the host already rendered. */

        /** Extensions whose preview is text but renders without searchable text. */
        const SEARCH_TEXTUAL_HINT_EXTS = ['html', 'htm', 'csv', 'tsv']

        /**
         * The lowercase extension of a `dsh-resource://` file address.
         * @returns the extension without the dot, or ''.
         */
        function searchExtensionOf(address) {
          if (typeof address !== 'string' || address === '') return ''
          try {
            const clean = decodeURIComponent(address.split('?')[0].split('#')[0])
            const name = clean.slice(clean.lastIndexOf('/') + 1)
            const dot = name.lastIndexOf('.')
            return dot < 0 ? '' : name.slice(dot + 1).toLowerCase()
          } catch (_error) {
            return ''
          }
        }

        /** The address a tab body node renders (the attribute repeats on title
         * and body, so callers pass a node inside one of them). */
        function searchAddressOf(tabNode) {
          try {
            const id = tabNode.getAttribute('data-sidebar-right-tab')
            if (typeof id !== 'string' || id === '') return ''
            const tab = ctx.sidebarRight.openTabs.getSnapshot().find(entry => entry.tabId === id)
            return tab !== undefined && typeof tab.contentId === 'string' ? tab.contentId : ''
          } catch (_error) {
            return ''
          }
        }

        /** The body markers a preview wrapper contains, in classification order. */
        const SEARCH_BODY_MARKERS = [NAV_CODE_BODY, NAV_PLAIN_BODY, NAV_MARKDOWN_BODY, NAV_PDF_BODY, NAV_SEGMENTED_BODY, NAV_EXCEL_BODY, '[data-files-workbench-code-fold]', '[data-files-workbench-json]']

        /** Whether one `data-sidebar-right-tab` node wraps a preview body. */
        function searchIsPreviewBodyNode(node) {
          try {
            for (const marker of SEARCH_BODY_MARKERS) {
              if (node.querySelector(marker) !== null) return true
            }
          } catch (_error) {
            /* A rebuilding wrapper reads as a header. */
          }
          return false
        }

        /**
         * The body wrapper one tab renders. `data-sidebar-right-tab` repeats on
         * the tab header and on the body, and the header carries no renderer
         * marker — resolve by id like navTabBodyOf does.
         * @returns the body wrapper, or undefined when the tab has no body yet.
         */
        function searchBodyNodeOf(tabId) {
          if (typeof tabId !== 'string' || tabId === '') return undefined
          let fallback
          try {
            for (const node of document.querySelectorAll(NAV_TAB)) {
              if (node.getAttribute('data-sidebar-right-tab') !== tabId) continue
              if (searchIsPreviewBodyNode(node) === true) return node
              fallback = node
            }
          } catch (_error) {
            return undefined
          }
          return fallback
        }

        /**
         * Classify the preview one tab body renders (FR-24 support table).
         * Body markers win over extensions: an HTML file opened as code is a
         * code preview and is fully searchable.
         * @returns `{ kind, body, hint }` — kind is code/plain/markdown/pdf/
         * segmented (searchable, body set) or textual/none (not searchable);
         * hint tells the toast to suggest the code/plain text view.
         */
        function searchClassify(tabNode) {
          if (tabNode === undefined || tabNode === null) return { kind: 'none', hint: false }
          try {
            const json = tabNode.querySelector('[data-files-workbench-json]')
            if (json !== null) return { kind: 'json', body: json, hint: false }
            const fold = tabNode.querySelector('[data-files-workbench-code-fold]')
            if (fold !== null) return { kind: 'codefold', body: fold, hint: false }
            const code = tabNode.querySelector(NAV_CODE_BODY)
            if (code !== null) return { kind: 'code', body: code, hint: false }
            const plain = tabNode.querySelector(NAV_PLAIN_BODY)
            if (plain !== null) return { kind: 'plain', body: plain, hint: false }
            const markdown = tabNode.querySelector(NAV_MARKDOWN_BODY)
            if (markdown !== null) return { kind: 'markdown', body: markdown, hint: false }
            const pdf = tabNode.querySelector(NAV_PDF_BODY)
            if (pdf !== null) return { kind: 'pdf', body: pdf, hint: false }
            const segmented = tabNode.querySelector(NAV_SEGMENTED_BODY)
            if (segmented !== null) return { kind: 'segmented', body: segmented, hint: false }
            const ext = searchExtensionOf(searchAddressOf(tabNode))
            if (tabNode.querySelector(NAV_EXCEL_BODY) !== null || SEARCH_TEXTUAL_HINT_EXTS.includes(ext)) {
              return { kind: 'textual', hint: true }
            }
          } catch (_error) {
            /* A renderer rebuilt under the classifier: nothing is searchable. */
          }
          return { kind: 'none', hint: false }
        }

        /**
         * Row elements plus their text for the line-anchored bodies.
         * @param body - the code or plain preview root; @param kind - its kind.
         * @returns rows `{ el, text, line }` in document order (code rows count
         * from 1 like navRowAndLine; plain rows carry their own line number).
         */
        function searchLineRows(body, kind) {
          try {
            const rows = kind === 'code'
              ? body.querySelectorAll('pre .line')
              : body.querySelectorAll('[data-textpreview-line]')
            return Array.from(rows).map((el, index) => ({
              el,
              text: el.textContent ?? '',
              line: kind === 'plain' ? Number(el.getAttribute('data-textpreview-line')) : index + 1,
            }))
          } catch (_error) {
            return []
          }
        }

        /**
         * The concatenated text of a rendered body (Markdown/PDF), with a map
         * back to the text nodes that carry it. Whitespace is kept verbatim —
         * the renderers' text is what the reader sees.
         * @returns `{ text, nodes }` where nodes[i] is `{ node, start, end }`.
         */
        function searchTextMap(root) {
          const nodes = []
          let text = ''
          try {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
            let node = walker.nextNode()
            while (node !== null) {
              const data = node.data
              if (data.length > 0) {
                nodes.push({ node, start: text.length, end: text.length + data.length })
                text += data
              }
              node = walker.nextNode()
            }
          } catch (_error) {
            /* A renderer rebuilt under the walk: the map stays partial. */
          }
          return { text, nodes }
        }

        /**
         * A DOM Range covering [start, end) of a text map, spanning the text
         * nodes the renderer split the phrase across (FR-24 cross-node hits).
         * @returns the Range, or undefined when the offsets do not resolve.
         */
        function searchRangeForMap(map, start, end) {
          try {
            const range = document.createRange()
            let started = false
            for (const entry of map.nodes) {
              if (!started && end > entry.start && start < entry.end) {
                range.setStart(entry.node, Math.max(0, start - entry.start))
                started = true
              }
              if (started && end <= entry.end) {
                range.setEnd(entry.node, Math.max(0, Math.min(entry.node.data.length, end - entry.start)))
                return range
              }
            }
            if (started && map.nodes.length > 0) {
              const last = map.nodes[map.nodes.length - 1]
              range.setEnd(last.node, last.node.data.length)
              return range
            }
          } catch (_error) {
            /* A renderer rebuilt between the match and this call. */
          }
          return undefined
        }

        /**
         * The scroll viewport a preview content root sits in. The find bar
         * belongs to that box (the code area), not to the tab wrapper that
         * also holds the breadcrumb row.
         */
        function searchViewportOf(element) {
          try {
            let node = element
            while (node !== null && node !== undefined && node !== document.body && node !== document.documentElement) {
              const computed = window.getComputedStyle(node)
              const overflowY = computed.overflowY
              if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') return node
              node = node.parentElement
            }
          } catch (_error) {
            /* Fall through to the content root. */
          }
          return element
        }

        /** Scroll one element into the readable middle of its scroll area. */
        function searchScrollIntoView(element) {
          try {
            if (element !== undefined && element !== null) element.scrollIntoView({ block: 'center', inline: 'nearest' })
          } catch (_error) {
            /* Detached between the jump and the scroll. */
          }
        }
