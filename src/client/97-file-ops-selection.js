        /* --------------------------------------- file tree selection */

        /* DOC-38 selection state for the workspace file tree. Host rows stay
         * untouched: selection and cut appearance are expressed by one own
         * stylesheet targeting the host's existing data attributes. The state
         * follows only the active navigator and only rows still drawn. */
        let fileOpsSelection = {
          navigator: null,
          navigatorId: '',
          root: '',
          sessionId: '',
          entries: [],
          anchorPath: null,
          context: null,
        }
        let fileOpsSelectionStyleNode = null
        let fileOpsSelectionObserver = null
        let fileOpsSelectionSuppressedClick = null

        function fileOpsSelectionInfo(navigator) {
          if (navigator === null || navigator === undefined || typeof navigator.getAttribute !== 'function') return null
          if (navigator.isConnected === false) return null
          const root = navigator.getAttribute('data-files-root') ?? ''
          if (root === '') return null
          const sessionId = fileOpsTreeSessionForRoot(root)
          if (sessionId === undefined) return null
          return {
            navigator,
            root,
            sessionId,
            navigatorId: navigator.getAttribute('data-files-navigator') ?? '',
          }
        }

        function fileOpsSelectionRowMain(row) {
          if (row === null || row === undefined || typeof row.querySelector !== 'function') return null
          try {
            return row.querySelector(':scope > div > button')
          } catch (_error) {
            return null
          }
        }

        /** One row's own main button and normalized entry, never an accessory. */
        function fileOpsSelectionRowTarget(navigator, node) {
          if (navigator === null || node === null || node === undefined) return null
          const row = fileOpsScopedSelector(node, 'li[data-files-entry]')
          if (row === null || !navigator.contains(row)) return null
          const main = fileOpsSelectionRowMain(row)
          if (main === null || !main.contains(node)) return null
          const rawPath = row.getAttribute('data-files-path') ?? ''
          if (rawPath === '') return null
          const info = fileOpsSelectionInfo(navigator)
          if (info === null) return null
          const path = fileOpsAbsolutePath(info.sessionId, rawPath)
          if (path === '') return null
          const entryType = row.getAttribute('data-files-entry')
          return {
            navigator,
            info,
            row,
            main,
            entry: {
              sessionId: info.sessionId,
              path,
              rawPath,
              isDirectory: entryType === 'directory',
              name: fileOpsBasename(path),
            },
          }
        }

        /** Every selectable row visible right now, in document (visual) order. */
        function fileOpsSelectionRows(navigator, info) {
          if (navigator === null) return []
          const resolved = info ?? fileOpsSelectionInfo(navigator)
          if (resolved === null) return []
          let rows
          try {
            rows = navigator.querySelectorAll('li[data-files-entry="file"], li[data-files-entry="directory"]')
          } catch (_error) {
            return []
          }
          const entries = []
          for (const row of Array.from(rows ?? [])) {
            if (fileOpsSelectionRowMain(row) === null) continue
            const rawPath = row.getAttribute('data-files-path') ?? ''
            if (rawPath === '') continue
            const path = fileOpsAbsolutePath(resolved.sessionId, rawPath)
            if (path === '') continue
            entries.push({
              sessionId: resolved.sessionId,
              path,
              rawPath,
              isDirectory: row.getAttribute('data-files-entry') === 'directory',
              name: fileOpsBasename(path),
            })
          }
          return entries
        }

        function fileOpsSelectionBlankTarget(navigator, node) {
          if (navigator === null || node === null || node === undefined) return false
          const body = navigator.querySelector('[data-files-body]')
          if (body === null || !body.contains(node)) return false
          if (fileOpsScopedSelector(node, 'li[data-files-entry]') !== null) return false
          return fileOpsScopedSelector(
            node,
            'button, a, input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="textbox"], [role="menuitem"]',
          ) === null
        }

        function fileOpsSelectionDetachObserver() {
          if (fileOpsSelectionObserver !== null) {
            try { fileOpsSelectionObserver.disconnect() } catch (_error) { /* already gone */ }
            fileOpsSelectionObserver = null
          }
        }

        function fileOpsSelectionAttachObserver(navigator) {
          fileOpsSelectionDetachObserver()
          if (navigator === null || typeof MutationObserver !== 'function') return
          try {
            const observer = new MutationObserver(() => {
              if (fileOpsSelection.navigator !== navigator) return
              if (navigator.isConnected === false) {
                fileOpsSelectionReset()
                return
              }
              fileOpsSelectionPruneDom()
            })
            observer.observe(navigator, {
              childList: true,
              subtree: true,
              attributes: true,
              attributeFilter: ['data-files-path', 'data-files-entry'],
            })
            fileOpsSelectionObserver = observer
          } catch (_error) { /* optional DOM observation */ }
        }

        function fileOpsSelectionRenderStyle() {
          if (typeof document === 'undefined' || document.head === null || document.head === undefined) return
          if (fileOpsSelectionStyleNode === null || fileOpsSelectionStyleNode.isConnected === false) {
            const style = document.createElement('style')
            style.setAttribute('data-files-workbench-selection', '')
            document.head.append(style)
            fileOpsSelectionStyleNode = style
          }
          const info = fileOpsSelectionInfo(fileOpsSelection.navigator)
          const rules = []
          if (info !== null) {
            const scope = '[data-files-navigator="' + fileOpsCssAttributeValue(info.navigatorId) + '"]'
            for (const entry of fileOpsSelection.entries) {
              const rawPath = typeof entry.rawPath === 'string' ? entry.rawPath : ''
              if (rawPath === '') continue
              const row = scope + ' li[data-files-path="' + fileOpsCssAttributeValue(rawPath) + '"]'
              rules.push(row + ' > div { position: relative; isolation: isolate; background: transparent; }')
              rules.push(row + ' > div::before { content: ""; position: absolute; inset-block: 1px; inset-inline: 0; z-index: -1; border-radius: inherit; pointer-events: none; background: var(--dsw-alias-interactive-bg-hover); }')
            }
            const clipboard = fileOpsClipboardFor(info.sessionId)
            if (clipboard !== null && clipboard.op === 'cut') {
              const cut = Array.isArray(clipboard.entries) ? clipboard.entries : [clipboard]
              const cutKeys = new Set(cut
                .map(entry => fileOpsPathKey(typeof entry.path === 'string' ? entry.path : '', fileOpsPlatform()))
                .filter(key => key !== ''))
              for (const visible of fileOpsSelectionRows(info.navigator, info)) {
                if (!cutKeys.has(fileOpsPathKey(visible.path, fileOpsPlatform()))) continue
                const row = scope + ' li[data-files-path="' + fileOpsCssAttributeValue(visible.rawPath) + '"]'
                rules.push(row + ' > div > button { opacity: 0.55; }')
              }
            }
          }
          fileOpsSelectionStyleNode.textContent = rules.join('\n')
        }

        function fileOpsSelectionRefreshStyle() {
          fileOpsSelectionRenderStyle()
        }

        function fileOpsSelectionCommit(info, entries, anchorPath) {
          const platform = fileOpsPlatform()
          const next = []
          const seen = new Set()
          for (const entry of Array.isArray(entries) ? entries : []) {
            const key = fileOpsSelectionKey(entry, platform)
            if (key === '' || seen.has(key)) continue
            seen.add(key)
            next.push(entry)
          }
          fileOpsSelection.entries = next
          fileOpsSelection.anchorPath = typeof anchorPath === 'string' && anchorPath !== '' ? anchorPath : null
          fileOpsSelection.context = null
          fileOpsSelectionRenderStyle()
        }

        /** Make one navigator active, resetting when the pane/session/root changes. */
        function fileOpsSelectionEnsure(navigator) {
          const info = fileOpsSelectionInfo(navigator)
          if (info === null) {
            fileOpsSelectionReset()
            return null
          }
          if (fileOpsSelection.navigator !== navigator
            || fileOpsSelection.navigatorId !== info.navigatorId
            || fileOpsSelection.root !== info.root
            || fileOpsSelection.sessionId !== info.sessionId) {
            fileOpsSelectionDetachObserver()
            fileOpsSelection.navigator = navigator
            fileOpsSelection.navigatorId = info.navigatorId
            fileOpsSelection.root = info.root
            fileOpsSelection.sessionId = info.sessionId
            fileOpsSelection.entries = []
            fileOpsSelection.anchorPath = null
            fileOpsSelection.context = null
            fileOpsSelectionSuppressedClick = null
            fileOpsSelectionAttachObserver(navigator)
            fileOpsSelectionRenderStyle()
          }
          return info
        }

        function fileOpsSelectionSelectSingle(navigator, node) {
          const info = fileOpsSelectionEnsure(navigator)
          const target = fileOpsSelectionRowTarget(navigator, node)
          if (info === null || target === null) return null
          fileOpsSelectionCommit(info, [target.entry], target.entry.path)
          return target.entry
        }

        function fileOpsSelectionToggleEntry(navigator, node) {
          const info = fileOpsSelectionEnsure(navigator)
          const target = fileOpsSelectionRowTarget(navigator, node)
          if (info === null || target === null) return []
          const next = fileOpsSelectionToggle(fileOpsSelection.entries, target.entry, fileOpsPlatform())
          fileOpsSelectionCommit(info, next, target.entry.path)
          return next
        }

        function fileOpsSelectionExtendTo(navigator, node) {
          const info = fileOpsSelectionEnsure(navigator)
          const target = fileOpsSelectionRowTarget(navigator, node)
          if (info === null || target === null) return []
          const rows = fileOpsSelectionRows(navigator, info)
          const range = fileOpsSelectionRange(rows, fileOpsSelection.anchorPath, target.entry.path, fileOpsPlatform())
          const next = range.length > 0 ? range : [target.entry]
          const keepAnchor = fileOpsSelectionHas(range, { path: fileOpsSelection.anchorPath }, fileOpsPlatform())
            ? fileOpsSelection.anchorPath
            : target.entry.path
          fileOpsSelectionCommit(info, next, keepAnchor)
          return next
        }

        /** Select every selectable row visible in the active tree. */
        function fileOpsSelectionSelectAll(navigator) {
          const info = fileOpsSelectionEnsure(navigator)
          if (info === null) return []
          const rows = fileOpsSelectionRows(navigator, info)
          fileOpsSelectionCommit(info, rows, rows[0]?.path ?? null)
          return rows
        }

        function fileOpsSelectionClear(navigator) {
          if (navigator !== undefined && navigator !== null && fileOpsSelection.navigator !== navigator) return
          fileOpsSelection.entries = []
          fileOpsSelection.anchorPath = null
          fileOpsSelection.context = null
          fileOpsSelectionSuppressedClick = null
          fileOpsSelectionRenderStyle()
        }

        function fileOpsSelectionReset() {
          fileOpsSelectionDetachObserver()
          fileOpsSelection = {
            navigator: null,
            navigatorId: '',
            root: '',
            sessionId: '',
            entries: [],
            anchorPath: null,
            context: null,
          }
          fileOpsSelectionSuppressedClick = null
          if (fileOpsSelectionStyleNode !== null) fileOpsSelectionStyleNode.textContent = ''
        }

        function fileOpsSelectionTeardown() {
          fileOpsSelectionReset()
          if (fileOpsSelectionStyleNode !== null) {
            try { fileOpsSelectionStyleNode.remove() } catch (_error) { /* detached */ }
            fileOpsSelectionStyleNode = null
          }
        }

        /** Drop selections whose rows disappeared after collapse, search or a transfer. */
        function fileOpsSelectionPruneDom() {
          const info = fileOpsSelectionInfo(fileOpsSelection.navigator)
          if (info === null) {
            fileOpsSelectionReset()
            return
          }
          const visible = fileOpsSelectionRows(fileOpsSelection.navigator, info)
          const kept = fileOpsSelectionPrune(fileOpsSelection.entries, visible, fileOpsPlatform())
          if (kept.length === fileOpsSelection.entries.length) return
          fileOpsSelection.entries = kept
          if (!fileOpsSelectionHas(kept, { path: fileOpsSelection.anchorPath }, fileOpsPlatform())) {
            fileOpsSelection.anchorPath = kept[0]?.path ?? null
          }
          fileOpsSelection.context = null
          fileOpsSelectionRenderStyle()
        }

        /** Deterministic, duplicate-free selection entries for clipboard or delete. */
        function fileOpsSelectionActionEntries(entries, sessionId) {
          const normalized = fileOpsSelectionNormalize(entries, {
            platform: fileOpsPlatform(),
            root: fileOpsSessionCwd(sessionId),
          })
          if (normalized.length > FILE_OPS_MAX_BATCH_ITEMS) {
            fileOpsNotify(fileOpsText('tooManySelected', { count: FILE_OPS_MAX_BATCH_ITEMS }), false)
            return null
          }
          return normalized
        }

        /** Use the whole active selection when the gesture targets one of its rows. */
        function fileOpsSelectionEntriesForClipboard(target) {
          if (fileOpsSelection.navigator === target.navigator
            && fileOpsSelection.sessionId === target.sessionId
            && fileOpsSelection.entries.length > 0
            && fileOpsSelectionHas(fileOpsSelection.entries, target, fileOpsPlatform())) {
            return fileOpsSelection.entries.slice()
          }
          return [{
            sessionId: target.sessionId,
            path: target.path,
            isDirectory: target.isDirectory === true,
            name: target.name ?? fileOpsBasename(target.path),
          }]
        }

        /** Selected entries captured by a workspace-tree right-click, never another menu's. */
        function fileOpsContextBatchEntries(value) {
          const context = fileOpsSelection.context
          if (context === null || value === null || value === undefined
            || typeof context.sessionId !== 'string' || context.sessionId !== value.sessionId
            || Array.isArray(context.entries) !== true) return []
          const target = fileOpsAbsolutePath(value.sessionId, value.path)
          if (target === '' || !context.entries.some(entry => fileOpsSamePath(entry.path, target))) return []
          return context.entries
        }

        function fileOpsContextClear() {
          fileOpsSelection.context = null
        }

        function fileOpsSelectionContextSet(navigator, node) {
          const info = fileOpsSelectionEnsure(navigator)
          const target = fileOpsSelectionRowTarget(navigator, node)
          if (info === null || target === null) return
          if (!fileOpsSelectionHas(fileOpsSelection.entries, target.entry, fileOpsPlatform())) {
            fileOpsSelectionCommit(info, [target.entry], target.entry.path)
          } else if (fileOpsSelection.anchorPath === null) {
            fileOpsSelection.anchorPath = target.entry.path
          }
          fileOpsSelection.context = {
            sessionId: info.sessionId,
            navigatorId: info.navigatorId,
            entries: fileOpsSelection.entries.map(entry => ({ ...entry })),
          }
        }

        function fileOpsSelectionPointerDown(event) {
          if (event.defaultPrevented === true || (event.button ?? 0) !== 0) return
          fileOpsContextClear()
          const platform = fileOpsPlatform()
          const macCtrlClick = platform === 'darwin' && event.ctrlKey === true && event.metaKey !== true
          if (macCtrlClick) return
          fileOpsSelectionSuppressedClick = null
          const navigator = fileOpsScopedSelector(event.target, '[data-files-navigator]')
          if (navigator === null) return
          const target = fileOpsSelectionRowTarget(navigator, event.target)
          if (target === null) {
            if (fileOpsSelectionBlankTarget(navigator, event.target)) fileOpsSelectionClear(navigator)
            return
          }
          if (event.shiftKey === true) {
            fileOpsSelectionExtendTo(navigator, event.target)
            fileOpsSelectionSuppressedClick = { navigator, row: target.row, at: Date.now() }
            return
          }
          if (event.metaKey === true || event.ctrlKey === true) {
            fileOpsSelectionToggleEntry(navigator, event.target)
            fileOpsSelectionSuppressedClick = { navigator, row: target.row, at: Date.now() }
            return
          }
          /* Keep the host's single-click open/toggle behavior: only mark the
           * row as the one selected item before its click handler runs. */
          fileOpsSelectionSelectSingle(navigator, event.target)
        }

        function fileOpsSelectionClickCapture(event) {
          if (event.defaultPrevented === true) return
          const platform = fileOpsPlatform()
          if (platform === 'darwin' && event.ctrlKey === true && event.metaKey !== true) return
          const navigator = fileOpsScopedSelector(event.target, '[data-files-navigator]')
          if (navigator === null) return
          const target = fileOpsSelectionRowTarget(navigator, event.target)
          if (target === null) return
          const suppressed = fileOpsSelectionSuppressedClick
          fileOpsSelectionSuppressedClick = null
          if (suppressed !== null && suppressed.navigator === navigator && suppressed.row === target.row
            && Date.now() - suppressed.at < 1500) {
            event.preventDefault()
            event.stopImmediatePropagation()
            return
          }
          const info = fileOpsSelectionEnsure(navigator)
          if (info === null) return
          if (event.shiftKey === true) {
            fileOpsSelectionExtendTo(navigator, event.target)
            event.preventDefault()
            event.stopImmediatePropagation()
            return
          }
          if (event.metaKey === true || event.ctrlKey === true) {
            fileOpsSelectionToggleEntry(navigator, event.target)
            event.preventDefault()
            event.stopImmediatePropagation()
            return
          }
          fileOpsSelectionSelectSingle(navigator, event.target)
        }

        function fileOpsSelectionContextMenuCapture(event) {
          if (event.defaultPrevented === true) return
          const navigator = fileOpsScopedSelector(event.target, '[data-files-navigator]')
          if (navigator === null) {
            fileOpsContextClear()
            return
          }
          if (fileOpsSelectionRowTarget(navigator, event.target) !== null) {
            fileOpsSelectionContextSet(navigator, event.target)
            return
          }
          if (fileOpsSelectionBlankTarget(navigator, event.target)) fileOpsSelectionClear(navigator)
          fileOpsContextClear()
        }

        function fileOpsSelectionKeyDownCapture(event) {
          if (event.key !== 'Escape' || event.defaultPrevented === true || event.isComposing === true) return
          if (fileOpsSelection.entries.length === 0) return
          if (fileOpsEditableNode(event.target) || fileOpsEditableNode(document.activeElement)) return
          const dialog = getSnapshot().fileOps
          if (dialog !== null && dialog !== undefined) return
          try {
            const activeMenu = ctx.contextMenus?.active?.getSnapshot?.()
            if (activeMenu !== null && activeMenu !== undefined) return
          } catch (_error) { /* optional diagnostic surface */ }
          const navigator = fileOpsScopedSelector(event.target, '[data-files-navigator]')
          if (navigator === null || navigator !== fileOpsSelection.navigator) return
          fileOpsSelectionClear(navigator)
          event.preventDefault()
          event.stopImmediatePropagation()
        }
