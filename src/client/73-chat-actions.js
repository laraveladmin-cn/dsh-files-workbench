        /* ------------------------------------------- conversation insertion */

        /* Composer / conversation / workspace lookup and the workspace-files
         * file/directory menu rows, shared with the preview menus. These helpers
         * only use public host services (`ctx.sessions`, `ctx.workspaces`,
         * `ctx.uiWorkspace`, `ctx.contextMenus`); the preview selection quotes
         * stay in `73-selection-actions.js` next to the DOM readers. */

        /** How long "add to conversation" waits for a composer to mount. */
        const NAV_CHAT_WAIT_MS = 4000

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

        /** Wait for one session's composer and append a quote without navigating. */
        async function navInsertQuoteToSession(sessionId, quote) {
          const started = Date.now()
          for (;;) {
            const input = navComposerFor(sessionId)
            if (input !== undefined) {
              try {
                let inserted = false
                if (Array.isArray(quote.references) && typeof input.addReferences === 'function') {
                  const allowed = typeof input.canInsertReferences === 'function'
                    ? input.canInsertReferences() === true
                    : true
                  if (allowed) inserted = input.addReferences(quote.references) === true
                } else if (quote.quote !== undefined && quote.quote !== null && typeof input.insertQuote === 'function') {
                  inserted = input.insertQuote(quote.quote.text, quote.quote.summary) === true
                } else if (typeof input.insertQuote === 'function') {
                  inserted = input.insertQuote(quote.text, quote.summary) === true
                }
                if (inserted) {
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

        /** Switch the UI to one session and append a quote to its composer. */
        async function navAddQuoteToSession(sessionId, quote) {
          try {
            ctx.uiWorkspace.openSession(sessionId)
          } catch (_error) {
            /* Navigation is best effort; the composer wait decides the outcome. */
          }
          return navInsertQuoteToSession(sessionId, quote)
        }

        /** The Session currently displayed by the main view, when it can be known. */
        function navMainSessionId() {
          let list
          try {
            list = ctx.sessions.list.getSnapshot()
          } catch (_error) {
            return undefined
          }
          if (list === null || list === undefined || list.byId === undefined) return undefined
          const main = Object.keys(list.byId).filter(id => {
            const row = list.byId[id]
            return row !== null && row !== undefined && (row.retainedBy?.mainView ?? 0) > 0
          })
          if (main.length === 0) return undefined
          /* Replacing the main view can briefly retain two Sessions. The
           * host's session adapter names the one the screen now shows. */
          let key
          try {
            key = ctx.uiSession?.adapter?.current?.getSnapshot?.().key
          } catch (_error) {
            key = undefined
          }
          if (typeof key === 'string' && main.includes(key)) return key
          return main.length === 1 ? main[0] : undefined
        }

        /** Append a quote to the Session shown in the main view, without navigating. */
        async function navAddToCurrentChat(quote) {
          const sessionId = navMainSessionId()
          if (sessionId === undefined) {
            navChatFailure()
            return
          }
          if (await navInsertQuoteToSession(sessionId, quote) !== true) navChatFailure()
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
            /* A blank session is an unsent draft (the host creates one while
             * the reader sits on the new-session page); quoting into it would
             * hijack the draft instead of the last real conversation. */
            if (row.blank === true) continue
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

        /* Conversation entries are FLAT menu rows shared by the preview and
         * workspace-tree menus: a submenu would make the reader go two levels
         * deep for a short list. Current is opt-in because the host's own
         * "Add to chat" already covers the file menu. */
        function navChatActions(value, quote, options) {
          /* A lazy quote lets a spreadsheet action read the captured range at
           * click time, before anything awaits or switches the session. */
          const quoteOf = typeof quote === 'function' ? quote : () => quote
          const actions = []
          if (options?.current === true && navMainSessionId() !== undefined) {
            actions.push({
              id: 'current-chat',
              label: navMenuText('currentChat'),
              icon: { key: NAV_ICON_CHAT },
              run: () => { void navAddToCurrentChat(quoteOf()) },
            })
          }
          actions.push(
            {
              id: 'new-chat',
              label: navMenuText('newChat'),
              icon: { key: NAV_ICON_CHAT },
              run: () => { void navAddToNewChat(value, quoteOf()) },
            },
            {
              id: 'recent-chat',
              label: navMenuText('recentChat'),
              icon: { key: NAV_ICON_CHAT },
              run: () => { void navAddToRecentChat(value, quoteOf()) },
            },
          )
          return actions
        }

        /** An absolute target path; a workspace-relative one joins the session cwd. */
        function navMenuPath(session, path) {
          const value = typeof path === 'string' ? path : ''
          if (value === '' || value.startsWith('/') || /^[A-Za-z]:[/\\]/.test(value) || value.startsWith('\\\\')) return value
          const cwd = session.cwd
          if (typeof cwd !== 'string' || cwd === '') return value
          const separator = /^[A-Za-z]:[/\\]/.test(cwd) && cwd.includes('\\') ? '\\' : '/'
          return cwd.replace(/[/\\]+$/, '') + separator + value.replace(/^(?:\.?[/\\])+/, '')
        }

        /** A file or directory quote for the workspace-files menu rows. */
        function navEntryQuote(path, directory) {
          const name = path.slice(Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\')) + 1) || path
          return {
            text: (directory ? 'Directory: ' : 'File: ') + path,
            summary: { label: directory ? name + '/' : name, title: path, body: '' },
          }
        }

        /**
         * The atomic DSH reference for one workspace entry. Files and folders
         * use the same native chip path as the `@` picker: a folder glyph plus
         * its trailing-slash label, serialized as `@/abs/folder/`. This is what
         * keeps a folder in the composer visually consistent with a file.
         */
        function navEntryReference(path, directory) {
          const text = typeof path === 'string' ? path : ''
          if (text === '') return undefined
          const name = text.replace(/[/\\]+$/, '').slice(
            Math.max(text.replace(/[/\\]+$/, '').lastIndexOf('/'), text.replace(/[/\\]+$/, '').lastIndexOf('\\')) + 1,
          ) || text
          const mentionPath = directory ? text.replace(/[/\\]+$/, '') + '/' : text
          if (/[\u0000-\u001f\u007f-\u009f"]/u.test(mentionPath)) return undefined
          const ref = /\s/u.test(mentionPath) ? '@"' + mentionPath + '"' : '@' + mentionPath
          return {
            source: 'reference',
            ref,
            label: directory ? name + '/' : name,
            appearance: directory ? 'folder' : 'file',
            clipboardText: ref,
          }
        }

        /** Prefer the native chip; keep quote insertion for hosts without folder references. */
        function navEntryInsertion(path, directory) {
          const quote = navEntryQuote(path, directory)
          const reference = navEntryReference(path, directory)
          return reference === undefined
            ? quote
            : { references: [reference], quote }
        }

        /** The conversation rows for one workspace file or directory menu. */
        function navEntryChatActions(value, directory) {
          if (getSnapshot().features?.addToChat === false) return []
          if (typeof fileOpsContextBatchEntries === 'function'
            && fileOpsContextBatchEntries(value).length > 1) return []
          const session = ctx.sessions.list.getSnapshot().byId[value.sessionId]
          if (session === undefined || session === null) return []
          const path = navMenuPath(session, value.path)
          if (path === '') return []
          return navChatActions(
            { sessionId: value.sessionId, path },
            navEntryInsertion(path, directory),
            { current: directory },
          )
        }

        /** Register the conversation rows on the host's file and directory menus. */
        function navRegisterEntryMenus() {
          return [['file', false], ['directory', true]].map(([kind, directory]) => ctx.contextMenus.register({
            id: 'dsh-files-workbench/' + kind + '-conversation', target: kind, order: 300,
            resolve: value => navEntryChatActions(value, directory),
          }))
        }
