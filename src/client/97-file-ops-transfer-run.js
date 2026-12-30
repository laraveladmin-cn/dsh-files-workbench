        /* ---------------------------------- file operations transfer run */

        /* DOC-26 browser-side clipboard, drag-import and move/copy calls. The
         * clipboard is one window-local single-entry record; the Host remains
         * the authority for fences, uniqueness, readonly and per-item results. */
        const FILE_OPS_TRANSFER_TIMEOUT_MS = 300000
        let fileOpsClipboard = null
        let fileOpsTransferBusy = false

        /** The clipboard record usable in one Session, or null. */
        function fileOpsClipboardFor(sessionId) {
          return fileOpsClipboard !== null
            && typeof sessionId === 'string'
            && fileOpsClipboard.sessionId === sessionId
            ? fileOpsClipboard
            : null
        }

        function fileOpsClipboardClear() {
          fileOpsClipboard = null
          if (typeof fileOpsSelectionRefreshStyle === 'function') fileOpsSelectionRefreshStyle()
        }

        /** Whether a tree path is the Session workspace root. */
        function fileOpsIsWorkspaceRoot(sessionId, path) {
          const cwd = fileOpsSessionCwd(sessionId)
          return cwd !== undefined && fileOpsSamePath(cwd, fileOpsAbsolutePath(sessionId, path))
        }

        /**
         * Put one or more non-root tree entries on the in-memory clipboard.
         * The selection is normalized first so a selected directory subsumes
         * its selected descendants and no duplicate/root entry is pasted.
         */
        function fileOpsClipboardSetMany(op, sessionId, targets) {
          if (typeof sessionId !== 'string' || sessionId === '') return false
          const raw = (Array.isArray(targets) ? targets : []).filter(target =>
            target !== null && target !== undefined && typeof target === 'object' && typeof target.path === 'string')
          const absolute = raw.map(target => ({
            ...target,
            sessionId,
            path: fileOpsAbsolutePath(sessionId, target.path),
          }))
          const normalized = fileOpsSelectionNormalize(absolute, {
            platform: fileOpsPlatform(),
            root: fileOpsSessionCwd(sessionId),
          })
          if (normalized.length === 0) {
            if (raw.some(target => fileOpsIsWorkspaceRoot(sessionId, target.path))) {
              fileOpsNotify(fileOpsText('rootClipboard'), false)
            }
            return false
          }
          if (normalized.length > FILE_OPS_MAX_BATCH_ITEMS) {
            fileOpsNotify(fileOpsText('tooManySelected', { count: FILE_OPS_MAX_BATCH_ITEMS }), false)
            return false
          }
          const items = normalized.map(entry => ({
            path: entry.path,
            rawPath: typeof entry.rawPath === 'string' ? entry.rawPath : undefined,
            name: fileOpsBasename(entry.path),
            isDirectory: entry.isDirectory === true,
          }))
          const kind = op === 'cut' ? 'cut' : 'copy'
          const first = items[0]
          fileOpsClipboard = {
            op: kind,
            sessionId,
            entries: items,
            path: first.path,
            name: first.name,
            isDirectory: first.isDirectory,
          }
          fileOpsNotify(
            items.length === 1
              ? fileOpsText(kind === 'cut' ? 'cutItem' : 'copiedItem', { name: first.name })
              : fileOpsText(kind === 'cut' ? 'cutItems' : 'copiedItems', { count: items.length }),
            true,
          )
          if (typeof fileOpsSelectionRefreshStyle === 'function') fileOpsSelectionRefreshStyle()
          return true
        }

        /** Put one non-root tree entry on the in-memory clipboard. */
        function fileOpsClipboardSet(op, target) {
          if (target === null || target === undefined || typeof target !== 'object') return false
          return fileOpsClipboardSetMany(op, target.sessionId, [target])
        }

        /** The toast line for one transfer outcome; counts come from Host items, never optimistic UI. */
        function fileOpsTransferToast(outcome, baseKey) {
          const items = Array.isArray(outcome?.items) ? outcome.items : []
          const completed = typeof outcome?.completed === 'number'
            ? outcome.completed
            : items.filter(item => item?.ok === true && item.action !== 'skip').length
          const failed = typeof outcome?.failed === 'number'
            ? outcome.failed
            : items.filter(item => item?.ok === false).length
          const skipped = typeof outcome?.skipped === 'number'
            ? outcome.skipped
            : items.filter(item => item?.ok === true && item.action === 'skip').length
          const parts = [fileOpsText(baseKey, { count: completed })]
          if (failed > 0) parts.push(fileOpsText('transferFailed', { count: failed }))
          if (skipped > 0) parts.push(fileOpsText('transferSkipped', { count: skipped }))
          const firstFailure = items.find(item => item?.ok === false)
          if (firstFailure !== undefined) {
            const sourceName = fileOpsBasename(typeof firstFailure.source === 'string' ? firstFailure.source : '')
            parts.push(fileOpsText('transferFirstError', {
              name: sourceName === '' ? '?' : sourceName,
              message: fileOpsText(fileOpsErrorKey(firstFailure.code)),
            }))
          }
          if (items.some(item => item?.cleanupFailed === true)) parts.push(fileOpsText('errCleanup'))
          return parts.join(' · ')
        }

        /**
         * Run one copy/move batch against the fenced Host route. Successful
         * moves follow the existing rename tab-sync path; copies never touch
         * tabs. A cut clipboard clears only when the whole paste succeeded.
         */
        async function fileOpsRunTransfer(sessionId, targetPath, sources, mode, origin, clipboardRef) {
          if (fileOpsTransferBusy) {
            fileOpsNotify(fileOpsText('transferBusy'), false)
            return { ok: false, code: 'busy' }
          }
          const target = fileOpsAbsolutePath(sessionId, targetPath)
          const list = (Array.isArray(sources) ? sources : [])
            .filter(path => typeof path === 'string' && path !== '')
            .map(path => fileOpsAbsolutePath(sessionId, path))
          if (target === '' || list.length === 0) {
            fileOpsNotify(fileOpsText(fileOpsErrorKey('invalid-arguments')), false)
            return { ok: false, code: 'invalid-arguments' }
          }
          fileOpsTransferBusy = true
          let outcome
          try {
            outcome = await fileOpsPost('transfer', {
              sessionId,
              path: target,
              sources: list,
              mode: mode === 'move' ? 'move' : 'copy',
            }, { timeoutMs: FILE_OPS_TRANSFER_TIMEOUT_MS })
          } finally {
            fileOpsTransferBusy = false
          }
          if (outcome === null || typeof outcome !== 'object' || !Array.isArray(outcome.items)) {
            const code = outcome !== null && typeof outcome === 'object' ? outcome.code : 'io'
            fileOpsNotify(fileOpsText(fileOpsErrorKey(code)), false)
            return outcome !== null && typeof outcome === 'object' ? outcome : { ok: false, code: 'io' }
          }
          let updatedTabs = 0
          for (const item of outcome.items) {
            if (item === null || item === undefined || item.ok !== true || item.action !== 'move') continue
            if (typeof item.source !== 'string' || typeof item.path !== 'string') continue
            const sync = fileOpsSyncRenameTabs(item.source, item.path, item.kind === 'directory')
            updatedTabs += sync.updated
          }
          const baseKey = origin === 'drop'
            ? 'transferImported'
            : origin === 'paste'
              ? (mode === 'move' ? 'transferMoved' : 'transferPasted')
              : (mode === 'move' ? 'transferMoved' : 'transferCopied')
          fileOpsNotify(fileOpsTransferToast(outcome, baseKey), outcome.failed === 0)
          if (origin === 'paste' && mode === 'move' && clipboardRef !== null
            && fileOpsClipboard === clipboardRef && outcome.failed === 0) {
            fileOpsClipboardClear()
          }
          return { ...outcome, updatedTabs }
        }

        /** Paste the window-local clipboard into one directory. */
        async function fileOpsPasteInto(sessionId, targetPath) {
          const clip = fileOpsClipboardFor(sessionId)
          if (clip === null) {
            fileOpsNotify(fileOpsText('clipboardEmpty'), false)
            return { ok: false, code: 'clipboard-empty' }
          }
          const sources = Array.isArray(clip.entries)
            ? clip.entries.map(entry => entry.path).filter(path => typeof path === 'string' && path !== '')
            : [clip.path]
          return fileOpsRunTransfer(
            sessionId, targetPath, sources, clip.op === 'cut' ? 'move' : 'copy', 'paste', clip,
          )
        }

        /** Import OS-dropped absolute paths as copies into one directory. */
        async function fileOpsImportInto(sessionId, targetPath, sources) {
          return fileOpsRunTransfer(sessionId, targetPath, sources, 'copy', 'drop', null)
        }
