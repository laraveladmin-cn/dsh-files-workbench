    /* ---------------------------------------------------------------- store */

    function asRecord(value) {
      return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {}
    }

    const PREVIEW_MODES = ['tabs', 'replace']

    /* Feature switches live above the per-session state: disabling one here is
     * how a reader avoids a clash with a host-native or third-party feature.
     * `hotReload` drives the ninth switch: it aligns the host's own hidden
     * auto-refresh control with the reader's choice in both directions.
     * `closeAllMenu` drives the tenth switch: it shows or hides the tab
     * context menu's "close all" contribution (DOC-15). */
    const FEATURE_NAMES = ['copyPath', 'locate', 'navigation', 'selectionMenu', 'addToChat', 'symlinks', 'segmentedPreview', 'previewSearch', 'hotReload', 'closeAllMenu', 'codeFolding', 'jsonPreview', 'autoWrap', 'configHighlight', 'fileManagement', 'autoSave', 'ideEdit', 'pathEdit']
    const DEFAULT_FEATURES = { copyPath: true, locate: true, navigation: true, selectionMenu: true, addToChat: true, symlinks: true, segmentedPreview: true, previewSearch: true, hotReload: true, closeAllMenu: true, codeFolding: true, jsonPreview: true, autoWrap: true, configHighlight: true, fileManagement: true, autoSave: true, ideEdit: false, pathEdit: true }

    function loadState() {
      const empty = { pins: {}, previews: {}, modes: {}, ratios: {}, features: { ...DEFAULT_FEATURES } }
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw === null) return empty
        const parsed = JSON.parse(raw)
        const pins = asRecord(asRecord(parsed).pins)
        const previews = {}
        for (const [key, value] of Object.entries(asRecord(asRecord(parsed).previews))) {
          const entry = asRecord(value)
          const paneId = typeof entry.paneId === 'string' ? entry.paneId : undefined
          if (paneId === undefined) continue
          previews[key] = {
            paneId,
            tabId: typeof entry.tabId === 'string' ? entry.tabId : undefined,
            seedTabId: typeof entry.seedTabId === 'string' ? entry.seedTabId : undefined,
            /* Preview tabs this plugin opened in the remembered pane. Used to
             * focus an already open file instead of stacking a duplicate. */
            opened: Array.isArray(entry.opened) ? entry.opened.filter(id => typeof id === 'string').slice(-64) : [],
          }
        }
        const modes = {}
        for (const [key, value] of Object.entries(asRecord(asRecord(parsed).modes))) {
          if (PREVIEW_MODES.includes(value)) modes[key] = value
        }
        /* The tree's share of the docked width the user last dragged. */
        const ratios = {}
        for (const [key, value] of Object.entries(asRecord(asRecord(parsed).ratios))) {
          if (typeof value !== 'number' || !Number.isFinite(value)) continue
          ratios[key] = Math.min(0.84, Math.max(0.16, value))
        }
        /* Feature switches are global (not per Session) and default to on. */
        const features = { ...DEFAULT_FEATURES }
        for (const name of FEATURE_NAMES) {
          if (parsed !== null && typeof parsed === 'object' && typeof parsed.features?.[name] === 'boolean') {
            features[name] = parsed.features[name]
          }
        }
        return { pins, previews, modes, ratios, features }
      } catch (_error) {
        return empty
      }
    }

    let snapshot = { ...loadState(), supportOpen: false, closeAllOpen: false, closeAllTrigger: null, pluginNavigation: false, fileOps: null }
    const listeners = new Set()
    /* Sessions whose tree tab has already turned the pin on by itself: a manual
     * unpin must survive remounting the body. */
    const autoPinned = new Set()
    /* The Plugins panel's navigation service, once its client plugin is loaded.
     * `openBundle` is how the support dialog links to this bundle's own page. */
    let pluginNavigation = null

    function getSnapshot() {
      return snapshot
    }

    function subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    }

    function publish(next) {
      snapshot = next
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          pins: snapshot.pins,
          previews: snapshot.previews,
          modes: snapshot.modes,
          ratios: snapshot.ratios,
          features: snapshot.features,
        }))
      } catch (_error) { /* storage unavailable: state is session-only */ }
      for (const listener of [...listeners]) listener()
    }

    function setPinned(key, value) {
      const pins = { ...snapshot.pins }
      if (value) pins[key] = true
      else {
        delete pins[key]
        /* A manual unpin is a decision; do not undo it on the next mount. */
        autoPinned.add(key)
      }
      publish({ ...snapshot, pins })
    }

    function rememberPreview(key, entry) {
      const previews = { ...snapshot.previews }
      if (entry === undefined || (entry.tabId === undefined && entry.paneId === undefined)) delete previews[key]
      else previews[key] = entry
      publish({ ...snapshot, previews })
    }

    /* How a pinned tree opens files in the preview pane:
     * - 'tabs'    (default) every file gets its own tab, like an editor;
     * - 'replace' the pane keeps one preview tab and rewrites its content.
     * Only the non-default choice is stored. */
    function previewModeOf(key) {
      return snapshot.modes[key] === 'replace' ? 'replace' : 'tabs'
    }

    function setPreviewMode(key, mode) {
      const modes = { ...snapshot.modes }
      if (mode === 'replace') modes[key] = 'replace'
      else delete modes[key]
      publish({ ...snapshot, modes })
    }

    /* The width the tree pane keeps when the sidebar is split: the tree's share
     * of the two docked panes. Only a dragged (non-50/50) width is stored. */
    function splitRatioOf(key) {
      const value = snapshot.ratios[key]
      return typeof value === 'number' && Number.isFinite(value) ? value : undefined
    }

    function setSplitRatio(key, ratio) {
      const ratios = { ...snapshot.ratios }
      if (typeof ratio !== 'number' || !Number.isFinite(ratio)) delete ratios[key]
      else if (Math.abs(ratio - 0.5) < 0.005) delete ratios[key]
      else ratios[key] = Math.min(0.84, Math.max(0.16, ratio))
      publish({ ...snapshot, ratios })
    }

    /* Whether one preview feature is on; an unknown name reads as on. */
    function featureOf(name) {
      return snapshot.features?.[name] !== false
    }

    function setFeature(name, value) {
      if (!FEATURE_NAMES.includes(name)) return
      const features = { ...snapshot.features, [name]: value !== false }
      publish({ ...snapshot, features })
    }

    function setSupportOpen(open) {
      if (snapshot.supportOpen === open && (open !== true || snapshot.closeAllOpen === false)) return
      publish({ ...snapshot, supportOpen: open, closeAllOpen: open ? false : snapshot.closeAllOpen, fileOps: open ? null : snapshot.fileOps })
    }

    /* The cross-session cleanup dialog and the support dialog share the shell
     * overlay, so opening one closes the other. The trigger session is captured
     * when the menu row is clicked; it decides which tree stays open and which
     * entry the completion page can restore. */
    function openCloseAll(triggerSessionId) {
      publish({
        ...snapshot,
        supportOpen: false,
        closeAllOpen: true,
        closeAllTrigger: typeof triggerSessionId === 'string' ? triggerSessionId : null,
        fileOps: null,
      })
    }

    function setCloseAllOpen(open) {
      if (snapshot.closeAllOpen === open) return
      publish({ ...snapshot, closeAllOpen: open })
    }

    /* DOC-19 file-management dialog (find/replace/rename/delete). The dialog
     * target is captured when a tree menu row is chosen; the overlay reads it
     * and closes itself when the work is done or cancelled. It shares the
     * shell overlay with the support and close-all dialogs, so opening one
     * closes the others. */
    function openFileOps(target) {
      if (target === null || target === undefined || typeof target !== 'object') return
      publish({
        ...snapshot,
        supportOpen: false,
        closeAllOpen: false,
        fileOps: { ...target, openedAt: Date.now() },
      })
    }

    function closeFileOps() {
      if (snapshot.fileOps === null) return
      publish({ ...snapshot, fileOps: null })
    }

    function useWorkbenchState() {
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
    }
