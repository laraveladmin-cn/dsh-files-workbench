    /* ------------------------------------------ segmented preview viewer */

    /* The host document preview reads UTF-8 text by lines. A single line above
     * its 2 MiB page cap therefore fails as `workspace-file/too-large` and no
     * amount of retrying can help. This fallback is deliberately narrow:
     *
     * - it is offered only in that failure's empty state, never for ordinary
     *   files, other failures or binary data;
     * - it is a separate tab type opened on demand, so the host keeps owning
     *   every preview it can render;
     * - each read is one bounded byte window (256 KiB) through the host's
     *   existing readBytes remote, decoded as UTF-8 and hard-wrapped into at
     *   most 2,000 display rows — no whole-file buffer, no highlighting, no
     *   automatic continuation, so a pathological file cannot freeze the pane.
     */
    const LARGE_PREVIEW_ID = 'dsh-files-workbench/large-preview'
    const LARGE_PREVIEW_KIND = 'files-workbench-large-preview'
    const LARGE_PREVIEW_ENTRY_ID = LARGE_PREVIEW_ID + '/entry'
    const LARGE_PREVIEW_PATTERNS = [FILE_PREFIX + '**']
    const LARGE_PREVIEW_TAB_ATTR = '[data-sidebar-right-tab]'
    const LARGE_PREVIEW_FAILED_ATTR = '[data-textpreview-failed]'
    const LARGE_PREVIEW_TIMEOUT_MS = 20000
    const LARGE_PREVIEW_HISTORY_MAX = 100
    /* Addresses the user explicitly asked to open as segmented previews. The
     * router's canOpen checks this set (and already-open fallback tabs) so a
     * normal file click still goes to the host's own preview. */
    const largePendingOpen = new Set()

    /** One string from the segmented preview's own 19-locale table. */
    function largeText(key, vars) {
      const table = LARGE_PREVIEW_STRINGS[navActiveLocale()] ?? LARGE_PREVIEW_STRINGS.en
      const template = table[key] ?? LARGE_PREVIEW_STRINGS.en[key] ?? key
      if (vars === undefined || vars === null) return template
      return template.replace(/\{(\w+)\}/g, (match, name) => {
        const value = vars[name]
        return value === undefined || value === null ? match : String(value)
      })
    }

    /** Read one bounded byte window through the host's existing file remote. */
    function largeReadWindow(sessionId, path, offset, length, signal, hostId) {
      const service = ctx.remote === undefined ? undefined : ctx.remote.workspaceFiles
      if (service === undefined || service === null || typeof service.readBytes !== 'function') {
        const failure = new Error('workspace-files-unavailable')
        failure.code = 'files-workbench/unavailable'
        return Promise.reject(failure)
      }
      // Remote calls resolve with a RemoteResult envelope; a declared Host
      // failure (including `workspace-file/too-large`) is in `result.error`.
      try {
        return Promise.resolve(service.readBytes(sessionId, workspaceFileLocation(path, hostId), { range: { offset, length } }, signal)).then(result => {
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

    /** The tab holding one node, if it is still in the sidebar inventory. */
    function largeTabOfNode(node) {
      const element = node !== null && node !== undefined && node.nodeType === 3 ? node.parentElement : node
      if (!(element instanceof Element)) return undefined
      const holder = element.closest(LARGE_PREVIEW_TAB_ATTR)
      const tabId = holder === null || holder === undefined ? undefined : holder.getAttribute('data-sidebar-right-tab')
      if (typeof tabId !== 'string' || tabId === '') return undefined
      return ctx.sidebarRight.openTabs.getSnapshot().find(tab => tab.tabId === tabId)
    }

    /** The file address the failed host preview already named. */
    function largeAddressOf(props, tab) {
      if (tab !== undefined && typeof tab.contentId === 'string' && tab.contentId.startsWith(FILE_PREFIX)) {
        return tab.contentId
      }
      const absolute = props.absolutePath
      const sessionId = props.sessionId
      if (typeof absolute !== 'string' || absolute === '' || typeof sessionId !== 'string' || sessionId === '') return undefined
      return fileAddressOf(sessionId, '', absolute)
    }

    /** Whether the segmented type may claim this address right now. */
    function largePreviewCanOpen(address) {
      if (getSnapshot().features?.segmentedPreview === false) return false
      if (largePendingOpen.has(address)) return true
      return ctx.sidebarRight.openTabs.getSnapshot().some(tab => tab.kind === LARGE_PREVIEW_KIND && tab.contentId === address)
    }

    /** The tab chip title for the fallback type. */
    function largePreviewTitle(address) {
      const name = navBasename(navAddressPathOf(address)) || 'file'
      return name + ' · ' + largeText('tabSuffix')
    }

    /** Replace the failed host tab with the segmented view, or reveal one already open. */
    function largeOpenFromEntry(props, node) {
      if (getSnapshot().features?.segmentedPreview === false) return
      const tab = largeTabOfNode(node)
      const address = largeAddressOf(props, tab)
      if (address === undefined) return
      largePendingOpen.add(address)
      try {
        ctx.sidebarRight.openResource(address, {
          kind: LARGE_PREVIEW_KIND,
          ...(tab === undefined ? {} : { replaceTab: tab.tabId }),
        })
      } catch (error) {
        navShowToast(largeText('failed', { message: error instanceof Error ? error.message : String(error) }))
      } finally {
        // The open commits synchronously; the open-tab lookup keeps canOpen
        // true afterwards, so the pending marker can be dropped in a microtask.
        queueMicrotask(() => { largePendingOpen.delete(address) })
      }
    }

    /**
     * The oversized-file entry in the host preview's empty state. The host
     * renders this slot for `not-text` and `too-large`; only the latter gets a
     * button, decided from the host's documented failure marker on the
     * enclosing empty state. The marker is read, never written.
     */
    function LargePreviewEntry(props) {
      const state = useWorkbenchState()
      const holderRef = React.useRef(null)
      const [tooLarge, setTooLarge] = React.useState(false)
      const translate = typeof props.t === 'function' ? props.t : (key, vars) => largeText(key, vars)
      React.useLayoutEffect(() => {
        const holder = holderRef.current
        const host = holder === null || holder === undefined ? null : holder.closest(LARGE_PREVIEW_FAILED_ATTR)
        if (host === null || host === undefined) {
          setTooLarge(false)
          return undefined
        }
        const sync = () => {
          setTooLarge(host.getAttribute('data-textpreview-failed') === 'workspace-file/too-large')
        }
        sync()
        if (typeof MutationObserver !== 'function') return undefined
        const observer = new MutationObserver(sync)
        observer.observe(host, { attributes: true, attributeFilter: ['data-textpreview-failed'] })
        return () => { observer.disconnect() }
      }, [props.absolutePath])
      const enabled = state.features?.segmentedPreview !== false
      const path = props.absolutePath
      if (enabled === false || tooLarge === false || typeof path !== 'string' || path === '') {
        return h('span', { ref: holderRef, style: { display: 'none' } })
      }
      const label = translate('button')
      return h('span', { ref: holderRef, style: style.segmentEntry, 'data-files-workbench-segmented-entry': '' },
        h('button', {
          type: 'button',
          style: style.segmentButton,
          title: label,
          'aria-label': label,
          'data-files-workbench-segmented-open': '',
          onClick: event => {
            event.preventDefault()
            event.stopPropagation()
            largeOpenFromEntry(props, event.currentTarget)
          },
        }, h(IconSegment, { size: 18 }), h('span', null, label)))
    }

    /** The optional "locate in the pinned tree" action, kept small so the
     * 2,000-row reader does not subscribe to every workbench state change. */
    function LargePreviewLocate(props) {
      const state = useWorkbenchState()
      if (props.path === '' || state.features?.locate === false || state.pins[props.pageKey] !== true) return null
      return h(IconAction, {
        title: navMenuText('locate'),
        probe: 'data-files-workbench-segmented-locate',
        onClick: () => { void locateFileInTree(props.path) },
      }, h(IconLocate))
    }

    /**
     * The segmented reader itself. It owns only the current window and a small
     * back stack of cursor snapshots; closing or navigating away aborts the one
     * in-flight request.
     */
    function LargePreviewBody(props) {
      const info = props.useTabInfo()
      const state = useWorkbenchState()
      const tab = info.tab
      const translate = typeof props.t === 'function' ? props.t : (key, vars) => largeText(key, vars)
      const address = typeof tab.contentId === 'string' ? tab.contentId : ''
      const path = navAddressPathOf(address) ?? ''
      const sessionId = navAddressSessionOf(address) ?? ''
      const hostId = navAddressHostOf(address, FILE_PREFIX)
      const pageKey = sessionKey(sessionId)
      const scrollRef = React.useRef(null)
      const rootRef = React.useRef(null)
      const viewRef = React.useRef(undefined)
      const abortRef = React.useRef(null)
      const cleanupRef = React.useRef(null)
      const requestRef = React.useRef(0)
      const chunkRef = React.useRef(LARGE_PREVIEW_MAX_BYTES)
      const loadedRef = React.useRef(undefined)
      const lastRequestRef = React.useRef(undefined)
      const nextRef = React.useRef({ lineBase: 1, startsMidLine: false, version: undefined, total: undefined })
      const historyRef = React.useRef([])
      const signalRef = React.useRef(tab.signal)
      signalRef.current = tab.signal
      const jumpRef = React.useRef(null)
      const [historyDepth, setHistoryDepth] = React.useState(0)
      const [copyState, setCopyState] = React.useState('')
      const [view, setView] = React.useState({
        phase: 'loading',
        rows: [],
        text: '',
        start: 0,
        end: 0,
        eof: false,
        total: undefined,
        invalid: false,
        nul: false,
        partial: false,
        changed: false,
        relative: false,
        error: undefined,
      })

      const load = React.useCallback((offset, cursor) => {
        if (path === '' || sessionId === '') {
          setView(previous => ({ ...previous, phase: 'error', error: { kind: 'unavailable' } }))
          return
        }
        const requestId = requestRef.current + 1
        requestRef.current = requestId
        lastRequestRef.current = { offset, cursor }
        if (cleanupRef.current !== null) cleanupRef.current()
        if (abortRef.current !== null) abortRef.current.abort()
        const controller = new AbortController()
        abortRef.current = controller
        const signal = signalRef.current
        const onAbort = () => { controller.abort() }
        if (signal !== undefined && signal.aborted !== true) signal.addEventListener('abort', onAbort, { once: true })
        let timedOut = false
        const timer = setTimeout(() => {
          timedOut = true
          controller.abort()
        }, LARGE_PREVIEW_TIMEOUT_MS)
        const finish = () => {
          clearTimeout(timer)
          if (signal !== undefined) signal.removeEventListener('abort', onAbort)
          if (abortRef.current === controller) abortRef.current = null
          if (cleanupRef.current === finish) cleanupRef.current = null
        }
        cleanupRef.current = finish
        setView(previous => ({ ...previous, phase: 'loading' }))
        const attempt = length => largeReadWindow(sessionId, path, offset, length, controller.signal, hostId).catch(error => {
          if (error !== null && typeof error === 'object'
            && error.code === 'workspace-file/too-large'
            && length > LARGE_PREVIEW_MIN_BYTES) {
            const limit = error.details === undefined ? undefined : Number(error.details.limit)
            const next = Number.isFinite(limit) && limit > LARGE_PREVIEW_MIN_BYTES
              ? Math.min(length, Math.max(LARGE_PREVIEW_MIN_BYTES, Math.floor(limit / 2)))
              : Math.max(LARGE_PREVIEW_MIN_BYTES, Math.floor(length / 2))
            chunkRef.current = next
            return attempt(next)
          }
          throw error
        })
        attempt(chunkRef.current).then(result => {
          if (requestRef.current !== requestId) {
            finish()
            return
          }
          finish()
          const data = result === undefined || result === null ? undefined : result.data
          if (!(data instanceof Uint8Array)) {
            setView(previous => ({ ...previous, phase: 'error', error: { kind: 'failed', message: 'invalid-read' } }))
            return
          }
          const start = Number.isFinite(result.offset) ? result.offset : offset
          const total = Number.isFinite(result.bytes) ? result.bytes : cursor.total
          const version = typeof result.version === 'string' ? result.version : cursor.version
          let active = cursor
          let changed = cursor.changed === true
          if (active.version !== undefined && version !== undefined && active.version !== version) {
            if (start > 0) {
              historyRef.current = []
              setHistoryDepth(0)
              load(0, { lineBase: 1, startsMidLine: false, version, total, changed: true })
              return
            }
            changed = true
          }
          active = { ...active, version }
          const plan = largeSegmentPlan({
            bytes: data,
            offset: start,
            hostEof: result.eof === true,
            lineBase: active.lineBase,
            startsMidLine: active.startsMidLine,
            maxBytes: chunkRef.current,
            maxRows: LARGE_PREVIEW_MAX_ROWS,
            maxChars: LARGE_PREVIEW_MAX_CHARS,
          })
          loadedRef.current = { offset: start, cursor: active, plan, version, total }
          nextRef.current = {
            lineBase: plan.nextLineBase,
            startsMidLine: plan.nextStartsMidLine,
            version,
            total,
          }
          setView({
            phase: 'ready',
            rows: plan.rows,
            text: plan.text,
            start,
            end: plan.endOffset,
            eof: plan.eof,
            total,
            invalid: plan.invalid,
            nul: plan.nul,
            partial: !plan.endsWithNewline && !plan.eof,
            changed,
            relative: plan.lineBase === null,
            error: undefined,
          })
        }, error => {
          if (requestRef.current !== requestId) {
            finish()
            return
          }
          finish()
          if (timedOut === false && controller.signal.aborted) return
          const kind = timedOut
            ? 'timeout'
            : error !== null && typeof error === 'object' && error.code === 'files-workbench/unavailable'
              ? 'unavailable'
              : 'failed'
          const message = error !== null && typeof error === 'object' && typeof error.message === 'string'
            ? error.message
            : String(error)
          setView(previous => ({ ...previous, phase: 'error', error: { kind, message } }))
        })
      }, [path, sessionId, hostId])

      viewRef.current = view

      React.useEffect(() => {
        const tabId = typeof tab.tabId === 'string' ? tab.tabId : ''
        if (tabId === '') return undefined
        return searchSegmentedTrack(tabId, {
          busy: () => viewRef.current !== undefined && viewRef.current.phase === 'loading',
          jumpToByte: offset => {
            historyRef.current = []
            setHistoryDepth(0)
            load(offset, {
              lineBase: null,
              startsMidLine: true,
              version: nextRef.current.version,
              total: nextRef.current.total,
            })
          },
          window: () => {
            const loaded = loadedRef.current
            return loaded === undefined ? undefined : { byteStart: loaded.plan.offset, rows: loaded.plan.rows }
          },
        })
      }, [tab.tabId, load])

      React.useEffect(() => {
        load(0, { lineBase: 1, startsMidLine: false, version: undefined, total: undefined })
        return () => {
          requestRef.current += 1
          if (cleanupRef.current !== null) cleanupRef.current()
          if (abortRef.current !== null) abortRef.current.abort()
        }
      }, [load])

      React.useLayoutEffect(() => {
        if (scrollRef.current !== null) scrollRef.current.scrollTop = 0
      }, [view.start, view.phase])

      const goNext = () => {
        const current = loadedRef.current
        if (current === undefined || view.phase === 'loading' || view.eof) return
        historyRef.current.push({ offset: current.offset, cursor: current.cursor })
        if (historyRef.current.length > LARGE_PREVIEW_HISTORY_MAX) historyRef.current.shift()
        setHistoryDepth(historyRef.current.length)
        load(current.plan.endOffset, nextRef.current)
      }

      const goPrev = () => {
        if (view.phase === 'loading') return
        const entry = historyRef.current.pop()
        if (entry === undefined) {
          setHistoryDepth(0)
          return
        }
        setHistoryDepth(historyRef.current.length)
        load(entry.offset, entry.cursor)
      }

      const reloadFromStart = () => {
        if (view.phase === 'loading') return
        historyRef.current = []
        setHistoryDepth(0)
        load(0, {
          lineBase: 1,
          startsMidLine: false,
          version: nextRef.current.version,
          total: nextRef.current.total,
        })
      }

      const jumpTo = () => {
        if (view.phase === 'loading') return
        const input = jumpRef.current
        const target = largeParseOffset(input === null ? '' : input.value, view.total)
        if (target === undefined) {
          navShowToast(translate('jumpInvalid', { total: totalLabel }))
          return
        }
        if (input !== null) input.value = ''
        historyRef.current = []
        setHistoryDepth(0)
        load(target, {
          lineBase: null,
          startsMidLine: true,
          version: nextRef.current.version,
          total: nextRef.current.total,
        })
      }

      const retry = () => {
        const last = lastRequestRef.current
        if (last === undefined) {
          load(0, { lineBase: 1, startsMidLine: false, version: undefined, total: undefined })
          return
        }
        load(last.offset, last.cursor)
      }

      const copySegment = () => {
        if (view.text === '' || view.phase === 'loading') return
        void navWriteClipboard(view.text).then(copied => {
          if (!copied) {
            navShowToast(translate('copyFailed'))
            return
          }
          setCopyState('copied')
          setTimeout(() => { setCopyState('') }, 1600)
        }).catch(() => { navShowToast(translate('copyFailed')) })
      }

      const openSearch = () => {
        const root = rootRef.current
        if (root === null) return
        searchToggle({ node: root, classified: { kind: 'segmented', body: root, hint: false } }, root)
      }

      const copyPath = () => {
        if (path === '') return
        void navWriteClipboard(path).then(copied => {
          navShowToast(copied ? translate('copied') : translate('copyFailed'))
        }).catch(() => { navShowToast(translate('copyFailed')) })
      }

      const totalLabel = view.total === undefined ? '—' : largeFormatBytes(view.total)
      const failureText = view.error === undefined
        ? ''
        : view.error.kind === 'timeout'
          ? translate('timeout')
          : view.error.kind === 'unavailable'
            ? translate('unavailable')
            : translate('failed', { message: view.error.message ?? '' })
      const percent = largePercentOf(view.end, view.total)
      const busy = view.phase === 'loading'
      const canPrev = historyDepth > 0 && busy === false
      const canNext = view.eof === false && busy === false && loadedRef.current !== undefined
      const canCopy = view.text !== '' && busy === false
      const warnings = []
      if (view.changed) warnings.push(h('div', { key: 'changed', style: style.largeWarning }, translate('changed')))
      if (view.invalid) warnings.push(h('div', { key: 'invalid', style: style.largeWarning }, translate('warningInvalid')))
      if (view.nul) warnings.push(h('div', { key: 'nul', style: style.largeWarning }, translate('warningNul')))
      const rows = React.useMemo(() => view.rows.map((row, index) => h('div', {
        key: index,
        style: style.largeRow,
        'data-files-workbench-large-line': row.line === null ? '' : row.line,
        ...(row.continuation === true ? { 'data-files-workbench-large-continuation': '' } : {}),
      },
      h('span', { style: style.largeGutter, 'aria-hidden': 'true' },
        row.continuation ? '' : row.line === null ? '·' : String(row.line)),
      h('span', { style: style.largeText, 'data-files-workbench-large-text': '' }, row.text === '' ? '\u00a0' : row.text))), [view.rows])
      const errorNote = view.phase === 'error' && view.rows.length > 0
        ? h('div', { style: style.largeNote },
          h('span', null, failureText),
          view.error.kind === 'unavailable' ? null : h('button', {
            type: 'button',
            style: style.largeButton,
            onClick: retry,
          }, translate('retry')))
        : null
      const loadingNote = view.phase === 'loading' && view.rows.length > 0
        ? h('div', { style: style.largeNote }, translate('loading'))
        : null
      const bodyRows = view.rows.length === 0
        ? h('div', { style: style.largeEmpty },
          view.phase === 'error'
            ? h(React.Fragment, null,
              h('span', null, failureText),
              view.error.kind === 'unavailable' ? null : h('button', {
                type: 'button',
                style: style.largeButton,
                onClick: retry,
              }, translate('retry')))
            : h('span', null, view.phase === 'ready' && view.eof
              ? (view.total === 0 || view.start === 0 ? translate('empty') : translate('eof'))
              : translate('loading')))
        : h(React.Fragment, null, errorNote, loadingNote, rows)

      return h('div', {
        ref: rootRef,
        style: style.largeRoot,
        'data-files-workbench-segmented': '',
        ...(typeof tab.tabId === 'string' && tab.tabId !== '' ? { 'data-sidebar-right-tab': tab.tabId } : {}),
        'aria-label': translate('button'),
        dir: 'auto',
      },
      h('div', { style: style.largeHeader },
        h('div', { style: style.largePathBlock },
          h('div', { style: style.largePathLine },
            h('span', { style: style.largeName, title: path }, navBasename(path) || path || address),
            h('span', { style: style.largeDir, title: path }, navDirname(path))),
          h('div', { style: style.largeMeta },
            h('span', { style: style.largeBadge }, translate('tabSuffix')),
            h('span', null, translate('segmentRange', {
              start: largeFormatBytes(view.start),
              end: largeFormatBytes(view.end),
              total: totalLabel,
            })),
            percent === undefined ? null : h('span', null, percent + '%'),
            view.relative ? h('span', null, translate('lineUnknown')) : null)),
        h('div', { style: style.largeHeaderActions },
          h(LargePreviewLocate, { path, pageKey }),
          h(IconAction, {
            title: navMenuText('copyPath'),
            probe: 'data-files-workbench-segmented-copy-path',
            onClick: copyPath,
          }, h(IconCopy)))),
      h('div', { style: style.largeToolbar },
        h('button', {
          type: 'button',
          style: { ...style.largeButton, ...(canPrev ? {} : style.largeButtonDisabled) },
          disabled: canPrev === false,
          onClick: goPrev,
          'data-files-workbench-segmented-prev': '',
        }, h(IconArrowLeft, { size: 13 }), translate('prev')),
        h('button', {
          type: 'button',
          style: { ...style.largeButton, ...(canNext ? {} : style.largeButtonDisabled) },
          disabled: canNext === false,
          onClick: goNext,
          'data-files-workbench-segmented-next': '',
        }, translate('next'), h(IconArrowRight, { size: 13 })),
        h('button', {
          type: 'button',
          style: { ...style.largeButton, color: COLORS.muted, ...(busy ? style.largeButtonDisabled : {}) },
          disabled: busy,
          onClick: reloadFromStart,
        }, translate('reload')),
        h('button', {
          type: 'button',
          style: { ...style.largeButton, color: COLORS.muted, ...(canCopy ? {} : style.largeButtonDisabled) },
          disabled: canCopy === false,
          onClick: copySegment,
        }, copyState === 'copied' ? translate('copied') : translate('copySegment')),
        state.features?.previewSearch === false ? null : h('button', {
          type: 'button',
          style: style.largeButton,
          onClick: openSearch,
          'data-files-workbench-segmented-search': '',
        }, searchText('search')),
        h('div', { style: style.largeJumpRow },
          h('span', { style: style.largeJumpLabel }, translate('jumpLabel')),
          h('input', {
            ref: jumpRef,
            type: 'text',
            inputMode: 'numeric',
            defaultValue: '',
            placeholder: String(view.start),
            'aria-label': translate('jumpLabel'),
            style: style.largeInput,
            onKeyDown: event => {
              if (event.key === 'Enter') {
                event.preventDefault()
                jumpTo()
              }
            },
          }),
          h('button', {
            type: 'button',
            style: { ...style.largeButton, ...(busy ? style.largeButtonDisabled : {}) },
            disabled: busy,
            onClick: jumpTo,
          }, translate('jumpGo')))),
      warnings,
      busy ? h('div', { style: style.largeLoadingBar, 'data-files-workbench-large-loading': '' }) : null,
      h('div', {
        ref: scrollRef,
        style: style.largeScroll,
        tabIndex: 0,
        'aria-busy': busy,
        'data-files-workbench-large-scroll': '',
      }, bodyRows),
      h('div', { style: style.largeFooter },
        h('span', null, translate('readOnly', { size: largeFormatBytes(LARGE_PREVIEW_MAX_BYTES) })),
        view.partial ? h('span', null, translate('partial')) : null,
        view.eof ? h('span', null, translate('eof')) : null))
    }
