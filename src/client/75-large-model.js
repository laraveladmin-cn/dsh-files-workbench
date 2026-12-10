    /* ------------------------------------------- segmented preview model */

    /* The host's text reader pages by lines, so a single line above the page
     * byte cap cannot be read at all. This viewer pages by *bytes* instead:
     * one bounded window per request, decoded as UTF-8, hard-wrapped into
     * display rows and never accumulated. The rules are pure so they can be
     * unit-tested without React or a host. */
    const LARGE_PREVIEW_MAX_BYTES = 256 * 1024
    const LARGE_PREVIEW_MIN_BYTES = 16 * 1024
    const LARGE_PREVIEW_MAX_ROWS = 2000
    const LARGE_PREVIEW_MAX_CHARS = 2000
    const LARGE_PREVIEW_DECODER_FATAL = new TextDecoder('utf-8', { fatal: true })
    const LARGE_PREVIEW_DECODER_LOOSE = new TextDecoder('utf-8')

    /**
     * Cut one raw window before its (maxRows + 1)-th newline, so a file with
     * many short lines cannot create an unbounded row list. A window without
     * enough newlines is consumed whole; long lines are wrapped later.
     * @param bytes - raw window.
     * @param maxRows - largest number of newline-terminated lines to admit.
     * @returns the number of bytes to consume from the start of the window.
     */
    function largeCutAtRows(bytes, maxRows) {
      if (maxRows <= 0) return bytes.length
      let rows = 0
      for (let index = 0; index < bytes.length; index += 1) {
        if (bytes[index] !== 10) continue
        rows += 1
        if (rows >= maxRows) return index + 1
      }
      return bytes.length
    }

    /**
     * Find an incomplete multi-byte code point at the end of a prefix. Only
     * such a tail may be trimmed; an invalid byte in the middle must instead
     * be replaced and consumed, or the reader would re-read it forever.
     * @param bytes - raw window.
     * @param take - candidate prefix length.
     * @returns the prefix length before the incomplete code point, or undefined.
     */
    function largeTrimBoundary(bytes, take) {
      if (take <= 0) return undefined
      let index = take - 1
      let continuations = 0
      while (index >= 0 && (bytes[index] & 0xC0) === 0x80 && continuations < 3) {
        index -= 1
        continuations += 1
      }
      if (index < 0) return undefined
      const lead = bytes[index]
      let need = 0
      if (lead >= 0xC2 && lead <= 0xDF) need = 2
      else if (lead >= 0xE0 && lead <= 0xEF) need = 3
      else if (lead >= 0xF0 && lead <= 0xF4) need = 4
      else return undefined
      if (take - index >= need) return undefined
      for (let position = index + 1; position < take; position += 1) {
        if ((bytes[position] & 0xC0) !== 0x80) return undefined
      }
      return index
    }

    /**
     * Decode a window prefix as valid UTF-8. When the prefix ends inside a
     * multi-byte code point, the incomplete tail is left for the next window
     * (so no character is lost and the next read starts before it). Invalid
     * bytes inside the window are replaced once, and the whole prefix is
     * consumed so the reader still makes progress.
     * @param bytes - raw window.
     * @param take - candidate prefix length.
     * @returns decoded text, bytes consumed, and whether invalid bytes were replaced.
     */
    function largeDecodePrefix(bytes, take) {
      if (bytes.length === 0 || take <= 0) return { text: '', take: 0, invalid: false }
      const original = Math.min(take, bytes.length)
      try {
        return {
          text: LARGE_PREVIEW_DECODER_FATAL.decode(bytes.subarray(0, original)),
          take: original,
          invalid: false,
        }
      } catch (_error) {
        /* Either the window ends inside a code point, or the data is invalid. */
      }
      const boundary = largeTrimBoundary(bytes, original)
      if (boundary !== undefined && boundary > 0) {
        try {
          return {
            text: LARGE_PREVIEW_DECODER_FATAL.decode(bytes.subarray(0, boundary)),
            take: boundary,
            invalid: false,
          }
        } catch (_error) {
          /* Invalid bytes before the incomplete tail: fall through to replace them. */
        }
      }
      return {
        text: LARGE_PREVIEW_DECODER_LOOSE.decode(bytes.subarray(0, original)),
        take: original,
        invalid: true,
      }
    }

    /**
     * Split one logical line into display rows of at most `maxChars` code
     * points. Hard wrapping is what keeps a multi-megabyte single line from
     * becoming one enormous DOM line (the same reason CodeMirror inserts line
     * gaps for overlong lines).
     * @param text - one logical line.
     * @param maxChars - maximum code points per display row.
     * @returns one or more display chunks; an empty line yields one empty chunk.
     */
    function largeChunkText(text, maxChars) {
      const cap = Number.isFinite(maxChars) && maxChars > 0 ? Math.floor(maxChars) : LARGE_PREVIEW_MAX_CHARS
      if (text.length <= cap) return [text]
      const chunks = []
      let chunk = ''
      let count = 0
      for (const character of text) {
        if (count >= cap) {
          chunks.push(chunk)
          chunk = ''
          count = 0
        }
        chunk += character
        count += 1
      }
      if (chunk !== '' || chunks.length === 0) chunks.push(chunk)
      return chunks
    }

    /**
     * Turn decoded text into display rows carrying source line numbers.
     * @param text - decoded window text.
     * @param options - line base (null after a jump), whether the first line
     * continues the previous segment, and the display-row character cap.
     * @returns rows plus the newline facts the next segment needs.
     */
    function largeTextRows(text, options) {
      const settings = options === undefined ? {} : options
      const lineBase = settings.lineBase === null ? null : (Number.isFinite(settings.lineBase) ? settings.lineBase : 1)
      const startsMidLine = settings.startsMidLine === true
      const maxChars = settings.maxChars
      if (text === '') return { rows: [], newlines: 0, endsWithNewline: false }
      const parts = text.split('\n')
      const newlines = parts.length - 1
      const endsWithNewline = text.endsWith('\n')
      if (endsWithNewline) parts.pop()
      const rows = []
      for (let index = 0; index < parts.length; index += 1) {
        const line = lineBase === null ? null : lineBase + index
        const content = parts[index].replace(/\r$/, '')
        const chunks = largeChunkText(content, maxChars)
        for (let chunk = 0; chunk < chunks.length; chunk += 1) {
          rows.push({
            line,
            text: chunks[chunk],
            continuation: chunk > 0 || (index === 0 && startsMidLine),
          })
        }
      }
      return { rows, newlines, endsWithNewline }
    }

    /**
     * Plan one view segment from a raw byte window.
     * @param input - window bytes, start offset, host EOF flag, cursor, and caps.
     * @returns display rows, the next byte offset, EOF, warnings, and the next cursor.
     */
    function largeSegmentPlan(input) {
      const settings = input === undefined ? {} : input
      const bytes = settings.bytes instanceof Uint8Array ? settings.bytes : new Uint8Array(0)
      const start = Number.isFinite(settings.offset) ? Math.max(0, Math.floor(settings.offset)) : 0
      const maxBytes = Number.isFinite(settings.maxBytes) && settings.maxBytes > 0
        ? Math.floor(settings.maxBytes)
        : LARGE_PREVIEW_MAX_BYTES
      const maxRows = Number.isFinite(settings.maxRows) && settings.maxRows > 0
        ? Math.floor(settings.maxRows)
        : LARGE_PREVIEW_MAX_ROWS
      const maxChars = Number.isFinite(settings.maxChars) && settings.maxChars > 0
        ? Math.floor(settings.maxChars)
        : LARGE_PREVIEW_MAX_CHARS
      const lineBase = settings.lineBase === null
        ? null
        : (Number.isFinite(settings.lineBase) ? Math.max(1, Math.floor(settings.lineBase)) : 1)
      const startsMidLine = settings.startsMidLine === true
      /* Reserve room for the wrapped chunks of the lines that are kept: a
       * 256 KiB window can add at most ceil(bytes / maxChars) extra rows, so
       * the newline budget alone must be smaller. This keeps the rendered row
       * count at or below maxRows even when a giant line sits before many short
       * ones. */
      const windowBytes = Math.min(bytes.length, maxBytes)
      const chunkBudget = Math.ceil(windowBytes / maxChars)
      const newlineBudget = Math.max(1, maxRows - chunkBudget)
      let take = Math.min(bytes.length, maxBytes)
      take = Math.min(take, largeCutAtRows(bytes, newlineBudget))
      const decoded = largeDecodePrefix(bytes, take)
      take = decoded.take
      let text = decoded.text
      if (start === 0 && text.charCodeAt(0) === 0xFEFF) text = text.slice(1)
      const nul = text.indexOf('\u0000') >= 0
      const display = nul ? text.replace(/\u0000/g, '\u2400') : text
      const lines = largeTextRows(display, { lineBase, startsMidLine, maxChars })
      return {
        offset: start,
        endOffset: start + take,
        take,
        text: display,
        rows: lines.rows,
        newlines: lines.newlines,
        endsWithNewline: lines.endsWithNewline,
        lineBase,
        nextLineBase: lineBase === null ? null : lineBase + lines.newlines,
        nextStartsMidLine: !lines.endsWithNewline,
        eof: settings.hostEof === true && take >= bytes.length,
        invalid: decoded.invalid,
        nul,
      }
    }

    /**
     * Format a byte count for the segment bar.
     * @param value - bytes, or undefined while the host has not reported the size.
     * @returns a short, locale-neutral size.
     */
    function largeFormatBytes(value) {
      const bytes = typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0
      if (bytes < 1024) return bytes + ' B'
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0) + ' KB'
      if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0) + ' MB'
      return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB'
    }

    /**
     * Parse the byte-offset box.
     * @param value - user text; spaces, commas and underscores are ignored.
     * @param total - complete file size when known.
     * @returns a non-negative integer, or undefined for invalid/out-of-range input.
     */
    function largeParseOffset(value, total) {
      const text = String(value === undefined || value === null ? '' : value).replace(/[\s,_]/g, '')
      if (!/^\d+$/.test(text)) return undefined
      const number = Number(text)
      if (!Number.isSafeInteger(number) || number < 0) return undefined
      if (typeof total === 'number' && Number.isFinite(total) && total >= 0 && number > total) return undefined
      return number
    }

    /**
     * Percentage of the file consumed by one segment.
     * @param end - exclusive end offset.
     * @param total - complete file size when known.
     * @returns 0–100, or undefined without a size.
     */
    function largePercentOf(end, total) {
      if (typeof total !== 'number' || !Number.isFinite(total) || total <= 0) return undefined
      return Math.max(0, Math.min(100, Math.round((end / total) * 100)))
    }
