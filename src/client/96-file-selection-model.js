        /* --------------------------------------- file selection rules */

        /* DOC-38 pure file-tree selection rules. Selection highlighting keeps
         * every visible row the reader picked; clipboard/delete operations
         * normalize that set so a selected folder subsumes its descendants and
         * no duplicate or workspace-root entry reaches a destructive action. */
        const FILE_OPS_MAX_BATCH_ITEMS = 100

        function fileOpsSelectionKey(entry, platform) {
          const path = entry !== null && entry !== undefined && typeof entry.path === 'string' ? entry.path : ''
          return path === '' ? '' : fileOpsPathKey(path, platform)
        }

        /** Whether one selected entry already contains a path. */
        function fileOpsSelectionHas(entries, target, platform) {
          if (!Array.isArray(entries) || entries.length === 0) return false
          const key = fileOpsSelectionKey(target, platform)
          if (key === '') return false
          return entries.some(entry => fileOpsSelectionKey(entry, platform) === key)
        }

        /** Toggle one entry while preserving the selection's visible order. */
        function fileOpsSelectionToggle(entries, target, platform) {
          const list = Array.isArray(entries) ? entries.slice() : []
          const key = fileOpsSelectionKey(target, platform)
          if (key === '') return list
          const index = list.findIndex(entry => fileOpsSelectionKey(entry, platform) === key)
          if (index >= 0) {
            list.splice(index, 1)
            return list
          }
          list.push(target)
          return list
        }

        /**
         * The visible rows from one anchor to one target, inclusive, in their
         * on-screen order. A missing anchor falls back to the target row only.
         */
        function fileOpsSelectionRange(rows, anchorPath, targetPath, platform) {
          const list = Array.isArray(rows) ? rows : []
          const targetKey = fileOpsPathKey(typeof targetPath === 'string' ? targetPath : '', platform)
          const anchorKey = fileOpsPathKey(typeof anchorPath === 'string' ? anchorPath : '', platform)
          const targetIndex = list.findIndex(entry => fileOpsSelectionKey(entry, platform) === targetKey)
          if (targetIndex < 0) return []
          const anchorIndex = list.findIndex(entry => fileOpsSelectionKey(entry, platform) === anchorKey)
          if (anchorIndex < 0) return [list[targetIndex]]
          return list.slice(Math.min(anchorIndex, targetIndex), Math.max(anchorIndex, targetIndex) + 1)
        }

        /** Keep only selections still present among the rows currently drawn. */
        function fileOpsSelectionPrune(entries, visible, platform) {
          if (!Array.isArray(entries)) return []
          const keys = new Set((Array.isArray(visible) ? visible : [])
            .map(entry => fileOpsSelectionKey(entry, platform))
            .filter(key => key !== ''))
          return entries.filter(entry => keys.has(fileOpsSelectionKey(entry, platform)))
        }

        /**
         * Normalize a multi-entry operation set: remove duplicates and the
         * workspace root, then drop any entry that lives inside another
         * selected directory. Original visible order is retained.
         */
        function fileOpsSelectionNormalize(entries, options) {
          const platform = options !== null && options !== undefined ? options.platform : undefined
          const root = options !== null && options !== undefined && typeof options.root === 'string' ? options.root : ''
          const rootKey = root === '' ? '' : fileOpsPathKey(root, platform)
          const valid = []
          const seen = new Set()
          for (const raw of Array.isArray(entries) ? entries : []) {
            if (raw === null || raw === undefined || typeof raw !== 'object' || typeof raw.path !== 'string') continue
            if (raw.path === '') continue
            const key = fileOpsPathKey(raw.path, platform)
            if (key === '' || seen.has(key) || (rootKey !== '' && key === rootKey)) continue
            seen.add(key)
            valid.push({
              ...raw,
              path: raw.path,
              isDirectory: raw.isDirectory === true,
              name: typeof raw.name === 'string' && raw.name !== '' ? raw.name : fileOpsBasename(raw.path),
            })
          }
          const directories = valid
            .filter(entry => entry.isDirectory === true)
            .map(entry => fileOpsPathKey(entry.path, platform))
          return valid.filter(entry => {
            const key = fileOpsPathKey(entry.path, platform)
            return !directories.some(directory => directory !== key && key.startsWith(directory + '/'))
          })
        }

        /** Escape an arbitrary attribute value for a CSS double-quoted string. */
        function fileOpsCssAttributeValue(value) {
          const text = typeof value === 'string' ? value : String(value ?? '')
          let output = ''
          for (const character of text) {
            const code = character.codePointAt(0)
            if (character === '\\' || character === '"') output += '\\' + character
            else if (character === '\n') output += '\\a '
            else if (character === '\r') output += '\\d '
            else if (character === '\0') output += '\\fffd '
            else if (code < 0x20 || code === 0x7f) output += '\\' + code.toString(16) + ' '
            else output += character
          }
          return output
        }
