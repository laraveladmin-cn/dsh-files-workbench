    /* ------------------------------------------------ shebang shell model */

    /* DOC-22/23: extensionless hook scripts and `.sample` hooks are shell
     * scripts declared by their first line (`#!/bin/sh` ...). The host only
     * maps extensions, so the active 0.29.0 path highlights/folds them inside
     * the host native `text` preview's plain-body slot (`PlainBodyHighlight`
     * + `ShellPlainBody`), reading the first line from the host-loaded text.
     * The parked custom-tab/sniff helpers below stay for a future host
     * filename/shebang predicate; no extensionless/empty suffix is registered
     * globally and files without a shell shebang keep the host preview. */

    const SHELL_PREVIEW_ID = 'dsh-files-workbench/shell-fold'
    const SHELL_PREVIEW_KIND = 'files-workbench-shell-preview'
    const SHELL_SHEBANG_SNIFF_BYTES = 4096

    /** Addresses whose shebang sniff just found a shell script and are being opened. */
    const shellPendingOpen = new Set()

    /** Whether a path may carry a shebang we should sniff before opening. */
    function shellShebangCandidatePath(path) {
      const name = codeFoldFileName(path)
      if (name === '') return false
      /* Paths with their own special preview (Dockerfile/Git config) never
       * need a shebang sniff. */
      if (dockerfilePreviewIsPath(path) === true || gitconfigPreviewIsPath(path) === true) return false
      if (name.includes('.') === false) return true
      return name.endsWith('.sample')
    }

    /** The basename of an interpreter token, lowercased. */
    function shellShebangBaseName(token) {
      const text = String(token)
      const cut = Math.max(text.lastIndexOf('/'), text.lastIndexOf('\\'))
      return (cut < 0 ? text : text.slice(cut + 1)).toLowerCase()
    }

    /**
     * The language of a shebang-DECLARED script from its first line (DOC-23
     * FR-90 P0): `#!/bin/sh`, `#!/bin/bash`, `#!/bin/zsh`,
     * `#!/usr/bin/env bash`, `#!/usr/bin/env -S bash -e` and env options /
     * assignments before the interpreter are understood. Unknown
     * interpreters (php/python/node/...) return '' (P1, stays plain host).
     * @param {string} line - first line (without trailing newline, BOM ok).
     * @returns {'shell' | ''}
     */
    function shellShebangLanguage(line) {
      let text = typeof line === 'string' ? line : ''
      if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1)
      if (text.endsWith('\r')) text = text.slice(0, -1)
      if (text.startsWith('#!') !== true) return ''
      const rest = text.slice(2).trim()
      if (rest === '') return ''
      const tokens = rest.split(/\s+/)
      let interpreter = shellShebangBaseName(tokens[0])
      if (interpreter === 'env') {
        interpreter = ''
        let index = 1
        while (index < tokens.length) {
          const token = tokens[index]
          if (token.startsWith('--split-string=')) {
            const value = token.slice('--split-string='.length).trim().split(/\s+/)[0] ?? ''
            interpreter = shellShebangBaseName(value)
            break
          }
          if (token.startsWith('-')) {
            index += 1
            continue
          }
          if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(token)) {
            index += 1
            continue
          }
          interpreter = shellShebangBaseName(token)
          break
        }
      }
      return interpreter === 'sh' || interpreter === 'bash' || interpreter === 'zsh' ? 'shell' : ''
    }

    /**
     * Language from the first bytes of a file: only the first line is read
     * (BOM/CRLF safe); a huge first line is still bounded by the sniff
     * window.
     * @param {string} text - decoded first bytes.
     * @returns {'shell' | ''}
     */
    function shellShebangLanguageFromText(text) {
      const source = typeof text === 'string' ? text : ''
      const newline = source.indexOf('\n')
      return shellShebangLanguage(newline >= 0 ? source.slice(0, newline) : source)
    }

    /** Whether the shell preview tab type may claim this address right now. */
    function shellPreviewCanOpen(address, path) {
      if (getSnapshot().features?.codeFolding === false) return false
      if (shellPendingOpen.has(address) !== true) return false
      return shellShebangCandidatePath(path) === true
    }
