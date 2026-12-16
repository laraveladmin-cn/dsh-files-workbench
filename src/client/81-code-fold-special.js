    /* ---------------------------------------- special code-fold preview tabs */

    /* DOC-21/22/23/24: nginx, Dockerfile, Git config and shebang-shell files
     * are recognised by path/content rules the host's document-previews
     * registry cannot express (it matches only `.ext` suffixes). Each gets a
     * narrow sidebar tab type whose `canOpen` predicate is that rule, and
     * reuses the DOC-17 CodeFoldBody with a forced language chunk, the same
     * file-version refresh and the preview header actions. Generic files
     * never match `canOpen`, so they keep the host preview. */

    /** Optional host `resources` service (auto refresh of special tabs). */
    let specialPreviewResources

    /** A file address rebuilt from a path and session when the tab has none. */
    function specialPreviewAddressOf(sessionId, path) {
      if (typeof path !== 'string' || path === '') return ''
      return fileAddressOf(typeof sessionId === 'string' ? sessionId : '', '', path)
    }

    /** Address/session/path carried into CodeFoldBody for a special tab. */
    function specialPreviewOf(props) {
      const info = typeof props.useTabInfo === 'function' ? props.useTabInfo() : undefined
      const tab = info === undefined ? undefined : info.tab
      const address = typeof tab?.contentId === 'string' && tab.contentId !== ''
        ? tab.contentId
        : typeof props.resourceAddress === 'string' ? props.resourceAddress : ''
      const sessionId = typeof props.sessionId === 'string' && props.sessionId !== ''
        ? props.sessionId
        : navAddressSessionOf(address, FILE_PREFIX) ?? ''
      return {
        id: typeof tab?.id === 'string' ? tab.id : address,
        address,
        sessionId,
        path: navAddressPathOf(address, FILE_PREFIX) ?? '',
      }
    }

    /** Title chip for a special preview tab: file name + the fold viewer suffix. */
    function specialPreviewTitle(address) {
      const name = navBasename(navAddressPathOf(address, FILE_PREFIX)) || 'file'
      return name + ' · ' + codeFoldText('viewerTitle')
    }

    /**
     * Build the body component for one special preview language. It mirrors
     * NginxFoldBody's former shape: resolve the tab address, re-read on a
     * newer file resource version (honouring `features.hotReload`), render
     * the DOC-17 editor and restore the preview header actions in its
     * toolbar (search icon, locate, copy/paste action group).
     */
    function specialFoldBodyFor(language) {
      return function SpecialFoldBody(props) {
        const preview = specialPreviewOf(props)
        const address = preview.address !== ''
          ? preview.address
          : typeof props.resourceAddress === 'string' ? props.resourceAddress : specialPreviewAddressOf(preview.sessionId, preview.path)
        const [revision, setRevision] = React.useState(0)
        const versionRef = React.useRef(undefined)
        React.useEffect(() => {
          versionRef.current = undefined
          let pending = false
          let wants = getSnapshot().features?.hotReload !== false
          const offStore = subscribe(() => {
            const next = getSnapshot().features?.hotReload !== false
            if (next === true && wants !== true) {
              wants = true
              if (pending === true) {
                pending = false
                setRevision(value => value + 1)
              }
            } else if (next !== true) {
              wants = false
            }
          })
          const resources = specialPreviewResources
          if (resources === undefined || resources === null || typeof resources.source !== 'function') {
            return () => { try { offStore?.() } catch (_error) { /* already disposed */ } }
          }
          let source
          try { source = resources.source(address) } catch (_error) { source = undefined }
          if (source === undefined || typeof source.subscribe !== 'function') {
            return () => { try { offStore?.() } catch (_error) { /* already disposed */ } }
          }
          const sync = () => {
            const snapshot = source.getSnapshot()
            if (snapshot?.status !== 'live') return
            const version = snapshot.value?.version
            if (versionRef.current === undefined) {
              versionRef.current = version
              return
            }
            if (version === versionRef.current) return
            versionRef.current = version
            if (wants === true) setRevision(value => value + 1)
            else pending = true
          }
          const off = source.subscribe(sync)
          sync()
          return () => {
            try { off?.() } catch (_error) { /* already disposed */ }
            try { offStore?.() } catch (_error) { /* already disposed */ }
          }
        }, [address])
        const toolbarExtra = h(React.Fragment, null,
          h(PreviewSearchAction, {}),
          h(PreviewActions, { sessionId: preview.sessionId, absolutePath: preview.path, t }),
          h(PreviewActionGroup, { sessionId: preview.sessionId, absolutePath: preview.path }))
        return h(CodeFoldBody, {
          ...props,
          revision,
          specialPreview: { ...preview, language },
          resourceAddress: address,
          toolbarExtra,
        })
      }
    }

    /**
     * Register one special preview tab type + its body. Turning the
     * code-folding switch off replaces already-open tabs of this kind with
     * the host's own text preview in place; the type's `canOpen` also turns
     * false so new opens go back to the host.
     */
    function installSpecialFoldPreview({ id, kind, canOpen, title, language }) {
      let disposed = false
      const typeEffect = ctx.sidebarRightTabs.register({
        id,
        kind,
        patterns: [FILE_PREFIX + '**'],
        canOpen,
        title,
        priority: 'extension',
      })
      const bodyEffect = ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register(
        { name: 'sidebar.right.pane.tab', key: id, locale: CODE_FOLD_NS },
        specialFoldBodyFor(language),
      ))
      let fallbackQueued = false
      const offStore = subscribe(() => {
        if (getSnapshot().features?.codeFolding !== false || fallbackQueued) return
        fallbackQueued = true
        queueMicrotask(() => {
          fallbackQueued = false
          if (disposed === true || getSnapshot().features?.codeFolding !== false) return
          const sidebar = ctx.sidebarRight
          if (sidebar === undefined) return
          for (const open of sidebar.openTabs?.getSnapshot?.() ?? []) {
            if (open.kind !== kind) continue
            try {
              const options = { kind: 'text', replaceTab: open.tabId }
              if (typeof sidebar.openResourceIn === 'function') sidebar.openResourceIn(open.sessionId, open.contentId, options)
              else if (sidebar.mounted?.getSnapshot?.() === open.sessionId) sidebar.openResource(open.contentId, options)
            } catch (_error) { /* the tab may already be gone */ }
          }
        })
      })
      return () => {
        disposed = true
        try { offStore?.() } catch (_error) { /* already disposed */ }
        for (const dispose of [typeEffect, bodyEffect]) {
          try { if (typeof dispose === 'function') dispose() } catch (_error) { /* already disposed */ }
        }
      }
    }
