    /* ------------------------------------------------ dockerfile model */

    /* DOC-22: Dockerfile/Containerfile/Dockerfile.* have no unique suffix
     * (`Dockerfile` has none, `Dockerfile.dev` ends in `.dev`), so the host's
     * suffix-only document previews cannot claim them. The plugin recognises
     * the filename and claims it through a narrow sidebar tab type. */

    const DOCKERFILE_PREVIEW_ID = 'dsh-files-workbench/dockerfile-fold'
    const DOCKERFILE_PREVIEW_KIND = 'files-workbench-dockerfile-preview'

    /**
     * Whether one path is a Docker build file (DOC-22 FR-86):
     * basename `Dockerfile`/`Containerfile` or `Dockerfile.*`/`Containerfile.*`
     * (case-insensitive, any directory, including `.docker/**`). Other files
     * (`docker-compose.yml`, `build.dev`, plain `config`) never match.
     * @param {string} path - file path.
     * @returns {boolean}
     */
    function dockerfilePreviewIsPath(path) {
      const name = codeFoldFileName(path)
      if (name === '') return false
      if (name === 'dockerfile' || name === 'containerfile') return true
      return name.startsWith('dockerfile.') || name.startsWith('containerfile.')
    }

    /** Whether the Dockerfile preview tab type may claim this path now. */
    function dockerfilePreviewCanOpen(address, path) {
      if (getSnapshot().features?.codeFolding === false) return false
      return dockerfilePreviewIsPath(path) === true
    }
