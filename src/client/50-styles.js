    /* --------------------------------------------------------------- styles */

    const COLORS = {
      text: 'var(--dsw-alias-label-primary, #1f2328)',
      muted: 'var(--dsw-alias-label-secondary, #6b7280)',
      faint: 'var(--dsw-alias-label-tertiary, #8b949e)',
      border: 'var(--dsw-alias-border-l2, rgba(127,127,127,0.22))',
      hover: 'var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,0.12))',
      active: 'var(--dsw-alias-interactive-bg-active, rgba(77,107,254,0.12))',
      accent: 'var(--dsw-alias-state-business-primary, #4d6bfe)',
      surface: 'var(--dsw-alias-bg-layer-2, #ffffff)',
      mask: 'var(--dsw-alias-bg-mask-1, rgba(15,23,42,0.36))',
      elevated: 'var(--dsw-alias-bg-layer-3, #ffffff)',
    }

    const style = {
      /* The two actions the plugin adds to the native workspace-files header. */
      actions: { display: 'inline-flex', alignItems: 'center', gap: 2, flex: '0 0 auto' },
      iconButton: {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 28, height: 28, padding: 0, border: 'none', borderRadius: 6,
        background: 'transparent', color: COLORS.muted, cursor: 'pointer', flex: '0 0 auto',
      },
      actionButton: {
        position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 28, height: 28, padding: 0, border: 'none', borderRadius: 6,
        background: 'transparent', color: COLORS.muted, cursor: 'pointer', flex: '0 0 auto',
      },
      /* A dot on the entry button keeps the pinned state visible while the
       * menu is closed — the filled pin only shows once it is open. */
      pinnedBadge: {
        position: 'absolute', right: 5, bottom: 5, width: 5, height: 5,
        borderRadius: '50%', background: COLORS.accent, pointerEvents: 'none',
      },
      /* The single header entry's menu, anchored to the button in window
       * coordinates so the header's flex row cannot clip it. */
      menu: {
        position: 'fixed', zIndex: 1200, minWidth: 224, maxWidth: 280,
        padding: 4, borderRadius: 10, background: COLORS.elevated,
        border: '1px solid ' + COLORS.border,
        boxShadow: '0 10px 30px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.10)',
        color: COLORS.text, textAlign: 'start',
      },
      menuItem: {
        display: 'flex', alignItems: 'center', gap: 8, width: '100%',
        minHeight: 30, padding: '4px 8px', border: 'none', borderRadius: 6,
        background: 'transparent', color: COLORS.text, font: 'inherit', fontSize: 13,
        lineHeight: '20px', cursor: 'pointer', textAlign: 'start',
      },
      menuIcon: {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 16, height: 16, color: COLORS.muted, flex: '0 0 auto',
      },
      menuLabel: {
        flex: '1 1 auto', minWidth: 0, overflow: 'hidden',
        textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      },
      menuCheck: {
        display: 'inline-flex', alignItems: 'center', color: COLORS.accent, flex: '0 0 auto',
      },
      /* The pin row states its current status in words; a bare check left it
       * ambiguous whether the row described the state or the action. */
      menuState: {
        flex: '0 0 auto', marginInlineStart: 8, fontSize: 11, lineHeight: '16px',
        color: COLORS.faint, whiteSpace: 'nowrap',
      },
      menuDivider: { height: 1, margin: '4px 6px', background: COLORS.border },
      /* Support dialog, rendered in the shell overlay layer. */
      modalOverlay: {
        position: 'absolute', inset: 0, zIndex: 2, display: 'flex',
        alignItems: 'center', justifyContent: 'center', padding: 24,
        background: COLORS.mask, pointerEvents: 'auto',
      },
      dialog: {
        display: 'flex', flexDirection: 'column', gap: 16,
        width: 'min(520px, calc(100vw - 48px))', maxHeight: 'calc(100vh - 96px)',
        overflow: 'auto', padding: '16px 20px 20px', borderRadius: 12,
        background: COLORS.surface, border: '1px solid ' + COLORS.border,
        boxShadow: '0 18px 50px rgba(0,0,0,0.28)', color: COLORS.text,
        fontSize: 13, lineHeight: 1.55,
      },
      dialogHeader: { display: 'flex', alignItems: 'center', gap: 10 },
      dialogTitle: { flex: '1 1 auto', margin: 0, fontSize: 15, fontWeight: 600 },
      dialogSubtitle: { margin: '-10px 0 0', color: COLORS.muted, fontSize: 12.5 },
      closeButton: {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 26, height: 26, padding: 0, border: 'none', borderRadius: 6,
        background: 'transparent', color: COLORS.muted, cursor: 'pointer',
        fontSize: 18, lineHeight: 1, flex: '0 0 auto',
      },
      section: {
        display: 'flex', flexDirection: 'column', gap: 8,
        paddingTop: 12, borderTop: '1px solid ' + COLORS.border,
      },
      sectionTitle: { fontSize: 12, fontWeight: 600, color: COLORS.muted, letterSpacing: 0.2 },
      qqRow: { display: 'flex', alignItems: 'center', gap: 14 },
      noteText: { margin: 0, color: COLORS.muted, fontSize: 12.5 },
      projectRow: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 12.5 },
      projectLabel: { flex: '0 0 auto', minWidth: 72, color: COLORS.muted },
      projectValue: { color: COLORS.text, fontFamily: 'var(--dsw-alias-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)' },
      repoLinks: { display: 'inline-flex', alignItems: 'center', gap: 8 },
      link: { color: COLORS.accent, textDecoration: 'none' },
      linkButton: {
        padding: 0, border: 'none', background: 'transparent', color: COLORS.accent,
        font: 'inherit', fontSize: 12.5, cursor: 'pointer', textAlign: 'start',
      },
      linkDivider: { color: COLORS.faint },
      qrLink: {
        display: 'inline-flex', flex: '0 0 auto', alignSelf: 'flex-start', padding: 0,
        borderRadius: 8, overflow: 'hidden',
        border: '1px solid ' + COLORS.border, background: COLORS.elevated,
        cursor: 'zoom-in', appearance: 'none', WebkitAppearance: 'none',
      },
      /* In-app enlarged view for the QR images: the click never leaves DSH. */
      zoom: {
        position: 'fixed', inset: 0, zIndex: 1300, display: 'flex',
        alignItems: 'center', justifyContent: 'center', padding: 24,
        background: 'rgba(8,10,14,0.72)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
      },
      zoomImage: {
        maxWidth: 'min(88vw, 640px)', maxHeight: '82vh', width: 'auto', height: 'auto',
        borderRadius: 10, background: '#fff', boxShadow: '0 18px 50px rgba(0,0,0,0.5)',
      },
      zoomBar: {
        position: 'absolute', insetInline: 0, bottom: 'max(20px, env(safe-area-inset-bottom, 20px))',
        display: 'flex', justifyContent: 'center', gap: 10,
      },
      zoomButton: {
        border: 'none', borderRadius: 6, background: COLORS.elevated, color: COLORS.text,
        font: 'inherit', fontSize: 12, lineHeight: '18px', padding: '5px 12px',
        cursor: 'pointer', textDecoration: 'none',
      },
      /* Donation QR images are not square (the Alipay card is 2:3), so keep the
       * frame the size of the picture instead of padding it into a square: the
       * letterboxed sides read as blank space inside the dialog. */
      qr: {
        display: 'block', width: 'auto', height: 'auto',
        maxWidth: 180, maxHeight: 240, objectFit: 'contain',
      },
      tabs: { display: 'flex', flexWrap: 'wrap', gap: 6 },
      tab: {
        padding: '4px 12px', border: '1px solid ' + COLORS.border, borderRadius: 999,
        background: 'transparent', color: COLORS.muted, fontSize: 12, cursor: 'pointer',
      },
      tabActive: { borderColor: COLORS.accent, color: COLORS.accent, background: COLORS.active },
      channelBody: { display: 'flex', alignItems: 'flex-start', gap: 12 },
      imageFallback: {
        display: 'block', padding: '10px 12px', borderRadius: 8, border: '1px dashed ' + COLORS.border,
        color: COLORS.muted, fontSize: 12, textDecoration: 'none', maxWidth: 240,
      },
      /* Code navigation: the definition picker and its transient status line. */
      navBackdrop: { position: 'fixed', inset: 0, zIndex: 1280, background: 'transparent' },
      navPicker: {
        position: 'fixed', zIndex: 1290, minWidth: 300, maxWidth: 420, maxHeight: 320, overflowY: 'auto',
        padding: 4, borderRadius: 10, background: COLORS.elevated, border: '1px solid ' + COLORS.border,
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.18)',
      },
      navPickerRow: {
        display: 'flex', alignItems: 'baseline', gap: 8, width: '100%', padding: '6px 8px',
        border: 'none', borderRadius: 6, background: 'transparent', color: COLORS.text,
        fontSize: 12, cursor: 'pointer', textAlign: 'left',
      },
      navPickerName: { flex: '0 0 auto', fontWeight: 600 },
      navPickerPath: {
        flex: '1 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis',
        whiteSpace: 'nowrap', color: COLORS.faint, fontSize: 11,
      },
      navPickerLine: { flex: '0 0 auto', color: COLORS.muted, fontSize: 11 },
      navToast: {
        position: 'fixed', left: '50%', bottom: 40, transform: 'translateX(-50%)', zIndex: 1300,
        padding: '8px 14px', borderRadius: 8, background: COLORS.elevated, border: '1px solid ' + COLORS.border,
        color: COLORS.text, fontSize: 12, boxShadow: '0 8px 24px rgba(0, 0, 0, 0.18)', pointerEvents: 'none',
      },
      /* The close control sits in the card's top-right corner. */
      navToastClose: {
        position: 'absolute', top: 2, right: 2, border: 'none', background: 'transparent',
        color: 'inherit', opacity: 0.7, fontSize: 14, lineHeight: 1, cursor: 'pointer',
        padding: '2px 5px',
      },
      navToastCancel: {
        padding: '2px 8px', border: '1px solid ' + COLORS.border, borderRadius: 6,
        background: 'transparent', color: COLORS.accent, fontSize: 11, cursor: 'pointer',
      },
      /* Action button on a light failure toast: reopens the language-service dialog. */
      navToastAction: {
        padding: '2px 8px', border: '1px solid ' + COLORS.accent, borderRadius: 6,
        background: 'transparent', color: COLORS.accent, fontSize: 11, cursor: 'pointer',
      },
      /* The missing-language-service dialog: a copyable install brief for an AI
       * assistant, opened from a failed modifier click. */
      navDialogOverlay: {
        position: 'fixed', inset: 0, zIndex: 1400, display: 'flex',
        alignItems: 'center', justifyContent: 'center', padding: 24,
        background: COLORS.mask, pointerEvents: 'auto',
      },
      navInstallDialog: {
        display: 'flex', flexDirection: 'column', gap: 12,
        width: 'min(560px, calc(100vw - 48px))', maxHeight: 'calc(100vh - 96px)',
        overflow: 'auto', padding: '16px 20px 18px', borderRadius: 12,
        background: COLORS.elevated, border: '1px solid ' + COLORS.border,
        boxShadow: '0 18px 50px rgba(0, 0, 0, 0.28)', color: COLORS.text,
        fontSize: 13, lineHeight: 1.55,
      },
      navPrompt: {
        margin: 0, padding: '10px 12px', maxHeight: 260, overflow: 'auto',
        whiteSpace: 'pre-wrap', wordBreak: 'break-word', userSelect: 'text', cursor: 'text',
        background: 'var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.06))',
        border: '1px solid ' + COLORS.border, borderRadius: 8,
        color: COLORS.text, fontSize: 11.5, lineHeight: 1.5,
      },
      navDialogActions: { display: 'flex', justifyContent: 'flex-end', gap: 8 },
      navPrimaryButton: {
        padding: '6px 14px', border: 'none', borderRadius: 8, background: COLORS.accent,
        color: '#ffffff', fontSize: 12, cursor: 'pointer',
      },
      navSecondaryButton: {
        padding: '6px 14px', border: '1px solid ' + COLORS.border, borderRadius: 8,
        background: 'transparent', color: COLORS.muted, fontSize: 12, cursor: 'pointer',
      },
    }

    /* The host draws its own controls from module CSS we cannot import, so the
     * plugin contributes one scoped rule set and removes it on dispose. */
    const HOVER_RULES = [
            '[data-files-workbench-actions] button:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,0.12)); }',
            '[data-files-workbench-actions] button:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe); outline-offset: -2px; }',
            '[data-files-workbench-actions] button[aria-expanded="true"] { background: var(--dsw-alias-interactive-bg-active, rgba(77,107,254,0.12)); color: var(--dsw-alias-label-primary, #1f2328); }',
            '[data-files-workbench-menu] button:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,0.12)); }',
            '[data-files-workbench-menu] button:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe); outline-offset: -2px; }',
            '[data-files-workbench-preview-actions] button:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,0.12)); }',
            '[data-files-workbench-preview-actions] button:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe); outline-offset: -2px; }',
            '[data-files-workbench-nav] button:not(:disabled):hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,0.12)); }',
            '[data-files-workbench-nav] button:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe); outline-offset: -2px; }',
            '[data-files-page] li[data-files-workbench-located] > div { background: var(--dsw-alias-interactive-bg-active, rgba(77,107,254,0.12)); border-radius: var(--dsw-radius-md, 6px); }',
            '[data-files-page] li[data-files-workbench-located] button { color: var(--dsw-alias-label-primary, #1f2328); }',
          ].join('\n')

    function installActionStyles() {
      const sheet = document.createElement('style')
      sheet.setAttribute('data-files-workbench-style', '')
      sheet.textContent = HOVER_RULES
      document.head.appendChild(sheet)
      return () => { sheet.remove() }
    }
