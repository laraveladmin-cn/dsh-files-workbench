    /* ------------------------------------------------- DOC-32 .txt text family */

    /* Pure filename rules and thin tokenizers for the extra text formats in
     * DOC-32 v0.3. They share configPreviewSegments/tokenize with DOC-18 and
     * never read files or host state. Compound/known names only: general
     * `.txt` is line-numbered plain text. */

    const CONFIG_TEXT_REQUIREMENTS_FAMILY = /(^|[-_.])(requirements|constraints)([-_.]|$)/u
    const CONFIG_TEXT_SPECIAL_NAMES = new Map([
      ['robots.txt', 'robots'],
      ['cmakelists.txt', 'cmake'],
      ['conanfile.txt', 'conan'],
      ['ads.txt', 'ads'],
      ['app-ads.txt', 'ads'],
      ['security.txt', 'security'],
      ['llms.txt', 'llms'],
      ['humans.txt', 'humans'],
      ['sitemap.txt', 'sitemap'],
    ])
    const CONFIG_TEXT_ROBOTS_DIRECTIVES = new Set([
      'user-agent', 'disallow', 'allow', 'sitemap', 'crawl-delay', 'clean-param',
      'host', 'request-rate', 'visit-time', 'noindex', 'content-signal',
    ])
    const CONFIG_TEXT_CMAKE_CONTROLS = new Set([
      'if', 'elseif', 'else', 'endif', 'foreach', 'endforeach', 'while', 'endwhile',
      'function', 'endfunction', 'macro', 'endmacro', 'include', 'return', 'break', 'continue',
    ])
    const CONFIG_TEXT_CMAKE_CONSTANTS = new Set(['true', 'false', 'on', 'off', 'yes', 'no', 'and', 'or', 'not'])
    const CONFIG_TEXT_SECURITY_FIELDS = new Set([
      'contact', 'expires', 'encryption', 'acknowledgments', 'preferred-languages',
      'canonical', 'policy', 'hiring', 'csaf',
    ])
    const CONFIG_TEXT_HUMANS_FIELDS = new Set([
      'chef', 'contact', 'twitter', 'site', 'location', 'from', 'thanks', 'team', 'component',
      'github', 'email', 'facebook', 'instagram', 'linkedin', 'youtube', 'mastodon', 'bluesky',
    ])

    /** Language id of one lowercased basename for the DOC-32 text family. */
    function configPreviewTextLanguageOf(name) {
      if (typeof name !== 'string' || !name.endsWith('.txt')) return ''
      const special = CONFIG_TEXT_SPECIAL_NAMES.get(name)
      if (special !== undefined) return special
      const stem = name.slice(0, -4)
      return CONFIG_TEXT_REQUIREMENTS_FAMILY.test(stem) ? 'requirements' : 'text'
    }

    /** Thin line tokenizer selected for a DOC-32 language, or undefined for plain text. */
    function configPreviewTextLineTokenizer(language) {
      switch (language) {
        case 'requirements': return configPreviewRequirementsLine
        case 'robots': return configPreviewRobotsLine
        case 'cmake': return configPreviewCmakeLine
        case 'conan': return configPreviewConanLine
        case 'ads': return configPreviewAdsLine
        case 'security': return configPreviewSecurityLine
        case 'llms': return configPreviewLlmsLine
        case 'humans': return configPreviewHumansLine
        case 'sitemap': return configPreviewSitemapLine
        default: return undefined
      }
    }

    function configPreviewRequirementsLine(line) {
      const { segments, push } = configPreviewSegments()
      let index = 0
      const length = line.length
      const space = ch => /\s/u.test(ch)
      while (index < length) {
        const ch = line[index]
        if (space(ch)) {
          let end = index + 1
          while (end < length && space(line[end])) end += 1
          push(line.slice(index, end), 'plain')
          index = end
          continue
        }
        if (ch === '#') {
          push(line.slice(index), 'comment')
          break
        }
        if (ch === '-' && index + 1 < length
          && (/[A-Za-z]/u.test(line[index + 1]) || (line[index + 1] === '-' && index + 2 < length && /[A-Za-z]/u.test(line[index + 2])))) {
          let end = index + 1
          while (end < length && !space(line[end]) && !/[=,;]/u.test(line[end])) end += 1
          push(line.slice(index, end), 'keyword')
          index = end
          continue
        }
        if (/^(?:git\+|hg\+|svn\+|bzr\+|https?:\/\/|file:|\.{1,2}\/|\/)/u.test(line.slice(index))) {
          let end = index
          while (end < length && !space(line[end])) end += 1
          push(line.slice(index, end), 'string')
          index = end
          continue
        }
        if (ch === '[') {
          const close = line.indexOf(']', index + 1)
          if (close > index) {
            push(line.slice(index, close + 1), 'attribute')
            index = close + 1
            continue
          }
        }
        if (ch === ',' || ch === ';') {
          push(ch, 'punctuation')
          index += 1
          continue
        }
        if ('=!~<>'.includes(ch)) {
          let end = index + 1
          while (end < length && /[=~<>]/u.test(line[end])) end += 1
          const op = line.slice(index, end)
          if (['=', '==', '===', '!=', '~=', '<=', '>=', '<', '>'].includes(op)) {
            push(op, 'operator')
            index = end
            continue
          }
          push(line.slice(index, index + 1), 'plain')
          index += 1
          continue
        }
        if (ch === '"' || ch === "'") {
          let end = index + 1
          while (end < length) {
            if (line[end] === '\\') { end += 2; continue }
            if (line[end] === ch) { end += 1; break }
            end += 1
          }
          push(line.slice(index, end), 'string')
          index = end
          continue
        }
        let end = index
        while (end < length && !/[\s[\],;=!~<>"'#]/u.test(line[end])) end += 1
        if (end === index) {
          push(line[index], 'plain')
          index += 1
          continue
        }
        const token = line.slice(index, end)
        if (/^[vV]?\d+(?:\.\d+)*(?:[A-Za-z0-9_.+-]*)?$/u.test(token) || token === '*') push(token, 'constant')
        else push(token, 'name')
        index = end
      }
      return segments
    }

    function configPreviewRobotsValue(text, push) {
      let index = 0
      while (index < text.length) {
        if (/\s/u.test(text[index])) {
          let end = index + 1
          while (end < text.length && /\s/u.test(text[end])) end += 1
          push(text.slice(index, end), 'plain')
          index = end
          continue
        }
        if (text[index] === '#') {
          push(text.slice(index), 'comment')
          return
        }
        const matched = text.slice(index).match(/^(?:https?:\/\/[^\s#]+|\/[^\s#]*|\*+|\$+|[^\s#]+)/u)
        if (matched === null) {
          push(text[index], 'plain')
          index += 1
          continue
        }
        const token = matched[0]
        if (/^https?:\/\//u.test(token)) push(token, 'string')
        else if (token.startsWith('/')) push(token, 'path')
        else if (/^[*$]+$/u.test(token)) push(token, 'keyword')
        else if (/^\d+$/u.test(token)) push(token, 'constant')
        else push(token, 'value')
        index += token.length
      }
    }

    function configPreviewRobotsLine(line) {
      const { segments, push } = configPreviewSegments()
      const leading = line.match(/^\s*/u)[0]
      if (leading !== '') push(leading, 'plain')
      const rest = line.slice(leading.length)
      if (rest === '') return segments
      if (rest.startsWith('#')) {
        push(rest, 'comment')
        return segments
      }
      const matched = rest.match(/^([A-Za-z][A-Za-z0-9-]*)(\s*):(.*)$/u)
      if (matched === null) {
        push(rest, 'plain')
        return segments
      }
      const known = CONFIG_TEXT_ROBOTS_DIRECTIVES.has(matched[1].toLowerCase())
      push(matched[1], known ? 'keyword' : 'plain')
      if (matched[2] !== '') push(matched[2], 'plain')
      push(':', 'punctuation')
      configPreviewRobotsValue(matched[3], push)
      return segments
    }

    function configPreviewCmakeLine(line) {
      const { segments, push } = configPreviewSegments()
      let index = 0
      const length = line.length
      while (index < length) {
        const ch = line[index]
        if (/\s/u.test(ch)) {
          let end = index + 1
          while (end < length && /\s/u.test(line[end])) end += 1
          push(line.slice(index, end), 'plain')
          index = end
          continue
        }
        if (ch === '#') {
          push(line.slice(index), 'comment')
          break
        }
        if (ch === '"') {
          let end = index + 1
          while (end < length) {
            if (line[end] === '\\') { end += 2; continue }
            if (line[end] === '"') { end += 1; break }
            end += 1
          }
          push(line.slice(index, end), 'string')
          index = end
          continue
        }
        if (ch === '$') {
          const variable = line.slice(index).match(/^(?:\$\{[^}]+\}|\$ENV\{[^}]+\}|\$<[^>]*>)/u)
          if (variable !== null) {
            push(variable[0], 'variable')
            index += variable[0].length
            continue
          }
        }
        if ('()[]{}'.includes(ch)) {
          push(ch, 'punctuation')
          index += 1
          continue
        }
        const command = line.slice(index).match(/^[A-Za-z_][A-Za-z0-9_-]*(?=\s*\()/u)
        if (command !== null) {
          push(command[0], CONFIG_TEXT_CMAKE_CONTROLS.has(command[0].toLowerCase()) ? 'keyword' : 'function')
          index += command[0].length
          continue
        }
        const number = line.slice(index).match(/^-?\d+(?:\.\d+)?(?=$|[^\w.])/u)
        if (number !== null) {
          push(number[0], 'constant')
          index += number[0].length
          continue
        }
        const word = line.slice(index).match(/^[A-Za-z_][A-Za-z0-9_-]*/u)
        if (word !== null) {
          push(word[0], CONFIG_TEXT_CMAKE_CONSTANTS.has(word[0].toLowerCase()) ? 'constant' : 'plain')
          index += word[0].length
          continue
        }
        push(ch, 'plain')
        index += 1
      }
      return segments
    }

    function configPreviewConanLine(line) {
      const { segments, push } = configPreviewSegments()
      const section = line.match(/^(\s*)\[([^\]]+)\](\s*)$/u)
      if (section !== null) {
        if (section[1] !== '') push(section[1], 'plain')
        push('[', 'punctuation')
        push(section[2], 'section')
        push(']', 'punctuation')
        if (section[3] !== '') push(section[3], 'plain')
        return segments
      }
      let index = 0
      const length = line.length
      while (index < length) {
        const ch = line[index]
        if (/\s/u.test(ch)) {
          let end = index + 1
          while (end < length && /\s/u.test(line[end])) end += 1
          push(line.slice(index, end), 'plain')
          index = end
          continue
        }
        if (ch === '#') {
          push(line.slice(index), 'comment')
          break
        }
        if (ch === '[' || ch === ']' || ch === ',' || ch === '=') {
          push(ch, 'punctuation')
          index += 1
          continue
        }
        if (ch === '"' || ch === "'") {
          let end = index + 1
          while (end < length) {
            if (line[end] === '\\') { end += 2; continue }
            if (line[end] === ch) { end += 1; break }
            end += 1
          }
          push(line.slice(index, end), 'string')
          index = end
          continue
        }
        let end = index
        while (end < length && !/[\s[\],=#]/u.test(line[end])) end += 1
        if (end === index) { push(ch, 'plain'); index += 1; continue }
        const token = line.slice(index, end)
        if (token === 'True' || token === 'False') push(token, 'constant')
        else if (token.includes('/')) push(token, 'name')
        else push(token, 'value')
        index = end
      }
      return segments
    }

    function configPreviewAdsFieldClass(field, part) {
      const value = part.trim()
      if (value === '') return 'plain'
      if (field === 0) return 'name'
      if (field === 1) return 'constant'
      if (field === 2) return /^(?:DIRECT|RESELLER)$/iu.test(value) ? 'keyword' : 'value'
      if (field === 3) return 'string'
      return 'plain'
    }

    function configPreviewAdsLine(line) {
      const { segments, push } = configPreviewSegments()
      const leading = line.match(/^\s*/u)[0]
      if (leading !== '') push(leading, 'plain')
      const rest = line.slice(leading.length)
      if (rest === '') return segments
      if (rest.startsWith('#')) { push(rest, 'comment'); return segments }
      const commentAt = rest.indexOf('#')
      const body = commentAt >= 0 ? rest.slice(0, commentAt) : rest
      const comment = commentAt >= 0 ? rest.slice(commentAt) : ''
      const assigned = body.match(/^([A-Za-z][A-Za-z0-9_-]*)(\s*)=(.*)$/u)
      if (assigned !== null) {
        push(assigned[1], 'attribute')
        push(assigned[2], 'plain')
        push('=', 'operator')
        if (assigned[3] !== '') push(assigned[3], 'value')
        if (comment !== '') push(comment, 'comment')
        return segments
      }
      let index = 0
      let field = 0
      while (index <= body.length) {
        let end = index
        while (end < body.length && body[end] !== ',') end += 1
        const part = body.slice(index, end)
        if (part !== '') push(part, configPreviewAdsFieldClass(field, part))
        if (end >= body.length) break
        push(',', 'punctuation')
        index = end + 1
        field += 1
        if (index === body.length) { push('', 'plain'); break }
      }
      if (comment !== '') push(comment, 'comment')
      return segments
    }

    function configPreviewSecurityValue(text, push) {
      const leading = text.match(/^\s*/u)[0]
      if (leading !== '') push(leading, 'plain')
      let rest = text.slice(leading.length)
      let comment = ''
      const commentAt = rest.search(/\s#/u)
      if (rest.startsWith('#')) { push(rest, 'comment'); return }
      if (commentAt >= 0) {
        comment = rest.slice(commentAt)
        rest = rest.slice(0, commentAt)
      }
      if (rest !== '') {
        if (/^(?:https?:\/\/|mailto:)/iu.test(rest)) push(rest, 'string')
        else if (/^\d{4}-\d{2}-\d{2}(?:[T ][0-9:.+\-Zz]+)?$/u.test(rest)) push(rest, 'constant')
        else push(rest, 'value')
      }
      if (comment !== '') push(comment, 'comment')
    }

    function configPreviewSecurityLine(line) {
      const { segments, push } = configPreviewSegments()
      const leading = line.match(/^\s*/u)[0]
      const rest = line.slice(leading.length)
      if (rest === '') return segments
      if (rest.startsWith('#')) { push(line, 'comment'); return segments }
      const matched = rest.match(/^([A-Za-z][A-Za-z0-9-]*)(\s*):(.*)$/u)
      if (matched === null) {
        if (leading !== '') push(leading, 'plain')
        push(rest, 'plain')
        return segments
      }
      if (leading !== '') push(leading, 'plain')
      push(matched[1], CONFIG_TEXT_SECURITY_FIELDS.has(matched[1].toLowerCase()) ? 'keyword' : 'plain')
      if (matched[2] !== '') push(matched[2], 'plain')
      push(':', 'punctuation')
      configPreviewSecurityValue(matched[3], push)
      return segments
    }

    function configPreviewPushMarkdownLinks(text, push, baseClass) {
      const linkPattern = /\[([^\]]*)\]\(([^)]*)\)/gu
      let last = 0
      let matched = linkPattern.exec(text)
      while (matched !== null) {
        if (matched.index > last) push(text.slice(last, matched.index), baseClass)
        push('[', 'punctuation')
        push(matched[1], 'string')
        push('](', 'punctuation')
        push(matched[2], 'link')
        push(')', 'punctuation')
        last = linkPattern.lastIndex
        matched = linkPattern.exec(text)
      }
      if (last < text.length) push(text.slice(last), baseClass)
    }

    function configPreviewLlmsLine(line) {
      const { segments, push } = configPreviewSegments()
      const heading = line.match(/^(\s*)(#{1,6})(\s+)(.*)$/u)
      if (heading !== null) {
        if (heading[1] !== '') push(heading[1], 'plain')
        push(heading[2], 'keyword')
        push(heading[3], 'plain')
        configPreviewPushMarkdownLinks(heading[4], push, 'keyword')
        return segments
      }
      const base = line.match(/^(\s*)(Base URL)(\s*):(.*)$/iu)
      if (base !== null) {
        if (base[1] !== '') push(base[1], 'plain')
        push(base[2], 'keyword')
        if (base[3] !== '') push(base[3], 'plain')
        push(':', 'punctuation')
        push(base[4], 'link')
        return segments
      }
      const quote = line.match(/^(\s*)(>\s?)(.*)$/u)
      if (quote !== null) {
        if (quote[1] !== '') push(quote[1], 'plain')
        push(quote[2], 'punctuation')
        configPreviewPushMarkdownLinks(quote[3], push, 'plain')
        return segments
      }
      const list = line.match(/^(\s*)([-*+]\s+)(.*)$/u)
      if (list !== null) {
        if (list[1] !== '') push(list[1], 'plain')
        push(list[2], 'punctuation')
        configPreviewPushMarkdownLinks(list[3], push, 'plain')
        return segments
      }
      configPreviewPushMarkdownLinks(line, push, 'plain')
      return segments
    }

    function configPreviewHumansValue(text, push) {
      const leading = text.match(/^\s*/u)[0]
      const trailing = text.match(/\s*$/u)[0]
      const value = text.slice(leading.length, text.length - trailing.length)
      if (leading !== '') push(leading, 'plain')
      if (value !== '') {
        if (/^https?:\/\//iu.test(value)) push(value, 'string')
        else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value)) push(value, 'string')
        else push(value, 'value')
      }
      if (trailing !== '') push(trailing, 'plain')
    }

    function configPreviewHumansLine(line) {
      const { segments, push } = configPreviewSegments()
      const trimmed = line.trim()
      if (trimmed === '') {
        if (line !== '') push(line, 'plain')
        return segments
      }
      if (trimmed.startsWith('/*') || trimmed.startsWith('//') || trimmed.startsWith('#')) {
        push(line, 'comment')
        return segments
      }
      const matched = line.match(/^(\s*)([A-Za-z][A-Za-z ]{0,39})(\s*):(.*)$/u)
      if (matched === null) {
        push(line, 'plain')
        return segments
      }
      if (matched[1] !== '') push(matched[1], 'plain')
      const label = matched[2].trim().toLowerCase()
      push(matched[2], CONFIG_TEXT_HUMANS_FIELDS.has(label) ? 'keyword' : 'plain')
      if (matched[3] !== '') push(matched[3], 'plain')
      push(':', 'punctuation')
      configPreviewHumansValue(matched[4], push)
      return segments
    }

    function configPreviewSitemapLine(line) {
      const { segments, push } = configPreviewSegments()
      const leading = line.match(/^\s*/u)[0]
      const trimmed = line.trim()
      if (trimmed === '') {
        if (line !== '') push(line, 'plain')
        return segments
      }
      if (/^https?:\/\//iu.test(trimmed)) {
        if (leading !== '') push(leading, 'plain')
        push(trimmed, 'string')
        const trailing = line.slice(leading.length + trimmed.length)
        if (trailing !== '') push(trailing, 'plain')
        return segments
      }
      push(line, 'plain')
      return segments
    }
