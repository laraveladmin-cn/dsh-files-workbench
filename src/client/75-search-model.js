    /* ----------------------------------------------------- preview search model */

    /* Pure rules for preview search: matching, wrap-around navigation, bounded
     * results, cross-window splicing for the segmented scan, and the row
     * mapping the hard-wrapped segmented display needs. No DOM, no React, no
     * host calls — unit-tested in test/search-model.test.mjs. */

    /** Largest number of matches one search keeps (FR-22 "5,000 +"). */
    const SEARCH_MAX_MATCHES = 5000
    /** Context snippet length stored with a segmented-scan hit (FR-25). */
    const SEARCH_CONTEXT_CHARS = 160
    /** Input debounce before a search runs (FR-22). */
    const SEARCH_DEBOUNCE_MS = 200

    /** Escape a literal so it can sit inside a RegExp. */
    function searchEscapeRegExp(text) {
      return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }

    /**
     * Every match of `needle` in `text`, bounded by `limit`.
     * Matching runs through a RegExp on the original string so case folding
     * cannot shift offsets (toLowerCase may change length for some letters).
     * @returns matches as half-open [start, end) offsets, in order.
     */
    function searchFindMatches(text, needle, caseSensitive, limit) {
      const matches = []
      if (typeof text !== 'string' || typeof needle !== 'string' || needle === '') return matches
      const max = typeof limit === 'number' && Number.isFinite(limit) && limit > 0 ? limit : SEARCH_MAX_MATCHES
      const pattern = new RegExp(searchEscapeRegExp(needle), caseSensitive === true ? 'g' : 'gi')
      let match
      while (matches.length < max && (match = pattern.exec(text)) !== null) {
        matches.push({ start: match.index, end: match.index + match[0].length })
        if (match[0].length === 0) pattern.lastIndex += 1
      }
      return matches
    }

    /**
     * The next match index with wrap-around (FR-21 navigation).
     * @param total - number of matches; @param current - current index or -1
     * when none is selected yet; @param direction - 1 (next) or -1 (previous).
     * @returns the wrapped index, or -1 when there is no match at all.
     */
    function searchNextIndex(total, current, direction) {
      if (!Number.isFinite(total) || total <= 0) return -1
      const step = direction < 0 ? -1 : 1
      const from = Number.isInteger(current) && current >= 0 && current < total ? current : -1
      if (from < 0) return step > 0 ? 0 : total - 1
      return (from + step + total) % total
    }

    /**
     * The context snippet stored with a segmented-scan hit (FR-25): a bounded
     * window around the match start, never the whole line or window.
     * @returns at most `maxChars` characters of `text` around [start, end).
     */
    function searchContextAround(text, start, end, maxChars) {
      if (typeof text !== 'string' || text === '') return ''
      const max = typeof maxChars === 'number' && maxChars > 0 ? maxChars : SEARCH_CONTEXT_CHARS
      const lead = Math.min(Math.floor(max / 3), Math.max(0, start))
      const from = Math.max(0, start - lead)
      return text.slice(from, Math.min(text.length, from + max))
    }

    /* ------------------------------------------------- segmented scan state */

    /**
     * The scan state. Everything is plain data so the window loop can be fed
     * one decoded chunk at a time without holding any window text:
     * - `carry`    the tail of already-consumed text a match may still span;
     * - `carryBase` absolute char offset where `carry` starts;
     * - `consumed` absolute char length consumed so far;
     * - `matches`  absolute [start, end) char offsets, metadata added later;
     * - `capped`   the match limit was reached (scan stops).
     */
    function searchScanInitial() {
      return { carry: '', carryBase: 0, consumed: 0, scannedBytes: 0, matches: [], capped: false }
    }

    /**
     * Feed one decoded chunk into the scan. Pure: the input state is not
     * modified. A match that spans the seam is found exactly once because the
     * carried tail covers every start a future match could still need
     * (needle length − 1 characters).
     * @param state - previous state from searchScanInitial / this function.
     * @param text - decoded chunk text (window text is not retained).
     * @param byteLength - how many bytes the chunk consumed (progress only).
     * @returns the next state.
     */
    function searchScanFeed(state, text, byteLength, needle, caseSensitive, limit) {
      const chunk = typeof text === 'string' ? text : ''
      const bytes = Number.isFinite(byteLength) && byteLength > 0 ? byteLength : 0
      const max = typeof limit === 'number' && Number.isFinite(limit) && limit > 0 ? limit : SEARCH_MAX_MATCHES
      const carried = state.carry
      const joined = carried + chunk
      const matches = state.matches.slice()
      let capped = state.capped
      if (capped || typeof needle !== 'string' || needle === '') {
        return {
          carry: '',
          carryBase: state.consumed + chunk.length,
          consumed: state.consumed + chunk.length,
          scannedBytes: state.scannedBytes + bytes,
          matches,
          capped,
        }
      }
      const found = searchFindMatches(joined, needle, caseSensitive, max - matches.length + 1)
      for (const hit of found) {
        if (matches.length >= max) {
          capped = true
          break
        }
        matches.push({
          start: state.carryBase + hit.start,
          end: state.carryBase + hit.end,
          context: searchContextAround(joined, hit.start, hit.end, SEARCH_CONTEXT_CHARS),
        })
      }
      /* Keep only the tail later matches can still span; window text is
       * dropped here (FR-25 "窗口文本用完即弃"). */
      const overlap = Math.max(0, needle.length - 1)
      const consumed = state.consumed + chunk.length
      return {
        carry: joined.slice(Math.max(0, joined.length - overlap)),
        carryBase: Math.max(state.carryBase, consumed - overlap),
        consumed,
        scannedBytes: state.scannedBytes + bytes,
        matches,
        capped,
      }
    }

    /* --------------------------------------------- segmented display rows */

    /**
     * The searchable text of the segmented viewer's display rows. A row ends
     * its logical line with `\n` unless the next row continues it (a hard-cut
     * long line has no newline between its display rows).
     * @returns { text, spans } where spans[i] is the half-open slice of row i
     * (without the added newline) inside `text`.
     */
    function searchRowsText(rows) {
      let text = ''
      const spans = []
      const list = Array.isArray(rows) ? rows : []
      for (let index = 0; index < list.length; index += 1) {
        const line = typeof list[index].text === 'string' ? list[index].text : ''
        const start = text.length
        text += line
        spans.push({ start, end: text.length })
        const next = list[index + 1]
        if (next !== undefined && next.continuation !== true) text += '\n'
      }
      return { text, spans }
    }

    /**
     * Map one match onto the display rows it covers (a hard-cut match spans
     * several rows and each part is highlighted separately).
     * @param spans - from searchRowsText; @param start/@param end - match slice.
     * @returns one { row, start, end } per covered row (offsets inside the row).
     */
    function searchMapMatchToRows(spans, start, end) {
      const parts = []
      const list = Array.isArray(spans) ? spans : []
      for (let index = 0; index < list.length; index += 1) {
        const span = list[index]
        const from = Math.max(start, span.start)
        const to = Math.min(end, span.end)
        if (to > from) parts.push({ row: index, start: from - span.start, end: to - span.start })
      }
      return parts
    }
