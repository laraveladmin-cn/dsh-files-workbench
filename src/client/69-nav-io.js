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
        /* Every click owns a generation; an older query may not commit after a
         * newer click (or a cancel) has started. */
        let navGeneration = 0
        let navVueChecked = false
        let navStaleHostNotified = false

        function navCancelQuery() {
          navGeneration += 1
          const active = navActiveQuery
          if (active === undefined || active === null) return
          active.cancelled = true
          navActiveQuery = null
          try { active.controller.abort() } catch (_error) { /* already aborted */ }
          navClearToast()
          navShowToast(navMenuText('cancelled'))
        }

        /**
         * Begin one navigation generation, invalidating and aborting any older
         * request. The newest click owns the UI; a stale response is dropped by
         * comparing its captured generation before commit or toast.
         * @returns the new generation token.
         */
        function navBeginGeneration() {
          navGeneration += 1
          navClearToast()
          /* A click belongs to the preview the user is looking at now; a
           * stale install dialog from another file/session must not cover it. */
          if (navState.install !== undefined) navPublish({ ...navState, install: undefined })
          const active = navActiveQuery
          if (active !== null && active !== undefined) {
            active.cancelled = true
            navActiveQuery = null
            try { active.controller.abort() } catch (_error) { /* already aborted */ }
          }
          return navGeneration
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
          const rawPath = navAddressPathOf(address, FILE_PREFIX)
          const sessionId = navAddressSessionOf(address, FILE_PREFIX)
          if (typeof rawPath !== 'string' || rawPath === '' || sessionId === undefined) return { address }
          const path = navAbsoluteFilePath(rawPath, sessionId)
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
              sessionId: options.hit === undefined ? undefined : options.hit.sessionId,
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

        /**
         * Make a preview address absolute before it reaches the Host route.
         * Host file tabs may carry workspace-relative paths (a chat file link,
         * a restored tab); the LSP route deliberately requires absolute paths.
         * The Session cwd is the workspace root in DSH, and the Host repeats
         * the same resolution for older clients.
         * @param path - path decoded from a file address.
         * @param sessionId - owning Session id, when the address carries one.
         * @returns the absolute path when resolvable, the input otherwise.
         */
        function navAbsoluteFilePath(path, sessionId) {
          if (typeof path !== 'string' || path === '') return path
          if (path.startsWith('/') || /^[A-Za-z]:[\\/]/.test(path) || path.startsWith('\\\\')) return path
          try {
            const session = ctx.sessions.list.getSnapshot().byId[sessionId]
            const cwd = session === undefined || session === null ? undefined : session.cwd
            if (typeof cwd === 'string' && cwd !== '') {
              const base = cwd.replace(/[\\/]+$/, '')
              const relative = path.replace(/^\.?[\\/]/, '')
              return base + '/' + relative
            }
          } catch (_error) { /* a missing Session list is not fatal */ }
          return path
        }

        /** Resolve a click into definition rows, reusing a recent answer. / */
        async function navLookup(hit, options) {
          const filePath = navAbsoluteFilePath(navAddressPathOf(hit.address, FILE_PREFIX), hit.sessionId)
          if (typeof filePath !== 'string' || filePath === '') return { ok: false, code: 'bad-address' }
          const position = navClampPosition(hit.line - 1, hit.character)
          const key = String(hit.sessionId ?? '') + '|' + filePath + '|' + position.line + '|' + position.character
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
          const generation = navBeginGeneration()
          const filePath = navAbsoluteFilePath(navAddressPathOf(hit.address, FILE_PREFIX) ?? '', hit.sessionId)
          const extension = navExtensionOf(filePath)
          /* A profile whose Host reports no LSP seam cannot be repaired by the
           * language-server installer: say so instead of opening a copy dialog
           * that would not change the outcome. */
          if (navSeamAvailable === false) {
            /* The first status answer can arrive before the LSP plugin finishes
             * activating; a permanent false would block a seam that mounts a
             * moment later. Revalidate on demand before refusing the click. */
            await navProbeStatus(true)
            if (generation !== navGeneration) return
            if (navSeamAvailable === false) {
              navDebugFailure('lsp-unavailable', filePath, hit.sessionId)
              navShowToast(t('nav.unavailable'))
              return
            }
          }
          /* Vue: check the installed flavor first. Volar 3.x cannot answer
           * definitions through the generic channel; the setup route offers the
           * pinned compatible Volar 1.x (in-process TypeScript) instead. */
          if (extension === '.vue' && navVueChecked !== true) {
            navVueChecked = true
            const setup = await navRequestSetup(extension, false)
            if (generation !== navGeneration) return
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
          const active = { controller, cancelled: false, started, generation }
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
          if (generation !== navGeneration) return
          if (active.cancelled === true || result.code === 'cancelled') return
          if (result.ok !== true) {
            await navHandleFailure(hit, options, result, extension, started, autoRetry, generation)
            return
          }

          navClearToast()
          /* A working route clears the one-shot diagnosis so a later Host
           * restart surfaces its own notice again. */
          navRouteMissingNotified = false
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
            /* A click is the best moment to recover a status probe that failed
             * during boot: it refreshes the guide path / revision notice and
             * never blocks the query below. */
            void navProbeStatus()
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
          let disposed = false
          let timer = 0
          let attempt = 0
          const delays = [1000, 3000, 10000, 30000]
          const schedule = () => {
            if (disposed || navStatusKnown) return
            void navProbeStatus(true).then(ok => {
              if (disposed || ok === true || navStatusKnown) return
              /* Four probes cover a normal Host restart; after that a tab
               * becoming visible or the next click recovers the status instead
               * of a permanent 30s poll. */
              if (attempt >= delays.length) return
              const wait = delays[attempt]
              attempt += 1
              timer = setTimeout(schedule, wait)
            })
          }
          const onVisible = () => {
            if (document.visibilityState !== 'visible') return
            attempt = 0
            schedule()
          }
          document.addEventListener('visibilitychange', onVisible)
          schedule()
          /* Attach first: a status probe that fails during boot must not cost
           * this page its navigation for the rest of the session. */
          const detach = navAttach()
          try { localStorage.removeItem('dsh-files-workbench.diag.v1') } catch (_error) { /* cleanup only */ }
          const offMounted = ctx.sidebarRight.mounted?.subscribe?.(() => {
            const install = navState.install
            if (install === undefined) return
            const installSession = install.sessionId
            let mounted
            try { mounted = ctx.sidebarRight.mounted?.getSnapshot?.() } catch (_error) { mounted = undefined }
            if (typeof installSession === 'string' && typeof mounted === 'string' && installSession !== mounted) {
              navPublish({ ...navState, install: undefined })
            }
          })
          return () => {
            disposed = true
            if (typeof offMounted === 'function') offMounted()
            document.removeEventListener('visibilitychange', onVisible)
            if (timer !== 0) {
              clearTimeout(timer)
              timer = 0
            }
            detach()
          }
        }
