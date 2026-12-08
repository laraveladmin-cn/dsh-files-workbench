    /* -------------------------------------------------- split width memory */

    /* A fresh split always divides the sidebar 50/50 and the sidebar exposes no
     * resize API, so a width the user dragged for the tree would be lost when
     * the last preview tab closes (the host merges the empty pane away) and a
     * later click splits again. This module remembers the tree's share of the
     * docked width and replays it after the split by driving the host's own
     * divider gesture with synthesized pointer events: the sidebar then commits
     * a regular `resize` intent itself, so no layout state is written by hand. */
    const SPLIT_RATIO_MIN = 0.16
    const SPLIT_RATIO_MAX = 0.84
    const SPLIT_RATIO_TOLERANCE = 0.015
    const SPLIT_SYNTHETIC_POINTER = 1
    /* True while this module synthesizes a divider gesture: the plugin's own
     * pointerup watcher must not measure the half-applied layout then. */
    let restoringSplit = false

    /** Every dock pane the sidebar has drawn, as DOM nodes. */
    function drawnPaneNodes() {
      const nodes = []
      for (const node of document.querySelectorAll('[data-dockkit-pane][data-dockkit-column]')) {
        if (node.getClientRects().length === 0) continue
        nodes.push(node)
      }
      return nodes
    }

    function paneNodeOf(paneId) {
      if (typeof paneId !== 'string') return undefined
      for (const node of document.querySelectorAll('[data-dockkit-pane]')) {
        if (node.getAttribute('data-dockkit-pane') === paneId && node.getClientRects().length > 0) return node
      }
      return undefined
    }

    /** The pane drawn around the plugin's files page. */
    function treePaneNode() {
      const page = document.querySelector('[data-files-page]')
      return page === null ? undefined : page.closest('[data-dockkit-pane]') ?? undefined
    }

    /**
     * The two docked cells of a split. Current sidebar builds lay panes out on
     * a grid (cells carry `data-dockkit-column`); older ones use
     * `data-dockkit-cell` inside a flex row, so both shapes are accepted.
     */
    function splitCells(split) {
      /* Cells are keyed by tab, not by column, so DOM order is not visual
       * order: sort them left to right before reading widths. */
      const byPosition = (cells) => cells
        .filter(cell => cell.getClientRects().length > 0)
        .sort((a, b) => a.getBoundingClientRect().x - b.getBoundingClientRect().x)
      const direct = [...split.children].filter(child => child.getAttribute('data-dockkit-host') === 'dock'
        && child.hasAttribute('data-dockkit-column'))
      if (direct.length === 2) return byPosition(direct)
      return byPosition([...split.querySelectorAll(':scope > [data-dockkit-cell]')])
    }

    /** The two-cell split that arranges `left` and `right`, if there is one. */
    function splitOfPair(first, second) {
      if (first === undefined || second === undefined) return undefined
      for (const split of document.querySelectorAll('[data-dockkit-split]')) {
        const cells = splitCells(split)
        if (cells.length !== 2) continue
        const holdsFirst = cells[0].contains(first) || cells[1].contains(first)
        const holdsSecond = cells[0].contains(second) || cells[1].contains(second)
        if (holdsFirst && holdsSecond) return { split, cells }
      }
      return undefined
    }

    function clampRatio(value) {
      return Math.min(SPLIT_RATIO_MAX, Math.max(SPLIT_RATIO_MIN, value))
    }

    /**
     * The tree's share of the docked width, measured from the drawn panes.
     * @returns the fraction in (0, 1), or undefined while both panes are not drawn.
     */
    function measureSplitRatio(key) {
      const tree = treePaneNode()
      const preview = paneNodeOf(getSnapshot().previews[key]?.paneId)
      const pair = splitOfPair(tree, preview)
      if (pair === undefined) return undefined
      const widths = pair.cells.map(cell => cell.getBoundingClientRect().width)
      const total = widths[0] + widths[1]
      if (!(total > 0)) return undefined
      const treeIndex = pair.cells[0].contains(tree) ? 0 : 1
      return clampRatio(widths[treeIndex] / total)
    }

    /** Persist the current two-pane width after a divider drag or a click. */
    function rememberSplitRatio(key) {
      if (restoringSplit) return
      if (getSnapshot().pins[key] !== true) return
      const measured = measureSplitRatio(key)
      if (measured === undefined) return
      const known = splitRatioOf(key)
      if (known !== undefined && Math.abs(known - measured) < 0.005) return
      setSplitRatio(key, Math.round(measured * 1000) / 1000)
    }

    /**
     * Replay one divider gesture ending at `targetX`. The host captures the
     * pointer itself, so the capture calls are made harmless for the duration:
     * a synthesized pointer id is never an active pointer and the real API
     * would throw before the gesture installs its window listeners.
     */
    function dispatchDividerDrag(divider, targetX) {
      const rect = divider.getBoundingClientRect()
      const startX = rect.left + rect.width / 2
      const startY = rect.top + rect.height / 2
      const proto = Element.prototype
      const setCapture = proto.setPointerCapture
      const releaseCapture = proto.releasePointerCapture
      const noop = function () {}
      proto.setPointerCapture = noop
      proto.releasePointerCapture = noop
      restoringSplit = true
      const base = {
        bubbles: true,
        cancelable: true,
        composed: true,
        pointerId: SPLIT_SYNTHETIC_POINTER,
        pointerType: 'mouse',
        isPrimary: true,
      }
      try {
        divider.dispatchEvent(new PointerEvent('pointerdown', { ...base, buttons: 1, clientX: startX, clientY: startY }))
        window.dispatchEvent(new PointerEvent('pointermove', { ...base, buttons: 1, clientX: targetX, clientY: startY }))
        window.dispatchEvent(new PointerEvent('pointerup', { ...base, buttons: 0, clientX: targetX, clientY: startY }))
      } catch (_error) {
        /* No pointer events in this environment: leave the 50/50 split. */
      } finally {
        restoringSplit = false
        proto.setPointerCapture = setCapture
        proto.releasePointerCapture = releaseCapture
      }
    }

    /**
     * Move the divider so the tree takes back its remembered share.
     * @returns true when a drag was sent, false when there was nothing to do.
     */
    function restoreSplitRatio(key) {
      const target = splitRatioOf(key)
      if (target === undefined) return false
      if (getSnapshot().pins[key] !== true) return false
      const tree = treePaneNode()
      const preview = paneNodeOf(getSnapshot().previews[key]?.paneId)
      const pair = splitOfPair(tree, preview)
      if (pair === undefined) return false
      const widths = pair.cells.map(cell => cell.getBoundingClientRect().width)
      const total = widths[0] + widths[1]
      if (!(total > 0)) return false
      const treeIndex = pair.cells[0].contains(tree) ? 0 : 1
      const current = widths[treeIndex] / total
      if (Math.abs(current - target) < SPLIT_RATIO_TOLERANCE) return false
      const divider = pair.split.querySelector(':scope > [data-dockkit-divider]')
      if (divider === null) return false
      const leftShare = treeIndex === 0 ? target : 1 - target
      /* Panes abut: the seam sits on the first cell's trailing edge and the
       * divider owns no width of its own. */
      const boundaryX = pair.split.getBoundingClientRect().left + widths[0]
      const targetX = boundaryX + (total * leftShare - widths[0])
      dispatchDividerDrag(divider, targetX)
      return true
    }

    /**
     * Apply the remembered width once the new pane has rendered, then once
     * more after the layout settled: the sidebar may draw the split a frame
     * after `split()` returns.
     */
    function restoreSplitRatioLater(key) {
      const attempt = (count) => {
        const timer = setTimeout(() => {
          if (getSnapshot().pins[key] !== true) return
          if (restoreSplitRatio(key) === false) return
          if (count < 1) attempt(count + 1)
        }, count === 0 ? 80 : 240)
        if (typeof timer !== 'object') return
      }
      attempt(0)
    }
