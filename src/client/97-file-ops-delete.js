        /* ------------------------------------ file operations batch delete */

        /* DOC-38 delete orchestration for multi-selection. Every top-level
         * entry uses the existing fenced single-item Host action in order, so
         * the server stays the authority for trash, fencing and permanent
         * recursive deletion. The aggregate keeps successful removals,
         * tab synchronization and per-entry failures truthful. */
        async function fileOpsDeleteMany(sessionId, targets, permanent) {
          const list = (Array.isArray(targets) ? targets : []).filter(target =>
            target !== null && target !== undefined && typeof target.path === 'string' && target.path !== '')
          if (list.length === 0) return { ok: false, code: 'invalid-arguments' }
          const completedTargets = []
          const failed = []
          const trashUnavailable = []
          const removedPaths = []
          for (const target of list) {
            const outcome = await fileOpsPost('delete', {
              sessionId,
              path: target.path,
              permanent: permanent === true,
            })
            if (outcome.ok === true) {
              completedTargets.push(target)
              if (Array.isArray(outcome.removedPaths)) removedPaths.push(...outcome.removedPaths)
              else removedPaths.push(target.path)
              continue
            }
            if (outcome.code === 'trash-unavailable') {
              trashUnavailable.push(target)
              continue
            }
            if (outcome.code === 'partial-failure') {
              if (Array.isArray(outcome.removedPaths)) removedPaths.push(...outcome.removedPaths)
              if (Array.isArray(outcome.failed) && outcome.failed.length > 0) {
                failed.push(...outcome.failed.map(row => ({
                  path: typeof row.path === 'string' ? row.path : target.path,
                  code: typeof row.code === 'string' ? row.code : 'io',
                })))
              } else {
                failed.push({ path: target.path, code: outcome.code })
              }
              continue
            }
            failed.push({ path: target.path, code: typeof outcome.code === 'string' ? outcome.code : 'io' })
          }
          const tabs = removedPaths.length === 0
            ? { closed: 0, failed: 0, skipped: 0 }
            : fileOpsSyncDeleteTabs(removedPaths)
          const completed = completedTargets.length
          const result = {
            ok: failed.length === 0 && trashUnavailable.length === 0,
            operation: 'delete-batch',
            method: permanent === true ? 'permanent' : 'trash',
            completed,
            removed: completed,
            failed,
            failedCount: failed.length,
            trashUnavailable,
            removedPaths,
            tabsClosed: tabs.closed,
          }
          if (result.ok === true) {
            const baseKey = permanent === true ? 'deleteDoneMany' : 'trashDoneMany'
            let text = fileOpsText(baseKey, { count: completed })
            if (tabs.closed > 0) text += ' · ' + fileOpsText('tabsClosed', { count: tabs.closed })
            fileOpsNotify(text, true)
          }
          return result
        }
