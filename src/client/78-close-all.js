        /* ------------------------------------------------ cross-session cleanup dialog */

        /** The main dictionary, for the shared close label. */
        function closeAllMainText(key, vars) {
          return ctx.locale.bind(NS)(key, vars)
        }

        /** Subscribe to the host's host-wide tab inventory. */
        function useCloseAllTabs() {
          return React.useSyncExternalStore(
            listener => ctx.sidebarRight.openTabs.subscribe(listener),
            () => ctx.sidebarRight.openTabs.getSnapshot(),
            () => ctx.sidebarRight.openTabs.getSnapshot(),
          )
        }

        /** Session titles, listed/archived sets and the adopted-store set. */
        function closeAllSessionFacts(tabs) {
          let list = {}
          let workspaces = {}
          try { list = ctx.sessions.list.getSnapshot() ?? {} } catch (_error) { list = {} }
          try { workspaces = ctx.workspaces.list.getSnapshot() ?? {} } catch (_error) { workspaces = {} }
          const ids = Array.isArray(list.ids) ? list.ids : []
          const byId = list.byId !== null && typeof list.byId === 'object' ? list.byId : {}
          const titles = {}
          for (const id of Object.keys(byId)) {
            const title = byId[id]?.displayTitle
            if (typeof title === 'string' && title.length > 0) titles[id] = title
          }
          for (const id of ids) {
            const title = byId[id]?.displayTitle
            if (typeof title === 'string' && title.length > 0) titles[id] = title
          }
          const live = new Set()
          const sessionIds = new Set((Array.isArray(tabs) ? tabs : []).map(tab => tab.sessionId))
          for (const sessionId of sessionIds) {
            try {
              if (ctx.sidebarRight.tabsIn(sessionId).length > 0) live.add(sessionId)
            } catch (_error) { /* not adopted: treat as saved */ }
          }
          let mounted
          try { mounted = ctx.sidebarRight.mounted.getSnapshot() } catch (_error) { mounted = undefined }
          if (typeof mounted === 'string') live.add(mounted)
          const archived = new Set(Array.isArray(workspaces.archivedSessionIds) ? workspaces.archivedSessionIds : [])
          return {
            live,
            listed: ids.length > 0 ? new Set(ids) : undefined,
            archived,
            titles,
            mounted,
          }
        }

        /** The settings a fresh dialog starts with. */
        function closeAllInitialState() {
          return {
            selected: closeAllDefaultCategories(),
            keepTree: true,
            includeSaved: true,
            terminalFullClose: true,
            forceGuides: false,
          }
        }

        /** One category checkbox row. */
        function CloseAllCategoryRow({ definition, checked, count, hint, onToggle, t }) {
          return h(React.Fragment, null,
            h('label', {
              style: style.closeAllOption,
              'data-files-workbench-close-all-category': definition.key,
            },
            h('input', {
              type: 'checkbox',
              checked,
              style: style.closeAllCheckbox,
              onChange: () => onToggle(definition.key),
            }),
            h('span', { style: style.closeAllLabel }, t(definition.labelKey)),
            h('span', { style: style.closeAllCount }, String(count))),
            hint === undefined ? null : h('p', {
              style: style.closeAllHint,
              'data-files-workbench-close-all-other-kinds': '',
            }, hint))
        }

        /** A labeled checkbox with optional hint. */
        function CloseAllOption({ label, hint, checked, onToggle, probe }) {
          return h('div', null,
            h('label', { style: style.closeAllOption },
              h('input', {
                type: 'checkbox',
                checked,
                style: style.closeAllCheckbox,
                onChange: () => onToggle(),
                ...probeAttrs(probe),
              }),
              h('span', { style: style.closeAllLabel }, label)),
            hint === undefined ? null : h('p', { style: style.closeAllHint }, hint))
        }

        /** The completion/result phase. */
        function CloseAllResult({ t, result, showReopen, reopenFailed, keptTree, onAgain, onClose, onReopen }) {
          const reasons = Array.isArray(result?.reasons) ? result.reasons : []
          return h(React.Fragment, null,
            h('p', { style: style.closeAllSummary },
              result?.cancelled
                ? t('cancelled', { closed: result?.closed ?? 0 })
                : t('done', { closed: result?.closed ?? 0 })),
            h('p', { style: style.closeAllSelected },
              t('doneDetail', {
                sessions: result?.sessions ?? 0,
                failed: result?.failed ?? 0,
                protected: result?.protected ?? 0,
                skipped: result?.skipped ?? 0,
              })),
            keptTree === true
              ? h('p', { style: style.closeAllSelected }, t('keptTreeNote'))
              : null,
            reasons.length === 0 ? null : h('div', { style: style.closeAllList },
              reasons.map(reason => h('div', { key: reason.key, style: style.closeAllRowMeta },
                h('span', null, t(closeAllReasonKey(reason.key))),
                h('span', { style: style.closeAllRowCount }, String(reason.count))))),
            result?.restoreFailed === true
              ? h('p', { style: style.closeAllWarn }, t('reasonFailed'))
              : null,
            reopenFailed === true
              ? h('p', { style: style.closeAllWarn }, t('reopenFailed'))
              : null,
            h('div', { style: style.closeAllActions },
              showReopen ? h('button', {
                type: 'button',
                style: reopenFailed === true
                  ? { ...style.navSecondaryButton, opacity: 0.45, cursor: 'default' }
                  : style.navSecondaryButton,
                disabled: reopenFailed === true,
                onClick: onReopen,
                'data-files-workbench-close-all-reopen': '',
              }, t('reopenTree')) : null,
              h('button', {
                type: 'button', style: style.navSecondaryButton, onClick: onAgain,
                'data-files-workbench-close-all-again': '',
              }, t('again')),
              h('button', {
                type: 'button', style: style.navPrimaryButton, onClick: onClose,
                'data-files-workbench-close-all-close': '',
              }, closeAllMainText('support.close'))))
        }

        /** Map a model/run reason to its copy key. */
        function closeAllReasonKey(reason) {
          switch (reason) {
            case 'failed': return 'reasonFailed'
            case 'protected': return 'reasonProtected'
            case 'unlisted': return 'reasonUnlisted'
            case 'archived': return 'reasonArchived'
            case 'terminal': return 'reasonTerminal'
            case 'terminalGuideOnly': return 'reasonTerminalGuide'
            case 'timeout': return 'reasonTimeout'
            case 'savedSkipped': return 'reasonSavedSkipped'
            default: return 'reasonFailed'
          }
        }

        /** The open dialog itself. It unmounts when closed, so every open resets. */
        function CloseAllDialog(props) {
          const t = props.t
          const trigger = typeof props.triggerSessionId === 'string' ? props.triggerSessionId : undefined
          const tabs = useCloseAllTabs()
          const facts = closeAllSessionFacts(tabs)
          const initial = React.useRef(closeAllInitialState())
          const [selected, setSelected] = React.useState(initial.current.selected)
          const [keepTree, setKeepTree] = React.useState(initial.current.keepTree)
          const [includeSaved, setIncludeSaved] = React.useState(initial.current.includeSaved)
          const [terminalFullClose, setTerminalFullClose] = React.useState(initial.current.terminalFullClose)
          const [forceGuides, setForceGuides] = React.useState(initial.current.forceGuides)
          const [phase, setPhase] = React.useState('idle')
          const [progress, setProgress] = React.useState({ done: 0, total: 0, switching: '' })
          const [result, setResult] = React.useState(null)
          const [reopenFailed, setReopenFailed] = React.useState(false)
          const [frozenPlan, setFrozenPlan] = React.useState(null)
          const abortRef = React.useRef(null)
          const confirmRef = React.useRef(null)

          const plan = closeAllPlan({
            tabs,
            selected,
            triggerSessionId: trigger,
            keepTriggerTree: keepTree,
            includeSaved,
            terminalFullClose,
            forceGuides,
            liveSessions: facts.live,
            listedSessions: facts.listed,
            archivedSessions: facts.archived,
            titles: facts.titles,
          })

          const triggerTreeTabs = tabs.filter(tab => tab.sessionId === trigger && tab.kind === 'files')
          const hadTriggerTree = React.useRef(triggerTreeTabs.length > 0)
          let triggerHasTree = false
          if (typeof trigger === 'string') {
            try { triggerHasTree = ctx.sidebarRight.tabsIn(trigger).some(tab => tab.kind === 'files') } catch (_error) { triggerHasTree = false }
          }
          const dormantRows = plan.sessions.filter(session => !session.live)
          const terminalEligible = plan.sessions.some(session => !session.live && session.hasTerminal
            && session.selected.some(tab => tab.category !== 'guide'))
          const terminalChecked = selected.has('terminal')
          const showFullClose = includeSaved && !terminalChecked && terminalEligible
          const showKeepTree = selected.has('tree') && triggerTreeTabs.length > 0
          const showReopen = hadTriggerTree.current && !triggerHasTree
          const planned = plan.totals.plannedTabs
          let soleGuideCount = 0
          if (selected.has('guide')) {
            const guideGroups = new Map()
            for (const tab of closeAllNormalizeTabs(tabs)) {
              const group = guideGroups.get(tab.sessionId) ?? []
              group.push(tab)
              guideGroups.set(tab.sessionId, group)
            }
            for (const group of guideGroups.values()) {
              if (group.length === 1 && group[0].category === 'guide') soleGuideCount += 1
            }
          }
          const showForceGuides = soleGuideCount > 0
          const present = CLOSE_ALL_CATEGORIES.filter(category => plan.categories[category.key] > 0)
          const defaultRows = present.filter(category => category.defaultOn)
          const otherRows = present.filter(category => !category.defaultOn)
          const otherKinds = []
          const seenKinds = new Set()
          for (const tab of closeAllNormalizeTabs(tabs)) {
            if (tab.category !== 'other' || seenKinds.has(tab.kind)) continue
            seenKinds.add(tab.kind)
            otherKinds.push(tab.kind)
          }
          otherKinds.sort()
          const otherHint = otherKinds.length === 0
            ? undefined
            : otherKinds.slice(0, 3).join(' / ')
              + (otherKinds.length > 3 ? ' · ' + t('moreKinds', { count: otherKinds.length - 3 }) : '')
          const onlyKeptTree = planned === 0 && keepTree && selected.has('tree')
            && triggerTreeTabs.length > 0 && plan.sessions.length === 0
          const savedToVisit = plan.sessions.filter(session => !session.live && session.planned.length > 0).length
          const hintLines = []
          if (includeSaved && savedToVisit > 0) hintLines.push(t('savedHint', { count: savedToVisit }))
          if (showFullClose && terminalFullClose) hintLines.push(t('fullCloseHint'))
          if (includeSaved && terminalEligible && !terminalChecked && !terminalFullClose) hintLines.push(t('skipHint'))
          if (terminalChecked && plan.sessions.some(session => !session.live && session.planned.length > 0 && session.hasTerminal)) hintLines.push(t('terminalHint'))

          const toggleCategory = key => {
            const next = new Set(selected)
            if (next.has(key)) next.delete(key)
            else next.add(key)
            setSelected(next)
          }
          const selectGroup = (groupKey, checked) => {
            const next = new Set(selected)
            for (const definition of CLOSE_ALL_CATEGORIES) {
              if ((groupKey === 'defaultGroup') !== definition.defaultOn) continue
              if (checked) next.add(definition.key)
              else next.delete(definition.key)
            }
            setSelected(next)
          }
          const reset = () => {
            const next = closeAllInitialState()
            setSelected(next.selected)
            setKeepTree(next.keepTree)
            setIncludeSaved(next.includeSaved)
            setTerminalFullClose(next.terminalFullClose)
            setForceGuides(next.forceGuides)
          }
          const start = () => {
            if (phase !== 'idle' || planned === 0) return
            const controller = new AbortController()
            abortRef.current = controller
            setResult(null)
            setFrozenPlan(plan)
            setProgress({ done: 0, total: planned, switching: '' })
            setPhase('running')
            const runPlan = plan
            closeAllRun(runPlan, {
              signal: controller.signal,
              forceGuides,
              onProgress: next => setProgress({
                done: next.done ?? 0,
                total: next.total ?? planned,
                switching: typeof next.switching === 'string' ? next.switching : '',
              }),
            }).then(outcome => {
              abortRef.current = null
              setResult(outcome)
              setPhase('done')
            }).catch(() => {
              abortRef.current = null
              setResult({
                cancelled: false, userSwitched: false,
                closed: 0, failed: runPlan.totals.plannedTabs, protected: 0, skipped: 0,
                sessions: 0, reasons: [{ key: 'failed', count: runPlan.totals.plannedTabs }],
                restoreFailed: false, originalSessionId: facts.mounted,
              })
              setPhase('done')
            })
          }
          const cancel = () => {
            if (abortRef.current !== null) abortRef.current.abort()
          }
          const close = () => setCloseAllOpen(false)
          const viewSession = sessionId => {
            try { ctx.uiWorkspace.openSession(sessionId) } catch (_error) { /* leave the dialog harmless */ }
            setCloseAllOpen(false)
          }
          const again = () => {
            setResult(null)
            setReopenFailed(false)
            setFrozenPlan(null)
            setProgress({ done: 0, total: 0, switching: '' })
            setPhase('idle')
          }
          const reopen = async () => {
            setReopenFailed(false)
            const ok = await closeAllReopenTree(trigger, new AbortController().signal)
            if (ok) setCloseAllOpen(false)
            else setReopenFailed(true)
          }

          React.useEffect(() => {
            confirmRef.current?.focus?.()
          }, [])

          React.useEffect(() => {
            const onKeyDown = event => {
              if (event.key !== 'Escape') return
              if (searchBarIsOpen() === true) return
              event.stopPropagation()
              event.preventDefault()
              if (phase === 'running') cancel()
              else setCloseAllOpen(false)
            }
            window.addEventListener('keydown', onKeyDown, true)
            return () => window.removeEventListener('keydown', onKeyDown, true)
          }, [phase])

          const categoryRows = (definitions, groupKey) => definitions.length === 0 ? null : h('div', { style: style.closeAllGroup },
            h('div', { style: style.closeAllGroupHead },
              h('span', { style: style.closeAllGroupTitle }, t(groupKey)),
              h('button', {
                type: 'button', style: style.closeAllGroupAction,
                'data-files-workbench-close-all-select': groupKey,
                onClick: () => selectGroup(groupKey, true),
              }, t('selectAll')),
              h('button', {
                type: 'button', style: style.closeAllGroupAction,
                'data-files-workbench-close-all-clear': groupKey,
                onClick: () => selectGroup(groupKey, false),
              }, t('clearGroup'))),
            definitions.map(definition => h(CloseAllCategoryRow, {
              key: definition.key,
              definition,
              checked: selected.has(definition.key),
              count: plan.categories[definition.key],
              hint: definition.key === 'other' ? otherHint : undefined,
              onToggle: toggleCategory,
              t,
            })))

          const warningLines = []
          if (terminalChecked) warningLines.push(t('terminalWarning'))
          if (selected.has('tree')) warningLines.push(keepTree ? t('treeKeepHint') : t('treeWarning'))
          if (selected.has('guide')) warningLines.push(t('guideHint'))
          warningLines.push(t('noUndo'))

          const isRunning = phase === 'running'
          const isDone = phase === 'done'
          const percent = progress.total > 0 ? Math.max(0, Math.min(100, Math.round(progress.done / progress.total * 100))) : 0
          const progressText = progress.total > 0
            ? t('running', { done: progress.done, total: progress.total })
              + (progress.switching === '' ? '' : ' ' + t('switching', { title: progress.switching }))
            : t('running', { done: 0, total: 0 })

          const statsPlan = phase === 'running' && frozenPlan !== null ? frozenPlan : plan
          const stats = isDone
            ? null
            : h(React.Fragment, null,
              h('p', { style: style.closeAllSummary },
                t('summary', {
                  sessions: statsPlan.totals.allSessions,
                  tabs: statsPlan.totals.allTabs,
                  planned,
                })),
              h('p', { style: style.closeAllSelected },
                t('selected', {
                  selected: statsPlan.totals.selectedTabs,
                  tabs: statsPlan.totals.allTabs,
                })))

          const hasSavedOptions = dormantRows.length > 0 || showFullClose || hintLines.length > 0
          const form = (isDone || isRunning) ? null : h(React.Fragment, null,
            categoryRows(defaultRows, 'defaultGroup'),
            (showKeepTree || showForceGuides) ? h('div', { style: style.closeAllOptions },
              showKeepTree ? h(CloseAllOption, {
                label: t('keepTree'),
                checked: keepTree,
                onToggle: () => setKeepTree(!keepTree),
                probe: 'data-files-workbench-close-all-keep-tree',
              }) : null,
              showForceGuides ? h(CloseAllOption, {
                label: t('forceGuides'),
                hint: t('forceGuidesHint'),
                checked: forceGuides,
                onToggle: () => setForceGuides(!forceGuides),
                probe: 'data-files-workbench-close-all-force-guides',
              }) : null) : null,
            categoryRows(otherRows, 'otherGroup'),
            hasSavedOptions ? h('div', { style: style.closeAllOptions },
              dormantRows.length > 0 ? h(CloseAllOption, {
                label: t('includeSaved') + ' (' + dormantRows.length + ')',
                checked: includeSaved,
                onToggle: () => setIncludeSaved(!includeSaved),
                probe: 'data-files-workbench-close-all-include-saved',
              }) : null,
              showFullClose ? h(CloseAllOption, {
                label: t('fullClose'),
                checked: terminalFullClose,
                onToggle: () => setTerminalFullClose(!terminalFullClose),
                probe: 'data-files-workbench-close-all-full-close',
              }) : null,
              hintLines.map((line, index) => h('p', {
                key: 'close-all-hint-' + String(index),
                style: style.closeAllHint,
              }, line))) : null,
            h('button', {
              type: 'button', style: { ...style.closeAllGroupAction, alignSelf: 'flex-start' },
              onClick: reset, 'data-files-workbench-close-all-reset': '',
            }, t('reset')),
            h('div', { style: style.closeAllGroup },
              h('div', { style: style.closeAllGroupHead },
                h('span', { style: style.closeAllGroupTitle }, t('listTitle'))),
              plan.sessions.length === 0
                ? h('p', { style: style.closeAllHint }, onlyKeptTree ? t('onlyKeptTree') : t('empty'))
                : h('div', { style: style.closeAllList }, plan.sessions.map(session => {
                  const title = session.title.length > 0
                    ? session.title
                    : t('unknownSession', { id: session.sessionId.slice(-8) })
                  const reason = session.skipReason
                  return h('div', { key: session.sessionId, style: style.closeAllRow },
                    h('div', { style: style.closeAllRowMain },
                      h('div', { style: style.closeAllRowTitle, title }, title),
                      h('div', { style: style.closeAllRowMeta },
                        h('span', { style: { ...style.closeAllBadge, ...(session.live ? style.closeAllBadgeLive : null) } },
                          session.live ? t('liveBadge') : t('savedBadge')),
                        session.keptTree.length > 0 ? h('span', { style: style.closeAllBadge }, t('treeKept')) : null,
                        session.fullClose ? h('span', { style: style.closeAllBadge }, t('fullCloseBadge')) : null,
                        reason === undefined ? null : h('span', { style: style.closeAllWarn }, t(closeAllReasonKey(reason))))),
                    h('span', { style: style.closeAllRowCount },
                      session.fullClose
                        ? t('fullCloseBadge') + ' ' + session.all.length
                        : session.selected.length + '/' + session.all.length),
                    h('button', {
                      type: 'button',
                      style: style.closeAllRowOpen,
                      onClick: () => viewSession(session.sessionId),
                      'data-files-workbench-close-all-open-session': session.sessionId,
                    }, t('viewSession')))
                }))),
            warningLines.map((line, index) => h('p', { key: index, style: style.closeAllWarn }, line)))

          const running = isRunning ? h(React.Fragment, null,
            h('p', { style: style.closeAllSummary, 'aria-live': 'polite' }, progressText),
            h('div', { style: style.closeAllProgress },
              h('div', {
                role: 'progressbar',
                'aria-valuemin': 0,
                'aria-valuemax': progress.total,
                'aria-valuenow': progress.done,
                style: { ...style.closeAllProgressBar, width: percent + '%' },
              })),
            h('div', { style: style.closeAllActions },
              h('button', {
                type: 'button', style: style.navSecondaryButton, onClick: cancel,
                'data-files-workbench-close-all-cancel': '',
              }, navMenuText('cancel')))) : null

          const actions = isDone
            ? h(CloseAllResult, {
              t,
              result,
              showReopen,
              reopenFailed,
              keptTree: keepTree && triggerHasTree && hadTriggerTree.current,
              onAgain: again,
              onClose: close,
              onReopen: reopen,
            })
            : isRunning ? running : h('div', { style: style.closeAllActions },
              h('button', {
                type: 'button', style: style.navSecondaryButton, onClick: close,
                'data-files-workbench-close-all-cancel': '',
              }, navMenuText('cancel')),
              h('button', {
                ref: confirmRef,
                type: 'button',
                style: { ...style.navPrimaryButton, ...(planned === 0 ? { opacity: 0.45, cursor: 'default' } : null) },
                disabled: planned === 0,
                onClick: start,
                'data-files-workbench-close-all-confirm': '',
              }, t('confirm', { planned })))

          return h('div', {
            style: style.modalOverlay,
            dir: rtlOf() ? 'rtl' : 'ltr',
            'data-files-workbench-close-all-dialog': '',
            onClick: event => {
              if (event.target !== event.currentTarget) return
              if (phase === 'running') return
              setCloseAllOpen(false)
            },
          }, h('div', {
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': t('title'),
            style: style.closeAllDialog,
            onClick: event => event.stopPropagation(),
          },
          h('div', { style: style.dialogHeader },
            h('h2', { style: style.dialogTitle }, t('title')),
            h('button', {
              type: 'button',
              style: style.closeButton,
              title: closeAllMainText('support.close'),
              'aria-label': closeAllMainText('support.close'),
              onClick: () => { if (phase === 'running') cancel(); else setCloseAllOpen(false) },
            }, '\u00d7')),
          stats,
          form,
          actions))
        }

        /** Shell overlay entry; its dialog state resets on every open. */
        function CloseAllOverlay(props) {
          const state = useWorkbenchState()
          if (state.closeAllOpen !== true) return null
          return h(CloseAllDialog, {
            t: props.t,
            triggerSessionId: typeof state.closeAllTrigger === 'string' ? state.closeAllTrigger : undefined,
          })
        }
