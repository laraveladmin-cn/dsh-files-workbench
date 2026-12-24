        /* ---------------------------------------- editable path bar model */

        /* Pure rules for the preview-header path editor. No DOM or Host calls
         * live here, so the normalisation, quote stripping, tilde expansion and
         * workspace fence can be tested without a browser. */

        /** Trim a typed path and remove one matching pair of surrounding quotes. */
        function pathEditUnquote(raw) {
          let text = String(raw === undefined || raw === null ? '' : raw).trim()
          if (text.length >= 2) {
            const first = text.charAt(0)
            const last = text.charAt(text.length - 1)
            if ((first === '"' && last === '"') || (first === "'" && last === "'")) text = text.slice(1, -1).trim()
          }
          return text
        }

        /** Collapse '.', '..' and duplicate separators in a slash-normalised absolute path. */
        function pathEditCollapse(path) {
          let text = String(path === undefined || path === null ? '' : path).replace(/\\/g, '/')
          let drive = ''
          const match = /^([A-Za-z]):(.*)$/.exec(text)
          if (match !== null) {
            drive = match[1] + ':'
            text = match[2] === '' ? '/' : match[2]
          }
          if (!text.startsWith('/')) return ''
          const parts = []
          for (const part of text.split('/')) {
            if (part === '' || part === '.') continue
            if (part === '..') {
              if (parts.length > 0) parts.pop()
              continue
            }
            parts.push(part)
          }
          const tail = parts.join('/')
          if (drive !== '') return drive + '/' + tail
          return tail === '' ? '/' : '/' + tail
        }

        /** Case-fold path components for a workspace-containment comparison. */
        function pathEditPathKey(path) {
          const text = String(path === undefined || path === null ? '' : path).replace(/\\/g, '/')
          const collapsed = pathEditCollapse(text)
          return collapsed === '' ? '' : collapsed.toLowerCase()
        }

        /** Whether candidate is the workspace root or one of its descendants. */
        function pathEditIsWithin(cwd, candidate) {
          const root = pathEditPathKey(cwd)
          const target = pathEditPathKey(candidate)
          if (root === '' || target === '') return false
          if (root === '/') return target.startsWith('/')
          return target === root || target.startsWith(root + '/')
        }

        /** Derive the user's home directory from a normal Session cwd, when possible. */
        function pathEditHomeFromCwd(cwd) {
          const text = String(cwd === undefined || cwd === null ? '' : cwd).replace(/\\/g, '/')
          const posix = /^(\/(?:Users|home)\/[^/]+)(?:\/|$)/.exec(text)
          if (posix !== null) return posix[1]
          const windows = /^([A-Za-z]:\/Users\/[^/]+)(?:\/|$)/.exec(text)
          if (windows !== null) return windows[1]
          return ''
        }

        /**
         * Resolve one path-bar input into a normalised absolute candidate.
         * Relative paths are anchored at the Session cwd (the workspace root);
         * a leading ~ is expanded only when the home directory can be derived
         * safely from that cwd. A candidate outside the workspace is refused.
         * @returns `{ ok:true, path }` or `{ ok:false, code }`.
         */
        function pathEditResolveInput(raw, cwd) {
          let text = pathEditUnquote(raw)
          if (text === '') return { ok: false, code: 'empty' }
          const root = pathEditCollapse(String(cwd === undefined || cwd === null ? '' : cwd))
          if (root === '') return { ok: false, code: 'no-cwd' }
          if (text.startsWith('~')) {
            const home = pathEditHomeFromCwd(root)
            if (home === '') return { ok: false, code: 'home' }
            text = home + text.slice(1)
          }
          text = text.replace(/\\/g, '/')
          const absolute = text.startsWith('/') || /^[A-Za-z]:\//.test(text)
          if (!absolute) text = root.replace(/\/+$/, '') + '/' + text.replace(/^\.\/+/, '')
          const path = pathEditCollapse(text)
          if (path === '') return { ok: false, code: 'invalid' }
          if (!pathEditIsWithin(root, path)) return { ok: false, code: 'outside' }
          return { ok: true, path }
        }
