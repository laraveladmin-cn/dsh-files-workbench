    /* ----------------------------------------------------------------- apply */

    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'contextMenus', 'sessions', 'uiSession', 'workspaces', 'uiWorkspace', 'remote', 'remote.workspaceFiles'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        const rtlOf = () => {
          try {
            const active = ctx.locale.getLocale?.().active
            return typeof active === 'string' && RTL_LOCALES.includes(active)
          } catch (_error) {
            return false
          }
        }
        /* Addresses the plugin itself just opened in the preview pane, so the
         * inventory observer below does not route them a second time. */
        const routedAt = new Map()
