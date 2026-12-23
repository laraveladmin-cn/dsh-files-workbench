    /* ---------------------------------------------------------------- icons */

    /* The header draws its icons from the host's SVG sprite. Reusing the
     * shipped <symbol> entries keeps the size, stroke weight and currentColor
     * treatment identical to every other control in that row; the pin simply
     * swaps its outline variant for the filled one while it is pinned. */
    function IconSprite({ id, size = 16 }) {
      return h('svg', {
        width: size, height: size, 'data-icon': id, 'aria-hidden': 'true',
      }, h('use', { href: '#' + id }))
    }

    function IconPin({ pinned }) {
      return h(IconSprite, { id: pinned ? 'dsw-icon-pin-fill-regular' : 'dsw-icon-pin-outline-regular' })
    }

    function IconHeart({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('path', {
        d: 'M8 13.3 3.7 9a2.8 2.8 0 0 1 0-4 2.85 2.85 0 0 1 4.02 0L8 5.28l.28-.28a2.85 2.85 0 0 1 4.02 4L8 13.3Z',
      }))
    }

    /* The native copy glyph, reused from the host sprite so the header control
     * matches the copy affordances in the host's own menus. */
    function IconCopy({ size = 16 }) {
      return h(IconSprite, { id: 'dsw-icon-copy-outline-regular', size })
    }

    /* The reveal glyph: a crosshair ring, so the action reads as "locate this
     * file here" rather than "open" or "scroll". The host sprite has no such
     * symbol, so it is drawn like the heart: currentColor stroke, 16px box. */
    function IconLocate({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': 'true',
      },
      h('circle', { cx: 8, cy: 8, r: 4.2 }),
      h('circle', { cx: 8, cy: 8, r: 0.6, fill: 'currentColor', stroke: 'none' }),
      h('path', { d: 'M8 1.3v3.1M8 11.6v3.1M1.3 8h3.1M11.6 8h3.1' }))
    }

    /* The preview-mode control: stacked tabs mean "every file its own tab",
     * one framed tab means "rewrite this tab in place". Both are drawn like the
     * reveal glyph, in the same 16px stroke box as the host's sprite icons. */
    function IconTabs({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('rect', { x: 2.2, y: 2.2, width: 7.6, height: 7.6, rx: 1.5 }),
      h('rect', { x: 6.2, y: 6.2, width: 7.6, height: 7.6, rx: 1.5, fill: 'var(--dsw-alias-bg-layer-1, #fff)' }))
    }

    /* Two stacked tabs with a small cross: the tab-menu "close all" action and
     * its feature switch. Drawn in the same 16px currentColor stroke box. */
    function IconCloseAll({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('rect', { x: 2, y: 2, width: 8, height: 8, rx: 1.4 }),
      h('path', { d: 'M6 6h6.2a1.4 1.4 0 0 1 1.4 1.4v4.2a1.4 1.4 0 0 1-1.4 1.4H8a1.4 1.4 0 0 1-1.4-1.4' }),
      h('path', { d: 'm9.3 8.7 2.4 2.4m0-2.4-2.4 2.4' }))
    }

    function IconInPlace({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('rect', { x: 2.2, y: 3.4, width: 11.6, height: 9.2, rx: 1.6 }),
      h('path', { d: 'M8 6.1v3.8M6.3 8.1 8 9.9l1.7-1.8' }))
    }

    /* The hidden-entry row mirrors the host's own search-bar pair: an open eye
     * while hidden entries are drawn, a struck-through one while they are not.
     * Drawn like the reveal glyph, in the same 16px currentColor stroke box. */
    function IconEye({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('path', { d: 'M1.7 8S4.6 3.5 8 3.5 14.3 8 14.3 8 11.4 12.5 8 12.5 1.7 8 1.7 8Z' }),
      h('circle', { cx: 8, cy: 8, r: 2.1 }))
    }

    function IconEyeOff({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('path', { d: 'M6 3.8A6.9 6.9 0 0 1 8 3.5C11.4 3.5 14.3 8 14.3 8a12.4 12.4 0 0 1-2.4 2.8M2 2l12 12' }),
      h('path', { d: 'M3.6 4.8A12.1 12.1 0 0 0 1.7 8S4.6 12.5 8 12.5c.8 0 1.5-.2 2.2-.6' }),
      h('path', { d: 'M6.6 6.6a2 2 0 0 0 2.8 2.8' }))
    }

    /* Code navigation: plain chevrons for back and forward, drawn like the
     * other hand-drawn controls (16px, currentColor stroke). */
    function IconArrowLeft({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, h('path', { d: 'M12.8 8H3.4M7.2 3.8 3 8l4.2 4.2' }))
    }

    /* A chain glyph for the menu's symlink-following toggle. */
    function IconLink({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, h('path', { d: 'M6.6 9.4 5.2 10.8a2.2 2.2 0 0 1-3.1-3.1l1.4-1.4M9.4 6.6l1.4-1.4a2.2 2.2 0 1 1 3.1 3.1l-1.4 1.4M5.6 10.4l4.8-4.8' }))
    }

    /* A page with stacked rows for the segmented preview switch and entry. */
    function IconSegment({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, h('rect', { x: 2.4, y: 2, width: 11.2, height: 12, rx: 1.6 }),
      h('path', { d: 'M5 5.2h6M5 8h4.2M5 10.8h6' }))
    }

    /* A magnifier for the preview-search entry and its menu switch. */
    function IconSearch({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, h('circle', { cx: 7, cy: 7, r: 4.2 }),
      h('path', { d: 'm10.1 10.1 3.3 3.3' }))
    }

    /* A circular arrow for the preview auto-refresh switch. */
    function IconRefresh({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, h('path', { d: 'M13 8a5 5 0 1 1-1.55-3.6' }),
      h('path', { d: 'M13.2 2.5v3.3H9.9' }))
    }

    /* A code glyph for the menu's click-to-jump toggle: angle brackets. */
    function IconCode({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, h('path', { d: 'm5.4 5.2-3 2.8 3 2.8M10.6 5.2l3 2.8-3 2.8' }))
    }

    /* A pointer glyph for the menu's selection-right-click switch: the custom
     * menu replaces the host's native context menu, so it is drawn as a cursor
     * arrow in the same 16px currentColor stroke box as the other switches. */
    function IconCursor({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, h('path', { d: 'M4.2 2.2v9.6l2.1-2 1.5 3.4 1.8-.8-1.5-3.3 2.9-.2z' }))
    }

    /* A speech bubble for the "add to conversation" actions in the preview
     * menus; drawn in the same 16px currentColor stroke box. */
    function IconChat({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('path', { d: 'M13.4 9.1a2.4 2.4 0 0 1-2.4 2.4H6.4L3 14v-2.9A2.4 2.4 0 0 1 1.9 9V4.3a2.4 2.4 0 0 1 2.4-2.4h6.7a2.4 2.4 0 0 1 2.4 2.4Z' }))
    }

    /* The disclosure chevron on the grouped preview action: the group opens a
     * menu instead of running one command. */
    function IconChevronDown({ size = 10 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, h('path', { d: 'm4 6.2 4 4 4-4' }))
    }

    function IconArrowRight({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      }, h('path', { d: 'M3.2 8h9.4M8.8 3.8 13 8l-4.2 4.2' }))
    }

    /* A pencil for the DOC-19 file-management switch: rename/replace actions
     * are edit operations on the tree, drawn in the same currentColor box. */
    function IconManage({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('path', { d: 'M2.4 13.6 3 10.8 10.9 2.9a1.4 1.4 0 0 1 2 0l.2.2a1.4 1.4 0 0 1 0 2L5.2 13 2.4 13.6Z' }),
      h('path', { d: 'm9.6 4.2 2.2 2.2' }))
    }

    /* Replace-in-files: two opposing arrows, matching the menu's other 16px
     * currentColor glyphs. */
    function IconReplace({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('path', { d: 'M2.8 5h8.4m0 0L9 2.8M11.2 5 9 7.2' }),
      h('path', { d: 'M13.2 11H4.8m0 0L7 8.8M4.8 11 7 13.2' }))
    }

    /* Delete: a simple trash can in the same stroke box, so the destructive
     * menu row reads consistently with the host's own row icons. */
    function IconTrash({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('path', { d: 'M2.8 4.6h10.4' }),
      h('path', { d: 'M6.2 4.6V3.2h3.6v1.4' }),
      h('path', { d: 'M4.4 4.6 4.9 13h6.2l.5-8.4' }),
      h('path', { d: 'M6.7 7v3.4M9.3 7v3.4' }))
    }

    /* New file: a page outline with a plus, in the same 16px stroke box. */
    function IconFilePlus({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('path', { d: 'M4 2.2h5l3 3v8.6H4Z' }),
      h('path', { d: 'M9 2.2v3h3' }),
      h('path', { d: 'M8 7.5v4M6 9.5h4' }))
    }

    /* New folder: a folder outline with a plus. */
    function IconFolderPlus({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('path', { d: 'M2.2 4.2a1 1 0 0 1 1-1h3l1.4 1.6h5.2a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H3.2a1 1 0 0 1-1-1Z' }),
      h('path', { d: 'M8 7.2v3.8M6.1 9.1h3.8' }))
    }

    /* Cut and paste for the DOC-26 tree clipboard, matching the menu glyph box. */
    function IconCut({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('circle', { cx: 4.3, cy: 11.8, r: 2 }),
      h('circle', { cx: 11.7, cy: 11.8, r: 2 }),
      h('path', { d: 'M5.8 10.3 11 2.2M10.2 10.3 5 2.2' }))
    }

    function IconPaste({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('rect', { x: 3.2, y: 3.4, width: 9.6, height: 10.4, rx: 1.4 }),
      h('path', { d: 'M5.8 3.4V2.3h4.4v1.1M5.7 7.3h4.6M5.7 10h4.6' }))
    }

    /* Wrapped lines with a return arrow for the global auto-wrap switch. */
    function IconWrap({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('path', { d: 'M2.4 3.6h10.2M2.4 7.4h8.8a2.1 2.1 0 0 1 0 4.2H6.3' }),
      h('path', { d: 'm8.2 9.3-2 2.3 2 2.2' }),
      h('path', { d: 'M2.4 13.2h3.2' }))
    }

    /* DOC-34: a small floppy/save outline for the auto-save menu row. */
    function IconSave({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      },
      h('path', { d: 'M2.8 2.6h8.1l2.3 2.3v8.5H2.8Z' }),
      h('path', { d: 'M5 2.6v3.6h5V2.6M5.2 13.4V9.6h5.6v3.8' }))
    }
