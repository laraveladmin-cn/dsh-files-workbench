    /* ------------------------------------------------ cross-session close model */

    /* Pure rules behind the right-sidebar tab cleanup. The client half is one
     * assembled file, so this section stays free of React, the host and the DOM:
     * tests load it alone and pin the category table, grouping by
     * (sessionId, tabId), live/saved planning, the guidance-first close order
     * and the "close all" tab-menu eligibility. */
    const CLOSE_ALL_LARGE_KIND = 'files-workbench-large-preview'

    /** Every tab family the dialog can close. Unknown kinds fall into `other`. */
    const CLOSE_ALL_CATEGORIES = [
      { key: 'files', labelKey: 'categoryFiles', kinds: ['text', CLOSE_ALL_LARGE_KIND], defaultOn: true },
      { key: 'web', labelKey: 'categoryWeb', kinds: ['browser'], defaultOn: true },
      { key: 'tree', labelKey: 'categoryTree', kinds: ['files'], defaultOn: true },
      { key: 'guide', labelKey: 'categoryGuide', kinds: ['guide'], defaultOn: true },
      { key: 'terminal', labelKey: 'categoryTerminal', kinds: ['terminal'], defaultOn: false },
      { key: 'plan', labelKey: 'categoryPlan', kinds: ['plan'], defaultOn: false },
      { key: 'deliverables', labelKey: 'categoryDeliverables', kinds: ['changes-review'], defaultOn: true },
      { key: 'schedule', labelKey: 'categorySchedule', kinds: ['scheduleTask'], defaultOn: false },
      { key: 'subagent', labelKey: 'categorySubagent', kinds: ['subagentchat'], defaultOn: false },
      { key: 'compaction', labelKey: 'categoryCompaction', kinds: ['compaction-summary'], defaultOn: false },
      { key: 'other', labelKey: 'categoryOther', kinds: [], defaultOn: false },
    ]

    const CLOSE_ALL_CATEGORY_KEYS = CLOSE_ALL_CATEGORIES.map(category => category.key)
    const CLOSE_ALL_DEFAULT_KEYS = CLOSE_ALL_CATEGORIES.filter(category => category.defaultOn).map(category => category.key)
    const CLOSE_ALL_KIND_CATEGORY = new Map()
    for (const category of CLOSE_ALL_CATEGORIES) {
      for (const kind of category.kinds) CLOSE_ALL_KIND_CATEGORY.set(kind, category.key)
    }

    /** The category one tab kind belongs to; unknown kinds are `other`. */
    function closeAllCategoryOfKind(kind) {
      return CLOSE_ALL_KIND_CATEGORY.get(kind) ?? 'other'
    }

    /** The category keys selected on first open. */
    function closeAllDefaultCategories() {
      return new Set(CLOSE_ALL_DEFAULT_KEYS)
    }

    /** Accept an iterable selection and keep only known category keys. */
    function closeAllSelectedSet(selected) {
      const set = selected instanceof Set ? selected : new Set(Array.isArray(selected) ? selected : [])
      return new Set([...set].filter(key => CLOSE_ALL_CATEGORY_KEYS.includes(key)))
    }

    /**
     * Normalize one inventory snapshot once: drop malformed rows and duplicate
     * (sessionId, tabId) pairs, then attach the category.
     * @param tabs - `sidebarRight.openTabs` snapshot.
     * @returns one record per open tab.
     */
    function closeAllNormalizeTabs(tabs) {
      const seen = new Set()
      const records = []
      for (const tab of Array.isArray(tabs) ? tabs : []) {
        if (tab === null || typeof tab !== 'object') continue
        const sessionId = typeof tab.sessionId === 'string' ? tab.sessionId : undefined
        const tabId = typeof tab.tabId === 'string' ? tab.tabId : undefined
        const kind = typeof tab.kind === 'string' ? tab.kind : undefined
        if (sessionId === undefined || tabId === undefined || kind === undefined) continue
        const key = sessionId + '\u0000' + tabId
        if (seen.has(key)) continue
        seen.add(key)
        records.push({ sessionId, tabId, kind, category: closeAllCategoryOfKind(kind) })
      }
      return records
    }

    /** Menu-row totals: every right-sidebar tab, grouped by category. */
    function closeAllInventoryStats(tabs) {
      const records = closeAllNormalizeTabs(tabs)
      const sessions = new Set()
      const categories = {}
      for (const category of CLOSE_ALL_CATEGORIES) categories[category.key] = 0
      for (const tab of records) {
        sessions.add(tab.sessionId)
        categories[tab.category] += 1
      }
      return { records, sessions: sessions.size, tabs: records.length, categories }
    }

    /**
     * Build the dialog's plan in one pass. Pure: the caller passes the live set,
     * listed/archived sets and titles; the function only decides what each
     * session would close.
     *
     * @param input - inventory, selection, options and session facts.
     * @returns per-session rows, category counts and planned totals.
     */
    function closeAllPlan(input) {
      const source = input === null || typeof input !== 'object' ? {} : input
      const records = closeAllNormalizeTabs(source.tabs)
      const selected = closeAllSelectedSet(source.selected)
      const liveSessions = source.liveSessions instanceof Set ? source.liveSessions : new Set(Array.isArray(source.liveSessions) ? source.liveSessions : [])
      const listedSessions = source.listedSessions instanceof Set ? source.listedSessions : (Array.isArray(source.listedSessions) ? new Set(source.listedSessions) : undefined)
      const archivedSessions = source.archivedSessions instanceof Set ? source.archivedSessions : new Set(Array.isArray(source.archivedSessions) ? source.archivedSessions : [])
      const titles = source.titles !== null && typeof source.titles === 'object' ? source.titles : {}
      const triggerSessionId = typeof source.triggerSessionId === 'string' ? source.triggerSessionId : undefined
      const keepTriggerTree = source.keepTriggerTree !== false
      const includeSaved = source.includeSaved !== false
      const terminalChecked = selected.has('terminal')
      const terminalFullClose = source.terminalFullClose !== false
      const forceGuides = source.forceGuides === true

      const categories = {}
      for (const category of CLOSE_ALL_CATEGORIES) categories[category.key] = 0
      const grouped = new Map()
      for (const tab of records) {
        categories[tab.category] += 1
        let group = grouped.get(tab.sessionId)
        if (group === undefined) {
          group = []
          grouped.set(tab.sessionId, group)
        }
        group.push(tab)
      }

      const sessions = []
      let selectedTabs = 0
      let plannedTabs = 0
      let skippedTabs = 0
      let keptTreeTabs = 0
      let plannedSessions = 0

      for (const [sessionId, all] of grouped) {
        const selectedAll = all.filter(tab => selected.has(tab.category))
        const keptTree = keepTriggerTree && sessionId === triggerSessionId
          ? selectedAll.filter(tab => tab.category === 'tree')
          : []
        keptTreeTabs += keptTree.length
        const keptKeys = new Set(keptTree.map(tab => tab.tabId))
        const selectedActive = selectedAll.filter(tab => !keptKeys.has(tab.tabId))
        if (selectedActive.length === 0) continue

        const live = liveSessions.has(sessionId)
        const listed = listedSessions === undefined || listedSessions.has(sessionId)
        const archived = archivedSessions.has(sessionId)
        const soleGuide = all.length === 1 && all[0].category === 'guide'
        const hasTerminal = all.some(tab => tab.category === 'terminal')
        const hasNonGuideSelected = selectedActive.some(tab => tab.category !== 'guide')
        const fullClose = !live && includeSaved && hasTerminal && !terminalChecked && terminalFullClose
          && hasNonGuideSelected && listed && !archived

        let planned = []
        let skipReason
        /* A lone guide in the only docked pane cannot be closed by the host;
         * planning it would show "close N" and then close nothing. Report the
         * protection before the run instead. */
        if (soleGuide && !forceGuides) {
          skipReason = 'protected'
        } else if (live) {
          planned = selectedActive
        } else if (!includeSaved) {
          skipReason = 'savedSkipped'
        } else if (!listed) {
          skipReason = 'unlisted'
        } else if (archived) {
          skipReason = 'archived'
        } else if (hasTerminal && !terminalChecked) {
          if (fullClose) planned = all.slice()
          else skipReason = hasNonGuideSelected ? 'terminal' : 'terminalGuideOnly'
        } else {
          planned = selectedActive
        }

        const session = {
          sessionId,
          title: typeof titles[sessionId] === 'string' ? titles[sessionId] : '',
          live,
          listed,
          archived,
          hasTerminal,
          soleGuide,
          fullClose: fullClose && planned.length > 0,
          selected: selectedActive,
          keptTree,
          all,
          planned,
          skipReason,
          skipTabs: planned.length === 0 ? all.length : 0,
        }
        sessions.push(session)
        selectedTabs += selectedActive.length
        plannedTabs += planned.length
        if (planned.length > 0) plannedSessions += 1
        else skippedTabs += session.skipTabs
      }

      sessions.sort((left, right) => {
        if (left.live !== right.live) return left.live ? -1 : 1
        if (right.selected.length !== left.selected.length) return right.selected.length - left.selected.length
        return left.title.localeCompare(right.title) || left.sessionId.localeCompare(right.sessionId)
      })

      return {
        sessions,
        categories,
        selected,
        totals: {
          allSessions: grouped.size,
          allTabs: records.length,
          selectedSessions: sessions.length,
          selectedTabs,
          plannedSessions,
          plannedTabs,
          skippedTabs,
          keptTreeTabs,
        },
      }
    }

    /**
     * Close order inside one session: guides first (a guide left alone becomes
     * protected), terminals last (their close ends a process), everything else
     * in between, stable by tab id.
     */
    function closeAllCloseOrder(tabs) {
      const rank = tab => (tab.kind === 'guide' ? 0 : tab.kind === 'terminal' ? 2 : 1)
      return [...(Array.isArray(tabs) ? tabs : [])].sort((left, right) => {
        const byRank = rank(left) - rank(right)
        if (byRank !== 0) return byRank
        return String(left.tabId).localeCompare(String(right.tabId))
      })
    }


    /**
     * Tab ids of one pane from the host's `menuTabs` result. `all` excludes the
     * anchor and already covers only that pane; the anchor is added when the
     * host says it is closeable. No Session-wide inventory is consulted here.
     */
    function closeAllPaneTabIds(menu, anchorTabId) {
      const ids = []
      if (menu !== null && typeof menu === 'object' && menu.close === true
        && typeof anchorTabId === 'string' && anchorTabId !== '') ids.push(anchorTabId)
      const all = menu !== null && typeof menu === 'object' && Array.isArray(menu.all) ? menu.all : []
      for (const id of all) {
        if (typeof id === 'string' && id !== '' && !ids.includes(id)) ids.push(id)
      }
      return ids
    }

    /** Whether the tab-menu "close all" item has anything it can close. */
    function closeAllMenuCanClose(tabs, anchorCloseable) {
      const records = closeAllNormalizeTabs(tabs)
      if (records.length === 0) return false
      if (records.length > 1) return true
      return anchorCloseable !== false
    }
