        /* ---------------------------------------------------- preview auto wrap */

        /* The host's preview toolbar already owns the per-tab "自动换行"
         * button (`[data-textpreview-tool="wrap"]`, `aria-pressed`, default
         * on) and passes that state to every preview body as `props.wrap`.
         * The plugin's global switch applies the value to every preview that
         * is already drawn and to previews opened later by pressing the host's
         * own button. After that pass an individual tab can still use its
         * toolbar button. No file read, no route, no host node is edited. */

        const AUTO_WRAP_CONTROL = '[data-textpreview-tool="wrap"]'
        /** Coalesce a burst of host mutations into one alignment pass. */
        const AUTO_WRAP_DEBOUNCE_MS = 120
        /** Ignore the observer echo of a click this feature itself made. */
        const AUTO_WRAP_CLICK_GUARD_MS = 500

        let autoWrapTimer = 0
        /* Whether the next pass must revisit already-seen controls too: set on
         * install and whenever the global switch itself changes. */
        let autoWrapAll = false
        let autoWrapLastWant = null
        const autoWrapSeen = new WeakSet()
        /* The last click this feature aimed at one control, so a re-render
         * between the click and React's state commit never double-toggles. */
        const autoWrapClickedAt = new WeakMap()

        /**
         * Align one host wrap control with the global switch.
         * @param control - the host's wrap button.
         * @param want - whether line wrapping should be on.
         * @returns whether this call pressed the control.
         */
        function autoWrapAlign(control, want) {
          /* Only a control that states its state may be pressed: an unknown
           * attribute could mean a future host shape this switch cannot read. */
          const value = control.getAttribute('aria-pressed')
          if (value !== 'true' && value !== 'false') return false
          const pressed = value === 'true'
          if (pressed === want) return false
          const now = Date.now()
          const last = autoWrapClickedAt.get(control)
          if (last !== undefined && last.want === want && now - last.at < AUTO_WRAP_CLICK_GUARD_MS) return false
          autoWrapClickedAt.set(control, { at: now, want })
          try {
            control.click()
            return true
          } catch (_error) {
            return false
          }
        }

        /**
         * Apply the global switch: every control on install / feature change,
         * only unseen controls for later previews (so a single tab's toolbar
         * choice survives).
         */
        function autoWrapSync() {
          autoWrapTimer = 0
          const want = getSnapshot().features?.autoWrap !== false
          const all = autoWrapAll
          autoWrapAll = false
          for (const control of document.querySelectorAll(AUTO_WRAP_CONTROL)) {
            if (all !== true && autoWrapSeen.has(control)) continue
            const value = control.getAttribute('aria-pressed')
            if (value !== 'true' && value !== 'false') continue
            autoWrapSeen.add(control)
            autoWrapAlign(control, want)
          }
        }

        /** Coalesce one alignment pass into the next debounce window. */
        function autoWrapSchedule(all = false) {
          if (all === true) autoWrapAll = true
          if (autoWrapTimer !== 0) return
          autoWrapTimer = setTimeout(autoWrapSync, AUTO_WRAP_DEBOUNCE_MS)
        }

        /** Re-align every tab only when the global switch value itself changed. */
        function autoWrapOnStore() {
          const want = getSnapshot().features?.autoWrap !== false
          if (want === autoWrapLastWant) return
          autoWrapLastWant = want
          autoWrapSchedule(true)
        }

        /**
         * Watch preview tabs and their toolbar buttons for the plugin's life.
         * The observer reads only the host's own DOM and presses its button.
         * @returns the disposer removing the observer and the subscriptions.
         */
        function installAutoWrapFeature() {
          if (document.body === null) return () => {}
          autoWrapLastWant = getSnapshot().features?.autoWrap !== false
          autoWrapSchedule(true)
          const observer = new MutationObserver(mutations => {
            for (const mutation of mutations) {
              for (const node of mutation.addedNodes) {
                if (!(node instanceof Element)) continue
                if (node.matches(AUTO_WRAP_CONTROL) || node.querySelector(AUTO_WRAP_CONTROL) !== null) {
                  autoWrapSchedule()
                  return
                }
              }
            }
          })
          observer.observe(document.body, { subtree: true, childList: true })
          const offTabs = ctx.sidebarRight.openTabs.subscribe(() => autoWrapSchedule())
          const offState = subscribe(autoWrapOnStore)
          return () => {
            observer.disconnect()
            offTabs()
            offState()
            autoWrapLastWant = null
            if (autoWrapTimer !== 0) {
              clearTimeout(autoWrapTimer)
              autoWrapTimer = 0
            }
          }
        }
