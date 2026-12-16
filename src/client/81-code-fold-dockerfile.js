    /* ---------------------------------------------- dockerfile fold preview */

    /* DOC-22: Dockerfile files open in the DOC-17 CodeMirror viewer with the
     * dedicated dockerfile chunk. Folding is P1 (the legacy Dockerfile mode
     * has no syntax tree); no inaccurate fold is pretended. */

    /** The decoded file path of one file address, if it is a session file. */
    function dockerfilePathOfAddress(address) {
      if (typeof address !== 'string' || !address.startsWith(FILE_PREFIX)) return ''
      return navAddressPathOf(address, FILE_PREFIX) ?? ''
    }

    /** Tab title for Dockerfile: file name only (no “foldable” suffix). */
    function dockerfilePreviewTitle(address) {
      return navBasename(navAddressPathOf(address, FILE_PREFIX)) || 'file'
    }

    /** Register the Dockerfile preview tab type. */
    function installDockerfilePreviewFeature() {
      return installSpecialFoldPreview({
        id: DOCKERFILE_PREVIEW_ID,
        kind: DOCKERFILE_PREVIEW_KIND,
        canOpen: address => dockerfilePreviewCanOpen(address, dockerfilePathOfAddress(address)),
        title: dockerfilePreviewTitle,
        language: 'dockerfile',
      })
    }
