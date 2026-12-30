        /* ---------------------------------------------------- file addresses */

        function encodeSegment(value) {
          return encodeURIComponent(value).replace(/%3A/gi, ':')
        }

        function encodePath(path) {
          return path.split('/').map(encodeSegment).join('/')
        }

        /**
         * The `WorkspaceLocation` the workspace-files Remote expects since
         * DSH 0.4.0: `{ path, hostId? }`, never a bare path string. Keep the
         * key absent for the local filesystem so older and newer Hosts agree.
         * @param path - absolute file or directory path.
         * @param hostId - non-local execution host id, when known.
         * @returns the location argument for read/readBytes/list/stat.
         */
        function workspaceFileLocation(path, hostId) {
          return typeof hostId === 'string' && hostId !== ''
            ? { path, hostId }
            : { path }
        }

        /**
         * The address the native file page would have produced for a tree row
         * (`fileAddressFor(sessionId, root, path)` from the host's workspace
         * path helpers). Rows carry workspace paths, so relative ones are joined
         * to the tree root the navigator drew.
         */
        function fileAddressOf(sessionId, root, path) {
          const absolute = path.startsWith('/') || /^[A-Za-z]:[\\/]/.test(path)
            ? path
            : root.endsWith('/') ? root + path : root + '/' + path
          return FILE_PREFIX + 'session/' + encodeSegment(sessionId) + '/' + encodePath(absolute)
        }
