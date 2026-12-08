        /**
         * The plugin's single entry in the official workspace-files header.
         * One icon opens a small menu with everything the plugin offers —
         * pin/unpin, the preview mode (only meaningful while pinned) and the
         * support dialog — so the native header stays as uncrowded as it was
         * before the plugin was installed.
         */
        /** The two preview placements the menu offers while the tree is pinned. */
        const MODE_ROWS = [
          { mode: 'tabs', labelKey: 'menu.modeTabs', icon: IconTabs, probe: 'data-files-workbench-mode-tabs' },
          { mode: 'replace', labelKey: 'menu.modeReplace', icon: IconInPlace, probe: 'data-files-workbench-mode-replace' },
        ]

        function FilesActions(props) {
          const { sessionId, t: translate } = props
          const state = useWorkbenchState()
          const key = sessionKey(sessionId)
          const pinned = state.pins[key] === true
          const mode = state.modes[key] === 'replace' ? 'replace' : 'tabs'
          const pageRef = React.useRef(null)
          const buttonRef = React.useRef(null)
          const menuRef = React.useRef(null)
          const [menu, setMenu] = React.useState(null)

          /* Opening the tree lights the pin by itself: a fixed tree with the
           * preview on the right is what this plugin is for, and a pinned
           * session reopened later gets its preview pane back. A manual unpin
           * survives until the page is opened in a fresh session. */
          React.useEffect(() => {
            if (autoPinned.has(key)) return
            autoPinned.add(key)
            if (getSnapshot().pins[key] !== true) setPinned(key, true)
            ensurePreviewPaneLater(key)
          }, [key])

          const togglePin = () => {
            if (pinned) {
              setPinned(key, false)
              cancelPreviewPaneRetry(key)
              return
            }
            setPinned(key, true)
            ensurePreviewPaneLater(key)
          }

          /* The mode is a per-session preference: editor-like tabs for most
           * work, in-place rewriting when screen space matters. */
          const chooseMode = next => setPreviewMode(key, next)

          /* A click anywhere else on the page, Escape, a scroll or a resize
           * dismisses the menu; the trigger itself is exempt so its own click
           * toggles the menu instead of closing and reopening it. */
          React.useEffect(() => {
            if (menu === null) return undefined
            const onPointerDown = event => {
              const target = event.target
              if (!(target instanceof Node)) return
              if (menuRef.current !== null && menuRef.current.contains(target)) return
              if (buttonRef.current !== null && buttonRef.current.contains(target)) return
              setMenu(null)
            }
            const onKeyDown = event => {
              if (event.key !== 'Escape') return
              event.stopPropagation()
              setMenu(null)
            }
            const dismiss = () => setMenu(null)
            document.addEventListener('pointerdown', onPointerDown, true)
            window.addEventListener('keydown', onKeyDown, true)
            window.addEventListener('resize', dismiss)
            document.addEventListener('scroll', dismiss, true)
            return () => {
              document.removeEventListener('pointerdown', onPointerDown, true)
              window.removeEventListener('keydown', onKeyDown, true)
              window.removeEventListener('resize', dismiss)
              document.removeEventListener('scroll', dismiss, true)
            }
          }, [menu])

          const MENU_WIDTH = 224
          const toggleMenu = () => {
            if (menu !== null) {
              setMenu(null)
              return
            }
            const rect = buttonRef.current?.getBoundingClientRect?.()
            if (rect === undefined || rect === null) return
            /* Four rows and one divider while pinned; the estimate only shifts
             * the menu up when it would otherwise leave the window. */
            const estimated = pinned ? 4 * 30 + 9 + 12 : 2 * 30 + 9 + 12
            const left = Math.max(8, Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - 8))
            const below = rect.bottom + 6
            const top = below + estimated > window.innerHeight - 8
              ? Math.max(8, rect.top - 6 - estimated)
              : below
            setMenu({ left, top })
          }

          /* Choosing a row performs its action but leaves the menu open: the
           * pin and the two preview-mode rows are meant to be toggled in a row,
           * and the menu already closes on outside click, Escape, scroll and
           * resize. */
          const choose = action => {
            action()
          }

          /* A pinned tree must not blink: the host page opens every file in its
           * own pane first, so its tab row would swap to the preview and back
           * while the plugin moves the tab away. Intercept the row click in the
           * page before the host sees it and open the preview directly; the
           * native path stays in charge wherever this listener is absent. */
          React.useEffect(() => {
            if (!pinned || sessionId === undefined) return undefined
            const page = pageRef.current?.closest?.('[data-files-page]')
            if (!page) return undefined
            const intercept = event => {
              if (event.defaultPrevented || event.button !== 0) return
              const target = event.target
              if (!(target instanceof Element)) return
              const row = target.closest('li[data-files-path][data-files-entry="file"]')
              if (!row || !page.contains(row)) return
              const path = row.getAttribute('data-files-path')
              const root = row.closest('[data-files-root]')?.getAttribute('data-files-root')
                ?? page.querySelector('[data-files-root]')?.getAttribute('data-files-root')
              if (!path || !root) return
              /* A modifier click asks for a new tab even in replace mode. */
              const forceTabs = event.metaKey || event.ctrlKey
              if (!openInPreviewPane(key, fileAddressOf(sessionId, root, path), { forceTabs })) return
              event.preventDefault()
              event.stopPropagation()
            }
            page.addEventListener('click', intercept, true)
            return () => page.removeEventListener('click', intercept, true)
          }, [pinned, key, sessionId])

          const trigger = h('button', {
            ref: buttonRef,
            type: 'button',
            title: translate('menu.open'),
            'aria-label': translate('menu.open'),
            'aria-haspopup': 'menu',
            'aria-expanded': menu !== null,
            'data-files-workbench-entry': '',
            'data-files-workbench-pinned': pinned ? '' : undefined,
            style: style.actionButton,
            onPointerDown: event => { event.stopPropagation() },
            onClick: event => { event.stopPropagation(); toggleMenu() },
          },
          h(IconSprite, { id: 'dsw-icon-workspace-tree-outline-regular' }),
          pinned ? h('span', {
            style: style.pinnedBadge,
            'aria-hidden': 'true',
            'data-files-workbench-pinned-badge': '',
          }) : null)

          let menuNode = null
          if (menu !== null) {
            menuNode = h('div', {
              ref: menuRef,
              role: 'menu',
              'aria-label': translate('menu.open'),
              'data-files-workbench-menu': '',
              style: { ...style.menu, left: menu.left, top: menu.top },
            },
            h(MenuItem, {
              /* A stable label plus the current status in words: the row used
               * to swap between "Pin…" and "Unpin", which made it hard to tell
               * which state the tree was in. */
              label: translate('menu.pin'),
              icon: h(IconPin, { pinned }),
              checked: pinned,
              state: pinned ? translate('menu.pinned') : translate('menu.unpinned'),
              probe: 'data-files-workbench-pin',
              onClick: () => choose(togglePin),
            }),
            /* The preview-mode choices sit directly under the pin, still in the
             * first group: they only matter while the tree is pinned. */
            pinned ? MODE_ROWS.map(row => h(MenuItem, {
              key: row.mode,
              label: translate(row.labelKey),
              icon: h(row.icon),
              checked: mode === row.mode,
              probe: row.probe,
              onClick: () => choose(() => chooseMode(row.mode)),
            })) : null,
            h('div', { style: style.menuDivider, role: 'separator' }),
            h(MenuItem, {
              label: translate('support.open'),
              icon: h(IconHeart),
              checked: false,
              probe: 'data-files-workbench-support',
              onClick: () => choose(() => setSupportOpen(true)),
            }))
          }

          return h(React.Fragment, null,
            h('span', { ref: pageRef, style: style.actions, 'data-files-workbench-actions': '' }, trigger),
            menuNode)
        }
