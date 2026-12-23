    /* ------------------------------------------ document edit guards */

    /* DOC-34: close/replace/beforeunload protection. The host sidebar exposes
     * no cancellable close hook (registerCloseHandler is cleanup-only), so the
     * guards wrap the public closeIn/openResource methods plus the browser's
     * beforeunload. All drafts stay in the module-level store. */
    function installDocumentEditGuards() {
      const disposers = []
      const onBeforeUnload = event => {
        for (const session of docEditSessions.values()) {
          if (docEditIsGuarded(session.getSnapshot()) !== true) continue
          event.preventDefault()
          event.returnValue = ''
          return ''
        }
        return undefined
      }
      if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('beforeunload', onBeforeUnload)
        disposers.push(() => window.removeEventListener('beforeunload', onBeforeUnload))
      }

      let lastAutoSave = getSnapshot().features?.autoSave !== false
      const offStore = subscribe(() => {
        const next = getSnapshot().features?.autoSave !== false
        if (next === lastAutoSave) return
        lastAutoSave = next
        docEditAutoSaveChanged()
      })
      disposers.push(offStore)

      const sidebar = ctx.sidebarRight
      if (sidebar !== undefined && sidebar !== null) {
        if (typeof sidebar.closeIn === 'function') {
          const originalCloseIn = sidebar.closeIn
          const hadOwnCloseIn = Object.prototype.hasOwnProperty.call(sidebar, 'closeIn')
          const wrappedCloseIn = function closeInWithEditGuard(sessionId, tabId) {
            if (docEditBlockTab(sessionId, tabId, 'blockedClose') === true) return undefined
            return originalCloseIn.call(sidebar, sessionId, tabId)
          }
          sidebar.closeIn = wrappedCloseIn
          disposers.push(() => {
            if (sidebar.closeIn !== wrappedCloseIn) return
            if (hadOwnCloseIn) sidebar.closeIn = originalCloseIn
            else delete sidebar.closeIn
          })
        }
        if (typeof sidebar.openResource === 'function') {
          const originalOpenResource = sidebar.openResource
          const hadOwnOpenResource = Object.prototype.hasOwnProperty.call(sidebar, 'openResource')
          const wrappedOpenResource = function openResourceWithEditGuard(address, options) {
            try {
              if (options !== undefined && options !== null
                && typeof options.replaceTab === 'string' && options.replaceTab !== '') {
                const mounted = typeof sidebar.mounted?.getSnapshot === 'function' ? sidebar.mounted.getSnapshot() : undefined
                if (typeof mounted === 'string' && mounted !== ''
                  && docEditBlockTab(mounted, options.replaceTab, 'blockedClose') === true) {
                  return undefined
                }
              }
            } catch (_error) { /* guard must never break the host open */ }
            return originalOpenResource.call(sidebar, address, options)
          }
          sidebar.openResource = wrappedOpenResource
          disposers.push(() => {
            if (sidebar.openResource !== wrappedOpenResource) return
            if (hadOwnOpenResource) sidebar.openResource = originalOpenResource
            else delete sidebar.openResource
          })
        }
        const tabs = sidebar.openTabs
        if (tabs !== undefined && tabs !== null && typeof tabs.subscribe === 'function') {
          const offTabs = tabs.subscribe(() => {
            try { docEditSweep(tabs.getSnapshot()) } catch (_error) { /* tabs not ready */ }
          })
          disposers.push(offTabs)
          try { docEditSweep(tabs.getSnapshot()) } catch (_error) { /* tabs not ready */ }
        }
      }

      return () => {
        for (const dispose of disposers.reverse()) {
          try { dispose() } catch (_error) { /* already gone */ }
        }
        try { docEditDisposeAll() } catch (_error) { /* already disposed */ }
      }
    }
