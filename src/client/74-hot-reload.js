        /* ---------------------------------------------------- preview hot reload */

        /* DSH's own text/code preview already watches the file resource and
         * reloads on a version change. Its single control is a hidden
         * `[data-textpreview-tool="auto-refresh"]` button whose `aria-pressed`
         * mirrors the preview store (default on). This feature does not read a
         * file and adds no route: it keeps that host control aligned with the
         * plugin's ninth switch, in both directions, for every preview tab the
         * host draws. The button stays the host's; the plugin only presses it
         * the way the file-tree switch presses the host's hidden-files eye. */

        const HOT_RELOAD_CONTROL = '[data-textpreview-tool="auto-refresh"]'
        /** Coalesce a burst of host mutations into one alignment pass. */
        const HOT_RELOAD_DEBOUNCE_MS = 120
        /** Ignore the observer echo of a click this feature itself made. */
        const HOT_RELOAD_CLICK_GUARD_MS = 500

        let hotReloadTimer = 0
        let hotReloadUnavailableLogged = false
        /* A preview body can be committed a frame before its toolbar; wait a
         * short grace period before declaring the host contract unavailable. */
        let hotReloadMissingSince = 0
        let hotReloadUnavailableNotified = false
        /* A one-shot check after the grace period: no host mutation follows a
         * stable missing-control state, so without this timer the notice would
         * never be reached. */
        let hotReloadGraceTimer = 0
        /* The last click this feature aimed at one control, so a re-render
         * between the click and React's state commit never double-toggles. */
        const hotReloadClickedAt = new WeakMap()

        /**
         * Align one host control with the switch state.
         * @param control - the host's auto-refresh button.
         * @param want - whether auto refresh should be on.
         * @returns whether this call pressed the control.
         */
        function hotReloadAlign(control, want) {
          /* Only a control that states its state may be pressed: an unknown
           * attribute could mean a future host shape where a click inverts a
           * state this feature cannot read. */
          const value = control.getAttribute('aria-pressed')
          if (value !== 'true' && value !== 'false') return false
          const pressed = value === 'true'
          if (pressed === want) return false
          const now = Date.now()
          const last = hotReloadClickedAt.get(control)
          if (last !== undefined && last.want === want && now - last.at < HOT_RELOAD_CLICK_GUARD_MS) return false
          hotReloadClickedAt.set(control, { at: now, want })
          try {
            control.click()
            return true
          } catch (_error) {
            return false
          }
        }

        /**
         * Whether this preview tab currently has an open document edit session.
         * Saving through the file route bumps the file version; the host's auto
         * refresh would then reload the renderer (remounting our editor host and
         * flashing the page). Suspend only this tab's auto refresh while editing.
         * @param control - the host's auto-refresh button.
         * @returns whether a session for the same tab is in editing phase.
         */
        function hotReloadTabIsEditing(control) {
          if (typeof docEditSessions === 'undefined' || docEditSessions === null) return false
          const tab = control.closest(NAV_TAB)
          const tabId = tab === null ? '' : tab.getAttribute('data-sidebar-right-tab') ?? ''
          if (tabId === '') return false
          for (const session of docEditSessions.values()) {
            if (session.tabId !== tabId) continue
            if (session.getSnapshot().phase === 'editing') return true
          }
          return false
        }

        /**
         * Align every open preview with `features.hotReload`.
         *
         * Runs in both directions: off must actually stop the host's own
         * default-on reload, otherwise the switch would only change a check
         * mark. `NAV_TAB` scoping keeps the file tree's separate hidden
         * `data-files-auto-refresh` control out of this pass.
         * @returns nothing.
         */
        function hotReloadSync() {
          hotReloadTimer = 0
          const preferred = getSnapshot().features?.hotReload !== false
          let controls = 0
          for (const control of document.querySelectorAll(HOT_RELOAD_CONTROL)) {
            if (control.closest(NAV_TAB) === null) continue
            controls += 1
            /* Saving from our editor bumps the file version. The host's auto
             * refresh would reload its renderer revision and remount the edit
             * host (a visible page flash), so suspend only the editing tab. */
            const want = preferred && !hotReloadTabIsEditing(control)
            hotReloadAlign(control, want)
          }
          const previews = controls === 0
            ? document.querySelectorAll('[data-textpreview-body], [data-pdf-preview], [data-document-markdown]').length
            : 0
          if (preferred && controls === 0 && previews > 0) {
            /* Text bodies exist but no control does: the host changed its
             * toolbar contract. Keep the switch usable, but tell the reader once
             * that the preference cannot take effect in this DSH version. The
             * grace period avoids a false alarm between body and toolbar. */
            if (hotReloadMissingSince === 0) {
              hotReloadMissingSince = Date.now()
              if (hotReloadGraceTimer === 0) {
                hotReloadGraceTimer = setTimeout(() => {
                  hotReloadGraceTimer = 0
                  hotReloadSync()
                }, 2600)
              }
            } else if (Date.now() - hotReloadMissingSince > 2500 && hotReloadUnavailableLogged !== true) {
              hotReloadUnavailableLogged = true
              try {
                console.info('files-workbench: auto refresh control unavailable', { previews })
              } catch (_error) { /* a closed console is not a failure */ }
              if (hotReloadUnavailableNotified !== true) {
                hotReloadUnavailableNotified = true
                navShowToast(navMenuText('hotReloadUnavailable'), false, false, 8000, true)
              }
            }
          } else if (!preferred || controls > 0 || previews === 0) {
            hotReloadMissingSince = 0
            if (hotReloadGraceTimer !== 0) {
              clearTimeout(hotReloadGraceTimer)
              hotReloadGraceTimer = 0
            }
          }
        }

        /** Coalesce one alignment pass into the next debounce window. */
        function hotReloadSchedule() {
          if (hotReloadTimer !== 0) return
          hotReloadTimer = setTimeout(hotReloadSync, HOT_RELOAD_DEBOUNCE_MS)
        }

        /**
         * Watch preview tabs and their header controls for the plugin's life.
         *
         * The observer sees only the host's own DOM: it reads `aria-pressed`
         * and presses the control, and never inserts, wraps or rewrites a node.
         * @returns the disposer removing the observer and the subscriptions.
         */
        function installHotReloadFeature() {
          /* The loader runs after the document exists; a defensive no-op keeps
           * a hypothetical early evaluation from throwing on observe(null). */
          if (document.body === null) return () => {}
          const observer = new MutationObserver(mutations => {
            for (const mutation of mutations) {
              if (mutation.type === 'attributes') {
                if (mutation.target instanceof Element && mutation.target.matches(HOT_RELOAD_CONTROL)) {
                  hotReloadSchedule()
                  return
                }
                continue
              }
              for (const node of mutation.addedNodes) {
                if (!(node instanceof Element)) continue
                if (node.matches(HOT_RELOAD_CONTROL) || node.querySelector(HOT_RELOAD_CONTROL) !== null) {
                  hotReloadSchedule()
                  return
                }
              }
            }
          })
          observer.observe(document.body, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['aria-pressed'],
          })
          const offTabs = ctx.sidebarRight.openTabs.subscribe(hotReloadSchedule)
          const offState = subscribe(hotReloadSchedule)
          const offEdits = typeof docEditSubscribe === 'function' ? docEditSubscribe(() => {
            if (hotReloadTimer !== 0) { clearTimeout(hotReloadTimer); hotReloadTimer = 0 }
            hotReloadSync()
          }) : () => {}
          hotReloadSync()
          return () => {
            observer.disconnect()
            offTabs()
            offState()
            offEdits()
            if (hotReloadTimer !== 0) {
              clearTimeout(hotReloadTimer)
              hotReloadTimer = 0
            }
            if (hotReloadGraceTimer !== 0) {
              clearTimeout(hotReloadGraceTimer)
              hotReloadGraceTimer = 0
            }
          }
        }
