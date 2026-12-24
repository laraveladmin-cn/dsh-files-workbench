        /* ------------------------------------------------------------ registration */

        // The DSH locale service owns the active interface language. Locales the
        // client does not ship (everything but zh/en/ja/es/fr/de/ru/pt) are added
        // to the shared catalog first; every dictionary registers in one call so
        // `t` resolves the active locale and falls back to English per key.
        ctx.effect(() => {
          const disposers = []
          for (const definition of LOCALE_DEFS) {
            if (definition.builtin) continue
            try {
              disposers.push(ctx.locale.addLanguage({
                id: definition.id,
                label: definition.label,
                fallback: definition.fallback,
              }))
            } catch (_error) {
              // A newer client may already ship this language; keep the dictionary.
            }
          }
          try {
            disposers.push(ctx.locale.register(NS, DICTS))
          } catch (_error) {
            // A second plugin instance owns the namespace; leave it in charge.
          }
          try {
            disposers.push(ctx.locale.register(LARGE_PREVIEW_NS, LARGE_PREVIEW_STRINGS))
          } catch (_error) {
            // A second plugin instance owns the segmented-view namespace.
          }
          try {
            disposers.push(ctx.locale.register(SEARCH_NS, SEARCH_STRINGS))
          } catch (_error) {
            // A second plugin instance owns the search namespace.
          }
          try {
            disposers.push(ctx.locale.register(CLOSE_ALL_NS, mergeCloseAllStrings()))
          } catch (_error) {
            // A second plugin instance owns the close-all namespace.
          }
          try {
            disposers.push(ctx.locale.register(FILE_OPS_NS, FILE_OPS_STRINGS))
          } catch (_error) {
            // A second plugin instance owns the file-management namespace.
          }
          return () => {
            for (const dispose of disposers.reverse()) {
              try { dispose() } catch (_error) { /* already disposed */ }
            }
          }
        }, 'files-workbench: locales')

        // The Plugins panel exposes a tiny cross-plugin navigation service.
        // Capture it so the support dialog can link to this bundle's detail
        // page; the panel itself stays in charge of what that page offers.
        ctx.inject(['pluginNavigation'], scoped => {
          pluginNavigation = scoped.pluginNavigation
          if (snapshot.pluginNavigation !== true) publish({ ...snapshot, pluginNavigation: true })
          return () => {
            pluginNavigation = null
            if (snapshot.pluginNavigation !== false) publish({ ...snapshot, pluginNavigation: false })
          }
        })

        // Watch every tab the sidebar commits. The observer has two jobs: close
        // the plugin's own retired tab kinds from older layouts, and move a
        // native preview that the pinned workspace-files page opened into the
        // split pane on the right (the official page itself cannot be hooked).
        ctx.effect(() => {
          const sidebar = ctx.sidebarRight
          const seen = new Set()
          /* Tab ids are only unique inside one Session; the inventory is
           * host-wide, so every membership check uses the same composite key. */
          const tabKey = tab => String(tab.sessionId) + '\u0000' + String(tab.tabId)
          let busy = false
          let dirty = false

          const reconcile = () => {
            if (busy) {
              dirty = true
              return
            }
            busy = true
            try {
              const tabs = sidebar.openTabs.getSnapshot()
              /* During the bulk close, mark everything seen without routing or
               * closing: activating a saved session must not open duplicates. */
              if (closeAllActive) {
                for (const tab of tabs) seen.add(tabKey(tab))
                return
              }
              const fresh = tabs.filter(tab => !seen.has(tabKey(tab)))
              for (const tab of fresh) {
                if (tab.kind !== TREE_KIND && tab.kind !== LEGACY_PREVIEW_KIND) continue
                seen.add(tabKey(tab))
                try {
                  if (tab.sessionId === sidebar.mounted.getSnapshot()) safeClose(sidebar, tab.tabId)
                  else if (typeof sidebar.closeIn === 'function') sidebar.closeIn(tab.sessionId, tab.tabId)
                } catch (_error) { /* the host already removed it */ }
              }
              for (const tab of fresh) {
                if (seen.has(tabKey(tab))) continue
                seen.add(tabKey(tab))
                if (typeof tab.contentId !== 'string' || !tab.contentId.startsWith(FILE_PREFIX)) continue
                const key = sessionKey(tab.sessionId)
                if (getSnapshot().pins[key] !== true) continue
                const routedAt_ = routedAt.get(tab.contentId)
                if (routedAt_ !== undefined && Date.now() - routedAt_ < 3000) continue
                /* Route out of the notification: opening and closing tabs inside
                 * the commit that produced them crashes the sidebar render. */
                setTimeout(() => {
                  try { routePreview(key, tab) } catch (_error) { /* leave native placement */ }
                }, 0)
              }
              const alive = new Set(tabs.map(tabKey))
              for (const key of seen) if (!alive.has(key)) seen.delete(key)
            } finally {
              busy = false
              if (dirty) {
                dirty = false
                queueMicrotask(reconcile)
              }
            }
          }

          const off = sidebar.openTabs.subscribe(reconcile)
          reconcile()
          return () => { off() }
        }, 'files-workbench: native preview router')

        // Keep the tree's dragged share current while both panes are drawn: a
        // divider drag settles on pointerup before the next layout change, and
        // closing the last preview tab therefore still leaves the width known.
        ctx.effect(() => {
          const remember = () => {
            try {
              rememberSplitRatio(sessionKey(ctx.sidebarRight.mounted.getSnapshot()))
            } catch (_error) { /* the sidebar is not ready yet */ }
          }
          window.addEventListener('pointerup', remember, true)
          window.addEventListener('resize', remember)
          return () => {
            window.removeEventListener('pointerup', remember, true)
            window.removeEventListener('resize', remember)
          }
        }, 'files-workbench: split width')

        // A reload can restore the two panes with a remembered width before the
        // plugin has seen a click: the saved pane ids may belong to an earlier
        // run, and the host's own sizes are whatever the last layout carried.
        // Adopt the drawn preview pane and replay the remembered share as soon
        // as the sidebar has drawn the tree, without waiting for a file click.
        ctx.effect(() => {
          const sidebar = ctx.sidebarRight
          let stopped = false
          let attempts = 0
          let queued = false
          let timer = null
          const frame = typeof requestAnimationFrame === 'function'
            ? requestAnimationFrame
            : (callback) => setTimeout(callback, 16)
          const retry = () => {
            if (stopped || attempts >= 80) return
            attempts += 1
            timer = setTimeout(sync, 100)
          }
          const sync = () => {
            timer = null
            if (stopped || queued) return
            queued = true
            frame(() => {
              queued = false
              if (stopped) return
              try {
                const key = sessionKey(sidebar.mounted.getSnapshot())
                if (key === undefined || getSnapshot().pins[key] !== true) return
                if (splitRatioOf(key) === undefined) return
                if (treePaneNode() === undefined) return retry()
                if (rememberedPreviewPane(key) !== undefined) {
                  restoreSplitRatioLater(key)
                  return
                }
                if (adoptPreviewPane(key) !== undefined) return
                retry()
              } catch (_error) {
                retry()
              }
            })
          }
          const offMounted = sidebar.mounted.subscribe(() => { attempts = 0; sync() })
          const offTabs = sidebar.openTabs.subscribe(sync)
          timer = setTimeout(sync, 250)
          return () => {
            stopped = true
            offMounted()
            offTabs()
            if (timer !== null) clearTimeout(timer)
          }
        }, 'files-workbench: restored split width')

        // Chat file links and other host surfaces ask the sidebar to open a file
        // with the default placement. While the session is pinned the host would
        // draw that tab in the tree's own pane first, and the inventory observer
        // would move it one tick later - a visible flash. Claim those plain file
        // opens before the host places them and hand them to the preview pane.
        ctx.effect(() => {
          const sidebar = ctx.sidebarRight
          if (sidebar === undefined || typeof sidebar.openResource !== 'function') return
          const original = sidebar.openResource
          const hadOwn = Object.prototype.hasOwnProperty.call(sidebar, 'openResource')
          /* The plain-open reroute, run once the address is final. */
          const openNow = function openNow(address, options) {
            try {
              if (typeof address === 'string'
                && address.startsWith(FILE_PREFIX + 'session/')
                && plainSidebarOpen(options)) {
                const rest = address.slice((FILE_PREFIX + 'session/').length)
                const cut = rest.indexOf('/')
                const key = sessionKey(decodeURIComponent(cut < 0 ? rest : rest.slice(0, cut)))
                const mounted = sidebar.mounted.getSnapshot()
                if (key !== undefined
                  && getSnapshot().pins[key] === true
                  && (mounted === undefined || sessionKey(mounted) === key)
                  && openInPreviewPane(key, address, options === undefined ? undefined : { params: options.params })) {
                  return undefined
                }
              }
            } catch (_error) {
              /* An unknown address or a busy surface: leave the open to the host. */
            }
            return original.call(sidebar, address, options)
          }
          const wrapped = function openResource(address, options) {
            /* The Host's file reader refuses a final symlink: resolve the address
             * to its target before the preview tries to read it. A dangling link
             * is explained instead of opening an unreadable preview. */
            if (typeof address === 'string'
              && address.startsWith(FILE_PREFIX + 'session/')
              && plainSidebarOpen(options)
              && getSnapshot().features?.symlinks !== false) {
              void navResolveFileAddress(address).then(outcome => {
                if (outcome.code === 'broken-symlink') {
                  navShowToast(navSymlinkNotice(outcome.target))
                  return
                }
                openNow(outcome.address, options)
              }).catch(() => {
                try { openNow(address, options) } catch (_error) { /* the host decides */ }
              })
              return undefined
            }
            return openNow(address, options)
          }
          wrapped.__filesWorkbenchHostRoute = true
          sidebar.openResource = wrapped
          return () => {
            if (sidebar.openResource !== wrapped) return
            if (hadOwn) sidebar.openResource = original
            else delete sidebar.openResource
          }
        }, 'files-workbench: host file opens')

        // Chat HTTP(S) links open a Browser page at the host's default
        // placement: the active docked pane, which is the tree's own pane while
        // the session is pinned. That browser tab would cover the fixed tree
        // instead of sitting beside it in the preview column, so claim those
        // plain browser opens before the host places them (the same rule the
        // file opens above use) and land them in the remembered preview pane.
        ctx.effect(() => {
          const sidebar = ctx.sidebarRight
          if (sidebar === undefined || typeof sidebar.openTab !== 'function') return undefined
          const original = sidebar.openTab
          const hadOwn = Object.prototype.hasOwnProperty.call(sidebar, 'openTab')
          const wrapped = function openTab(kind, options) {
            try {
              if (kind === 'browser'
                && plainTabOpen(options)
                && options !== undefined
                && options.params !== undefined
                && typeof options.params.url === 'string') {
                const key = sessionKey(sidebar.mounted.getSnapshot())
                if (key !== undefined && getSnapshot().pins[key] === true && treePaneNode() !== undefined) {
                  const paneId = ensurePreviewPane(key)
                  if (paneId !== undefined) {
                    const known = getSnapshot().previews[key] ?? {}
                    const alive = openTabIds(sidebar)
                    /* Only the empty seed page a split left behind gives way;
                     * an already open preview tab stays, whatever the preview
                     * mode says. */
                    const replaceTab = known.seedTabId !== undefined
                      && known.seedTabId === known.tabId
                      && alive.has(known.seedTabId)
                      ? known.seedTabId
                      : undefined
                    original.call(sidebar, kind, replaceTab === undefined
                      ? { ...options, paneId }
                      : { ...options, paneId, replaceTab })
                    return undefined
                  }
                }
              }
            } catch (_error) {
              /* A surface that is not ready: leave the open to the host. */
            }
            return original.call(sidebar, kind, options)
          }
          wrapped.__filesWorkbenchHostRoute = true
          sidebar.openTab = wrapped
          return () => {
            if (sidebar.openTab !== wrapped) return
            if (hadOwn) sidebar.openTab = original
            else delete sidebar.openTab
          }
        }, 'files-workbench: host browser links')

        // Code navigation: the preview stays the host's, but a modifier click
        // asks the Host half where the symbol under the pointer is defined.
        // The listener attaches immediately: the status probe only supplies the
        // guide path and the Host-revision notice, so a Host that is still
        // booting (or briefly reconnecting) cannot silently disable clicks.
        ctx.effect(() => installNavigationFeature(), 'files-workbench: code navigation')

        // Preview hot reload: the host already reloads a preview when its file
        // version changes; this effect keeps the host's hidden auto-refresh
        // control aligned with the plugin's ninth switch.
        ctx.effect(() => installHotReloadFeature(), 'files-workbench: preview hot reload')

        // Global auto wrap: press the host preview toolbar's own wrap button
        // for every current and later preview so the JSON tree/source, code
        // folding and host code views share one persisted switch. After that
        // pass an individual tab can still use its toolbar button.
        ctx.effect(() => installAutoWrapFeature(), 'files-workbench: preview auto wrap')

        // Multi-language code folding (DOC-17): the switch is on by default;
        // only the document-previews metadata is toggled, while the body slot
        // stays registered. The lazy CodeMirror chunk loads on first use.
        ctx.effect(() => installCodeFoldFeature(), 'files-workbench: code folding')
        // Dockerfile and Git config have no safe documentPreviews suffix;
        // highlight inside the host's native text preview by shading its plain
        // text body while keeping the native toolbar. Other plain files keep
        // the same markup, and the switch-off state removes the shadow.
        ctx.effect(() => installPlainBodyHighlightFeature(), 'files-workbench: plain-body highlight')
        // DOC-21/22/23/24 special previews wait for the host to support
        // filename/path predicates in documentPreviews: until then their
        // suffixless/unsafe-suffix files fall back to the host's native text
        // preview so the host toolbar (viewer menu, search, reload, copy,
        // path, auto refresh) is preserved. Safe suffixes (.sh/.bash/.zsh via
        // the shell chunk, .gitmodules/.gitconfig via the gitconfig chunk) use
        // the DOC-17 documentPreviews path and get that native toolbar too.
        ctx.effect(() => installJsonPreviewFeature(), 'files-workbench: json preview')
        ctx.effect(() => installConfigPreviewFeature(), 'files-workbench: config highlight')
        ctx.effect(() => installMarkdownEditFeature(), 'files-workbench: markdown edit body')
        ctx.effect(() => installCodeEditFeature(), 'files-workbench: code edit body')
        ctx.effect(() => installDocumentEditGuards(), 'files-workbench: document edit guards')

        // Tab-menu "close all" (DOC-15): one right-click row closes every tab
        // of the captured session. The tenth switch removes the contribution
        // immediately without touching the host's own close rows.
        ctx.effect(() => installCloseAllMenu(), 'files-workbench: close-all tab menu')

        // File management (DOC-19): the shared file/directory menu rows for
        // find/replace/rename/delete, gated by the fileManagement switch.
        ctx.effect(() => installFileOpsMenu(), 'files-workbench: file management menu')

        // DOC-27: double-clicking the path label at the top of the Files page
        // or a preview frame copies that exact path; the copyPath switch gates it.
        ctx.effect(() => installFilePathCopyFeature(), 'files-workbench: path double-click copy')
        // 0.38.0: in an editable preview the header path becomes an address
        // bar (single click, Enter opens a file or locates a directory).
        ctx.effect(() => installPathEditFeature(), 'files-workbench: editable path bar')

        ctx.effect(() => installActionStyles(), 'files-workbench: header action styles')

        // The plugin adds one entry to the official workspace-files page header;
        // the native page keeps its path, refresh, search and every other action
        // other plugins contribute.
        ctx.effect(() => ctx.slots.inject('sidebar.right.tab.files.actions', () => ctx.slots.register(
          { name: 'sidebar.right.tab.files.actions', id: 'dsh-files-workbench/actions', order: -10, locale: NS },
          FilesActions,
        )), 'files-workbench: files actions')

        // The preview header's own action group: copy path and "add to
        // conversation" live behind one disclosure. The entry sorts before the
        // host's open-in-app control (default order 0), so it is the leftmost
        // control of the action group on the right; unlike the reveal control it
        // needs no pin.
        ctx.effect(() => ctx.slots.inject('sidebar.right.tab.document.actions', () => ctx.slots.register(
          { name: 'sidebar.right.tab.document.actions', id: 'dsh-files-workbench/preview-actions', order: -5, locale: NS },
          PreviewActionGroup,
        )), 'files-workbench: preview actions group')

        // Selection actions: the preview body's right-click menu and the
        // "add to conversation" items in the header group. The selectionMenu
        // switch owns the right-click takeover (off restores the native menu);
        // addToChat only removes the conversation rows.
        ctx.effect(() => installSelectionActions(), 'files-workbench: selection actions')

        // The native preview header is a list slot owned by the document
        // preview; the plugin adds one reveal control there, and only lights it
        // while the session's tree is pinned.
        ctx.effect(() => ctx.slots.inject('sidebar.right.tab.document.actions', () => ctx.slots.register(
          { name: 'sidebar.right.tab.document.actions', id: 'dsh-files-workbench/locate', order: 10, locale: NS },
          PreviewActions,
        )), 'files-workbench: preview actions')

        // Back/forward sit beside the reveal control: the same native header,
        // one more list entry, disabled until the pane has a destination.
        ctx.effect(() => ctx.slots.inject('sidebar.right.tab.document.actions', () => ctx.slots.register(
          { name: 'sidebar.right.tab.document.actions', id: 'dsh-files-workbench/nav', order: 5, locale: NS },
          NavHistoryActions,
        )), 'files-workbench: navigation history actions')

        // The definition picker and the status toast float in the shell like the
        // support dialog; both render nothing until navigation needs them.
        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register(
          { name: 'shell.overlay', id: 'dsh-files-workbench/navigation', order: 35, locale: NS },
          NavOverlay,
        )), 'files-workbench: navigation overlay')

        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register(
          { name: 'shell.overlay', id: 'dsh-files-workbench/support', order: 40, locale: NS },
          SupportOverlay,
        )), 'files-workbench: support overlay')

        // The cross-session cleanup dialog lives beside the support dialog. Its
        // own namespace keeps its copy isolated; the store keeps only one of
        // the two dialogs open at a time.
        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register(
          { name: 'shell.overlay', id: 'dsh-files-workbench/close-all', order: 41, locale: CLOSE_ALL_NS },
          CloseAllOverlay,
        )), 'files-workbench: close-all overlay')

        // The segmented fallback for oversized single-line files. The type is
        // registered for file addresses but `canOpen` claims only an address
        // the entry just asked for (or one whose fallback tab is already open),
        // so ordinary files keep going to the host's own preview. The entry
        // lives in the host document preview's "cannot render" empty state and
        // opens the fallback in place of the failed tab.
        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: LARGE_PREVIEW_ID,
          kind: LARGE_PREVIEW_KIND,
          patterns: LARGE_PREVIEW_PATTERNS,
          canOpen: largePreviewCanOpen,
          title: largePreviewTitle,
          keepMounted: true,
        }), 'files-workbench: segmented preview type')

        ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register(
          { name: 'sidebar.right.pane.tab', key: LARGE_PREVIEW_ID, locale: LARGE_PREVIEW_NS },
          LargePreviewBody,
        )), 'files-workbench: segmented preview body')

        ctx.effect(() => ctx.slots.inject('sidebar.right.tab.document.unpreviewable', () => ctx.slots.register(
          { name: 'sidebar.right.tab.document.unpreviewable', id: LARGE_PREVIEW_ENTRY_ID, order: 20, locale: LARGE_PREVIEW_NS },
          LargePreviewEntry,
        )), 'files-workbench: segmented preview entry')

        // Preview search (DOC-12): the header entry beside the copy control,
        // the floating bar it toggles, and the keyboard entry. One feature
        // behind the `previewSearch` switch; off removes the listener, the
        // entry and every highlight (FR-26).
        ctx.effect(() => installSearchFeature(), 'files-workbench: preview search')

        ctx.effect(() => ctx.slots.inject('sidebar.right.tab.document.actions', () => ctx.slots.register(
          { name: 'sidebar.right.tab.document.actions', id: 'dsh-files-workbench/preview-search', order: -4, locale: NS },
          PreviewSearchAction,
        )), 'files-workbench: preview search action')

        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register(
          { name: 'shell.overlay', id: 'dsh-files-workbench/search', order: 36, locale: SEARCH_NS },
          SearchOverlay,
        )), 'files-workbench: preview search overlay')

        // The file-management dialogs (find/replace/rename/delete) share the
        // shell overlay layer with the other modals.
        ctx.effect(() => ctx.slots.inject('shell.overlay', () => ctx.slots.register(
          { name: 'shell.overlay', id: 'dsh-files-workbench/file-ops', order: 37, locale: FILE_OPS_NS },
          FileOpsOverlay,
        )), 'files-workbench: file management overlay')
