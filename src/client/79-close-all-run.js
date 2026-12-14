        /* ------------------------------------------------ cross-session close run */

        /* Suppresses the plugin's own auto-pin and preview-router reactions while
         * the dialog activates saved sessions; cleared in the run's finally. */
        let closeAllActive = false

        /** Start the guard: no new preview panes or routed tabs while it runs. */
        function closeAllGuardStart() {
          closeAllActive = true
          cancelAllPreviewPaneRetries()
        }

        /** Stop the guard. The router already marked the tabs it saw as seen. */
        function closeAllGuardEnd() {
          closeAllActive = false
        }

        /** Wait until the host has minted a session's sidebar store. */
        async function closeAllWaitForStore(sessionId, signal, timeoutMs = 1500) {
          const started = Date.now()
          while (Date.now() - started < timeoutMs) {
            if (signal !== undefined && signal.aborted) return false
            let tabs = []
            try { tabs = ctx.sidebarRight.tabsIn(sessionId) } catch (_error) { tabs = [] }
            if (tabs.length > 0) return true
            await new Promise(resolve => setTimeout(resolve, 32))
          }
          try { return ctx.sidebarRight.tabsIn(sessionId).length > 0 } catch (_error) { return false }
        }

        /**
         * Close one session's planned tabs in guide-first/terminal-last order.
         * Returns counts for the completion page; never throws for one tab.
         */
        async function closeAllSessionTabs(sessionId, planned, signal, progress, forceGuides) {
          let closed = 0
          let failed = 0
          let protectedCount = 0
          let helperTabId
          let currentTabs = []
          try { currentTabs = ctx.sidebarRight.tabsIn(sessionId) } catch (_error) { currentTabs = [] }
          const soleGuide = currentTabs.length === 1 && currentTabs[0].kind === 'guide'
          /* DSH protects a guide that is the only tab of the only docked pane.
           * When the reader explicitly opts in, open a temporary Files page in
           * the same session first; the guide is then closeable. The helper is
           * closed after the guide, so the final pane is as empty as requested. */
          if (forceGuides === true && soleGuide
            && ctx.sidebarRight.mounted.getSnapshot() === sessionId
            && typeof ctx.sidebarRight.openTab === 'function') {
            try { ctx.sidebarRight.openTab('files', { preferNewPane: true }) } catch (_error) { /* counted below */ }
            const started = Date.now()
            while (Date.now() - started < 1500) {
              try { currentTabs = ctx.sidebarRight.tabsIn(sessionId) } catch (_error) { currentTabs = [] }
              const helper = currentTabs.find(tab => tab.kind !== 'guide')
              if (helper !== undefined) { helperTabId = helper.id; break }
              if (currentTabs.length === 1 && currentTabs[0].kind !== 'guide') { helperTabId = currentTabs[0].id; break }
              await new Promise(resolve => setTimeout(resolve, 32))
            }
            if (helperTabId === undefined) {
              protectedCount += planned.length
              for (let index = 0; index < planned.length; index += 1) {
                if (progress !== undefined) progress()
              }
              return { closed, failed, protected: protectedCount }
            }
          }
          const ordered = closeAllCloseOrder(planned)
          for (const record of ordered) {
            if (signal !== undefined && signal.aborted) break
            let current = []
            try { current = ctx.sidebarRight.tabsIn(sessionId) } catch (_error) { current = [] }
            if (!current.some(tab => tab.id === record.tabId)) {
              /* Already closed elsewhere: it is no longer occupying anything. */
              closed += 1
              if (progress !== undefined) progress()
              continue
            }
            try {
              if (typeof ctx.sidebarRight.closeIn === 'function') {
                ctx.sidebarRight.closeIn(sessionId, record.tabId)
              } else if (ctx.sidebarRight.mounted.getSnapshot() === sessionId && typeof ctx.sidebarRight.close === 'function') {
                ctx.sidebarRight.close(record.tabId)
              } else {
                throw new Error('close-unavailable')
              }
            } catch (_error) {
              /* The host may throw from tab cleanup after removing the tab; the
               * post-close inventory below decides whether it really survived. */
            }
            await Promise.resolve()
            let after = []
            try { after = ctx.sidebarRight.tabsIn(sessionId) } catch (_error) { after = [] }
            if (after.some(tab => tab.id === record.tabId)
              && ctx.sidebarRight.mounted.getSnapshot() === sessionId
              && (signal === undefined || !signal.aborted)) {
              /* A cleanup throw can happen before the removal commits; retry once
               * while the helper tab is still keeping this guide closeable. */
              try { ctx.sidebarRight.closeIn(sessionId, record.tabId) } catch (_error) { /* inventory below */ }
              await Promise.resolve()
              try { after = ctx.sidebarRight.tabsIn(sessionId) } catch (_error) { after = [] }
            }
            if (!after.some(tab => tab.id === record.tabId)) closed += 1
            else if (record.kind === 'guide') protectedCount += 1
            else failed += 1
            if (progress !== undefined) progress()
          }
          if (helperTabId !== undefined) {
            let after = []
            try { after = ctx.sidebarRight.tabsIn(sessionId) } catch (_error) { after = [] }
            if (after.some(tab => tab.id === helperTabId)) {
              try {
                if (typeof ctx.sidebarRight.closeIn === 'function') ctx.sidebarRight.closeIn(sessionId, helperTabId)
                else if (typeof ctx.sidebarRight.close === 'function') ctx.sidebarRight.close(helperTabId)
              } catch (_error) {
                /* Post-close inventory decides whether the helper survived. */
              }
              await Promise.resolve()
              try { after = ctx.sidebarRight.tabsIn(sessionId) } catch (_error) { after = [] }
              if (after.some(tab => tab.id === helperTabId)) failed += 1
            }
          }
          return { closed, failed, protected: protectedCount }
        }

        /**
         * Run the plan built by closeAllPlan. Live sessions close in the
         * background; saved sessions are activated one at a time and restored
         * afterwards. The signal cancels before the next tab/session.
         */
        async function closeAllRun(plan, options) {
          const settings = options !== null && typeof options === 'object' ? options : {}
          const forceGuides = settings.forceGuides === true
          const signal = settings.signal
          const report = typeof settings.onProgress === 'function' ? settings.onProgress : () => {}
          const sessions = Array.isArray(plan?.sessions) ? plan.sessions : []
          const total = Math.max(0, plan?.totals?.plannedTabs ?? 0)
          const original = ctx.sidebarRight.mounted.getSnapshot()
          let done = 0
          let closed = 0
          let failed = 0
          let protectedCount = 0
          let skipped = 0
          let touched = 0
          let cancelled = false
          let userSwitched = false
          let restoreFailed = false
          let expected = original
          const reasonCounts = new Map()

          const addReason = (key, count) => {
            if (typeof key !== 'string' || count <= 0) return
            reasonCounts.set(key, (reasonCounts.get(key) ?? 0) + count)
          }
          const tick = () => {
            done += 1
            report({ done, total })
          }
          const skipSession = session => {
            skipped += session.skipTabs ?? session.all.length
            addReason(session.skipReason, 1)
            for (let index = 0; index < (session.planned?.length ?? 0); index += 1) tick()
          }

          closeAllGuardStart()
          try {
            /* Live sessions first: they need no navigation and no new mounts. */
            for (const session of sessions) {
              if (signal !== undefined && signal.aborted) { cancelled = true; break }
              if (!session.live) continue
              if (session.planned.length === 0) { skipSession(session); continue }
              if (forceGuides && session.soleGuide) {
                try {
                  if (ctx.sidebarRight.mounted.getSnapshot() !== session.sessionId) {
                    ctx.uiWorkspace.openSession(session.sessionId)
                    expected = session.sessionId
                  }
                  const ready = await closeAllWaitForStore(session.sessionId, signal)
                  if (!ready) {
                    skipped += session.planned.length
                    addReason('timeout', 1)
                    for (let index = 0; index < session.planned.length; index += 1) tick()
                    continue
                  }
                } catch (_error) {
                  skipped += session.planned.length
                  addReason('timeout', 1)
                  for (let index = 0; index < session.planned.length; index += 1) tick()
                  continue
                }
              }
              report({ done, total })
              const result = await closeAllSessionTabs(session.sessionId, session.planned, signal, tick, forceGuides)
              closed += result.closed
              failed += result.failed
              protectedCount += result.protected
              if (result.closed > 0) touched += 1
              if (result.failed > 0) addReason('failed', result.failed)
              if (result.protected > 0) addReason('protected', result.protected)
            }

            /* Saved sessions: activate, close, continue; restore at the end. */
            for (const session of sessions) {
              if (signal !== undefined && signal.aborted) { cancelled = true; break }
              if (session.live) continue
              if (session.planned.length === 0) { skipSession(session); continue }
              const mounted = ctx.sidebarRight.mounted.getSnapshot()
              if (expected !== undefined && mounted !== expected && mounted !== original) {
                userSwitched = true
                cancelled = true
                break
              }
              report({ done, total, switching: session.title })
              let opened = false
              try {
                ctx.uiWorkspace.openSession(session.sessionId)
                expected = session.sessionId
                opened = await closeAllWaitForStore(session.sessionId, signal)
              } catch (_error) {
                opened = false
              }
              if (signal !== undefined && signal.aborted) { cancelled = true; break }
              if (!opened) {
                const after = ctx.sidebarRight.mounted.getSnapshot()
                if (after !== session.sessionId && after !== original) {
                  userSwitched = true
                  cancelled = true
                  break
                }
                skipped += session.planned.length
                addReason('timeout', 1)
                for (let index = 0; index < session.planned.length; index += 1) tick()
                continue
              }
              const result = await closeAllSessionTabs(session.sessionId, session.planned, signal, tick, forceGuides)
              closed += result.closed
              failed += result.failed
              protectedCount += result.protected
              if (result.closed > 0) touched += 1
              if (result.failed > 0) addReason('failed', result.failed)
              if (result.protected > 0) addReason('protected', result.protected)
            }
          } finally {
            if (!userSwitched && original !== undefined) {
              try {
                if (ctx.sidebarRight.mounted.getSnapshot() !== original) {
                  ctx.uiWorkspace.openSession(original)
                  expected = original
                }
              } catch (_error) {
                restoreFailed = true
              }
            }
            closeAllGuardEnd()
          }

          const reasons = [...reasonCounts.entries()]
            .map(([key, count]) => ({ key, count }))
            .sort((left, right) => left.key.localeCompare(right.key))
          return {
            cancelled,
            userSwitched,
            closed,
            failed,
            protected: protectedCount,
            skipped,
            sessions: touched,
            reasons,
            restoreFailed,
            originalSessionId: original,
          }
        }

        /** Wait until the host has selected one session on screen. */
        async function closeAllWaitForMounted(sessionId, signal, timeoutMs = 1500) {
          const started = Date.now()
          while (Date.now() - started < timeoutMs) {
            if (signal !== undefined && signal.aborted) return false
            if (ctx.sidebarRight.mounted.getSnapshot() === sessionId) return true
            await new Promise(resolve => setTimeout(resolve, 32))
          }
          return ctx.sidebarRight.mounted.getSnapshot() === sessionId
        }

        /** Switch back to the trigger session if needed, then reopen its tree. */
        async function closeAllReopenTree(triggerSessionId, signal) {
          if (typeof triggerSessionId !== 'string') return false
          if (ctx.sidebarRight.mounted.getSnapshot() !== triggerSessionId) {
            try { ctx.uiWorkspace.openSession(triggerSessionId) } catch (_error) { return false }
            /* An emptied session has no tabs to wait for; the selection itself
             * is enough for openTab to mint the files page again. */
            const ready = await closeAllWaitForMounted(triggerSessionId, signal)
            if (!ready) return false
          }
          if (typeof ctx.sidebarRight.openTab !== 'function') return false
          try {
            ctx.sidebarRight.openTab('files')
            return true
          } catch (_error) {
            return false
          }
        }
