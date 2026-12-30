        /* ---------------------------------------- file ops tree events */

        /* DOC-26: the host only performs native context-menu and drop handling
         * on real rows/path labels. These listeners give the otherwise inert
         * empty/background tree surface the shared directory menu, file-tree
         * clipboard shortcuts and the Desktop file-drop target. No host node is
         * modified; the drag guide is one own, pointer-events-none overlay. */
        let fileOpsDropGuide = null
        let fileOpsDropGuideNode = null
        let fileOpsMaskStyle = null
        let fileOpsLastTreeTarget = null

        function fileOpsHostPathBridge() {
          try {
            const bridge = globalThis.__DSH_HOST_PATHS__
            return bridge !== null && typeof bridge === 'object' && typeof bridge.pathFor === 'function'
              ? bridge
              : undefined
          } catch (_error) {
            return undefined
          }
        }

        function fileOpsEditableNode(node) {
          const element = node !== null && node !== undefined && node.nodeType === 1 ? node : node?.parentElement
          return element !== null && element !== undefined && typeof element.closest === 'function'
            && element.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]') !== null
        }

        function fileOpsScopedSelector(node, selector) {
          return node !== null && node !== undefined && typeof node.closest === 'function' ? node.closest(selector) : null
        }

        /** The Session owning one navigator root: mounted first, then cwd match. */
        function fileOpsTreeSessionForRoot(root) {
          if (typeof root !== 'string' || root === '') return undefined
          try {
            const byId = ctx.sessions.list.getSnapshot().byId
            let mounted
            try { mounted = ctx.sidebarRight?.mounted?.getSnapshot?.() } catch (_error) { mounted = undefined }
            if (typeof mounted === 'string' && byId[mounted] !== undefined
              && fileOpsSamePath(byId[mounted].cwd, root)) return mounted
            for (const id of Object.keys(byId)) {
              if (byId[id] !== null && byId[id] !== undefined && fileOpsSamePath(byId[id].cwd, root)) return id
            }
          } catch (_error) { /* unavailable session service: leave the menu native */ }
          return undefined
        }

        /** One tree row or the navigator root as a clipboard/menu target. */
        function fileOpsTargetForNode(navigator, node) {
          const root = navigator.getAttribute('data-files-root') ?? ''
          if (root === '') return null
          const sessionId = fileOpsTreeSessionForRoot(root)
          if (sessionId === undefined) return null
          const row = fileOpsScopedSelector(node, 'li[data-files-entry]')
          if (row !== null && navigator.contains(row)) {
            const rawPath = row.getAttribute('data-files-path') ?? ''
            if (rawPath === '') return null
            const path = fileOpsAbsolutePath(sessionId, rawPath)
            return {
              navigator, sessionId, root, path,
              isDirectory: row.getAttribute('data-files-entry') === 'directory',
              isRoot: fileOpsIsWorkspaceRoot(sessionId, path),
              name: fileOpsBasename(path),
            }
          }
          const body = navigator.querySelector('[data-files-body]')
          if (body === null || node === null || node === undefined || typeof navigator.contains !== 'function'
            || !body.contains(node)) return null
          return {
            navigator, sessionId, root,
            path: fileOpsAbsolutePath(sessionId, root),
            isDirectory: true,
            isRoot: true,
            name: fileOpsBasename(root),
          }
        }

        /** Right-click on blank/empty-note tree surface: open the host's shared directory menu. */
        function fileOpsBlankContextMenu(event) {
          if (event.defaultPrevented) return
          const node = event.target
          const navigator = fileOpsScopedSelector(node, '[data-files-navigator]')
          if (navigator === null) return
          if (fileOpsScopedSelector(node, 'li[data-files-entry]') !== null) return
          const body = fileOpsScopedSelector(node, '[data-files-body]')
          if (body === null || !navigator.contains(body)) return
          if (fileOpsScopedSelector(node, 'button, a, input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="textbox"], [role="menuitem"]') !== null) return
          const target = fileOpsTargetForNode(navigator, node)
          if (target === null || target.isDirectory !== true) return
          if (typeof ctx.contextMenus?.open !== 'function') return
          event.preventDefault()
          try {
            ctx.contextMenus.open(
              { kind: 'directory', value: { sessionId: target.sessionId, path: target.root } },
              { x: event.clientX, y: event.clientY },
            )
          } catch (_error) { /* the native menu remains a safe fallback */ }
        }

        function fileOpsTransferHasFiles(transfer) {
          if (transfer === null || transfer === undefined || transfer.types === null || transfer.types === undefined) return false
          for (let index = 0; index < transfer.types.length; index += 1) {
            if (transfer.types[index] === 'Files') return true
          }
          return false
        }

        /** Files in a drop, matching DSH's own file-intake traversal for directories. */
        function fileOpsFilesFromTransfer(transfer) {
          const files = []
          if (transfer !== null && transfer !== undefined && transfer.items !== null && transfer.items !== undefined) {
            for (const item of Array.from(transfer.items)) {
              if (item.kind !== 'file' || typeof item.getAsFile !== 'function') continue
              const file = item.getAsFile()
              if (file !== null && file !== undefined) files.push(file)
            }
          }
          if (files.length === 0 && transfer !== null && transfer !== undefined && transfer.files !== null && transfer.files !== undefined) {
            files.push(...Array.from(transfer.files))
          }
          return files
        }

        /**
         * The right sidebar that contains a file tree is the pinned file +
         * preview region. While a recent DSH host, that panel is a sibling of
         * the conversation's drop mask; file drags belong to the tree, not to
         * the chat composer.
         */
        function fileOpsProtectedDropRegion(node) {
          const navigator = fileOpsScopedSelector(node, '[data-files-navigator]')
          if (navigator !== null) return fileOpsScopedSelector(navigator, '[data-sidebar-right-panel]') ?? navigator
          const panel = fileOpsScopedSelector(node, '[data-sidebar-right-panel]')
          if (panel === null) return null
          if (typeof panel.querySelector === 'function' && panel.querySelector('[data-files-navigator]') === null) return null
          return panel
        }

        /**
         * The host attachment view renders its drag invitation in a body
         * portal at z-index 1000. Keep a pinned tree+preview sidebar above that
         * invitation while a file drag is active so its file and preview stay
         * readable. The invitation is flex-centered in the full viewport; move
         * only its own content into the remaining chat area so its illustration
         * and localized title do not disappear behind the raised sidebar. The
         * temporary style is own DOM and is removed when the drag ends.
         */
        function fileOpsEnsurePinnedAboveMaskStyle() {
          if (typeof document === 'undefined' || document.head === null || document.head === undefined) return
          let dropMaskShift = 0
          let dropMaskMaxWidth = 0
          try {
            if (typeof document.querySelectorAll === 'function' && typeof window !== 'undefined'
              && Number.isFinite(window.innerWidth)) {
              for (const panel of Array.from(document.querySelectorAll('[data-sidebar-right-panel]'))) {
                if (typeof panel.querySelector !== 'function'
                  || panel.querySelector('[data-files-navigator]') === null
                  || panel.querySelector('[data-files-workbench-pinned]') === null) continue
                const rect = panel.getBoundingClientRect()
                if (rect.left <= 0 || rect.left >= window.innerWidth) continue
                dropMaskShift = rect.left / 2 - window.innerWidth / 2
                dropMaskMaxWidth = Math.max(160, Math.round(rect.left - 32))
                break
              }
            }
          } catch (_error) { /* no measurable pinned panel: leave the host invitation centered */ }
          const rules = [
            '[data-sidebar-right-panel]:has([data-files-navigator]):has([data-files-workbench-pinned]) { z-index: 1001 !important; }',
          ]
          if (Math.abs(dropMaskShift) >= 0.5) {
            rules.push(
              'div[role="status"]:has(> div > div > svg) > div:first-child {'
              + ' transform: translateX(' + dropMaskShift.toFixed(1) + 'px) !important;'
              + ' max-width: ' + dropMaskMaxWidth + 'px; }',
            )
          }
          if (fileOpsMaskStyle !== null) {
            fileOpsMaskStyle.textContent = rules.join('\n')
            return
          }
          const style = document.createElement('style')
          style.setAttribute('data-files-workbench-drop-exclusion', '')
          style.textContent = rules.join('\n')
          document.head.append(style)
          fileOpsMaskStyle = style
        }

        function fileOpsRemovePinnedAboveMaskStyle() {
          if (fileOpsMaskStyle === null) return
          try { fileOpsMaskStyle.remove() } catch (_error) { /* detached */ }
          fileOpsMaskStyle = null
        }

        function fileOpsFinishDragSession() {
          fileOpsRemoveDropGuide()
          fileOpsRemovePinnedAboveMaskStyle()
        }

        /** The directory target under one drag event, or null outside a tree body. */
        function fileOpsDropTarget(event) {
          const node = event.target
          const navigator = fileOpsScopedSelector(node, '[data-files-navigator]')
          if (navigator === null) return null
          const body = fileOpsScopedSelector(node, '[data-files-body]')
          if (body === null || !navigator.contains(body)) return null
          const root = navigator.getAttribute('data-files-root') ?? ''
          if (root === '') return null
          const sessionId = fileOpsTreeSessionForRoot(root)
          if (sessionId === undefined) return { valid: false, rect: body.getBoundingClientRect() }
          const row = fileOpsScopedSelector(node, 'li[data-files-entry]')
          if (row !== null && navigator.contains(row)) {
            const rect = row.getBoundingClientRect()
            const main = row.querySelector(':scope > div > button')
            const entryType = row.getAttribute('data-files-entry')
            if (entryType !== 'directory' && entryType !== 'file') return { valid: false, rect }
            /* Directory rows keep their explicit target; a file row now falls
             * back to the file's containing directory. This makes the whole
             * directory list a drop surface even when no blank area remains. */
            if (entryType === 'directory' && (main === null || !main.contains(node))) return { valid: false, rect }
            const rawPath = row.getAttribute('data-files-path') ?? ''
            if (rawPath === '') return { valid: false, rect }
            const filePath = fileOpsAbsolutePath(sessionId, rawPath)
            const path = entryType === 'directory' ? filePath : fileOpsDirname(filePath)
            if (path === '') return { valid: false, rect }
            return {
              valid: true, sessionId, path, root, rect,
              name: fileOpsBasename(path), node: row,
            }
          }
          const path = fileOpsAbsolutePath(sessionId, root)
          return { valid: true, sessionId, path, root, rect: body.getBoundingClientRect(), name: fileOpsBasename(path), node: body }
        }

        function fileOpsRemoveDropGuide() {
          if (fileOpsDropGuide !== null) {
            try { fileOpsDropGuide.remove() } catch (_error) { /* detached */ }
            fileOpsDropGuide = null
          }
          fileOpsDropGuideNode = null
        }

        /** One own overlay (not inserted into the host tree) shows the drop target. */
        function fileOpsShowDropGuide(text, rect, valid) {
          if (typeof document === 'undefined' || document.body === null) return
          if (fileOpsDropGuide === null || fileOpsDropGuide.isConnected !== true) {
            const guide = document.createElement('div')
            guide.setAttribute('data-files-workbench-drop-guide', '')
            guide.setAttribute('aria-hidden', 'true')
            guide.style.position = 'fixed'
            guide.style.zIndex = '2147483000'
            guide.style.boxSizing = 'border-box'
            guide.style.pointerEvents = 'none'
            guide.style.border = '2px solid var(--dsw-alias-state-business-primary, #4d6bfe)'
            guide.style.borderRadius = '7px'
            guide.style.padding = '4px'
            guide.style.overflow = 'hidden'
            const label = document.createElement('div')
            label.setAttribute('data-files-workbench-drop-guide-label', '')
            label.style.display = 'inline-block'
            label.style.maxWidth = '100%'
            label.style.boxSizing = 'border-box'
            label.style.padding = '2px 6px'
            label.style.borderRadius = '4px'
            label.style.overflow = 'hidden'
            label.style.textOverflow = 'ellipsis'
            label.style.whiteSpace = 'nowrap'
            label.style.font = '12px/18px var(--dsw-alias-font-sans, system-ui, sans-serif)'
            label.style.boxShadow = '0 1px 4px rgba(0, 0, 0, 0.12)'
            guide.append(label)
            document.body.append(guide)
            fileOpsDropGuide = guide
          }
          const left = Math.max(0, Math.round(rect.left))
          const top = Math.max(0, Math.round(rect.top))
          const width = Math.max(1, Math.round(rect.width))
          const height = Math.max(1, Math.round(rect.height))
          fileOpsDropGuide.style.left = left + 'px'
          fileOpsDropGuide.style.top = top + 'px'
          fileOpsDropGuide.style.width = width + 'px'
          fileOpsDropGuide.style.height = height + 'px'
          fileOpsDropGuide.style.borderColor = valid
            ? 'var(--dsw-alias-state-business-primary, #4d6bfe)'
            : 'var(--dsw-alias-state-error-primary, #b42318)'
          fileOpsDropGuide.style.background = valid
            ? 'var(--dsw-alias-interactive-bg-hover, rgba(77, 107, 254, 0.08))'
            : 'transparent'
          const label = fileOpsDropGuide.firstElementChild
          if (label !== null) {
            label.textContent = text
            label.style.background = 'var(--dsw-alias-bg-layer-1, var(--dsw-specific-menu, #ffffff))'
            label.style.color = valid
              ? 'var(--dsw-alias-label-primary, inherit)'
              : 'var(--dsw-alias-state-error-label, var(--dsw-alias-state-error-primary, #b42318))'
          }
        }

        /** Capture-phase handler for a file drag over the document. */
        function fileOpsHandleDocumentFileDrag(event) {
          if (!fileOpsTransferHasFiles(event.dataTransfer)) return
          fileOpsEnsurePinnedAboveMaskStyle()
          const previewTarget = fileOpsPreviewDropTargetFromNode(event.target)
          if (previewTarget !== null) {
            event.preventDefault()
            event.stopImmediatePropagation()
            fileOpsPreviewDropGuide(event, previewTarget)
            return
          }
          if (fileOpsProtectedDropRegion(event.target) === null) return
          event.preventDefault()
          event.stopImmediatePropagation()
          const target = fileOpsDropTarget(event)
          if (target === null) {
            fileOpsRemoveDropGuide()
            try { event.dataTransfer.dropEffect = 'none' } catch (_error) { /* read-only */ }
            return
          }
          fileOpsDropGuideNode = target.node
          if (target.valid !== true) {
            try { event.dataTransfer.dropEffect = 'none' } catch (_error) { /* read-only */ }
            fileOpsShowDropGuide(fileOpsText('dropOnlyFolder'), target.rect, false)
            return
          }
          if (fileOpsHostPathBridge() === undefined) {
            try { event.dataTransfer.dropEffect = 'none' } catch (_error) { /* read-only */ }
            fileOpsShowDropGuide(fileOpsText('dropDesktopOnly'), target.rect, false)
            return
          }
          try { event.dataTransfer.dropEffect = 'copy' } catch (_error) { /* read-only */ }
          fileOpsShowDropGuide(fileOpsText('dropToFolder', { name: target.name }), target.rect, true)
        }

        function fileOpsHandleTreeDrop(event) {
          if (!fileOpsTransferHasFiles(event.dataTransfer)) return
          const target = fileOpsDropTarget(event)
          if (target === null) return
          event.preventDefault()
          fileOpsRemoveDropGuide()
          if (target.valid !== true) {
            fileOpsNotify(fileOpsText('dropOnlyFolder'), false)
            return
          }
          if (fileOpsTransferBusy) {
            fileOpsNotify(fileOpsText('transferBusy'), false)
            return
          }
          const bridge = fileOpsHostPathBridge()
          if (bridge === undefined) {
            fileOpsNotify(fileOpsText('dropDesktopOnly'), false)
            return
          }
          const paths = []
          const seen = new Set()
          for (const file of fileOpsFilesFromTransfer(event.dataTransfer)) {
            let path
            try { path = bridge.pathFor(file) } catch (_error) { path = '' }
            if (typeof path !== 'string' || path === '' || seen.has(path)) continue
            seen.add(path)
            paths.push(path)
          }
          if (paths.length === 0) {
            fileOpsNotify(fileOpsText('dropPathUnavailable'), false)
            return
          }
          void fileOpsImportInto(target.sessionId, target.path, paths)
        }

        /** Capture-phase drop: a drop on the protected sidebar never reaches the chat composer. */
        function fileOpsHandleDocumentFileDrop(event) {
          if (!fileOpsTransferHasFiles(event.dataTransfer)) return
          const previewTarget = fileOpsPreviewDropTargetFromNode(event.target)
          if (previewTarget !== null) {
            event.preventDefault()
            event.stopImmediatePropagation()
            fileOpsHandlePreviewDrop(event, previewTarget)
            fileOpsFinishDragSession()
            return
          }
          const region = fileOpsProtectedDropRegion(event.target)
          if (region !== null) {
            event.preventDefault()
            event.stopImmediatePropagation()
            if (fileOpsDropTarget(event) === null) fileOpsNotify(fileOpsText('dropOnlyFolder'), false)
            else fileOpsHandleTreeDrop(event)
          }
          fileOpsFinishDragSession()
        }

        function fileOpsDragLeftViewport(event) {
          const width = typeof window !== 'undefined' && Number.isFinite(window.innerWidth) ? window.innerWidth : 0
          const height = typeof window !== 'undefined' && Number.isFinite(window.innerHeight) ? window.innerHeight : 0
          if (width <= 0 || height <= 0) return false
          return event.clientX <= 0 || event.clientY <= 0 || event.clientX >= width || event.clientY >= height
        }

        /** Capture-phase leave: keep host enter/leave accounting away from the protected sidebar. */
        function fileOpsHandleDocumentFileDragLeave(event) {
          if (!fileOpsTransferHasFiles(event.dataTransfer)) return
          const previewTarget = fileOpsPreviewDropTargetFromNode(event.target)
          if (previewTarget !== null) {
            event.preventDefault()
            event.stopImmediatePropagation()
            const related = event.relatedTarget
            if (!(fileOpsDropGuideNode !== null && related !== null && related !== undefined
              && fileOpsDropGuideNode.contains(related))) {
              fileOpsRemoveDropGuide()
            }
            if ((related === null || related === undefined) && fileOpsDragLeftViewport(event)) fileOpsFinishDragSession()
            return
          }
          const region = fileOpsProtectedDropRegion(event.target)
          const related = event.relatedTarget
          const leftViewport = fileOpsDragLeftViewport(event)
          if (region !== null) {
            event.stopImmediatePropagation()
            if (!(fileOpsDropGuideNode !== null && related !== null && related !== undefined
              && fileOpsDropGuideNode.contains(related))) {
              fileOpsRemoveDropGuide()
            }
            if ((related === null || related === undefined) && leftViewport) fileOpsFinishDragSession()
            return
          }
          if (leftViewport) fileOpsFinishDragSession()
        }

        function fileOpsTreeKeyboardTarget() {
          const active = document.activeElement
          const activeNavigator = fileOpsScopedSelector(active, '[data-files-navigator]')
          if (fileOpsLastTreeTarget !== null && fileOpsLastTreeTarget.navigator.isConnected
            && (activeNavigator === fileOpsLastTreeTarget.navigator
              || (activeNavigator === null && (active === document.body || active === null)))) {
            return fileOpsLastTreeTarget
          }
          if (activeNavigator === null) return null
          return fileOpsTargetForNode(activeNavigator, active)
        }

        /** Cmd/Ctrl+C/X/V only while the file tree owns focus. */
        function fileOpsTreeKeyDown(event) {
          if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey || event.shiftKey) return
          if (!(event.metaKey || event.ctrlKey)) return
          const key = event.key.toLowerCase()
          if (key !== 'c' && key !== 'x' && key !== 'v' && key !== 'a') return
          if (fileOpsEditableNode(event.target) || fileOpsEditableNode(document.activeElement)) return
          const dialog = getSnapshot().fileOps
          if (dialog !== null && dialog !== undefined) return
          try {
            const activeMenu = ctx.contextMenus.active?.getSnapshot?.()
            if (activeMenu !== null && activeMenu !== undefined) return
          } catch (_error) { /* optional diagnostic surface */ }
          const target = fileOpsTreeKeyboardTarget()
          if (target === null) return
          if (key === 'v') {
            event.preventDefault()
            const directory = target.isDirectory === true ? target.path : fileOpsDirname(target.path)
            void fileOpsPasteInto(target.sessionId, directory)
            return
          }
          if (key === 'a') {
            event.preventDefault()
            const selected = fileOpsSelectionSelectAll(target.navigator)
            if (selected.length > 0) {
              fileOpsNotify(fileOpsText('selectedCount', { count: selected.length }), true)
            }
            return
          }
          event.preventDefault()
          const selected = fileOpsSelectionEntriesForClipboard(target)
          if (selected.length > 1) {
            const normalized = fileOpsSelectionActionEntries(selected, target.sessionId)
            if (normalized !== null && normalized.length > 0) {
              fileOpsClipboardSetMany(key === 'x' ? 'cut' : 'copy', target.sessionId, normalized)
            }
            return
          }
          fileOpsClipboardSet(key === 'x' ? 'cut' : 'copy', {
            sessionId: target.sessionId, path: target.path, isDirectory: target.isDirectory === true,
          })
        }

        /**
         * Install the blank-surface menu, drag/drop, clipboard-shortcut and
         * session-invalidation listeners. Called only while the fileManagement
         * switch is on; the disposer removes every listener and the guide.
         */
        function installFileOpsTreeEvents() {
          if (typeof document === 'undefined') return () => {}
          const disposers = []
          const listen = (target, type, handler, capture) => {
            target.addEventListener(type, handler, capture === true)
            disposers.push(() => target.removeEventListener(type, handler, capture === true))
          }
          const onPointerDown = event => {
            fileOpsSelectionPointerDown(event)
            const navigator = fileOpsScopedSelector(event.target, '[data-files-navigator]')
            if (navigator === null) {
              fileOpsLastTreeTarget = null
              return
            }
            fileOpsLastTreeTarget = fileOpsTargetForNode(navigator, event.target)
          }
          const onFocusIn = event => {
            if (fileOpsEditableNode(event.target)) return
            const navigator = fileOpsScopedSelector(event.target, '[data-files-navigator]')
            if (navigator === null) return
            fileOpsLastTreeTarget = fileOpsTargetForNode(navigator, event.target)
          }
          const onDrop = event => fileOpsHandleDocumentFileDrop(event)
          const onDragEnd = () => fileOpsFinishDragSession()
          listen(document, 'pointerdown', onPointerDown, true)
          listen(document, 'focusin', onFocusIn, true)
          listen(document, 'click', fileOpsSelectionClickCapture, true)
          listen(document, 'contextmenu', fileOpsBlankContextMenu)
          listen(document, 'contextmenu', fileOpsSelectionContextMenuCapture, true)
          listen(document, 'keydown', fileOpsTreeKeyDown)
          listen(document, 'keydown', fileOpsSelectionKeyDownCapture, true)
          listen(document, 'dragenter', fileOpsHandleDocumentFileDrag, true)
          listen(document, 'dragover', fileOpsHandleDocumentFileDrag, true)
          listen(document, 'dragleave', fileOpsHandleDocumentFileDragLeave, true)
          listen(document, 'drop', onDrop, true)
          listen(document, 'dragend', onDragEnd)
          listen(window, 'blur', onDragEnd)
          let mounted
          try { mounted = ctx.sidebarRight?.mounted?.getSnapshot?.() } catch (_error) { mounted = undefined }
          let offMounted
          try {
            if (typeof ctx.sidebarRight?.mounted?.subscribe === 'function') {
              offMounted = ctx.sidebarRight.mounted.subscribe(() => {
                let next
                try { next = ctx.sidebarRight.mounted.getSnapshot() } catch (_error) { next = undefined }
                if (next === mounted) return
                mounted = next
                fileOpsClipboardClear()
                fileOpsLastTreeTarget = null
                fileOpsSelectionReset()
                fileOpsFinishDragSession()
              })
            }
          } catch (_error) { offMounted = undefined }
          if (typeof offMounted === 'function') disposers.push(offMounted)
          fileOpsClipboardClear()
          fileOpsLastTreeTarget = null
          fileOpsSelectionReset()
          fileOpsFinishDragSession()
          return () => {
            for (const dispose of disposers.splice(0).reverse()) {
              try { dispose() } catch (_error) { /* already disposed */ }
            }
            fileOpsFinishDragSession()
            fileOpsClipboardClear()
            fileOpsLastTreeTarget = null
            fileOpsSelectionTeardown()
          }
        }
