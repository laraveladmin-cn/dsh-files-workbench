        /* ------------------------------- DOC-30 dropped file -> right preview */

        /* External Desktop file drops on the right sidebar's guide open the
         * original file read-only through the host's file address. Drops on a
         * document preview mean "copy into this file's directory" instead, so
         * a full preview with no blank area is still a usable target. Only a
         * real DataTransfer File's Desktop path is used; no custom viewer is
         * involved. */

        function fileOpsPreviewDropPath(value) {
          return typeof value === 'string' && value.length > 0 && value.length <= 4096
            && value.includes('\0') === false
            && (value.startsWith('/') || /^[A-Za-z]:[\\/]/u.test(value) || value.startsWith('\\\\'))
        }

        /** The right-sidebar guide or document-preview drop target under node. */
        function fileOpsPreviewDropTargetFromNode(node) {
          const panel = fileOpsScopedSelector(node, '[data-sidebar-right-panel]')
          if (panel === null) return null
          if (fileOpsScopedSelector(node, '[data-files-navigator]') !== null) return null
          const guide = fileOpsScopedSelector(node, '[data-sidebar-right-guide]')
          const preview = fileOpsScopedSelector(node, '[data-textpreview-state]')
          let root = null
          let kind = ''
          if (guide !== null && panel.contains(guide)) { root = guide; kind = 'guide' }
          else if (preview !== null && panel.contains(preview)) { root = preview; kind = 'preview' }
          if (root === null) return null
          const sessionNode = root.closest !== undefined ? root.closest('[data-sidebar-right-session]') : null
          let sessionId = sessionNode !== null && sessionNode !== undefined
            ? sessionNode.getAttribute('data-sidebar-right-session')
            : ''
          if (typeof sessionId !== 'string' || sessionId === '') {
            try {
              const mounted = ctx.sidebarRight?.mounted?.getSnapshot?.()
              if (typeof mounted === 'string' && mounted !== '') sessionId = mounted
            } catch (_error) { sessionId = '' }
          }
          if (typeof sessionId !== 'string' || sessionId === '') return null
          const tabNode = root.closest !== undefined ? root.closest('[data-sidebar-right-tab]') : null
          const tabId = tabNode !== null && tabNode !== undefined ? tabNode.getAttribute('data-sidebar-right-tab') ?? undefined : undefined
          const paneNode = root.closest !== undefined ? root.closest('[data-dockkit-pane],[data-dockkit-float]') : null
          const paneId = paneNode !== null && paneNode !== undefined
            ? paneNode.getAttribute('data-dockkit-pane') ?? paneNode.getAttribute('data-dockkit-float') ?? undefined
            : undefined
          let rect
          try { rect = root.getBoundingClientRect() } catch (_error) { rect = panel.getBoundingClientRect() }
          return { kind, root, rect, sessionId, tabId, paneId: typeof paneId === 'string' && paneId !== '' ? paneId : undefined }
        }

        /** File count, directory hint and File references of one transfer. */
        function fileOpsPreviewDropInfo(transfer) {
          const items = []
          let fileCount = 0
          let directory = false
          if (transfer !== null && transfer !== undefined && transfer.items !== null && transfer.items !== undefined) {
            for (const item of Array.from(transfer.items)) {
              if (item.kind !== 'file') continue
              fileCount += 1
              try {
                const entry = typeof item.webkitGetAsEntry === 'function' ? item.webkitGetAsEntry() : null
                if (entry !== null && entry !== undefined && entry.isDirectory === true) directory = true
              } catch (_error) { /* some hosts throw for synthetic items */ }
              try {
                if (typeof item.getAsFile === 'function') {
                  const file = item.getAsFile()
                  if (file !== null && file !== undefined) items.push(file)
                }
              } catch (_error) { /* fall through to files */ }
            }
          }
          if (fileCount === 0 && transfer !== null && transfer !== undefined && transfer.files !== null && transfer.files !== undefined) {
            const files = Array.from(transfer.files)
            fileCount = files.length
            for (const file of files) if (file !== null && file !== undefined) items.push(file)
          }
          return { files: items, count: fileCount, directory }
        }

        /** Localized reason a preview drop is invalid before reading its path. */
        function fileOpsPreviewDropReason(info) {
          if (info.count > 1) return 'dropPreviewOneFile'
          if (info.directory === true) return 'dropPreviewOnly'
          if (info.count !== 1) return 'dropPathUnavailable'
          if (fileOpsHostPathBridge() === undefined) return 'dropDesktopOnly'
          return ''
        }

        /**
         * The containing directory of the file a preview target is showing.
         * Returns `{ valid, path, name, reason? }`: unknown/outside previews
         * stay explicitly invalid instead of guessing a destination.
         */
        function fileOpsPreviewDirectoryTarget(target) {
          if (target === null || target === undefined || target.kind !== 'preview') return null
          let text = ''
          try {
            const label = target.root.querySelector('[data-textpreview-path]')
            if (label !== null && label !== undefined) text = label.getAttribute('title') ?? ''
          } catch (_error) { text = '' }
          if (!fileOpsPreviewDropPath(text)) {
            const rendered = typeof target.root.getAttribute === 'function'
              ? target.root.getAttribute('data-textpreview-url') ?? ''
              : ''
            if (typeof rendered === 'string' && rendered !== '') {
              try { text = navAddressPathOf(rendered, FILE_PREFIX) ?? '' } catch (_error) { text = '' }
            }
          }
          if (!fileOpsPreviewDropPath(text) && typeof target.tabId === 'string') {
            try {
              const tab = ctx.sidebarRight.openTabs.getSnapshot().find(item => item.tabId === target.tabId)
              if (tab !== undefined && typeof tab.contentId === 'string') text = navAddressPathOf(tab.contentId, FILE_PREFIX) ?? ''
            } catch (_error) { text = '' }
          }
          if (!fileOpsPreviewDropPath(text)) return { valid: false, reason: fileOpsText('dropPathUnavailable') }
          const absolute = fileOpsAbsolutePath(target.sessionId, text)
          const path = fileOpsDirname(absolute)
          const cwd = fileOpsSessionCwd(target.sessionId)
          if (path === '' || cwd === undefined || fileOpsRelativePath(cwd, path) === undefined) {
            return { valid: false, reason: fileOpsText('errOutside') }
          }
          return { valid: true, sessionId: target.sessionId, path, name: fileOpsBasename(path), root: target.root, rect: target.rect }
        }

        function fileOpsPreviewDropGuide(event, target) {
          if (target.kind === 'preview') {
            const destination = fileOpsPreviewDirectoryTarget(target)
            fileOpsDropGuideNode = target.root
            if (destination === null || destination.valid !== true) {
              try { event.dataTransfer.dropEffect = 'none' } catch (_error) { /* read-only */ }
              fileOpsShowDropGuide(destination === null ? fileOpsText('dropOnlyFolder') : destination.reason, target.rect, false)
              return
            }
            if (fileOpsHostPathBridge() === undefined) {
              try { event.dataTransfer.dropEffect = 'none' } catch (_error) { /* read-only */ }
              fileOpsShowDropGuide(fileOpsText('dropDesktopOnly'), target.rect, false)
              return
            }
            try { event.dataTransfer.dropEffect = 'copy' } catch (_error) { /* read-only */ }
            fileOpsShowDropGuide(fileOpsText('dropToFolder', { name: destination.name }), target.rect, true)
            return
          }
          const info = fileOpsPreviewDropInfo(event.dataTransfer)
          const reason = fileOpsPreviewDropReason(info)
          fileOpsDropGuideNode = target.root
          if (reason !== '') {
            try { event.dataTransfer.dropEffect = 'none' } catch (_error) { /* read-only */ }
            fileOpsShowDropGuide(fileOpsText(reason), target.rect, false)
            return
          }
          const file = info.files[0]
          const name = file !== null && file !== undefined && typeof file.name === 'string' ? file.name : ''
          try { event.dataTransfer.dropEffect = 'copy' } catch (_error) { /* read-only */ }
          fileOpsShowDropGuide(fileOpsText('dropToPreview', { name }), target.rect, true)
        }

        /** Open a possibly-symlinked external absolute path in the target's right pane. */
        async function fileOpsOpenDroppedPreview(target, rawPath) {
          let path = rawPath
          if (getSnapshot().features?.symlinks !== false && typeof navRequestResolve === 'function') {
            const result = await navRequestResolve(path)
            if (result.ok === true) {
              if (result.kind !== 'file') {
                navShowToast(fileOpsText('dropPreviewOnly'))
                return
              }
              if (typeof result.path === 'string' && result.path !== '' && fileOpsPreviewDropPath(result.path)) path = result.path
            } else if (result.code === 'broken-symlink') {
              navShowToast(navSymlinkNotice(result.target))
              return
            } else if (result.code === 'invalid-path') {
              navShowToast(fileOpsText('dropPathUnavailable'))
              return
            }
            /* NotFound/network/http errors proceed to the host, whose native
             * preview can show its own readable failure state. */
          }
          const address = fileAddressOf(target.sessionId, '', path)
          if (!fileOpsOpenPreviewAddress(target, address)) {
            navShowToast(fileOpsText('dropPreviewOpenFailed'))
          }
        }

        /** Focus an already-open file, otherwise open it in the drop target's pane. */
        function fileOpsOpenPreviewAddress(target, address) {
          const sidebar = ctx.sidebarRight
          if (sidebar === undefined || sidebar === null || typeof sidebar.openResource !== 'function') return false
          let tabs = []
          try { tabs = sidebar.openTabs.getSnapshot() } catch (_error) { tabs = [] }
          const existing = tabs.find(tab => tab.sessionId === target.sessionId && tab.contentId === address)
          if (existing !== undefined) {
            try {
              if (typeof sidebar.focus === 'function') sidebar.focus(existing.tabId)
              else return false
              return true
            } catch (_error) { /* fall back to openResource */ }
          }
          const key = target.sessionId
          let known = {}
          try { known = getSnapshot().previews?.[key] ?? {} } catch (_error) { known = {} }
          if (known.paneId !== undefined && target.paneId === known.paneId && typeof openInPreviewPane === 'function') {
            try { if (openInPreviewPane(key, address)) return true } catch (_error) { /* host fallback below */ }
          }
          const options = {}
          if (target.kind === 'guide' && target.tabId !== undefined) {
            options.replaceTab = target.tabId
          } else if (target.kind === 'preview') {
            let mode = 'tabs'
            try { mode = previewModeOf(key) } catch (_error) { mode = 'tabs' }
            if (mode === 'replace' && target.tabId !== undefined) options.replaceTab = target.tabId
            else if (target.paneId !== undefined) options.paneId = target.paneId
            else if (target.tabId !== undefined) options.replaceTab = target.tabId
          } else if (target.paneId !== undefined) {
            options.paneId = target.paneId
          }
          try {
            sidebar.openResource(address, options)
            return true
          } catch (_error) { return false }
        }

        /** Capture-phase drop on guide/preview: never let it become a chat attachment. */
        function fileOpsHandlePreviewDrop(event, target) {
          fileOpsRemoveDropGuide()
          if (target.kind === 'preview') {
            const destination = fileOpsPreviewDirectoryTarget(target)
            if (destination === null || destination.valid !== true) {
              fileOpsNotify(destination === null ? fileOpsText('dropOnlyFolder') : destination.reason, false)
              return
            }
            const bridge = fileOpsHostPathBridge()
            if (bridge === undefined) {
              fileOpsNotify(fileOpsText('dropDesktopOnly'), false)
              return
            }
            const paths = []
            const seen = new Set()
            for (const file of fileOpsPreviewDropInfo(event.dataTransfer).files) {
              let path = ''
              try { path = bridge.pathFor(file) } catch (_error) { path = '' }
              if (typeof path !== 'string' || path === '' || seen.has(path)) continue
              seen.add(path)
              paths.push(path)
            }
            if (paths.length === 0) {
              fileOpsNotify(fileOpsText('dropPathUnavailable'), false)
              return
            }
            void fileOpsImportInto(destination.sessionId, destination.path, paths)
            return
          }
          const info = fileOpsPreviewDropInfo(event.dataTransfer)
          const reason = fileOpsPreviewDropReason(info)
          if (reason !== '') {
            fileOpsNotify(fileOpsText(reason), false)
            return
          }
          const bridge = fileOpsHostPathBridge()
          let path = ''
          try { path = bridge.pathFor(info.files[0]) } catch (_error) { path = '' }
          if (!fileOpsPreviewDropPath(path)) {
            fileOpsNotify(fileOpsText('dropPathUnavailable'), false)
            return
          }
          void fileOpsOpenDroppedPreview(target, path).catch(() => {
            fileOpsNotify(fileOpsText('dropPreviewOpenFailed'), false)
          })
        }
