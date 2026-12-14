        /* ------------------------------------------------------------ components */

        /** The `data-*` attribute a component-level test probe adds, if any. */
        function probeAttrs(probe) {
          return probe === undefined ? {} : { [probe]: '' }
        }

        function IconAction({ title, onClick, children, probe, disabled }) {
          const inactive = disabled === true
          return h('button', {
            type: 'button',
            title,
            'aria-label': title,
            disabled: inactive,
            style: inactive
              ? { ...style.iconButton, opacity: 0.38, cursor: 'default' }
              : style.iconButton,
            onClick: event => {
              event.stopPropagation()
              if (inactive) return
              onClick()
            },
            onPointerDown: event => { event.stopPropagation() },
            ...probeAttrs(probe),
          }, children)
        }

        /* The check drawn in front of the active choice. The host sprite has
         * no check glyph small enough for a menu row, so it is drawn like the
         * other buttons: currentColor stroke in the same 16px box. */
        function IconCheck({ size = 14 }) {
          return h('svg', {
            width: size, height: size, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor',
            strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
          }, h('path', { d: 'm3.4 8.5 3.1 3.1 6.1-6.9' }))
        }

        /**
         * One row of the workbench menu: a choice rather than a command, so it
         * is a menuitemcheckbox and the active one carries the check.
         */
        function MenuItem({ label, icon, checked, state, onClick, probe, command, disabled, title, stateProbe }) {
          const inactive = disabled === true
          return h('button', {
            type: 'button',
            role: command === true ? 'menuitem' : 'menuitemcheckbox',
            'aria-checked': command === true ? undefined : checked === true,
            'aria-disabled': inactive ? 'true' : undefined,
            disabled: inactive,
            title: title === undefined ? label : title,
            style: inactive
              ? { ...style.menuItem, opacity: 0.45, cursor: 'default' }
              : style.menuItem,
            onPointerDown: event => { event.stopPropagation() },
            onClick: event => {
              event.stopPropagation()
              event.preventDefault()
              if (!inactive) onClick()
            },
            ...probeAttrs(probe),
          },
          h('span', { style: style.menuIcon }, icon),
          h('span', { style: style.menuLabel }, label),
          state === undefined
            ? (checked === true ? h('span', { style: style.menuCheck }, h(IconCheck, {})) : null)
            : h('span', { style: style.menuState, 'data-files-workbench-menu-state': state, ...probeAttrs(stateProbe) }, state))
        }
