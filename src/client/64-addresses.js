        /* ---------------------------------------------------- file addresses */

        function encodeSegment(value) {
          return encodeURIComponent(value).replace(/%3A/gi, ':')
        }

        function encodePath(path) {
          return path.split('/').map(encodeSegment).join('/')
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
