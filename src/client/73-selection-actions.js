        /* -------------------------------------------------- selection actions */

        /* The preview's right-click menu and the grouped header control. Both
         * read the reader's text selection from the host's preview DOM and hand
         * a formatted code quote to a conversation composer through the host's
         * public services (`ctx.contextMenus`, `ctx.sessions`,
         * `ctx.uiWorkspace`, `ctx.conversation`). Nothing here writes a host
         * node: the menu, the icons and the floating surfaces are the host's
         * own slots, and the only DOM work is reading selection geometry. */

        /** How long "add to conversation" waits for a composer to mount. */
        const NAV_CHAT_WAIT_MS = 4000
        /** Icon keys the plugin registers on the host's `contextMenu.icon` slot. */
        const NAV_ICON_COPY = 'dsh-files-workbench/copy'
        const NAV_ICON_CHAT = 'dsh-files-workbench/chat'
        /** Fence languages for the common previewed code types. */
        const NAV_FENCE_LANGUAGES = {
          js: 'js', mjs: 'js', cjs: 'js', jsx: 'jsx', ts: 'ts', tsx: 'tsx', mts: 'ts', cts: 'ts',
          vue: 'vue', php: 'php', py: 'python', rb: 'ruby', go: 'go', rs: 'rust', java: 'java',
          kt: 'kotlin', cs: 'csharp', swift: 'swift', c: 'c', h: 'c', cpp: 'cpp', hpp: 'cpp',
          html: 'html', htm: 'html', css: 'css', scss: 'scss', sass: 'sass', less: 'less',
          styl: 'stylus', json: 'json', md: 'markdown', sh: 'bash', zsh: 'bash', yml: 'yaml',
          yaml: 'yaml', sql: 'sql', xml: 'xml', toml: 'toml', txt: 'text',
        }
        /** The message shown when a menu action cannot reach a composer. */
        function navChatFailure() {
          const text = navMenuText('chatFailed')
          try {
            ctx.contextMenus.notify(text, false)
          } catch (_error) {
            navShowToast(text)
          }
        }
        /** The markdown fence language for one path. */
        function navFenceLanguage(path) {
          const name = typeof path === 'string' ? path : ''
          const dot = name.lastIndexOf('.')
          const extension = dot < 0 ? '' : name.slice(dot + 1).toLowerCase()
          return NAV_FENCE_LANGUAGES[extension] ?? extension
        }
        /**
         * A quote for one selection. Source text (the code and plain previews)
         * carries the 1-based line/column range; rendered previews (Markdown,
         * PDF and Office) have no source-line anchors, so their quote carries
         * the file path and, for PDF/Office, the page range instead.
         */
        function navSelectionQuote(value) {
          const code = typeof value.text === 'string' ? value.text : ''
          const name = value.path.slice(value.path.lastIndexOf('/') + 1)
          if (value.textOnly === true) {
            const pages = typeof value.pages === 'string' && value.pages !== '' ? value.pages : undefined
            const header = 'File: ' + value.path + '\n' + (pages === undefined ? '' : 'Pages: ' + pages + '\n')
            return {
              text: header + code,
              summary: {
                label: pages === undefined ? name : name + ' · ' + pages,
                title: value.path,
                detail: pages === undefined ? '' : pages,
                body: code,
              },
            }
          }
          const range = value.startLine + ':' + value.startColumn + '-' + value.endLine + ':' + value.endColumn
          let longest = 0
          for (const match of code.matchAll(/`+/g)) longest = Math.max(longest, match[0].length)
          const fence = '`'.repeat(Math.max(3, longest + 1))
          const header = 'File: ' + value.path + '\nRange: ' + range + '\n'
          const text = header + fence + navFenceLanguage(value.path) + '\n' + code + '\n' + fence
          return {
            text,
            summary: { label: name + ' ' + range, title: value.path, detail: range, body: code },
          }
        }
        /** A quote for a file that has no text selection (header action). */
        function navFileQuote(value) {
          const name = value.path.slice(value.path.lastIndexOf('/') + 1)
          return { text: 'File: ' + value.path, summary: { label: name, title: value.path, body: '' } }
        }

        /** The code/plain-text rows of one preview body, in source order. */
        function navPreviewRows(body) {
          const plain = body.matches(NAV_PLAIN_BODY)
          const rows = plain ? body.querySelectorAll('[data-textpreview-line]') : body.querySelectorAll('pre .line')
          return Array.from(rows)
        }
        /** The 1-based source line of one plain row. */
        function navPlainRowLine(row, index) {
          const value = Number(row.getAttribute('data-textpreview-line'))
          return Number.isFinite(value) && value > 0 ? value : index + 1
        }
        /** One selection boundary mapped onto its preview row. */
        function navSelectionBoundary(rows, plain, node, offset) {
          const element = node !== null && node !== undefined && node.nodeType === 3 ? node.parentElement : node
          if (element === null || element === undefined) return undefined
          let index = -1
          for (let step = 0; step < rows.length; step += 1) {
            if (rows[step].contains(element)) {
              index = step
              break
            }
          }
          if (index < 0) return undefined
          const row = rows[index]
          const text = row.textContent === null ? '' : row.textContent
          let column = 0
          try {
            const range = document.createRange()
            range.setStart(row, 0)
            range.setEnd(node, offset)
            column = range.toString().length
          } catch (_error) {
            column = 0
          }
          const clamped = Math.max(0, Math.min(column, text.length))
          const line = plain ? navPlainRowLine(row, index) : index + 1
          return { index, line, column: clamped, text, row }
        }
        /**
         * The 1-based page range one PDF/Office selection covers, when both
         * corners sit inside the pdf.js text layer's page wrappers.
         */
        function navPdfPagesOf(range) {
          const pageOf = node => {
            const element = node !== null && node !== undefined && node.nodeType === 3 ? node.parentElement : node
            if (!(element instanceof Element)) return undefined
            const page = element.closest(NAV_PDF_PAGE)
            if (page === null || page === undefined) return undefined
            const value = Number(page.getAttribute('data-pdf-page'))
            return Number.isFinite(value) && value > 0 ? value : undefined
          }
          const start = pageOf(range.startContainer)
          if (start === undefined) return undefined
          const end = pageOf(range.endContainer) ?? start
          return start === end ? String(start) : start + '-' + end
        }

        /** The text one selection covers, assembled from its row texts. */
        function navSelectionText(start, end, text) {
          if (start.index === end.index) return start.text.slice(start.column, end.column)
          const lines = [start.text.slice(start.column)]
          for (let step = start.index + 1; step < end.index; step += 1) lines.push(text[step])
          lines.push(end.text.slice(0, end.column))
          return lines.join('\n')
        }

        /** The tab owning one preview node, with its address and session. */
        function navPreviewTabOf(node) {
          const element = node !== null && node !== undefined && node.nodeType === 3 ? node.parentElement : node
          if (!(element instanceof Element)) return undefined
          const tabNode = element.closest(NAV_TAB)
          if (tabNode === null || tabNode === undefined) return undefined
          const tabId = tabNode.getAttribute('data-sidebar-right-tab')
          if (typeof tabId !== 'string' || tabId === '') return undefined
          const tab = ctx.sidebarRight.openTabs.getSnapshot().find(entry => entry.tabId === tabId)
          if (tab === undefined || tab === null) return undefined
          const address = tab.contentId
          if (typeof address !== 'string' || !address.startsWith(FILE_PREFIX + 'session/')) return undefined
          const path = navAddressPathOf(address, FILE_PREFIX)
          if (typeof path !== 'string' || path === '') return undefined
          return { tab, sessionId: tab.sessionId, path }
        }

        /**
         * Read the current preview text selection into a menu target value:
         * the session and file it belongs to, its 1-based line/column corners
         * and the selected text. Absent while the click is outside a preview
         * body or there is no non-empty selection.
         */
        function navSelectionTarget(event) {
          const target = event !== undefined && event !== null ? event.target : undefined
          if (!(target instanceof Element)) return undefined
          const sourceBody = target.closest(NAV_CODE_BODY) ?? target.closest(NAV_PLAIN_BODY)
          const renderedBody = sourceBody === null || sourceBody === undefined
            ? (target.closest(NAV_MARKDOWN_BODY) ?? target.closest(NAV_PDF_BODY))
            : undefined
          const body = sourceBody ?? renderedBody
          if (body === null || body === undefined) return undefined
          const owner = navPreviewTabOf(target)
          if (owner === undefined) return undefined
          const selection = typeof window.getSelection === 'function' ? window.getSelection() : null
          if (selection === null || selection === undefined || selection.rangeCount === 0 || selection.isCollapsed === true) return undefined
          const range = selection.getRangeAt(0)
          if (body.contains(range.startContainer) !== true || body.contains(range.endContainer) !== true) return undefined
          if (sourceBody === null || sourceBody === undefined) {
            const text = typeof selection.toString === 'function' ? selection.toString() : ''
            if (text.trim() === '') return undefined
            const pages = navPdfPagesOf(range)
            return {
              sessionId: owner.sessionId,
              path: owner.path,
              text,
              textOnly: true,
              ...(pages === undefined ? {} : { pages }),
            }
          }
          const rows = navPreviewRows(body)
          if (rows.length === 0) return undefined
          const plain = body.matches(NAV_PLAIN_BODY)
          const forward = navSelectionBoundary(rows, plain, range.startContainer, range.startOffset)
          const backward = navSelectionBoundary(rows, plain, range.endContainer, range.endOffset)
          if (forward === undefined || backward === undefined) return undefined
          const reversed = forward.index > backward.index
            || (forward.index === backward.index && forward.column > backward.column)
          const start = reversed ? backward : forward
          const end = reversed ? forward : backward
          const texts = rows.map(row => (row.textContent === null ? '' : row.textContent))
          const text = navSelectionText(start, end, texts)
          if (text.trim() === '') return undefined
          return {
            sessionId: owner.sessionId,
            path: owner.path,
            startLine: start.line,
            startColumn: start.column + 1,
            endLine: end.line,
            endColumn: end.column + 1,
            text,
          }
        }

        /** Whether the target's own file has a live selection in the preview. */
        function navSelectionForPath(filePath) {
          if (typeof filePath !== 'string' || filePath === '') return undefined
          const selection = typeof window.getSelection === 'function' ? window.getSelection() : null
          if (selection === null || selection === undefined || selection.rangeCount === 0 || selection.isCollapsed === true) return undefined
          const range = selection.getRangeAt(0)
          for (const tabNode of document.querySelectorAll(NAV_TAB)) {
            if (!tabNode.contains(range.startContainer)) continue
            if (tabNode.contains(range.endContainer) !== true) continue
            const value = navSelectionTarget({ target: range.startContainer.parentElement ?? range.startContainer })
            if (value !== undefined && value.path === filePath) return value
          }
          return undefined
        }

        /** The composer facade of one session, once the host materialized it. */
        function navComposerFor(sessionId) {
          const scope = ctx.sessions.scope(sessionId)
          if (scope === undefined || scope === null) return undefined
          try {
            const conversation = scope.get('conversation')
            if (conversation === undefined || conversation === null) return undefined
            if (conversation.input === undefined || typeof conversation.input.for !== 'function') return undefined
            return conversation.input.for(scope)
          } catch (_error) {
            return undefined
          }
        }

        /** Switch the UI to one session and append a quote to its composer. */
        async function navAddQuoteToSession(sessionId, quote) {
          try {
            ctx.uiWorkspace.openSession(sessionId)
          } catch (_error) {
            /* Navigation is best effort; the composer wait decides the outcome. */
          }
          const started = Date.now()
          for (;;) {
            const input = navComposerFor(sessionId)
            if (input !== undefined) {
              try {
                if (input.insertQuote(quote.text, quote.summary) === true) {
                  try { input.focus() } catch (_focusError) { /* focus is optional */ }
                  return true
                }
              } catch (_error) {
                /* A disposing composer is retried until the bound expires. */
              }
            }
            if (Date.now() - started > NAV_CHAT_WAIT_MS) return false
            await new Promise(resolve => setTimeout(resolve, 50))
          }
        }

        /** The most recent conversation of the same project as one session. */
        function navRecentSessionOf(sessionId) {
          let list
          try {
            list = ctx.sessions.list.getSnapshot()
          } catch (_error) {
            return undefined
          }
          if (list === null || list === undefined || !Array.isArray(list.ids)) return undefined
          const current = list.byId[sessionId]
          const cwd = current !== null && current !== undefined ? current.cwd : undefined
          for (const id of list.ids) {
            const row = list.byId[id]
            if (row === null || row === undefined) continue
            if (row.origin === 'subagent' || row.parentId !== undefined) continue
            if (cwd !== undefined && row.cwd !== undefined && row.cwd !== cwd) continue
            return { id, title: row.displayTitle }
          }
          if (current !== undefined) return { id: sessionId, title: current.displayTitle }
          return undefined
        }

        /** The Workspace that owns one project directory, if it is listed. */
        function navWorkspaceOf(cwd, filePath) {
          try {
            const items = ctx.workspaces.list.getSnapshot().items
            if (!Array.isArray(items)) return undefined
            for (const item of items) {
              if (item.path === cwd) return item
            }
            const inside = items
              .filter(item => typeof item.path === 'string' && typeof filePath === 'string'
                && (filePath === item.path || filePath.startsWith(item.path + '/')))
              .sort((left, right) => right.path.length - left.path.length)
            return inside[0]
          } catch (_error) {
            return undefined
          }
        }

        /** Create or reuse a blank conversation in the project and fill it. */
        async function navAddToNewChat(value, quote) {
          let sessionId
          try {
            let current
            try {
              current = ctx.sessions.list.getSnapshot().byId[value.sessionId]
            } catch (_error) {
              current = undefined
            }
            const cwd = current !== null && current !== undefined ? current.cwd : undefined
            const workspace = navWorkspaceOf(cwd, value.path)
            if (workspace !== undefined) sessionId = await ctx.uiWorkspace.connectWorkspace(workspace.workspaceId)
            else sessionId = await ctx.sessions.create(cwd === undefined ? {} : { cwd })
          } catch (_error) {
            navChatFailure()
            return
          }
          if (await navAddQuoteToSession(sessionId, quote) !== true) navChatFailure()
        }

        /** Append the quote to the project's most recent conversation. */
        async function navAddToRecentChat(value, quote) {
          const recent = navRecentSessionOf(value.sessionId)
          const sessionId = recent === undefined ? value.sessionId : recent.id
          if (await navAddQuoteToSession(sessionId, quote) !== true) navChatFailure()
        }

        /* The two conversation entries are FLAT menu rows shared by both
         * menus: a submenu would make the reader go two levels deep for a
         * three-item list (copy / new conversation / recent conversation). */
        function navChatActions(value, quote) {
          return [
            {
              id: 'new-chat',
              label: navMenuText('newChat'),
              icon: { key: NAV_ICON_CHAT },
              run: () => { void navAddToNewChat(value, quote) },
            },
            {
              id: 'recent-chat',
              label: navMenuText('recentChat'),
              icon: { key: NAV_ICON_CHAT },
              run: () => { void navAddToRecentChat(value, quote) },
            },
          ]
        }

        /** Actions for a right-click inside a preview text selection. */
        function navSelectionMenuActions(value) {
          if (value === null || value === undefined || typeof value.text !== 'string' || value.text.trim() === '') return []
          const quote = navSelectionQuote(value)
          const actions = [
            {
              id: 'copy',
              label: navMenuText('copySelection'),
              icon: { key: NAV_ICON_COPY },
              run: () => {
                void navWriteClipboard(value.text).then(copied => {
                  if (copied !== true) {
                    try { ctx.contextMenus.notify(navMenuText('copyFailed'), false) } catch (_error) { /* dismissed */ }
                  }
                })
              },
            },
          ]
          /* The conversation rows follow the addToChat switch; the right-click
           * takeover itself is the selectionMenu switch's job, so with this one
           * off the menu still offers the copy row. */
          if (getSnapshot().features?.addToChat !== false) actions.push(...navChatActions(value, quote))
          return actions
        }

        /** Actions for the grouped control at the right of the preview header. */
        function navPreviewFileActions(value) {
          const state = getSnapshot()
          const actions = []
          if (state.features?.copyPath !== false) {
            actions.push({
              id: 'copy-path',
              label: t('preview.copyPath'),
              icon: { key: NAV_ICON_COPY },
              run: () => {
                void navWriteClipboard(value.path).then(copied => {
                  if (copied !== true) {
                    try { ctx.contextMenus.notify(t('preview.copyPathFailed'), false) } catch (_error) { /* dismissed */ }
                  }
                })
              },
            })
          }
          if (state.features?.addToChat !== false) {
            const selection = navSelectionForPath(value.path)
            const target = selection === undefined ? value : selection
            const quote = selection === undefined ? navFileQuote(value) : navSelectionQuote(selection)
            actions.push(...navChatActions(target, quote))
          }
          return actions
        }

        /** Register one preview feature's menu actions on the host's service. */
        function navRegisterContextMenu(id, targetKind, resolve) {
          return ctx.contextMenus.register({
            id,
            target: targetKind,
            order: 100,
            resolve: value => resolve(value),
          })
        }

        /** Attach the preview-body right-click listener; returns its disposer. */
        function navAttachSelectionMenu() {
          const onContextMenu = event => {
            if (event.defaultPrevented === true) return
            if (event.button !== undefined && event.button !== 2) return
            const value = navSelectionTarget(event)
            if (value === undefined) return
            event.preventDefault()
            event.stopPropagation()
            try {
              ctx.contextMenus.open({ kind: 'previewSelection', value }, { x: event.clientX, y: event.clientY })
            } catch (_error) {
              navChatFailure()
            }
          }
          document.addEventListener('contextmenu', onContextMenu, true)
          return () => document.removeEventListener('contextmenu', onContextMenu, true)
        }

        /**
         * Install the selection actions: the host context-menu contributions,
         * the icon cells they reference, and the right-click listener gated by
         * the selectionMenu switch (addToChat only trims the conversation rows).
         * Returns one disposer for the whole registration.
         */
        function installSelectionActions() {
          const disposers = []
          try {
            disposers.push(navRegisterContextMenu('dsh-files-workbench/selection', 'previewSelection', navSelectionMenuActions))
            disposers.push(navRegisterContextMenu('dsh-files-workbench/preview-file', 'previewFile', navPreviewFileActions))
          } catch (_error) {
            /* The menu service is optional; the header group still works. */
          }
          try {
            disposers.push(ctx.slots.inject('contextMenu.icon', () => [
              ctx.slots.register({ name: 'contextMenu.icon', key: NAV_ICON_COPY }, () => h(IconCopy, { size: 14 })),
              ctx.slots.register({ name: 'contextMenu.icon', key: NAV_ICON_CHAT }, () => h(IconChat, { size: 14 })),
            ]))
          } catch (_error) {
            /* No icon cells: actions stay text-only. */
          }
          let cleanup
          let active = false
          const sync = () => {
            /* The selectionMenu switch owns the takeover: off restores the
             * host's native right-click menu. addToChat only trims the rows. */
            const want = getSnapshot().features?.selectionMenu !== false
            if (want === active) return
            active = want
            if (want) {
              cleanup = navAttachSelectionMenu()
              return
            }
            if (cleanup !== undefined) cleanup()
            cleanup = undefined
          }
          const off = subscribe(sync)
          sync()
          return () => {
            off()
            if (cleanup !== undefined) cleanup()
            for (const dispose of disposers.reverse()) {
              try { dispose() } catch (_error) { /* already disposed */ }
            }
          }
        }

        /** The grouped control in the native preview header. */
        function PreviewActionGroup(props) {
          const { absolutePath, sessionId } = props
          const state = useWorkbenchState()
          const copyEnabled = state.features?.copyPath !== false
          const chatEnabled = state.features?.addToChat !== false
          if (typeof absolutePath !== 'string' || absolutePath === '') return null
          if (copyEnabled !== true && chatEnabled !== true) return null
          const label = navMenuText('previewActions')
          const openMenu = event => {
            event.stopPropagation()
            const rect = event.currentTarget.getBoundingClientRect()
            try {
              ctx.contextMenus.open({ kind: 'previewFile', value: { sessionId, path: absolutePath } }, {
                x: rect.left,
                y: rect.bottom + 2,
              })
            } catch (_error) {
              /* The menu service is optional: keep the control harmless. */
            }
          }
          return h('span', {
            style: style.actions,
            'data-files-workbench-preview-actions': '',
            'data-files-workbench-preview-menu': '',
          },
          h('button', {
            type: 'button',
            title: label,
            'aria-label': label,
            'aria-haspopup': 'menu',
            'aria-expanded': false,
            style: { ...style.iconButton, display: 'inline-flex', alignItems: 'center', gap: 1 },
            onPointerDown: event => { event.stopPropagation() },
            onClick: openMenu,
          }, h(IconCopy, { size: 14 }), h(IconChevronDown, { size: 10 })))
        }
