        /* ---------------------------------------------- preview search highlight */

        /* Match highlighting without touching a host node (FR-27): the CSS
         * Custom Highlight API paints ranges with zero DOM changes, and the
         * fallback draws its own fixed-position rects on `document.body` — the
         * same shape as the navigation underline. The plugin owns exactly one
         * <style> and one overlay container, both marked with its attribute. */

        /** Highlight registry names (also the ::highlight() pseudo names). */
        const SEARCH_HL_ALL = 'dsw-search-matches'
        const SEARCH_HL_CURRENT = 'dsw-search-current'

        let searchHlStyle = null
        let searchHlOverlay = null
        let searchHlRanges = []
        let searchHlCurrent = null
        let searchHlListening = false

        /** Whether this browser paints highlights without DOM changes. */
        function searchHighlightSupported() {
          try {
            return typeof CSS !== 'undefined'
              && CSS.highlights !== undefined
              && typeof Highlight === 'function'
          } catch (_error) {
            return false
          }
        }

        /** The plugin-owned <style> carrying the two ::highlight() palettes. */
        function searchHlStyleNode() {
          if (searchHlStyle !== null && searchHlStyle.isConnected === true) return searchHlStyle
          const node = document.createElement('style')
          node.setAttribute('data-files-workbench-search-style', '')
          node.textContent = [
            `::highlight(${SEARCH_HL_ALL}) { background-color: var(--dsw-alias-state-warn-tertiary, rgba(245, 158, 11, 0.30)); }`,
            `::highlight(${SEARCH_HL_CURRENT}) { background-color: var(--dsw-alias-state-business-primary, #4d6bfe); color: var(--dsw-alias-text-inverse, #fff); }`,
          ].join('\n')
          document.head.append(node)
          searchHlStyle = node
          return node
        }

        /** The plugin-owned overlay container the fallback draws rects in. */
        function searchHlOverlayNode() {
          if (searchHlOverlay !== null && searchHlOverlay.isConnected === true) return searchHlOverlay
          const node = document.createElement('div')
          node.setAttribute('data-files-workbench-search-hl', '')
          node.setAttribute('aria-hidden', 'true')
          node.style.position = 'fixed'
          node.style.left = '0px'
          node.style.top = '0px'
          node.style.width = '0px'
          node.style.height = '0px'
          node.style.pointerEvents = 'none'
          node.style.zIndex = '899'
          document.body.append(node)
          searchHlOverlay = node
          return node
        }

        /** Rebuild the fallback rects from the stored ranges (viewport-fixed). */
        function searchHlRelayout() {
          const overlay = searchHlOverlay
          if (overlay === null || overlay.isConnected !== true) return
          overlay.textContent = ''
          const paint = (range, current) => {
            if (range === undefined || range === null) return
            let rects
            try {
              rects = range.getClientRects()
            } catch (_error) {
              return
            }
            for (const rect of rects) {
              if (rect.width <= 0 || rect.height <= 0) continue
              const box = document.createElement('div')
              box.style.position = 'fixed'
              box.style.left = rect.left + 'px'
              box.style.top = rect.top + 'px'
              box.style.width = rect.width + 'px'
              box.style.height = rect.height + 'px'
              box.style.backgroundColor = current === true
                ? 'var(--dsw-alias-state-business-primary, #4d6bfe)'
                : 'var(--dsw-alias-state-warn-tertiary, rgba(245, 158, 11, 0.30))'
              box.style.opacity = current === true ? '0.35' : '0.6'
              overlay.append(box)
            }
          }
          for (const range of searchHlRanges) paint(range, false)
          paint(searchHlCurrent, true)
        }

        /** Keep the fallback rects glued to their text while anything scrolls. */
        function searchHlListen() {
          if (searchHlListening === true) return
          searchHlListening = true
          window.addEventListener('scroll', searchHlRelayout, true)
          window.addEventListener('resize', searchHlRelayout)
        }

        function searchHlUnlisten() {
          if (searchHlListening !== true) return
          searchHlListening = false
          window.removeEventListener('scroll', searchHlRelayout, true)
          window.removeEventListener('resize', searchHlRelayout)
        }

        /**
         * Paint the matches of one search (FR-22 current-match emphasis).
         * @param ranges - every match Range; @param current - the active match's
         * Range (or null). Ranges may be stale — a rebuilt renderer simply
         * paints nothing there.
         */
        function searchHighlightSet(ranges, current) {
          searchHlRanges = Array.isArray(ranges) ? ranges : []
          searchHlCurrent = current === undefined || current === null ? null : current
          if (searchHlRanges.length === 0 && searchHlCurrent === null) {
            searchHighlightClear()
            return
          }
          if (searchHighlightSupported()) {
            try {
              searchHlStyleNode()
              searchHlUnlisten()
              if (searchHlOverlay !== null) {
                searchHlOverlay.textContent = ''
                if (searchHlOverlay.isConnected === true) searchHlOverlay.remove()
                searchHlOverlay = null
              }
              const all = new Highlight(...searchHlRanges)
              CSS.highlights.set(SEARCH_HL_ALL, all)
              if (searchHlCurrent !== null) CSS.highlights.set(SEARCH_HL_CURRENT, new Highlight(searchHlCurrent))
              else CSS.highlights.delete(SEARCH_HL_CURRENT)
              return
            } catch (_error) {
              /* Fall through to the overlay. */
            }
          }
          if (searchHlRanges.length === 0 && searchHlCurrent === null) {
            searchHighlightClear()
            return
          }
          searchHlOverlayNode()
          searchHlRelayout()
          searchHlListen()
        }

        /** Remove every highlight, both paths (AC-104 leaves nothing behind). */
        function searchHighlightClear() {
          searchHlRanges = []
          searchHlCurrent = null
          searchHlUnlisten()
          try {
            if (typeof CSS !== 'undefined' && CSS.highlights !== undefined) {
              CSS.highlights.delete(SEARCH_HL_ALL)
              CSS.highlights.delete(SEARCH_HL_CURRENT)
            }
          } catch (_error) {
            /* No registry in this browser. */
          }
          if (searchHlOverlay !== null) {
            searchHlOverlay.textContent = ''
            if (searchHlOverlay.isConnected === true) searchHlOverlay.remove()
            searchHlOverlay = null
          }
          if (typeof codeFoldSearchClearAll === 'function') codeFoldSearchClearAll()
          if (typeof jsonSearchClearAll === 'function') jsonSearchClearAll()
        }
