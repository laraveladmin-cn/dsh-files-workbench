    /* ------------------------------------------------- code folding viewer */

    /* React shell around the lazy CodeMirror chunk. The host owns the preview
     * tab and header; this body reads the file through the existing read-only
     * remote, shows its own loading/error/large states, and mounts the editor
     * only when the switch is on and a supported language is selected. */

    let codeFoldCorePromise
    let codeFoldCoreApi
    const codeFoldChunkPromises = new Map()
    const codeFoldControllers = new WeakMap()

    const codeFoldStyle = {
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
      toolButton: {
        border: '1px solid var(--dsw-alias-border-l2, transparent)',
        background: 'transparent', color: 'inherit', borderRadius: 'var(--dsw-radius-sm, 4px)',
        padding: '2px 8px', font: 'inherit', fontSize: 12, cursor: 'pointer',
      },
      disabledToolButton: {
        border: '1px solid var(--dsw-alias-border-l2, transparent)',
        background: 'transparent', color: 'inherit', borderRadius: 'var(--dsw-radius-sm, 4px)',
        padding: '2px 8px', font: 'inherit', fontSize: 12, cursor: 'not-allowed', opacity: 0.42,
      },
      editorHost: { flex: '1 1 auto', minHeight: 0, overflow: 'hidden' },
      status: {
        padding: 14, color: 'var(--dsw-alias-label-tertiary, inherit)',
        fontSize: 13, lineHeight: 1.5,
      },
      plain: { margin: 0, padding: '10px 14px', overflow: 'auto', flex: '1 1 auto', minHeight: 0, fontFamily: 'inherit', fontSize: 'inherit', lineHeight: 1.5 },
      plainRow: { whiteSpace: 'pre', minHeight: '1.5em' },
      retry: { marginLeft: 8, color: 'var(--dsw-alias-state-business-primary, inherit)', background: 'transparent', border: 'none', cursor: 'pointer', font: 'inherit' },
    }

    /* DOC-21: ordinary `.conf` files share the claimed `conf` suffix with
     * nginx files; their language is the `ini` marker and they render the
     * host's own CodeBlock (INI Shiki) inside the host TextPreview header, so
     * generic `.conf` previews stay identical to the host code view. */

    let codeFoldHostPrimitives

    /** The host primitives bundle (`CodeBlock`, `languageForPath`), optional. */
    function codeFoldHostPrimitivesApi() {
      if (codeFoldHostPrimitives !== undefined) return codeFoldHostPrimitives
      let api = null
      try { api = require('@deepseek-ai/dsh-client-ui-primitives/client') } catch (_error) { api = null }
      if (api === null || typeof api !== 'object' || typeof api.CodeBlock !== 'function') {
        try { api = require('@deepseek-ai/dsh-client-ui-primitives') } catch (_error) { api = null }
      }
      codeFoldHostPrimitives = api !== null && typeof api === 'object' && typeof api.CodeBlock === 'function'
        ? api
        : null
      return codeFoldHostPrimitives
    }

    /** Host code body for generic `.conf` (INI) files. */
    function CodeFoldHostCodeConf(props) {
      const primitives = props.primitives
      const wrap = props.wrap === true
      const lang = typeof primitives.languageForPath === 'function'
        ? primitives.languageForPath(props.path)
        : undefined
      return h('div', {
        'data-code-preview': true,
        'data-wrap': wrap,
        'data-files-workbench-host-code': '',
        style: { display: 'flex', flexDirection: 'column', flex: '1 1 auto', width: '100%', minWidth: 0, minHeight: 0, height: '100%', overflow: 'hidden' },
      }, h(primitives.CodeBlock, {
        className: 'dsh-fw-host-code',
        contentRef: typeof props.scrollportRef === 'function' ? props.scrollportRef : undefined,
        code: props.text,
        lang,
        streaming: false,
        wrap,
        lineNumbers: true,
        copyLabel: codeFoldText('copyCode'),
        copiedLabel: codeFoldText('copied'),
      }))
    }

    /** The host chunk loader, or undefined on a host that does not expose one. */
    function codeFoldChunkLoader() {
      try {
        return require.async
      } catch (_error) {
        return undefined
      }
    }

    /** The shared CodeMirror core chunk, loaded once per page. */
    function codeFoldLoadCore() {
      if (codeFoldCoreApi !== undefined) return Promise.resolve(codeFoldCoreApi)
      if (codeFoldCorePromise !== undefined) return codeFoldCorePromise
      const loader = codeFoldChunkLoader()
      if (typeof loader !== 'function') {
        return Promise.reject(new Error('files-workbench/chunk-loader-unavailable'))
      }
      codeFoldCorePromise = Promise.resolve(loader('./client.fold-core.js')).then(api => {
        codeFoldCoreApi = api
        return api
      }, error => {
        codeFoldCorePromise = undefined
        throw error
      })
      return codeFoldCorePromise
    }

    /** Load only the language-family chunk for one language id (after the core). */
    function codeFoldLoadLanguage(language) {
      const group = codeFoldChunkGroupForLanguage(language)
      if (group === '') return Promise.reject(new Error('files-workbench/unsupported-language'))
      if (codeFoldChunkPromises.has(group)) return codeFoldChunkPromises.get(group)
      const loader = codeFoldChunkLoader()
      if (typeof loader !== 'function') {
        return Promise.reject(new Error('files-workbench/chunk-loader-unavailable'))
      }
      const promise = codeFoldLoadCore().then(() => Promise.resolve(loader(`./client.fold-${group}.js`)))
      codeFoldChunkPromises.set(group, promise)
      promise.catch(() => { codeFoldChunkPromises.delete(group) })
      return promise
    }

    /** The controller behind one rendered code-fold root, if mounted. */
    function codeFoldControllerOf(root) {
      if (root === undefined || root === null) return undefined
      return codeFoldControllers.get(root)
    }

    /** One remote page read in the shape the host remote returns. */
    function codeFoldReadPage(sessionId, path, offset, signal, hostId) {
      const service = ctx.remote === undefined ? undefined : ctx.remote.workspaceFiles
      if (service === undefined || service === null || typeof service.read !== 'function') {
        const failure = new Error('workspace-files-unavailable')
        failure.code = 'files-workbench/unavailable'
        return Promise.reject(failure)
      }
      try {
        return Promise.resolve(service.read(sessionId, workspaceFileLocation(path, hostId), { offset }, signal)).then(result => {
          if (result === null || typeof result !== 'object' || result.ok !== true) {
            throw result !== null && typeof result === 'object' && result.error !== undefined
              ? result.error
              : new Error('invalid-read')
          }
          return result.value
        })
      } catch (error) {
        return Promise.reject(error)
      }
    }

    /** Read the whole file in bounded pages; large files return their first page for plain fallback. */
    async function codeFoldReadDocument(sessionId, path, signal, allowRestart = true, hostId) {
      let offset = 1
      let version
      let bytes
      const chunks = []
      let lines = 0
      for (let pageNumber = 0; pageNumber < 64; pageNumber += 1) {
        const page = await codeFoldReadPage(sessionId, path, offset, signal, hostId)
        if (signal.aborted === true) throw Object.assign(new Error('aborted'), { code: 'aborted' })
        if (version === undefined) {
          version = page.version
          bytes = page.bytes
        } else if (page.version !== version) {
          // A file changed mid-read: restart from the first page once.
          if (pageNumber > 0 && allowRestart === true) return await codeFoldReadDocument(sessionId, path, signal, false, hostId)
          if (pageNumber > 0) throw Object.assign(new Error('file changed during read'), { code: 'files-workbench/file-changed' })
        }
        if (page.lines === 0) {
          if (page.eof === true) break
          break
        }
        chunks.push(page.text)
        lines += page.lines
        if (page.bytes !== undefined && typeof page.bytes === 'number') bytes = page.bytes
        if (page.eof === true) break
        if (codeFoldIsLarge(bytes, lines) === true) break
        offset += page.lines
      }
      const text = chunks.join('\n')
      const firstPage = chunks[0] ?? ''
      return {
        text,
        firstPage,
        version: version ?? '',
        bytes,
        lines,
        large: codeFoldIsLarge(bytes, Math.max(lines, codeFoldCountLines(text))),
      }
    }

    /** Open the existing DOC-09 segmented fallback for an oversized file. */
    function codeFoldOpenSegmented(address, tabId) {
      if (getSnapshot().features?.segmentedPreview === false) return
      largePendingOpen.add(address)
      try {
        ctx.sidebarRight.openResource(address, { kind: LARGE_PREVIEW_KIND, replaceTab: tabId })
      } catch (_error) { /* the host tab may already be gone */ }
      finally { queueMicrotask(() => { largePendingOpen.delete(address) }) }
    }

    /** Plain read-only rows for large/fallback files; existing plain adapters read these markers. */
    function CodeFoldPlain(props) {
      const lines = props.text === '' ? ['' ] : props.text.split('\n')
      return h('div', {
        'data-textpreview-plain': '',
        'data-files-workbench-code-fold-plain': '',
        style: { ...codeFoldStyle.root, overflow: 'hidden' },
      },
        props.message === undefined ? null : h('div', { style: codeFoldStyle.status, role: 'status' }, props.message),
        h('div', { style: { ...codeFoldStyle.plain, padding: 0 } },
          lines.map((line, index) => h('div', {
            key: index,
            'data-textpreview-line': index + 1,
            style: { ...codeFoldStyle.plainRow, padding: '0 14px' },
          }, line === '' ? '\u00a0' : line))))
    }

    /**
     * The document body registered under `dsh-files-workbench/code-fold`.
     * @param {object} props - host document body props (content, wrap, resourceAddress, useTabInfo, scrollportRef).
     * @returns {import('react').ReactNode}
     */
    function CodeFoldBody(props) {
      const tab = props.useTabInfo().tab
      const specialPreview = props.specialPreview
      const resourceAddress = props.resourceAddress
      const path = specialPreview !== undefined
        ? specialPreview.path
        : navAddressPathOf(resourceAddress, FILE_PREFIX) ?? ''
      const sessionId = specialPreview !== undefined
        ? specialPreview.sessionId
        : navAddressSessionOf(resourceAddress, FILE_PREFIX) ?? tab.sessionId
      const hostId = navAddressHostOf(resourceAddress, FILE_PREFIX)
      const [editing, setEditing] = React.useState(() => docEditShouldStartEditing(sessionId, tab.id, path))
      /* DOC-21/22/23/24: nginx/Dockerfile/Git config/shebang tabs have their
       * own kind and dedicated chunk; every other path keeps the DOC-17
       * suffix lookup. */
      const language = specialPreview !== undefined ? specialPreview.language : codeFoldLanguageForPath(path)
      const revision = props.content?.kind === 'renderer' ? props.content.revision : props.revision
      const [state, setState] = React.useState({ phase: 'loading', text: '', version: '', large: false, errorCode: '', copyState: '', chunkFailed: false, phpPlain: false, retryTick: 0 })
      const [foldUi, setFoldUi] = React.useState({ canExpandAll: false, canCollapseAll: false })
      const contentRef = React.useRef(props.content)
      contentRef.current = props.content
      const docRef = React.useRef('')
      const controllerRef = React.useRef(undefined)
      const rootRef = React.useRef(null)
      const hostRef = React.useRef(null)
      const readTokenRef = React.useRef(0)
      const mountedRef = React.useRef(true)
      const lastNavigationRef = React.useRef(undefined)
      const copyTimerRef = React.useRef(0)

      React.useEffect(() => () => {
        mountedRef.current = false
        readTokenRef.current += 1
        if (copyTimerRef.current !== 0) clearTimeout(copyTimerRef.current)
      }, [])

      // Read the file on first mount and whenever the host asks for a new
      // renderer revision (automatic refresh / manual reload).
      React.useEffect(() => {
        if (typeof sessionId !== 'string' || sessionId === '' || typeof path !== 'string' || path === '' || language === '') {
          setState(previous => ({ ...previous, phase: 'error', errorCode: 'files-workbench/unavailable' }))
          return undefined
        }
        let cancelled = false
        const token = readTokenRef.current + 1
        readTokenRef.current = token
        const abort = new AbortController()
        const onAbort = () => abort.abort()
        if (tab?.signal !== undefined) tab.signal.addEventListener('abort', onAbort, { once: true })
        if (state.phase !== 'ready' && controllerRef.current === undefined) {
          setState(previous => ({ ...previous, phase: 'loading', errorCode: '', chunkFailed: false }))
        }
        void codeFoldReadDocument(sessionId, path, abort.signal, true, hostId).then(result => {
          if (cancelled || readTokenRef.current !== token || mountedRef.current !== true) return
          docRef.current = result.text
          if (typeof contentRef.current?.loaded === 'function') contentRef.current.loaded(result.version)
          if (result.large === true) {
            setState(previous => ({ ...previous, phase: 'plain', text: result.firstPage, version: result.version, large: true, errorCode: '', chunkFailed: false }))
            return
          }
          if (result.text === '') {
            setState(previous => ({ ...previous, phase: 'empty', text: '', version: result.version, large: false, errorCode: '', chunkFailed: false }))
            return
          }
          const phpPlain = language === 'php' ? codeFoldPhpPlain(result.text) : false
          setState(previous => ({ ...previous, phase: 'ready', text: result.text, version: result.version, large: false, errorCode: '', chunkFailed: false, phpPlain }))
        }).catch(error => {
          if (cancelled || readTokenRef.current !== token || mountedRef.current !== true) return
          if (error?.code === 'aborted' || abort.signal.aborted === true) return
          const code = typeof error?.code === 'string' ? error.code : 'gateway/internal'
          if (typeof contentRef.current?.failed === 'function') contentRef.current.failed()
          setState(previous => ({ ...previous, phase: 'error', errorCode: code, text: '', large: false, chunkFailed: false }))
        })
        return () => {
          cancelled = true
          abort.abort()
          if (tab?.signal !== undefined) tab.signal.removeEventListener('abort', onAbort)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [resourceAddress, revision, language, sessionId, path, state.retryTick])

      // Mount the lazy editor for the ready phase; a chunk failure degrades to
      // plain text (never a blank preview).
      React.useEffect(() => {
        if (editing || language === 'ini' || state.phase !== 'ready' || rootRef.current === null) return undefined
        let cancelled = false
        void Promise.all([codeFoldLoadCore(), codeFoldLoadLanguage(language)]).then(([core, languageChunk]) => {
          if (cancelled || rootRef.current === null || mountedRef.current !== true) return
          if (typeof core.mountEditor !== 'function') throw new Error('files-workbench/chunk-api-missing')
          const languageExtensions = typeof languageChunk.createLanguage === 'function'
            ? languageChunk.createLanguage(language, { plain: state.phpPlain === true, text: docRef.current })
            : []
          if (!Array.isArray(languageExtensions) || languageExtensions.length === 0) {
            throw new Error('files-workbench/language-chunk-empty')
          }
          const controller = core.mountEditor({
            parent: hostRef.current,
            doc: docRef.current,
            languageExtensions,
            wrap: props.wrap !== false,
            ariaLabel: codeFoldText('editorLabel'),
            onUpdate: update => {
              if (update.docChanged === true) codeFoldSearchDocChanged(rootRef.current)
              if (update.foldState !== undefined) setFoldUi(update.foldState)
            },
          })
          controllerRef.current = controller
          setFoldUi(controller.foldState())
          codeFoldControllers.set(rootRef.current, controller)
          codeFoldControllersLive.add(controller)
          if (typeof props.scrollportRef === 'function') {
            try { props.scrollportRef(controller.scrollDOM) } catch (_error) { /* host may be gone */ }
          }
          const initialNavigation = tab.navigation
          const initialLine = initialNavigation !== undefined && initialNavigation !== null
            && initialNavigation.params !== undefined && 'line' in initialNavigation.params
            ? initialNavigation.params.line
            : undefined
          if (initialLine !== undefined && Number.isFinite(Number(initialLine))) {
            lastNavigationRef.current = initialNavigation.revision
            controller.revealLine(Number(initialLine))
          }
        }).catch(() => {
          if (cancelled || mountedRef.current !== true) return
          setState(previous => previous.phase === 'ready'
            ? { ...previous, phase: 'plain', chunkFailed: true }
            : previous)
        })
        return () => {
          cancelled = true
          const controller = controllerRef.current
          controllerRef.current = undefined
          if (rootRef.current !== null) codeFoldControllers.delete(rootRef.current)
          if (controller !== undefined) {
            codeFoldControllersLive.delete(controller)
            if (typeof props.scrollportRef === 'function') {
              try { props.scrollportRef(null) } catch (_error) { /* host may be gone */ }
            }
            try { controller.destroy() } catch (_error) { /* already disposed */ }
          }
          setFoldUi({ canExpandAll: false, canCollapseAll: false })
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [state.phase, state.phpPlain, language, tab?.id, editing])

      // Replace the document without remounting; CodeMirror transactions keep
      // the selection and map folds where they still fit.
      React.useEffect(() => {
        const controller = controllerRef.current
        if (controller === undefined || state.phase !== 'ready') return
        if (controller.getText() === state.text) return
        controller.setDocument(state.text)
      }, [state.text, state.phase])

      React.useEffect(() => {
        const controller = controllerRef.current
        if (controller !== undefined) controller.setWrap(props.wrap !== false)
      }, [props.wrap])

      // Host navigation params: scroll/focus the requested line once per
      // navigation revision (DOC-01/FR-64 line positioning).
      React.useEffect(() => {
        const controller = controllerRef.current
        if (controller === undefined || state.phase !== 'ready') return
        const navigation = tab.navigation
        if (navigation === undefined || navigation === null) return
        const line = navigation.params !== undefined && 'line' in navigation.params ? navigation.params.line : undefined
        if (line === undefined || navigation.revision === lastNavigationRef.current) return
        lastNavigationRef.current = navigation.revision
        if (Number.isFinite(Number(line))) controller.revealLine(Number(line))
      }, [tab.navigation, state.phase])

      const retry = () => {
        try {
          if (typeof contentRef.current?.reload === 'function') {
            contentRef.current.reload()
            return
          }
        } catch (_error) { /* host handles the reload */ }
        // A nginx preview tab has no host `reload()`; bump the retry tick so
        // the read effect runs again.
        setState(previous => ({ ...previous, phase: 'loading', errorCode: '', retryTick: (previous.retryTick ?? 0) + 1 }))
      }

      const copyAll = () => {
        const controller = controllerRef.current
        const text = controller !== undefined ? controller.getText() : docRef.current
        if (text === '') return
        void navWriteClipboard(text).then(ok => {
          if (mountedRef.current !== true) return
          if (ok === false) {
            setState(previous => ({ ...previous, copyState: 'failed' }))
            navShowToast(codeFoldText('copyFailed'))
          } else {
            setState(previous => ({ ...previous, copyState: 'copied' }))
            if (copyTimerRef.current !== 0) clearTimeout(copyTimerRef.current)
            copyTimerRef.current = setTimeout(() => {
              copyTimerRef.current = 0
              if (mountedRef.current === true) setState(previous => ({ ...previous, copyState: '' }))
            }, 1600)
          }
        })
      }

      const foldAll = () => {
        const controller = controllerRef.current
        if (controller === undefined) return
        if (typeof controller.countFoldable === 'function' && controller.countFoldable() > CODE_FOLD_FOLD_ALL_LIMIT) {
          navShowToast(codeFoldText('foldLimit'))
          return
        }
        controller.foldAll()
      }

      const beginEdit = () => {
        docEditOpen({ sessionId, tabId: tab.id, path, contentId: resourceAddress })
        setEditing(true)
      }
      const finishEdit = result => {
        setEditing(false)
        if (typeof contentRef.current?.reload === 'function') {
          try { contentRef.current.reload(); return } catch (_error) { /* fall through to local update */ }
        }
        if (result !== undefined && result !== null) {
          const text = typeof result.text === 'string' ? result.text : ''
          setState(previous => ({
            ...previous,
            phase: text === '' ? 'empty' : 'ready',
            text,
            version: typeof result.version === 'string' && result.version !== '' ? result.version : previous.version,
            large: false, errorCode: '', chunkFailed: false,
            phpPlain: language === 'php' ? codeFoldPhpPlain(text) : false,
          }))
        }
      }

      const folding = codeFoldLanguageSupportsFolding(language)
      const hostIni = language === 'ini'
      const foldKnown = state.phase === 'ready'
        && (foldUi.canExpandAll === true || foldUi.canCollapseAll === true)
      const nothingFoldable = state.phase === 'ready' && foldKnown !== true
      const canExpandAll = foldKnown && foldUi.canExpandAll === true
      const canCollapseAll = foldKnown && foldUi.canCollapseAll === true
      const foldTitle = (enabled, activeKey, doneKey) => (state.phase !== 'ready'
        ? codeFoldText(activeKey)
        : nothingFoldable ? codeFoldText('noFoldable') : enabled ? codeFoldText(activeKey) : codeFoldText(doneKey))
      const editAvailable = state.phase === 'ready' || state.phase === 'empty'
      const toolbar = h('div', { style: codeFoldStyle.toolbar, role: 'toolbar', 'data-files-workbench-code-fold-toolbar': '' },
        folding && !hostIni ? h('button', {
          type: 'button', style: canCollapseAll ? codeFoldStyle.toolButton : codeFoldStyle.disabledToolButton,
          title: foldTitle(canCollapseAll, 'foldAll', 'foldAllDone'),
          'aria-label': codeFoldText('foldAll'), 'data-files-workbench-code-fold-all': '',
          disabled: !canCollapseAll,
          onClick: foldAll,
        }, codeFoldText('foldAll')) : null,
        folding && !hostIni ? h('button', {
          type: 'button', style: canExpandAll ? codeFoldStyle.toolButton : codeFoldStyle.disabledToolButton,
          title: foldTitle(canExpandAll, 'unfoldAll', 'unfoldAllDone'),
          'aria-label': codeFoldText('unfoldAll'), 'data-files-workbench-code-unfold-all': '',
          disabled: !canExpandAll,
          onClick: () => controllerRef.current?.unfoldAll(),
        }, codeFoldText('unfoldAll')) : null,
        hostIni ? null : h('button', {
          type: 'button', style: codeFoldStyle.toolButton, title: codeFoldText('copyCode'),
          'aria-label': codeFoldText('copyCode'), 'data-files-workbench-code-copy': '',
          onClick: copyAll,
        }, state.copyState === 'copied' ? codeFoldText('copied') : state.copyState === 'failed' ? codeFoldText('copyFailed') : codeFoldText('copyCode')),
        h('button', {
          type: 'button', style: editAvailable ? codeFoldStyle.toolButton : codeFoldStyle.disabledToolButton,
          disabled: !editAvailable, 'data-files-workbench-edit-open': '', title: docEditText('edit'),
          'aria-label': docEditText('edit'), onClick: editAvailable ? beginEdit : undefined,
        }, docEditText('edit')),
        props.toolbarExtra === undefined ? null : props.toolbarExtra)

      if (editing) {
        return h(DocumentEditorView, {
          sessionId, tabId: tab.id, path, contentId: resourceAddress,
          language: state.phpPlain === true ? 'php' : language,
          languageOptions: { plain: state.phpPlain === true, text: state.text },
          wrap: props.wrap !== false, scrollportRef: props.scrollportRef, onExit: finishEdit,
          autoExitOnUnavailable: getSnapshot().features?.ideEdit === true,
        })
      }

      if (state.phase === 'loading') {
        return h('div', { style: codeFoldStyle.root, 'data-files-workbench-code-fold-state': 'loading', ref: rootRef },
          toolbar,
          h('div', { style: codeFoldStyle.status, role: 'status' }, codeFoldText('loading')))
      }
      if (state.phase === 'empty') {
        return h('div', { style: codeFoldStyle.root, 'data-files-workbench-code-fold-state': 'empty', ref: rootRef },
          toolbar,
          h('div', { style: codeFoldStyle.status, role: 'status' }, codeFoldText('empty')))
      }
      if (state.phase === 'error') {
        const tooLarge = state.errorCode === 'workspace-file/too-large'
        return h('div', { style: codeFoldStyle.root, 'data-files-workbench-code-fold-state': 'error', ref: rootRef },
          toolbar,
          h('div', { style: codeFoldStyle.status, role: 'status', 'data-files-workbench-code-fold-error': state.errorCode },
            h('span', null, tooLarge ? codeFoldText('tooLarge') : codeFoldText('error')),
            h('button', { type: 'button', style: codeFoldStyle.retry, onClick: retry, 'data-files-workbench-code-retry': '' }, codeFoldText('retry')),
            tooLarge && getSnapshot().features?.segmentedPreview !== false
              ? h('button', {
                type: 'button', style: codeFoldStyle.retry, 'data-files-workbench-code-segmented': '',
                onClick: () => codeFoldOpenSegmented(resourceAddress, tab.id),
              }, largeText('button'))
              : null))
      }
      if (state.phase === 'plain') {
        return h(React.Fragment, null,
          h('div', { ref: rootRef, style: codeFoldStyle.root, 'data-files-workbench-code-fold-state': state.chunkFailed === true ? 'chunk-failed' : 'large' },
            toolbar,
            h(CodeFoldPlain, {
              text: state.large === true ? state.text : docRef.current,
              message: state.large === true ? codeFoldText('largeFile') : codeFoldText('languageUnavailable'),
            })))
      }
      if (language === 'ini') {
        const primitives = codeFoldHostPrimitivesApi()
        if (primitives !== null) {
          return h('div', {
            ref: rootRef,
            style: codeFoldStyle.root,
            'data-files-workbench-code-fold-state': 'host-ini',
          }, h(CodeFoldHostCodeConf, {
            text: state.text,
            path,
            wrap: props.wrap !== false,
            scrollportRef: props.scrollportRef,
            primitives,
          }))
        }
        return h('div', {
          ref: rootRef,
          style: codeFoldStyle.root,
          'data-files-workbench-code-fold-state': 'plain',
        }, h(CodeFoldPlain, { text: state.text, message: codeFoldText('languageUnavailable') }))
      }
      return h('div', {
        ref: rootRef,
        style: codeFoldStyle.root,
        'data-files-workbench-code-fold': '',
        'data-files-workbench-code-fold-state': 'ready',
        'data-files-workbench-code-fold-lang': language,
      },
        toolbar,
        h('div', { ref: hostRef, style: codeFoldStyle.editorHost, 'data-files-workbench-code-fold-editor': '' }))
    }
