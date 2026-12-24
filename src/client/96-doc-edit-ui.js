    /* ---------------------------------------------- document edit UI */

    /* DOC-34: shared editable body for every supported preview carrier. The
     * heavy editing primitives come from CodeMirror (@codemirror/commands for
     * history/defaultKeymap); this component only owns the toolbar, status and
     * save/discard/conflict controls. */
    const docEditStyle = {
      root: {
        display: 'flex', flexDirection: 'column', flex: '1 1 auto', width: '100%', minWidth: 0, minHeight: 0, height: '100%',
        color: 'var(--shiki-foreground, var(--dsw-alias-label-primary, inherit))',
        font: 'var(--dsw-font-markdown-code-block, 11px/19px var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace))',
      },
      toolbar: {
        display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 4, padding: '6px 10px',
        borderBottom: '1px solid var(--dsw-alias-border-l1, transparent)',
      },
      statusSlot: { position: 'relative', display: 'inline-block', flex: '0 0 auto', minWidth: 0, maxWidth: '100%', marginRight: 'auto' },
      button: {
        border: '1px solid var(--dsw-alias-border-l2, transparent)', background: 'transparent', color: 'inherit',
        borderRadius: 'var(--dsw-radius-sm, 4px)', padding: '2px 6px', font: 'inherit', fontSize: 12, cursor: 'pointer',
      },
      activeButton: {
        border: '1px solid var(--dsw-alias-state-business-primary, currentColor)', background: 'var(--dsw-alias-interactive-bg-active, transparent)',
        color: 'inherit', borderRadius: 'var(--dsw-radius-sm, 4px)', padding: '2px 6px', font: 'inherit', fontSize: 12, cursor: 'pointer',
      },
      disabledButton: {
        border: '1px solid var(--dsw-alias-border-l2, transparent)', background: 'transparent', color: 'inherit',
        borderRadius: 'var(--dsw-radius-sm, 4px)', padding: '2px 6px', font: 'inherit', fontSize: 12, cursor: 'not-allowed', opacity: 0.42,
      },
      status: {
        color: 'var(--dsw-alias-label-secondary, inherit)', fontSize: 12, whiteSpace: 'nowrap', lineHeight: '18px',
        display: 'block', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis',
        padding: '2px 7px', borderRadius: 999,
      },
      spacer: { flex: '1 1 auto' },
      banner: {
        padding: '6px 10px', borderBottom: '1px solid var(--dsw-alias-border-l1, transparent)',
        background: 'var(--dsw-alias-bg-layer-2, transparent)', color: 'var(--dsw-alias-label-primary, inherit)',
        fontSize: 12, lineHeight: 1.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6,
      },
      notice: {
        padding: '6px 10px', background: 'var(--dsw-alias-state-warn-tertiary, rgba(245,158,11,0.16))',
        color: 'var(--dsw-alias-label-primary, inherit)', fontSize: 12, lineHeight: 1.5,
      },
      error: {
        padding: '6px 10px', background: 'var(--dsw-alias-state-error-tertiary, rgba(239,68,68,0.12))',
        color: 'var(--dsw-alias-label-primary, inherit)', fontSize: 12, lineHeight: 1.5,
      },
      editorHost: { flex: '1 1 auto', minHeight: 0, minWidth: 0, overflow: 'hidden' },
      split: { display: 'flex', flex: '1 1 auto', alignItems: 'stretch', minHeight: 0, minWidth: 0, width: '100%', overflow: 'hidden' },
      splitEditor: { flex: '1 1 50%', minHeight: 0, minWidth: 0, height: '100%', overflow: 'hidden', borderRight: '1px solid var(--dsw-alias-border-l1, transparent)' },
      splitPreview: {
        flex: '1 1 50%', minHeight: 0, minWidth: 0, overflow: 'auto', boxSizing: 'border-box',
        padding: '16px 20px 24px', background: 'var(--dsw-alias-bg-base, transparent)',
      },
      statusBody: { padding: 14, color: 'var(--dsw-alias-label-tertiary, inherit)', fontSize: 13, lineHeight: 1.5 },
    }

    /** Short user-facing description for a save/load diagnostic code. */
    function docEditErrorLine(code) {
      const raw = typeof code === 'string' && code !== '' ? code : 'io'
      return fileOpsText(docEditErrorMessage(raw)) + ' (' + raw + ')'
    }

    /** Reactive snapshot hook for one edit session. */
    function useDocEditSession(session) {
      return React.useSyncExternalStore(session.subscribe, session.getSnapshot, session.getSnapshot)
    }

    /**
     * Editable document view shared by code-fold, JSON, config and plain-body
     * carriers.
     * @param {object} props - session/tab/path, optional language, wrap/scrollportRef, onExit.
     * @returns {import('react').ReactNode}
     */
    function DocumentEditorView(props) {
      const sessionRef = React.useRef(undefined)
      if (sessionRef.current === undefined) {
        sessionRef.current = docEditSessionForTab(props.sessionId, props.tabId, props.path)
          ?? docEditOpen({ sessionId: props.sessionId, tabId: props.tabId, path: props.path, contentId: props.contentId })
      }
      const session = sessionRef.current
      const snapshot = useDocEditSession(session)
      useWorkbenchState()
      const propsRef = React.useRef(props)
      propsRef.current = props
      const rootRef = React.useRef(null)
      const hostRef = React.useRef(null)
      const controllerRef = React.useRef(undefined)
      const [mountAttempt, setMountAttempt] = React.useState(0)
      const [mountError, setMountError] = React.useState('')
      const [confirmDiscard, setConfirmDiscard] = React.useState(false)
      const [copyNotice, setCopyNotice] = React.useState('')
      const [reloadBusy, setReloadBusy] = React.useState(false)
      const markdownPreviewRef = React.useRef(null)
      const markdownScrollSyncRef = React.useRef(null)
      const [markdownPreviewOpen, setMarkdownPreviewOpen] = React.useState(true)
      const [editorMounted, setEditorMounted] = React.useState(0)

      React.useEffect(() => { void docEditLoad(session) }, [session])
      React.useEffect(() => { setConfirmDiscard(false) }, [snapshot.text])
      /* IDE mode opens edit-on-view by default; a file that cannot be edited
       * (too large, binary, unreadable) falls back to its read-only carrier
       * instead of leaving the user on an unavailable editor. This happens
       * once per mount; a manual retry from read-only mode still shows the
       * normal diagnostic and close button. */
      const autoExitUnavailableRef = React.useRef(props.autoExitOnUnavailable === true)
      React.useEffect(() => {
        if (autoExitUnavailableRef.current !== true) return
        if (snapshot.phase !== 'unavailable' && snapshot.phase !== 'error') return
        if (snapshot.dirty === true || snapshot.saving === true) return
        autoExitUnavailableRef.current = false
        try { docEditDiscard(session) } catch (_error) { /* already gone */ }
        try { if (typeof propsRef.current.onExit === 'function') propsRef.current.onExit(null) } catch (_error) { /* parent gone */ }
      }, [snapshot.phase, snapshot.dirty, snapshot.saving, session])

      // Mount CodeMirror only while editing; the read-only viewer destroys its
      // own controller on entering this state (see each carrier integration).
      React.useEffect(() => {
        if (snapshot.phase !== 'editing') return undefined
        if (mountAttempt >= 0) setMountError('')
        let cancelled = false
        let controller
        const root = rootRef.current
        const host = hostRef.current
        if (root === null || host === null) return undefined
        const mount = async () => {
          const core = await codeFoldLoadCore()
          if (cancelled || rootRef.current === null || hostRef.current === null) return
          let languageExtensions = []
          const language = propsRef.current.language
          if (typeof language === 'string' && language !== '') {
            try {
              const chunk = await codeFoldLoadLanguage(language)
              const options = propsRef.current.languageOptions
              if (typeof chunk.createLanguage === 'function') {
                const next = chunk.createLanguage(language, options === undefined ? { text: session.getSnapshot().text } : options)
                if (Array.isArray(next) && next.length > 0) languageExtensions = next
              }
            } catch (_error) {
              // A missing/broken language chunk must never prevent editing.
              languageExtensions = []
            }
          }
          if (cancelled || rootRef.current === null || hostRef.current === null) return
          if (typeof core.mountEditor !== 'function') throw new Error('files-workbench/chunk-api-missing')
          controller = core.mountEditor({
            parent: hostRef.current,
            doc: session.getSnapshot().text,
            languageExtensions,
            wrap: propsRef.current.wrap === true,
            ariaLabel: docEditText('editorLabel'),
            editable: true,
            onSave: () => { void docEditSave(session) },
            onUpdate: update => {
              if (update.docChanged === true && typeof update.text === 'string') {
                docEditSetText(session, update.text)
                if (typeof codeFoldSearchDocChanged === 'function') codeFoldSearchDocChanged(rootRef.current)
              }
            },
          })
          if (cancelled) {
            try { controller.destroy() } catch (_error) { /* already gone */ }
            return
          }
          controllerRef.current = controller
          codeFoldControllers.set(rootRef.current, controller)
          codeFoldControllersLive.add(controller)
          if (typeof propsRef.current.scrollportRef === 'function') {
            try { propsRef.current.scrollportRef(controller.scrollDOM) } catch (_error) { /* host may be gone */ }
          }
          controller.focus()
          setEditorMounted(value => value + 1)
        }
        void mount().catch(error => {
          if (cancelled) return
          setMountError(typeof error?.message === 'string' ? error.message : 'editor-unavailable')
        })
        return () => {
          cancelled = true
          const mounted = controllerRef.current ?? controller
          controllerRef.current = undefined
          if (root !== null) codeFoldControllers.delete(root)
          if (mounted !== undefined) {
            codeFoldControllersLive.delete(mounted)
            if (typeof propsRef.current.scrollportRef === 'function') {
              try { propsRef.current.scrollportRef(null) } catch (_error) { /* host may be gone */ }
            }
            try { mounted.destroy() } catch (_error) { /* already disposed */ }
          }
        }
      }, [snapshot.phase, session, mountAttempt])

      React.useEffect(() => {
        const controller = controllerRef.current
        if (controller !== undefined && controller.getText() !== snapshot.text) {
          controller.setDocument(snapshot.text)
        }
      }, [snapshot.text])

      React.useEffect(() => {
        const controller = controllerRef.current
        if (controller !== undefined) controller.setWrap(props.wrap === true)
      }, [props.wrap])

      const exitWith = result => {
        if (result === null || typeof propsRef.current.onExit !== 'function') return
        try { propsRef.current.onExit(result) } catch (_error) { /* parent gone */ }
      }

      const onSaveClick = () => { void docEditSave(session) }
      const onFinish = () => {
        const result = docEditFinish(session)
        if (result !== null) exitWith(result)
      }
      const onDiscard = () => {
        if (snapshot.dirty === true || snapshot.saving === true) {
          if (confirmDiscard !== true) { setConfirmDiscard(true); return }
        }
        exitWith(docEditDiscard(session))
      }
      const onReloadDisk = () => {
        if (reloadBusy === true) return
        setReloadBusy(true)
        void docEditReloadDisk(session).finally(() => { setReloadBusy(false) })
      }
      const onCopyDraft = () => {
        void navWriteClipboard(snapshot.text).then(ok => {
          const next = ok === false ? 'copyFailed' : 'copied'
          setCopyNotice(next)
          if (ok === false) navShowToast(docEditText('copyFailed'))
        })
      }
      const onCloseUnavailable = () => { exitWith(docEditDiscard(session)) }

      const isEditing = snapshot.phase === 'editing'
      /* Markdown source editing (Code / plain-text views): live preview on the right. */
      const markdownSplit = isEditing && typeof markdownEditIsMarkdownPath === 'function' && markdownEditIsMarkdownPath(props.path)
      const showMarkdownPreview = markdownSplit === true && markdownPreviewOpen === true
      /* 0.37.1: two-way scroll sync for the Markdown split. Mainstream editors
       * map source lines to rendered blocks (VS Code/Joplin attach source-line
       * markers; BoltDown falls back to anchor interpolation). The host's public
       * MarkdownText exposes no source-line markers, so we use its rendered
       * heading elements as anchors (verified by matching heading count against
       * a fence/frontmatter-aware source scan), with continuous pixel-space
       * interpolation between anchors and whole-document ratio when anchors are
       * not available. Scroll handlers coalesce into one rAF and guard against
       * programmatic-scroll feedback loops; no smooth-scroll animation is used
       * because that lags/oscillates when both panes emit scroll events. */
      React.useEffect(() => {
        if (showMarkdownPreview !== true || editorMounted === 0) return undefined
        const controller = controllerRef.current
        const preview = markdownPreviewRef.current
        if (controller === undefined || preview === null) return undefined
        const view = controller.view
        if (view === undefined || typeof view.lineBlockAt !== 'function') return undefined
        let disposed = false
        let raf = 0
        let pendingSource = ''
        let lastSource = ''
        let suppressUntil = 0
        let anchorsCache
        let anchorsDirty = true
        const now = () => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now())
        const clamp = (value, low, high) => Math.max(low, Math.min(high, value))
        const anchorsFor = () => {
          const maxPreview = Math.max(0, preview.scrollHeight - preview.clientHeight)
          const maxEditor = Math.max(0, view.scrollDOM.scrollHeight - view.scrollDOM.clientHeight)
          /* Measuring every heading (getBoundingClientRect + lineBlockAt) on every scroll
           * frame forces layout and can jank long documents. Cache by both max scroll
           * ranges; text changes invalidate explicitly and a height mismatch recomputes. */
          if (anchorsDirty !== true && anchorsCache !== undefined
            && anchorsCache.maxPreview === maxPreview && anchorsCache.maxEditor === maxEditor) return anchorsCache
          const stop = result => { anchorsCache = result; anchorsDirty = false; return result }
          if (maxEditor <= 0 || maxPreview <= 0) return stop({ points: [{ e: 0, p: 0 }], maxEditor, maxPreview })
          const text = session.getSnapshot().text
          const points = [{ e: 0, p: 0 }]
          const headings = typeof markdownEditSourceHeadings === 'function' ? markdownEditSourceHeadings(text) : []
          const rendered = Array.from(preview.querySelectorAll('h1,h2,h3,h4,h5,h6'))
          if (headings.length > 0 && headings.length === rendered.length) {
            for (let index = 0; index < headings.length; index += 1) {
              const item = headings[index]
              const node = rendered[index]
              let editorTop
              try {
                editorTop = view.lineBlockAt(view.state.doc.line(item.line).from).top
              } catch (_error) { continue }
              const previewTop = clamp(node.getBoundingClientRect().top - preview.getBoundingClientRect().top + preview.scrollTop, 0, maxPreview)
              const previous = points[points.length - 1]
              if (editorTop <= previous.e || previewTop <= previous.p) continue
              points.push({ e: clamp(editorTop, 0, maxEditor), p: previewTop })
            }
          }
          const last = points[points.length - 1]
          if (points.length === 1) return stop({ points: [{ e: 0, p: 0 }, { e: maxEditor, p: maxPreview }], maxEditor, maxPreview })
          if (last.e < maxEditor) points.push({ e: maxEditor, p: maxPreview })
          return stop({ points, maxEditor, maxPreview })
        }
        /* Continuous piecewise-linear pixel map. The previous version mapped
         * source *line numbers* to preview tops; any sub-line wheel motion
         * therefore stayed still and jumped a whole preview line at each line
         * boundary (stair-step stutter). Pixel anchors use both the editor's
         * heading block top and the rendered heading top, so both directions
         * are continuous and symmetric. */
        const mapPosition = (anchors, sourceKey, targetKey, value) => {
          const points = anchors.points
          if (points.length < 2) return 0
          if (value <= points[0][sourceKey]) return points[0][targetKey]
          for (let index = 0; index < points.length - 1; index += 1) {
            const a = points[index]
            const b = points[index + 1]
            if (value > b[sourceKey]) continue
            const span = b[sourceKey] - a[sourceKey]
            if (span <= 0) return b[targetKey]
            return a[targetKey] + (b[targetKey] - a[targetKey]) * clamp((value - a[sourceKey]) / span, 0, 1)
          }
          return points[points.length - 1][targetKey]
        }
        const syncFromEditor = anchors => {
          const top = clamp(mapPosition(anchors, 'e', 'p', clamp(view.scrollDOM.scrollTop, 0, anchors.maxEditor)), 0, anchors.maxPreview)
          if (Math.abs(preview.scrollTop - top) >= 0.5) preview.scrollTop = top
        }
        const syncFromPreview = anchors => {
          const top = clamp(mapPosition(anchors, 'p', 'e', clamp(preview.scrollTop, 0, anchors.maxPreview)), 0, anchors.maxEditor)
          if (Math.abs(view.scrollDOM.scrollTop - top) >= 0.5) view.scrollDOM.scrollTop = top
        }
        const run = () => {
          raf = 0
          if (disposed) return
          const source = pendingSource
          pendingSource = ''
          const anchors = anchorsFor()
          if (source === 'editor') syncFromEditor(anchors)
          else if (source === 'preview') syncFromPreview(anchors)
        }
        const schedule = source => {
          if (disposed) return
          const stamp = now()
          if (lastSource !== '' && lastSource !== source && stamp < suppressUntil) return
          lastSource = source
          suppressUntil = stamp + 120
          pendingSource = source
          if (raf === 0) raf = requestAnimationFrame(run)
        }
        const onEditorScroll = () => schedule('editor')
        const onPreviewScroll = () => schedule('preview')
        view.scrollDOM.addEventListener('scroll', onEditorScroll, { passive: true })
        preview.addEventListener('scroll', onPreviewScroll, { passive: true })
        markdownScrollSyncRef.current = () => { anchorsDirty = true; schedule('editor') }
        const onResize = () => { anchorsDirty = true }
        window.addEventListener('resize', onResize)
        schedule('editor')
        return () => {
          disposed = true
          markdownScrollSyncRef.current = null
          if (raf !== 0) cancelAnimationFrame(raf)
          window.removeEventListener('resize', onResize)
          view.scrollDOM.removeEventListener('scroll', onEditorScroll)
          preview.removeEventListener('scroll', onPreviewScroll)
        }
      }, [showMarkdownPreview, editorMounted, session])

      React.useEffect(() => {
        if (showMarkdownPreview !== true) return undefined
        const frame = requestAnimationFrame(() => {
          if (markdownScrollSyncRef.current !== null) markdownScrollSyncRef.current()
        })
        return () => cancelAnimationFrame(frame)
      }, [snapshot.text, showMarkdownPreview])

      const busy = snapshot.saving === true
      const canSave = isEditing && snapshot.dirty === true && busy !== true && snapshot.conflict !== true && mountError === ''
      const canDiscard = isEditing && (snapshot.dirty === true || snapshot.saving === true || snapshot.conflict === true)
      let status = docEditText('clean')
      /* Loading/unavailable/error messages are rendered once in the body below
       * (statusBody); keep the toolbar status empty so the same message is not
       * shown twice (preview toolbar + body). */
      if (snapshot.phase === 'loading' || snapshot.phase === 'unavailable' || snapshot.phase === 'error') status = ''
      else if (snapshot.saving === true) status = docEditText('saving')
      else if (snapshot.conflict === true) status = docEditText('conflict')
      else if (snapshot.status === 'error') status = docEditText('dirty')
      else if (snapshot.dirty === true) status = docEditText('dirty')
      else if (snapshot.status === 'saved') status = docEditText('saved')

      const statusSamples = ['clean', 'dirty', 'saving', 'saved'].map(key => docEditText(key))
      const statusTemplate = statusSamples.reduce((longest, text) => text.length > longest.length ? text : longest, '')
      const statusSlot = h('span', { style: docEditStyle.statusSlot, 'data-files-workbench-edit-status-slot': '' },
        /* Invisible template reserves the widest normal status width for this locale;
         * status text changes then never move a single toolbar button (yet no extra row). */
        h('span', { 'aria-hidden': true, style: { ...docEditStyle.status, visibility: 'hidden' } }, statusTemplate),
        h('span', {
          style: { ...docEditStyle.status, position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
          role: 'status', 'data-files-workbench-edit-status': snapshot.status, title: status,
        }, status))
      const toolbar = h('div', { style: docEditStyle.toolbar, role: 'toolbar', 'data-files-workbench-doc-edit-toolbar': '' },
        statusSlot,
        markdownSplit ? h('button', {
          type: 'button', style: markdownPreviewOpen ? docEditStyle.activeButton : docEditStyle.button,
          'aria-pressed': markdownPreviewOpen ? 'true' : 'false', 'data-files-workbench-markdown-preview-toggle': '',
          title: docEditText(markdownPreviewOpen ? 'hidePreview' : 'showPreview'),
          'aria-label': docEditText(markdownPreviewOpen ? 'hidePreview' : 'showPreview'),
          onClick: () => setMarkdownPreviewOpen(value => !value),
        }, docEditText('markdownPreview')) : null,
        isEditing ? h('button', {
          type: 'button', style: canSave ? docEditStyle.button : docEditStyle.disabledButton, disabled: !canSave,
          'data-files-workbench-edit-save': '', onClick: onSaveClick, 'aria-label': docEditText('save'), title: docEditText('save'),
        }, docEditText('save')) : null,
        isEditing ? h('button', {
          type: 'button', style: docEditStyle.button, 'data-files-workbench-edit-undo': '',
          onClick: () => { controllerRef.current?.undo(); controllerRef.current?.focus() }, title: docEditText('undo'),
        }, docEditText('undo')) : null,
        isEditing ? h('button', {
          type: 'button', style: docEditStyle.button, 'data-files-workbench-edit-redo': '',
          onClick: () => { controllerRef.current?.redo(); controllerRef.current?.focus() }, title: docEditText('redo'),
        }, docEditText('redo')) : null,
        isEditing ? h('button', {
          type: 'button', style: canDiscard ? docEditStyle.button : docEditStyle.disabledButton, disabled: !canDiscard,
          'data-files-workbench-edit-discard': '', onClick: onDiscard,
          title: confirmDiscard ? docEditText('confirmDiscard') : docEditText('discard'),
        }, docEditText('discard')) : null,
        isEditing ? h('button', {
          type: 'button', style: docEditStyle.button, 'data-files-workbench-edit-exit': '', onClick: onFinish,
          title: docEditText('exit'),
        }, docEditText('exit')) : null,
        !isEditing ? h('button', {
          type: 'button', style: docEditStyle.button, 'data-files-workbench-edit-close': '', onClick: onCloseUnavailable,
        }, fileOpsText('close')) : null,
        snapshot.phase === 'error' ? h('button', {
          type: 'button', style: docEditStyle.button, 'data-files-workbench-edit-retry': '',
          onClick: () => { void docEditLoad(session) },
        }, docEditText('retry')) : null)

      const notices = []
      if (snapshot.notice !== '') {
        notices.push(h('div', { key: 'notice', style: docEditStyle.notice, role: 'status', 'data-files-workbench-edit-notice': snapshot.notice }, docEditText(snapshot.notice)))
      }
      if (snapshot.conflict === true) {
        notices.push(h('div', { key: 'conflict', style: docEditStyle.banner, role: 'alert', 'data-files-workbench-edit-conflict': '' },
          h('span', null, docEditText('conflict')),
          h('button', { type: 'button', style: docEditStyle.button, 'data-files-workbench-edit-reload-disk': '', disabled: reloadBusy || busy, onClick: onReloadDisk }, docEditText('reloadDisk')),
          h('button', { type: 'button', style: docEditStyle.button, 'data-files-workbench-edit-copy-draft': '', onClick: onCopyDraft }, docEditText('copyDraft'))))
      } else if (snapshot.status === 'error' && snapshot.errorCode !== '') {
        notices.push(h('div', { key: 'error', style: docEditStyle.error, role: 'alert', 'data-files-workbench-edit-error': snapshot.errorCode },
          h('span', null, docEditErrorLine(snapshot.errorCode)),
          h('button', { type: 'button', style: docEditStyle.button, 'data-files-workbench-edit-copy-draft': '', onClick: onCopyDraft }, docEditText('copyDraft'))))
      }
      if (copyNotice !== '') {
        notices.push(h('div', { key: 'copy', style: docEditStyle.notice, role: 'status', 'data-files-workbench-edit-copy-status': copyNotice },
          docEditText(copyNotice === 'copyFailed' ? 'copyFailed' : 'copied')))
      }
      if (mountError !== '') {
        notices.push(h('div', { key: 'mount-error', style: docEditStyle.error, role: 'alert', 'data-files-workbench-edit-mount-error': mountError },
          h('span', null, docEditText('loadFailed', { code: 'editor-unavailable' })),
          h('button', { type: 'button', style: docEditStyle.button, 'data-files-workbench-edit-retry-mount': '', onClick: () => setMountAttempt(value => value + 1) }, docEditText('retry'))))
      }

      let body
      if (isEditing) {
        const editorHost = h('div', {
          ref: hostRef, style: showMarkdownPreview ? docEditStyle.splitEditor : docEditStyle.editorHost,
          'data-files-workbench-doc-edit-host': '',
        })
        /* Keep this wrapper mounted for both open and closed preview states so
         * React never repurposes the ref-carrying editor host node: toggling
         * must only add/remove the preview child, never remount CodeMirror. */
        body = markdownSplit
          ? h('div', {
            style: docEditStyle.split,
            'data-files-workbench-markdown-split': showMarkdownPreview ? '' : undefined,
          },
          editorHost,
          showMarkdownPreview ? h('div', {
            ref: markdownPreviewRef, style: docEditStyle.splitPreview, 'data-files-workbench-markdown-split-preview': '',
            role: 'region', 'aria-label': 'Markdown',
          }, h(MarkdownEditPreview, { text: snapshot.text, path: props.path, streaming: false })) : null)
          : editorHost
      } else if (snapshot.phase === 'loading') {
        body = h('div', { style: docEditStyle.statusBody, role: 'status' }, codeFoldText('loading'))
      } else {
        const message = snapshot.errorCode === 'too-large'
          ? docEditText('tooLarge', { size: '1 MiB' })
          : snapshot.errorCode === 'binary'
            ? docEditText('binary')
            : docEditText('loadFailed', { code: snapshot.errorCode || 'unknown' })
        body = h('div', { style: docEditStyle.statusBody, role: 'status', 'data-files-workbench-edit-unavailable': snapshot.errorCode }, message)
      }

      return h('div', {
        ref: rootRef, style: docEditStyle.root,
        'data-files-workbench-doc-edit': '', 'data-files-workbench-code-fold': '',
        'data-files-workbench-code-fold-state': 'ready',
        'data-files-workbench-edit-session': props.sessionId,
        'data-files-workbench-edit-path': props.path,
        'data-files-workbench-edit-state': snapshot.phase,
        'data-files-workbench-edit-dirty': snapshot.dirty === true ? 'true' : 'false',
        'data-files-workbench-edit-language': typeof props.language === 'string' && props.language !== '' ? props.language : 'plain',
        'data-files-workbench-markdown-preview': markdownSplit ? (showMarkdownPreview ? 'open' : 'closed') : undefined,
      }, toolbar, h('div', {
        'data-files-workbench-edit-notices': '', style: { display: 'contents' },
      }, ...notices), body)
    }
