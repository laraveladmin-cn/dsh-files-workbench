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
            /* The bar belongs to one preview tab: a closed tab, an in-place
             * file swap, a tab switch or a host re-render must close it. The
             * store subscription covers most of that; this poll catches the
             * rest without relying on host event ordering. */
            const verify = () => {
              const context = searchContext
              if (context === undefined) return
              if (context.tabId !== undefined) {
                const tab = searchTabEntryOf(context.tabId)
                const tracked = searchTabs.get(context.tabId)
                if (tab === undefined) {
                  searchClose()
                  return
                }
                if (tracked !== undefined && tracked.contentId !== undefined && tab.contentId !== tracked.contentId) {
                  searchClose()
                  return
                }
                const node = context.node
                const pane = node === undefined || node === null || typeof node.closest !== 'function'
                  ? null
                  : node.closest(NAV_PANE)
                if (pane !== null && pane !== undefined) {
                  const activeId = navActiveTabId(pane)
                  if (activeId !== undefined && activeId !== context.tabId) {
                    searchClose()
                    return
                  }
                }
              }
              if (context.kind !== 'segmented' && context.body !== undefined && context.body.isConnected !== true) {
                searchClose()
              }
            }
            const verifyTimer = setInterval(verify, 600)
            verify()
            layout()
            window.addEventListener('scroll', layout, true)
            window.addEventListener('resize', layout)
            return () => {
              window.removeEventListener('scroll', layout, true)
              window.removeEventListener('resize', layout)
              clearInterval(verifyTimer)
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

