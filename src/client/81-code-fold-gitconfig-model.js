    /* ------------------------------------------------ git config model */

    /* DOC-24: `.git/config` has no extension, `.gitmodules` uses an unknown
     * suffix and `~/.gitconfig` is extensionless; the host language table
     * only knows `.ini/.conf/.cfg/.properties`. Recognition is by path and
     * filename, never by registering a bare `config` suffix. */

    const GITCONFIG_PREVIEW_ID = 'dsh-files-workbench/gitconfig-fold'
    const GITCONFIG_PREVIEW_KIND = 'files-workbench-gitconfig-preview'

    /** Lowercased, slash-normalised path without a trailing slash. */
    function gitconfigNormalizedPath(path) {
      const text = typeof path === 'string' ? path.replaceAll('\\', '/').replace(/\/+$/u, '') : ''
      return text.toLowerCase()
    }

    /**
     * Whether one path is a Git config file (DOC-24 FR-95):
     * - `.git/config`, `.git/config.worktree`, `.git/worktrees/<name>/config`
     *   and other `.git/**` config files;
     * - any `.gitmodules`;
     * - basename `.gitconfig` or `gitconfig`;
     * A bare `config` outside `.git` and generic `.ini`/`.conf` never match.
     * @param {string} path - file path.
     * @returns {boolean}
     */
    function gitconfigPreviewIsPath(path) {
      const normalized = gitconfigNormalizedPath(path)
      if (normalized === '') return false
      const name = normalized.slice(normalized.lastIndexOf('/') + 1)
      if (name === '.gitconfig' || name === 'gitconfig' || name === '.gitmodules') return true
      if (name !== 'config' && name !== 'config.worktree') return false
      const directory = normalized.slice(0, normalized.lastIndexOf('/'))
      if (directory === '') return false
      return directory.split('/').filter(segment => segment !== '' && segment !== '.' && segment !== '..').includes('.git')
    }

    /** Whether the Git config preview tab type may claim this path now. */
    function gitconfigPreviewCanOpen(address, path) {
      if (getSnapshot().features?.codeFolding === false) return false
      return gitconfigPreviewIsPath(path) === true
    }
