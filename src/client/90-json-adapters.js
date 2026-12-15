    /* ------------------------------------------------ JSON preview adapters */

    /** Controller behind one JSON tree element, if mounted. */
    function jsonControllerForNode(node) {
      if (node === undefined || node === null) return undefined
      const root = node.matches?.('[data-files-workbench-json]') === true
        ? node
        : node.closest?.('[data-files-workbench-json]')
      return jsonControllerOf(root)
    }

    /** Search all JSON tree nodes (including collapsed branches). */
    function jsonSearchCompute(context, query, caseSensitive) {
      const controller = jsonControllerForNode(context?.body)
      if (controller === undefined) return { matches: [], capped: false }
      return controller.searchCompute(query, caseSensitive)
    }

    /** Paint JSON tree search hits; the controller expands the current branch. */
    function jsonSearchApply(context, index) {
      const controller = jsonControllerForNode(context?.body)
      if (controller === undefined) return
      controller.applySearch(context.matches ?? [], index)
    }

    /** Scroll to one JSON tree hit, expanding its ancestors. */
    function jsonSearchJump(context, index) {
      const controller = jsonControllerForNode(context?.body)
      if (controller === undefined) return
      controller.jumpSearch(index)
    }

    /** Clear search marks on every live JSON tree. */
    function jsonSearchClearAll() {
      for (const controller of [...jsonControllersLive]) {
        try { controller.clearSearch() } catch (_error) { /* disposed */ }
      }
    }

    /** Recompute JSON tree search after a reparse when the bar is open. */
    function jsonSearchDocChanged(root) {
      if (root === undefined || root === null) return
      if (typeof searchBarIsOpen !== 'function' || searchBarIsOpen() !== true) return
      if (searchContext === undefined || searchContext.body !== root) return
      const query = searchState.query
      if (typeof query === 'string' && query !== '') {
        try { searchRefresh(query, searchState.caseSensitive === true) } catch (_error) { /* search closed */ }
      }
    }

    /** Text-only selection inside the JSON tree view (no source line/column). */
    function jsonSelectionRange(root) {
      const controller = jsonControllerOf(root)
      if (controller === undefined) return undefined
      return controller.selectionRange()
    }
