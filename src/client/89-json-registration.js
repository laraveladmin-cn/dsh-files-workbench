    /* ------------------------------------------------ JSON preview registration */

    /* Like code folding: the body stays registered while the feature switch
     * controls only the document-previews metadata. Switching off falls back
     * to the host's code/plain renderer. */
    function installJsonPreviewFeature() {
      let disposed = false
      const bodyEffect = ctx.slots.inject('sidebar.right.tab.document', () => ctx.slots.register(
        { name: 'sidebar.right.tab.document', key: JSON_PREVIEW_ID },
        JsonPreviewBody,
      ))

      const injectDispose = ctx.inject(['documentPreviews'], scoped => {
        const previews = scoped.documentPreviews
        if (previews === undefined || previews === null || typeof previews.register !== 'function') return undefined
        let unregister
        const sync = () => {
          if (disposed) return
          const want = getSnapshot().features?.jsonPreview !== false
          if (want && unregister === undefined) {
            try {
              unregister = previews.register({
                id: JSON_PREVIEW_ID,
                extensions: JSON_PREVIEW_EXTENSIONS,
                priority: 'extension',
                title: () => jsonPreviewText('viewerTitle'),
                loading: 'renderer',
                wrap: true,
              })
            } catch (_error) {
              unregister = undefined
            }
          } else if (!want && unregister !== undefined) {
            try { unregister() } catch (_error) { /* already disposed */ }
            unregister = undefined
          }
        }
        const off = subscribe(sync)
        sync()
        return () => {
          off()
          if (unregister !== undefined) {
            try { unregister() } catch (_error) { /* already disposed */ }
            unregister = undefined
          }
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
