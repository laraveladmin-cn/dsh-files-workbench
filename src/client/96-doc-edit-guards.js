    /* ------------------------------------------ document edit guards */

    /* DOC-34: close/replace/beforeunload protection. The host sidebar exposes
     * no cancellable close hook (registerCloseHandler is cleanup-only), so the
     * guards wrap the public closeIn/openResource methods plus the browser's
     * beforeunload. All drafts stay in the module-level store. */
    const DOC_EDIT_TAB_DIRTY_ATTR = 'data-files-workbench-edit-dirty-tab'
    /* The dot reuses the host file icon's 16px slot (position:absolute), so a
     * dirty/saving tab never grows or shifts its title; the icon is hidden but
     * keeps its layout width via visibility, and returns on clean/saved. */
    const DOC_EDIT_TAB_DIRTY_STYLE = '[data-dockkit-tab][' + DOC_EDIT_TAB_DIRTY_ATTR + '="true"]::before{content:\'\';position:absolute;left:15px;top:11px;width:6px;height:6px;border-radius:50%;pointer-events:none;background:var(--dsw-alias-state-warn-primary,var(--dsw-alias-brand-primary-new-color,currentColor));}'
      + '[data-dockkit-tab][' + DOC_EDIT_TAB_DIRTY_ATTR + '="true"] [data-slot="sidebar.right.pane.tab.title"] > svg{visibility:hidden;}'
    /** Mark/unmark DockKit tab chips whose in-memory edit session has unsaved work. */
    function syncDocumentEditTabDots() {
      if (typeof document === 'undefined' || document.body === null) return
      const dirtyTabs = new Set()
      for (const session of docEditSessions.values()) {
        if (docEditIsGuarded(session.getSnapshot()) !== true) continue
        if (typeof session.tabId === 'string' && session.tabId !== '') dirtyTabs.add(session.tabId)
      }
      for (const node of document.querySelectorAll('[data-dockkit-tab]')) {
        const tabId = node.getAttribute('data-dockkit-tab')
        if (tabId !== null && dirtyTabs.has(tabId)) node.setAttribute(DOC_EDIT_TAB_DIRTY_ATTR, 'true')
        else node.removeAttribute(DOC_EDIT_TAB_DIRTY_ATTR)
      }
    }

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

      let dotStyle
      let dotObserver
      try {
        dotStyle = document.createElement('style')
        dotStyle.setAttribute('data-files-workbench-edit-tab-dots', '')
        dotStyle.textContent = DOC_EDIT_TAB_DIRTY_STYLE
        document.head.appendChild(dotStyle)
      } catch (_error) { dotStyle = undefined }
      try {
        dotObserver = new MutationObserver(() => { syncDocumentEditTabDots() })
        dotObserver.observe(document.body, { childList: true, subtree: true })
      } catch (_error) { dotObserver = undefined }
      const offEditChanges = docEditSubscribe(syncDocumentEditTabDots)
      disposers.push(offEditChanges)
      if (dotObserver !== undefined) disposers.push(() => dotObserver.disconnect())
      disposers.push(() => {
        try { if (dotStyle !== undefined) dotStyle.remove() } catch (_error) { /* already removed */ }
        try {
          for (const node of document.querySelectorAll('[' + DOC_EDIT_TAB_DIRTY_ATTR + ']')) node.removeAttribute(DOC_EDIT_TAB_DIRTY_ATTR)
        } catch (_error) { /* document gone */ }
      })
      syncDocumentEditTabDots()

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
            syncDocumentEditTabDots()
          })
          disposers.push(offTabs)
          try { docEditSweep(tabs.getSnapshot()) } catch (_error) { /* tabs not ready */ }
          syncDocumentEditTabDots()
        }
      }

      return () => {
        for (const dispose of disposers.reverse()) {
          try { dispose() } catch (_error) { /* already gone */ }
        }
        try { docEditDisposeAll() } catch (_error) { /* already disposed */ }
      }
    }
