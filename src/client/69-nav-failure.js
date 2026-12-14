        /* ------------------------------------------------------ navigation failure */

        /* Failure presentation and the install/reopen recovery paths. This
         * section owns what the reader sees; 69-nav-io owns when a navigation
         * runs. Keeping the policy here leaves the orchestration section inside
         * the 800-line budget. */

        /* The missing-Host-route notice is a page-session diagnosis: one toast
         * is enough, repeated clicks must not re-nag. */
        let navRouteMissingNotified = false

        /** Map one failure to the message the user sees, naming the file type when the profile simply has no server for it. / */
        function navFailureText(code, extension) {
          const key = navMessageKeyFor(code)
          if (key === 'nav.noProvider' && extension !== '') return t(key, { ext: extension })
          return t(key)
        }

        /** Print one failure for diagnosis; the user never needs it, but a
         * Console warning names the exact code, file, and whether the request
         * had to fall back to a file-only query. / */
        function navDebugFailure(code, filePath, sessionId) {
          try {
            console.warn('files-workbench: navigation failed', {
              code,
              filePath,
              sessionId: typeof sessionId === 'string' && sessionId !== '' ? 'present' : 'missing',
            })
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
          if (navServerHintFor(extension) === '') return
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
          if (navServerHintFor(extension) === '') return false
          if (code !== 'LSP_UNAVAILABLE' && code !== 'lsp-unavailable') return false
          return navInstallDismissed.has(extension) !== true
        }


        /**
         * Present one failed navigation: timeout, missing route, transport
         * failure, missing server, or a generic code. The caller has already
         * checked cancellation and the navigation generation.
         * @param hit - the click that started the query.
         * @param options - navigation options.
         * @param result - `{ ok:false, code, message? }` from the transport.
         * @param extension - lowercase file extension.
         * @param started - query start time for elapsed messages.
         * @param autoRetry - whether the automatic setup retry already ran.
         * @param generation - navigation generation that requested this failure.
         * @returns nothing; the failure has been presented.
         */
        async function navHandleFailure(hit, options, result, extension, started, autoRetry, generation) {
          const filePath = navAddressPathOf(hit.address, FILE_PREFIX) ?? ''
          navClearToast()
          navDebugFailure(result.code, filePath, hit.sessionId)
          if (result.code === 'timeout') {
            if (extension === '.vue') {
              navShowToast(navMenuText('vueUnsupported'), false, false, 15000, true)
              return
            }
            const seconds = Math.max(1, Math.round((Date.now() - started) / 1000))
            navShowToast(navFillTemplate(navMenuText('timeout'), { seconds }), false, false, 8000)
            return
          }
          /* The Host half is only mounted at launch: a route that is missing,
           * rejects POST, or predates this client answers here. Reopening
           * cannot fix that, restarting DSH can. */
          if (result.code === 'method-not-allowed' || result.code === 'http-404' || result.code === 'http-405') {
            if (navRouteMissingNotified !== true) {
              navRouteMissingNotified = true
              navShowToast(navMenuText('hostStale'), false, false, 15000, true)
            }
            return
          }
          /* A transport blip, an internal error, or a request the loaded Host
           * half could not understand: offer a retry, but never leave the toast
           * on screen forever. A 503 in particular means the Host half is not
           * ready; the reader needs to be able to dismiss it and restart DSH. */
          const retryable = result.code === 'network' || result.code === 'internal'
            || result.code === 'invalid-arguments' || result.code === 'invalid-json'
            || result.code === 'http-400' || result.code === 'http-500'
            || result.code === 'http-502' || result.code === 'http-503' || result.code === 'http-504'
          if (retryable) {
            navShowToast(navFailureText(result.code, extension), false, false, 15000, true, {
              label: navMenuText('retry'),
              onClick: () => { void navJump(hit, options) },
            })
            return
          }
          const noServer = result.code === 'LSP_UNAVAILABLE' || result.code === 'lsp-unavailable'
          const installable = navServerHintFor(extension) !== ''
          if (noServer && extension !== '' && installable && autoRetry !== true && navAutoAttempted.has(extension) !== true) {
            navAutoAttempted.add(extension)
            navShowToast(navInstallText('autoSetup', { ext: extension }))
            const setup = await navRequestSetup(extension, false)
            if (generation !== navGeneration) return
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
            if (setup.status === 'unsupported') {
              navShowToast(navFailureText(result.code, extension))
              return
            }
            navShowToast(navInstallText('autoFailed'))
            navShowInstallDialog(extension, { mode: 'copy', hit, options })
            return
          }
          if (navWantsInstallDialog(result.code, extension)) {
            navShowInstallDialog(extension, { mode: 'copy', hit, options })
            return
          }
          if (extension !== '' && navServerHintFor(extension) !== ''
            && (result.code === 'LSP_UNAVAILABLE' || result.code === 'lsp-unavailable')) {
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
