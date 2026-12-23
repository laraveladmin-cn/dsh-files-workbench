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
        boxSizing: 'border-box',
        maxHeight: 'calc(100vh - 16px)', overflowY: 'auto',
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
      /* The oversized-file entry sits in the host document preview's empty
       * state, under its own "show file location" control. */
      segmentEntry: {
        display: 'inline-flex', flexDirection: 'column', alignItems: 'center',
        gap: 6,
      },
      /* Matches the host's 36px split button in the same empty state: same
       * height, border token, 12px corner and 14px label as its "open" main
       * segment, so the two controls read as one action group. */
      segmentButton: {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        boxSizing: 'border-box', height: 36, padding: '0 14px',
        border: '1px solid ' + COLORS.border,
        borderRadius: 'var(--dsw-radius-md, 12px)', background: 'transparent',
        color: COLORS.text, fontFamily: 'inherit', fontSize: 14, fontWeight: 400,
        lineHeight: '16px', cursor: 'pointer', whiteSpace: 'nowrap',
      },
      /* The fallback viewer: the whole tab body, header → segment bar → text. */
      largeRoot: {
        display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0,
        color: COLORS.text, fontFamily: 'var(--dsw-font-family)', fontSize: 13,
        background: 'transparent',
      },
      largeHeader: {
        display: 'flex', alignItems: 'flex-start', gap: 8,
        padding: '10px 12px 4px', minWidth: 0, flex: '0 0 auto',
      },
      largePathBlock: { flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 },
      largePathLine: { display: 'flex', alignItems: 'baseline', gap: 8, minWidth: 0 },
      largeName: {
        flex: '0 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis',
        whiteSpace: 'nowrap', fontWeight: 500, fontSize: 13,
      },
      largeDir: {
        flex: '1 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis',
        whiteSpace: 'nowrap', color: COLORS.faint, fontSize: 11.5,
        direction: 'ltr', textAlign: 'start',
      },
      largeHeaderActions: { display: 'inline-flex', alignItems: 'center', gap: 2, flex: '0 0 auto' },
      largeMeta: {
        display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8,
        padding: '0 12px 6px', color: COLORS.muted, fontSize: 11.5, lineHeight: '16px',
      },
      largeBadge: {
        display: 'inline-flex', alignItems: 'center', height: 18, padding: '0 7px',
        borderRadius: 9, background: 'var(--dsw-alias-state-business-tertiary, rgba(77,107,254,0.12))',
        color: 'var(--dsw-alias-state-business-primary, ' + COLORS.accent + ')',
        fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap',
      },
      largeToolbar: {
        display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6,
        padding: '6px 12px 8px', borderTop: '1px solid ' + COLORS.border,
        borderBottom: '1px solid ' + COLORS.border, flex: '0 0 auto',
      },
      largeButton: {
        display: 'inline-flex', alignItems: 'center', gap: 4, height: 28,
        padding: '0 10px', border: '1px solid ' + COLORS.border,
        borderRadius: 'var(--dsw-radius-sm, 8px)', background: 'transparent',
        color: COLORS.text, fontFamily: 'inherit', fontSize: 12,
        cursor: 'pointer', whiteSpace: 'nowrap',
      },
      largeButtonDisabled: { opacity: 0.4, cursor: 'default' },
      largeJumpRow: { display: 'inline-flex', alignItems: 'center', gap: 4, marginInlineStart: 'auto' },
      largeJumpLabel: { color: COLORS.muted, fontSize: 11.5, whiteSpace: 'nowrap' },
      largeInput: {
        width: 108, height: 28, padding: '0 8px', border: '1px solid ' + COLORS.border,
        borderRadius: 'var(--dsw-radius-sm, 8px)', background: 'transparent',
        color: COLORS.text, fontFamily: 'inherit', fontSize: 12, direction: 'ltr',
      },
      largeScroll: {
        flex: '1 1 auto', minHeight: 0, overflow: 'auto', position: 'relative',
        padding: '6px 0 10px', overscrollBehavior: 'contain',
      },
      largeRow: { display: 'flex', alignItems: 'flex-start', gap: 8, padding: '0 12px', minWidth: 0 },
      largeGutter: {
        flex: '0 0 auto', width: 64, paddingTop: 1, textAlign: 'end',
        color: COLORS.faint, fontSize: 11, lineHeight: '18px',
        fontFamily: 'var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace)',
        userSelect: 'none', whiteSpace: 'nowrap', direction: 'ltr',
      },
      largeText: {
        flex: '1 1 auto', minWidth: 0, whiteSpace: 'pre-wrap',
        overflowWrap: 'anywhere', wordBreak: 'break-word',
        fontFamily: 'var(--ds-font-family-code, ui-monospace, SFMono-Regular, Menlo, monospace)',
        fontSize: 12.5, lineHeight: '18px', tabSize: 4, color: COLORS.text,
        direction: 'ltr', unicodeBidi: 'plaintext',
      },
      largeNote: { padding: '8px 12px', color: COLORS.muted, fontSize: 11.5, lineHeight: '16px' },
      largeWarning: {
        margin: '0 12px 6px', padding: '6px 8px',
        borderRadius: 'var(--dsw-radius-sm, 8px)',
        background: 'var(--dsw-alias-state-warn-tertiary, rgba(245,158,11,0.12))',
        color: 'var(--dsw-alias-state-warn-label, #b45309)',
        fontSize: 11.5, lineHeight: '16px',
      },
      largeEmpty: {
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 10, height: '100%', padding: 24, color: COLORS.muted, textAlign: 'center',
      },
      largeCenter: {
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100%', color: COLORS.muted, fontSize: 12,
      },
      largeLoadingBar: { height: 2, background: COLORS.accent, opacity: 0.35, flex: '0 0 auto' },
      largeFooter: {
        display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '2px 10px',
        padding: '6px 12px', borderTop: '1px solid ' + COLORS.border,
        color: COLORS.faint, fontSize: 11, lineHeight: '15px', flex: '0 0 auto',
      },
      /* Cross-session cleanup dialog (DOC-14). It shares the support dialog's
       * panel language and only adds the checkbox list, session rows and bar. */
      closeAllDialog: {
        display: 'flex', flexDirection: 'column', gap: 12,
        width: 'min(600px, calc(100vw - 48px))', maxHeight: 'calc(100vh - 96px)',
        overflow: 'auto', padding: '16px 20px 18px', borderRadius: 12,
        background: COLORS.surface, border: '1px solid ' + COLORS.border,
        boxShadow: '0 18px 50px rgba(0,0,0,0.28)', color: COLORS.text,
        fontSize: 13, lineHeight: 1.5,
      },
      closeAllStats: { display: 'flex', flexDirection: 'column', gap: 2 },
      closeAllSummary: { margin: 0, color: COLORS.text, fontSize: 13 },
      closeAllSelected: { margin: 0, color: COLORS.muted, fontSize: 12 },
      closeAllGroup: {
        display: 'flex', flexDirection: 'column', gap: 4,
        paddingTop: 8, borderTop: '1px solid ' + COLORS.border,
      },
      closeAllGroupHead: { display: 'flex', alignItems: 'center', gap: 8 },
      closeAllGroupTitle: { flex: '1 1 auto', fontSize: 12, fontWeight: 600, color: COLORS.muted },
      closeAllGroupAction: {
        padding: 0, border: 'none', background: 'transparent', color: COLORS.accent,
        font: 'inherit', fontSize: 11.5, cursor: 'pointer',
      },
      closeAllOption: {
        display: 'flex', alignItems: 'center', gap: 8, minHeight: 24,
        fontSize: 12.5, cursor: 'pointer',
      },
      closeAllOptions: { display: 'flex', flexDirection: 'column', gap: 6 },
      closeAllCheckbox: { width: 14, height: 14, margin: 0, accentColor: COLORS.accent, flex: '0 0 auto' },
      closeAllLabel: { flex: '1 1 auto', minWidth: 0 },
      closeAllCount: { flex: '0 0 auto', color: COLORS.faint, fontSize: 11.5 },
      closeAllHint: {
        margin: '-2px 0 0 22px', color: COLORS.faint, fontSize: 11, lineHeight: '15px',
        overflowWrap: 'anywhere',
      },
      closeAllWarn: { margin: 0, color: 'var(--dsw-alias-state-warn-label, #b45309)', fontSize: 11.5, lineHeight: '16px' },
      closeAllList: {
        display: 'flex', flexDirection: 'column', gap: 6,
        maxHeight: 220, overflow: 'auto', padding: '2px 0',
      },
      closeAllRow: {
        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px',
        border: '1px solid ' + COLORS.border, borderRadius: 8, fontSize: 12,
      },
      closeAllRowMain: { flex: '1 1 auto', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 },
      closeAllRowTitle: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      closeAllRowMeta: { display: 'flex', alignItems: 'center', gap: 6, color: COLORS.faint, fontSize: 11 },
      closeAllBadge: {
        padding: '0 6px', borderRadius: 999, border: '1px solid ' + COLORS.border,
        color: COLORS.muted, fontSize: 10, lineHeight: '16px', whiteSpace: 'nowrap',
      },
      closeAllBadgeLive: { color: COLORS.accent, borderColor: COLORS.accent, background: COLORS.active },
      closeAllRowCount: { flex: '0 0 auto', color: COLORS.muted, fontSize: 11.5 },
      closeAllRowOpen: {
        flex: '0 0 auto', padding: '2px 6px', border: '1px solid ' + COLORS.border, borderRadius: 6,
        background: 'transparent', color: COLORS.accent, font: 'inherit', fontSize: 11.5, cursor: 'pointer',
      },
      closeAllProgress: { height: 4, borderRadius: 999, background: COLORS.border, overflow: 'hidden' },
      closeAllProgressBar: { height: '100%', background: COLORS.accent, borderRadius: 999, transition: 'width 120ms linear' },
      closeAllActions: { display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' },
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
            '[data-files-workbench-segmented] button:not(:disabled):hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,0.12)); }',
            '[data-files-workbench-segmented] button:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe); outline-offset: -2px; }',
            '[data-files-workbench-segmented] input:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe); outline-offset: -2px; }',
            '[data-files-workbench-segmented-open]:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,0.12)); }',
            '[data-files-workbench-segmented-open]:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe); outline-offset: -2px; }',
            '[data-files-workbench-close-all-dialog] button:not(:disabled):hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,0.12)); }',
            '[data-files-workbench-close-all-dialog] button:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe); outline-offset: -2px; }',
            '[data-files-workbench-close-all-dialog] input:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4d6bfe); outline-offset: 2px; }',
            /* The host's unpreviewable slot wrapper is inline `display: contents`,
             * so its contributions stack in the empty state's column. When our
             * entry is present, turn the wrapper into a centered action row so
             * "open" and "segmented preview" sit side by side; without our
             * attribute (feature off, not-text, or a changed host slot) the
             * inline contents layout remains and the host decides. */
            '[data-textpreview-failed="workspace-file/too-large"] > [data-slot="sidebar.right.tab.document.unpreviewable"]:has(> [data-files-workbench-segmented-entry]) { display: flex !important; flex-direction: row; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; }',
            /* Ordinary `.conf` files still go through the host CodeBlock (INI)
             * inside the DOC-17 code-fold slot; mirror the host code body's
             * layout rules so the fallback looks identical to the host view. */
            '[data-files-workbench-host-code] { white-space: normal; flex-direction: column; flex: auto; width: 100%; min-width: 0; height: 100%; min-height: 0; display: flex; overflow: hidden; }',
            '[data-files-workbench-host-code] .dsh-fw-host-code { --dsl-code-block-border-radius: 0px; --dsl-code-block-line-white-space: pre; --dsl-code-block-background: transparent; flex-direction: column; flex: auto; min-width: 0; height: 100%; min-height: 0; margin: 0; display: flex; position: static; }',
            '[data-files-workbench-host-code] .dsh-fw-host-code > [data-code-block-content] { flex: auto; min-width: 0; min-height: 0; display: block; position: relative; overflow: auto; }',
            '[data-files-workbench-host-code] .dsh-fw-host-code > [data-code-block-content] pre { box-sizing: border-box; white-space: pre; word-break: normal; overflow-wrap: normal; min-width: 100%; padding: 16px; overflow: visible; }',
            '[data-files-workbench-host-code][data-wrap=true] .dsh-fw-host-code { --dsl-code-block-line-white-space: pre-wrap; }',
            '[data-files-workbench-host-code][data-wrap=true] .dsh-fw-host-code > [data-code-block-content] pre { white-space: pre-wrap; overflow-wrap: anywhere; }',
            /* While our editor owns the tab, host auto-refresh is suspended (it would remount the editor). The host version lag would otherwise show a misleading stale-content banner over our current draft; hide it only for the document preview containing our editor. After exit the banner/session is reconciled by the restored auto refresh. */
            '[data-document-preview]:has([data-files-workbench-doc-edit]) [data-textpreview-changed] { display: none !important; }',
          ].join('\n')

    function installActionStyles() {
      const sheet = document.createElement('style')
      sheet.setAttribute('data-files-workbench-style', '')
      sheet.textContent = HOVER_RULES
      document.head.appendChild(sheet)
      return () => { sheet.remove() }
    }
