        /** How long a transient query failure waits before its one retry. */
        const NAV_RETRY_DELAY_MS = 600
        /** Statuses worth one automatic retry; parameter mistakes never are. */
        const NAV_RETRYABLE_CODES = new Set(['network', 'http-502', 'http-503', 'http-504'])

        /** The JSON body of one definition query, omitting an empty session. / */
        function navQueryBody(sessionId, filePath, position) {
          const body = { filePath, position }
          if (typeof sessionId === 'string' && sessionId !== '') body.sessionId = sessionId
          return body
        }

        /** Read the Host's structured refusal, or fall back to the HTTP status. / */
        async function navQueryFailure(response) {
          let code = 'http-' + response.status
          let message
          try {
            const payload = await response.json()
            if (payload !== null && typeof payload === 'object') {
              if (typeof payload.code === 'string' && payload.code !== '') code = payload.code
              if (typeof payload.message === 'string' && payload.message !== '') message = payload.message
            }
          } catch (_error) {
            /* A non-JSON refusal keeps the status code */
          }
          return message === undefined ? { ok: false, code } : { ok: false, code, message }
        }

        /** Run one attempt of one definition query through the Host bridge. / */
        async function navRequestQueryOnce(sessionId, filePath, position, options) {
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
              body: JSON.stringify(navQueryBody(sessionId, filePath, position)),
              signal: controller.signal,
            })
            if (response.ok !== true) return await navQueryFailure(response)
            const payload = await response.json()
            if (payload === null || typeof payload !== 'object' || payload.ok !== true) {
              if (payload !== null && typeof payload === 'object' && typeof payload.code === 'string') {
                return typeof payload.message === 'string'
                  ? { ok: false, code: payload.code, message: payload.message }
                  : { ok: false, code: payload.code }
              }
              return { ok: false, code: 'lsp-failed' }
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

        /**
         * Run one definition query, retrying a transient transport failure once.
         *
         * The Host can be mid-reconnect (the page logs a lost connection) or be
         * restarted by a plugin update; a second attempt a moment later is
         * usually enough, while an invalid request or a missing route is not
         * worth repeating.
         */
        async function navRequestQuery(sessionId, filePath, position, options) {
          const first = await navRequestQueryOnce(sessionId, filePath, position, options)
          if (first.ok === true || !NAV_RETRYABLE_CODES.has(first.code)) return first
          const signal = options === undefined ? undefined : options.signal
          if (signal !== undefined && signal.aborted === true) return { ok: false, code: 'cancelled' }
          await new Promise(resolveWait => setTimeout(resolveWait, NAV_RETRY_DELAY_MS))
          if (signal !== undefined && signal.aborted === true) return { ok: false, code: 'cancelled' }
          return navRequestQueryOnce(sessionId, filePath, position, options)
        }

        /* One status probe at a time. A successful probe is not repeated; a
         * failed one may be retried after a short cooldown. The probe only
         * supplies the guide path and the Host revision: navigation itself must
         * not depend on it, because the Host is often still booting (or briefly
         * disconnected) when the page's first click arrives. */
        let navStatusProbe = null
        let navStatusKnown = false
        let navStatusCooldownUntil = 0
        /* `undefined` until the first successful probe: a click before that
         * still queries the Host so a booting seam can answer. `false` means
         * the Host reported no LSP seam at all, which the install flow cannot
         * fix (that needs a DSH restart with the bundle mounted). */
        let navSeamAvailable

        /** Read the Host half's status without gating the click listener on it. / */
        function navProbeStatus(force) {
          if (navStatusKnown && force !== true) return Promise.resolve(true)
          if (navStatusProbe !== null) return navStatusProbe
          if (force !== true && Date.now() < navStatusCooldownUntil) return Promise.resolve(false)
          let request
          try {
            request = fetch(NAV_STATUS_ROUTE, { headers: { accept: 'application/json' } })
          } catch (error) {
            request = Promise.reject(error)
          }
          navStatusProbe = Promise.resolve(request)
            .then(response => (response.ok === true ? response.json() : undefined))
            .then(payload => {
              if (payload === null || typeof payload !== 'object') return false
              if (typeof payload.guide === 'string' && payload.guide !== '') navGuidePath = payload.guide
              if (payload.hostRevision !== NAV_HOST_REVISION && navStaleHostNotified !== true) {
                navStaleHostNotified = true
                navShowToast(navMenuText('hostStale'), false, false, 15000, true)
              }
              navSeamAvailable = payload.available === true
              navStatusKnown = true
              return true
            })
            .catch(() => false)
            .finally(() => { navStatusProbe = null })
          return navStatusProbe.then(ok => {
            if (ok !== true) navStatusCooldownUntil = Date.now() + 5000
            return ok
          })
        }

