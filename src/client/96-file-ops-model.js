        /* ------------------------------------------- file operations model */

        /* Pure rules for DOC-19's find/replace/rename/delete workbench. No DOM,
         * no React, no host calls: query matching, snippets, line-ending and
         * BOM preserving text edits, glob/gitignore matching, rename-name
         * validation and path/address rewriting. Unit-tested in
         * test/file-ops-model.test.mjs. */

        /** Largest number of matches one in-files search keeps. */
        const FILE_OPS_MAX_MATCHES = 5000
        /** Files larger than this are skipped by find/replace (FR-71). */
        const FILE_OPS_MAX_FILE_BYTES = 1024 * 1024
        /** Largest replacement text sent to one guarded write. */
        const FILE_OPS_MAX_WRITE_BYTES = 4 * 1024 * 1024
        /** Deepest directory recursion accepted while scanning. */
        const FILE_OPS_MAX_DEPTH = 24
        /** Most files one scan examines before stopping. */
        const FILE_OPS_MAX_FILES = 50000
        /** Bounded file-read concurrency. */
        const FILE_OPS_CONCURRENCY = 4
        /** Displayed context length for one result snippet. */
        const FILE_OPS_SNIPPET_CHARS = 160
        /** Directory names skipped by default unless the reader opts in. */
        const FILE_OPS_DEFAULT_IGNORED_DIRS = [
          '.git', '.hg', '.svn', 'node_modules', 'dist', 'build', '.next', '.nuxt',
          'out', 'coverage', 'vendor', '.cache', '.turbo', '.parcel-cache',
        ]

        function fileOpsEscapeRegExp(text) {
          return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        }

        /** Whether one character counts as a word character for whole-word matching. */
        function fileOpsIsWordChar(character) {
          if (typeof character !== 'string' || character === '') return false
          try {
            return /[\p{L}\p{N}_]/u.test(character)
          } catch (_error) {
            return /[A-Za-z0-9_]/.test(character)
          }
        }

        /**
         * Compile one search query. Literal queries are escaped; a regular
         * expression that does not compile reports `invalid-regex` instead of
         * throwing.
         * @param input - query text.
         * @param options - `{ caseSensitive, wholeWord, regex }`.
         * @returns `{ ok: true, regex }` or `{ ok: false, code, message }`.
         */
        function fileOpsCompileQuery(input, options) {
          const source = typeof input === 'string' ? input : ''
          if (source === '') return { ok: false, code: 'empty-query' }
          const flags = 'g' + (options !== undefined && options.caseSensitive === true ? '' : 'i')
          const pattern = options !== undefined && options.regex === true ? source : fileOpsEscapeRegExp(source)
          try {
            return { ok: true, regex: new RegExp(pattern, flags) }
          } catch (error) {
            return {
              ok: false,
              code: 'invalid-regex',
              message: error instanceof Error ? error.message : String(error),
            }
          }
        }

        /**
         * All non-empty match ranges of one line. Whole-word matches are
         * filtered by checking the neighboring characters.
         * @returns array of `{ start, end }`, half-open UTF-16 offsets.
         */
        function fileOpsFindMatchesInLine(line, query, options) {
          const rows = []
          if (typeof line !== 'string' || query === undefined || query.ok !== true) return rows
          const regex = query.regex
          regex.lastIndex = 0
          let match
          let guard = 0
          while ((match = regex.exec(line)) !== null && guard < 100000) {
            guard += 1
            const start = match.index
            const end = start + match[0].length
            if (match[0].length === 0) {
              regex.lastIndex = start + 1
              continue
            }
            if (options !== undefined && options.wholeWord === true) {
              const before = start > 0 ? line[start - 1] : ''
              const after = end < line.length ? line[end] : ''
              if (fileOpsIsWordChar(before) || fileOpsIsWordChar(after)) continue
            }
            rows.push({ start, end })
            if (start === end) regex.lastIndex += 1
          }
          return rows
        }

        /**
         * Split text into lines while remembering each line's own ending, so a
         * replaced file keeps CRLF/LF/CR exactly.
         * @returns array of `{ text, eol }`.
         */
        function fileOpsSplitLines(text) {
          const source = typeof text === 'string' ? text : ''
          const lines = []
          let start = 0
          let index = 0
          while (index < source.length) {
            const character = source[index]
            if (character === '\n' || character === '\r') {
              let eol = character
              if (character === '\r' && source[index + 1] === '\n') {
                eol = '\r\n'
                index += 1
              }
              lines.push({ text: source.slice(start, index - (eol.length === 2 ? 1 : 0)), eol })
              start = index + 1
            }
            index += 1
          }
          if (start < source.length || lines.length === 0) lines.push({ text: source.slice(start), eol: '' })
          return lines
        }

        /** The bounded context snippet around one match, at most `max` chars. */
        function fileOpsSnippet(line, start, end, max) {
          const limit = typeof max === 'number' && max > 0 ? Math.floor(max) : FILE_OPS_SNIPPET_CHARS
          if (typeof line !== 'string' || line.length <= limit) {
            const snippetText = typeof line === 'string' ? line : ''
            return { text: snippetText, matchStart: Math.max(0, start), matchEnd: Math.min(snippetText.length, end) }
          }
          const matchLength = Math.max(0, end - start)
          const budget = Math.max(1, limit - 2)
          let from
          if (matchLength >= budget) from = start
          else from = Math.max(0, start - Math.floor((budget - matchLength) / 3))
          if (from + budget > line.length) from = Math.max(0, line.length - budget)
          const to = Math.min(line.length, from + budget)
          const prefix = from > 0 ? '\u2026' : ''
          const suffix = to < line.length ? '\u2026' : ''
          const text = prefix + line.slice(from, to) + suffix
          const matchStart = prefix.length + Math.max(0, Math.min(to, start) - from)
          const matchEnd = prefix.length + Math.max(0, Math.min(to, end) - from)
          return { text, matchStart, matchEnd }
        }

        /**
         * Find every match in one file's text with line and column metadata.
         * @param text - complete file text.
         * @param query - compiled query.
         * @param options - match options (wholeWord etc.).
         * @param remaining - how many more matches the caller may keep.
         * @returns `{ matches, count, capped }`.
         */
        function fileOpsScanText(text, query, options, remaining) {
          const rows = []
          const limit = typeof remaining === 'number' && Number.isFinite(remaining) ? Math.max(0, Math.floor(remaining)) : FILE_OPS_MAX_MATCHES
          let capped = false
          const lines = fileOpsSplitLines(text)
          for (let index = 0; index < lines.length; index += 1) {
            const hits = fileOpsFindMatchesInLine(lines[index].text, query, options)
            for (const hit of hits) {
              if (rows.length >= limit) {
                capped = true
                break
              }
              const snippet = fileOpsSnippet(lines[index].text, hit.start, hit.end, FILE_OPS_SNIPPET_CHARS)
              rows.push({
                line: index + 1,
                column: hit.start + 1,
                endColumn: hit.end + 1,
                length: hit.end - hit.start,
                snippet: snippet.text,
                snippetStart: snippet.matchStart,
                snippetEnd: snippet.matchEnd,
              })
            }
            if (capped) break
          }
          return { matches: rows, count: rows.length, capped }
        }

        /**
         * Replace every match in one file's text, preserving each line's own
         * ending and the leading BOM (the caller keeps BOM separately).
         * The replacement string is always inserted literally (no `$1`
         * expansion; capture-group replacement is P1).
         * @returns `{ text, count }`.
         */
        function fileOpsReplaceText(text, query, replacement, options) {
          const lines = fileOpsSplitLines(text)
          const insert = typeof replacement === 'string' ? replacement : ''
          let count = 0
          let output = ''
          for (const line of lines) {
            const hits = fileOpsFindMatchesInLine(line.text, query, options)
            if (hits.length === 0) {
              output += line.text + line.eol
              continue
            }
            let cursor = 0
            let next = ''
            for (const hit of hits) {
              next += line.text.slice(cursor, hit.start) + insert
              cursor = hit.end
              count += 1
            }
            next += line.text.slice(cursor)
            output += next + line.eol
          }
          return { text: output, count }
        }

        /**
         * Decode file bytes as UTF-8 text, preserving a leading BOM flag and
         * refusing NUL/binary or invalid UTF-8.
         * @returns `{ ok: true, text, bom }` or `{ ok: false, code: 'binary' }`.
         */
        function fileOpsDecodeBytes(bytes) {
          if (!(bytes instanceof Uint8Array)) return { ok: false, code: 'binary' }
          const bom = bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf
          const body = bom ? bytes.subarray(3) : bytes
          if (body.includes(0)) return { ok: false, code: 'binary' }
          try {
            const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(body)
            return { ok: true, text, bom }
          } catch (_error) {
            return { ok: false, code: 'binary' }
          }
        }

        /** Prefix a replacement text with a BOM character when the source had one. */
        function fileOpsWithBom(text, bom) {
          return (bom === true ? '\ufeff' : '') + (typeof text === 'string' ? text : '')
        }

        /** The byte length of one UTF-8 string. */
        function fileOpsUtf8Bytes(text) {
          try {
            return new TextEncoder().encode(String(text)).length
          } catch (_error) {
            return unescape(encodeURIComponent(String(text))).length
          }
        }

        /**
         * Validate a rename basename for the active platform.
         * @param name - candidate name.
         * @param options - `{ platform, currentName }`.
         * @returns `{ ok: true }` or `{ ok: false, code }`.
         */
        function fileOpsValidateName(name, options) {
          const platform = options !== undefined && typeof options.platform === 'string' ? options.platform : 'linux'
          const currentName = options !== undefined && typeof options.currentName === 'string' ? options.currentName : undefined
          if (typeof name !== 'string') return { ok: false, code: 'invalid-name' }
          if (name.trim() === '') return { ok: false, code: 'empty' }
          if (name === '.' || name === '..') return { ok: false, code: 'invalid-name' }
          if (name.includes('/') || name.includes('\\') || name.includes('\0')) return { ok: false, code: 'invalid-name' }
          if (/[\u0000-\u001f\u007f]/.test(name)) return { ok: false, code: 'invalid-name' }
          if (fileOpsUtf8Bytes(name) > 255) return { ok: false, code: 'invalid-name' }
          if (platform === 'win32') {
            if (/[<>:"|?*]/.test(name)) return { ok: false, code: 'invalid-name' }
            if (/[ .]$/.test(name)) return { ok: false, code: 'trailing' }
            const stem = name.split('.')[0].toUpperCase()
            if (/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/.test(stem)) return { ok: false, code: 'reserved' }
          }
          if (currentName !== undefined && name === currentName) return { ok: false, code: 'unchanged' }
          return { ok: true }
        }

        /** Best-effort active platform for client-side validation. */
        function fileOpsPlatform() {
          try {
            const raw = (typeof navigator !== 'undefined' && (navigator.userAgentData?.platform || navigator.platform)) || ''
            if (/win/i.test(raw)) return 'win32'
            if (/mac|iphone|ipad/i.test(raw)) return 'darwin'
            return 'linux'
          } catch (_error) {
            return 'linux'
          }
        }

        /** The basename of a POSIX or Windows path. */
        function fileOpsBasename(path) {
          const text = typeof path === 'string' ? path : ''
          const cut = Math.max(text.lastIndexOf('/'), text.lastIndexOf('\\'))
          return cut < 0 ? text : text.slice(cut + 1)
        }

        /** The directory part of a path, without its trailing separator. */
        function fileOpsDirname(path) {
          const text = typeof path === 'string' ? path : ''
          const cut = Math.max(text.lastIndexOf('/'), text.lastIndexOf('\\'))
          if (cut < 0) return ''
          if (cut === 0) return text.slice(0, 1)
          return text.slice(0, cut)
        }

        /** Join a directory and a basename using the directory's separator style. */
        function fileOpsJoinPath(directory, name) {
          if (directory === '') return name
          const separator = directory.includes('\\') && !directory.includes('/') ? '\\' : '/'
          return directory.replace(/[/\\]+$/, '') + separator + name
        }

        /** A comparison key for client-side root checks (Windows/macOS fold common case spellings). */
        function fileOpsPathKey(path, platform) {
          if (typeof path !== 'string') return ''
          let value = path.replace(/\\/g, '/')
          if (value.length > 1) value = value.replace(/\/+$/, '')
          const active = typeof platform === 'string' ? platform : fileOpsPlatform()
          return active === 'win32' || active === 'darwin' ? value.toLowerCase() : value
        }

        /** Whether two tree paths name the same directory/file (case-insensitive on macOS/Windows). */
        function fileOpsSamePath(left, right, platform) {
          const a = fileOpsPathKey(left, platform)
          return a !== '' && a === fileOpsPathKey(right, platform)
        }

        /**
         * Map one path through a rename: the exact source path and every
         * descendant of a renamed directory follow the new path.
         * @returns the new path, or undefined when the path is unaffected.
         */
        function fileOpsPathUnder(path, oldPath, newPath, isDirectory) {
          if (typeof path !== 'string' || typeof oldPath !== 'string' || typeof newPath !== 'string') return undefined
          if (oldPath === '') return undefined
          if (path === oldPath) return newPath
          if (isDirectory !== true) return undefined
          if (path.startsWith(oldPath + '/') || path.startsWith(oldPath + '\\')) {
            return newPath + path.slice(oldPath.length)
          }
          return undefined
        }

        function fileOpsEncodeAddressSegment(value) {
          return encodeURIComponent(value).replace(/%3A/gi, ':')
        }

        function fileOpsEncodeAddressPath(path) {
          return path.split('/').map(fileOpsEncodeAddressSegment).join('/')
        }

        /**
         * Rewrite one `dsh-resource://file/` address when its path is renamed.
         * Handles both `session/<id>/...` and `absolute/...` spellings.
         * @returns the new address, or undefined when the address is foreign
         * or points at an unaffected path.
         */
        function fileOpsRewriteAddress(address, oldPath, newPath, isDirectory, prefix) {
          const head = typeof prefix === 'string' && prefix !== '' ? prefix : FILE_PREFIX
          if (typeof address !== 'string' || !address.startsWith(head)) return undefined
          const rest = address.slice(head.length)
          let mode = ''
          let sessionId = ''
          let encoded = ''
          if (rest.startsWith('session/')) {
            const tail = rest.slice('session/'.length)
            const cut = tail.indexOf('/')
            if (cut <= 0) return undefined
            mode = 'session'
            sessionId = tail.slice(0, cut)
            encoded = tail.slice(cut + 1)
          } else if (rest.startsWith('absolute/')) {
            mode = 'absolute'
            encoded = rest.slice('absolute/'.length)
          } else {
            return undefined
          }
          if (encoded === '') return undefined
          const decoded = encoded.split('/').map(segment => {
            try {
              return decodeURIComponent(segment)
            } catch (_error) {
              return segment
            }
          }).join('/')
          const mapped = fileOpsPathUnder(decoded, oldPath, newPath, isDirectory)
          if (mapped === undefined) return undefined
          const nextEncoded = fileOpsEncodeAddressPath(mapped)
          return head + (mode === 'session' ? 'session/' + sessionId + '/' : 'absolute/') + nextEncoded
        }

        /** Split include/exclude glob text on commas/newlines. */
        function fileOpsSplitGlobs(text) {
          if (typeof text !== 'string') return []
          const parts = []
          let current = ''
          let braces = 0
          for (const character of text) {
            if (character === '{') braces += 1
            if (character === '}' && braces > 0) braces -= 1
            if ((character === ',' || character === '\n') && braces === 0) {
              parts.push(current)
              current = ''
              continue
            }
            current += character
          }
          parts.push(current)
          return parts.map(item => item.trim()).filter(item => item !== '')
        }

        /** Expand simple `{a,b}` braces once; enough for include/exclude globs. */
        function fileOpsExpandBraces(pattern) {
          const open = pattern.indexOf('{')
          if (open < 0) return [pattern]
          const close = pattern.indexOf('}', open + 1)
          if (close < 0) return [pattern]
          const before = pattern.slice(0, open)
          const after = pattern.slice(close + 1)
          const choices = pattern.slice(open + 1, close).split(',')
          const expanded = []
          for (const choice of choices) {
            for (const tail of fileOpsExpandBraces(after)) expanded.push(before + choice + tail)
          }
          return expanded
        }

        function fileOpsGlobBody(pattern) {
          let output = ''
          for (let index = 0; index < pattern.length; index += 1) {
            const character = pattern[index]
            if (character === '*') {
              if (pattern[index + 1] === '*') {
                index += 1
                if (pattern[index + 1] === '/') {
                  index += 1
                  output += '(?:.*/)?'
                } else {
                  output += '.*'
                }
              } else {
                output += '[^/]*'
              }
            } else if (character === '?') {
              output += '[^/]'
            } else if (character === '[') {
              const close = pattern.indexOf(']', index + 1)
              if (close < 0) {
                output += '\\['
              } else {
                let body = pattern.slice(index + 1, close)
                if (body.startsWith('!')) body = '^' + body.slice(1)
                output += '[' + body.replace(/\\/g, '\\\\') + ']'
                index = close
              }
            } else {
              output += fileOpsEscapeRegExp(character)
            }
          }
          return output
        }

        /**
         * Compile one glob pattern to a matcher. Patterns without `/` match a
         * basename at any depth; patterns with `/` match the `/`-joined path.
         * @returns `{ regex, hasSlash, directoryOnly }` or undefined.
         */
        function fileOpsCompileGlob(pattern) {
          let source = String(pattern === undefined || pattern === null ? '' : pattern).trim().replace(/\\/g, '/')
          if (source === '') return undefined
          while (source.startsWith('./')) source = source.slice(2)
          if (source.startsWith('/')) source = source.slice(1)
          const directoryOnly = source.endsWith('/')
          if (directoryOnly) source = source.slice(0, -1)
          if (source === '') return undefined
          const hasSlash = source.includes('/')
          const variants = fileOpsExpandBraces(source)
          const regex = new RegExp('^(?:' + variants.map(fileOpsGlobBody).join('|') + ')$')
          return { regex, hasSlash, directoryOnly }
        }

        /** Whether one compiled glob matches a relative path and entry kind. */
        function fileOpsGlobMatch(compiled, relPath, isDirectory) {
          if (compiled === undefined) return false
          if (compiled.directoryOnly && isDirectory !== true) return false
          const target = compiled.hasSlash ? relPath : fileOpsBasename(relPath)
          return compiled.regex.test(target)
        }

        /**
         * Parse `.gitignore` text into ordered rules.
         * Supports comments, negation, anchoring, directory-only patterns,
         * `**`, `*`, `?` and character classes; the last matching rule wins.
         * @returns rule array.
         */
        function fileOpsParseGitignore(text) {
          const rules = []
          for (const rawLine of String(text === undefined || text === null ? '' : text).split(/\r?\n/)) {
            let line = rawLine.replace(/\r$/, '')
            line = line.replace(/(?<!\\)\s+$/, '')
            if (line === '' || line.startsWith('#')) continue
            let negated = false
            if (line.startsWith('!')) {
              negated = true
              line = line.slice(1)
            } else if (line.startsWith('\\#') || line.startsWith('\\!')) {
              line = line.slice(1)
            }
            if (line === '') continue
            let directoryOnly = false
            if (line.endsWith('/') && !line.endsWith('\\/')) {
              directoryOnly = true
              line = line.slice(0, -1)
            }
            let anchored = false
            if (line.startsWith('/')) {
              anchored = true
              line = line.slice(1)
            }
            if (line === '') continue
            const hasSlash = line.includes('/')
            const variants = fileOpsExpandBraces(line.replace(/\\/g, '/'))
            let regex
            try {
              regex = new RegExp('^(?:' + variants.map(fileOpsGlobBody).join('|') + ')$')
            } catch (_error) {
              continue
            }
            rules.push({ negated, directoryOnly, anchored, hasSlash, regex })
          }
          return rules
        }

        /** Whether one `.gitignore` rule matches a path relative to the rule's directory. */
        function fileOpsGitignoreRuleMatches(rule, subPath, isDirectory) {
          if (rule.directoryOnly && isDirectory !== true) return false
          const target = rule.hasSlash || rule.anchored ? subPath : fileOpsBasename(subPath)
          return rule.regex.test(target)
        }

        /**
         * Decide whether a workspace-relative path is ignored.
         * Rule sets are ordered shallow-to-deep, each `{ base, rules }`; later
         * matching rules override earlier ones (gitignore precedence).
         * @returns true when ignored.
         */
        function fileOpsGitignoreIgnored(relPath, isDirectory, ruleSets) {
          let ignored = false
          if (!Array.isArray(ruleSets)) return false
          for (const set of ruleSets) {
            if (set === null || set === undefined || !Array.isArray(set.rules)) continue
            const base = typeof set.base === 'string' ? set.base : ''
            if (base !== '' && relPath !== base && !relPath.startsWith(base + '/')) continue
            const subPath = base === '' ? relPath : relPath.slice(base.length + 1)
            if (subPath === '') continue
            for (const rule of set.rules) {
              if (fileOpsGitignoreRuleMatches(rule, subPath, isDirectory)) ignored = !rule.negated
            }
          }
          return ignored
        }

        /** Whether a directory name is in the common default skip list. */
        function fileOpsDefaultIgnoredName(name) {
          return FILE_OPS_DEFAULT_IGNORED_DIRS.includes(name)
        }

        /** Map a host/client error code to a localized string key. */
        function fileOpsErrorKey(code) {
          switch (code) {
            case 'empty': return 'errEmpty'
            case 'invalid-name':
            case 'invalid-path':
            case 'invalid-arguments':
            case 'not-regular-file':
              return 'errInvalid'
            case 'reserved': return 'errReserved'
            case 'trailing': return 'errInvalid'
            case 'unchanged': return 'errUnchanged'
            case 'exists': return 'errExists'
            case 'root': return 'errRoot'
            case 'outside': return 'errOutside'
            case 'not-directory': return 'errNotDirectory'
            case 'permission': return 'errPermission'
            case 'read-only': return 'errReadOnly'
            case 'not-found': return 'errNotFound'
            case 'stale': return 'errStale'
            case 'too-large': return 'errTooLarge'
            case 'not-text': return 'errBinary'
            case 'trash-unavailable': return 'errTrash'
            case 'into-self': return 'errIntoSelf'
            case 'source-outside': return 'errSourceOutside'
            case 'cross-device': return 'errCrossDevice'
            case 'too-many': return 'errTooMany'
            case 'too-deep': return 'errTooDeep'
            case 'unsupported-type': return 'errUnsupportedType'
            case 'busy': return 'errBusy'
            case 'fs-unavailable':
            case 'unknown-session':
            case 'unavailable':
              return 'errUnavailable'
            case 'network':
            case 'timeout':
              return 'errNetwork'
            default: return 'errIo'
          }
        }
