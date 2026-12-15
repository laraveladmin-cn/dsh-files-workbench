        /* ------------------------------------- file operations create dialog */

        /* New file / new folder dialog (P1 follow-up): same shell, validation
         * and focus behavior as rename; the host route enforces the workspace
         * fence, platform name rules, no-overwrite and read-only sessions. */
        function CreateDialog({ target, kind }) {
          const isFolder = kind === 'directory'
          const [name, setName] = React.useState('')
          const [busy, setBusy] = React.useState(false)
          const [touched, setTouched] = React.useState(false)
          const [serverError, setServerError] = React.useState('')
          const inputRef = React.useRef(null)
          const validation = fileOpsValidateName(name, { platform: fileOpsPlatform() })
          React.useEffect(() => { inputRef.current?.focus?.() }, [])
          const closeDialog = () => {
            if (busy) return
            closeFileOps()
          }
          React.useEffect(() => {
            const onKeyDown = event => {
              if (event.key !== 'Escape') return
              if (searchBarIsOpen() === true) return
              event.stopPropagation()
              closeDialog()
            }
            window.addEventListener('keydown', onKeyDown, true)
            return () => window.removeEventListener('keydown', onKeyDown, true)
          }, [busy])
          const submit = async () => {
            setTouched(true)
            if (busy || validation.ok !== true) return
            setBusy(true)
            setServerError('')
            const outcome = await fileOpsCreate(target.sessionId, target.path, name, kind)
            if (outcome.ok === true) {
              setBusy(false)
              closeFileOps()
              return
            }
            setBusy(false)
            setServerError(fileOpsText(fileOpsErrorKey(outcome.code)))
          }
          const shownError = serverError !== ''
            ? serverError
            : (validation.ok !== true && (touched || name !== '')
              ? fileOpsText(fileOpsErrorKey(validation.code))
              : '')
          const title = isFolder ? fileOpsText('newFolderTitle') : fileOpsText('newFileTitle')
          const placeholder = isFolder ? fileOpsText('folderNamePlaceholder') : fileOpsText('fileNamePlaceholder')
          return fileOpsDialogShell(title, closeDialog, fileOpsStyle.smallDialog, [
            h('p', { key: 'path', style: fileOpsStyle.path, title: target.path }, target.path),
            h('label', { key: 'field', style: fileOpsStyle.field },
              h('span', { style: fileOpsStyle.label }, fileOpsText('newNameLabel')),
              h('input', {
                ref: inputRef,
                type: 'text',
                value: name,
                placeholder,
                style: fileOpsStyle.input,
                'data-files-workbench-create-input': '',
                onChange: event => { setName(event.target.value); setServerError('') },
                onKeyDown: event => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    void submit()
                  }
                },
              })),
            shownError === '' ? null : h('p', { key: 'error', style: fileOpsStyle.error, role: 'alert', 'data-files-workbench-create-error': '' }, shownError),
            h('div', { key: 'actions', style: fileOpsStyle.actions },
              h('button', {
                type: 'button',
                style: fileOpsStyle.secondary,
                disabled: busy,
                onClick: closeDialog,
              }, fileOpsText('cancel')),
              h('button', {
                type: 'button',
                style: fileOpsButton(fileOpsStyle.primary, busy || validation.ok !== true),
                disabled: busy || validation.ok !== true,
                'data-files-workbench-create-submit': '',
                onClick: () => { void submit() },
              }, busy ? fileOpsText('creating') : fileOpsText('createConfirm'))),
          ])
        }
