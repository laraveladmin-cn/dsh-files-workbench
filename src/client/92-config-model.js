    /* ---------------------------------------------------- config model */

    /* Pure, DOM-free rules for DOC-18: which filenames are dotenv/ignore
     * templates, the narrow suffix list the fallback preview may claim, and
     * thin tokenizers for `.env` templates and `.gitignore`. No host calls;
     * unit-tested in test/config-highlight.test.mjs. */
    const CONFIG_PREVIEW_ID = 'dsh-files-workbench/config-highlight'
    const CONFIG_PREVIEW_ROOT_ATTR = 'data-files-workbench-config'
    const CONFIG_PREVIEW_STATE_ATTR = 'data-files-workbench-config-state'
    const CONFIG_PREVIEW_LANG_ATTR = 'data-files-workbench-config-lang'

    /* Compound suffixes the host registry can match without a filename
     * wildcard. `.env` itself stays with the host's native dotenv preview.
     * Bare `example` is never listed: `config.example` stays plain text. */
    const CONFIG_PREVIEW_ENV_SUFFIXES = [
      'env.example', 'env.sample', 'env.template', 'env.dist',
      'env.local', 'env.development', 'env.production', 'env.testing',
      'env.staging', 'env.preview', 'env.prod', 'env.dev', 'env.test',
      'env.ci', 'env.defaults', 'env.default', 'env.override', 'env.vault',
      'env.secret', 'env.backup', 'env.bak', 'env.old',
      'env.development.local', 'env.production.local', 'env.test.local',
    ]
    /* Ignore files share the gitignore wildcard/negation/directory syntax.
     * These suffixes are safe to claim: each is a conventional, dot-prefixed
     * ignore basename (or the `<Dockerfile>.dockerignore` companion form). */
    const CONFIG_PREVIEW_IGNORE_SUFFIXES = [
      'gitignore', 'dockerignore', 'npmignore', 'eslintignore', 'prettierignore',
      'stylelintignore', 'vscodeignore', 'vercelignore', 'netlifyignore', 'babelignore',
      'slugignore', 'gcloudignore', 'helmignore', 'cfignore',
    ]
    /* `.gitattributes` is not an ignore file: patterns are followed by
     * whitespace-separated attributes, so it gets its own thin tokenizer. */
    const CONFIG_PREVIEW_GITATTRIBUTES_SUFFIXES = ['gitattributes']
    const CONFIG_PREVIEW_RULE_LANGUAGES = {
      ...Object.fromEntries(CONFIG_PREVIEW_IGNORE_SUFFIXES.map(suffix => [suffix, 'gitignore'])),
      ...Object.fromEntries(CONFIG_PREVIEW_GITATTRIBUTES_SUFFIXES.map(suffix => [suffix, 'gitattributes'])),
    }
    const CONFIG_PREVIEW_EXTENSIONS = [
      ...CONFIG_PREVIEW_ENV_SUFFIXES,
      ...CONFIG_PREVIEW_IGNORE_SUFFIXES.flatMap(suffix => [suffix, suffix + '.example']),
      ...CONFIG_PREVIEW_GITATTRIBUTES_SUFFIXES.flatMap(suffix => [suffix, suffix + '.example']),
      'txt',
    ]

    /* The extension table used only for the `.example` re-evaluation pass.
     * `.example` is deliberately absent. Filename rules (`.env`, `.env.*`,
     * `.gitignore`, `Makefile`) run before this table. */
    const CONFIG_PREVIEW_EXTENSION_LANGUAGES = {
      env: 'dotenv',
      ...CONFIG_PREVIEW_RULE_LANGUAGES,
      json: 'json', jsonc: 'jsonc', json5: 'json5',
      yaml: 'yaml', yml: 'yaml',
      toml: 'toml', ini: 'ini', conf: 'ini', cfg: 'ini', properties: 'ini',
      md: 'markdown', markdown: 'markdown',
      js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
      ts: 'typescript', tsx: 'typescript', mts: 'typescript', cts: 'typescript',
      py: 'python', rb: 'ruby', php: 'php', go: 'go', rs: 'rust', java: 'java',
      c: 'c', h: 'c', cc: 'cpp', cpp: 'cpp', hpp: 'cpp',
      cs: 'csharp', kt: 'kotlin', swift: 'swift',
      sh: 'shellscript', bash: 'shellscript', zsh: 'shellscript',
      html: 'html', htm: 'html', css: 'css', scss: 'scss', less: 'less',
      sql: 'sql', xml: 'xml', svg: 'xml', vue: 'vue', svelte: 'svelte',
      lua: 'lua', dart: 'dart', scala: 'scala', r: 'r', jl: 'julia',
      mk: 'make', cmake: 'cmake', tf: 'hcl', tfvars: 'hcl', hcl: 'hcl',
      nix: 'nix', proto: 'proto', graphql: 'graphql', gql: 'graphql',
      tex: 'latex', diff: 'diff', patch: 'diff', log: 'log', csv: 'csv',
      http: 'http', fish: 'fish', ps1: 'powershell', bat: 'bat', cmd: 'bat',
    }

    /** Language of one lowercase basename from filename/extension rules. */
    function configPreviewBaseLanguage(name) {
      if (name === '.env' || name.startsWith('.env.')) return 'dotenv'
      if (name === '.gitignore') return 'gitignore'
      if (name === 'makefile') return 'make'
      const textLanguage = configPreviewTextLanguageOf(name)
      if (textLanguage !== '') return textLanguage
      const dot = name.lastIndexOf('.')
      if (dot < 0) return ''
      const extension = name.slice(dot + 1)
      if (extension === '' || extension === 'example') return ''
      return Object.prototype.hasOwnProperty.call(CONFIG_PREVIEW_EXTENSION_LANGUAGES, extension)
        ? CONFIG_PREVIEW_EXTENSION_LANGUAGES[extension]
        : ''
    }

    /**
     * Filename rules first (`.env`/`.env.*` → dotenv, `.gitignore` → ignore),
     * then a single `.example` strip and re-evaluation. `.example` itself is
     * never a language; `config.example` therefore stays plain text.
     */
    function configPreviewLanguageForPath(path) {
      const name = codeFoldFileName(path)
      if (name === '') return ''
      const direct = configPreviewBaseLanguage(name)
      if (direct !== '') return direct
      if (name.endsWith('.example') && name.length > '.example'.length) {
        const stripped = name.slice(0, -'.example'.length)
        if (stripped !== '' && !stripped.endsWith('.')) return configPreviewBaseLanguage(stripped)
      }
      return ''
    }

    /**
     * The suffixes this fallback may register without stealing a renderer the
     * host or another plugin already claims. A definition with a shorter
     * suffix that also matches our path (for example `example`) wins.
     */
    function configPreviewClaimableExtensions(definitions, ownId = CONFIG_PREVIEW_ID) {
      const claimed = new Set()
      for (const definition of Array.isArray(definitions) ? definitions : []) {
        if (definition === null || typeof definition !== 'object') continue
        if (definition.id === ownId) continue
        if (!Array.isArray(definition.extensions)) continue
        for (const extension of definition.extensions) {
          const normalized = String(extension).toLowerCase().replace(/^\./u, '')
          if (normalized !== '') claimed.add(normalized)
        }
      }
      const claimedList = [...claimed]
      return CONFIG_PREVIEW_EXTENSIONS.filter(extension =>
        !claimedList.some(other => extension === other || extension.endsWith('.' + other)))
    }

    /** Split text into rows without BOM/CR; a trailing newline adds no row. */
    function configPreviewNormalizeLines(text) {
      let source = typeof text === 'string' ? text : ''
      if (source.charCodeAt(0) === 0xFEFF) source = source.slice(1)
      if (source === '') return []
      const lines = source.split('\n').map(line => (line.endsWith('\r') ? line.slice(0, -1) : line))
      if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop()
      return lines
    }

    /** Segment collector that merges adjacent tokens of the same class. */
    function configPreviewSegments() {
      const segments = []
      const push = (text, cls = 'plain') => {
        if (text === '') return
        const last = segments[segments.length - 1]
        if (last !== undefined && last.cls === cls) last.text += text
        else segments.push({ text, cls })
      }
      return { segments, push }
    }

    /** Tokenize the value part of a dotenv line (quotes handled by caller). */
    function configPreviewValueSegments(text, mode, push) {
      const valueClass = mode === 'bare' ? 'value' : 'string'
      let index = 0
      let buffer = ''
      const flush = () => {
        if (buffer !== '') {
          push(buffer, valueClass)
          buffer = ''
        }
      }
      while (index < text.length) {
        const ch = text[index]
        if (mode === 'double' && ch === '\\' && index + 1 < text.length) {
          flush()
          let escape = text.slice(index, index + 2)
          if (text[index + 1] === 'u' && /^[0-9A-Fa-f]{4}$/u.test(text.slice(index + 2, index + 6))) {
            escape = text.slice(index, index + 6)
          }
          push(escape, 'escape')
          index += escape.length
          continue
        }
        if (ch === '$' && (mode === 'double' || mode === 'bare')) {
          const rest = text.slice(index)
          const interpolation = rest.match(/^\$\{[A-Za-z_][A-Za-z0-9_]*\}/u) ?? rest.match(/^\$[A-Za-z_][A-Za-z0-9_]*/u)
          if (interpolation !== null) {
            flush()
            const matched = interpolation[0]
            if (matched.startsWith('${')) {
              push('${', 'keyword')
              push(matched.slice(2, -1), mode === 'bare' ? 'variable' : 'string')
              push('}', 'keyword')
            } else {
              push('$', 'keyword')
              push(matched.slice(1), mode === 'bare' ? 'variable' : 'string')
            }
            index += matched.length
            continue
          }
        }
        buffer += ch
        index += 1
      }
      flush()
    }

    /** One dotenv line: comments, export, key, `=`, value, quotes, escapes. */
    function configPreviewDotenvLine(line) {
      const { segments, push } = configPreviewSegments()
      if (/^\s*#/u.test(line)) {
        push(line, 'comment')
        return segments
      }
      let rest = line
      const leading = rest.match(/^\s+/u)
      if (leading !== null) {
        push(leading[0], 'plain')
        rest = rest.slice(leading[0].length)
      }
      const exported = rest.match(/^export(?=\s|=)/iu)
      if (exported !== null) {
        push(rest.slice(0, 6), 'keyword')
        rest = rest.slice(6)
        const gap = rest.match(/^\s+/u)
        if (gap !== null) {
          push(gap[0], 'plain')
          rest = rest.slice(gap[0].length)
        }
      }
      const equals = rest.indexOf('=')
      if (equals < 0) {
        push(rest, 'plain')
        return segments
      }
      const keyPart = rest.slice(0, equals)
      const key = keyPart.replace(/\s+$/u, '')
      if (key !== '') push(key, 'key')
      if (keyPart.length > key.length) push(keyPart.slice(key.length), 'plain')
      push('=', 'operator')
      let value = rest.slice(equals + 1)
      const valueGap = value.match(/^\s+/u)
      if (valueGap !== null) {
        push(valueGap[0], 'plain')
        value = value.slice(valueGap[0].length)
      }
      if (value === '') return segments
      if (value[0] === '#') {
        push(value, 'comment')
        return segments
      }
      if (value[0] === '"' || value[0] === "'") {
        const quote = value[0]
        let index = 1
        let close = -1
        while (index < value.length) {
          const ch = value[index]
          if (quote === '"' && ch === '\\') {
            index += 2
            continue
          }
          if (ch === quote) {
            close = index
            break
          }
          index += 1
        }
        if (close >= 0) {
          push(quote, 'quote')
          configPreviewValueSegments(value.slice(1, close), quote === '"' ? 'double' : 'single', push)
          push(quote, 'quote')
          const tail = value.slice(close + 1)
          if (tail !== '') {
            const tailGap = tail.match(/^\s+/u)
            if (tailGap !== null) {
              push(tailGap[0], 'plain')
              const tailRest = tail.slice(tailGap[0].length)
              if (tailRest.startsWith('#')) push(tailRest, 'comment')
              else if (tailRest !== '') configPreviewValueSegments(tailRest, 'bare', push)
            } else if (tail.startsWith('#')) {
              push(tail, 'comment')
            } else {
              configPreviewValueSegments(tail, 'bare', push)
            }
          }
          return segments
        }
      }
      let commentAt = -1
      for (let index = 0; index < value.length; index += 1) {
        if (value[index] === '#' && (index === 0 || /\s/u.test(value[index - 1]))) {
          commentAt = index
          break
        }
      }
      const valueText = commentAt >= 0 ? value.slice(0, commentAt) : value
      const commentText = commentAt >= 0 ? value.slice(commentAt) : ''
      const trimmed = valueText.replace(/\s+$/u, '')
      configPreviewValueSegments(trimmed, 'bare', push)
      if (trimmed.length < valueText.length) push(valueText.slice(trimmed.length), 'plain')
      if (commentText !== '') push(commentText, 'comment')
      return segments
    }

    /** One gitignore line: comment, negation, anchor, glob, char class, path. */
    function configPreviewIgnoreLine(line) {
      const { segments, push } = configPreviewSegments()
      if (/^\s*#/u.test(line)) {
        push(line, 'comment')
        return segments
      }
      let rest = line
      const leading = rest.match(/^\s+/u)
      if (leading !== null) {
        push(leading[0], 'plain')
        rest = rest.slice(leading[0].length)
      }
      if (rest === '') return segments
      if (rest[0] === '!') {
        push('!', 'negation')
        rest = rest.slice(1)
      }
      let index = 0
      let buffer = ''
      const flushPath = () => {
        if (buffer !== '') {
          push(buffer, 'path')
          buffer = ''
        }
      }
      while (index < rest.length) {
        const ch = rest[index]
        if (ch === '\\' && index + 1 < rest.length) {
          flushPath()
          push(rest.slice(index, index + 2), 'escape')
          index += 2
          continue
        }
        if (ch === '[') {
          const close = rest.indexOf(']', index + 1)
          if (close > index + 1) {
            flushPath()
            push(rest.slice(index, close + 1), 'charclass')
            index = close + 1
            continue
          }
        }
        if (ch === '*') {
          flushPath()
          if (rest[index + 1] === '*') {
            push('**', 'glob')
            index += 2
          } else {
            push('*', 'glob')
            index += 1
          }
          continue
        }
        if (ch === '?') {
          flushPath()
          push('?', 'glob')
          index += 1
          continue
        }
        if (ch === '/') {
          flushPath()
          if (index === 0) push('/', 'anchor')
          else if (index === rest.length - 1) push('/', 'directory')
          else push('/', 'slash')
          index += 1
          continue
        }
        buffer += ch
        index += 1
      }
      flushPath()
      return segments
    }

    /**
     * One `.gitattributes` line. The first token is a path pattern (possibly
     * quoted); the remaining whitespace-separated tokens are attributes:
     * `attr`, `-attr`, `!attr`, `attr=value`, or a `[attr]macro ...` definition.
     * This is a thin lexical highlight only; Git's matching semantics stay in
     * Git and are not reimplemented here.
     */
    function configPreviewGitAttributesLine(line) {
      const { segments, push } = configPreviewSegments()
      if (/^\s*#/u.test(line)) {
        push(line, 'comment')
        return segments
      }
      let index = 0
      const leading = line.match(/^\s+/u)
      if (leading !== null) {
        push(leading[0], 'plain')
        index = leading[0].length
      }
      if (index >= line.length) return segments

      const pushPattern = text => {
        let at = 0
        while (at < text.length) {
          const ch = text[at]
          if (ch === '\\' && at + 1 < text.length) {
            push(text.slice(at, at + 2), 'escape')
            at += 2
            continue
          }
          if (ch === '[') {
            const close = text.indexOf(']', at + 1)
            if (close > at + 1) {
              push(text.slice(at, close + 1), 'charclass')
              at = close + 1
              continue
            }
          }
          if (ch === '*') {
            const double = text[at + 1] === '*'
            push(double ? '**' : '*', 'glob')
            at += double ? 2 : 1
            continue
          }
          if (ch === '?') {
            push('?', 'glob')
            at += 1
            continue
          }
          if (ch === '/') {
            push('/', at === 0 ? 'anchor' : 'slash')
            at += 1
            continue
          }
          push(ch, 'path')
          at += 1
        }
      }

      if (line[index] === '"') {
        push('"', 'quote')
        index += 1
        const start = index
        while (index < line.length) {
          const ch = line[index]
          if (ch === '\\' && index + 1 < line.length) {
            index += 2
            continue
          }
          if (ch === '"') break
          index += 1
        }
        pushPattern(line.slice(start, index))
        if (line[index] === '"') {
          push('"', 'quote')
          index += 1
        }
      } else if (line.startsWith('[attr]', index)) {
        push('[attr]', 'keyword')
        index += '[attr]'.length
        const start = index
        while (index < line.length && !/\s/u.test(line[index])) index += 1
        if (index > start) push(line.slice(start, index), 'attribute')
      } else {
        const start = index
        while (index < line.length) {
          const ch = line[index]
          if (ch === '\\' && index + 1 < line.length) {
            index += 2
            continue
          }
          if (ch === '[') {
            const close = line.indexOf(']', index + 1)
            if (close > index + 1) {
              index = close + 1
              continue
            }
          }
          if (/\s/u.test(ch)) break
          index += 1
        }
        pushPattern(line.slice(start, index))
      }

      while (index < line.length) {
        const gap = line.slice(index).match(/^\s+/u)
        if (gap !== null) {
          push(gap[0], 'plain')
          index += gap[0].length
          continue
        }
        let end = index
        while (end < line.length && !/\s/u.test(line[end])) end += 1
        const token = line.slice(index, end)
        index = end
        let at = 0
        if (token[at] === '-' || token[at] === '!') {
          push(token[at], token[at] === '!' ? 'negation' : 'operator')
          at += 1
        }
        const equals = token.indexOf('=', at)
        if (equals >= 0) {
          if (equals > at) push(token.slice(at, equals), 'attribute')
          push('=', 'operator')
          if (equals + 1 < token.length) push(token.slice(equals + 1), 'attrvalue')
        } else if (at < token.length) {
          push(token.slice(at), 'attribute')
        } else if (token !== '') {
          push(token, 'plain')
        }
      }
      return segments
    }

    /**
     * Tokenize a whole document into rows. Any tokenizer failure or a mismatch
     * falls back to plain segments for that line (silent plain fallback).
     */
    function configPreviewTokenize(text, language) {
      let lines = []
      try {
        lines = configPreviewNormalizeLines(text)
      } catch (_error) {
        lines = []
      }
      const tokenizeLine = language === 'dotenv'
        ? configPreviewDotenvLine
        : language === 'gitignore'
          ? configPreviewIgnoreLine
          : language === 'gitattributes'
            ? configPreviewGitAttributesLine
            : configPreviewTextLineTokenizer(language)
      return lines.map((line, index) => {
        let segments = []
        if (tokenizeLine !== undefined) {
          try {
            segments = tokenizeLine(line)
          } catch (_error) {
            segments = []
          }
        }
        if (segments.map(segment => segment.text).join('') !== line) {
          segments = line === '' ? [] : [{ text: line, cls: 'plain' }]
        }
        if (segments.length === 0 && line !== '') segments = [{ text: line, cls: 'plain' }]
        return { line: index + 1, text: line, segments }
      })
    }
