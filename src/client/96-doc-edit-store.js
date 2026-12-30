    /* ------------------------------------------- document edit store */

    /* DOC-34: in-memory edit sessions keyed by (sessionId, tabId, path). The
     * store owns timers/I/O and outlives React mounts, so switching tabs does
     * not cancel an auto-save or lose a draft. It never persists drafts. */
    const docEditSessions = new Map()

    const docEditChangeListeners = new Set()
    /** Subscribe to any edit-session state change (used by the tab status dot). */
    function docEditSubscribe(listener) {
      docEditChangeListeners.add(listener)
      return () => { docEditChangeListeners.delete(listener) }
    }
    function docEditNotifyChange() {
      for (const listener of [...docEditChangeListeners]) {
        try { listener() } catch (_error) { /* observer only */ }
      }
    }

    /** Find the edit session for one tab/path (or any path for that tab). */
    function docEditSessionForTab(sessionId, tabId, path) {
      if (path !== undefined) return docEditSessions.get(docEditSessionKey(sessionId, tabId, path))
      for (const session of docEditSessions.values()) {
        if (session.sessionId === sessionId && session.tabId === tabId) return session
      }
      return undefined
    }

    /** Whether a carrier should start its editor immediately: an existing
     * (possibly restored) session, or the user-selected IDE edit-on-open mode. */
    function docEditShouldStartEditing(sessionId, tabId, path) {
      return docEditSessionForTab(sessionId, tabId, path) !== undefined || getSnapshot().features?.ideEdit === true
    }

    /** All sessions of one tab (used by close/replace guards). */
    function docEditSessionsForTab(sessionId, tabId) {
      return [...docEditSessions.values()].filter(session => session.sessionId === sessionId && session.tabId === tabId)
    }

    /** Create or reuse one in-memory session. */
    function docEditOpen(fields) {
      const sessionId = String(fields?.sessionId ?? '')
      const tabId = String(fields?.tabId ?? '')
      const path = String(fields?.path ?? '')
      const key = docEditSessionKey(sessionId, tabId, path)
      const existing = docEditSessions.get(key)
      if (existing !== undefined) return existing
      let state = docEditInitialState()
      const listeners = new Set()
      const session = {
        key, sessionId, tabId, path, contentId: String(fields?.contentId ?? ''),
        _timer: 0, _savePromise: undefined, _loadPromise: undefined, _closed: false,
        _abort: new AbortController(),
        getSnapshot: () => state,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        _set(next) {
          if (session._closed === true) return
          state = next
          for (const listener of [...listeners]) {
            try { listener() } catch (_error) { /* observer only */ }
          }
          docEditNotifyChange()
        },
      }
      docEditSessions.set(key, session)
      docEditNotifyChange()
      return session
    }

    /** Stop this session's timer/read and remove it from the registry. */
    function docEditRemoveSession(session) {
      if (session === undefined || session === null) return
      session._closed = true
      if (session._timer !== 0) { clearTimeout(session._timer); session._timer = 0 }
      try { session._abort.abort() } catch (_error) { /* already aborted */ }
      docEditSessions.delete(session.key)
      docEditNotifyChange()
    }

    /** Clear a pending auto-save timer. */
    function docEditClearTimer(session) {
      if (session._timer !== 0) { clearTimeout(session._timer); session._timer = 0 }
    }

    /** Read original bytes through the existing read-only workspaceFiles remote. */
    async function docEditReadRaw(session) {
      const service = ctx.remote === undefined ? undefined : ctx.remote.workspaceFiles
      if (service === undefined || service === null || typeof service.readBytes !== 'function') {
        return { ok: false, code: 'unavailable' }
      }
      try {
        /* `contentId` keeps the execution host the editor was opened through;
         * DSH 0.4.0 reads require a WorkspaceLocation, not a bare path. */
        const location = workspaceFileLocation(session.path, navAddressHostOf(session.contentId, FILE_PREFIX))
        const result = await service.readBytes(
          session.sessionId, location,
          { range: { offset: 0, length: DOC_EDIT_MAX_BYTES + 1 } },
          session._abort.signal,
        )
        if (result === null || typeof result !== 'object' || result.ok !== true) {
          const error = result !== null && typeof result === 'object' ? result.error : undefined
          return { ok: false, code: typeof error?.code === 'string' ? error.code : 'read-failed' }
        }
        const value = result.value
        const data = value?.data
        if (!(data instanceof Uint8Array)) return { ok: false, code: 'invalid-response' }
        if (value.eof === false || data.length > DOC_EDIT_MAX_BYTES) return { ok: false, code: 'too-large' }
        const decoded = docEditDecodeBytes(data)
        if (decoded.ok !== true) return { ok: false, code: 'binary' }
        if (typeof value.version !== 'string' || value.version === '') return { ok: false, code: 'invalid-response' }
        return { ok: true, decoded, version: value.version }
      } catch (error) {
        const code = typeof error?.code === 'string' ? error.code : 'read-failed'
        return { ok: false, code: code === 'workspace-file/too-large' ? 'too-large' : code }
      }
    }

    /** Load original bytes once (retry is allowed after an error/unavailable state). */
    function docEditLoad(session) {
      if (session === undefined || session === null || session._closed === true) return Promise.resolve()
      if (session.getSnapshot().phase === 'editing') return Promise.resolve()
      if (session._loadPromise !== undefined) return session._loadPromise
      session._loadPromise = docEditReadRaw(session).then(result => {
        if (session._closed === true) return
        if (result.ok !== true) {
          const phase = result.code === 'too-large' || result.code === 'binary' ? 'unavailable' : 'error'
          session._set({ ...session.getSnapshot(), phase, status: 'error', errorCode: result.code, dirty: false })
          return
        }
        session._set(docEditStateAfterLoad(session.getSnapshot(), result.decoded, result.version))
      }).finally(() => { session._loadPromise = undefined })
      return session._loadPromise
    }

    /** Schedule one auto-save; disabled by feature, conflict, saving and clean state. */
    function docEditSchedule(session) {
      docEditClearTimer(session)
      const state = session.getSnapshot()
      if (session._closed === true || state.phase !== 'editing' || state.dirty !== true) return
      if (state.saving === true || state.conflict === true) return
      if (getSnapshot().features?.autoSave === false) return
      session._timer = setTimeout(() => {
        session._timer = 0
        if (session._closed === true) return
        void docEditSave(session)
      }, DOC_EDIT_AUTOSAVE_DELAY_MS)
    }

    /** Apply one edit; returning to `original` clears dirty and any pending timer. */
    function docEditSetText(session, text) {
      if (session === undefined || session === null || session._closed === true) return
      const before = session.getSnapshot()
      if (before.phase !== 'editing') return
      const next = docEditStateAfterText(before, text)
      if (next === before || next === undefined) return
      session._set(next)
      if (next.dirty !== true || next.conflict === true) {
        docEditClearTimer(session)
        return
      }
      if (next.saving !== true) docEditSchedule(session)
      else docEditClearTimer(session)
    }

    /** Save the current draft through the existing guarded file-management route. */
    function docEditSave(session) {
      if (session === undefined || session === null || session._closed === true) {
        return Promise.resolve({ ok: false, code: 'cancelled' })
      }
      if (session._savePromise !== undefined) return session._savePromise
      const snapshot = session.getSnapshot()
      if (snapshot.phase !== 'editing') return Promise.resolve({ ok: false, code: 'not-ready' })
      if (snapshot.conflict === true) return Promise.resolve({ ok: false, code: 'stale' })
      if (snapshot.dirty !== true) return Promise.resolve({ ok: true, noop: true, version: snapshot.version })
      docEditClearTimer(session)
      const saveText = snapshot.text
      const content = docEditEncodeForSave(saveText, { eol: snapshot.eol, bom: snapshot.bom })
      if (fileOpsUtf8Bytes(content) > DOC_EDIT_MAX_BYTES) {
        const failed = docEditStateAfterSaveFailure(session.getSnapshot(), 'too-large')
        session._set(failed)
        return Promise.resolve({ ok: false, code: 'too-large' })
      }
      session._set(docEditStateAfterSaveStart(session.getSnapshot(), saveText))
      session._savePromise = (async () => {
        try {
          const outcome = await fileOpsPost('write', {
            sessionId: session.sessionId, path: session.path, content, expectedVersion: snapshot.version,
          })
          if (session._closed === true) return { ok: false, code: 'cancelled' }
          if (outcome !== null && typeof outcome === 'object' && outcome.ok === true
            && typeof outcome.version === 'string' && outcome.version !== '') {
            const after = docEditStateAfterSaveSuccess(session.getSnapshot(), {
              text: saveText, version: outcome.version, savedAt: Date.now(),
            })
            session._set(after)
            if (after.dirty === true) docEditSchedule(session)
            return { ok: true, version: outcome.version }
          }
          const code = outcome !== null && typeof outcome === 'object' && outcome.ok === true
            ? 'invalid-response'
            : (typeof outcome?.code === 'string' ? outcome.code : 'io')
          session._set(docEditStateAfterSaveFailure(session.getSnapshot(), code))
          return { ok: false, code }
        } catch (error) {
          if (session._closed === true) return { ok: false, code: 'cancelled' }
          const code = typeof error?.code === 'string' ? error.code : 'io'
          session._set(docEditStateAfterSaveFailure(session.getSnapshot(), code))
          return { ok: false, code }
        } finally {
          session._savePromise = undefined
        }
      })()
      return session._savePromise
    }

    /** Explicitly discard local edits and accept the current disk bytes/version. */
    async function docEditReloadDisk(session) {
      if (session === undefined || session === null || session._closed === true) return { ok: false, code: 'cancelled' }
      if (session.getSnapshot().saving === true) return { ok: false, code: 'saving' }
      docEditClearTimer(session)
      const result = await docEditReadRaw(session)
      if (session._closed === true) return { ok: false, code: 'cancelled' }
      if (result.ok !== true) {
        const code = result.code === 'workspace-file/too-large' ? 'too-large' : result.code
        const current = session.getSnapshot()
        session._set({ ...current, status: current.conflict === true ? 'conflict' : 'error', errorCode: code })
        return { ok: false, code }
      }
      const next = docEditStateAfterDiskReload(session.getSnapshot(), result.decoded, result.version)
      session._set(next)
      return { ok: true, text: next.text, version: next.version }
    }

    /** Result handed to the parent preview when leaving edit mode. */
    function docEditExitResult(session) {
      const state = session.getSnapshot()
      return { saved: state.savedEver === true, text: state.original, version: state.version }
    }

    /** Leave edit mode when clean; a dirty/saving session stays and gets a notice. */
    function docEditFinish(session) {
      if (session === undefined || session === null || session._closed === true) return null
      const state = session.getSnapshot()
      if (docEditIsGuarded(state)) {
        session._set({ ...state, notice: 'blockedClose' })
        return null
      }
      const result = docEditExitResult(session)
      docEditRemoveSession(session)
      return result
    }

    /** Explicit discard (already confirmed by the UI's two-click discard control). */
    function docEditDiscard(session) {
      if (session === undefined || session === null) return null
      const result = docEditExitResult(session)
      docEditRemoveSession(session)
      return result
    }

    /** Show one notice key in a session. */
    function docEditSetNotice(session, key) {
      if (session === undefined || session === null || session._closed === true) return
      const state = session.getSnapshot()
      if (state.notice === key) return
      session._set({ ...state, notice: key })
    }

    /**
     * Guard a tab close/replace. Dirty/saving sessions stay and get a notice;
     * clean sessions are removed so the original close can proceed.
     * @returns true when the caller must be blocked.
     */
    function docEditBlockTab(sessionId, tabId, noticeKey) {
      const list = docEditSessionsForTab(sessionId, tabId)
      if (list.length === 0) return false
      let guarded = false
      for (const session of list) {
        if (docEditIsGuarded(session.getSnapshot())) {
          guarded = true
          docEditSetNotice(session, noticeKey ?? 'blockedClose')
        }
      }
      if (guarded === true) {
        try { navShowToast(docEditText(noticeKey ?? 'blockedClose')) } catch (_error) { /* toast is optional */ }
        return true
      }
      for (const session of list) docEditRemoveSession(session)
      return false
    }

    /** Remove edit sessions for tabs no longer present; dirty orphans stay in memory. */
    function docEditSweep(openTabs) {
      const alive = new Set()
      for (const tab of Array.isArray(openTabs) ? openTabs : []) {
        alive.add(String(tab?.sessionId ?? '') + '\u0000' + String(tab?.tabId ?? tab?.id ?? ''))
      }
      for (const session of [...docEditSessions.values()]) {
        const tabKey = session.sessionId + '\u0000' + session.tabId
        if (alive.has(tabKey)) continue
        if (docEditIsGuarded(session.getSnapshot())) continue
        docEditRemoveSession(session)
      }
    }

    /** Reconcile timers after the global auto-save switch changes. */
    function docEditAutoSaveChanged() {
      const enabled = getSnapshot().features?.autoSave !== false
      for (const session of [...docEditSessions.values()]) {
        const state = session.getSnapshot()
        if (enabled !== true) {
          docEditClearTimer(session)
        } else if (state.phase === 'editing' && state.dirty === true && state.saving !== true && state.conflict !== true) {
          docEditSchedule(session)
        }
      }
    }

    /** Clear all timers/aborted reads when the plugin unloads. */
    function docEditDisposeAll() {
      for (const session of [...docEditSessions.values()]) docEditRemoveSession(session)
    }
