    /* ------------------------------------- host plain-body syntax highlight */

    /* DOC-22 / DOC-23 / DOC-24: Dockerfile, Git config and shebang-declared
     * shell scripts (extensionless hooks, `.sample` hooks, `.git/config`,
     * `gitconfig`, `Dockerfile`) have no safe documentPreviews suffix, so the
     * host selects its native `text` preview. Highlight inside the host's own
     * plain body slot instead of registering a custom tab: shading the host
     * plain body (priority -1) keeps the native toolbar (path, open-with,
     * wrap, reload, auto refresh and the preview action group) intact. A
     * keyed slot allows one entry per (key, priority), so Dockerfile, Git
     * config and shebang shell scripts share this single shadow. Non-matching
     * plain files keep exactly the host TextBody markup. */

    const PLAIN_BODY_HIGHLIGHT_ID = '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text'
    const PLAIN_BODY_HIGHLIGHT_MAX_BYTES = 5 * 1024 * 1024
    const PLAIN_BODY_HIGHLIGHT_MAX_LINES = 50000

    const PLAIN_BODY_STYLE = {
      document: { boxSizing: 'border-box', minWidth: '100%', minHeight: '100%', padding: '8px' },
      page: { margin: 0, font: 'var(--dsw-font-markdown-code-block)', whiteSpace: 'inherit' },
      line: { padding: '0 10px' },
    }

    /* Theme tokens only (--shiki-token-*), same palette as the CodeMirror
     * chunks; no hard-coded colours. */
    const PLAIN_BODY_DOCKERFILE_STYLE = {
      keyword: { color: 'var(--shiki-token-keyword)' },
      comment: { color: 'var(--shiki-token-comment)', fontStyle: 'italic' },
      string: { color: 'var(--shiki-token-string)' },
      number: { color: 'var(--shiki-token-constant)' },
      error: { color: 'var(--dsw-alias-state-warn-primary, var(--shiki-token-keyword))' },
      variable: { color: 'var(--shiki-token-constant)' },
      flag: { color: 'var(--shiki-token-keyword)' },
      heredoc: { color: 'var(--shiki-token-string)' },
    }

    const PLAIN_BODY_GITCONFIG_STYLE = {
      comment: { color: 'var(--shiki-token-comment)', fontStyle: 'italic' },
      section: { color: 'var(--shiki-token-keyword)', fontWeight: 600 },
      subsection: { color: 'var(--shiki-token-string-expression)' },
      property: { color: 'var(--shiki-token-function)' },
      operator: { color: 'var(--shiki-token-keyword)' },
      string: { color: 'var(--shiki-token-string)' },
      url: { color: 'var(--shiki-token-string-expression)' },
      refspec: { color: 'var(--shiki-token-constant)' },
      path: { color: 'var(--shiki-token-string-expression)' },
      boolean: { color: 'var(--shiki-token-constant)' },
      number: { color: 'var(--shiki-token-constant)' },
      quote: { color: 'var(--shiki-token-string)' },
      escape: { color: 'var(--shiki-token-constant)' },
      punctuation: { color: 'var(--shiki-token-punctuation)' },
    }

    const PLAIN_BODY_TOKEN_STYLES = {
      dockerfile: PLAIN_BODY_DOCKERFILE_STYLE,
      gitconfig: PLAIN_BODY_GITCONFIG_STYLE,
    }

    /**
     * Which highlight language one host plain-body path uses. The recognition
     * rules are the narrow path predicates from DOC-22 / DOC-24; a generic
     * `config`, `.ini` or `.conf` never becomes Git config here.
     * @param {string} path - decoded file path.
     * @returns {'dockerfile' | 'gitconfig' | ''}
     */
    function plainBodyHighlightLanguage(path) {
      if (dockerfilePreviewIsPath(path) === true) return 'dockerfile'
      if (gitconfigPreviewIsPath(path) === true) return 'gitconfig'
      return ''
    }

    /**
     * Content sniff for PHP in host plain-body files. A non-`.php` suffix such
     * as `.php_cs` / `.php_cs.dist`, or an extensionless/unknown file, reaches
     * the host text renderer. Only an opening `<?php` tag at the start of the
     * document (after BOM, whitespace, or a leading shebang line) is accepted;
     * a docs file that merely mentions PHP in the middle stays plain text.
     * @param {string} text - host-loaded file text.
     * @returns {'php' | ''}
     */
    function phpPlainBodyLanguageFromText(text) {
      let source = typeof text === 'string' ? text : ''
      if (source.charCodeAt(0) === 0xFEFF) source = source.slice(1)
      if (source.startsWith('#!')) {
        const newline = source.indexOf('\n')
        source = newline < 0 ? '' : source.slice(newline + 1)
      }
      return /^\s*<\?php(?=\s|$)/iu.test(source) ? 'php' : ''
    }

    /**
     * The highlight language of one host plain-body file. Path-only rules
     * (Dockerfile / Git config) run first; a shell shebang is read from the
     * first line of the host-loaded text and only for extensionless or
     * `.sample` candidates (never a global suffix claim). The shebang check
     * matches the open-path-free DOC-23 FR-90 parser, so a file without a
     * shell shebang keeps the host plain text untouched.
     * @param {string} path - decoded file path.
     * @param {string} [text] - host-loaded file text (first line is used).
     * @returns {'dockerfile' | 'gitconfig' | 'shell' | 'php' | ''}
     */
    function plainBodyContentLanguage(path, text) {
      const byPath = plainBodyHighlightLanguage(path)
      if (byPath !== '') return byPath
      if (typeof shellShebangCandidatePath === 'function'
        && shellShebangCandidatePath(path) === true
        && typeof shellShebangLanguageFromText === 'function'
        && shellShebangLanguageFromText(typeof text === 'string' ? text : '') === 'shell') {
        return 'shell'
      }
      if (phpPlainBodyLanguageFromText(text) === 'php') return 'php'
      return ''
    }

    /** The per-line tokens one language chunk exports for a whole document. */
    function plainBodyTokenLines(language, chunk, text) {
      try {
        if (language === 'dockerfile' && typeof chunk?.tokenizeDockerfile === 'function') {
          const parsed = chunk.tokenizeDockerfile(text)
          return Array.isArray(parsed?.lines) ? parsed.lines : null
        }
        if (language === 'gitconfig' && typeof chunk?.tokenizeGitconfig === 'function') {
          const parsed = chunk.tokenizeGitconfig(text)
          return Array.isArray(parsed?.lines) ? parsed.lines : null
        }
      } catch (_error) {
        return null
      }
      return null
    }

    /** PHP reaches the plain-body shadow only for unknown/non-PHP suffixes with a real open tag. */
    function PhpPlainBody(props) {
      const address = typeof props.resourceAddress === 'string' ? props.resourceAddress : ''
      const sessionId = address === '' ? '' : navAddressSessionOf(address, FILE_PREFIX) ?? ''
      const path = address === '' ? '' : navAddressPathOf(address, FILE_PREFIX) ?? ''
      return h(CodeFoldBody, {
        ...props,
        revision: props.content,
        specialPreview: { id: 'dsh-files-workbench/php-plain', address, sessionId, path, language: 'php' },
      })
    }

    /** Plain-body slot replacement: Dockerfile / Git config tokens or a CodeMirror language body. */
    function PlainBodyHighlight(props) {
      const content = props.content
      const tab = props.useTabInfo().tab
      const address = props.resourceAddress
      const path = typeof address === 'string' ? navAddressPathOf(address, FILE_PREFIX) ?? '' : ''
      const text = content?.kind === 'text' ? content.text : ''
      const language = plainBodyContentLanguage(path, text)
      const editorLanguage = language === 'shell' || language === 'php'
      const useEditor = editorLanguage && getSnapshot().features?.codeFolding !== false
      const highlight = language !== '' && !editorLanguage && getSnapshot().features?.codeFolding !== false
      const [tokenLines, setTokenLines] = React.useState(null)
      React.useEffect(() => {
        if (!highlight) {
          setTokenLines(null)
          return undefined
        }
        if (text.length > PLAIN_BODY_HIGHLIGHT_MAX_BYTES || text.split('\n').length > PLAIN_BODY_HIGHLIGHT_MAX_LINES) {
          setTokenLines(null)
          return undefined
        }
        let cancelled = false
        setTokenLines(null)
        codeFoldLoadLanguage(language).then(chunk => {
          if (cancelled) return
          const lines = plainBodyTokenLines(language, chunk, text)
          if (!cancelled) setTokenLines(Array.isArray(lines) ? lines : null)
        }, () => {
          if (!cancelled) setTokenLines(null)
        })
        return () => { cancelled = true }
      }, [highlight, language, text])
      if (content === undefined || content === null || content.kind !== 'text') return null
      /* DOC-23: the shell body needs a CodeMirror editor for folding, so hand
       * the whole host body to the DOC-17 viewer with the shell chunk. It
       * stays inside the host native text preview and toolbar. */
      if (useEditor) return language === 'shell' ? h(ShellPlainBody, props) : h(PhpPlainBody, props)
      const params = tab?.navigation?.params
      const target = params !== undefined && 'line' in params ? params.line : undefined
      const styleMap = highlight ? PLAIN_BODY_TOKEN_STYLES[language] : undefined
      const linesOf = page => page.lines === 0 ? [] : page.text.split('\n')
      const tokensOf = (lineNumber, lineText) => {
        if (!highlight || !Array.isArray(tokenLines)) return null
        const entry = lineNumber > 0 ? tokenLines[lineNumber - 1] : undefined
        if (entry === undefined || entry === null || entry.text !== lineText) return null
        return Array.isArray(entry.tokens) ? entry.tokens : null
      }
      return h('div', { style: PLAIN_BODY_STYLE.document, 'data-textpreview-plain': '' },
        content.pages.map(page => h('pre', {
          key: page.offset,
          style: PLAIN_BODY_STYLE.page,
          'data-textpreview-page': page.offset,
        }, linesOf(page).map((line, index) => {
          const number = page.offset + index
          const tokens = tokensOf(number, line)
          const children = tokens === null
            ? [line, '\n']
            : [
                ...tokens.map((segment, segmentIndex) => segment.kind !== null && styleMap !== undefined && styleMap[segment.kind] !== undefined
                  ? h('span', { key: segmentIndex, style: styleMap[segment.kind] }, segment.text)
                  : segment.text),
                '\n',
              ]
          return h('div', {
            key: number,
            style: PLAIN_BODY_STYLE.line,
            'data-textpreview-line': number,
            ...(number === target ? { 'data-textpreview-target': number } : {}),
          }, ...children)
        }))))
    }

    /** Shadow the host's plain-text document body while code folding is on. */
    function installPlainBodyHighlightFeature() {
      let disposed = false
      let bodyEffect
      const sync = () => {
        if (disposed) return
        const want = getSnapshot().features?.codeFolding !== false
        if (want) {
          if (bodyEffect === undefined) {
            try {
              bodyEffect = ctx.slots.inject('sidebar.right.tab.document', () => ctx.slots.register({
                name: 'sidebar.right.tab.document',
                key: PLAIN_BODY_HIGHLIGHT_ID,
                priority: -1,
              }, PlainBodyHighlight))
            } catch (_error) {
              bodyEffect = undefined
            }
          }
        } else if (bodyEffect !== undefined) {
          const dispose = bodyEffect
          bodyEffect = undefined
          try { if (typeof dispose === 'function') dispose() } catch (_error) { /* already disposed */ }
        }
      }
      const offStore = subscribe(sync)
      sync()
      return () => {
        disposed = true
        try { offStore?.() } catch (_error) { /* already disposed */ }
        const dispose = bodyEffect
        bodyEffect = undefined
        try { if (typeof dispose === 'function') dispose() } catch (_error) { /* already disposed */ }
      }
    }
