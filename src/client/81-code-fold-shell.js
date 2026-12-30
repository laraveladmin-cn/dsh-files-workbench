    /* ------------------------------------------------ shebang shell preview */

    /* DOC-23: read the first ≤4 KiB of a candidate hook script through the
     * host's existing read-only `workspaceFiles.readBytes` remote, then open
     * the shell preview tab only when the shebang maps to shell. No Host
     * route, no write, no process spawn; a missing remote or a read
     * failure simply leaves the host preview. */

    /** The decoded file path of one file address, if it is a session file. */
    function shellPathOfAddress(address) {
      if (typeof address !== 'string' || !address.startsWith(FILE_PREFIX)) return ''
      return navAddressPathOf(address, FILE_PREFIX) ?? ''
    }

    /** Read the head bytes of one file address and return its language ('' on failure). */
    function shellSniffKindOfAddress(address, signal) {
      const sessionId = navAddressSessionOf(address, FILE_PREFIX) ?? ''
      const path = shellPathOfAddress(address)
      if (sessionId === '' || path === '') return Promise.resolve('')
      const hostId = navAddressHostOf(address, FILE_PREFIX)
      const service = ctx.remote === undefined ? undefined : ctx.remote.workspaceFiles
      if (service === undefined || service === null || typeof service.readBytes !== 'function') return Promise.resolve('')
      let request
      try {
        request = service.readBytes(sessionId, workspaceFileLocation(path, hostId), { range: { offset: 0, length: SHELL_SHEBANG_SNIFF_BYTES } }, signal)
      } catch (_error) {
        return Promise.resolve('')
      }
      return Promise.resolve(request).then(result => {
        if (result === null || typeof result !== 'object' || result.ok !== true) return ''
        const data = result.value === undefined || result.value === null ? undefined : result.value.data
        if (!(data instanceof Uint8Array)) return ''
        let text = ''
        try {
          text = new TextDecoder('utf-8', { fatal: false }).decode(data)
        } catch (_error) {
          return ''
        }
        return shellShebangLanguageFromText(text)
      }).catch(() => '')
    }

    /**
     * Open one file address with the shell kind when its shebang says shell.
     * `open(address, kind)` performs the actual host open; `kind` is '' when
     * the file is not a shell script. The pending marker lets the tab type's
     * `canOpen` accept the address during the synchronous claim and is
     * dropped right after.
     */
    function shellOpenBySniff(address, open) {
      const path = shellPathOfAddress(address)
      if (path === '' || shellShebangCandidatePath(path) !== true || getSnapshot().features?.codeFolding === false) {
        open(address, '')
        return Promise.resolve(false)
      }
      return shellSniffKindOfAddress(address).then(kind => {
        if (kind === 'shell') {
          shellPendingOpen.add(address)
          try {
            open(address, SHELL_PREVIEW_KIND)
          } finally {
            queueMicrotask(() => { shellPendingOpen.delete(address) })
          }
          return true
        }
        open(address, '')
        return false
      })
    }

    /**
     * DOC-23 active path: the shell body inside the host native `text`
     * preview. The host plain-body shadow mounts this only after the
     * first line of a candidate extensionless/`.sample` file declared
     * sh/bash/zsh. It hands the host tab, content, wrap, scrollport and
     * address to the DOC-17 viewer with the shell chunk, so highlighting,
     * folding, fold all/unfold all, line positioning, search/selection/code
     * jump, auto refresh (a host content change bumps `revision`) and the
     * 5 MiB/50,000-line fallback reuse the existing chain while the host
     * toolbar above stays untouched.
     */
    function ShellPlainBody(props) {
      const address = typeof props.resourceAddress === 'string' ? props.resourceAddress : ''
      const sessionId = address === '' ? '' : navAddressSessionOf(address, FILE_PREFIX) ?? ''
      const path = address === '' ? '' : navAddressPathOf(address, FILE_PREFIX) ?? ''
      return h(CodeFoldBody, {
        ...props,
        revision: props.content,
        specialPreview: { id: 'dsh-files-workbench/shell-plain', address, sessionId, path, language: 'shell' },
      })
    }

    /** Register the shell preview tab type. */
    function installShellPreviewFeature() {
      return installSpecialFoldPreview({
        id: SHELL_PREVIEW_ID,
        kind: SHELL_PREVIEW_KIND,
        canOpen: address => shellPreviewCanOpen(address, shellPathOfAddress(address)),
        title: specialPreviewTitle,
        language: 'shell',
      })
    }
