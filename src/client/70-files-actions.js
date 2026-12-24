        /**
         * The plugin's single entry in the official workspace-files header.
         * One icon opens a small menu with everything the plugin offers —
         * pin/unpin, the preview mode (only meaningful while pinned), the
         * tree's hidden entries and the support dialog — so the native header
         * stays as uncrowded as it was before the plugin was installed.
         */
        /** The two preview placements the menu offers while the tree is pinned. */
        const MODE_ROWS = [
          { mode: 'tabs', labelKey: 'menu.modeTabs', icon: IconTabs, probe: 'data-files-workbench-mode-tabs' },
          { mode: 'replace', labelKey: 'menu.modeReplace', icon: IconInPlace, probe: 'data-files-workbench-mode-replace' },
        ]

        /* Hidden entries are a property of the host's own tree, not a second
         * listing: the host draws a control for them in its search bar and
         * keeps the choice among the workspace's file-search preferences. The
         * menu row forwards to that control instead of storing a copy, so the
         * tree, the host's switch and this row can never disagree — and the
         * choice survives a reload exactly where the host keeps it. */

        /** Where the host files one workspace's tree-search preferences. */
        const HOST_SEARCH_KEY = 'dsh.sidebar-files.workspace-search.v1'
        /** The host's own hidden-entry switch, drawn only while its search bar is open. */
        const HOST_HIDDEN_SWITCH = '[data-files-show-hidden]'
        /** The native header control that opens that search bar. */
        const HOST_SEARCH_TOGGLE = '[data-files-search-toggle]'
        /** The native files page an action of this slot renders in. */
        const HOST_FILES_PAGE = '[data-files-page]'

        /**
         * The key the host stores one workspace's preferences under: its root
         * without trailing separators, except the separator that makes a
         * filesystem root (`/`, `C:\`, `C:/`).
         */
        function hostWorkspaceKey(cwd) {
          const root = String(cwd)
          const trimmed = root.replace(/[/\\]+$/, '')
          if (trimmed === '') return root.slice(0, 1)
          if (/^[A-Za-z]:$/.test(trimmed) && root.length > trimmed.length) return root.slice(0, 3)
          return trimmed
        }

        /**
         * The host's stored hidden-entry choice for one workspace. The host
         * draws its switch only while the search bar is open, so a closed bar
         * would otherwise hide the current choice from the menu.
         */
        function storedShowHidden(cwd) {
          if (typeof cwd !== 'string') return false
          try {
            const stored = JSON.parse(localStorage.getItem(HOST_SEARCH_KEY) ?? 'null')
            if (stored === null || typeof stored !== 'object' || Array.isArray(stored)) return false
            const entry = stored[hostWorkspaceKey(cwd)]
            return entry !== null && typeof entry === 'object' && entry.showHidden === true
          } catch (_error) {
            return false
          }
        }

        /** The native files page an element of this plugin renders in, if any. */
        function hostFilesPageOf(node) {
          if (node === null || node === undefined || typeof node.closest !== 'function') return undefined
          return node.closest(HOST_FILES_PAGE) ?? undefined
        }

        /**
         * The host's live hidden-entry choice, or `undefined` while the search
         * bar (and with it the host's switch) is not drawn.
         */
        function hostShowHidden(page) {
          if (page === undefined) return undefined
          const button = page.querySelector(HOST_HIDDEN_SWITCH)
          if (button === null || button === undefined) return undefined
          return button.getAttribute('aria-pressed') === 'true'
        }

        function FilesActions(props) {
          const { sessionId, absolutePath, t: translate } = props
          const state = useWorkbenchState()
          const key = sessionKey(sessionId)
          const pinned = state.pins[key] === true
          const mode = state.modes[key] === 'replace' ? 'replace' : 'tabs'
          const pageRef = React.useRef(null)
          const buttonRef = React.useRef(null)
          const menuRef = React.useRef(null)
          const [menu, setMenu] = React.useState(null)
          /* The cross-session cleanup row shows all open right-sidebar tabs;
           * it is computed when the menu opens so the header does not subscribe
           * to every tab change. */
          const [closeAllStats, setCloseAllStats] = React.useState({ sessions: 0, tabs: 0 })
          /* The command row's state text stays live while the menu is open:
           * tabs can be closed in a split pane without reopening the menu. */
          React.useEffect(() => {
            if (menu === null) return undefined
            const read = () => {
              try {
                const stats = closeAllInventoryStats(ctx.sidebarRight.openTabs.getSnapshot())
                setCloseAllStats({ sessions: stats.sessions, tabs: stats.tabs })
              } catch (_error) {
                setCloseAllStats({ sessions: 0, tabs: 0 })
              }
            }
            read()
            let off
            try { off = ctx.sidebarRight.openTabs.subscribe(read) } catch (_error) { off = undefined }
            return () => { if (typeof off === 'function') off() }
          }, [menu])
          /* Whether the host tree currently draws hidden entries; only read
           * while the menu is open, and always from the host's own switch. */
          const [showHidden, setShowHidden] = React.useState(false)

          /* Opening the tree lights the pin by itself: a fixed tree with the
           * preview on the right is what this plugin is for, and a pinned
           * session reopened later gets its preview pane back. A manual unpin
           * survives until the page is opened in a fresh session. */
          React.useEffect(() => {
            if (closeAllActive) return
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

          /* Forward the hidden-entry choice to the host's own switch. The
           * switch only exists while the host's search bar is open, so a
           * closed bar is opened for that one press and closed again right
           * away: the tree's layout stays exactly as the user left it, and
           * the host keeps the only copy of the choice (per workspace). */
          const toggleShowHidden = () => {
            const page = hostFilesPageOf(pageRef.current)
            if (page === undefined) return
            let openedBar = false
            let pressed = false
            const press = () => {
              const button = page.querySelector(HOST_HIDDEN_SWITCH)
              if (button === null || button === undefined) return false
              button.click()
              pressed = true
              return true
            }
            const settle = () => {
              /* The host commits the new choice when its switch is pressed, so
               * re-read what it stored for this workspace rather than the
               * switch's `aria-pressed`, which React has not repainted yet; a
               * press that never happened leaves the row as it was. */
              if (pressed) {
                if (typeof absolutePath === 'string') setShowHidden(storedShowHidden(absolutePath))
                else setShowHidden(!showHidden)
              }
              if (openedBar) {
                openedBar = false
                page.querySelector(HOST_SEARCH_TOGGLE)?.click()
              }
              buttonRef.current?.focus?.()
            }
            if (press()) {
              settle()
              return
            }
            const opener = page.querySelector(HOST_SEARCH_TOGGLE)
            if (opener === null || opener === undefined) return
            /* A bar that is already open without a switch is not this row's to
             * drive: leave the tree alone instead of toggling a foreign bar. */
            if (opener.getAttribute('aria-expanded') === 'true') return
            opener.click()
            openedBar = true
            if (press()) {
              settle()
              return
            }
            /* The bar mounts on the host's next commit: press its switch then,
             * and give up quietly on a host that never draws one. */
            let frames = 0
            const awaitSwitch = () => {
              if (press()) {
                settle()
                return
              }
              frames += 1
              if (frames > 4) {
                settle()
                return
              }
              requestAnimationFrame(awaitSwitch)
            }
            requestAnimationFrame(awaitSwitch)
          }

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

          const MENU_WIDTH = 280
          const toggleMenu = () => {
            if (menu !== null) {
              setMenu(null)
              return
            }
            const rect = buttonRef.current?.getBoundingClientRect?.()
            if (rect === undefined || rect === null) return
            /* One row per entry, a hairline per divider, and the panel padding:
             * pinned 19 rows (pin, two modes, hidden entries, thirteen switches,
             * the cleanup command, support) or unpinned 17 (no mode rows). The
             * estimate only shifts the menu up when it would leave the window. */
            const estimated = pinned ? 20 * 30 + 2 * 9 + 12 : 18 * 30 + 2 * 9 + 12
            /* Right-align the popover with its trigger, like the host menus.
             * Aligning by a fixed left would leave a gap when the Chinese
             * labels make the panel narrower than its English cap. The menu is
             * portaled to document.body, so the split pane cannot clip it; the
             * edge clamp keeps it inside the window when the trigger is at the
             * far left instead. */
            const anchored = rect.right - MENU_WIDTH >= 8
              ? { right: Math.max(8, window.innerWidth - rect.right), left: 'auto' }
              : { left: 8, right: 'auto' }
            const below = rect.bottom + 6
            const top = below + estimated > window.innerHeight - 8
              ? Math.max(8, rect.top - 6 - estimated)
              : below
            /* The host owns the hidden-entry choice, so the row starts from
             * what the host draws or, while its switch is unmounted, from what
             * the host stored for this workspace. */
            const page = hostFilesPageOf(pageRef.current)
            const live = hostShowHidden(page)
            setShowHidden(live === undefined ? storedShowHidden(absolutePath) : live)
            try {
              const stats = closeAllInventoryStats(ctx.sidebarRight.openTabs.getSnapshot())
              setCloseAllStats({ sessions: stats.sessions, tabs: stats.tabs })
            } catch (_error) {
              setCloseAllStats({ sessions: 0, tabs: 0 })
            }
            setMenu({ ...anchored, top })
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
              /* Claim the row before resolving: the Host must not open the raw
               * symlink address in parallel while we look for the real target. */
              event.preventDefault()
              event.stopPropagation()
              /* A modifier click asks for a new tab even in replace mode. */
              const forceTabs = event.metaKey || event.ctrlKey
              const address = fileAddressOf(sessionId, root, path)
              void navResolveFileAddress(address).then(outcome => {
                if (outcome.code === 'broken-symlink') {
                  navShowToast(navSymlinkNotice(outcome.target))
                  return
                }
                if (!openInPreviewPane(key, outcome.address, { forceTabs })) {
                  try { ctx.sidebarRight.openResource(outcome.address) } catch (_error) { /* the host decides */ }
                }
              }).catch(() => {
                try { ctx.sidebarRight.openResource(address) } catch (_error) { /* the host decides */ }
              })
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
              style: { ...style.menu, left: menu.left, right: menu.right, top: menu.top },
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
            /* The tree's own visibility choice, in the same group as the
             * preview placement rows: it changes what the tree lists, so it
             * applies whether or not the tree is pinned. */
            h(MenuItem, {
              label: translate('menu.showHidden'),
              icon: h(showHidden ? IconEye : IconEyeOff),
              checked: showHidden,
              probe: 'data-files-workbench-show-hidden',
              onClick: () => choose(toggleShowHidden),
            }),
            /* Preview feature switches: each turns off the plugin's own control
             * for a capability the host or another plugin may provide too. The
             * choice is global to the profile and persists. */
            h('div', { style: style.menuDivider, role: 'separator' }),
            h(MenuItem, {
              label: navMenuText('copyPath'),
              icon: h(IconCopy),
              checked: state.features.copyPath !== false,
              probe: 'data-files-workbench-toggle-copy-path',
              onClick: () => choose(() => setFeature('copyPath', state.features.copyPath === false)),
            }),
            h(MenuItem, {
              label: navMenuText('locate'),
              icon: h(IconLocate),
              checked: state.features.locate !== false,
              probe: 'data-files-workbench-toggle-locate',
              onClick: () => choose(() => setFeature('locate', state.features.locate === false)),
            }),
            h(MenuItem, {
              label: navMenuText('navigation'),
              icon: h(IconCode),
              checked: state.features.navigation !== false,
              probe: 'data-files-workbench-toggle-navigation',
              onClick: () => choose(() => setFeature('navigation', state.features.navigation === false)),
            }),
            h(MenuItem, {
              label: navMenuText('selectionMenu'),
              icon: h(IconCursor),
              checked: state.features.selectionMenu !== false,
              probe: 'data-files-workbench-toggle-selection-menu',
              onClick: () => choose(() => setFeature('selectionMenu', state.features.selectionMenu === false)),
            }),
            h(MenuItem, {
              label: navMenuText('addToChat'),
              icon: h(IconChat),
              checked: state.features.addToChat !== false,
              probe: 'data-files-workbench-toggle-add-to-chat',
              onClick: () => choose(() => setFeature('addToChat', state.features.addToChat === false)),
            }),
            h(MenuItem, {
              label: navMenuText('symlinks'),
              icon: h(IconLink),
              checked: state.features.symlinks !== false,
              probe: 'data-files-workbench-toggle-symlinks',
              onClick: () => choose(() => setFeature('symlinks', state.features.symlinks === false)),
            }),
            h(MenuItem, {
              label: largeText('menuToggle'),
              icon: h(IconSegment),
              checked: state.features.segmentedPreview !== false,
              probe: 'data-files-workbench-toggle-segmented',
              onClick: () => choose(() => setFeature('segmentedPreview', state.features.segmentedPreview === false)),
            }),
            h(MenuItem, {
              label: searchText('menuToggle'),
              icon: h(IconSearch),
              checked: state.features.previewSearch !== false,
              probe: 'data-files-workbench-toggle-preview-search',
              onClick: () => choose(() => setFeature('previewSearch', state.features.previewSearch === false)),
            }),
            h(MenuItem, {
              label: navMenuText('hotReload'),
              icon: h(IconRefresh),
              checked: state.features.hotReload !== false,
              probe: 'data-files-workbench-toggle-hot-reload',
              onClick: () => choose(() => setFeature('hotReload', state.features.hotReload === false)),
            }),
            h(MenuItem, {
              label: navMenuText('closeAllTabsSwitch'),
              icon: h(IconCloseAll),
              checked: state.features.closeAllMenu !== false,
              probe: 'data-files-workbench-toggle-close-all-menu',
              onClick: () => choose(() => setFeature('closeAllMenu', state.features.closeAllMenu === false)),
            }),
            h(MenuItem, {
              label: codeFoldText('menuToggle'),
              icon: h(IconCode),
              checked: state.features.codeFolding !== false,
              probe: 'data-files-workbench-toggle-code-folding',
              onClick: () => choose(() => setFeature('codeFolding', state.features.codeFolding === false)),
            }),
            h(MenuItem, {
              label: jsonPreviewText('menuToggle'),
              icon: h(IconCode),
              checked: state.features.jsonPreview !== false,
              probe: 'data-files-workbench-toggle-json-preview',
              onClick: () => choose(() => setFeature('jsonPreview', state.features.jsonPreview === false)),
            }),
            h(MenuItem, {
              label: navMenuText('autoWrap'),
              icon: h(IconWrap),
              checked: state.features.autoWrap !== false,
              probe: 'data-files-workbench-toggle-auto-wrap',
              onClick: () => choose(() => setFeature('autoWrap', state.features.autoWrap === false)),
            }),
            h(MenuItem, {
              label: docEditText('autoSave'),
              icon: h(IconSave),
              checked: state.features.autoSave !== false,
              probe: 'data-files-workbench-toggle-auto-save',
              onClick: () => choose(() => setFeature('autoSave', state.features.autoSave === false)),
            }),
            h(MenuItem, {
              label: docEditText('ideEdit'),
              icon: h(IconCode),
              checked: state.features.ideEdit === true,
              probe: 'data-files-workbench-toggle-ide-edit',
              onClick: () => choose(() => setFeature('ideEdit', state.features.ideEdit !== true)),
            }),
            h(MenuItem, {
              label: docEditText('pathEdit'),
              icon: h(IconLink),
              checked: state.features.pathEdit !== false,
              probe: 'data-files-workbench-toggle-path-edit',
              onClick: () => choose(() => setFeature('pathEdit', state.features.pathEdit === false)),
            }),
            h(MenuItem, {
              label: configPreviewText('menuToggle'),
              icon: h(IconCode),
              checked: state.features.configHighlight !== false,
              probe: 'data-files-workbench-toggle-config-highlight',
              onClick: () => choose(() => setFeature('configHighlight', state.features.configHighlight === false)),
            }),
            h(MenuItem, {
              label: fileOpsText('menuToggle'),
              icon: h(IconManage),
              checked: state.features.fileManagement !== false,
              probe: 'data-files-workbench-toggle-file-management',
              onClick: () => choose(() => setFeature('fileManagement', state.features.fileManagement === false)),
            }),
            h('div', { style: style.menuDivider, role: 'separator' }),
            h(MenuItem, {
              command: true,
              label: closeAllText('menu'),
              title: closeAllText('menuHint'),
              icon: h(IconCloseAll),
              state: closeAllStats.tabs === 0
                ? closeAllText('none')
                : h('span', {
                  style: { display: 'inline-flex', alignItems: 'center', gap: 4 },
                  role: 'img',
                  'aria-label': closeAllText('count', { sessions: closeAllStats.sessions, tabs: closeAllStats.tabs }),
                  title: closeAllText('count', { sessions: closeAllStats.sessions, tabs: closeAllStats.tabs }),
                },
                h(IconTabs, { size: 12 }),
                h('span', null, String(closeAllStats.tabs))),
              disabled: closeAllStats.tabs === 0,
              probe: 'data-files-workbench-close-all',
              stateProbe: 'data-files-workbench-close-all-count',
              onClick: () => { setMenu(null); openCloseAll(sessionId) },
            }),
            h(MenuItem, {
              label: translate('support.open'),
              icon: h(IconHeart),
              checked: false,
              probe: 'data-files-workbench-support',
              /* The portaled menu paints above shell.overlay; close it before
               * the support dialog opens or it would float over the modal. */
              onClick: () => { setMenu(null); setSupportOpen(true) },
            }))
          }

          return h(React.Fragment, null,
            h('span', { ref: pageRef, style: style.actions, 'data-files-workbench-actions': '' }, trigger),
            menuNode === null ? null : ReactDOM.createPortal(menuNode, document.body))
        }
