        /**
         * Copy the previewed file's absolute path. It is registered before the
         * host's "open in app" control (order 0), so in the native header it
         * sits at the left edge of the action group on the right, immediately
         * before the editor/open-with button. The button never depends on the
         * pin: copying a path is useful in every preview.
         *
         * The label doubles as feedback — after a click it becomes "copied"
         * (or "copy failed") for a moment, and the icon becomes a check on
         * success. The click itself is the only side effect.
         */
        function CopyPathAction(props) {
          const { absolutePath, t: translate } = props
          const [status, setStatus] = React.useState('idle')
          const state = useWorkbenchState()
          const resetRef = React.useRef(null)
          React.useEffect(() => () => {
            if (resetRef.current !== null) clearTimeout(resetRef.current)
          }, [])
          if (state.features.copyPath === false) return null
          if (typeof absolutePath !== 'string' || absolutePath === '') return null
          const label = status === 'copied'
            ? translate('preview.copiedPath')
            : status === 'failed'
              ? translate('preview.copyPathFailed')
              : translate('preview.copyPath')
          const copy = async () => {
            /* The same clipboard path the navigation install brief uses: the
             * async API first, a hidden textarea when the webview refuses it. */
            const copied = await navWriteClipboard(absolutePath)
            setStatus(copied === true ? 'copied' : 'failed')
            if (resetRef.current !== null) clearTimeout(resetRef.current)
            resetRef.current = setTimeout(() => {
              resetRef.current = null
              setStatus('idle')
            }, 1600)
          }
          return h('span', {
            style: style.actions,
            'data-files-workbench-preview-actions': '',
            'data-files-workbench-copy-state': status,
          },
          h(IconAction, {
            title: label,
            probe: 'data-files-workbench-copy-path',
            onClick: copy,
          }, status === 'copied' ? h(IconCheck, {}) : h(IconCopy, {})))
        }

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
