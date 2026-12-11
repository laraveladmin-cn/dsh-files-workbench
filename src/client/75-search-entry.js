        /* --------------------------------------------------------- the header */

        /**
         * Resolve the preview body the header control belongs to. The header
         * mounts before the preview body, so this is called again on a short
         * retry loop (and at click time) instead of once at mount.
         */
        function searchActionResolve(ref) {
          const header = ref === null || ref === undefined ? null : ref.current.closest(NAV_TAB)
          const tabId = header === null ? undefined : header.getAttribute('data-sidebar-right-tab')
          const bodyNode = tabId === null || tabId === undefined ? undefined : searchBodyNodeOf(tabId)
          const classified = bodyNode === undefined ? { kind: 'none', hint: false } : searchClassify(bodyNode)
          const searchable = classified.kind !== 'none' && classified.kind !== 'textual'
          return { bodyNode, classified, searchable }
        }

        /**
         * The search entry beside the copy icon in the preview header
         * (FR-23): shown only for searchable previews, toggling the bar.
         */
        function PreviewSearchAction(props) {
          const state = useWorkbenchState()
          const ref = React.useRef(null)
          const [target, setTarget] = React.useState(undefined)
          React.useEffect(() => {
            /* The body may appear several commits after this header (or much
             * later for a large file): retry briefly and watch the pane for
             * the body landing, instead of latching "unsupported" forever. */
            let timer = 0
            let stopped = false
            let attempts = 0
            let observer = null
            const apply = resolved => {
              const next = resolved.searchable === true
                ? { node: resolved.bodyNode, classified: resolved.classified }
                : undefined
              setTarget(previous => {
                if (previous === undefined && next === undefined) return undefined
                if (previous === undefined) return next
                if (next === undefined) return undefined
                if (previous.node === next.node && previous.classified.kind === next.classified.kind) return previous
                return next
              })
              return resolved.searchable === true
            }
            const probe = () => {
              if (stopped) return
              const found = apply(searchActionResolve(ref))
              if (found === true && observer !== null) {
                observer.disconnect()
                observer = null
              }
              attempts += 1
              if (found !== true && attempts < 30) timer = setTimeout(probe, 100)
            }
            probe()
            const host = ref.current === null ? null : ref.current.closest(NAV_PANE)
            if (host !== null && host !== undefined && typeof MutationObserver === 'function') {
              let queued = false
              observer = new MutationObserver(() => {
                if (queued) return
                queued = true
                setTimeout(() => {
                  queued = false
                  if (stopped !== true) probe()
                }, 50)
              })
              observer.observe(host, { childList: true, subtree: true })
            }
            return () => {
              stopped = true
              if (timer !== 0) clearTimeout(timer)
              if (observer !== null) observer.disconnect()
            }
          }, [])
          if (state.features?.previewSearch === false) return null
          return h('span', {
            ref,
            style: style.actions,
            'data-files-workbench-search-action': '',
          }, target === undefined ? null : h(IconAction, {
            title: searchText('icon'),
            probe: 'data-files-workbench-search-open',
            onClick: () => {
              /* Resolve again at click time: in-place previews swap the file
               * under a persistent header. */
              const resolved = searchActionResolve(ref)
              if (resolved.searchable !== true) {
                navShowToast(searchText(resolved.classified.hint === true ? 'unsupportedTextual' : 'unsupported'))
                return
              }
              searchToggle({ node: resolved.bodyNode, classified: resolved.classified }, ref.current)
            },
          }, h(IconSearch)))
        }

        /* ------------------------------------------------------------- the bar */
