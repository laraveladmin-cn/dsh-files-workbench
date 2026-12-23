    /* DOC-35 follow-up for the user's "代码" option: the host has a generic
     * Code renderer (CodeBlock) besides our code-fold renderer. Shadow its
     * keyed document body so choosing Open with → Code also gets the shared
     * editor (and in IDE mode opens directly editable). The host keeps its
     * metadata, viewer menu, header and text-pages loading; reading mode uses
     * the same public CodeBlock primitive and languageForPath as host.
     * Priority -2 is below the host SourceBody's opt-in -1 shadow so this
     * editable body consistently wins without changing any host setting. */

    const CODE_EDIT_BODY_ID = '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/code'
    const CODE_EDIT_STYLE = {
      root: { display: 'flex', flexDirection: 'column', flex: '1 1 auto', width: '100%', minWidth: 0, minHeight: 0, height: '100%', overflow: 'hidden' },
      toolbar: {
        display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
        padding: '6px 10px', borderBottom: '1px solid var(--dsw-alias-border-l1, transparent)',
      },
      button: {
        border: '1px solid var(--dsw-alias-border-l2, transparent)', background: 'transparent', color: 'inherit',
        borderRadius: 'var(--dsw-radius-sm, 4px)', padding: '2px 8px', font: 'inherit', fontSize: 12, cursor: 'pointer',
      },
      hostCode: { display: 'flex', flexDirection: 'column', flex: '1 1 auto', minWidth: 0, minHeight: 0, overflow: 'hidden' },
      plain: { margin: 0, padding: 14, overflow: 'auto', flex: '1 1 auto', minHeight: 0, fontFamily: 'inherit', fontSize: 'inherit', lineHeight: 1.5, whiteSpace: 'pre-wrap' },
    }

    /** Host's generic Code renderer + edit entry; reading still uses CodeBlock. */
    function CodeEditBody(props) {
      const content = props.content
      const tab = props.useTabInfo().tab
      const address = props.resourceAddress
      const path = typeof address === 'string' ? navAddressPathOf(address, FILE_PREFIX) ?? '' : ''
      const sessionId = typeof address === 'string' ? navAddressSessionOf(address, FILE_PREFIX) ?? tab.sessionId : tab.sessionId
      const text = content?.kind === 'text' ? content.text : ''
      const wrap = props.wrap === true
      const [editing, setEditing] = React.useState(() => docEditShouldStartEditing(sessionId, tab.id, path))
      const [savedText, setSavedText] = React.useState(null)
      const displayText = savedText === null ? text : savedText
      React.useEffect(() => { setSavedText(null) }, [text])
      const editorLanguage = codeFoldLanguageForPath(path)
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
          language: editorLanguage ?? '', wrap, scrollportRef: props.scrollportRef, onExit: finishEdit,
          autoExitOnUnavailable: getSnapshot().features?.ideEdit === true,
        })
      }
      if (content === undefined || content === null || content.kind !== 'text') return null
      const primitives = codeFoldHostPrimitivesApi()
      let codeBody
      if (primitives === null || typeof primitives.CodeBlock !== 'function') {
        codeBody = h('pre', { style: CODE_EDIT_STYLE.plain }, displayText)
      } else {
        const lang = typeof primitives.languageForPath === 'function' ? primitives.languageForPath(path) : undefined
        codeBody = h('div', {
          'data-files-workbench-host-code': '', 'data-code-preview': true, 'data-wrap': wrap ? 'true' : 'false',
          style: CODE_EDIT_STYLE.hostCode,
        }, h(primitives.CodeBlock, {
          className: 'dsh-fw-host-code',
          contentRef: typeof props.scrollportRef === 'function' ? props.scrollportRef : undefined,
          code: displayText,
          lang,
          streaming: savedText === null && content.eof === false,
          wrap,
          lineNumbers: true,
          copyLabel: codeFoldText('copyCode'),
          copiedLabel: codeFoldText('copied'),
          toolbarLabels: { codeLabel: 'Code', wrapLabel: navMenuText('autoWrap'), unwrapLabel: navMenuText('autoWrap') },
        }))
      }
      return h('div', { style: CODE_EDIT_STYLE.root, 'data-files-workbench-code-edit-root': '' },
        h('div', { role: 'toolbar', 'data-files-workbench-code-edit-toolbar': '', style: CODE_EDIT_STYLE.toolbar },
          h('button', {
            type: 'button', 'data-files-workbench-edit-open': '', title: docEditText('edit'), 'aria-label': docEditText('edit'),
            style: CODE_EDIT_STYLE.button, onClick: beginEdit,
          }, docEditText('edit'))),
        codeBody)
    }

    /** Shadow host generic Code body with the shared editable view. */
    function installCodeEditFeature() {
      let bodyEffect
      try {
        bodyEffect = ctx.slots.inject('sidebar.right.tab.document', () => ctx.slots.register({
          name: 'sidebar.right.tab.document',
          key: CODE_EDIT_BODY_ID,
          priority: -2,
        }, CodeEditBody))
      } catch (_error) {
        bodyEffect = undefined
      }
      return () => {
        const dispose = bodyEffect
        bodyEffect = undefined
        try { if (typeof dispose === 'function') dispose() } catch (_error) { /* already disposed */ }
      }
    }
