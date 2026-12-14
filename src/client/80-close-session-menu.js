        /* ------------------------------------------- tab menu: close all (DOC-15) */

        /** The store selected copy for this feature's tab-menu labels. */
        function closeAllText(key, vars) {
          return ctx.locale.bind(CLOSE_ALL_NS)(key, vars)
        }

        /**
         * Close every tab of the pane the reader right-clicked. The host's
         * `menuTabs` reports `all` as the other closeable tabs in that pane;
         * the anchor itself is added when it is closeable. Tabs in the other
         * pane (tree/guide) are deliberately out of scope, and the anchor is
         * closed last so `menuTabs` stays valid while the others close.
         */
        async function closeAllTabsInPane(sessionId, paneId, anchorTabId) {
          const sidebar = ctx.sidebarRight
          if (sidebar === undefined || typeof sidebar.menuTabs !== 'function') return
          const readMenu = () => {
            try { return sidebar.menuTabs(sessionId, paneId, anchorTabId) }
            catch (_error) { return { all: [], right: [], close: false } }
          }
          const menu = readMenu()
          if (menu.close !== true) return
          const ids = closeAllPaneTabIds(menu, anchorTabId)
          if (ids.length === 0) return
          const kinds = new Map()
          try {
            for (const tab of sidebar.tabsIn(sessionId)) kinds.set(tab.id, tab.kind)
          } catch (_error) { /* kinds only refine the close order */ }
          const records = ids.map(id => ({ tabId: id, kind: kinds.get(id) }))
          const ordered = closeAllCloseOrder(records)
          /* Keep the anchor until last: once it disappears, menuTabs no longer
           * validates the pane and the remaining ids would be rejected. */
          const anchorIndex = ordered.findIndex(record => record.tabId === anchorTabId)
          if (anchorIndex >= 0) ordered.push(ordered.splice(anchorIndex, 1)[0])
          let failed = 0
          for (const record of ordered) {
            let allowed
            try {
              const current = readMenu()
              allowed = new Set([
                ...(current.close === true ? [anchorTabId] : []),
                ...current.all,
              ])
            } catch (_error) {
              allowed = undefined
            }
            if (allowed !== undefined && !allowed.has(record.tabId)) continue
            try {
              if (typeof sidebar.closeIn === 'function') {
                sidebar.closeIn(sessionId, record.tabId)
              } else if (sidebar.mounted.getSnapshot() === sessionId && typeof sidebar.close === 'function') {
                sidebar.close(record.tabId)
              } else {
                failed += 1
              }
            } catch (_error) {
              failed += 1
            }
            await Promise.resolve()
          }
          if (failed > 0) throw new Error(navMenuText('closeAllTabsFailed'))
        }

        /**
         * Register the tab context menu contribution while the feature switch is
         * on. The host and this plugin both register providers for target `tab`;
         * the menu registry flattens them in order, so order 110 places this item
         * after the host's close/close-others/close-right rows.
         */
        function installCloseAllMenu() {
          let dispose
          const sync = () => {
            const enabled = getSnapshot().features?.closeAllMenu !== false
            if (enabled && dispose === undefined) {
              dispose = ctx.contextMenus.register({
                id: 'dsh-files-workbench/close-all-tabs',
                target: 'tab',
                order: 110,
                resolve: target => {
                  if (typeof ctx.sidebarRight.menuTabs !== 'function') return []
                  let pane
                  try {
                    pane = ctx.sidebarRight.menuTabs(target.sessionId, target.paneId, target.tab.id)
                  } catch (_error) {
                    pane = { all: [], right: [], close: false }
                  }
                  const ids = closeAllPaneTabIds(pane, target.tab.id)
                  return [{
                    id: 'close-all',
                    label: navMenuText('closeAllTabs'),
                    disabled: pane.close !== true || ids.length === 0,
                    failureLabel: navMenuText('closeAllTabsFailed'),
                    run: () => closeAllTabsInPane(target.sessionId, target.paneId, target.tab.id),
                  }]
                },
              })
            } else if (!enabled && dispose !== undefined) {
              const off = dispose
              dispose = undefined
              off()
            }
          }
          const off = subscribe(sync)
          sync()
          return () => {
            off()
            if (dispose !== undefined) {
              const release = dispose
              dispose = undefined
              release()
            }
          }
        }
