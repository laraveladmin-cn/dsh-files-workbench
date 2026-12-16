    /* -------------------------------------------------- nginx model */

    /* DOC-21: nginx configuration files get an nginx grammar and `{}` block
     * folding in the DOC-17 code-fold preview. The host language table maps
     * every `.conf` to INI and its highlighter has no nginx grammar, so this
     * plugin recognises nginx by filename and path context and claims exactly
     * those files through its own preview open path (never `conf` globally).
     * Pure rules, no DOM/host calls; unit-tested in test/nginx-fold.test.mjs. */

    const NGINX_PREVIEW_ID = 'dsh-files-workbench/nginx-fold'
    const NGINX_PREVIEW_KIND = 'files-workbench-nginx-preview'
    const NGINX_FOLD_ID = NGINX_PREVIEW_ID

    /** Path separators normalised to `/`, lowercased, no trailing slash. */
    function nginxNormalizedPath(path) {
      return typeof path === 'string' ? path.replaceAll('\\', '/').replace(/\/+$/u, '').toLowerCase() : ''
    }

    /** The lowercase basename of a path. */
    function nginxBaseName(path) {
      const text = nginxNormalizedPath(path)
      return text.slice(text.lastIndexOf('/') + 1)
    }

    /**
     * Whether one path is an nginx configuration file (DOC-21 Q-113):
     * - basename `nginx.conf` or `*.nginx.conf` (any directory), with one
     *   `.example` template suffix stripped first (`nginx.conf.example`);
     * - any `.conf` whose path has an nginx directory segment
     *   (`.docker/nginx/**`, `conf.d` inside an nginx path, `nginx/*.conf`).
     * A bare `*.conf` without that context is not nginx (it stays INI).
     * @param {string} path - file path.
     * @returns {boolean}
     */
    function nginxPreviewIsNginxPath(path) {
      const name = nginxBaseName(path)
      if (name === '') return false
      const stripped = name.endsWith('.example') && name.length > '.example'.length
        ? name.slice(0, -'.example'.length)
        : name
      if (stripped === 'nginx.conf' || stripped.endsWith('.nginx.conf')) return true
      return stripped.endsWith('.conf') && nginxPathHasDirectoryContext(nginxNormalizedPath(path))
    }

    /** Whether the directory segments of one path carry an nginx context. */
    function nginxPathHasDirectoryContext(normalized) {
      const directory = normalized.slice(0, normalized.lastIndexOf('/'))
      if (directory === '') return false
      const segments = directory.split('/').filter(segment => segment !== '' && segment !== '.' && segment !== '..')
      return segments.includes('nginx')
    }

    /**
     * The CodeMirror language id for an nginx path: `nginx` when recognised,
     * `''` otherwise (generic `.conf` files keep the host INI/plain path).
     * @param {string} path - file path.
     * @returns {string}
     */
    function nginxFoldLanguageForPath(path) {
      return nginxPreviewIsNginxPath(path) ? 'nginx' : ''
    }

    /**
     * Whether the nginx preview tab type may claim one file address right now.
     * The sidebar tab registry filters every candidate through this predicate
     * before ranking, so `openResource`/`openResourceIn` (file tree, chat
     * links, navigation, replace/分栏/浮窗 opens) route nginx files here by
     * path alone - no wrapper around host methods and no pending marker. A
     * non-nginx path or the switch being off never matches, so generic
     * `.conf` and every other file keep the host's own tab type.
     * @param {string} address - file address (kept for the tab-type contract).
     * @param {string} path - decoded file path.
     * @returns {boolean}
     */
    function nginxPreviewCanOpen(address, path) {
      if (getSnapshot().features?.codeFolding === false) return false
      return nginxPreviewIsNginxPath(path) === true
    }
