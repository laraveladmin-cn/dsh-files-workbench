        /* ------------------------------------------- file operations menu */

        /* DOC-19 shared file/directory menu rows: two host context-menu
         * providers, their icon cells and the fileManagement switch gate.
         * DOC-26 adds Cut/Copy/Paste and the blank-tree/clipboard/drop entry. */
        const FILE_OPS_ICON_FIND = 'dsh-files-workbench/find'
        const FILE_OPS_ICON_REPLACE = 'dsh-files-workbench/replace'
        const FILE_OPS_ICON_RENAME = 'dsh-files-workbench/rename'
        const FILE_OPS_ICON_DELETE = 'dsh-files-workbench/delete'
        const FILE_OPS_ICON_NEW_FILE = 'dsh-files-workbench/new-file'
        const FILE_OPS_ICON_NEW_FOLDER = 'dsh-files-workbench/new-folder'
        const FILE_OPS_ICON_CUT = 'dsh-files-workbench/cut'
        const FILE_OPS_ICON_COPY = 'dsh-files-workbench/copy'
        const FILE_OPS_ICON_PASTE = 'dsh-files-workbench/paste'

        /** Register the shared file/directory menu rows behind the fileManagement switch. */
        function installFileOpsMenu() {
          const disposers = []
          let active = false
          const open = (mode, value, isDirectory) => () => {
            if (getSnapshot().features?.fileManagement === false) return
            openFileOps({
              mode,
              sessionId: value.sessionId,
              path: value.path,
              isDirectory: isDirectory === true,
            })
          }
          const validValue = value => getSnapshot().features?.fileManagement !== false
            && value !== undefined && value !== null
            && typeof value.sessionId === 'string' && value.sessionId !== ''
            && typeof value.path === 'string' && value.path !== ''
          const cutAction = (value, isDirectory) => ({
            id: 'cut',
            label: fileOpsText('cut'),
            icon: { key: FILE_OPS_ICON_CUT },
            failureLabel: fileOpsText('errIo'),
            run: () => {
              fileOpsClipboardSet('cut', {
                sessionId: value.sessionId, path: value.path, isDirectory: isDirectory === true,
              })
            },
          })
          const copyAction = (value, isDirectory) => ({
            id: 'copy',
            label: fileOpsText('copy'),
            icon: { key: FILE_OPS_ICON_COPY },
            failureLabel: fileOpsText('errIo'),
            run: () => {
              fileOpsClipboardSet('copy', {
                sessionId: value.sessionId, path: value.path, isDirectory: isDirectory === true,
              })
            },
          })
          const pasteAction = value => ({
            id: 'paste',
            label: fileOpsText('paste'),
            icon: { key: FILE_OPS_ICON_PASTE },
            failureLabel: fileOpsText('errIo'),
            run: () => fileOpsPasteInto(value.sessionId, fileOpsAbsolutePath(value.sessionId, value.path)),
          })
          /* A multi-selection right-click works on the whole selected set.
           * Only the rows shown in the tree are used; descendants of a
           * selected directory collapse into that directory before actions. */
          const batchSelectionFor = value => {
            if (typeof fileOpsContextBatchEntries !== 'function') return null
            const entries = fileOpsContextBatchEntries(value)
            if (entries.length <= 1) return null
            const normalized = fileOpsSelectionNormalize(entries, {
              platform: fileOpsPlatform(),
              root: fileOpsSessionCwd(value.sessionId),
            })
            return normalized.length > 0 ? normalized : null
          }
          const batchActions = (value, entries) => [
            {
              id: 'cut',
              label: fileOpsText('cutSelection', { count: entries.length }),
              icon: { key: FILE_OPS_ICON_CUT },
              failureLabel: fileOpsText('errIo'),
              run: () => {
                const normalized = fileOpsSelectionActionEntries(entries, value.sessionId)
                if (normalized !== null && normalized.length > 0) {
                  fileOpsClipboardSetMany('cut', value.sessionId, normalized)
                }
              },
            },
            {
              id: 'copy',
              label: fileOpsText('copySelection', { count: entries.length }),
              icon: { key: FILE_OPS_ICON_COPY },
              failureLabel: fileOpsText('errIo'),
              run: () => {
                const normalized = fileOpsSelectionActionEntries(entries, value.sessionId)
                if (normalized !== null && normalized.length > 0) {
                  fileOpsClipboardSetMany('copy', value.sessionId, normalized)
                }
              },
            },
            {
              id: 'delete',
              label: fileOpsText('deleteSelection', { count: entries.length }),
              icon: { key: FILE_OPS_ICON_DELETE },
              danger: true,
              failureLabel: fileOpsText('errIo'),
              run: () => {
                const normalized = fileOpsSelectionActionEntries(entries, value.sessionId)
                if (normalized === null || normalized.length === 0) return
                openFileOps({
                  mode: 'delete',
                  sessionId: value.sessionId,
                  path: normalized[0].path,
                  isDirectory: normalized.length === 1 ? normalized[0].isDirectory === true : false,
                  targets: normalized,
                })
              },
            },
          ]
          const resolveFile = value => {
            if (!validValue(value)) return []
            const batch = batchSelectionFor(value)
            if (batch !== null) return batchActions(value, batch)
            return [
              cutAction(value, false),
              copyAction(value, false),
              {
                id: 'rename',
                label: fileOpsText('rename'),
                icon: { key: FILE_OPS_ICON_RENAME },
                failureLabel: fileOpsText('errIo'),
                run: open('rename', value, false),
              },
              {
                id: 'delete',
                label: fileOpsText('delete'),
                icon: { key: FILE_OPS_ICON_DELETE },
                danger: true,
                failureLabel: fileOpsText('errIo'),
                run: open('delete', value, false),
              },
            ]
          }
          const resolveDirectory = value => {
            if (!validValue(value)) return []
            const batch = batchSelectionFor(value)
            if (batch !== null) return batchActions(value, batch)
            const isRoot = fileOpsIsWorkspaceRoot(value.sessionId, value.path)
            const actions = [
              {
                id: 'new-file',
                label: fileOpsText('newFile'),
                icon: { key: FILE_OPS_ICON_NEW_FILE },
                failureLabel: fileOpsText('errIo'),
                run: open('newFile', value, true),
              },
              {
                id: 'new-folder',
                label: fileOpsText('newFolder'),
                icon: { key: FILE_OPS_ICON_NEW_FOLDER },
                failureLabel: fileOpsText('errIo'),
                run: open('newFolder', value, true),
              },
            ]
            if (fileOpsClipboardFor(value.sessionId) !== null) actions.push(pasteAction(value))
            actions.push(
              {
                id: 'find-in-files',
                label: fileOpsText('findInFiles'),
                icon: { key: FILE_OPS_ICON_FIND },
                failureLabel: fileOpsText('errIo'),
                run: open('find', value, true),
              },
              {
                id: 'replace-in-files',
                label: fileOpsText('replaceInFiles'),
                icon: { key: FILE_OPS_ICON_REPLACE },
                failureLabel: fileOpsText('errIo'),
                run: open('replace', value, true),
              },
            )
            /* The root cannot be renamed, deleted, moved or copied as an
             * entry; keep New/Paste/Find/Replace plus the host reveal/path rows. */
            if (!isRoot) {
              actions.push(
                cutAction(value, true),
                copyAction(value, true),
                {
                  id: 'rename',
                  label: fileOpsText('rename'),
                  icon: { key: FILE_OPS_ICON_RENAME },
                  failureLabel: fileOpsText('errIo'),
                  run: open('rename', value, true),
                },
                {
                  id: 'delete',
                  label: fileOpsText('delete'),
                  icon: { key: FILE_OPS_ICON_DELETE },
                  danger: true,
                  failureLabel: fileOpsText('errIo'),
                  run: open('delete', value, true),
                },
              )
            }
            return actions
          }
          const register = () => {
            try {
              disposers.push(ctx.contextMenus.register({
                id: 'dsh-files-workbench/file-manage',
                target: 'file',
                order: 250,
                resolve: resolveFile,
              }))
              disposers.push(ctx.contextMenus.register({
                id: 'dsh-files-workbench/directory-manage',
                target: 'directory',
                order: 250,
                resolve: resolveDirectory,
              }))
              const iconEffect = ctx.slots.inject('contextMenu.icon', () => [
                ctx.slots.register({ name: 'contextMenu.icon', key: FILE_OPS_ICON_FIND }, () => h(IconSearch, { size: 14 })),
                ctx.slots.register({ name: 'contextMenu.icon', key: FILE_OPS_ICON_REPLACE }, () => h(IconReplace, { size: 14 })),
                ctx.slots.register({ name: 'contextMenu.icon', key: FILE_OPS_ICON_RENAME }, () => h(IconManage, { size: 14 })),
                ctx.slots.register({ name: 'contextMenu.icon', key: FILE_OPS_ICON_DELETE }, () => h(IconTrash, { size: 14 })),
                ctx.slots.register({ name: 'contextMenu.icon', key: FILE_OPS_ICON_NEW_FILE }, () => h(IconFilePlus, { size: 14 })),
                ctx.slots.register({ name: 'contextMenu.icon', key: FILE_OPS_ICON_NEW_FOLDER }, () => h(IconFolderPlus, { size: 14 })),
                ctx.slots.register({ name: 'contextMenu.icon', key: FILE_OPS_ICON_CUT }, () => h(IconCut, { size: 14 })),
                ctx.slots.register({ name: 'contextMenu.icon', key: FILE_OPS_ICON_COPY }, () => h(IconCopy, { size: 14 })),
                ctx.slots.register({ name: 'contextMenu.icon', key: FILE_OPS_ICON_PASTE }, () => h(IconPaste, { size: 14 })),
              ])
              if (typeof iconEffect === 'function') disposers.push(iconEffect)
            } catch (_error) {
              /* The menu service is optional; the feature stays callable elsewhere. */
            }
            disposers.push(installFileOpsTreeEvents())
          }
          const dispose = () => {
            for (const release of disposers.splice(0).reverse()) {
              try { release() } catch (_error) { /* already disposed */ }
            }
          }
          const sync = () => {
            const want = getSnapshot().features?.fileManagement !== false
            if (want === active) return
            active = want
            if (want) register()
            else dispose()
          }
          const off = subscribe(sync)
          sync()
          return () => {
            off()
            dispose()
          }
        }
