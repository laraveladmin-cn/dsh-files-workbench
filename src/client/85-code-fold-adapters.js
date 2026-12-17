    /* ----------------------------------------------- code folding adapters */

    /* Existing preview features (DOC-12 search, DOC-08 selection, DOC-01 code
     * jump) were written against the host's `pre .line` DOM. A CodeMirror body
     * has no stable row elements, so these small adapters read the editor
     * controller instead of the host DOM. They are called from the existing
     * search/navigation/selection sections through hoisted functions. */

    const CODE_FOLD_ROOT_SELECTOR = '[data-files-workbench-code-fold]'

    /** Controller behind one CodeMirror body root, if mounted. */
    function codeFoldControllerForNode(node) {
      if (node === undefined || node === null) return undefined
      const root = node.matches?.(CODE_FOLD_ROOT_SELECTOR) === true ? node : node.closest?.(CODE_FOLD_ROOT_SELECTOR)
      return codeFoldControllerOf(root)
    }

    /** Search matches over the complete document (folded text included). */
    function codeFoldSearchCompute(context, query, caseSensitive) {
      const controller = codeFoldControllerForNode(context?.body)
      if (controller === undefined || typeof query !== 'string' || query === '') return { matches: [], capped: false }
      const text = controller.getText()
      const found = searchFindMatches(text, query, caseSensitive, SEARCH_MAX_MATCHES + 1)
      const capped = found.length > SEARCH_MAX_MATCHES
      const bounded = capped ? found.slice(0, SEARCH_MAX_MATCHES) : found
      return {
        matches: bounded.map(match => ({ start: match.start, end: match.end, line: controller.lineAtOffset(match.start) })),
        capped,
      }
    }

    /** Paint search matches inside one CodeMirror body. */
    function codeFoldSearchApply(context, index) {
      const controller = codeFoldControllerForNode(context?.body)
      if (controller === undefined) return
      controller.setSearch(context.matches ?? [], index)
    }

    /** Scroll/unfold to one CodeMirror search match and paint it as current. */
    function codeFoldSearchJump(context, index) {
      const controller = codeFoldControllerForNode(context?.body)
      const match = context?.matches?.[index]
      if (controller === undefined || match === undefined) return
      controller.revealAndSelect(match.start, match.end)
      controller.setSearch(context.matches ?? [], index)
    }

    /** Clear search decorations on every mounted CodeMirror body. */
    function codeFoldSearchClearAll() {
      for (const controller of [...codeFoldControllersLive]) {
        try { controller.clearSearch() } catch (_error) { /* disposed */ }
      }
    }

    /** Recompute an open search after an editor document replacement. */
    function codeFoldSearchDocChanged(root) {
      if (root === undefined || root === null) return
      if (typeof searchBarIsOpen !== 'function' || searchBarIsOpen() !== true) return
      if (searchContext === undefined || searchContext.body !== root) return
      const query = searchState.query
      if (typeof query === 'string' && query !== '') {
        try { searchRefresh(query, searchState.caseSensitive === true) } catch (_error) { /* search closed */ }
      }
    }

    /** 1-based row/line info for one `.cm-line` row (DOC-01 adapter). */
    function codeFoldRowInfo(element) {
      const root = element.closest(CODE_FOLD_ROOT_SELECTOR)
      if (root === null || root === undefined) return undefined
      const controller = codeFoldControllerOf(root)
      const row = element.closest('.cm-line')
      if (controller === undefined || row === null || row === undefined || root.contains(row) !== true) return undefined
      const line = controller.lineAtDOM(row)
      return line === undefined ? undefined : { kind: 'codefold', row, line }
    }

    /** Exact source range of the native DOM selection inside one CodeMirror root. */
    function codeFoldSelectionRange(root) {
      const controller = codeFoldControllerOf(root)
      if (controller === undefined) return undefined
      let from
      let to
      try {
        const selection = window.getSelection?.()
        if (selection !== null && selection !== undefined && selection.rangeCount > 0 && selection.isCollapsed !== true) {
          const range = selection.getRangeAt(0)
          if (root.contains(range.startContainer) === true && root.contains(range.endContainer) === true) {
            const start = controller.positionAtDOM(range.startContainer, range.startOffset)
            const end = controller.positionAtDOM(range.endContainer, range.endOffset)
            if (Number.isFinite(start) && Number.isFinite(end)) {
              from = Math.min(start, end)
              to = Math.max(start, end)
            }
          }
        }
      } catch (_error) { /* fall back to the editor selection */ }
      /* `drawSelection()` may keep the native DOM selection collapsed for some
       * selection gestures (keyboard, focus changes, selection-layer clicks).
       * The CodeMirror state is authoritative; use it when no non-empty DOM
       * range could be mapped, otherwise our previewSelection menu would not
       * open and the browser's native single-item Copy menu would show. */
      if (from === undefined || to === undefined || to <= from) {
        try {
          const editorRange = typeof controller.selectionRange === 'function' ? controller.selectionRange() : undefined
          if (editorRange !== undefined && editorRange !== null) {
            from = editorRange.from
            to = editorRange.to
          }
        } catch (_error) { /* no usable editor selection */ }
      }
      if (from === undefined || to === undefined || to <= from) return undefined
      const doc = controller.view.state.doc
      const text = doc.sliceString(from, to)
      if (text.trim() === '') return undefined
      const start = doc.lineAt(from)
      const end = doc.lineAt(to)
      return {
        from,
        to,
        text,
        startLine: start.number,
        startColumn: from - start.from + 1,
        endLine: end.number,
        endColumn: to - end.from + 1,
      }
    }
