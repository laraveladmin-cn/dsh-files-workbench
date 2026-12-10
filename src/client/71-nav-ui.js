        /* ---------------------------------------------------------- navigation UI */

        /**
         * The active tab of one pane, read from the host's own tab strip.
         * @param pane - pane element, or null to search the document.
         * @returns the tab id, or undefined when the pane has no selected tab.
         */
        function navActiveTabId(pane) {
          try {
            const root = pane === null || pane === undefined ? document : pane
            const active = root.querySelector('[role="tab"][aria-selected="true"]')
            const id = active === null ? null : active.getAttribute('data-dockkit-tab')
            return typeof id === 'string' && id !== '' ? id : undefined
          } catch (_error) {
            return undefined
          }
        }

        /**
         * Resolve the pane a preview header control sits in.
         * @param node - the control's container.
         * @returns the pane element (or null) and the history key suffix.
         */
        function navPaneOf(node) {
          const pane = node === null || node === undefined ? null : node.closest(NAV_PANE)
          if (pane === null || pane === undefined) return { pane: null, paneId: '' }
          const paneId = pane.getAttribute('data-dockkit-pane') ?? pane.getAttribute('data-dockkit-float') ?? ''
          return { pane, paneId }
        }

        /**
         * Back and forward controls for the native preview header.
         *
         * The host renders this list slot once per previewed file; the pane is
         * resolved from the rendered control at click time, so the history is
         * always the history of the pane the user is looking at.
         * @param props - standard slot props: session, copy, and file path.
         * @returns the two controls.
         */
        function NavHistoryActions(props) {
          const { sessionId, t: translate } = props
          const nav = useNavState()
          const containerRef = React.useRef(null)
          const [key, setKey] = React.useState(undefined)
          React.useEffect(() => {
            const { paneId } = navPaneOf(containerRef.current)
            setKey(navKeyOf(sessionId, paneId))
          }, [sessionId])
          const history = key === undefined ? undefined : nav.histories[key]
          const back = history === undefined || history.back === undefined ? 0 : history.back.length
          const forward = history === undefined || history.forward === undefined ? 0 : history.forward.length
          const activate = direction => {
            const { pane, paneId } = navPaneOf(containerRef.current)
            const paneKey = navKeyOf(sessionId, paneId)
            const tabId = navActiveTabId(pane)
            if (direction === 'back') navGoBack(paneKey, tabId)
            else navGoForward(paneKey, tabId)
          }
          return h('span', {
            ref: containerRef,
            style: style.actions,
            'data-files-workbench-nav': '',
          },
          h(IconAction, {
            title: translate('nav.back'),
            probe: 'data-files-workbench-nav-back',
            disabled: back === 0,
            onClick: () => activate('back'),
          }, h(IconArrowLeft, {})),
          h(IconAction, {
            title: translate('nav.forward'),
            probe: 'data-files-workbench-nav-forward',
            disabled: forward === 0,
            onClick: () => activate('forward'),
          }, h(IconArrowRight, {})))
        }

        /**
         * The multi-definition picker and the feedback toast, both anchored in
         * the shell overlay so they never reflow a pane.
         * @param props - standard slot props; the overlay reads navigation state.
         * @returns the picker, the toast, or nothing.
         */
        function NavOverlay(props) {
          const nav = useNavState()
          const picker = nav.picker
          const toast = nav.toast
          const install = nav.install
          const installing = install !== undefined && install.installing === true
          /* A toolchain bootstrap can take minutes; a ticking label proves the
           * dialog is alive instead of looking frozen. */
          const [, tickInstallElapsed] = React.useState(0)
          React.useEffect(() => {
            if (installing !== true) return undefined
            const timer = setInterval(() => tickInstallElapsed(value => value + 1), 1000)
            return () => clearInterval(timer)
          }, [installing])
          const [active, setActive] = React.useState(0)
          React.useEffect(() => { setActive(0) }, [picker])
          React.useEffect(() => {
            if (picker === undefined) return
            const onKey = event => {
              if (event.key === 'Escape') {
                event.preventDefault()
                navDismissPicker()
                return
              }
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                setActive(value => Math.min(picker.locations.length - 1, value + 1))
                return
              }
              if (event.key === 'ArrowUp') {
                event.preventDefault()
                setActive(value => Math.max(0, value - 1))
                return
              }
              if (event.key === 'Enter') {
                event.preventDefault()
                navChoosePicker(active)
              }
            }
            document.addEventListener('keydown', onKey, true)
            return () => document.removeEventListener('keydown', onKey, true)
          }, [picker, active])
          React.useEffect(() => {
            if (install === undefined) return
            const onKey = event => {
              if (event.key !== 'Escape') return
              event.preventDefault()
              navDismissInstall()
            }
            document.addEventListener('keydown', onKey, true)
            return () => document.removeEventListener('keydown', onKey, true)
          }, [install])
          const pickerNode = picker === undefined ? null : h('div', {
            style: style.navBackdrop,
            'data-files-workbench-nav-backdrop': '',
            onPointerDown: event => { event.stopPropagation(); navDismissPicker() },
          },
          h('div', {
            style: {
              ...style.navPicker,
              left: Math.max(8, Math.min(picker.hit.x, (window.innerWidth || 1200) - 420)) + 'px',
              top: Math.max(8, Math.min(picker.hit.y + 6, (window.innerHeight || 800) - 340)) + 'px',
            },
            role: 'menu',
            'aria-label': props.t('nav.definitions'),
            onPointerDown: event => { event.stopPropagation() },
          },
          picker.locations.map((location, index) => h('button', {
            key: location.path + ':' + location.line + ':' + index,
            type: 'button',
            role: 'menuitem',
            style: {
              ...style.navPickerRow,
              background: index === active ? COLORS.active : 'transparent',
            },
            onPointerDown: event => { event.stopPropagation() },
            onMouseEnter: () => setActive(index),
            onClick: () => navChoosePicker(index),
          },
          h('span', { style: style.navPickerName }, navBasename(location.path)),
          h('span', { style: style.navPickerPath }, navDirname(location.path)),
          h('span', { style: style.navPickerLine }, ':' + location.line)))))
          const installMode = install !== undefined && install.mode === 'install'
          const installError = install !== undefined && install.error === true
          const installNode = install === undefined ? null : h('div', {
            style: style.navDialogOverlay,
            'data-files-workbench-nav-install': '',
            onPointerDown: event => { event.stopPropagation(); navDismissInstall() },
          },
          h('div', {
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': navInstallText('title'),
            style: style.navInstallDialog,
            onPointerDown: event => { event.stopPropagation() },
          },
          h('div', { style: style.dialogHeader },
            h('h2', { style: style.dialogTitle }, navInstallText('title')),
            h('button', {
              type: 'button',
              style: style.closeButton,
              'aria-label': props.t('support.close'),
              onClick: navDismissInstall,
            }, '\u00d7')),
          h('p', { style: style.dialogSubtitle, 'data-files-workbench-nav-install-intro': '' },
            navInstallText('intro', { ext: install.ext })),
          h('pre', {
            style: style.navPrompt,
            tabIndex: 0,
            'data-files-workbench-nav-install-prompt': '',
          }, install.prompt),
          installError === true
            ? h('p', {
              style: { margin: 0, color: 'var(--dsw-alias-state-error-primary, #c0392b)', fontSize: 12 },
              'data-files-workbench-nav-auto-error': '',
            }, navInstallText('autoFailed'))
            : null,
          h('div', { style: style.navDialogActions },
            installMode === true
              ? h('button', {
                type: 'button',
                style: {
                  ...style.navPrimaryButton,
                  opacity: installing === true ? 0.6 : 1,
                  cursor: installing === true ? 'default' : 'pointer',
                },
                disabled: installing === true,
                'data-files-workbench-nav-auto': '',
                onClick: () => { void navInstallAndEnable() },
              }, installing === true
                ? navInstallText('autoInstalling', { server: install.server })
                  + (typeof install.startedAt === 'number'
                    ? ' ' + Math.max(0, Math.round((Date.now() - install.startedAt) / 1000)) + 's'
                    : '')
                : navInstallText('autoButton'))
              : h('button', {
                type: 'button',
                style: style.navPrimaryButton,
                'data-files-workbench-nav-copy-prompt': '',
                onClick: () => { void navCopyInstallPrompt() },
              }, install.copied === true
                ? navInstallText('copied')
                : install.copyFailed === true
                  ? navInstallText('failed')
                  : navInstallText('copy')),
            installMode === true
              ? h('button', {
                type: 'button',
                style: style.navSecondaryButton,
                'data-files-workbench-nav-copy-prompt': '',
                onClick: () => { void navCopyInstallPrompt() },
              }, install.copied === true
                ? navInstallText('copied')
                : install.copyFailed === true
                  ? navInstallText('failed')
                  : navInstallText('copy'))
              : h('button', {
                type: 'button',
                style: style.navSecondaryButton,
                onClick: navDismissInstall,
              }, props.t('support.close')))))
          const toastNode = toast === undefined ? null : h('div', {
            style: {
              ...style.navToast,
              ...(toast.cancelable === true || toast.closable === true || toast.action !== undefined
                ? { pointerEvents: 'auto', display: 'inline-flex', alignItems: 'center', gap: 10 }
                : null),
              ...(toast.closable === true ? { paddingRight: 26 } : null),
            },
            role: 'status',
            'data-files-workbench-nav-toast': '',
          }, toast.text,
          toast.action !== undefined
            ? h('button', {
              type: 'button',
              style: style.navToastAction,
              'data-files-workbench-nav-action': '',
              onClick: event => {
                event.stopPropagation()
                const action = toast.action
                navDismissToast()
                if (action !== undefined && typeof action.onClick === 'function') action.onClick()
              },
            }, toast.action.label)
            : null,
          toast.cancelable === true
            ? h('button', {
              type: 'button',
              style: style.navToastCancel,
              'data-files-workbench-nav-cancel': '',
              onClick: event => { event.stopPropagation(); navCancelQuery() },
            }, navMenuText('cancel'))
            : null,
          toast.closable === true
            ? h('button', {
              type: 'button',
              style: style.navToastClose,
              title: navMenuText('dismiss'),
              'aria-label': navMenuText('dismiss'),
              'data-files-workbench-nav-close': '',
              onClick: event => { event.stopPropagation(); navDismissToast() },
            }, '×')
            : null)
          if (pickerNode === null && toastNode === null && installNode === null) return null
          return h(React.Fragment, null, pickerNode, installNode, toastNode)
        }
