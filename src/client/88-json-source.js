    /* --------------------------------------------------- JSON source editor */

    /* The JSON source tab uses the same lazy CodeMirror core as DOC-17 so its
     * line-number gutter, fold icons, selection, search and theming match the
     * code-file preview. Momoa remains the only JSON/JSON5 parser: the viewer
     * passes its token offsets and AST-derived fold ranges as CodeMirror
     * decorations/services, so no second JSON grammar is bundled. */

    const jsonSourceViewStyle = {
      root: { display: 'flex', flex: '1 1 auto', width: '100%', minHeight: 0, minWidth: 0, overflow: 'hidden' },
      /* A block host (not a row flex container) lets CodeMirror's block-level
       * .cm-editor fill the pane; the earlier row-flex host shrank a short
       * minified document to its content width. */
      host: { flex: '1 1 auto', width: '100%', minHeight: 0, minWidth: 0, overflow: 'hidden' },
    }

    /**
     * Mount the read-only JSON source editor and keep its controller in the
     * same WeakMap the search/selection/navigation adapters already read.
     * @param {object} props - text, Momoa token ranges, AST fold ranges, wrap and fallback.
     * @returns {import('react').ReactNode}
     */
    function JsonSourceEditor(props) {
      const rootRef = React.useRef(null)
      const hostRef = React.useRef(null)
      const controllerRef = React.useRef(undefined)
      const propsRef = React.useRef(props)
      propsRef.current = props
      const [failed, setFailed] = React.useState(false)

      React.useEffect(() => {
        let cancelled = false
        let controller
        const root = rootRef.current
        const host = hostRef.current
        if (root === null || host === null) return undefined
        setFailed(false)
        void codeFoldLoadCore().then(core => {
          if (cancelled || rootRef.current === null || hostRef.current === null) return
          const current = propsRef.current
          try {
            controller = core.mountEditor({
              parent: host,
              doc: current.text,
              languageExtensions: [],
              foldRanges: current.foldRanges,
              tokenRanges: current.tokens,
              wrap: current.wrap !== false,
              ariaLabel: current.ariaLabel,
              onUpdate: update => {
                if (update.docChanged === true && typeof codeFoldSearchDocChanged === 'function') {
                  codeFoldSearchDocChanged(root)
                }
                if (update.foldState !== undefined) {
                  try {
                    if (typeof propsRef.current.onFoldState === 'function') propsRef.current.onFoldState(update.foldState)
                  } catch (_error) { /* observer */ }
                }
              },
            })
          } catch (_error) {
            if (!cancelled) setFailed(true)
            return
          }
          controllerRef.current = controller
          codeFoldControllers.set(root, controller)
          codeFoldControllersLive.add(controller)
          try { if (typeof current.onController === 'function') current.onController(controller) } catch (_error) { /* observer */ }
          try { if (typeof current.onFoldState === 'function') current.onFoldState(controller.foldState()) } catch (_error) { /* observer */ }
          try {
            if (typeof current.scrollportRef === 'function') current.scrollportRef(controller.scrollDOM)
          } catch (_error) { /* host may be gone */ }
          try { if (typeof current.onReady === 'function') current.onReady(true) } catch (_error) { /* observer */ }
          if (typeof codeFoldSearchDocChanged === 'function') codeFoldSearchDocChanged(root)
        }).catch(() => {
          if (!cancelled) setFailed(true)
        })
        return () => {
          cancelled = true
          const mountedController = controllerRef.current ?? controller
          controllerRef.current = undefined
          if (root !== null) codeFoldControllers.delete(root)
          if (mountedController !== undefined) {
            codeFoldControllersLive.delete(mountedController)
            const current = propsRef.current
            try {
              if (typeof current.scrollportRef === 'function') current.scrollportRef(null)
            } catch (_error) { /* host may be gone */ }
            try { mountedController.destroy() } catch (_error) { /* already disposed */ }
            try { if (typeof current.onFoldState === 'function') current.onFoldState(null) } catch (_error) { /* observer */ }
            try { if (typeof current.onController === 'function') current.onController(undefined) } catch (_error) { /* observer */ }
            try { if (typeof current.onReady === 'function') current.onReady(false) } catch (_error) { /* observer */ }
          }
        }
        // Arrays come from the viewer's stable useMemo source display.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [props.text, props.tokens, props.foldRanges, props.editorKey])

      React.useEffect(() => {
        const controller = controllerRef.current
        if (controller !== undefined) controller.setWrap(props.wrap !== false)
      }, [props.wrap, props.editorKey])

      if (failed) return props.fallback ?? null
      return h('div', {
        ref: rootRef, style: jsonSourceViewStyle.root,
        'data-files-workbench-code-fold': '',
        'data-files-workbench-json-source': '',
        'data-files-workbench-json-source-editor': '',
      }, h('div', { ref: hostRef, style: jsonSourceViewStyle.host }))
    }
