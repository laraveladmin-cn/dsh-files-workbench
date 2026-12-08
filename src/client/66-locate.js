        /* ------------------------------------------------------- tree locating */

        /**
         * Reveal a file inside the native workspace-files page tree: expand each
         * collapsed ancestor by pressing the host's own toggle, then scroll the
         * row into view and mark it for the "located" highlight. The host keeps
         * owning the tree and its data; this only presses the controls a user
         * would press, so folders stream in exactly as they normally do.
         */
        async function locateFileInTree(absolutePath) {
          try {
            if (typeof absolutePath !== 'string' || absolutePath === '') return false

            /* The page is the only thing the plugin can see: pick the one whose
             * drawn root contains the previewed address (one page per pane). */
            let page = null
            let root = null
            for (const candidate of document.querySelectorAll('[data-files-page]')) {
              const rootNode = candidate.querySelector('[data-files-root]')
              const candidateRoot = rootNode === null ? undefined : rootNode.getAttribute('data-files-root')
              if (candidateRoot === null || candidateRoot === undefined || candidateRoot === '') continue
              const prefix = candidateRoot.endsWith('/') ? candidateRoot : candidateRoot + '/'
              if (absolutePath === candidateRoot || absolutePath.startsWith(prefix)) {
                page = candidate
                root = candidateRoot
                break
              }
            }
            if (page === null || root === null) return false

            /* Query the document, not the captured page: a host re-render may
             * replace the page element while the folders stream in. */
            const findRow = path => {
              for (const row of document.querySelectorAll('[data-files-page] li[data-files-path]')) {
                if (row.getAttribute('data-files-path') === path) return row
              }
              return null
            }
            /* Folder contents arrive asynchronously through the host's remote
             * listing, so wait for the row instead of assuming one tick. */
            const waitForRow = (path, timeout) => new Promise(resolve => {
              const startedAt = Date.now()
              const tick = () => {
                const row = findRow(path)
                if (row !== null) { resolve(row); return }
                if (Date.now() - startedAt >= timeout) { resolve(null); return }
                setTimeout(tick, 40)
              }
              tick()
            })

            for (const row of document.querySelectorAll('[data-files-page] [data-files-workbench-located]')) {
              row.removeAttribute('data-files-workbench-located')
            }

            const relative = absolutePath.slice(root.length).replace(/^\/+/, '')
            const parts = relative.split('/').filter(part => part !== '')
            const ancestors = parts.slice(0, -1).map((_part, index) => {
              const joined = parts.slice(0, index + 1).join('/')
              return root.endsWith('/') ? root + joined : root + '/' + joined
            })

            for (let index = 0; index < ancestors.length; index += 1) {
              const directoryRow = findRow(ancestors[index]) ?? await waitForRow(ancestors[index], 2000)
              if (directoryRow === null) return false
              const toggle = directoryRow.querySelector('button[aria-expanded]')
              if (toggle === null || toggle.getAttribute('aria-expanded') === 'true') continue
              toggle.click()
              const next = ancestors[index + 1] ?? absolutePath
              if (await waitForRow(next, 3000) === null) return false
            }

            const fileRow = findRow(absolutePath) ?? await waitForRow(absolutePath, 2000)
            if (fileRow === null) return false
            fileRow.setAttribute('data-files-workbench-located', '')
            fileRow.scrollIntoView({ block: 'nearest', inline: 'nearest' })
            return true
          } catch (_error) {
            return false
          }
        }
