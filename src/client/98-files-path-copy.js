        /* ------------------------------------ files path double-click copy */

        /* DOC-27: the native Files page header and a preview frame render a
         * PathLabel whose full value is in its title attribute. Double-clicking
         * that label copies the exact path, delegated from the document without
         * changing host nodes. The existing copy-path switch also owns this
         * affordance; when it is off, native text selection stays untouched. */
        function filePathCopyTarget(node) {
          if (node === null || node === undefined || typeof node.closest !== 'function') return null
          const label = node.closest('[data-path-label]')
          if (label === null) return null
          if (label.closest('[data-files-page]') === null && label.getAttribute('data-textpreview-path') === null) return null
          return label
        }

        /** The full path is the PathLabel attribute; the visible text may be clipped. */
        function filePathCopyValue(label) {
          const title = label.getAttribute('title')
          if (typeof title === 'string' && title !== '') return title
          return typeof label.textContent === 'string' ? label.textContent.trim() : ''
        }

        function filePathCopyFromEvent(event) {
          if (event.defaultPrevented || event.button !== 0) return
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
          if (getSnapshot().features?.copyPath === false) return
          const label = filePathCopyTarget(event.target)
          if (label === null) return
          const path = filePathCopyValue(label)
          if (path === '') return
          event.preventDefault()
          try {
            if (typeof window !== 'undefined' && typeof window.getSelection === 'function') {
              window.getSelection()?.removeAllRanges?.()
            }
          } catch (_error) { /* selection is optional */ }
          Promise.resolve(navWriteClipboard(path)).then(copied => {
            try {
              ctx.contextMenus.notify(
                t(copied === true ? 'preview.copiedPath' : 'preview.copyPathFailed'),
                copied === true,
              )
            } catch (_error) { /* no notice surface */ }
          }, () => {
            try { ctx.contextMenus.notify(t('preview.copyPathFailed'), false) } catch (_error) { /* no notice surface */ }
          })
        }

        /** Install the delegated listener for the lifetime of the plugin. */
        function installFilePathCopyFeature() {
          if (typeof document === 'undefined') return () => {}
          document.addEventListener('dblclick', filePathCopyFromEvent, true)
          return () => document.removeEventListener('dblclick', filePathCopyFromEvent, true)
        }
