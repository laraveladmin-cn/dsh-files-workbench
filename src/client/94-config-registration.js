    /* ------------------------------------------ config preview registration */

    /* DOC-18 fallback: the host language table is extension-only, so `.env.*`
     * templates and `.gitignore` have no renderer. This adds one narrow
     * documentPreviews renderer for exactly those suffixes; `.env` itself and
     * every other `.example` file keep the host preview. A suffix already
     * claimed by the host or another plugin is not registered twice. */
    function installConfigPreviewFeature() {
      let disposed = false
      const bodyEffect = ctx.slots.inject('sidebar.right.tab.document', () => ctx.slots.register(
        { name: 'sidebar.right.tab.document', key: CONFIG_PREVIEW_ID },
        ConfigPreviewBody,
      ))

      const injectDispose = ctx.inject(['documentPreviews'], scoped => {
        const previews = scoped.documentPreviews
        if (previews === undefined || previews === null || typeof previews.register !== 'function') return undefined
        let unregister
        let registeredKey = ''
        let syncing = false
        const release = () => {
          if (unregister === undefined) return
          try { unregister() } catch (_error) { /* already disposed */ }
          unregister = undefined
          registeredKey = ''
        }
        const sync = () => {
          if (disposed || syncing) return
          syncing = true
          try {
            const want = getSnapshot().features?.configHighlight !== false
            if (!want) {
              release()
              return
            }
            const snapshot = typeof previews.getSnapshot === 'function' ? previews.getSnapshot() : []
            const extensions = configPreviewClaimableExtensions(snapshot)
            const key = extensions.join(',')
            if (key === registeredKey && unregister !== undefined) return
            if (key === '') {
              release()
              return
            }
            release()
            try {
              unregister = previews.register({
                id: CONFIG_PREVIEW_ID,
                extensions,
                priority: 'extension',
                title: () => configPreviewText('viewerTitle'),
                loading: 'renderer',
                wrap: true,
              })
              registeredKey = key
            } catch (_error) {
              unregister = undefined
              registeredKey = ''
            }
          } finally {
            syncing = false
          }
        }
        const offStore = subscribe(sync)
        const offPreviews = typeof previews.subscribe === 'function'
          ? previews.subscribe(() => { if (disposed !== true) queueMicrotask(sync) })
          : undefined
        sync()
        return () => {
          disposed = true
          offStore()
          if (typeof offPreviews === 'function') offPreviews()
          release()
        }
      })

      return () => {
        disposed = true
        if (typeof bodyEffect === 'function') {
          try { bodyEffect() } catch (_error) { /* already disposed */ }
        }
        if (typeof injectDispose === 'function') {
          try { injectDispose() } catch (_error) { /* already disposed */ }
        }
      }
    }
