    /* DOC-34 follow-up: the host's rendered Markdown body is the one
     * documentPreview without an edit entry. Shadow its keyed body slot
     * (same public priority mechanism as the host plain-body shadow) and keep
     * using the host's own public MarkdownText primitive for reading mode.
     * The host keeps selecting the builtin Markdown preview, its header,
     * viewer picker, reload and wrap state; only the body gets an edit button.
     */

    const MARKDOWN_EDIT_BODY_ID = '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/markdown'
    const MARKDOWN_EDIT_FRONTMATTER = /^\uFEFF?---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)??(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/u

    /** Split leading YAML frontmatter without interpreting its YAML (same rule as the host). */
    function markdownEditSplitFrontmatter(text) {
      const match = MARKDOWN_EDIT_FRONTMATTER.exec(text)
      return match === null ? undefined : { source: match[1] ?? '', body: text.slice(match[0].length) }
    }

    function markdownEditIsAbsolutePath(path) {
      return path.startsWith('/') || /^[A-Za-z]:[/\\]/.test(path) || path.startsWith('\\\\')
    }

    /** Resolve an authored Markdown image beside the edited file through the host file route. */
    function markdownEditImageUrl(base, documentPath, destination) {
      const suffix = destination.search(/[?#]/u)
      let path
      try {
        path = decodeURIComponent(suffix === -1 ? destination : destination.slice(0, suffix))
      } catch (_error) {
        return undefined
      }
      if (path.length === 0) return undefined
      const windowsDrive = /^[a-z]:[/\\]/iu.test(path)
      if (!windowsDrive && /^[a-z][a-z\d+.-]*:/iu.test(path)) return undefined
      if (!markdownEditIsAbsolutePath(path)) {
        if (documentPath === undefined || documentPath === '') return undefined
        const trimmed = documentPath.replace(/[/\\]+$/, '')
        const cut = Math.max(trimmed.lastIndexOf('/'), trimmed.lastIndexOf('\\')) + 1
        path = trimmed.slice(0, cut) + path
      }
      if ((!/^https?:/u.test(base) && !base.startsWith('dsh-app://app/'))
        || !markdownEditIsAbsolutePath(path) || /^[/\\]{2}/u.test(path) || /[\u0000-\u001f\u007f]/u.test(path)) return undefined
      return new URL(`api/file?path=${encodeURIComponent(path)}`, base).href
    }

    const MARKDOWN_EDIT_STYLE = {
      root: { display: 'flex', flexDirection: 'column', minWidth: 0 },
      toolbar: { display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px 0' },
      button: {
        border: '1px solid var(--dsw-alias-border-l2, transparent)', background: 'transparent', color: 'inherit',
        borderRadius: 'var(--dsw-radius-sm, 4px)', padding: '2px 8px', font: 'inherit', fontSize: 12, cursor: 'pointer',
      },
      document: {
        minWidth: 0, padding: '10px 12px', fontFamily: 'var(--dsw-font, inherit)', whiteSpace: 'normal',
      },
      frontmatter: {
        margin: '0 0 16px', padding: '10px 12px', border: '0.5px solid var(--dsw-alias-border-l2)',
        borderRadius: 'var(--dsw-radius-md)', background: 'var(--dsw-alias-bg-layer-1)',
        font: 'var(--dsw-font-markdown-small)', color: 'var(--dsw-alias-label-primary)',
        whiteSpace: 'pre-wrap', overflowWrap: 'anywhere',
      },
      frontmatterSource: { margin: 0, fontFamily: 'var(--ds-font-family-code)', whiteSpace: 'inherit' },
      empty: { margin: 0, color: 'var(--dsw-alias-label-tertiary, inherit)', font: 'var(--dsw-font-markdown-small)' },
      plain: { margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', fontFamily: 'inherit' },
    }

    /** Rendered Markdown reading view with an explicit source-edit mode. */
    function MarkdownEditBody(props) {
      const content = props.content
      const tab = props.useTabInfo().tab
      const address = props.resourceAddress
      const path = typeof address === 'string' ? navAddressPathOf(address, FILE_PREFIX) ?? '' : ''
      const sessionId = typeof address === 'string' ? navAddressSessionOf(address, FILE_PREFIX) ?? tab.sessionId : tab.sessionId
      const text = content?.kind === 'text' ? content.text : ''
      /* Rendered Markdown is a reading view even in IDE mode. The Edit button
       * below still switches to source editing; choosing Open with → Code or
       * plain text is what opens directly editable in IDE mode. */
      const [editing, setEditing] = React.useState(() => docEditSessionForTab(sessionId, tab.id, path) !== undefined)
      const [savedText, setSavedText] = React.useState(null)
      const displayText = savedText === null ? text : savedText
      React.useEffect(() => { setSavedText(null) }, [text])
      const locale = navActiveLocale()
      const labels = React.useMemo(() => ({
        code: {
          copyLabel: codeFoldText('copyCode'),
          copiedLabel: codeFoldText('copied'),
          toolbarLabels: { codeLabel: 'Code', wrapLabel: navMenuText('autoWrap'), unwrapLabel: navMenuText('autoWrap') },
        },
        footnotes: 'Footnotes',
      }), [locale])
      const pathImages = React.useMemo(() => ({
        resolve: value => markdownEditImageUrl(document.baseURI, path, value),
      }), [path])
      const split = React.useMemo(() => markdownEditSplitFrontmatter(displayText), [displayText])
      const beginEdit = () => {
        docEditOpen({ sessionId, tabId: tab.id, path, contentId: address })
        setEditing(true)
      }
      const finishEdit = result => {
        setEditing(false)
        if (result !== undefined && result !== null) setSavedText(result.text)
      }
      if (editing) {
        return h(DocumentEditorView, {
          sessionId, tabId: tab.id, path, contentId: address,
          language: '', wrap: true, scrollportRef: props.scrollportRef, onExit: finishEdit,
        })
      }
      if (content === undefined || content === null || content.kind !== 'text') return null
      const primitives = codeFoldHostPrimitivesApi()
      /* React.memo returns an object, not a function; host MarkdownBody uses
       * this same public export as a component. */
      const MarkdownText = primitives !== null && primitives.MarkdownText !== undefined && primitives.MarkdownText !== null
        ? primitives.MarkdownText
        : null
      let markdownBody
      if (displayText.length === 0) {
        markdownBody = h('p', { role: 'status', style: MARKDOWN_EDIT_STYLE.empty }, codeFoldText('empty'))
      } else if (MarkdownText === null) {
        markdownBody = h('pre', { style: MARKDOWN_EDIT_STYLE.plain }, split?.body ?? displayText)
      } else {
        markdownBody = h(MarkdownText, {
          text: split?.body ?? displayText,
          streaming: savedText === null && content.eof === false,
          labels, pathImages,
        })
      }
      return h('div', { style: MARKDOWN_EDIT_STYLE.root, 'data-files-workbench-markdown-edit-root': '' },
        h('div', { role: 'toolbar', 'data-files-workbench-markdown-toolbar': '', style: MARKDOWN_EDIT_STYLE.toolbar },
          h('button', {
            type: 'button', 'data-files-workbench-edit-open': '', title: docEditText('edit'), 'aria-label': docEditText('edit'),
            style: MARKDOWN_EDIT_STYLE.button, onClick: beginEdit,
          }, docEditText('edit'))),
        h('div', { 'data-document-markdown': '', style: MARKDOWN_EDIT_STYLE.document },
          split === undefined ? null : h('div', { 'data-document-frontmatter': '', style: MARKDOWN_EDIT_STYLE.frontmatter },
            h('pre', { style: MARKDOWN_EDIT_STYLE.frontmatterSource }, split.source)),
          markdownBody))
    }

    /** Shadow the host Markdown body with the editable reading view. */
    function installMarkdownEditFeature() {
      let bodyEffect
      try {
        bodyEffect = ctx.slots.inject('sidebar.right.tab.document', () => ctx.slots.register({
          name: 'sidebar.right.tab.document',
          key: MARKDOWN_EDIT_BODY_ID,
          priority: -1,
        }, MarkdownEditBody))
      } catch (_error) {
        bodyEffect = undefined
      }
      return () => {
        const dispose = bodyEffect
        bodyEffect = undefined
        try { if (typeof dispose === 'function') dispose() } catch (_error) { /* already disposed */ }
      }
    }
