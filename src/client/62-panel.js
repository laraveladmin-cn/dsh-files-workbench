        /* ------------------------------------------------ native panel helpers */

        function openTabIds(sidebar) {
          return new Set(sidebar.openTabs.getSnapshot().map(tab => tab.tabId))
        }

        /** Close a tab the plugin opened, tolerating a host that closed it first. */
        function safeClose(sidebar, tabId) {
          try { sidebar.close(tabId) } catch (_error) { /* already closed */ }
        }

        /** Panes the host has drawn in the docked sidebar, as DOM ids. */
        function drawnDockPanes() {
          const panes = []
          for (const node of document.querySelectorAll('[data-dockkit-pane][data-dockkit-column]')) {
            const id = node.getAttribute('data-dockkit-pane')
            if (id === null || node.getClientRects().length === 0) continue
            panes.push({ id, node })
          }
          return panes
        }

        /**
         * The preview pane this session remembers, but only while the host still
         * draws it beside the tree. A reload restores the two-pane layout with
         * ids that need not match the ones a previous run remembered, and a
         * merged split leaves the remembered id pointing at nothing: both must
         * read as "no preview pane" so adopt/split can run instead.
         */
        function rememberedPreviewPane(key) {
          const preview = paneNodeOf(getSnapshot().previews[key]?.paneId)
          if (preview === undefined) return undefined
          const tree = treePaneNode()
          return tree !== undefined && preview === tree ? undefined : preview
        }

        /**
         * The host persists the two-pane layout across reloads, so a reloaded
         * window can already show the preview pane while this map starts empty.
         * Splitting again is impossible then (the sidebar allows two panes), so
         * adopt the drawn pane that is not holding the tree instead.
         */
        function adoptPreviewPane(key) {
          const page = document.querySelector('[data-files-page]')
          if (page === null) return undefined
          const drawn = drawnDockPanes()
          const treeId = page.closest('[data-dockkit-pane]')?.getAttribute('data-dockkit-pane')
          if (!drawn.some(pane => pane.id === treeId)) return undefined
          const others = drawn.filter(pane => pane.id !== treeId)
          if (others.length !== 1) return undefined
          const target = others[0]
          const tabs = ctx.sidebarRight.openTabs.getSnapshot()
          const tabIds = [...target.node.querySelectorAll('[role="tab"][data-dockkit-tab]')]
            .map(tab => tab.getAttribute('data-dockkit-tab'))
            .filter(id => id !== null)
          const opened = tabIds.filter(id => {
            const tab = tabs.find(entry => entry.tabId === id)
            return tab !== undefined && String(tab.contentId).startsWith('dsh-resource://')
          })
          const active = target.node.querySelector('[role="tab"][aria-selected="true"][data-dockkit-tab]')
          const activeId = active === null ? opened[opened.length - 1] : active.getAttribute('data-dockkit-tab')
          rememberPreview(key, { paneId: target.id, tabId: activeId, seedTabId: undefined, opened })
          /* The host restores a two-pane layout without its dragged width, so
           * an adopted split gets the remembered width back too. */
          restoreSplitRatioLater(key)
          return target.id
        }

        /**
         * Split the active pane once and remember the new preview pane (plus the
         * seed page tab the split leaves in it, so the first preview replaces it).
         */
        function ensurePreviewPane(key) {
          const known = getSnapshot().previews[key]
          if (known !== undefined && known.paneId !== undefined) {
            if (rememberedPreviewPane(key) !== undefined) return known.paneId
            /* The remembered pane is no longer drawn (a reload reused different
             * ids, or the split was merged): forget it and adopt/split again. */
            rememberPreview(key, {})
          }
          const adopted = adoptPreviewPane(key)
          if (adopted !== undefined) return adopted
          const sidebar = ctx.sidebarRight
          const before = openTabIds(sidebar)
          let paneId
          try {
            paneId = sidebar.split()
          } catch (_error) {
            paneId = undefined
          }
          if (paneId === undefined) return undefined
          const seeded = sidebar.openTabs.getSnapshot().filter(tab => !before.has(tab.tabId))
          const seedTabId = seeded.length === 1 ? seeded[0].tabId : undefined
          /* The seed page the split leaves behind is the one tab the first
           * preview is welcome to take over, in either preview mode. */
          rememberPreview(key, { paneId, tabId: seedTabId, seedTabId, opened: [] })
          restoreSplitRatioLater(key)
          return paneId
        }

        /* Retries kept for sessions whose files page mounts before the host has
         * measured the sidebar. `split()` answers `undefined` until it has, and
         * a later split is all that is missing to get the fixed-tree layout. */
        const previewRetries = new Map()

        function ensurePreviewPaneLater(key) {
          if (previewRetries.has(key)) return
          let attempt = 0
          const step = () => {
            previewRetries.delete(key)
            if (closeAllActive) return
            if (getSnapshot().pins[key] !== true) return
            if (rememberedPreviewPane(key) !== undefined) return
            if (ensurePreviewPane(key) !== undefined) return
            attempt += 1
            if (attempt > 12) return
            previewRetries.set(key, setTimeout(step, 250))
          }
          step()
        }

        function cancelPreviewPaneRetry(key) {
          const timer = previewRetries.get(key)
          if (timer === undefined) return
          clearTimeout(timer)
          previewRetries.delete(key)
        }

        /** Drop every pending split retry before a bulk close starts. */
        function cancelAllPreviewPaneRetries() {
          for (const timer of previewRetries.values()) clearTimeout(timer)
          previewRetries.clear()
        }

        /**
         * Which tab the next preview takes over, if any:
         * - in `replace` mode the pane keeps rewriting its one preview tab;
         * - in `tabs` mode only the seed page a split left behind gives way,
         *   every following file opens its own tab.
         * `forceTabs` mirrors an editor's modifier click: a new tab even when
         * the pane is currently in replace mode.
         */
        function replaceTabFor(key, sidebar, sourceTabId, forceTabs) {
          const known = getSnapshot().previews[key] ?? {}
          const alive = openTabIds(sidebar)
          if (forceTabs !== true && previewModeOf(key) === 'replace') {
            return known.tabId !== undefined && known.tabId !== sourceTabId && alive.has(known.tabId)
              ? known.tabId
              : undefined
          }
          const seed = known.seedTabId
          return seed !== undefined && seed === known.tabId && seed !== sourceTabId && alive.has(seed)
            ? seed
            : undefined
        }

        /** A file this plugin already opened in the preview pane: focus it. */
        function openPreviewTabOf(key, sidebar, address, sourceTabId) {
          const known = getSnapshot().previews[key] ?? {}
          const alive = openTabIds(sidebar)
          const opened = Array.isArray(known.opened) ? known.opened : []
          const segmentedEnabled = getSnapshot().features?.segmentedPreview !== false
          const matches = sidebar.openTabs.getSnapshot().filter(tab => tab.sessionId === key
            && tab.contentId === address
            && tab.tabId !== sourceTabId
            && opened.includes(tab.tabId)
            && alive.has(tab.tabId)
            /* With the switch off, the fallback tab must not shadow the host
             * preview a normal click should now open again. */
            && (segmentedEnabled || tab.kind !== LARGE_PREVIEW_KIND))
          /* When both the host's error tab and the fallback are open, the
           * fallback is the view the reader asked for. */
          return matches.find(tab => tab.kind === LARGE_PREVIEW_KIND) ?? matches[0]
        }

        function rememberOpenedTab(key, entry, alive, tabId) {
          const opened = (Array.isArray(entry.opened) ? entry.opened : [])
            .filter(id => alive.has(id) && id !== tabId)
          return { ...entry, tabId, seedTabId: undefined, opened: [...opened, tabId].slice(-64) }
        }

        /**
         * Whether a sidebar open leaves the pane choice to the host: no pane, no
         * tab replacement, no preferred split, no floating destination. The chat
         * renders assistant file links through exactly that call, so this is the
         * shape the plugin can claim before the host draws a tab in the tree pane.
         */
        function plainSidebarOpen(options) {
          if (options === undefined) return true
          return options.paneId === undefined
            && options.replaceTab === undefined
            && options.preferNewPane !== true
            && options.destination === undefined
        }

        /**
         * Whether a page open leaves the pane choice to the host: no pane, no
         * tab replacement, no preferred split. The chat renders assistant HTTP(S)
         * links through exactly that call (`openTab('browser', { params: { url } })`),
         * so this is the shape the plugin can claim before the host draws the
         * browser tab in the tree's own pane.
         */
        function plainTabOpen(options) {
          if (options === undefined) return false
          return options.paneId === undefined
            && options.replaceTab === undefined
            && options.preferNewPane !== true
        }

        /** Forward navigation params (e.g. a line number) to the host preview. */
        function paramsOf(options) {
          return options !== undefined && options.params !== undefined ? { params: options.params } : {}
        }

        /**
         * The native workspace-files page opens a file through the host itself.
         * When the pin is lit, move that freshly opened preview into the split
         * pane on the right and drop the duplicate from the tree's pane. How the
         * preview pane treats the previous file follows the preview mode.
         */
        function routePreview(key, sourceTab) {
          const sidebar = ctx.sidebarRight
          const address = sourceTab.contentId
          rememberSplitRatio(key)
          for (let attempt = 0; attempt < 2; attempt += 1) {
            const known = getSnapshot().previews[key] ?? {}
            const alive = openTabIds(sidebar)
            const paneId = rememberedPreviewPane(key) !== undefined ? known.paneId : ensurePreviewPane(key)
            if (paneId === undefined) return
            /* The same file is already open in the preview pane: bring that tab
             * forward (tabbed mode) instead of stacking a duplicate. */
            const existing = openPreviewTabOf(key, sidebar, address, sourceTab.tabId)
            if (existing !== undefined) {
              try { sidebar.focus(existing.tabId) } catch (_error) { /* gone */ }
              rememberPreview(key, rememberOpenedTab(key, known, alive, existing.tabId))
              setTimeout(() => {
                safeClose(sidebar, sourceTab.tabId)
              }, 0)
              return
            }
            const replaceTab = replaceTabFor(key, sidebar, sourceTab.tabId, false)
            /* `revealIfOpened: false` is what lets the pane take a second tab for
             * the same file: with the default the host would only reveal the copy
             * the workspace-files page just opened for itself. */
            routedAt.set(address, Date.now())
            try {
              sidebar.openResource(address, replaceTab === undefined
                ? { paneId, revealIfOpened: false }
                : { paneId, replaceTab, revealIfOpened: false })
            } catch (_error) {
              /* The remembered pane is gone (the split was closed): forget it and
               * try once more; a second failure leaves the file with the host. */
              rememberPreview(key, {})
              continue
            }
            const opened = sidebar.openTabs.getSnapshot().find(tab => !alive.has(tab.tabId) && tab.contentId === address)
            if (opened === undefined) {
              rememberPreview(key, { paneId })
              return
            }
            rememberPreview(key, rememberOpenedTab(key, { ...known, paneId }, alive, opened.tabId))
            /* The host's own copy is closed one tick later: closing it inside the
             * inventory notification makes the sidebar render a tab that is no
             * longer committed. */
            setTimeout(() => {
              safeClose(sidebar, sourceTab.tabId)
            }, 0)
            return
          }
        }

        /**
         * The pinned click path: open the file straight into the remembered
         * preview pane, without letting the host first create a copy in the
         * tree's own pane. `options.forceTabs` opens a new tab even in replace
         * mode (a modifier click). Returns false when the split cannot be made,
         * so the caller can hand the click back to the host untouched.
         */
        function openInPreviewPane(key, address, options) {
          const forceTabs = options !== undefined && options.forceTabs === true
          const sidebar = ctx.sidebarRight
          rememberSplitRatio(key)
          let known = getSnapshot().previews[key] ?? {}
          /* A reloaded host may restore the two panes with ids other than the
           * ones this session remembered: drop the dead pointer first, then let
           * adopt (already drawn) or split (not drawn) take over. */
          if (known.paneId !== undefined && rememberedPreviewPane(key) === undefined) {
            rememberPreview(key, {})
            known = {}
          }
          /* A restored two-pane layout has the preview pane already drawn but
           * missing from this session's map: adopt it instead of trying to
           * split a third pane the sidebar does not allow. */
          if (known.paneId === undefined && adoptPreviewPane(key) !== undefined) {
            known = getSnapshot().previews[key] ?? known
          }
          if (known.paneId !== undefined) {
            const alive = openTabIds(sidebar)
            const existing = openPreviewTabOf(key, sidebar, address, undefined)
            if (existing !== undefined) {
              if (options !== undefined && options.params !== undefined) {
                /* A line-number link for an already-open file: deliver the new
                 * navigation params instead of only raising the existing tab. */
                try {
                  sidebar.openResource(address, { paneId: known.paneId, revealIfOpened: true, params: options.params })
                } catch (_error) {
                  try { sidebar.focus(existing.tabId) } catch (_error2) { /* gone */ }
                }
              } else {
                try { sidebar.focus(existing.tabId) } catch (_error) { /* gone */ }
              }
              rememberPreview(key, rememberOpenedTab(key, known, alive, existing.tabId))
              restoreSplitRatioLater(key)
              return true
            }
            const replaceTab = replaceTabFor(key, sidebar, undefined, forceTabs)
            routedAt.set(address, Date.now())
            try {
              sidebar.openResource(address, replaceTab === undefined
                ? { paneId: known.paneId, revealIfOpened: false, ...paramsOf(options) }
                : { paneId: known.paneId, replaceTab, revealIfOpened: false, ...paramsOf(options) })
            } catch (_error) {
              /* The remembered pane is gone: forget it and split a fresh one. */
              rememberPreview(key, {})
            }
            if (getSnapshot().previews[key]?.paneId !== undefined) {
              const opened = sidebar.openTabs.getSnapshot().find(tab => !alive.has(tab.tabId) && tab.contentId === address)
              rememberPreview(key, opened === undefined
                ? { paneId: known.paneId, tabId: replaceTab, seedTabId: undefined, opened: Array.isArray(known.opened) ? known.opened : [] }
                : rememberOpenedTab(key, { ...known, paneId: known.paneId }, alive, opened.tabId))
              restoreSplitRatioLater(key)
              return true
            }
          }
          /* No preview pane yet: split once and drop the seed page tab after the
           * host has published it, so the new pane ends up with the preview only.
           * Closing it before the preview lands would merge the empty pane away. */
          const before = openTabIds(sidebar)
          let paneId
          try {
            paneId = sidebar.split()
          } catch (_error) {
            paneId = undefined
          }
          if (paneId === undefined) return false
          routedAt.set(address, Date.now())
          try {
            sidebar.openResource(address, { paneId, revealIfOpened: false, ...paramsOf(options) })
          } catch (_error) {
            rememberPreview(key, {})
            return false
          }
          rememberPreview(key, { paneId, tabId: undefined, seedTabId: undefined, opened: [] })
          restoreSplitRatioLater(key)
          setTimeout(() => {
            const added = sidebar.openTabs.getSnapshot().filter(tab => !before.has(tab.tabId))
            const preview = added.find(tab => tab.contentId === address)
            for (const tab of added) {
              if (tab.tabId === preview?.tabId) continue
              if (String(tab.contentId).startsWith('dsh-resource://')) continue
              safeClose(sidebar, tab.tabId)
            }
            if (preview !== undefined) {
              const now = getSnapshot().previews[key] ?? {}
              const alive = openTabIds(sidebar)
              rememberPreview(key, rememberOpenedTab(key, { ...now, paneId }, alive, preview.tabId))
            }
          }, 0)
          return true
        }
