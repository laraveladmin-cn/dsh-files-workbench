    /* -------------------------------------------------- code folding model */

    /* Pure rules for DOC-17: which suffixes own a foldable preview, which
     * CodeMirror language each maps to, and the size boundaries. No DOM and no
     * host calls; unit-tested in test/code-fold-model.test.mjs. */

    const CODE_FOLD_ID = 'dsh-files-workbench/code-fold'
    const CODE_FOLD_ROOT_ATTR = 'data-files-workbench-code-fold'
    const CODE_FOLD_VIEWER_ID = CODE_FOLD_ID
    const CODE_FOLD_MAX_BYTES = 5 * 1024 * 1024
    const CODE_FOLD_MAX_LINES = 50000
    const CODE_FOLD_FOLD_ALL_LIMIT = 2000
    const CODE_FOLD_READ_PAGE_LIMIT = 5000
    /* WeakMap per root plus a live Set for cross-tab search clearing. */
    const codeFoldControllersLive = new Set()

    /* Ordered longest suffix first so `.blade.php` beats `.php` even before the
     * host's matchedSuffixLength runs. The host registry also receives both
     * compound (`blade.php`) and simple suffixes. */
    const CODE_FOLD_LANGUAGES = [
      ['blade.php', 'blade'],
      ['blade', 'blade'],
      ['tsx', 'tsx'],
      ['jsx', 'jsx'],
      ['mjs', 'js'],
      ['cjs', 'js'],
      ['mts', 'ts'],
      ['cts', 'ts'],
      ['ts', 'ts'],
      ['js', 'js'],
      ['pyw', 'python'],
      ['pyi', 'python'],
      ['py', 'python'],
      ['java', 'java'],
      ['cxx', 'cpp'],
      ['hpp', 'cpp'],
      ['hxx', 'cpp'],
      ['hh', 'cpp'],
      ['cpp', 'cpp'],
      ['cc', 'cpp'],
      ['c', 'cpp'],
      ['h', 'cpp'],
      ['go', 'go'],
      ['rs', 'rust'],
      ['php', 'php'],
      ['scss', 'scss'],
      ['sass', 'sass'],
      ['less', 'less'],
      ['css', 'css'],
      ['xhtml', 'html'],
      ['html', 'html'],
      ['htm', 'html'],
      ['yaml', 'yaml'],
      ['yml', 'yaml'],
      ['sql', 'sql'],
      ['iml', 'xml'],
      ['ipr', 'xml'],
      ['iws', 'xml'],
      ['pom', 'xml'],
      ['csproj', 'xml'],
      ['vbproj', 'xml'],
      ['fsproj', 'xml'],
      ['props', 'xml'],
      ['targets', 'xml'],
      ['nuspec', 'xml'],
      ['resx', 'xml'],
      ['xaml', 'xml'],
      ['wsdl', 'xml'],
      ['rss', 'xml'],
      ['atom', 'xml'],
      ['xlf', 'xml'],
      ['xliff', 'xml'],
      ['dtd', 'xml'],
      ['xib', 'xml'],
      ['storyboard', 'xml'],
      ['kml', 'xml'],
      ['gpx', 'xml'],
      ['rdf', 'xml'],
      ['xul', 'xml'],
      ['xslt', 'xml'],
      ['xsd', 'xml'],
      ['xsl', 'xml'],
      ['plist', 'xml'],
      ['xml', 'xml'],
      ['conf', 'conf'],
      ['gitmodules', 'gitconfig'],
      ['gitconfig', 'gitconfig'],
      ['vue', 'vue'],
      ['bash', 'shell'],
      ['zsh', 'shell'],
      ['sh', 'shell'],
    ]

    const CODE_FOLD_EXTENSIONS = CODE_FOLD_LANGUAGES.map(entry => entry[0])

    /* Language id → lazy chunk group (`client.fold-<group>.js`). */
    const CODE_FOLD_CHUNK_GROUPS = {
      js: 'js', jsx: 'js', ts: 'js', tsx: 'js',
      python: 'python', java: 'java', cpp: 'cpp', go: 'go', rust: 'rust',
      php: 'php', css: 'styles', scss: 'styles', sass: 'styles', less: 'styles',
      html: 'html', yaml: 'yaml', sql: 'sql', xml: 'xml', vue: 'vue', blade: 'blade',
  nginx: 'nginx',
  shell: 'shell',
  gitconfig: 'gitconfig',
  dockerfile: 'dockerfile',
    }

    /** The chunk group that carries one CodeMirror language id. */
    function codeFoldChunkGroupForLanguage(language) {
      return Object.prototype.hasOwnProperty.call(CODE_FOLD_CHUNK_GROUPS, language)
        ? CODE_FOLD_CHUNK_GROUPS[language]
        : ''
    }

    /* DOC-22: Dockerfile has no folding (P1); its toolbar must not offer
     * Fold all / Unfold all as if folding were supported. */
    const CODE_FOLD_NON_FOLDING_LANGUAGES = ['dockerfile', 'ini']

    /** Whether one CodeMirror language id has folding ranges. */
    function codeFoldLanguageSupportsFolding(language) {
      return !CODE_FOLD_NON_FOLDING_LANGUAGES.includes(language)
    }

    /** The lowercase filename of a reported path. */
    function codeFoldFileName(path) {
      const text = typeof path === 'string' ? path.replaceAll('\\', '/').toLowerCase() : ''
      return text.slice(text.lastIndexOf('/') + 1)
    }

    /** The declared suffix of one path (compound suffixes win). */
    function codeFoldSuffixOf(path) {
      const name = codeFoldFileName(path)
      for (const [suffix] of CODE_FOLD_LANGUAGES) {
        if (name === suffix || name.endsWith('.' + suffix)) return suffix
      }
      return ''
    }

    /** The CodeMirror language id for a path, or '' when unsupported. */
    function codeFoldLanguageForPath(path) {
      const suffix = codeFoldSuffixOf(path)
      if (suffix === '') return ''
      /* DOC-21: `.conf` stays one host-claimed suffix (documentPreviews has no
       * path predicate), but the language is path-aware: nginx configurations
       * (nginx.conf / *.nginx.conf / nginx directory .conf) get the nginx
       * chunk, every other `.conf` keeps the host INI code body via the `ini`
       * marker in CodeFoldBody. */
      if (suffix === 'conf') {
        return typeof nginxPreviewIsNginxPath === 'function' && nginxPreviewIsNginxPath(path) === true
          ? 'nginx'
          : 'ini'
      }
      const found = CODE_FOLD_LANGUAGES.find(entry => entry[0] === suffix)
      return found === undefined ? '' : found[1]
    }

    /** Whether one path belongs to the DOC-17 supported list. */
    function codeFoldIsSupportedPath(path) {
      return codeFoldLanguageForPath(path) !== ''
    }

    /** Whether the file exceeds the foldable-mode thresholds (bytes/lines). */
    function codeFoldIsLarge(bytes, lines) {
      return (typeof bytes === 'number' && bytes > CODE_FOLD_MAX_BYTES)
        || (typeof lines === 'number' && lines > CODE_FOLD_MAX_LINES)
    }

    /**
     * Host Shiki highlights PHP even when a `.php` file has no `<?php` tag.
     * CodeMirror's default PHP mode treats everything outside `<?` as HTML, so
     * tag-less PHP files get no highlight and no folds unless we parse them in
     * plain-PHP mode. Detect the common case: no PHP open tag, but PHP-looking
     * code such as `$variables`, functions, classes or control statements.
     */
    function codeFoldPhpPlain(text) {
      const source = typeof text === 'string' ? text : ''
      const hasOpenTag = /<\?(?:php\b|=)/i.test(source) || /<\?(?!xml\b)/i.test(source)
      if (hasOpenTag) return false
      return /(?:^|[\n;{}])\s*(?:namespace|use|function|class|interface|trait|enum|return|if|elseif|foreach|for|while|switch|echo|print|require|include|declare|final|abstract|public|private|protected|static|const|try|catch|throw|new)\b/i.test(source)
        || /\$[A-Za-z_][A-Za-z0-9_]*/.test(source)
    }

    /** 1-based line/column of a UTF-16 offset inside one document. */
    function codeFoldLineColumn(text, offset) {
      const source = typeof text === 'string' ? text : ''
      const pos = Math.max(0, Math.min(source.length, Number.isFinite(offset) ? offset : 0))
      let line = 1
      let lineStart = 0
      for (let index = 0; index < pos; index += 1) {
        if (source.charCodeAt(index) === 10) {
          line += 1
          lineStart = index + 1
        }
      }
      return { line, column: pos - lineStart + 1 }
    }

    /** Count lines of a source string (a trailing newline does not add a line). */
    function codeFoldCountLines(text) {
      const source = typeof text === 'string' ? text : ''
      if (source === '') return 1
      let lines = 1
      for (let index = 0; index < source.length; index += 1) {
        if (source.charCodeAt(index) === 10) lines += 1
      }
      return source.endsWith('\n') ? Math.max(1, lines - 1) : lines
    }

    /** The host failure code of a read result, if any. */
    function codeFoldFailureCode(result) {
      if (result === null || typeof result !== 'object') return 'gateway/internal'
      const error = result.error
      return error !== null && typeof error === 'object' && typeof error.code === 'string' && error.code !== ''
        ? error.code
        : 'gateway/internal'
    }
