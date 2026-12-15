        /* ------------------------------------------- file operations menu */

        /* DOC-19 shared file/directory menu rows: two host context-menu
         * providers, their four icon cells and the fileManagement switch gate. */
        const FILE_OPS_ICON_FIND = 'dsh-files-workbench/find'
        const FILE_OPS_ICON_REPLACE = 'dsh-files-workbench/replace'
        const FILE_OPS_ICON_RENAME = 'dsh-files-workbench/rename'
        const FILE_OPS_ICON_DELETE = 'dsh-files-workbench/delete'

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
          const resolveFile = value => {
            if (getSnapshot().features?.fileManagement === false) return []
            if (value === undefined || value === null) return []
            if (typeof value.sessionId !== 'string' || value.sessionId === '') return []
            if (typeof value.path !== 'string' || value.path === '') return []
            return [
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
            if (getSnapshot().features?.fileManagement === false) return []
            if (value === undefined || value === null) return []
            if (typeof value.sessionId !== 'string' || value.sessionId === '') return []
            if (typeof value.path !== 'string' || value.path === '') return []
            return [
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
            ]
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
              ])
              if (typeof iconEffect === 'function') disposers.push(iconEffect)
            } catch (_error) {
              /* The menu service is optional; the feature stays callable elsewhere. */
            }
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
