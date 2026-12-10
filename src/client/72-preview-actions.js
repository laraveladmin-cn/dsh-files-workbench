        /**
         * The action the plugin adds to the native file preview header while the
         * session is pinned: reveal the previewed file in the fixed tree. Without
         * the pin there is no fixed tree to reveal into, so the control hides.
         */
        function PreviewActions(props) {
          const { sessionId, absolutePath, t: translate } = props
          const state = useWorkbenchState()
          const key = sessionKey(sessionId)
          if (state.features.locate === false) return null
          if (state.pins[key] !== true) return null
          if (typeof absolutePath !== 'string' || absolutePath === '') return null
          return h('span', { style: style.actions, 'data-files-workbench-preview-actions': '' },
            h(IconAction, {
              title: translate('preview.locate'),
              probe: 'data-files-workbench-locate',
              onClick: () => { locateFileInTree(absolutePath) },
            }, h(IconLocate)),
          )
        }
