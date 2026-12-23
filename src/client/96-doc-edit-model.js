    /* ------------------------------------------- document edit model */

    /* DOC-34: pure document-edit helpers and state transitions. No DOM, no ctx,
     * no React: the store owns I/O and timers, the editor UI owns rendering. */
    const DOC_EDIT_MAX_BYTES = 1024 * 1024
    const DOC_EDIT_AUTOSAVE_DELAY_MS = 700

    /** Stable in-memory key for one tab/path edit session. */
    function docEditSessionKey(sessionId, tabId, path) {
      return [String(sessionId ?? ''), String(tabId ?? ''), String(path ?? '')].join('\u0000')
    }

    /**
     * Detect the dominant line ending without mutating the text. CRLF wins a
     * tie, then LF, then bare CR. A mixed file is normalised to this style on
     * save (documented limitation, Q-165).
     */
    function docEditDetectEol(rawText) {
      const text = typeof rawText === 'string' ? rawText : ''
      let crlf = 0
      let lf = 0
      let cr = 0
      for (let index = 0; index < text.length; index += 1) {
        const code = text.charCodeAt(index)
        if (code === 13) {
          if (text.charCodeAt(index + 1) === 10) { crlf += 1; index += 1 } else cr += 1
        } else if (code === 10) lf += 1
      }
      if (crlf > 0 && crlf >= lf && crlf >= cr) return '\r\n'
      if (lf > 0 && lf >= cr) return '\n'
      if (cr > 0) return '\r'
      return '\n'
    }

    /** Editor text is always LF; the original style lives in snapshot.eol. */
    function docEditNormalizeNewlines(text) {
      return String(typeof text === 'string' ? text : '').replace(/\r\n?/g, '\n')
    }

    /**
     * Decode original bytes for editing. UTF-8 BOM is stripped into `bom`,
     * invalid UTF-8 or NUL is refused, and the editor gets LF-only text.
     * @returns {{ok:true,text:string,eol:string,bom:boolean}|{ok:false,code:string}}
     */
    function docEditDecodeBytes(bytes) {
      const decoded = fileOpsDecodeBytes(bytes)
      if (decoded.ok !== true) return { ok: false, code: 'binary' }
      return {
        ok: true,
        text: docEditNormalizeNewlines(decoded.text),
        eol: docEditDetectEol(decoded.text),
        bom: decoded.bom === true,
      }
    }

    /** Encode editor LF text back to the original EOL and optional BOM. */
    function docEditEncodeForSave(editorText, options) {
      let text = docEditNormalizeNewlines(editorText)
      const eol = options !== undefined && options !== null ? options.eol : '\n'
      if (eol === '\r\n') text = text.replace(/\n/g, '\r\n')
      else if (eol === '\r') text = text.replace(/\n/g, '\r')
      return fileOpsWithBom(text, options?.bom === true)
    }

    /** Display text for PlainBody's text-pages fallback: at most one trailing LF is the terminator. */
    function docEditHostDisplay(text) {
      const normalized = docEditNormalizeNewlines(text)
      return normalized.endsWith('\n') ? normalized.slice(0, -1) : normalized
    }

    /** The host-style line count matching docEditHostDisplay (a single newline is one empty line). */
    function docEditHostLineCount(text) {
      const normalized = docEditNormalizeNewlines(text)
      if (normalized === '') return 0
      const display = normalized.endsWith('\n') ? normalized.slice(0, -1) : normalized
      return display === '' ? 1 : display.split('\n').length
    }

    /** Fresh in-memory session snapshot. */
    function docEditInitialState() {
      return {
        phase: 'loading', text: '', original: '', version: '', bom: false, eol: '\n',
        dirty: false, saving: false, conflict: false, errorCode: '', notice: '',
        status: 'clean', savedEver: false, saveText: '', savedAt: 0,
      }
    }

    /** State after a successful byte read: clean edit baseline. */
    function docEditStateAfterLoad(previous, decoded, version) {
      return {
        ...previous,
        phase: 'editing',
        text: decoded.text,
        original: decoded.text,
        version: typeof version === 'string' ? version : '',
        bom: decoded.bom === true,
        eol: typeof decoded.eol === 'string' ? decoded.eol : '\n',
        dirty: false, saving: false, conflict: false, errorCode: '', notice: '',
        status: 'clean', savedEver: false, saveText: '', savedAt: 0,
      }
    }

    /** State after an edit; returning exactly to `original` clears dirty and error. */
    function docEditStateAfterText(snapshot, text) {
      if (snapshot === null || snapshot === undefined || snapshot.phase !== 'editing') return snapshot
      const next = typeof text === 'string' ? text : ''
      if (next === snapshot.text) return snapshot
      const dirty = next !== snapshot.original
      let status = 'clean'
      if (snapshot.conflict) status = 'conflict'
      else if (snapshot.saving) status = 'saving'
      else if (dirty) status = 'dirty'
      else if (snapshot.savedEver) status = 'saved'
      return {
        ...snapshot,
        text: next,
        dirty,
        status,
        errorCode: snapshot.conflict ? snapshot.errorCode : '',
        ...(dirty || snapshot.conflict ? {} : { notice: '' }),
      }
    }

    /** Mark a single-flight save of `saveText` at the snapshot's current version. */
    function docEditStateAfterSaveStart(snapshot, saveText) {
      return { ...snapshot, saving: true, status: 'saving', saveText: typeof saveText === 'string' ? saveText : snapshot.text, notice: '' }
    }

    /** Apply a save success. New typing during the request stays dirty and reschedules. */
    function docEditStateAfterSaveSuccess(snapshot, outcome) {
      const savedText = typeof outcome?.text === 'string' ? outcome.text : snapshot.saveText
      const nextDirty = snapshot.text !== savedText
      return {
        ...snapshot,
        original: savedText,
        version: typeof outcome?.version === 'string' ? outcome.version : snapshot.version,
        saving: false, saveText: '', savedEver: true, savedAt: typeof outcome?.savedAt === 'number' ? outcome.savedAt : Date.now(),
        dirty: nextDirty,
        conflict: false, errorCode: '', notice: '',
        status: nextDirty ? 'dirty' : 'saved',
      }
    }

    /** A stale write is a conflict; all other failures stay retryable with the draft intact. */
    function docEditStateAfterSaveFailure(snapshot, code) {
      const conflict = code === 'stale'
      return {
        ...snapshot,
        saving: false, saveText: '',
        dirty: snapshot.text !== snapshot.original ? true : snapshot.dirty,
        conflict,
        status: conflict ? 'conflict' : 'error',
        errorCode: typeof code === 'string' && code !== '' ? code : 'io',
      }
    }

    /** Explicit reload-from-disk (conflict or manual): drop local edits, accept bytes/version. */
    function docEditStateAfterDiskReload(snapshot, decoded, version) {
      return {
        ...snapshot,
        phase: 'editing',
        text: decoded.text,
        original: decoded.text,
        version: typeof version === 'string' ? version : '',
        bom: decoded.bom === true,
        eol: typeof decoded.eol === 'string' ? decoded.eol : '\n',
        dirty: false, saving: false, conflict: false, errorCode: '', notice: '',
        status: 'clean', saveText: '',
      }
    }

    /** Whether a close/replace guard must prompt for this session. */
    function docEditIsGuarded(snapshot) {
      return snapshot !== null && snapshot !== undefined && snapshot.phase === 'editing'
        && (snapshot.dirty === true || snapshot.saving === true)
    }

    /** Translate a host/route error code into a short diagnostic key for the UI. */
    function docEditErrorMessage(code) {
      if (code === 'read-only') return 'errReadOnly'
      if (code === 'stale') return 'errStale'
      if (code === 'too-large') return 'errTooLarge'
      if (code === 'not-text' || code === 'binary') return 'errBinary'
      if (code === 'timeout') return 'errTimeout'
      if (code === 'network') return 'errNetwork'
      return 'errSave'
    }
