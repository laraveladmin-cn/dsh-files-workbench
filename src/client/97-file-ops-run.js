        /* --------------------------------------------- file operations run */

        /* Browser-side orchestration for DOC-19: scanning through the host's
         * read-only `workspaceFiles` remote, previewing/applying replacements
         * through the fenced Host route, rename/delete dialogs' host calls,
         * preview-tab synchronization and the shared file-tree menu rows. */
        const FILE_OPS_ROUTE = '/files-workbench/files'
        const FILE_OPS_REQUEST_TIMEOUT_MS = 60000
        /** One short toast for a file-management outcome. */
        function fileOpsNotify(text, success = true) {
          try {
            ctx.contextMenus.notify(text, success)
          } catch (_error) {
            navShowToast(text)
          }
        }
        /** POST one file-management action to the fenced Host route. */
        async function fileOpsPost(action, payload, options) {
          const timeoutMs = options !== undefined && typeof options.timeoutMs === 'number'
            ? options.timeoutMs
            : FILE_OPS_REQUEST_TIMEOUT_MS
          const controller = new AbortController()
          const timer = setTimeout(() => { try { controller.abort() } catch (_error) { /* gone */ } }, timeoutMs)
          const external = options === undefined ? undefined : options.signal
          const onAbort = () => { try { controller.abort() } catch (_error) { /* gone */ } }
          if (external !== undefined) {
            if (external.aborted === true) {
              clearTimeout(timer)
              return { ok: false, code: 'cancelled' }
            }
            external.addEventListener('abort', onAbort, { once: true })
          }
          try {
            const response = await fetch(FILE_OPS_ROUTE, {
              method: 'POST',
              headers: { 'content-type': 'application/json', accept: 'application/json' },
              body: JSON.stringify({ action, ...payload }),
              signal: controller.signal,
            })
            let payloadValue
            try {
              payloadValue = await response.json()
            } catch (_error) {
              payloadValue = undefined
            }
            if (response.ok !== true) {
              if (payloadValue !== null && typeof payloadValue === 'object' && typeof payloadValue.code === 'string') {
                return { ok: false, code: payloadValue.code }
              }
              return { ok: false, code: 'http-' + response.status }
            }
            if (payloadValue === null || typeof payloadValue !== 'object') return { ok: false, code: 'invalid-response' }
            return payloadValue
          } catch (error) {
            if (external !== undefined && external.aborted === true) return { ok: false, code: 'cancelled' }
            return { ok: false, code: error !== null && error !== undefined && error.name === 'AbortError' ? 'timeout' : 'network' }
          } finally {
            clearTimeout(timer)
            if (external !== undefined) external.removeEventListener('abort', onAbort)
          }
        }
        /** The live Session's working directory, used as the workspace root. */
        function fileOpsSessionCwd(sessionId) {
          try {
            const row = ctx.sessions.list.getSnapshot().byId[sessionId]
            const cwd = row?.cwd
            return typeof cwd === 'string' && cwd !== '' ? cwd : undefined
          } catch (_error) {
            return undefined
          }
        }
        /** Make one tree/menu path absolute against the Session workspace. */
        function fileOpsAbsolutePath(sessionId, path) {
          const value = typeof path === 'string' ? path : ''
          if (value === '' || value.startsWith('/') || /^[A-Za-z]:[/\\]/.test(value) || value.startsWith('\\\\')) return value
          const cwd = fileOpsSessionCwd(sessionId)
          if (cwd === undefined) return value
          const separator = cwd.includes('\\') && !cwd.includes('/') ? '\\' : '/'
          return fileOpsJoinPath(cwd, value.replace(/^(?:\.?[/\\])+/, ''))
        }

        /** A workspace-relative `/`-joined path for glob/gitignore checks. */
        function fileOpsRelativePath(root, absPath) {
          if (typeof root !== 'string' || typeof absPath !== 'string') return undefined
          const rootNorm = root.replace(/\\/g, '/').replace(/\/+$/, '')
          const absNorm = absPath.replace(/\\/g, '/').replace(/\/+$/, '')
          if (absNorm === rootNorm) return ''
          if (!absNorm.startsWith(rootNorm + '/')) return undefined
          return absNorm.slice(rootNorm.length + 1)
        }

        /** The workspace-files service, or a stable unavailable failure. */
        function fileOpsRemote() {
          const service = ctx.remote === undefined ? undefined : ctx.remote.workspaceFiles
          if (service === undefined || service === null) {
            const failure = new Error('workspace-files-unavailable')
            failure.code = 'files-workbench/unavailable'
            throw failure
          }
          return service
        }

        /** Unwrap one RemoteResult envelope. */
        function fileOpsRemoteValue(result) {
          if (result === null || typeof result !== 'object' || result.ok !== true) {
            throw result !== null && typeof result === 'object' && result.error !== undefined
              ? result.error
              : Object.assign(new Error('invalid-remote-result'), { code: 'files-workbench/unavailable' })
          }
          return result.value
        }

        /** List one directory through the host's read-only remote. */
        async function fileOpsListDir(sessionId, path, signal) {
          const service = fileOpsRemote()
          if (typeof service.list !== 'function') {
            throw Object.assign(new Error('workspace-files-unavailable'), { code: 'files-workbench/unavailable' })
          }
          return fileOpsRemoteValue(await service.list(sessionId, workspaceFileLocation(path), signal))
        }

        /**
         * Read one file's bytes up to the search cap through the host's
         * read-only `readBytes` window. A larger file reports `truncated`
         * instead of being loaded whole.
         */
        async function fileOpsReadLimited(sessionId, path, signal) {
          const service = fileOpsRemote()
          if (typeof service.readBytes !== 'function') {
            throw Object.assign(new Error('workspace-files-unavailable'), { code: 'files-workbench/unavailable' })
          }
          const value = fileOpsRemoteValue(await service.readBytes(
            sessionId, workspaceFileLocation(path), { range: { offset: 0, length: FILE_OPS_MAX_FILE_BYTES + 1 } }, signal,
          ))
          const data = value?.data
          if (!(data instanceof Uint8Array)) {
            throw Object.assign(new Error('invalid-bytes'), { code: 'files-workbench/unavailable' })
          }
          if (value.eof === false || data.length > FILE_OPS_MAX_FILE_BYTES) {
            return { truncated: true, version: value.version, bytes: value.bytes }
          }
          return { truncated: false, data, version: value.version, bytes: value.bytes ?? data.length }
        }

        /** Read a small text file (`.gitignore`) without failing the scan on error. */
        async function fileOpsReadSmallText(sessionId, absPath, signal) {
          try {
            const service = fileOpsRemote()
            if (typeof service.readBytes !== 'function') return undefined
            const result = await service.readBytes(
              sessionId, workspaceFileLocation(absPath), { range: { offset: 0, length: 65536 } }, signal,
            )
            if (result === null || typeof result !== 'object' || result.ok !== true) return undefined
            const data = result.value?.data
            if (!(data instanceof Uint8Array)) return undefined
            return new TextDecoder('utf-8', { fatal: false, ignoreBOM: true }).decode(data)
          } catch (_error) {
            return undefined
          }
        }

        /** Load `.gitignore` rule sets from the workspace root down to a directory's parent. */
        async function fileOpsAncestorRules(sessionId, root, scopeRel, signal) {
          const sets = []
          const prefixes = ['']
          if (scopeRel !== '') {
            const parts = scopeRel.split('/')
            for (let index = 1; index < parts.length; index += 1) {
              prefixes.push(parts.slice(0, index).join('/'))
            }
          }
          for (const prefix of prefixes) {
            const directory = prefix === '' ? root : fileOpsJoinPath(root, prefix)
            const text = await fileOpsReadSmallText(sessionId, fileOpsJoinPath(directory, '.gitignore'), signal)
            if (text === undefined) continue
            const rules = fileOpsParseGitignore(text)
            if (rules.length > 0) sets.push({ base: prefix, rules })
          }
          return sets
        }

        /** One empty scan result with every counter present. */
        function fileOpsEmptyResult(extra) {
          return {
            ok: true,
            groups: [],
            matchedFiles: 0,
            totalMatches: 0,
            scannedFiles: 0,
            scannedDirs: 0,
            ignored: 0,
            skippedBinary: 0,
            skippedTooLarge: 0,
            skippedErrors: 0,
            errors: [],
            truncated: false,
            cancelled: false,
            excludedRoot: false,
            ...(extra === undefined ? {} : extra),
          }
        }

        /**
         * Scan one directory recursively through `workspaceFiles.list` and
         * `workspaceFiles.readBytes`.
         * @param sessionId - Session owning the workspace.
         * @param targetPath - directory selected in the tree (absolute or relative).
         * @param options - query/options/globs/ignore flags and replacement.
         * @param hooks - `{ signal, onProgress }`.
         * @returns grouped matches + counters.
         */
        async function fileOpsScanDirectory(sessionId, targetPath, options, hooks) {
          const external = hooks === undefined ? undefined : hooks.signal
          const cwd = fileOpsSessionCwd(sessionId)
          if (cwd === undefined) return { ok: false, code: 'unknown-session' }
          const rootAbs = fileOpsAbsolutePath(sessionId, targetPath)
          const scopeRel = fileOpsRelativePath(cwd, rootAbs)
          if (scopeRel === undefined) return { ok: false, code: 'outside' }
          const query = fileOpsCompileQuery(options.query, options)
          if (query.ok !== true) return { ok: false, code: query.code, message: query.message }
          const settings = {
            caseSensitive: options.caseSensitive === true,
            wholeWord: options.wholeWord === true,
            regex: options.regex === true,
          }
          const includes = fileOpsSplitGlobs(options.includesText).map(fileOpsCompileGlob).filter(Boolean)
          const excludes = fileOpsSplitGlobs(options.excludesText).map(fileOpsCompileGlob).filter(Boolean)
          const showIgnored = options.showIgnored === true
          const includeHidden = options.includeHidden === true
          const controller = new AbortController()
          const onExternalAbort = () => { try { controller.abort() } catch (_error) { /* gone */ } }
          if (external !== undefined) {
            if (external.aborted === true) return fileOpsEmptyResult({ cancelled: true })
            external.addEventListener('abort', onExternalAbort, { once: true })
          }
          const signal = controller.signal
          const progress = data => {
            try { if (hooks !== undefined && typeof hooks.onProgress === 'function') hooks.onProgress(data) } catch (_error) { /* UI closed */ }
          }
          try {
            const ancestorRules = await fileOpsAncestorRules(sessionId, cwd, scopeRel, signal)
            if (!showIgnored) {
              const scopeName = fileOpsBasename(rootAbs)
              const ignoredDir = scopeRel !== '' && (
                fileOpsDefaultIgnoredName(scopeName)
                || fileOpsGitignoreIgnored(scopeRel, true, ancestorRules)
              )
              if (ignoredDir) {
                return fileOpsEmptyResult({
                  excludedRoot: true,
                  scannedDirs: 1,
                })
              }
            }
            /* Directory traversal first: collect candidate file jobs. */
            const jobs = []
            const stack = [{ abs: rootAbs, rel: scopeRel, depth: 0, ruleSets: ancestorRules }]
            const visited = new Set()
            let ignored = 0
            let skippedTooLarge = 0
            let skippedErrors = 0
            const errors = []
            let truncated = false
            let scannedDirs = 0
            const recordError = (path, code) => {
              skippedErrors += 1
              if (errors.length < 50) errors.push({ path, code: code ?? 'io' })
            }
            while (stack.length > 0 && !signal.aborted) {
              const frame = stack.pop()
              if (frame.depth > FILE_OPS_MAX_DEPTH) {
                recordError(frame.abs, 'too-deep')
                continue
              }
              let listing
              try {
                listing = await fileOpsListDir(sessionId, frame.abs, signal)
              } catch (error) {
                if (signal.aborted) break
                recordError(frame.abs, error?.code)
                continue
              }
              scannedDirs += 1
              const resolvedKey = typeof listing.path === 'string' ? listing.path : frame.rel
              if (visited.has(resolvedKey)) continue
              visited.add(resolvedKey)
              let childRules = frame.ruleSets
              const entries = Array.isArray(listing.entries) ? listing.entries : []
              if (entries.some(entry => entry.name === '.gitignore')) {
                const ignoreText = await fileOpsReadSmallText(sessionId, fileOpsJoinPath(frame.abs, '.gitignore'), signal)
                if (ignoreText !== undefined) {
                  const rules = fileOpsParseGitignore(ignoreText)
                  if (rules.length > 0) childRules = [...frame.ruleSets, { base: frame.rel, rules }]
                }
              }
              for (const entry of entries) {
                if (signal.aborted) break
                const name = typeof entry.name === 'string' ? entry.name : ''
                if (name === '' || name === '.' || name === '..') continue
                const rel = frame.rel === '' ? name : frame.rel + '/' + name
                const abs = fileOpsJoinPath(frame.abs, name)
                const isDir = entry.type === 'directory'
                const isFile = entry.type === 'file'
                if (!isDir && !isFile) { ignored += 1; continue }
                if (!includeHidden && name.startsWith('.')) { ignored += 1; continue }
                if (!showIgnored) {
                  if (fileOpsDefaultIgnoredName(name) || fileOpsGitignoreIgnored(rel, isDir, childRules)) {
                    ignored += 1
                    continue
                  }
                }
                if (excludes.some(compiled => fileOpsGlobMatch(compiled, rel, isDir))) {
                  ignored += 1
                  continue
                }
                if (isDir) {
                  if (frame.depth + 1 > FILE_OPS_MAX_DEPTH) {
                    recordError(abs, 'too-deep')
                    continue
                  }
                  stack.push({ abs, rel, depth: frame.depth + 1, ruleSets: childRules })
                  continue
                }
                if (includes.length > 0 && !includes.some(compiled => fileOpsGlobMatch(compiled, rel, false))) {
                  ignored += 1
                  continue
                }
                if (typeof entry.size === 'number' && entry.size > FILE_OPS_MAX_FILE_BYTES) {
                  skippedTooLarge += 1
                  continue
                }
                if (jobs.length >= FILE_OPS_MAX_FILES) {
                  truncated = true
                  break
                }
                jobs.push({ abs, rel })
              }
              if (truncated) break
              progress({ scannedFiles: 0, totalFiles: jobs.length, matches: 0, path: frame.rel })
            }
            if (signal.aborted) {
              return fileOpsEmptyResult({
                ignored, skippedTooLarge, scannedDirs, skippedErrors, errors, cancelled: true,
              })
            }
            /* Read files with bounded concurrency; stop at the match cap. */
            const groups = []
            let totalMatches = 0
            let skippedBinary = 0
            let processed = 0
            let capped = false
            let nextJob = 0
            const worker = async () => {
              for (;;) {
                if (signal.aborted) return
                if (totalMatches >= FILE_OPS_MAX_MATCHES) {
                  capped = true
                  return
                }
                const index = nextJob
                nextJob += 1
                if (index >= jobs.length) return
                const job = jobs[index]
                let read
                try {
                  read = await fileOpsReadLimited(sessionId, job.abs, signal)
                } catch (error) {
                  if (signal.aborted) return
                  const code = error?.code
                  if (code === 'workspace-file/too-large') { skippedTooLarge += 1; continue }
                  if (code === 'workspace-file/not-text') { skippedBinary += 1; continue }
                  recordError(job.abs, code)
                  continue
                }
                if (read.truncated) { skippedTooLarge += 1; continue }
                const decoded = fileOpsDecodeBytes(read.data)
                if (decoded.ok !== true) { skippedBinary += 1; continue }
                const remaining = FILE_OPS_MAX_MATCHES - totalMatches
                const found = fileOpsScanText(decoded.text, query, settings, remaining)
                processed += 1
                if (found.count > 0) {
                  totalMatches += found.count
                  groups.push({
                    path: job.abs,
                    rel: job.rel,
                    version: read.version,
                    bytes: read.bytes,
                    matches: found.matches,
                  })
                }
                if (found.capped || totalMatches >= FILE_OPS_MAX_MATCHES) capped = true
                progress({ scannedFiles: processed, totalFiles: jobs.length, matches: totalMatches, path: job.rel })
              }
            }
            const workers = []
            const workerCount = Math.min(FILE_OPS_CONCURRENCY, Math.max(1, jobs.length))
            for (let index = 0; index < workerCount; index += 1) workers.push(worker())
            await Promise.all(workers)
            groups.sort((left, right) => left.rel.localeCompare(right.rel))
            return {
              ok: true,
              groups,
              matchedFiles: groups.length,
              totalMatches,
              scannedFiles: processed,
              scannedDirs,
              ignored,
              skippedBinary,
              skippedTooLarge,
              skippedErrors,
              errors,
              truncated: truncated || capped,
              cancelled: signal.aborted,
              excludedRoot: false,
            }
          } catch (error) {
            if (signal.aborted) return fileOpsEmptyResult({ cancelled: true })
            return { ok: false, code: error?.code ?? 'io', message: error?.message }
          } finally {
            if (external !== undefined) external.removeEventListener('abort', onExternalAbort)
          }
        }

        /**
         * Apply one previewed replacement batch. Every file is re-read at apply
         * time and written through the Host route's version guard; a file that
         * changed since the preview is skipped and reported as a conflict.
         */
        async function fileOpsApplyReplace(sessionId, groups, options, hooks) {
          const external = hooks === undefined ? undefined : hooks.signal
          const query = fileOpsCompileQuery(options.query, options)
          if (query.ok !== true) return { ok: false, code: query.code, message: query.message }
          const settings = {
            caseSensitive: options.caseSensitive === true,
            wholeWord: options.wholeWord === true,
            regex: options.regex === true,
          }
          const list = Array.isArray(groups) ? groups : []
          const changed = []
          const conflicts = []
          const failed = []
          const skipped = []
          let cancelled = false
          let matches = 0
          for (let index = 0; index < list.length; index += 1) {
            if (external !== undefined && external.aborted === true) {
              cancelled = true
              break
            }
            const group = list[index]
            try {
              if (hooks !== undefined && typeof hooks.onProgress === 'function') {
                hooks.onProgress({ done: index, total: list.length, path: group.abs ?? group.path })
              }
            } catch (_error) { /* UI closed */ }
            const filePath = group.path
            let read
            try {
              read = await fileOpsReadLimited(sessionId, filePath, external)
            } catch (error) {
              if (external !== undefined && external.aborted === true) { cancelled = true; break }
              const code = error?.code
              if (code === 'workspace-file/too-large') { failed.push({ path: filePath, code: 'too-large' }); continue }
              if (code === 'workspace-file/not-text') { failed.push({ path: filePath, code: 'not-text' }); continue }
              failed.push({ path: filePath, code: code ?? 'io' })
              continue
            }
            if (group.version !== undefined && read.version !== group.version) {
              conflicts.push({ path: filePath, code: 'stale' })
              continue
            }
            if (read.truncated) { failed.push({ path: filePath, code: 'too-large' }); continue }
            const decoded = fileOpsDecodeBytes(read.data)
            if (decoded.ok !== true) { failed.push({ path: filePath, code: 'not-text' }); continue }
            const replaced = fileOpsReplaceText(decoded.text, query, options.replacement, settings)
            if (replaced.count === 0) { skipped.push({ path: filePath, code: 'no-match' }); continue }
            const content = fileOpsWithBom(replaced.text, decoded.bom)
            if (fileOpsUtf8Bytes(content) > FILE_OPS_MAX_WRITE_BYTES) {
              failed.push({ path: filePath, code: 'too-large' })
              continue
            }
            const outcome = await fileOpsPost('write', {
              sessionId,
              path: filePath,
              content,
              expectedVersion: group.version ?? read.version,
            }, { signal: external })
            if (outcome.ok === true) {
              changed.push({ path: filePath, count: replaced.count })
              matches += replaced.count
            } else if (outcome.code === 'stale') {
              conflicts.push({ path: filePath, code: 'stale' })
            } else if (outcome.code === 'cancelled') {
              cancelled = true
              break
            } else {
              failed.push({ path: filePath, code: outcome.code ?? 'io' })
            }
          }
          if (external !== undefined && external.aborted === true) cancelled = true
          try {
            if (hooks !== undefined && typeof hooks.onProgress === 'function') {
              hooks.onProgress({ done: list.length, total: list.length, path: '' })
            }
          } catch (_error) { /* UI closed */ }
          return {
            ok: true,
            changed,
            conflicts,
            failed,
            skipped,
            cancelled,
            matches,
            files: changed.length,
            total: list.length,
          }
        }

        /** The decoded file path of one sidebar-tab address. */
        function fileOpsTabPathOf(address) {
          const sessionPath = navAddressPathOf(address, FILE_PREFIX)
          if (sessionPath !== undefined) return sessionPath
          if (typeof address !== 'string' || !address.startsWith(FILE_PREFIX + 'absolute/')) return undefined
          const encoded = address.slice((FILE_PREFIX + 'absolute/').length)
          if (encoded === '') return undefined
          return encoded.split('/').map(segment => {
            try { return decodeURIComponent(segment) } catch (_error) { return segment }
          }).join('/')
        }

        /** The Session tab record for one inventory row, when adopted. */
        function fileOpsTabAdopted(tab) {
          try {
            const rows = ctx.sidebarRight.tabsIn(tab.sessionId)
            return Array.isArray(rows) && rows.some(row => (row.id ?? row.tabId) === tab.tabId)
          } catch (_error) {
            return false
          }
        }

        /** Update the remembered preview-tab ids after a tab was replaced. */
        function fileOpsRememberReplacedTab(sessionId, oldTabId, newTabId) {
          const key = sessionKey(sessionId)
          const current = getSnapshot().previews[key]
          if (current === undefined || newTabId === undefined) return
          const opened = (Array.isArray(current.opened) ? current.opened : [])
            .map(id => (id === oldTabId ? newTabId : id))
            .filter((id, index, array) => array.indexOf(id) === index)
          const next = { ...current, opened }
          if (current.tabId === oldTabId) next.tabId = newTabId
          if (current.seedTabId === oldTabId) next.seedTabId = newTabId
          rememberPreview(key, next)
        }

        /** Replace one open file tab with the same content at its renamed address. */
        function fileOpsReplaceTab(tab, newAddress) {
          const sidebar = ctx.sidebarRight
          if (sidebar === undefined || typeof sidebar.openResourceIn !== 'function') return false
          const before = new Set(sidebar.openTabs.getSnapshot().map(item => item.sessionId + '\u0000' + item.tabId))
          const options = { replaceTab: tab.tabId, revealIfOpened: false }
          if (tab.kind === LARGE_PREVIEW_KIND) {
            largePendingOpen.add(newAddress)
            options.kind = LARGE_PREVIEW_KIND
          } else if (tab.kind !== 'text' && typeof tab.kind === 'string' && tab.kind !== '') {
            options.kind = tab.kind
          }
          try {
            sidebar.openResourceIn(tab.sessionId, newAddress, options)
          } catch (_error) {
            return false
          } finally {
            if (tab.kind === LARGE_PREVIEW_KIND) queueMicrotask(() => { largePendingOpen.delete(newAddress) })
          }
          const created = sidebar.openTabs.getSnapshot().find(item => item.sessionId === tab.sessionId
            && item.contentId === newAddress
            && !before.has(item.sessionId + '\u0000' + item.tabId))
          if (created !== undefined) fileOpsRememberReplacedTab(tab.sessionId, tab.tabId, created.tabId)
          return true
        }

        /** Follow a rename in every open preview tab of the current window. */
        function fileOpsSyncRenameTabs(oldPath, newPath, isDirectory) {
          let updated = 0
          let skipped = 0
          let failed = 0
          let tabs
          try {
            tabs = ctx.sidebarRight.openTabs.getSnapshot().slice()
          } catch (_error) {
            return { updated, skipped, failed }
          }
          for (const tab of tabs) {
            const path = fileOpsTabPathOf(tab.contentId)
            if (path === undefined) continue
            const mapped = fileOpsPathUnder(path, oldPath, newPath, isDirectory)
            if (mapped === undefined) continue
            const newAddress = fileOpsRewriteAddress(tab.contentId, oldPath, newPath, isDirectory, FILE_PREFIX)
            if (newAddress === undefined) continue
            if (!fileOpsTabAdopted(tab)) { skipped += 1; continue }
            if (fileOpsReplaceTab(tab, newAddress)) updated += 1
            else failed += 1
          }
          return { updated, skipped, failed }
        }

        /** Whether one file path was removed (exact path or below a removed directory). */
        function fileOpsPathRemoved(path, removedPaths) {
          if (!Array.isArray(removedPaths)) return true
          for (const removed of removedPaths) {
            if (typeof removed !== 'string' || removed === '') continue
            if (path === removed) return true
            if (path.startsWith(removed + '/') || path.startsWith(removed + '\\')) return true
          }
          return false
        }

        /** Close open preview tabs whose file was deleted. */
        function fileOpsSyncDeleteTabs(removedPaths) {
          let closed = 0
          let tabs
          try {
            tabs = ctx.sidebarRight.openTabs.getSnapshot().slice()
          } catch (_error) {
            return { closed, failed: 0, skipped: 0 }
          }
          let failed = 0
          let skipped = 0
          for (const tab of tabs) {
            const path = fileOpsTabPathOf(tab.contentId)
            if (path === undefined || !fileOpsPathRemoved(path, removedPaths)) continue
            if (!fileOpsTabAdopted(tab)) { skipped += 1; continue }
            try {
              if (tab.sessionId === ctx.sidebarRight.mounted.getSnapshot()) ctx.sidebarRight.close(tab.tabId)
              else ctx.sidebarRight.closeIn(tab.sessionId, tab.tabId)
              closed += 1
            } catch (_error) {
              failed += 1
            }
          }
          return { closed, failed, skipped }
        }

        /** Open a file result at its line using the plugin's preview placement. */
        function fileOpsJumpToResult(sessionId, path, line) {
          const address = fileAddressOf(sessionId, '', path)
          const key = sessionKey(sessionId)
          const params = { line: typeof line === 'number' && line > 0 ? Math.floor(line) : 1 }
          try {
            if (getSnapshot().pins[key] === true && openInPreviewPane(key, address, { params })) return true
          } catch (_error) { /* fall through to the host placement */ }
          try {
            ctx.sidebarRight.openResource(address, { params })
            return true
          } catch (_error) {
            return false
          }
        }

        /** Rename one tree entry and synchronize its open preview tabs. */
        async function fileOpsRename(sessionId, path, newName, isDirectory) {
          const outcome = await fileOpsPost('rename', { sessionId, path, name: newName })
          if (outcome.ok !== true) return outcome
          const newPath = typeof outcome.path === 'string' && outcome.path !== ''
            ? outcome.path
            : fileOpsJoinPath(fileOpsDirname(path), newName)
          const tabs = fileOpsSyncRenameTabs(path, newPath, isDirectory)
          let text = fileOpsText('renamed', { name: newName })
          if (tabs.updated > 0) text += ' · ' + fileOpsText('tabsUpdated', { count: tabs.updated })
          fileOpsNotify(text, true)
          return { ...outcome, updatedTabs: tabs.updated, sync: tabs }
        }

        /** Delete one tree entry (trash by default, or explicit permanent). */
        async function fileOpsDelete(sessionId, path, permanent, isDirectory) {
          const outcome = await fileOpsPost('delete', {
            sessionId,
            path,
            permanent: permanent === true,
          })
          const removedPaths = Array.isArray(outcome.removedPaths)
            ? outcome.removedPaths
            : (outcome.ok === true ? [path] : undefined)
          const tabs = removedPaths === undefined || removedPaths.length === 0
            ? { closed: 0, failed: 0, skipped: 0 }
            : fileOpsSyncDeleteTabs(removedPaths)
          if (outcome.ok === true) {
            const name = fileOpsBasename(path)
            let text = outcome.method === 'trash'
              ? fileOpsText('trashDone', { name })
              : fileOpsText('deleteDone', { name })
            if (tabs.closed > 0) text += ' · ' + fileOpsText('tabsClosed', { count: tabs.closed })
            fileOpsNotify(text, true)
          }
          return { ...outcome, closedTabs: tabs.closed, sync: tabs }
        }

        /** Create one new file or folder under a directory; a new file opens in preview. */
        async function fileOpsCreate(sessionId, parentPath, name, kind) {
          const outcome = await fileOpsPost('create', {
            sessionId,
            path: parentPath,
            name,
            kind: kind === 'directory' ? 'directory' : 'file',
          })
          if (outcome.ok !== true) return outcome
          const createdPath = typeof outcome.path === 'string' && outcome.path !== ''
            ? outcome.path
            : fileOpsJoinPath(parentPath, name)
          fileOpsNotify(fileOpsText('created', { name }), true)
          if (kind !== 'directory') {
            try { fileOpsJumpToResult(sessionId, createdPath, 1) } catch (_error) { /* tree still refreshes */ }
          }
          return { ...outcome, path: createdPath }
        }
