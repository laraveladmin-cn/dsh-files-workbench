        /* ---------------------------------------------- file operations UI */

        /* DOC-19 overlay: find/replace dialog with preview + apply, rename
         * dialog and delete dialog (trash first, explicit permanent fallback).
         * All dialogs share the shell overlay slot and the workbench store. */
        const fileOpsStyle = {
          dialog: { ...style.dialog, width: 'min(680px, calc(100vw - 48px))', gap: 12 },
          smallDialog: { ...style.dialog, width: 'min(480px, calc(100vw - 48px))', gap: 12 },
          row: { display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' },
          field: { display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 200px', minWidth: 0 },
          label: { fontSize: 12, color: COLORS.muted },
          input: {
            boxSizing: 'border-box', width: '100%', padding: '6px 8px', borderRadius: 6,
            border: '1px solid ' + COLORS.border,
            background: 'var(--dsw-alias-bg-layer-1, transparent)', color: COLORS.text,
            font: 'inherit', fontSize: 12.5, outline: 'none',
          },
          checkRow: { display: 'flex', flexWrap: 'wrap', gap: '4px 14px', alignItems: 'center' },
          check: { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: COLORS.text, cursor: 'pointer' },
          checkbox: { width: 14, height: 14, margin: 0, accentColor: COLORS.accent, flex: '0 0 auto' },
          path: { margin: 0, fontSize: 12, color: COLORS.muted, wordBreak: 'break-all' },
          status: { margin: 0, fontSize: 12, color: COLORS.muted },
          error: { margin: 0, fontSize: 12, color: 'var(--dsw-alias-state-error-label, var(--dsw-alias-state-warn-label, #b42318))' },
          warn: { margin: 0, fontSize: 12, color: 'var(--dsw-alias-state-warn-label, var(--dsw-alias-state-error-label, #b45309))' },
          results: {
            display: 'flex', flexDirection: 'column', gap: 8,
            maxHeight: 'min(42vh, 380px)', overflow: 'auto',
            border: '1px solid ' + COLORS.border, borderRadius: 8, padding: 8,
          },
          group: { display: 'flex', flexDirection: 'column', gap: 2 },
          groupHeader: { display: 'flex', gap: 6, alignItems: 'baseline', fontSize: 12, fontWeight: 600, color: COLORS.text },
          groupPath: { color: COLORS.muted, fontWeight: 400, fontSize: 11.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: '1 1 auto', minWidth: 0 },
          groupCount: { flex: '0 0 auto', color: COLORS.faint, fontSize: 11 },
          hit: {
            display: 'flex', gap: 8, alignItems: 'baseline', width: '100%', textAlign: 'start',
            border: 'none', borderRadius: 6, background: 'transparent', color: COLORS.text,
            padding: '3px 6px', font: 'inherit', fontSize: 12, cursor: 'pointer',
          },
          hitLoc: { flex: '0 0 auto', color: COLORS.faint, fontSize: 11, fontFamily: 'var(--dsw-alias-font-mono, ui-monospace, monospace)' },
          hitText: {
            flex: '1 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'pre',
            fontFamily: 'var(--dsw-alias-font-mono, ui-monospace, monospace)', fontSize: 11.5,
          },
          mark: { background: 'var(--dsw-alias-interactive-bg-active, rgba(77,107,254,0.18))', color: 'inherit', borderRadius: 2 },
          actions: { display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap', marginTop: 2 },
          primary: style.navPrimaryButton,
          secondary: style.navSecondaryButton,
          danger: { ...style.navPrimaryButton, background: 'var(--dsw-alias-state-error-primary, var(--dsw-alias-state-warn-label, #d14343))' },
          progress: { height: 4, borderRadius: 999, background: COLORS.border, overflow: 'hidden' },
          progressBar: { height: '100%', background: COLORS.accent, borderRadius: 999, transition: 'width 120ms linear' },
          list: { margin: 0, paddingInlineStart: 18, fontSize: 11.5, color: COLORS.muted, maxHeight: 130, overflow: 'auto' },
          code: { fontFamily: 'var(--dsw-alias-font-mono, ui-monospace, monospace)', fontSize: 11.5, wordBreak: 'break-all' },
        }

        function fileOpsButton(base, disabled) {
          return disabled === true
            ? { ...base, opacity: 0.45, cursor: 'default' }
            : base
        }

        function fileOpsDialogShell(title, onClose, dialogStyle, children) {
          return h('div', {
            style: style.modalOverlay,
            dir: rtlOf() ? 'rtl' : 'ltr',
            'data-files-workbench-file-ops-dialog': '',
            onClick: event => {
              if (event.target !== event.currentTarget) return
              onClose()
            },
          }, h('div', {
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': title,
            style: dialogStyle,
            'data-files-workbench-file-ops-panel': '',
            onClick: event => event.stopPropagation(),
          },
          h('div', { style: style.dialogHeader },
            h('h2', { style: style.dialogTitle }, title),
            h('button', {
              type: 'button',
              style: style.closeButton,
              title: fileOpsText('close'),
              'aria-label': fileOpsText('close'),
              onClick: onClose,
            }, '\u00d7')),
          children))
        }

        function fileOpsCheckbox(label, checked, onChange, probe) {
          return h('label', { style: fileOpsStyle.check },
            h('input', {
              type: 'checkbox',
              checked,
              style: fileOpsStyle.checkbox,
              onChange: event => onChange(event.target.checked),
              ...(probe === undefined ? {} : { [probe]: '' }),
            }),
            h('span', null, label))
        }

        /** Snippet with the matched range highlighted. */
        function fileOpsSnippetNode(hit) {
          const text = typeof hit.snippet === 'string' ? hit.snippet : ''
          const start = Math.max(0, Math.min(text.length, hit.snippetStart ?? 0))
          const end = Math.max(start, Math.min(text.length, hit.snippetEnd ?? start))
          if (start === end) return h('span', { style: fileOpsStyle.hitText }, text)
          return h('span', { style: fileOpsStyle.hitText },
            text.slice(0, start),
            h('mark', { style: fileOpsStyle.mark }, text.slice(start, end)),
            text.slice(end))
        }

        function fileOpsSkippedText(result) {
          if (result === null || result === undefined) return ''
          const parts = []
          parts.push(fileOpsText('skipped', {
            ignored: result.ignored ?? 0,
            binary: result.skippedBinary ?? 0,
            large: result.skippedTooLarge ?? 0,
            errors: result.skippedErrors ?? 0,
          }))
          return parts.join('')
        }

        function fileOpsResultRows(result) {
          const groups = Array.isArray(result?.groups) ? result.groups : []
          return groups.map(group => h('div', { key: group.path, style: fileOpsStyle.group },
            h('div', { style: fileOpsStyle.groupHeader },
              h('span', { style: fileOpsStyle.groupPath, title: group.path }, group.rel ?? group.path),
              h('span', { style: fileOpsStyle.groupCount }, String(group.matches.length))),
            group.matches.map((hit, index) => h('button', {
              key: String(hit.line) + ':' + String(hit.column) + ':' + String(index),
              type: 'button',
              style: fileOpsStyle.hit,
              title: fileOpsText('open'),
              'data-files-workbench-file-ops-hit': '',
              onClick: () => {
                const ok = fileOpsJumpToResult(result.sessionId ?? fileOpsCurrentSession(), group.path, hit.line)
                if (ok && result.closeOnJump === true) closeFileOps()
              },
            },
            h('span', { style: fileOpsStyle.hitLoc }, String(hit.line) + ':' + String(hit.column)),
            fileOpsSnippetNode(hit)))))
        }

        /* The dialog snapshot's Session id is stored on the scan result's
         * caller through this small bridge; result rows use it for jumps. */
        let fileOpsLastSessionId = ''
        function fileOpsCurrentSession() {
          return fileOpsLastSessionId
        }

        function FindReplaceDialog({ target }) {
          const isReplace = target.mode === 'replace'
          const [query, setQuery] = React.useState('')
          const [replacement, setReplacement] = React.useState('')
          const [caseSensitive, setCaseSensitive] = React.useState(false)
          const [wholeWord, setWholeWord] = React.useState(false)
          const [regex, setRegex] = React.useState(false)
          const [includesText, setIncludesText] = React.useState('')
          const [excludesText, setExcludesText] = React.useState('')
          const [showIgnored, setShowIgnored] = React.useState(false)
          const [includeHidden, setIncludeHidden] = React.useState(false)
          const [phase, setPhase] = React.useState('idle')
          const [progress, setProgress] = React.useState({ scanned: 0, matches: 0, total: 0 })
          const [result, setResult] = React.useState(null)
          const [applyResult, setApplyResult] = React.useState(null)
          const [error, setError] = React.useState('')
          const abortRef = React.useRef(null)
          const runRef = React.useRef(0)
          const inputRef = React.useRef(null)
          const lastProgressRef = React.useRef(0)
          fileOpsLastSessionId = target.sessionId

          React.useEffect(() => {
            inputRef.current?.focus?.()
            return () => {
              try { abortRef.current?.abort?.() } catch (_error) { /* gone */ }
            }
          }, [])

          const closeDialog = () => {
            try { abortRef.current?.abort?.() } catch (_error) { /* gone */ }
            runRef.current += 1
            closeFileOps()
          }

          React.useEffect(() => {
            const onKeyDown = event => {
              if (event.key !== 'Escape') return
              if (searchBarIsOpen() === true) return
              event.stopPropagation()
              if (phase === 'applying') {
                try { abortRef.current?.abort?.() } catch (_error) { /* gone */ }
                return
              }
              closeDialog()
            }
            window.addEventListener('keydown', onKeyDown, true)
            return () => window.removeEventListener('keydown', onKeyDown, true)
          }, [phase])

          const options = () => ({
            query,
            replacement,
            caseSensitive,
            wholeWord,
            regex,
            includesText,
            excludesText,
            showIgnored,
            includeHidden,
          })

          const startScan = async () => {
            if (query === '') {
              setError(fileOpsText('emptyQuery'))
              return
            }
            try { abortRef.current?.abort?.() } catch (_error) { /* gone */ }
            const controller = new AbortController()
            abortRef.current = controller
            const run = ++runRef.current
            setPhase('scanning')
            setError('')
            setResult(null)
            setApplyResult(null)
            setProgress({ scanned: 0, matches: 0, total: 0 })
            lastProgressRef.current = 0
            const outcome = await fileOpsScanDirectory(target.sessionId, target.path, options(), {
              signal: controller.signal,
              onProgress: data => {
                if (run !== runRef.current) return
                const now = Date.now()
                if (now - lastProgressRef.current < 80) return
                lastProgressRef.current = now
                setProgress({ scanned: data.scannedFiles ?? 0, matches: data.matches ?? 0, total: data.totalFiles ?? 0 })
              },
            })
            if (run !== runRef.current) return
            if (outcome.ok !== true) {
              setPhase('idle')
              setError(outcome.code === 'invalid-regex'
                ? fileOpsText('invalidRegex', { message: outcome.message ?? '' })
                : fileOpsText(fileOpsErrorKey(outcome.code)))
              return
            }
            setResult({ ...outcome, sessionId: target.sessionId, closeOnJump: !isReplace })
            setPhase('done')
            setProgress({ scanned: outcome.scannedFiles, matches: outcome.totalMatches, total: outcome.scannedFiles })
          }

          const startApply = async () => {
            if (result === null || result.totalMatches === 0) return
            const controller = new AbortController()
            abortRef.current = controller
            const run = ++runRef.current
            setPhase('applying')
            setError('')
            setApplyResult(null)
            setProgress({ scanned: 0, matches: 0, total: result.matchedFiles })
            const outcome = await fileOpsApplyReplace(target.sessionId, result.groups, options(), {
              signal: controller.signal,
              onProgress: data => {
                if (run !== runRef.current) return
                setProgress({ scanned: data.done ?? 0, matches: 0, total: data.total ?? 0 })
              },
            })
            if (run !== runRef.current) return
            setPhase('done')
            if (outcome.ok !== true) {
              setError(outcome.code === 'invalid-regex'
                ? fileOpsText('invalidRegex', { message: outcome.message ?? '' })
                : fileOpsText(fileOpsErrorKey(outcome.code)))
              return
            }
            setApplyResult(outcome)
          }

          const busy = phase === 'scanning' || phase === 'applying'
          const percent = progress.total > 0
            ? Math.min(100, Math.floor((progress.scanned / progress.total) * 100))
            : (phase === 'scanning' ? 0 : 100)

          const title = isReplace ? fileOpsText('replaceTitle') : fileOpsText('findTitle')
          const scanLabel = isReplace ? fileOpsText('previewReplace') : fileOpsText('search')
          const child = []
          child.push(h('div', { key: 'scope', style: fileOpsStyle.path, title: target.path },
            fileOpsText('scopeLabel', { path: target.path })))
          child.push(h('div', { key: 'query-row', style: fileOpsStyle.row },
            h('label', { style: fileOpsStyle.field },
              h('span', { style: fileOpsStyle.label }, fileOpsText('findLabel')),
              h('input', {
                ref: inputRef,
                type: 'text',
                value: query,
                placeholder: fileOpsText('findPlaceholder'),
                style: fileOpsStyle.input,
                'data-files-workbench-file-ops-query': '',
                onChange: event => setQuery(event.target.value),
                onKeyDown: event => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    if (!busy) void startScan()
                  }
                },
              })),
            isReplace ? h('label', { style: fileOpsStyle.field },
              h('span', { style: fileOpsStyle.label }, fileOpsText('replaceLabel')),
              h('input', {
                type: 'text',
                value: replacement,
                placeholder: fileOpsText('replacePlaceholder'),
                style: fileOpsStyle.input,
                'data-files-workbench-file-ops-replace': '',
                onChange: event => setReplacement(event.target.value),
              })) : null))
          child.push(h('div', { key: 'checks', style: fileOpsStyle.checkRow },
            fileOpsCheckbox(fileOpsText('optCase'), caseSensitive, setCaseSensitive),
            fileOpsCheckbox(fileOpsText('optWord'), wholeWord, setWholeWord),
            fileOpsCheckbox(fileOpsText('optRegex'), regex, setRegex),
            fileOpsCheckbox(fileOpsText('optIgnored'), showIgnored, setShowIgnored),
            fileOpsCheckbox(fileOpsText('optHidden'), includeHidden, setIncludeHidden)))
          child.push(h('div', { key: 'globs', style: fileOpsStyle.row },
            h('label', { style: fileOpsStyle.field },
              h('span', { style: fileOpsStyle.label }, fileOpsText('optInclude')),
              h('input', {
                type: 'text',
                value: includesText,
                placeholder: fileOpsText('optGlobsPlaceholder'),
                style: fileOpsStyle.input,
                onChange: event => setIncludesText(event.target.value),
              })),
            h('label', { style: fileOpsStyle.field },
              h('span', { style: fileOpsStyle.label }, fileOpsText('optExclude')),
              h('input', {
                type: 'text',
                value: excludesText,
                placeholder: fileOpsText('optGlobsPlaceholder'),
                style: fileOpsStyle.input,
                onChange: event => setExcludesText(event.target.value),
              }))))
          if (isReplace) {
            child.push(h('p', { key: 'replace-notes', style: fileOpsStyle.status },
              regex ? fileOpsText('regexLiteral') + ' ' + fileOpsText('noUndo') : fileOpsText('noUndo')))
          }
          if (error !== '') child.push(h('p', { key: 'error', style: fileOpsStyle.error, role: 'alert' }, error))
          if (busy) {
            child.push(h('div', { key: 'progress' },
              h('p', { style: fileOpsStyle.status },
                phase === 'applying'
                  ? fileOpsText('applying', { done: progress.scanned, total: progress.total })
                  : fileOpsText('progress', { files: progress.scanned, matches: progress.matches })),
              h('div', { style: fileOpsStyle.progress },
                h('div', { style: { ...fileOpsStyle.progressBar, width: percent + '%' } }))))
          }
          if (result !== null) {
            const summary = []
            if (result.cancelled === true) summary.push(fileOpsText('searchCancelled'))
            if (result.excludedRoot === true) {
              summary.push(fileOpsText('excludedRoot'))
            } else {
              summary.push(fileOpsText('summary', {
                files: result.matchedFiles ?? 0,
                matches: result.totalMatches ?? 0,
              }))
              if (result.truncated === true) summary.push(fileOpsText('truncated'))
              if ((result.ignored ?? 0) + (result.skippedBinary ?? 0) + (result.skippedTooLarge ?? 0) + (result.skippedErrors ?? 0) > 0) {
                summary.push(fileOpsSkippedText(result))
              }
              if (result.totalMatches === 0 && result.cancelled !== true && result.excludedRoot !== true) {
                summary.push(fileOpsText('noResults'))
              }
            }
            child.push(h('p', { key: 'summary', style: fileOpsStyle.status, 'data-files-workbench-file-ops-summary': '' }, summary.join(' · ')))
            if (!result.excludedRoot && (result.groups?.length ?? 0) > 0) {
              child.push(h('div', { key: 'results', style: fileOpsStyle.results, 'data-files-workbench-file-ops-results': '' },
                fileOpsResultRows(result)))
            }
          }
          if (applyResult !== null) {
            const rows = []
            if (applyResult.cancelled === true) {
              rows.push(h('p', { key: 'cancelled', style: fileOpsStyle.warn },
                fileOpsText('cancelledAfter', { changed: applyResult.files ?? 0 })))
            }
            rows.push(h('p', { key: 'done', style: fileOpsStyle.status, 'data-files-workbench-file-ops-apply-summary': '' },
              fileOpsText('applyDone', { changed: applyResult.files ?? 0, matches: applyResult.matches ?? 0 })
              + ((applyResult.conflicts?.length ?? 0) > 0
                ? ' · ' + fileOpsText('conflicts', { count: applyResult.conflicts.length })
                : '')
              + ((applyResult.failed?.length ?? 0) > 0
                ? ' · ' + fileOpsText('failedCount', { count: applyResult.failed.length })
                : '')))
            const listBlock = (key, titleKey, items, describe) => {
              if (!Array.isArray(items) || items.length === 0) return null
              return h('div', { key },
                h('p', { style: fileOpsStyle.label }, fileOpsText(titleKey)),
                h('ul', { style: fileOpsStyle.list },
                  items.slice(0, 50).map(item => h('li', { key: item.path, style: fileOpsStyle.code },
                    item.path + ' — ' + describe(item)))))
            }
            rows.push(listBlock('conflicts', 'conflictTitle', applyResult.conflicts, item =>
              item.code === 'stale' ? fileOpsText('fileChanged') : fileOpsText(fileOpsErrorKey(item.code))))
            rows.push(listBlock('failed', 'failedTitle', applyResult.failed, item => fileOpsText(fileOpsErrorKey(item.code))))
            rows.push(listBlock('skipped', 'skippedTitle', applyResult.skipped, item =>
              item.code === 'no-match' ? fileOpsText('noResults') : fileOpsText(fileOpsErrorKey(item.code))))
            child.push(h('div', { key: 'apply-result' }, rows))
          }
          const actions = []
          if (busy) {
            actions.push(h('button', {
              key: 'cancel',
              type: 'button',
              style: fileOpsStyle.secondary,
              onClick: () => { try { abortRef.current?.abort?.() } catch (_error) { /* gone */ } },
            }, fileOpsText('cancel')))
          } else {
            actions.push(h('button', {
              key: 'close',
              type: 'button',
              style: fileOpsStyle.secondary,
              onClick: closeDialog,
            }, fileOpsText('close')))
            actions.push(h('button', {
              key: 'scan',
              type: 'button',
              style: fileOpsButton(fileOpsStyle.primary, query === ''),
              disabled: query === '',
              'data-files-workbench-file-ops-scan': '',
              onClick: () => { void startScan() },
            }, scanLabel))
            if (isReplace && result !== null && result.totalMatches > 0 && applyResult === null) {
              actions.push(h('button', {
                key: 'apply',
                type: 'button',
                style: fileOpsStyle.primary,
                'data-files-workbench-file-ops-apply': '',
                onClick: () => { void startApply() },
              }, fileOpsText('applyCount', { count: result.totalMatches })))
            }
          }
          child.push(h('div', { key: 'actions', style: fileOpsStyle.actions }, actions))
          return fileOpsDialogShell(title, closeDialog, fileOpsStyle.dialog, child)
        }

        function RenameDialog({ target }) {
          const currentName = fileOpsBasename(target.path)
          const [name, setName] = React.useState(currentName)
          const [busy, setBusy] = React.useState(false)
          const [serverError, setServerError] = React.useState('')
          const inputRef = React.useRef(null)
          const validation = fileOpsValidateName(name, {
            platform: fileOpsPlatform(),
            currentName: target.isDirectory ? undefined : currentName,
          })
          React.useEffect(() => {
            const input = inputRef.current
            if (input === null) return
            input.focus()
            const dot = currentName.lastIndexOf('.')
            const end = target.isDirectory ? currentName.length : (dot > 0 ? dot : currentName.length)
            try { input.setSelectionRange(0, end) } catch (_error) { /* input not selectable */ }
          }, [])
          const closeDialog = () => {
            if (busy) return
            closeFileOps()
          }
          React.useEffect(() => {
            const onKeyDown = event => {
              if (event.key !== 'Escape') return
              if (searchBarIsOpen() === true) return
              event.stopPropagation()
              closeDialog()
            }
            window.addEventListener('keydown', onKeyDown, true)
            return () => window.removeEventListener('keydown', onKeyDown, true)
          }, [busy])
          const submit = async () => {
            if (busy || validation.ok !== true) return
            setBusy(true)
            setServerError('')
            const outcome = await fileOpsRename(target.sessionId, target.path, name, target.isDirectory)
            if (outcome.ok === true) {
              setBusy(false)
              closeFileOps()
              return
            }
            setBusy(false)
            setServerError(fileOpsText(fileOpsErrorKey(outcome.code)))
          }
          const shownError = serverError !== ''
            ? serverError
            : (validation.ok === true ? '' : fileOpsText(fileOpsErrorKey(validation.code)))
          return fileOpsDialogShell(fileOpsText('renameTitle'), closeDialog, fileOpsStyle.smallDialog, [
            h('p', { key: 'path', style: fileOpsStyle.path, title: target.path }, target.path),
            h('label', { key: 'field', style: fileOpsStyle.field },
              h('span', { style: fileOpsStyle.label }, fileOpsText('newNameLabel')),
              h('input', {
                ref: inputRef,
                type: 'text',
                value: name,
                style: fileOpsStyle.input,
                'data-files-workbench-rename-input': '',
                onChange: event => { setName(event.target.value); setServerError('') },
                onKeyDown: event => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    void submit()
                  }
                },
              })),
            shownError === '' ? null : h('p', { key: 'error', style: fileOpsStyle.error, role: 'alert', 'data-files-workbench-rename-error': '' }, shownError),
            h('div', { key: 'actions', style: fileOpsStyle.actions },
              h('button', {
                type: 'button',
                style: fileOpsStyle.secondary,
                onClick: () => { try { inputRef.current?.select?.() } catch (_error) { /* gone */ } },
              }, fileOpsText('selectAll')),
              h('button', {
                type: 'button',
                style: fileOpsStyle.secondary,
                disabled: busy,
                onClick: closeDialog,
              }, fileOpsText('cancel')),
              h('button', {
                type: 'button',
                style: fileOpsButton(fileOpsStyle.primary, busy || validation.ok !== true),
                disabled: busy || validation.ok !== true,
                'data-files-workbench-rename-submit': '',
                onClick: () => { void submit() },
              }, busy ? fileOpsText('renaming') : fileOpsText('renameConfirm'))),
          ])
        }

        function DeleteDialog({ target }) {
          const targets = Array.isArray(target.targets) && target.targets.length > 0 ? target.targets : [target]
          const multi = targets.length > 1
          const [phase, setPhase] = React.useState('confirm')
          const [ack, setAck] = React.useState(false)
          const [error, setError] = React.useState('')
          const [partial, setPartial] = React.useState(null)
          const [childCount, setChildCount] = React.useState(null)
          const [pendingTargets, setPendingTargets] = React.useState(targets)
          const busy = phase === 'busy'
          React.useEffect(() => {
            if (multi || target.isDirectory !== true) return undefined
            const controller = new AbortController()
            void fileOpsListDir(target.sessionId, target.path, controller.signal).then(listing => {
              if (controller.signal.aborted) return
              const count = Array.isArray(listing?.entries) ? listing.entries.length : 0
              setChildCount({ count, truncated: listing?.truncated === true })
            }).catch(() => { /* count is optional */ })
            return () => controller.abort()
          }, [])
          const closeDialog = () => {
            if (busy) return
            closeFileOps()
          }
          React.useEffect(() => {
            const onKeyDown = event => {
              if (event.key !== 'Escape') return
              if (searchBarIsOpen() === true) return
              event.stopPropagation()
              closeDialog()
            }
            window.addEventListener('keydown', onKeyDown, true)
            return () => window.removeEventListener('keydown', onKeyDown, true)
          }, [phase])
          const runDelete = async permanent => {
            setPhase('busy')
            setError('')
            if (multi) {
              const outcome = await fileOpsDeleteMany(target.sessionId, pendingTargets, permanent === true)
              const unavailable = Array.isArray(outcome.trashUnavailable) ? outcome.trashUnavailable : []
              if (outcome.ok === true) {
                closeFileOps()
                return
              }
              if (unavailable.length > 0) {
                setPendingTargets(unavailable)
                if ((outcome.completed ?? 0) > 0 || (outcome.failedCount ?? 0) > 0) {
                  setPartial({
                    ...outcome,
                    removed: outcome.completed ?? 0,
                    failedCount: (outcome.failedCount ?? 0) + unavailable.length,
                  })
                }
                setPhase('permanent')
                return
              }
              if ((outcome.failedCount ?? 0) > 0) {
                setPartial({ ...outcome, removed: outcome.completed ?? 0 })
                setPhase('result')
                return
              }
              setError(fileOpsText(fileOpsErrorKey(outcome.code ?? 'io')))
              setPhase(permanent === true ? 'permanent' : 'confirm')
              return
            }
            const outcome = await fileOpsDelete(target.sessionId, target.path, permanent === true, target.isDirectory)
            if (outcome.ok === true) {
              closeFileOps()
              return
            }
            if (outcome.code === 'trash-unavailable') {
              setPhase('permanent')
              return
            }
            if (outcome.code === 'partial-failure') {
              setPartial(outcome)
              setPhase('result')
              return
            }
            setError(fileOpsText(fileOpsErrorKey(outcome.code)))
            setPhase(permanent === true ? 'permanent' : 'confirm')
          }
          const child = []
          if (phase === 'confirm' || phase === 'busy') {
            if (multi) {
              child.push(h('p', { key: 'count', style: fileOpsStyle.status },
                fileOpsText('deleteManyConfirm', { count: pendingTargets.length })))
              child.push(h('ul', { key: 'targets', style: fileOpsStyle.list },
                pendingTargets.map(item => h('li', { key: item.path, style: fileOpsStyle.code, title: item.path }, item.path))))
              if (pendingTargets.some(item => item.isDirectory === true)) {
                child.push(h('p', { key: 'dir', style: fileOpsStyle.warn }, fileOpsText('dirWarning')))
              }
            } else {
              child.push(h('p', { key: 'path', style: fileOpsStyle.path, title: target.path },
                fileOpsText('deletePath', { path: target.path })))
              child.push(h('p', { key: 'confirm', style: fileOpsStyle.status }, fileOpsText('deleteConfirm')))
              if (target.isDirectory === true) {
                child.push(h('p', { key: 'dir', style: fileOpsStyle.warn },
                  (childCount === null ? '' : fileOpsText('dirContains', { count: String(childCount.count) + (childCount.truncated ? '+' : '') }) + ' ')
                  + fileOpsText('dirWarning')))
              }
            }
          }
          if (partial !== null) {
            child.push(h('p', { key: 'partial', style: fileOpsStyle.warn, 'data-files-workbench-delete-summary': '' },
              fileOpsText('deletePartial', { removed: partial.removed ?? 0, failed: partial.failedCount ?? 0 })))
            child.push(h('p', { key: 'failed-title', style: fileOpsStyle.label }, fileOpsText('failedItems')))
            child.push(h('ul', { key: 'failed', style: fileOpsStyle.list },
              (partial.failed ?? []).map(row => h('li', { key: row.path, style: fileOpsStyle.code },
                row.path + ' — ' + fileOpsText(fileOpsErrorKey(row.code))))))
          }
          if (phase === 'permanent') {
            if (multi) {
              child.push(h('ul', { key: 'permanent-targets', style: fileOpsStyle.list },
                pendingTargets.map(item => h('li', { key: item.path, style: fileOpsStyle.code, title: item.path }, item.path))))
            }
            child.push(h('p', { key: 'unavailable', style: fileOpsStyle.warn, 'data-files-workbench-trash-unavailable': '' },
              fileOpsText('trashUnavailable')))
            child.push(h('p', { key: 'warning', style: fileOpsStyle.error },
              fileOpsText(multi ? 'permanentWarningMany' : 'permanentWarning')))
            child.push(h('label', { key: 'ack', style: fileOpsStyle.check },
              h('input', {
                type: 'checkbox',
                checked: ack,
                style: fileOpsStyle.checkbox,
                'data-files-workbench-delete-ack': '',
                onChange: event => setAck(event.target.checked),
              }),
              h('span', null, fileOpsText('deleteAck'))))
          }
          if (error !== '') {
            child.push(h('p', { key: 'error', style: fileOpsStyle.error, role: 'alert' }, error))
          }
          const actions = []
          if (phase === 'permanent') {
            actions.push(h('button', {
              key: 'cancel',
              type: 'button',
              style: fileOpsStyle.secondary,
              onClick: closeDialog,
            }, fileOpsText('cancel')))
            actions.push(h('button', {
              key: 'permanent',
              type: 'button',
              style: fileOpsButton(fileOpsStyle.danger, busy || !ack),
              disabled: busy || !ack,
              'data-files-workbench-delete-permanent': '',
              onClick: () => { void runDelete(true) },
            }, busy ? fileOpsText('deleting') : fileOpsText('deletePermanently')))
          } else if (phase === 'result') {
            actions.push(h('button', {
              key: 'close',
              type: 'button',
              style: fileOpsStyle.primary,
              onClick: closeDialog,
            }, fileOpsText('close')))
          } else {
            actions.push(h('button', {
              key: 'cancel',
              type: 'button',
              style: fileOpsStyle.secondary,
              autoFocus: true,
              disabled: busy,
              onClick: closeDialog,
            }, fileOpsText('cancel')))
            actions.push(h('button', {
              key: 'trash',
              type: 'button',
              style: fileOpsButton(fileOpsStyle.primary, busy),
              disabled: busy,
              'data-files-workbench-delete-trash': '',
              onClick: () => { void runDelete(false) },
            }, busy ? fileOpsText('deleting') : fileOpsText('moveToTrash')))
          }
          child.push(h('div', { key: 'actions', style: fileOpsStyle.actions }, actions))
          return fileOpsDialogShell(fileOpsText('deleteTitle'), closeDialog, fileOpsStyle.smallDialog, child)
        }

        /** Shell overlay entry for the file-management dialogs. */
        function FileOpsOverlay() {
          const state = useWorkbenchState()
          const target = state.fileOps
          if (target === null || target === undefined) return null
          if (target.mode === 'find' || target.mode === 'replace') {
            return h(FindReplaceDialog, { key: target.openedAt, target })
          }
          if (target.mode === 'rename') return h(RenameDialog, { key: target.openedAt, target })
          if (target.mode === 'delete') return h(DeleteDialog, { key: target.openedAt, target })
          if (target.mode === 'newFile') return h(CreateDialog, { key: target.openedAt, target, kind: 'file' })
          if (target.mode === 'newFolder') return h(CreateDialog, { key: target.openedAt, target, kind: 'directory' })
          return null
        }
