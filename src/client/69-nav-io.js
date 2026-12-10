        /* --------------------------------------------------------- navigation io */

        /* Browser side of code navigation: query route, per-pane history, picker, toast. */

        const NAV_ROUTE = '/files-workbench/lsp'
        const NAV_STATUS_ROUTE = '/files-workbench/lsp/status'
        const NAV_SETUP_ROUTE = '/files-workbench/lsp/setup'
        const NAV_RESOLVE_ROUTE = '/files-workbench/resolve'
        const NAV_TOAST_MS = 2600
        const NAV_GUIDE_FALLBACK = 'https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/语言服务.md'

        /* The local guide path the Host half reports, and the file types whose
         * install dialog the reader already dismissed this page session. */
        let navGuidePath = ''
        const navInstallDismissed = new Set()
        /* File types whose automatic provisioning already ran this page session. */
        const navAutoAttempted = new Set()

        let navState = { histories: {}, positions: {}, picker: undefined, toast: undefined, install: undefined }
        const navListeners = new Set()

        function navSnapshot() {
          return navState
        }

        /** Observe navigation state changes. / */
        function navSubscribe(listener) {
          navListeners.add(listener)
          return () => { navListeners.delete(listener) }
        }

        /** Publish one navigation state snapshot. / */
        function navPublish(next) {
          navState = next
          for (const listener of [...navListeners]) listener()
        }

        function useNavState() {
          return React.useSyncExternalStore(navSubscribe, navSnapshot, navSnapshot)
        }

        /** One pane's history; a pane without a record reads as empty. / */
        function navHistoryOf(key) {
          return navState.histories[key] ?? { back: [], forward: [] }
        }

        function navSetHistory(key, history) {
          navPublish({ ...navState, histories: { ...navState.histories, [key]: history } })
        }

        function navSetPosition(key, position) {
          navPublish({ ...navState, positions: { ...navState.positions, [key]: position } })
        }

        function navPushHistory(key, entry) {
          const history = navHistoryOf(key)
          navSetHistory(key, {
            back: [...history.back, entry].slice(-NAV_HISTORY_SIZE),
            forward: [],
          })
        }

        let navToastTimer = 0
        let navActiveQuery = null
        let navVueChecked = false
        let navStaleHostNotified = false

        function navCancelQuery() {
          const active = navActiveQuery
          if (active === undefined || active === null) return
          active.cancelled = true
          navActiveQuery = null
          try { active.controller.abort() } catch (_error) { /* already aborted */ }
          navClearToast()
          navShowToast(navMenuText('cancelled'))
        }

        function navShowToast(text, sticky, cancelable, durationMs, closable, action) {
          if (typeof text !== 'string' || text === '') return
          navPublish({
            ...navState,
            toast: {
              text,
              sticky: sticky === true,
              cancelable: cancelable === true,
              closable: closable === true,
              ...(action === undefined || action === null ? {} : { action }),
            },
          })
          if (navToastTimer !== 0) clearTimeout(navToastTimer)
          if (sticky === true) {
            navToastTimer = 0
            return
          }
          navToastTimer = setTimeout(() => {
            navToastTimer = 0
            if (navState.toast !== undefined) navPublish({ ...navState, toast: undefined })
          }, typeof durationMs === 'number' ? durationMs : NAV_TOAST_MS)
        }

        function navDismissToast() {
          if (navState.toast === undefined) return
          if (navToastTimer !== 0) clearTimeout(navToastTimer)
          navToastTimer = 0
          navPublish({ ...navState, toast: undefined })
        }

        function navClearToast() {
          if (navState.toast === undefined || navState.toast.sticky !== true) return
          if (navToastTimer !== 0) clearTimeout(navToastTimer)
          navToastTimer = 0
          navPublish({ ...navState, toast: undefined })
        }

        /** Ask the Host half to resolve one absolute path, following symlinks. / */
        async function navRequestResolve(path) {
          const controller = new AbortController()
          const timer = setTimeout(() => controller.abort(), 10000)
          try {
            const response = await fetch(NAV_RESOLVE_ROUTE, {
              method: 'POST',
              headers: { 'content-type': 'application/json', accept: 'application/json' },
              body: JSON.stringify({ path }),
              signal: controller.signal,
            })
            if (response.ok !== true) return { ok: false, code: 'http-' + response.status }
            const payload = await response.json()
            return payload !== null && typeof payload === 'object' ? payload : { ok: false, code: 'error' }
          } catch (_error) {
            return { ok: false, code: 'network' }
          } finally {
            clearTimeout(timer)
          }
        }

        /** The address to open for one file address: the symlink target when the Host resolves a link to a regular file, the same address otherwise. / */
        async function navResolveFileAddress(address) {
          if (getSnapshot().features?.symlinks === false) return { address }
          if (typeof address !== 'string' || !address.startsWith(FILE_PREFIX + 'session/')) return { address }
          const path = navAddressPathOf(address, FILE_PREFIX)
          const sessionId = navAddressSessionOf(address, FILE_PREFIX)
          if (typeof path !== 'string' || path === '' || sessionId === undefined) return { address }
          const result = await navRequestResolve(path)
          if (result.ok !== true) {
            return { address, ...(result.code === 'broken-symlink' ? { code: 'broken-symlink', target: result.target } : {}) }
          }
          if (result.symlink !== true || result.kind !== 'file' || result.path === path) return { address }
          return { address: fileAddressOf(sessionId, '', result.path), resolved: true, target: result.target }
        }

        function navSymlinkNotice(target) {
          const table = NAV_MENU_STRINGS[navActiveLocale()] ?? NAV_MENU_STRINGS.en
          const template = table.brokenSymlink ?? NAV_MENU_STRINGS.en.brokenSymlink ?? ''
          return navFillTemplate(template, { target: String(target === undefined || target === null ? '' : target) })
        }

        /** Map one failure to the message the user sees, naming the file type when the profile simply has no server for it. / */
        function navFailureText(code, extension) {
          const key = navMessageKeyFor(code)
          if (key === 'nav.noProvider' && extension !== '') return t(key, { ext: extension })
          return t(key)
        }

        /** Print one failure for diagnosis; the user never needs it, but the Console row names the exact code and file the Host refused. / */
        function navDebugFailure(code, filePath) {
          try {
            console.debug('files-workbench: navigation failed', { code, filePath })
          } catch (_error) { /* a closed console is not a failure */ }
        }

        /**
         * Reopen the install/configure dialog for one extension on demand.
         *
         * The first click per extension does one automatic setup attempt and one
         * dialog; after dismissal later clicks only show a light toast. That kept
         * the page from nagging, but left no way back without reloading. The
         * toast's action button calls this: it retries detection (never installs
         * on its own) and shows the same dialog again.
         */
        async function navReopenInstall(extension, hit, options) {
          navInstallDismissed.delete(extension)
          const setup = await navRequestSetup(extension, false)
          if (setup.ok === true) {
            navCache.clear()
            if (hit !== undefined) void navJump(hit, options, true)
            else navShowToast(navInstallText('autoReady', { ext: extension }))
            return
          }
          if (setup.status === 'needs-install') {
            if (typeof setup.manualCommand === 'string') {
              navShowInstallDialog(extension, {
                mode: 'install',
                manualCommand: setup.manualCommand,
                manualRequires: setup.manualRequires,
                hit,
                options,
              })
              return
            }
            navShowInstallDialog(extension, { mode: 'install', package: setup.package, hit, options })
            return
          }
          if (setup.status === 'needs-manual-install') {
            navShowInstallDialog(extension, {
              mode: 'install',
              manualCommand: setup.command,
              manualRequires: setup.requires,
              hit,
              options,
            })
            return
          }
          navShowInstallDialog(extension, { mode: 'copy', hit, options })
        }

        /** Whether a failure should open the install dialog instead of a toast. / */
        function navWantsInstallDialog(code, extension) {
          if (extension === '') return false
          if (code !== 'LSP_UNAVAILABLE' && code !== 'lsp-unavailable') return false
          return navInstallDismissed.has(extension) !== true
        }

        /** The page's active locale, falling back to English. / */
        function navActiveLocale() {
          try {
            const active = ctx.locale.getLocale?.().active
            return typeof active === 'string' && active !== '' ? active : 'en'
          } catch (_error) {
            return 'en'
          }
        }

        /** One install-dialog string in the current language. / */
        function navInstallText(key, values) {
          const table = NAV_INSTALL_STRINGS[navActiveLocale()] ?? NAV_INSTALL_STRINGS.en
          const template = table[key] ?? NAV_INSTALL_STRINGS.en[key] ?? ''
          return navFillTemplate(template, values)
        }

        /** One feature-switch menu label in the current language. / */
        function navMenuText(key) {
          const table = NAV_MENU_STRINGS[navActiveLocale()] ?? NAV_MENU_STRINGS.en
          return table[key] ?? NAV_MENU_STRINGS.en[key] ?? key
        }

        /** Open the missing-language-service dialog with a copyable install brief. / */
        function navShowInstallDialog(extension, extra) {
          const options = extra === undefined ? {} : extra
          const baseServer = navServerHintFor(extension) || navInstallText('unknown')
          /* Non-npm servers (gopls, rust-analyzer, …) carry the terminal command
           * in the copyable brief, so a failed/one-click path still leaves the
           * reader with something actionable. */
          const manual = typeof options.manualCommand === 'string' && options.manualCommand !== ''
            ? `（该语言服务器不是 npm 包，需要 ${options.manualRequires ?? '系统工具链'}；安装命令：${options.manualCommand}）`
            : ''
          const server = baseServer + manual
          const guide = navGuidePath === '' ? NAV_GUIDE_FALLBACK : navGuidePath
          const basePrompt = navInstallText('prompt', { ext: extension, server, guide })
          const failure = typeof options.failure === 'string' && options.failure !== ''
            ? `\n\n（上次自动安装失败：${options.failure}）`
            : ''
          navPublish({
            ...navState,
            install: {
              ext: extension,
              server: baseServer,
              prompt: basePrompt + failure,
              mode: options.mode === 'install'
                && (typeof options.package === 'string'
                  || (typeof options.manualCommand === 'string' && options.manualCommand !== ''))
                ? 'install'
                : 'copy',
              packageName: options.package,
              manualCommand: options.manualCommand,
              hit: options.hit,
              jumpOptions: options.options,
              installing: false,
              error: false,
              copied: false,
              copyFailed: false,
            },
          })
        }

        /** Run the one-click install-and-enable path for the open dialog. / */
        async function navInstallAndEnable() {
          const install = navState.install
          if (install === undefined || install.mode !== 'install' || install.installing === true) return
          navPublish({ ...navState, install: { ...install, installing: true, error: false, startedAt: Date.now() } })
          const runManual = typeof install.manualCommand === 'string' && install.manualCommand !== ''
          const result = await navRequestSetup(install.ext, true, { runManual })
          if (result.ok === true) {
            navPublish({ ...navState, install: undefined })
            navAutoAttempted.add(install.ext)
            navCache.clear()
            if (install.ext === '.vue') {
              /* The running Host still serves the old Vue flavor: the pinned
               * one is in place for the next launch. */
              navShowToast(navMenuText('vueUnsupported'), false, false, 15000, true)
              return
            }
            navShowToast(navInstallText('autoReady', { ext: install.ext }))
            if (install.hit !== undefined) void navJump(install.hit, install.jumpOptions, true)
            return
          }
          /* Never dead-end: keep the dialog open with the exact command and a
           * copyable AI brief so permissions/network failures can be resolved. */
          navShowInstallDialog(install.ext, {
            mode: 'copy',
            manualCommand: typeof result.command === 'string' ? result.command : undefined,
            package: result.package,
            failure: result.status === 'install-failed' || result.status === 'install-unavailable'
              ? result.status
              : String(result.status ?? 'error'),
            hit: install.hit,
            options: install.jumpOptions,
          })
        }

        function navDismissInstall() {
          const install = navState.install
          if (install === undefined) return
          navInstallDismissed.add(install.ext)
          navPublish({ ...navState, install: undefined })
        }

        /** Copy the install brief to the clipboard and report the outcome on the button itself (the dialog stays open for a manual selection fallback). / */
        async function navCopyInstallPrompt() {
          const install = navState.install
          if (install === undefined) return
          const copied = await navWriteClipboard(install.prompt)
          navPublish({ ...navState, install: { ...install, copied, copyFailed: copied !== true } })
        }

        /** Write one string to the clipboard, preferring the async API. / */
        async function navWriteClipboard(text) {
          try {
            if (navigator.clipboard !== undefined && typeof navigator.clipboard.writeText === 'function') {
              await navigator.clipboard.writeText(text)
              return true
            }
          } catch (_error) {
            /* Permission denied or an insecure context: fall through. */
          }
          try {
            const area = document.createElement('textarea')
            area.value = text
            area.setAttribute('readonly', '')
            area.setAttribute('data-files-workbench-copy', '')
            area.style.position = 'fixed'
            area.style.top = '-1000px'
            area.style.opacity = '0'
            document.body.append(area)
            area.select()
            const copied = typeof document.execCommand === 'function' ? document.execCommand('copy') : false
            area.remove()
            return copied === true
          } catch (_error) {
            return false
          }
        }

        const navCache = createNavCache()

        /** Run one definition query through the Host bridge. / */
        async function navRequestQuery(sessionId, filePath, position, options) {
          const external = options === undefined ? undefined : options.signal
          const timeoutMs = options !== undefined && typeof options.timeoutMs === 'number' ? options.timeoutMs : NAV_QUERY_TIMEOUT
          const controller = new AbortController()
          const timer = setTimeout(() => controller.abort(), timeoutMs)
          const onAbort = () => { try { controller.abort() } catch (_error) { /* already aborted */ } }
          if (external !== undefined) {
            if (external.aborted === true) return { ok: false, code: 'cancelled' }
            external.addEventListener('abort', onAbort, { once: true })
          }
          try {
            const response = await fetch(NAV_ROUTE, {
              method: 'POST',
              headers: { 'content-type': 'application/json', accept: 'application/json' },
              body: JSON.stringify({ sessionId, filePath, position }),
              signal: controller.signal,
            })
            if (response.ok !== true) return { ok: false, code: 'http-' + response.status }
            const payload = await response.json()
            if (payload === null || typeof payload !== 'object' || payload.ok !== true) {
              return { ok: false, code: payload !== null && typeof payload === 'object' && typeof payload.code === 'string' ? payload.code : 'lsp-failed' }
            }
            return { ok: true, locations: Array.isArray(payload.locations) ? payload.locations : [] }
          } catch (error) {
            if (external !== undefined && external.aborted === true) return { ok: false, code: 'cancelled' }
            return { ok: false, code: error !== null && error !== undefined && error.name === 'AbortError' ? 'timeout' : 'network' }
          } finally {
            clearTimeout(timer)
            if (external !== undefined) external.removeEventListener('abort', onAbort)
          }
        }

        /** Ask the Host half to detect, optionally install, register, and persist one extension's language server. / */
        async function navRequestSetup(extension, install, extra) {
          const controller = new AbortController()
          const timeout = install === true ? 900000 : 45000
          const timer = setTimeout(() => controller.abort(), timeout)
          try {
            const response = await fetch(NAV_SETUP_ROUTE, {
              method: 'POST',
              headers: { 'content-type': 'application/json', accept: 'application/json' },
              body: JSON.stringify({
                extension,
                install: install === true,
                ...(extra !== undefined && extra.runManual === true ? { runManual: true } : {}),
              }),
              signal: controller.signal,
            })
            if (response.ok !== true) return { ok: false, status: 'http-' + response.status }
            const payload = await response.json()
            if (payload === null || typeof payload !== 'object') return { ok: false, status: 'error' }
            return payload
          } catch (error) {
            return { ok: false, status: error !== null && error !== undefined && error.name === 'AbortError' ? 'timeout' : 'network' }
          } finally {
            clearTimeout(timer)
          }
        }

        /** Resolve a click into definition rows, reusing a recent answer. / */
        async function navLookup(hit, options) {
          const filePath = navAddressPathOf(hit.address, FILE_PREFIX)
          if (typeof filePath !== 'string' || filePath === '') return { ok: false, code: 'bad-address' }
          const position = navClampPosition(hit.line - 1, hit.character)
          const key = filePath + '|' + position.line + '|' + position.character
          const cached = navCache.get(key)
          if (cached !== undefined) return cached
          const result = await navRequestQuery(hit.sessionId, filePath, position, options)
          if (result.ok === true) navCache.set(key, result)
          return result
        }

        /** Open one resolved location. A cross-file jump gives up the clicked tab in place (an editor's Go to Definition); `newTab` is the Shift variant that keeps both files open. / */
        function navCommit(hit, target, options) {
          const key = navKeyOf(hit.sessionId, hit.paneId)
          /* A Windows host hands back `C:\\dir\\file.ts`; addresses are POSIX-shaped,
           * so the target path is normalized before it becomes an address. */
          const targetPath = typeof target.path === 'string' ? target.path.replace(/\\/g, '/') : ''
          const address = fileAddressOf(hit.sessionId, '', targetPath)
          navPushHistory(key, { address: hit.address, line: hit.line })
          navSetPosition(key, { address, line: target.line })
          /* The menu's preview mode decides how a cross-file jump lands: "tabs"
           * opens the definition in its own tab, "replace" rewrites the current
           * one. Shift always forces a new tab, and a same-file jump only moves
           * the reader to the line. */
          const newTab = (options !== undefined && options.newTab === true)
            || (address !== hit.address && previewModeOf(sessionKey(hit.sessionId)) === 'tabs')
          try {
            if (address === hit.address) {
              ctx.sidebarRight.openResource(address, { params: { line: target.line } })
            } else if (newTab) {
              routedAt.set(address, Date.now())
              const openOptions = { params: { line: target.line } }
              if (hit.paneId !== undefined) openOptions.paneId = hit.paneId
              ctx.sidebarRight.openResource(address, openOptions)
            } else {
              ctx.sidebarRight.openResource(address, { replaceTab: hit.tabId, params: { line: target.line } })
            }
          } catch (_error) {
            navShowToast(t('nav.failed'))
          }
        }

        /** Run one click: no definition, one definition, or a picker. / */
        async function navJump(hit, options, autoRetry) {
          if (navState.picker !== undefined) return
          const filePath = navAddressPathOf(hit.address, FILE_PREFIX) ?? ''
          const extension = navExtensionOf(filePath)
          /* Vue: check the installed flavor first. Volar 3.x cannot answer
           * definitions through the generic channel; the setup route offers the
           * pinned compatible Volar 1.x (in-process TypeScript) instead. */
          if (extension === '.vue' && navVueChecked !== true) {
            navVueChecked = true
            const setup = await navRequestSetup(extension, false)
            if (setup.status === 'needs-install') {
              navShowInstallDialog(extension, { mode: 'install', package: setup.package, hit, options })
              return
            }
            /* ready / already-served: the compatible server is in place (a
             * persisted one is served by the profile provider), so fall through
             * to the query instead of asking for another restart. */
          }
          const started = Date.now()
          const controller = new AbortController()
          const active = { controller, cancelled: false, started }
          navActiveQuery = active
          const waitingText = () => {
            const seconds = Math.max(0, Math.round((Date.now() - started) / 1000))
            return navFillTemplate(navMenuText('waiting'), { seconds })
          }
          const slowTimer = setTimeout(() => {
            if (navActiveQuery === active) navShowToast(waitingText(), true, true)
          }, 1200)
          const interval = setInterval(() => {
            if (navActiveQuery === active && navState.toast !== undefined && navState.toast.sticky === true) {
              navShowToast(waitingText(), true, true)
            }
          }, 1000)
          const timeoutMs = extension === '.vue' ? NAV_VUE_TIMEOUT : NAV_QUERY_TIMEOUT
          const result = await navLookup(hit, { signal: controller.signal, timeoutMs })
          clearTimeout(slowTimer)
          clearInterval(interval)
          if (navActiveQuery === active) navActiveQuery = undefined
          if (active.cancelled === true || result.code === 'cancelled') return
          if (result.ok !== true) {
            navClearToast()
            navDebugFailure(result.code, filePath)
            if (result.code === 'timeout') {
              if (extension === '.vue') {
                navShowToast(navMenuText('vueUnsupported'), false, false, 15000, true)
                return
              }
              const seconds = Math.max(1, Math.round((Date.now() - started) / 1000))
              navShowToast(navFillTemplate(navMenuText('timeout'), { seconds }), false, false, 8000)
              return
            }
            const noServer = result.code === 'LSP_UNAVAILABLE' || result.code === 'lsp-unavailable'
            if (noServer && extension !== '' && autoRetry !== true && navAutoAttempted.has(extension) !== true) {
              navAutoAttempted.add(extension)
              navShowToast(navInstallText('autoSetup', { ext: extension }))
              const setup = await navRequestSetup(extension, false)
              if (setup.ok === true) {
                navCache.clear()
                void navJump(hit, options, true)
                return
              }
              if (setup.status === 'needs-install') {
                if (typeof setup.manualCommand === 'string') {
                  navShowInstallDialog(extension, {
                    mode: 'install',
                    manualCommand: setup.manualCommand,
                    manualRequires: setup.manualRequires,
                    hit,
                    options,
                  })
                  return
                }
                navShowInstallDialog(extension, { mode: 'install', package: setup.package, hit, options })
                return
              }
              if (setup.status === 'needs-manual-install') {
                navShowInstallDialog(extension, {
                  mode: 'install',
                  manualCommand: setup.command,
                  manualRequires: setup.requires,
                  hit,
                  options,
                })
                return
              }
              if (setup.status !== 'unsupported') {
                navShowToast(navInstallText('autoFailed'))
              }
              navShowInstallDialog(extension, { mode: 'copy', hit, options })
              return
            }
            if (navWantsInstallDialog(result.code, extension)) {
              navShowInstallDialog(extension, { mode: 'copy', hit, options })
              return
            }
            if (extension !== '' && (result.code === 'LSP_UNAVAILABLE' || result.code === 'lsp-unavailable')) {
              /* The one-shot automatic attempt is used up or the dialog was
               * dismissed: keep the light toast, but offer a way back into the
               * dialog without reloading the page. */
              navShowToast(navFailureText(result.code, extension), false, false, NAV_TOAST_MS, true, {
                label: navInstallText('configure'),
                onClick: () => { void navReopenInstall(extension, hit, options) },
              })
              return
            }
            navShowToast(navFailureText(result.code, extension))
            return
          }
          navClearToast()
          const locations = navDedupeLocations(result.locations)
          if (locations.length === 0) {
            navShowToast(t('nav.noDefinition'))
            return
          }
          if (locations.length === 1) {
            navCommit(hit, locations[0], options)
            return
          }
          navPublish({ ...navState, picker: { hit, locations, options } })
        }

        /** Open one address at one line, replacing a tab when one is named. / */
        function navOpenAddress(address, line, tabId) {
          try {
            if (typeof tabId === 'string' && tabId !== '') {
              ctx.sidebarRight.openResource(address, { replaceTab: tabId, params: { line } })
            } else {
              ctx.sidebarRight.openResource(address, { params: { line } })
            }
          } catch (_error) {
            navShowToast(t('nav.failed'))
          }
        }

        /** Walk one pane's history backwards. / */
        function navGoBack(key, tabId) {
          const history = navHistoryOf(key)
          const entry = history.back[history.back.length - 1]
          if (entry === undefined) return
          const current = navState.positions[key]
          navSetHistory(key, {
            back: history.back.slice(0, -1),
            forward: current === undefined ? history.forward : [...history.forward, current].slice(-NAV_HISTORY_SIZE),
          })
          navSetPosition(key, entry)
          navOpenAddress(entry.address, entry.line, tabId)
        }

        /** Walk one pane's history forwards. / */
        function navGoForward(key, tabId) {
          const history = navHistoryOf(key)
          const entry = history.forward[history.forward.length - 1]
          if (entry === undefined) return
          const current = navState.positions[key]
          navSetHistory(key, {
            back: current === undefined ? history.back : [...history.back, current].slice(-NAV_HISTORY_SIZE),
            forward: history.forward.slice(0, -1),
          })
          navSetPosition(key, entry)
          navOpenAddress(entry.address, entry.line, tabId)
        }

        /** Pick one of several definitions. / */
        function navChoosePicker(index) {
          const picker = navState.picker
          if (picker === undefined) return
          const target = picker.locations[index]
          if (target === undefined) return
          navPublish({ ...navState, picker: undefined })
          navCommit(picker.hit, target, picker.options)
        }

        function navDismissPicker() {
          if (navState.picker !== undefined) navPublish({ ...navState, picker: undefined })
        }

        /** Attach the preview listeners; returns their disposer. / */
        function navAttach() {
          const mac = navIsMac()
          let pressedMeta = false
          let pressedControl = false

          const onClick = event => {
            if (event.button !== 0) return
            if (event.altKey === true) return
            if (!navModifierHeld(mac, event)) return
            const hit = navHitTest(event)
            if (hit === undefined) return
            event.preventDefault()
            event.stopPropagation()
            navHideUnderline()
            void navJump(hit, { newTab: event.shiftKey === true })
          }

          const onMove = event => {
            navTrackPointer(event.clientX, event.clientY)
            navTrackModifier(navModifierHeld(mac, event))
            navRefreshHover()
          }

          const onKey = event => {
            if (event.key !== 'Meta' && event.key !== 'Control') return
            if (event.key === 'Meta') pressedMeta = event.type === 'keydown'
            else pressedControl = event.type === 'keydown'
            navTrackModifier(mac ? pressedMeta : pressedControl)
            navRefreshHover()
          }

          const onScroll = () => { navHideUnderline() }
          const onBlur = () => {
            pressedMeta = false
            pressedControl = false
            navTrackModifier(false)
            navHideUnderline()
          }
          const onLeave = event => {
            if (event.relatedTarget === null || event.relatedTarget === undefined) navHideUnderline()
          }

          document.addEventListener('click', onClick, true)
          document.addEventListener('mousemove', onMove, true)
          document.addEventListener('keydown', onKey, true)
          document.addEventListener('keyup', onKey, true)
          document.addEventListener('scroll', onScroll, true)
          document.addEventListener('mouseout', onLeave, true)
          window.addEventListener('blur', onBlur)
          return () => {
            document.removeEventListener('click', onClick, true)
            document.removeEventListener('mousemove', onMove, true)
            document.removeEventListener('keydown', onKey, true)
            document.removeEventListener('keyup', onKey, true)
            document.removeEventListener('scroll', onScroll, true)
            document.removeEventListener('mouseout', onLeave, true)
            window.removeEventListener('blur', onBlur)
            navHideUnderline()
          }
        }

        function installNavigationFeature() {
          let cleanup
          let active = false
          const sync = () => {
            const want = getSnapshot().features?.navigation !== false
            if (want === active) return
            active = want
            if (want) {
              cleanup = installNavigation()
              return
            }
            if (cleanup !== undefined) {
              cleanup()
              cleanup = undefined
            }
            navHideUnderline()
            navDismissPicker()
            navClearToast()
            if (navState.install !== undefined) navPublish({ ...navState, install: undefined })
          }
          const off = subscribe(sync)
          sync()
          return () => {
            off()
            if (cleanup !== undefined) cleanup()
          }
        }

        function installNavigation() {
          let cleanup
          let disposed = false
          let probe
          try {
            probe = fetch(NAV_STATUS_ROUTE, { headers: { accept: 'application/json' } })
          } catch (error) {
            probe = Promise.reject(error)
          }
          Promise.resolve(probe)
            .then(response => (response.ok === true ? response.json() : undefined))
            .then(payload => {
              if (payload === null || typeof payload !== 'object') return false
              if (typeof payload.guide === 'string' && payload.guide !== '') navGuidePath = payload.guide
              if (payload.hostRevision !== NAV_HOST_REVISION && navStaleHostNotified !== true) {
                navStaleHostNotified = true
                navShowToast(navMenuText('hostStale'), false, false, 15000, true)
              }
              return payload.available === true
            })
            .catch(() => false)
            .then(available => {
              if (disposed || available !== true) return
              cleanup = navAttach()
            })
          return () => {
            disposed = true
            if (cleanup !== undefined) {
              cleanup()
              cleanup = undefined
            }
          }
        }
