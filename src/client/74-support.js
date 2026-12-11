        /* -------------------------------------------------------- support dialog */

        function SupportOverlay(props) {
          const t = props.t
          const state = useWorkbenchState()
          const open = state.supportOpen === true
          const [channel, setChannel] = React.useState(SUPPORT_CHANNELS[0].id)
          const [broken, setBroken] = React.useState({})
          /** The QR image shown enlarged inside DSH, if any. */
          const [zoom, setZoom] = React.useState(null)

          React.useEffect(() => {
            if (open) return undefined
            setZoom(null)
            return undefined
          }, [open])

          React.useEffect(() => {
            if (!open) return undefined
            const onKeyDown = event => {
              if (event.key !== 'Escape') return
              /* The preview-search bar sits before this dialog in the Esc
               * layer (FR-21): while it is open, Escape is not ours. */
              if (searchBarIsOpen() === true) return
              event.stopPropagation()
              // Escape closes the enlarged preview first, the dialog second.
              if (zoom !== null) setZoom(null)
              else setSupportOpen(false)
            }
            window.addEventListener('keydown', onKeyDown, true)
            return () => window.removeEventListener('keydown', onKeyDown, true)
          }, [open, zoom])

          if (!open) return null

          const active = SUPPORT_CHANNELS.find(item => item.id === channel) ?? SUPPORT_CHANNELS[0]
          const markBroken = id => setBroken(previous => ({ ...previous, [id]: true }))
          const qrLink = (id, href, label) => h('button', {
            type: 'button',
            title: t('support.enlarge'),
            'aria-label': label + ' — ' + t('support.enlarge'),
            style: style.qrLink,
            onClick: event => { event.stopPropagation(); setZoom({ src: href, label }) },
          }, h('img', {
            src: href, alt: label, width: 132, height: 132, style: style.qr,
            onError: () => markBroken(id),
          }))

          const qqCard = h('div', { style: style.qqRow },
            broken.qq === true
              ? h('a', {
                href: QQ_QR_CODE, target: '_blank', rel: 'noreferrer', style: style.imageFallback,
              }, t('support.imageFailed'))
              : qrLink('qq', QQ_QR_CODE, t('support.qq')),
            h('p', { style: style.noteText }, t('support.qqHint', { group: QQ_GROUP })),
          )

          const donation = h('div', { style: style.channelBody },
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0, flex: '1 1 auto' } },
              h('div', { style: style.tabs }, SUPPORT_CHANNELS.map(item => h('button', {
                key: item.id,
                type: 'button',
                style: { ...style.tab, ...(item.id === active.id ? style.tabActive : null) },
                'aria-pressed': item.id === active.id,
                onClick: event => { event.stopPropagation(); setChannel(item.id) },
              }, t('support.channel.' + item.id)))),
              h('p', { style: style.noteText }, t('support.hint')),
            ),
            broken[active.id] === true
              ? h('a', {
                href: active.image, target: '_blank', rel: 'noreferrer', style: style.imageFallback,
              }, t('support.imageFailed'))
              : qrLink(active.id, active.image, t('support.channel.' + active.id)),
          )

          const repoLink = (href, label) => h('a', {
            href, target: '_blank', rel: 'noreferrer', style: style.link,
          }, label)

          /* Close the dialog, then let the Plugins panel show this bundle's own
           * page — the same panel where it can be configured, switched on/off
           * or removed. Absent when the Plugins client plugin is not loaded. */
          const openPluginDetails = () => {
            setSupportOpen(false)
            try { pluginNavigation?.openBundle?.(PACKAGE_NAME) } catch (_error) { /* Plugins panel unavailable */ }
          }

          const project = h('section', { style: style.section },
            h('div', { style: style.sectionTitle }, t('support.project')),
            h('div', { style: style.projectRow },
              h('span', { style: style.projectLabel }, t('support.version')),
              h('span', { style: style.projectValue }, 'v' + PLUGIN_VERSION),
            ),
            h('div', { style: style.projectRow },
              h('span', { style: style.projectLabel }, t('support.repo')),
              h('span', { style: style.repoLinks },
                repoLink(GITHUB_REPO, 'GitHub'),
                h('span', { style: style.linkDivider }, '\u00b7'),
                repoLink(GITEE_REPO, 'Gitee'),
              ),
            ),
            state.pluginNavigation === true
              ? h('div', { style: style.projectRow },
                h('span', { style: style.projectLabel }, PACKAGE_NAME),
                h('button', {
                  type: 'button',
                  style: style.linkButton,
                  'data-files-workbench-plugin-details': '',
                  onClick: openPluginDetails,
                }, t('support.details') + ' \u203a'),
              )
              : null,
          )

          const zoomLayer = zoom === null ? null : h('div', {
            style: style.zoom,
            dir: rtlOf() ? 'rtl' : 'ltr',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': zoom.label + ' — ' + t('support.enlarge'),
            'data-files-workbench-zoom': '',
            onClick: () => setZoom(null),
          },
          h('img', {
            src: zoom.src,
            alt: zoom.label,
            style: style.zoomImage,
            onClick: event => event.stopPropagation(),
          }),
          h('div', { style: style.zoomBar, onClick: event => event.stopPropagation() },
            h('button', {
              type: 'button', style: style.zoomButton, onClick: () => setZoom(null),
            }, t('support.close')),
            h('a', {
              href: zoom.src, target: '_blank', rel: 'noreferrer', style: style.zoomButton,
            }, t('support.openOriginal')),
          ))

          const dialog = h('div', {
            style: style.modalOverlay,
            dir: rtlOf() ? 'rtl' : 'ltr',
            'data-files-workbench-support-dialog': '',
            onClick: () => setSupportOpen(false),
          }, h('div', {
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': t('support.title'),
            style: style.dialog,
            onClick: event => event.stopPropagation(),
          },
          h('div', { style: style.dialogHeader },
            h('h2', { style: style.dialogTitle }, t('support.title')),
            h('button', {
              type: 'button', style: style.closeButton, title: t('support.close'),
              'aria-label': t('support.close'), onClick: () => setSupportOpen(false),
            }, '\u00d7'),
          ),
          h('p', { style: style.dialogSubtitle, 'data-files-workbench-about': '' }, t('support.about')),
          h('section', { style: style.section },
            h('div', { style: style.sectionTitle }, t('support.qq')),
            qqCard,
          ),
          h('section', { style: style.section },
            h('div', { style: style.sectionTitle }, t('support.donate')),
            donation,
          ),
          project))

          return h(React.Fragment, null, dialog, zoomLayer)
        }
