    /* -------------------------------------------------- config viewer */

    /* React body for the DOC-18 fallback. It is a read-only highlighter: no
     * folding, no toolbar and no new search/selection takeover. Rows use the
     * host's plain-text markers so the existing generic adapters keep working. */
    const configPreviewStyle = {
      root: {
        display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0,
        background: 'transparent',
        color: 'var(--shiki-foreground, var(--dsw-alias-label-primary, inherit))',
        font: 'var(--dsw-font-markdown-code-block, 11px/19px var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace))',
      },
      scroller: { flex: '1 1 auto', minHeight: 0, overflow: 'auto', padding: 16 },
      row: { display: 'flex', alignItems: 'baseline', minHeight: '1lh' },
      gutter: {
        flex: '0 0 auto', textAlign: 'right', marginRight: 12,
        color: 'var(--dsw-alias-label-tertiary, inherit)', userSelect: 'none',
      },
      line: { flex: '1 1 auto', minWidth: 0, whiteSpace: 'pre' },
      wrappedLine: { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' },
      status: {
        padding: 14, color: 'var(--dsw-alias-label-tertiary, inherit)',
        fontSize: 13, lineHeight: 1.5,
      },
      retry: {
        marginLeft: 8, color: 'var(--dsw-alias-state-business-primary, inherit)',
        background: 'transparent', border: 'none', cursor: 'pointer', font: 'inherit',
      },
      banner: {
        padding: '6px 12px', color: 'var(--dsw-alias-label-secondary, inherit)',
        background: 'var(--dsw-alias-bg-layer-2, transparent)',
        borderBottom: '1px solid var(--dsw-alias-border-l1, transparent)',
        fontSize: 12, lineHeight: 1.5,
      },
      editToolbar: {
        display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px',
        borderBottom: '1px solid var(--dsw-alias-border-l1, transparent)',
      },
      editButton: {
        border: '1px solid var(--dsw-alias-border-l2, transparent)', background: 'transparent',
        color: 'inherit', borderRadius: 'var(--dsw-radius-sm, 4px)', padding: '2px 8px',
        font: 'inherit', fontSize: 12, cursor: 'pointer',
      },
    }

    /* Only the host theme's shiki token variables, each with a label fallback. */
    const CONFIG_PREVIEW_TOKEN_COLORS = {
      comment: 'var(--shiki-token-comment, var(--dsw-alias-label-tertiary, inherit))',
      key: 'var(--shiki-foreground, var(--dsw-alias-label-primary, inherit))',
      keyword: 'var(--shiki-token-keyword, var(--dsw-alias-label-primary, inherit))',
      negation: 'var(--shiki-token-keyword, var(--dsw-alias-label-primary, inherit))',
      anchor: 'var(--shiki-token-keyword, var(--dsw-alias-label-primary, inherit))',
      operator: 'var(--shiki-token-keyword, var(--dsw-alias-label-primary, inherit))',
      punctuation: 'var(--shiki-token-punctuation, var(--dsw-alias-label-tertiary, inherit))',
      quote: 'var(--shiki-token-string-expression, var(--shiki-token-string, var(--dsw-alias-label-primary, inherit)))',
      slash: 'var(--shiki-token-punctuation, var(--dsw-alias-label-tertiary, inherit))',
      directory: 'var(--shiki-token-punctuation, var(--dsw-alias-label-tertiary, inherit))',
      string: 'var(--shiki-token-string-expression, var(--shiki-token-string, var(--dsw-alias-label-primary, inherit)))',
      value: 'var(--shiki-foreground, var(--dsw-alias-label-primary, inherit))',
      path: 'var(--shiki-token-string, var(--dsw-alias-label-primary, inherit))',
      variable: 'var(--shiki-foreground, var(--dsw-alias-label-primary, inherit))',
      escape: 'var(--shiki-token-string-expression, var(--dsw-alias-label-primary, inherit))',
      glob: 'var(--shiki-token-keyword, var(--dsw-alias-label-primary, inherit))',
      charclass: 'var(--shiki-token-string-expression, var(--dsw-alias-label-primary, inherit))',
      attribute: 'var(--shiki-token-function, var(--dsw-alias-label-primary, inherit))',
      attrvalue: 'var(--shiki-token-string-expression, var(--shiki-token-string, var(--dsw-alias-label-primary, inherit)))',
      constant: 'var(--shiki-token-constant, var(--shiki-foreground, var(--dsw-alias-label-primary, inherit)))',
      section: 'var(--shiki-token-keyword, var(--dsw-alias-label-primary, inherit))',
      name: 'var(--shiki-token-function, var(--dsw-alias-label-primary, inherit))',
      function: 'var(--shiki-token-function, var(--dsw-alias-label-primary, inherit))',
      link: 'var(--shiki-token-string-expression, var(--shiki-token-string, var(--dsw-alias-label-primary, inherit)))',
      plain: 'inherit',
    }

    /**
     * The document body registered under `dsh-files-workbench/config-highlight`.
     * @param {object} props - host document body props.
     * @returns {import('react').ReactNode}
     */
    function ConfigPreviewBody(props) {
      const tab = props.useTabInfo().tab
      const resourceAddress = props.resourceAddress
      const path = navAddressPathOf(resourceAddress, FILE_PREFIX) ?? ''
      const sessionId = navAddressSessionOf(resourceAddress, FILE_PREFIX) ?? tab.sessionId
      const hostId = navAddressHostOf(resourceAddress, FILE_PREFIX)
      const language = configPreviewLanguageForPath(path)
      const revision = props.content?.kind === 'renderer' ? props.content.revision : undefined
      const [editing, setEditing] = React.useState(() => docEditShouldStartEditing(sessionId, tab.id, path))
      const [state, setState] = React.useState({
        phase: 'loading', text: '', version: '', errorCode: '', large: false, tokenFailed: false,
      })
      const [retryTick, setRetryTick] = React.useState(0)
      const contentRef = React.useRef(props.content)
      contentRef.current = props.content
      const rootRef = React.useRef(null)
      const scrollRef = React.useRef(null)
      const readTokenRef = React.useRef(0)
      const mountedRef = React.useRef(true)
      const lastNavigationRef = React.useRef(undefined)

      React.useEffect(() => () => {
        mountedRef.current = false
        readTokenRef.current += 1
      }, [])

      // Read once per mount and whenever the host asks for a new revision.
      React.useEffect(() => {
        if (typeof sessionId !== 'string' || sessionId === '' || typeof path !== 'string' || path === '') {
          setState(previous => ({ ...previous, phase: 'error', errorCode: 'files-workbench/unavailable' }))
          return undefined
        }
        let cancelled = false
        const token = readTokenRef.current + 1
        readTokenRef.current = token
        const abort = new AbortController()
        const onAbort = () => abort.abort()
        if (tab?.signal !== undefined) tab.signal.addEventListener('abort', onAbort, { once: true })
        void codeFoldReadDocument(sessionId, path, abort.signal, true, hostId).then(result => {
          if (cancelled || readTokenRef.current !== token || mountedRef.current !== true) return
          if (typeof contentRef.current?.loaded === 'function') contentRef.current.loaded(result.version)
          if (result.large === true) {
            setState({
              phase: 'plain', text: result.firstPage, version: result.version,
              errorCode: '', large: true, tokenFailed: false,
            })
            return
          }
          if (result.text === '') {
            setState({
              phase: 'empty', text: '', version: result.version,
              errorCode: '', large: false, tokenFailed: false,
            })
            return
          }
          let tokenFailed = false
          try {
            configPreviewTokenize(result.text, language)
          } catch (_error) {
            tokenFailed = true
          }
          setState({
            phase: tokenFailed ? 'plain' : 'ready', text: result.text, version: result.version,
            errorCode: '', large: false, tokenFailed,
          })
        }).catch(error => {
          if (cancelled || readTokenRef.current !== token || mountedRef.current !== true) return
          if (error?.code === 'aborted' || abort.signal.aborted === true) return
          const code = typeof error?.code === 'string' ? error.code : 'gateway/internal'
          if (typeof contentRef.current?.failed === 'function') contentRef.current.failed()
          setState({ phase: 'error', text: '', version: '', errorCode: code, large: false, tokenFailed: false })
        })
        return () => {
          cancelled = true
          abort.abort()
          if (tab?.signal !== undefined) tab.signal.removeEventListener('abort', onAbort)
        }
      }, [resourceAddress, revision, sessionId, path, language, retryTick])

      React.useEffect(() => {
        if (editing || (state.phase !== 'ready' && state.phase !== 'plain')) return
        if (typeof props.scrollportRef === 'function') {
          try { props.scrollportRef(scrollRef.current) } catch (_error) { /* host may be gone */ }
        }
      }, [state.phase, state.version, editing])

      // `.txt` files used to be host text-pages previews, where TextPreview
      // handled `params.line`. This renderer must scroll once per navigation
      // revision now that it owns the lines.
      React.useEffect(() => {
        if (state.phase !== 'ready' && state.phase !== 'plain') return
        const navigation = tab.navigation
        if (navigation === undefined || navigation === null) return
        const line = navigation.params !== undefined && 'line' in navigation.params ? navigation.params.line : undefined
        if (line === undefined || navigation.revision === lastNavigationRef.current) return
        lastNavigationRef.current = navigation.revision
        if (!Number.isFinite(Number(line))) return
        const row = scrollRef.current?.querySelector(`[data-textpreview-line="${Number(line)}"]`)
        if (row !== null && row !== undefined && typeof row.scrollIntoView === 'function') {
          row.scrollIntoView({ block: 'center' })
        }
      }, [tab.navigation, state.phase, state.version])

      const retry = () => {
        try {
          if (typeof contentRef.current?.reload === 'function') {
            contentRef.current.reload()
            return
          }
        } catch (_error) { /* fall through to a local re-read */ }
        setState(previous => ({ ...previous, phase: 'loading', errorCode: '' }))
        setRetryTick(value => value + 1)
      }

      const beginEdit = () => {
        docEditOpen({ sessionId, tabId: tab.id, path, contentId: resourceAddress })
        setEditing(true)
      }
      const finishEdit = () => {
        setEditing(false)
        try {
          if (typeof contentRef.current?.reload === 'function') contentRef.current.reload()
        } catch (_error) { /* host may be gone */ }
      }
      if (editing) {
        return h(DocumentEditorView, {
          sessionId, tabId: tab.id, path, contentId: resourceAddress,
          language: '', wrap: props.wrap !== false, scrollportRef: props.scrollportRef, onExit: finishEdit,
          autoExitOnUnavailable: getSnapshot().features?.ideEdit === true,
        })
      }
      const editAvailable = state.phase === 'empty'
        || ((state.phase === 'ready' || state.phase === 'plain') && state.large !== true)
      const editButton = h('button', {
        type: 'button', style: configPreviewStyle.editButton, disabled: !editAvailable,
        'data-files-workbench-edit-open': '', title: docEditText('edit'), 'aria-label': docEditText('edit'),
        onClick: editAvailable ? beginEdit : undefined,
      }, docEditText('edit'))
      const editToolbar = h('div', { style: configPreviewStyle.editToolbar, role: 'toolbar', 'data-files-workbench-config-toolbar': '' }, editButton)

      const displayLanguage = language === '' ? 'plain' : language
      if (state.phase === 'loading') {
        return h('div', {
          ref: rootRef, style: configPreviewStyle.root,
          [CONFIG_PREVIEW_ROOT_ATTR]: '', [CONFIG_PREVIEW_STATE_ATTR]: 'loading',
          [CONFIG_PREVIEW_LANG_ATTR]: displayLanguage,
        }, h('div', { style: configPreviewStyle.status, role: 'status' }, codeFoldText('loading')))
      }
      if (state.phase === 'empty') {
        return h('div', {
          ref: rootRef, style: configPreviewStyle.root,
          [CONFIG_PREVIEW_ROOT_ATTR]: '', [CONFIG_PREVIEW_STATE_ATTR]: 'empty',
          [CONFIG_PREVIEW_LANG_ATTR]: displayLanguage,
        }, editToolbar, h('div', { style: configPreviewStyle.status, role: 'status' }, codeFoldText('empty')))
      }
      if (state.phase === 'error') {
        const tooLarge = state.errorCode === 'workspace-file/too-large'
        return h('div', {
          ref: rootRef, style: configPreviewStyle.root,
          [CONFIG_PREVIEW_ROOT_ATTR]: '', [CONFIG_PREVIEW_STATE_ATTR]: 'error',
          [CONFIG_PREVIEW_LANG_ATTR]: displayLanguage, 'data-files-workbench-config-path': path,
        },
          h('div', { style: configPreviewStyle.status, role: 'status', 'data-files-workbench-config-error': state.errorCode },
            h('span', null, tooLarge ? codeFoldText('tooLarge') : codeFoldText('error')),
            h('button', {
              type: 'button', style: configPreviewStyle.retry, onClick: retry,
              'data-files-workbench-config-retry': '',
            }, codeFoldText('retry')),
            tooLarge && getSnapshot().features?.segmentedPreview !== false
              ? h('button', {
                type: 'button', style: configPreviewStyle.retry, 'data-files-workbench-config-segmented': '',
                onClick: () => codeFoldOpenSegmented(resourceAddress, tab.id),
              }, largeText('button'))
              : null))
      }
      const tokenLanguage = state.phase === 'ready' ? language : ''
      const rows = configPreviewTokenize(state.text, tokenLanguage)
      /* Match the host CodeBlock's numbered gutters (DOC-17/TextPreview code):
       * width = max(2, digits)ch, 12px gap, 16px pre padding. */
      const gutterWidth = Math.max(2, String(Math.max(1, rows.length)).length) + 'ch'
      const wrap = props.wrap !== false
      const message = state.large === true
        ? codeFoldText('largeFile')
        : state.tokenFailed === true
          ? codeFoldText('languageUnavailable')
          : ''
      return h('div', {
        ref: rootRef, style: configPreviewStyle.root,
        [CONFIG_PREVIEW_ROOT_ATTR]: '', [CONFIG_PREVIEW_STATE_ATTR]: state.phase,
        [CONFIG_PREVIEW_LANG_ATTR]: displayLanguage, 'data-files-workbench-config-path': path,
      },
        editToolbar,
        message === '' ? null : h('div', { style: configPreviewStyle.banner, role: 'status' }, message),
        h('div', {
          ref: scrollRef, 'data-textpreview-plain': '', style: configPreviewStyle.scroller,
        }, rows.map(row => h('div', { key: row.line, style: configPreviewStyle.row },
          h('span', { 'aria-hidden': 'true', style: { ...configPreviewStyle.gutter, width: gutterWidth } }, String(row.line)),
          h('div', {
            'data-textpreview-line': row.line,
            style: wrap ? { ...configPreviewStyle.line, ...configPreviewStyle.wrappedLine } : configPreviewStyle.line,
          }, row.segments.length === 0
            ? ''
            : row.segments.map((segment, index) => h('span', {
              key: index,
              style: segment.cls === 'plain'
                ? undefined
                : { color: CONFIG_PREVIEW_TOKEN_COLORS[segment.cls] ?? 'inherit' },
            }, segment.text)))))))
    }
