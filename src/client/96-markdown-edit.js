    /* DOC-34 follow-up: the host's rendered Markdown body is the one
     * documentPreview without an edit entry. We still shadow its keyed body
     * slot so the rendered reading view can reuse the host's public
     * MarkdownText primitive and resolve authored relative images while the
     * host keeps selecting the builtin Markdown preview, its header, viewer
     * picker, reload and wrap state.
     *
     * 0.36.5 (user report): the rendered Markdown is preview-only. Do NOT add
     * an Edit button there. Edit Markdown by switching Open with → Code or
     * plain text; the shared editor then shows the editable source on the
     * left with this live Markdown preview on the right. */

    const MARKDOWN_EDIT_BODY_ID = '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/markdown'
    const MARKDOWN_EDIT_FRONTMATTER = /^\uFEFF?---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)??(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/u

    /** Split leading YAML frontmatter without interpreting its YAML (same rule as the host). */
    function markdownEditSplitFrontmatter(text) {
      const match = MARKDOWN_EDIT_FRONTMATTER.exec(text)
      return match === null ? undefined : { source: match[1] ?? '', body: text.slice(match[0].length) }
    }

    function markdownEditIsMarkdownPath(path) {
      return typeof path === 'string' && /\.(?:md|markdown|mdown|mkdn|mkd|mdwn|mdx)$/iu.test(path)
    }

    /** Likely top-level heading source lines, ignoring fenced code and frontmatter.
     * Used only to anchor two-way scroll sync; callers fall back to proportional
     * mapping when the rendered heading count does not match. */
    function markdownEditSourceHeadings(text) {
      if (typeof text !== 'string' || text === '') return []
      const lines = text.split(/\r\n|\r|\n/)
      let start = 0
      const frontmatter = MARKDOWN_EDIT_FRONTMATTER.exec(text)
      if (frontmatter !== null) start = Math.max(0, frontmatter[0].split(/\r\n|\r|\n/).length - 1)
      const headings = []
      let fenceChar = ''
      let fenceLength = 0
      for (let index = start; index < lines.length; index += 1) {
        const line = lines[index]
        const fence = /^ {0,3}(`{3,}|~{3,})/.exec(line)
        if (fence !== null) {
          const marker = fence[1]
          if (fenceChar === '') { fenceChar = marker[0]; fenceLength = marker.length }
          else if (marker[0] === fenceChar && marker.length >= fenceLength) { fenceChar = ''; fenceLength = 0 }
          continue
        }
        if (fenceChar !== '') continue
        const atx = /^ {0,3}(#{1,6})(?:[ \t]+|$)/.exec(line)
        if (atx !== null) { headings.push({ line: index + 1, level: atx[1].length }); continue }
        if (index + 1 < lines.length && /[^ \t]/.test(line) && !/^ {0,3}(?:>|#{1,6}(?:\s|$))/.test(line)
          && !/^ {0,3}(?:[-*+] |\d+[.)] |>)/.test(line)) {
          const setext = /^ {0,3}(=+|-+)[ \t]*$/.exec(lines[index + 1])
          if (setext !== null) {
            headings.push({ line: index + 1, level: setext[1][0] === '=' ? 1 : 2 })
            index += 1
          }
        }
      }
      return headings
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
      document: {
        minWidth: 0, boxSizing: 'border-box', padding: '16px 20px 24px', fontFamily: 'var(--dsw-font, inherit)', whiteSpace: 'normal',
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

    /** Render local Markdown text with the host's public MarkdownText primitive.
     * Used by the Markdown reading view and the live right pane while editing
     * Markdown source from Code / plain-text views. */
    function MarkdownEditPreview(props) {
      const text = typeof props.text === 'string' ? props.text : ''
      const path = typeof props.path === 'string' ? props.path : ''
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
      const split = React.useMemo(() => markdownEditSplitFrontmatter(text), [text])
      const primitives = codeFoldHostPrimitivesApi()
      /* React.memo returns an object, not a function; host MarkdownBody uses
       * this same public export as a component. */
      const MarkdownText = primitives !== null && primitives.MarkdownText !== undefined && primitives.MarkdownText !== null
        ? primitives.MarkdownText
        : null
      let markdownBody
      if (text.length === 0) {
        markdownBody = h('p', { role: 'status', style: MARKDOWN_EDIT_STYLE.empty }, codeFoldText('empty'))
      } else if (MarkdownText === null) {
        markdownBody = h('pre', { style: MARKDOWN_EDIT_STYLE.plain }, split?.body ?? text)
      } else {
        markdownBody = h(MarkdownText, {
          text: split?.body ?? text,
          streaming: props.streaming === true,
          labels, pathImages,
        })
      }
      return h(React.Fragment, null,
        split === undefined ? null : h('div', { 'data-document-frontmatter': '', style: MARKDOWN_EDIT_STYLE.frontmatter },
          h('pre', { style: MARKDOWN_EDIT_STYLE.frontmatterSource }, split.source)),
        markdownBody)
    }

    /** Rendered Markdown reading view. Preview-only: no editor or Edit button. */
    function MarkdownEditBody(props) {
      const content = props.content
      const address = props.resourceAddress
      const path = typeof address === 'string' ? navAddressPathOf(address, FILE_PREFIX) ?? '' : ''
      if (content === undefined || content === null || content.kind !== 'text') return null
      return h('div', { style: MARKDOWN_EDIT_STYLE.root, 'data-files-workbench-markdown-edit-root': '' },
        h('div', { 'data-document-markdown': '', style: MARKDOWN_EDIT_STYLE.document },
          h(MarkdownEditPreview, { text: content.text, path, streaming: content.eof === false })))
    }

    /** Shadow the host Markdown body with the preview-only reading view. */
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
