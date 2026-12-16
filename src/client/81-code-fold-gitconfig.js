    /* ----------------------------------------------- git config fold preview */

    /* DOC-24: Git config files open in the DOC-17 CodeMirror viewer with the
     * dedicated gitconfig chunk (thin lexer + `[section]` fold service). */

    /** The decoded file path of one file address, if it is a session file. */
    function gitconfigPathOfAddress(address) {
      if (typeof address !== 'string' || !address.startsWith(FILE_PREFIX)) return ''
      return navAddressPathOf(address, FILE_PREFIX) ?? ''
    }

    /** Register the Git config preview tab type. */
    function installGitconfigPreviewFeature() {
      return installSpecialFoldPreview({
        id: GITCONFIG_PREVIEW_ID,
        kind: GITCONFIG_PREVIEW_KIND,
        canOpen: address => gitconfigPreviewCanOpen(address, gitconfigPathOfAddress(address)),
        title: specialPreviewTitle,
        language: 'gitconfig',
      })
    }
