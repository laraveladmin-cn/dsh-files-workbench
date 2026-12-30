        /* ------------------------------------------------------ navigation model */

        /* Pure helpers for preview code navigation. They name no DOM node, no
         * context service and no module constant, so `test/nav-model.test.mjs`
         * can load this one section on its own and pin the rules that are easy
         * to get wrong (UTF-16 columns, word boundaries, path decoding). */

        /** One query may not outlive this, matching the Host route's own bound. */
        const NAV_QUERY_TIMEOUT = 60000
        /** Vue's standalone server delegates to a tsserver bridge that DSH lacks:
         * never let a Vue click spin for the generic bound. */
        const NAV_VUE_TIMEOUT = 20000
        /** Bumped with the Host half; a running older Host gets a restart hint. */
        const NAV_HOST_REVISION = 5
        /** A resolved location stays warm this long; a repeated click is instant. */
        const NAV_CACHE_TTL = 30000
        /** Bounded caches keep a long session from growing without limit. */
        const NAV_CACHE_SIZE = 200
        /** Per-pane back/forward depth, like an editor's navigation history. */
        const NAV_HISTORY_SIZE = 50

        /**
         * Pick the open-tab record for one DOM tab. Tab ids are only unique
         * inside one Session while `openTabs` is host-wide, so a global
         * `tabId` search can return another Session's tab (the cause of the
         * wrong `.png` address). The DOM occurrence id disambiguates.
         * @param tabs - host open-tab records.
         * @param tabId - local tab id from the DOM.
         * @param occurrence - unique host tab instance id from the DOM, when present.
         * @returns the matching record, or the first local-id match as fallback.
         */
        function navPickTabRecord(tabs, tabId, occurrence) {
          if (!Array.isArray(tabs)) return undefined
          if (typeof occurrence === 'string' && occurrence !== '') {
            const unique = tabs.find(entry => entry !== null && entry !== undefined
              && (entry.occurrence === occurrence
                || entry.occurrenceId === occurrence
                || entry.id === occurrence))
            if (unique !== undefined) return unique
          }
          return tabs.find(entry => entry !== null && entry !== undefined && entry.tabId === tabId)
        }

        /**
         * Whether a platform string names a Mac, where Command is the modifier.
         * @param platform - `navigator.platform`-shaped value.
         * @returns true for macOS and iPad-family strings.
         */
        function navPlatformIsMac(platform) {
          return /mac|iphone|ipad/i.test(String(platform === undefined ? '' : platform))
        }

        /**
         * Whether the event carries the platform's navigation modifier.
         * @param mac - platform verdict from {@link navPlatformIsMac}.
         * @param event - click or keyboard event.
         * @returns true when Command (mac) or Control (elsewhere) is held.
         */
        function navModifierHeld(mac, event) {
          if (event === undefined || event === null) return false
          return mac ? event.metaKey === true : event.ctrlKey === true
        }

        /**
         * Whether one character may appear inside a navigable word.
         * Letters and digits are Unicode-aware; `_`, `$` and `\` cover PHP and
         * namespaced languages, and `-` keeps Vue/CSS kebab names whole.
         * @param character - one code unit.
         * @returns true for word characters.
         */
        function navIsWordChar(character) {
          return typeof character === 'string'
            && character !== ''
            && /[\p{L}\p{N}_$\\-]/u.test(character)
        }

        /**
         * The word around one column of a source line.
         * @param text - the whole line's text.
         * @param index - column inside the line; clamped into range.
         * @returns `{ word, start, end }` with 0-based half-open offsets, or undefined on whitespace or operators.
         */
        function navWordAt(text, index) {
          if (typeof text !== 'string' || text.length === 0) return undefined
          const numeric = Number(index)
          const at = Math.max(0, Math.min(text.length - 1, Number.isFinite(numeric) ? Math.floor(numeric) : 0))
          if (!navIsWordChar(text[at])) return undefined
          /* A click on a separator is not a click on a symbol: `->`, `::` and a
           * namespace's `\\` between segments must stay inert. */
          if (text[at] === '-' || text[at] === '\\') return undefined
          let start = at
          while (start > 0 && navIsWordChar(text[start - 1])) start -= 1
          let end = at + 1
          while (end < text.length && navIsWordChar(text[end])) end += 1
          /* A trailing `-` is an operator tail (`foo-bar` keeps the dash only
           * between letters). A word made only of separators is not a symbol. */
          while (end > start && text[end - 1] === '-') end -= 1
          if (start >= end) return undefined
          const word = text.slice(start, end)
          if (/^[\\-]+$/.test(word)) return undefined
          return { word, start, end }
        }

        /**
         * The word a caret position points at.
         * A click puts the caret on the nearer boundary, so the column after a
         * word is still that word; try one column back before giving up.
         * @param text - the line's text.
         * @param index - caret column.
         * @returns the word result, or undefined.
         */
        function navWordAtCaret(text, index) {
          return navWordAt(text, index) || navWordAt(text, index - 1)
        }

        /**
         * The line column a token starts at, tolerating a shifted approximation.
         * A code renderer may put line numbers inside the row, so the caret
         * measurement can be shifted; the clicked word's own occurrence is the
         * truth when one contains the approximation.
         * @param lineText - the row's text, possibly carrying a line-number prefix.
         * @param approximate - measured column, possibly shifted.
         * @param word - the clicked word.
         * @returns the best 0-based column for the query.
         */
        function navColumnForToken(lineText, approximate, word) {
          const text = typeof lineText === 'string' ? lineText : ''
          const safe = Math.max(0, Math.min(Number.isFinite(approximate) ? Math.floor(approximate) : 0, text.length))
          if (typeof word !== 'string' || word === '') return safe
          let best = -1
          let from = 0
          while (from <= text.length) {
            const at = text.indexOf(word, from)
            if (at < 0) break
            if (at <= safe && safe <= at + word.length) return at
            if (best < 0 || Math.abs(at - safe) < Math.abs(best - safe)) best = at
            from = at + 1
          }
          return best < 0 ? safe : best
        }

        /**
         * Normalize a measured or supplied position into a query coordinate.
         * @param line - candidate zero-based line.
         * @param character - candidate zero-based UTF-16 column.
         * @returns finite non-negative integers.
         */
        function navClampPosition(line, character) {
          const safeLine = Number.isFinite(line) ? Math.max(0, Math.floor(line)) : 0
          const safeCharacter = Number.isFinite(character) ? Math.max(0, Math.floor(character)) : 0
          return { line: safeLine, character: safeCharacter }
        }

        /**
         * The Session id one file address names.
         * @param address - `dsh-resource://file/session/<id>/<encoded path>`.
         * @param prefix - the resource scheme prefix; the runtime passes its own.
         * @returns the decoded Session id, or undefined for a foreign address.
         */
        function navAddressSessionOf(address, prefix) {
          const head = typeof prefix === 'string' && prefix !== '' ? prefix : 'dsh-resource://file/'
          if (typeof address !== 'string' || !address.startsWith(head + 'session/')) return undefined
          const rest = address.slice(head.length + 'session/'.length)
          const cut = rest.indexOf('/')
          if (cut <= 0) return undefined
          try {
            return decodeURIComponent(rest.slice(0, cut))
          } catch (_error) {
            return undefined
          }
        }

        /**
         * The absolute file path one file address names.
         * @param address - `dsh-resource://file/session/<id>/<encoded path>`.
         * @param prefix - the resource scheme prefix; the runtime passes its own.
         * @returns the decoded absolute path, or undefined for a foreign address.
         */
        function navAddressPathOf(address, prefix) {
          const head = typeof prefix === 'string' && prefix !== '' ? prefix : 'dsh-resource://file/'
          if (typeof address !== 'string' || !address.startsWith(head)) return undefined
          const rest = address.slice(head.length)
          if (!rest.startsWith('session/')) return undefined
          const tail = rest.slice('session/'.length)
          const end = tail.search(/[?#]/)
          const clean = end === -1 ? tail : tail.slice(0, end)
          const cut = clean.indexOf('/')
          if (cut < 0) return undefined
          const encoded = clean.slice(cut + 1)
          if (encoded === '') return undefined
          return encoded.split('/').map(segment => {
            try {
              return decodeURIComponent(segment)
            } catch (_error) {
              return segment
            }
          }).join('/')
        }

        /**
         * The non-local execution host one Session file address selects with
         * `?host=<id>`. Local addresses and invalid encodings yield undefined,
         * so the workspace-files Remote keeps its local default.
         * @param address - `dsh-resource://file/session/<id>/<encoded path>[?host=<id>]`.
         * @param prefix - the resource scheme prefix; the runtime passes its own.
         * @returns the decoded host id, or undefined for a local/foreign address.
         */
        function navAddressHostOf(address, prefix) {
          const head = typeof prefix === 'string' && prefix !== '' ? prefix : 'dsh-resource://file/'
          if (typeof address !== 'string' || !address.startsWith(head + 'session/')) return undefined
          const rest = address.slice(head.length + 'session/'.length)
          const end = rest.search(/[?#]/)
          if (end === -1 || rest[end] !== '?') return undefined
          const hash = rest.indexOf('#', end + 1)
          const query = rest.slice(end + 1, hash === -1 ? undefined : hash)
          for (const part of query.split('&')) {
            if (!part.startsWith('host=')) continue
            try {
              const decoded = decodeURIComponent(part.slice(5))
              return decoded === '' ? undefined : decoded
            } catch (_error) {
              return undefined
            }
          }
          return undefined
        }

        /**
         * Drop duplicate locations a server may repeat.
         * @param locations - rows carrying `{ path, line, character }`.
         * @returns deduplicated rows, order preserved.
         */
        function navDedupeLocations(locations) {
          const seen = new Set()
          const rows = []
          for (const location of Array.isArray(locations) ? locations : []) {
            if (location === null || typeof location !== 'object') continue
            if (typeof location.path !== 'string' || !Number.isFinite(location.line)) continue
            const line = Math.max(1, Math.floor(location.line))
            const character = Number.isFinite(location.character) ? Math.max(0, Math.floor(location.character)) : 0
            const key = location.path + ':' + line + ':' + character
            if (seen.has(key)) continue
            seen.add(key)
            rows.push({ path: location.path, line, character })
          }
          return rows
        }

        /**
         * The dictionary key one failed navigation deserves.
         *
         * The three cases look identical to a user but have different fixes:
         * the seam is not installed (`lsp-unavailable`), the file type has no
         * server in this profile (`LSP_UNAVAILABLE`), or the Session has no
         * workspace root (`unknown-workspace`). Anything else is a real failure.
         * @param code - Host or seam failure code.
         * @returns a `nav.*` dictionary key.
         */
        function navMessageKeyFor(code) {
          const value = String(code === undefined || code === null ? '' : code)
          if (value === 'lsp-unavailable') return 'nav.unavailable'
          if (value === 'LSP_UNAVAILABLE') return 'nav.noProvider'
          if (value === 'unknown-workspace') return 'nav.noWorkspace'
          return 'nav.failed'
        }

        /**
         * The lowercase leading-dot extension of a file path.
         * @param path - absolute or relative path.
         * @returns `.ts` for `/a/b.TS`, or an empty string when there is none.
         */
        function navExtensionOf(path) {
          const text = String(path === undefined ? '' : path)
          const cut = text.lastIndexOf('.')
          const separator = text.lastIndexOf('/')
          const windowsSeparator = text.lastIndexOf('\\')
          const lastSeparator = Math.max(separator, windowsSeparator)
          /* A dotfile has no extension: the dot must follow the last separator
           * with at least one character of its own. */
          if (cut <= lastSeparator + 1 || cut === text.length - 1) return ''
          return text.slice(cut).toLowerCase()
        }

        /**
         * The package or program that usually provides one extension's server.
         * The install dialog quotes it; the agent still decides how to install it.
         * @param extension - leading-dot lowercase extension.
         * @returns a package/program name, or an empty string when unknown.
         */
        /* Image/archive/media/font previews cannot carry source lines. A
         * binary fallback may still render a plain-text dump; never turn a
         * click there into a language-service install prompt. */
        const NAV_BINARY_EXTENSIONS = new Set([
          '.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.bmp', '.ico', '.icns',
          '.pdf', '.zip', '.gz', '.tgz', '.bz2', '.xz', '.7z', '.rar', '.tar',
          '.woff', '.woff2', '.ttf', '.otf', '.eot',
          '.mp3', '.wav', '.flac', '.aac', '.ogg', '.mp4', '.mov', '.avi', '.mkv', '.webm',
          '.xls', '.xlsx', '.doc', '.docx', '.ppt', '.pptx',
        ])

        /**
         * Whether a preview address names a binary asset that cannot carry
         * navigable source lines.
         * @param path - path decoded from a file address.
         * @returns true for known binary preview extensions.
         */
        function navIsBinaryPath(path) {
          return NAV_BINARY_EXTENSIONS.has(navExtensionOf(path))
        }

        function navServerHintFor(extension) {
          const ext = String(extension === undefined ? '' : extension).toLowerCase()
          if (ext === '.vue') return '@vue/language-server'
          if (ext === '.ts' || ext === '.tsx' || ext === '.mts' || ext === '.cts'
            || ext === '.js' || ext === '.jsx' || ext === '.mjs' || ext === '.cjs') return 'typescript-language-server'
          if (ext === '.py' || ext === '.pyi') return 'pyright'
          if (ext === '.php' || ext === '.phtml') return 'dsh-lsp-php'
          if (ext === '.java') return 'dsh-lsp-java'
          if (ext === '.c' || ext === '.h' || ext === '.cc' || ext === '.cpp'
            || ext === '.cxx' || ext === '.hpp' || ext === '.hh' || ext === '.hxx') return 'clangd'
          if (ext === '.go') return 'gopls'
          if (ext === '.rs') return 'rust-analyzer'
          if (ext === '.cs') return 'csharp-ls'
          if (ext === '.rb') return 'ruby-lsp'
          return ''
        }

        /**
         * Substitute `{name}` placeholders in one template.
         * @param template - text carrying optional `{name}` slots.
         * @param values - placeholder values in any order.
         * @returns the filled text; unknown placeholders stay untouched.
         */
        function navFillTemplate(template, values) {
          if (typeof template !== 'string') return ''
          if (values === undefined || values === null) return template
          return template.replace(/\{(\w+)\}/g, (match, name) => (
            Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match
          ))
        }

        /**
         * The key one pane's history is filed under.
         * @param sessionId - Session owning the pane.
         * @param paneId - docked or floating pane id; absent when unknown.
         * @returns a stable string key.
         */
        function navKeyOf(sessionId, paneId) {
          return String(sessionId === undefined ? '' : sessionId) + '|' + String(paneId === undefined ? '' : paneId)
        }

        /**
         * A small time-bounded result cache.
         * @returns `{ get, set, clear }` over one Map.
         */
        function createNavCache() {
          const entries = new Map()
          return {
            get(key) {
              const entry = entries.get(key)
              if (entry === undefined) return undefined
              if (Date.now() - entry.at > NAV_CACHE_TTL) {
                entries.delete(key)
                return undefined
              }
              return entry.value
            },
            set(key, value) {
              entries.set(key, { at: Date.now(), value })
              if (entries.size > NAV_CACHE_SIZE) {
                const oldest = entries.keys().next()
                if (oldest.done !== true) entries.delete(oldest.value)
              }
            },
            clear() {
              entries.clear()
            },
          }
        }

        /**
         * The last path segment of a file path.
         * @param path - absolute or relative path.
         * @returns its display name.
         */
        function navBasename(path) {
          const text = String(path === undefined ? '' : path)
          const cut = Math.max(text.lastIndexOf('/'), text.lastIndexOf('\\'))
          return cut < 0 ? text : text.slice(cut + 1)
        }

        /**
         * The directory part of a file path, for disambiguating duplicate names.
         * @param path - absolute or relative path.
         * @returns the directory, or an empty string when there is none.
         */
        function navDirname(path) {
          const text = String(path === undefined ? '' : path)
          const cut = Math.max(text.lastIndexOf('/'), text.lastIndexOf('\\'))
          return cut <= 0 ? '' : text.slice(0, cut)
        }
