        /* ---------------------------------------------- editable path bar UI */

        /* A single click on the editable document's header path opens our own
         * small address-bar-style input. We do not change the host PathLabel:
         * the overlay is appended to body, submits on Enter and restores the
         * previous editing focus after Esc. Double-click still reaches the
         * existing path-copy handler because first-click opening is delayed. */

        const PATH_EDIT_OPEN_DELAY_MS = 260
        let pathEditOverlay = null
        let pathEditOpenTimer = 0

        /** The editable document path label under an event target, if any. */
        function pathEditTargetOf(node) {
          if (!(node instanceof Element)) return null
          const label = node.closest('[data-textpreview-path]')
          if (label === null) return null
          const frame = label.closest('[data-textpreview-state]')
          if (frame === null) return null
          const root = frame.querySelector('[data-files-workbench-doc-edit]')
          if (root === null) return null
          const sessionId = root.getAttribute('data-files-workbench-edit-session') ?? ''
          const path = label.getAttribute('title') || root.getAttribute('data-files-workbench-edit-path') || ''
          if (sessionId === '' || path === '') return null
          return { label, frame, root, sessionId, path }
        }

        /** The Session cwd for a path editor, or undefined when unavailable. */
        function pathEditCwdOf(sessionId) {
          try {
            const row = ctx.sessions.list.getSnapshot().byId[sessionId]
            const cwd = row === undefined || row === null ? undefined : row.cwd
            return typeof cwd === 'string' && cwd !== '' ? cwd : undefined
          } catch (_error) {
            return undefined
          }
        }

        function pathEditErrorText() {
          return docEditText('pathEditInvalid')
        }

        function pathEditCloseOverlay(restoreFocus) {
          const active = pathEditOverlay
          if (active === null) return
          pathEditOverlay = null
          try { active.host.remove() } catch (_error) { /* already detached */ }
          if (restoreFocus === true) {
            const previous = active.previousFocus
            if (previous instanceof HTMLElement && previous.isConnected && typeof previous.focus === 'function') {
              try { previous.focus() } catch (_error) { /* focus is optional */ }
            }
          }
        }

        function pathEditSetError(active, text) {
          if (active === null) return
          active.error.textContent = text
          active.error.style.display = text === '' ? 'none' : 'block'
        }

        /** Whether the current edit has unsaved work; the existing guard owns the toast. */
        function pathEditIsGuarded(sessionId, currentPath) {
          const key = pathEditPathKey(currentPath)
          for (const session of docEditSessions.values()) {
            if (session.sessionId !== sessionId) continue
            if (pathEditPathKey(session.path) !== key) continue
            if (docEditIsGuarded(session.getSnapshot()) !== true) continue
            if (docEditBlockTab(session.sessionId, session.tabId, 'blockedClose') === true) return true
          }
          return false
        }

        /** Open a file target through the same pane/mode path as a tree click. */
        function pathEditOpenFile(sessionId, resolvedPath) {
          const address = fileAddressOf(sessionId, '', resolvedPath.replace(/\\/g, '/'))
          try {
            if (typeof openInPreviewPane === 'function' && openInPreviewPane(sessionKey(sessionId), address) === true) return true
          } catch (_error) { /* host fallback below */ }
          try {
            ctx.sidebarRight.openResource(address, {})
            return true
          } catch (_error) {
            return false
          }
        }

        /** Reveal a directory in the file tree and expand it when it has a toggle. */
        async function pathEditLocateDirectory(target) {
          try {
            if (typeof locateFileInTree !== 'function') return false
            if (await locateFileInTree(target) !== true) return false
            let row = null
            for (const item of document.querySelectorAll('[data-files-page] li[data-files-path]')) {
              if (pathEditPathKey(item.getAttribute('data-files-path') ?? '') === pathEditPathKey(target)) { row = item; break }
            }
            if (row === null) return false
            const toggle = row.querySelector('button[aria-expanded]')
            if (toggle !== null && toggle.getAttribute('aria-expanded') !== 'true') toggle.click()
            row.scrollIntoView({ block: 'nearest', inline: 'nearest' })
            return true
          } catch (_error) {
            return false
          }
        }

        /** Commit the address input: validate, guard dirty edits, then navigate. */
        async function pathEditCommit(active) {
          if (active !== pathEditOverlay || active.busy === true) return
          const raw = active.input.value
          const cwd = active.cwd
          const resolved = pathEditResolveInput(raw, cwd)
          if (resolved.ok !== true) {
            pathEditSetError(active, pathEditErrorText())
            return
          }
          const currentKey = pathEditPathKey(active.target.path)
          if (pathEditPathKey(resolved.path) === currentKey) {
            pathEditCloseOverlay(true)
            return
          }
          if (pathEditIsGuarded(active.target.sessionId, active.target.path) === true) {
            pathEditCloseOverlay(false)
            return
          }
          active.busy = true
          active.input.readOnly = true
          pathEditSetError(active, '')
          const result = await navRequestResolve(resolved.path)
          if (active !== pathEditOverlay) return
          active.busy = false
          active.input.readOnly = false
          if (result === null || result === undefined || result.ok !== true) {
            pathEditSetError(active, pathEditErrorText())
            return
          }
          const resolvedPath = typeof result.path === 'string' && result.path !== '' ? result.path : resolved.path
          if (pathEditIsWithin(cwd, resolvedPath) !== true) {
            pathEditSetError(active, pathEditErrorText())
            return
          }
          if (result.kind === 'file') {
            const opened = pathEditOpenFile(active.target.sessionId, resolvedPath)
            if (opened !== true) { pathEditSetError(active, pathEditErrorText()); return }
            pathEditCloseOverlay(false)
            return
          }
          if (result.kind === 'directory') {
            const located = await pathEditLocateDirectory(resolvedPath)
            if (active !== pathEditOverlay) return
            if (located !== true) { pathEditSetError(active, pathEditErrorText()); return }
            pathEditCloseOverlay(true)
            return
          }
          pathEditSetError(active, pathEditErrorText())
        }

        /** Open the address input over the label; the host label itself is untouched. */
        function pathEditOpen(target) {
          pathEditCloseOverlay(false)
          const cwd = pathEditCwdOf(target.sessionId)
          if (cwd === undefined) {
            try { navShowToast(pathEditErrorText()) } catch (_error) { /* optional */ }
            return
          }
          const rect = target.label.getBoundingClientRect()
          const host = document.createElement('div')
          host.setAttribute('data-files-workbench-path-editor', '')
          host.setAttribute('role', 'dialog')
          host.setAttribute('aria-label', docEditText('pathEdit'))
          host.style.position = 'fixed'
          host.style.zIndex = '2147483000'
          host.style.boxSizing = 'border-box'
          host.style.display = 'flex'
          host.style.flexDirection = 'column'
          host.style.gap = '4px'
          host.style.padding = '6px'
          host.style.borderRadius = '8px'
          host.style.border = '1px solid var(--dsw-alias-border-l2, transparent)'
          host.style.background = 'var(--dsw-alias-bg-layer-1, #ffffff)'
          host.style.color = 'var(--dsw-alias-label-primary, inherit)'
          host.style.cursor = 'text'
          host.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.18), 0 2px 6px rgba(0, 0, 0, 0.10)'
          const wide = typeof window !== 'undefined' && Number.isFinite(window.innerWidth) ? window.innerWidth : 1024
          /* Cover the PathLabel in place. Leaving the old label visible
           * above a below-label popover made the pointer keep hitting that
           * span while moving horizontally, so its `cursor:auto` text/gap
           * decisions made the cursor flip between I-beam and arrow. */
          const width = Math.min(Math.max(360, Math.round(rect.width)), Math.max(160, wide - 16))
          const left = Math.max(8, Math.min(Math.round(rect.left), Math.max(8, wide - width - 8)))
          const top = Math.max(8, Math.round(rect.top - 7))
          host.style.left = left + 'px'
          host.style.top = top + 'px'
          host.style.width = width + 'px'
          const row = document.createElement('div')
          row.style.display = 'flex'
          row.style.alignItems = 'center'
          row.style.gap = '4px'
          const input = document.createElement('input')
          input.type = 'text'
          input.setAttribute('data-files-workbench-path-editor-input', '')
          input.setAttribute('aria-label', docEditText('pathEdit'))
          input.setAttribute('autocomplete', 'off')
          input.setAttribute('spellcheck', 'false')
          input.value = target.path
          input.style.flex = '1 1 auto'
          input.style.minWidth = '0'
          input.style.height = '28px'
          input.style.boxSizing = 'border-box'
          input.style.padding = '0 8px'
          input.style.borderRadius = '5px'
          input.style.border = '1px solid var(--dsw-alias-border-l2, transparent)'
          input.style.background = 'var(--dsw-alias-bg-layer-2, transparent)'
          input.style.color = 'inherit'
          input.style.font = 'inherit'
          input.style.fontSize = '12px'
          input.style.cursor = 'text'
          const confirm = document.createElement('button')
          confirm.type = 'button'
          confirm.textContent = '↵'
          confirm.title = 'Enter'
          confirm.setAttribute('aria-label', 'Enter')
          confirm.setAttribute('data-files-workbench-path-editor-confirm', '')
          confirm.style.padding = '2px 8px'
          confirm.style.height = '28px'
          confirm.style.borderRadius = '5px'
          confirm.style.border = '1px solid var(--dsw-alias-border-l2, transparent)'
          confirm.style.background = 'transparent'
          confirm.style.color = 'inherit'
          /* Keep one cursor shape across the whole address field. The Enter
           * button is still clickable, but its hover cursor must not turn
           * the field into a flickering I-beam / arrow boundary. */
          confirm.style.cursor = 'text'
          const error = document.createElement('div')
          error.setAttribute('role', 'alert')
          error.setAttribute('data-files-workbench-path-editor-error', '')
          error.style.display = 'none'
          error.style.padding = '0 2px'
          error.style.fontSize = '12px'
          error.style.lineHeight = '16px'
          error.style.color = 'var(--dsw-alias-state-error-primary, #c0392b)'
          row.append(input, confirm)
          host.append(row, error)
          const active = {
            host, input, error, target, cwd,
            busy: false,
            previousFocus: document.activeElement instanceof HTMLElement ? document.activeElement : null,
          }
          const onKey = event => {
            if (event.isComposing === true) return
            if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              pathEditCloseOverlay(true)
              return
            }
            if (event.key === 'Enter') {
              event.preventDefault()
              event.stopPropagation()
              void pathEditCommit(active)
            }
          }
          input.addEventListener('keydown', onKey)
          confirm.addEventListener('mousedown', event => { event.preventDefault() })
          confirm.addEventListener('click', () => { void pathEditCommit(active) })
          input.addEventListener('input', () => { pathEditSetError(active, '') })
          input.addEventListener('blur', () => {
            setTimeout(() => {
              if (pathEditOverlay !== active || active.busy === true) return
              if (!active.host.contains(document.activeElement)) pathEditCloseOverlay(false)
            }, 0)
          })
          document.body.append(host)
          pathEditOverlay = active
          try {
            input.focus({ preventScroll: true })
            input.select()
          } catch (_error) { /* focus is best effort */ }
        }

        /** Install the delayed single-click entry and overlay lifecycle. */
        function installPathEditFeature() {
          if (typeof document === 'undefined') return () => {}
          const clearTimer = () => {
            if (pathEditOpenTimer !== 0) {
              clearTimeout(pathEditOpenTimer)
              pathEditOpenTimer = 0
            }
          }
          const enabled = () => getSnapshot().features?.pathEdit !== false
          const onPointerDown = event => {
            if (pathEditOverlay === null) return
            const node = event.target
            if (node instanceof Node && pathEditOverlay.host.contains(node)) return
            clearTimer()
            pathEditCloseOverlay(false)
          }
          const onClick = event => {
            if (event.button !== 0 || event.isComposing === true) return
            if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
            if (enabled() !== true) return
            const target = pathEditTargetOf(event.target)
            if (target === null) { clearTimer(); return }
            /* Let the existing dblclick path-copy handler win; only a single
             * click opens the address input, after the double-click grace. */
            if (event.detail > 1) { clearTimer(); return }
            clearTimer()
            pathEditOpenTimer = setTimeout(() => {
              pathEditOpenTimer = 0
              if (enabled() !== true) return
              pathEditOpen(target)
            }, PATH_EDIT_OPEN_DELAY_MS)
          }
          const onResize = () => { pathEditCloseOverlay(false) }
          document.addEventListener('pointerdown', onPointerDown, true)
          document.addEventListener('click', onClick, true)
          window.addEventListener('resize', onResize)
          const offStore = typeof subscribe === 'function'
            ? subscribe(() => { if (enabled() !== true) pathEditCloseOverlay(false) })
            : undefined
          return () => {
            clearTimer()
            document.removeEventListener('pointerdown', onPointerDown, true)
            document.removeEventListener('click', onClick, true)
            window.removeEventListener('resize', onResize)
            if (typeof offStore === 'function') offStore()
            pathEditCloseOverlay(false)
            pathEditOverlay = null
          }
        }
