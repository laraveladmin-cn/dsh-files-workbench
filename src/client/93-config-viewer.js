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
      scroller: { flex: '1 1 auto', minHeight: 0, overflow: 'auto', padding: '12px 0' },
      row: { display: 'flex', alignItems: 'baseline', minHeight: '1lh' },
      gutter: {
        minWidth: 44, flex: '0 0 auto', textAlign: 'right', padding: '0 8px 0 16px',
        color: 'var(--dsw-alias-label-tertiary, inherit)', userSelect: 'none',
      },
      line: { flex: '1 1 auto', minWidth: 0, paddingRight: 16, whiteSpace: 'pre' },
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
      const language = configPreviewLanguageForPath(path)
      const revision = props.content?.kind === 'renderer' ? props.content.revision : undefined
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
        void codeFoldReadDocument(sessionId, path, abort.signal).then(result => {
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
        if (state.phase !== 'ready' && state.phase !== 'plain') return
        if (typeof props.scrollportRef === 'function') {
          try { props.scrollportRef(scrollRef.current) } catch (_error) { /* host may be gone */ }
        }
      }, [state.phase, state.version])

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

      const displayLanguage = language === 'dotenv' || language === 'gitignore' || language === 'gitattributes'
        ? language
        : 'plain'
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
        }, h('div', { style: configPreviewStyle.status, role: 'status' }, codeFoldText('empty')))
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
        message === '' ? null : h('div', { style: configPreviewStyle.banner, role: 'status' }, message),
        h('div', {
          ref: scrollRef, 'data-textpreview-plain': '', style: configPreviewStyle.scroller,
        }, rows.map(row => h('div', { key: row.line, style: configPreviewStyle.row },
          h('span', { 'aria-hidden': 'true', style: configPreviewStyle.gutter }, String(row.line)),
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
