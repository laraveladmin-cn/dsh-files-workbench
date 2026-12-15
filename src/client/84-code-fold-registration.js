    /* ---------------------------------------------- code folding registration */

    /* The body registration is permanent (so a switch flip is instant); only
     * the document-previews metadata is toggled with the `codeFolding` switch.
     * `documentPreviews` is optional: an older host without the preview
     * extension point keeps working and the switch still persists. */
    function installCodeFoldFeature() {
      let disposed = false
      const bodyEffect = ctx.slots.inject('sidebar.right.tab.document', () => ctx.slots.register(
        { name: 'sidebar.right.tab.document', key: CODE_FOLD_ID },
        CodeFoldBody,
      ))

      const injectDispose = ctx.inject(['documentPreviews'], scoped => {
        const previews = scoped.documentPreviews
        if (previews === undefined || previews === null || typeof previews.register !== 'function') return undefined
        let unregister
        const sync = () => {
          if (disposed) return
          const want = getSnapshot().features?.codeFolding !== false
          if (want && unregister === undefined) {
            try {
              unregister = previews.register({
                id: CODE_FOLD_ID,
                extensions: CODE_FOLD_EXTENSIONS,
                priority: 'extension',
                title: () => codeFoldText('viewerTitle'),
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
