    /* ------------------------------------------------ nginx fold preview */

    /* DOC-21: nginx configuration files get a dedicated code-fold chunk. The
     * host's `documentPreviews` matches only suffixes (`nginx.conf` has no
     * unique suffix and registering `conf` would steal every `.conf`), so the
     * files are claimed by a sidebar tab type whose `canOpen` is the path
     * predicate `nginxPreviewIsNginxPath`: the host sidebar registry filters
     * candidates through it, so every open path picks the nginx tab only for
     * nginx files. Generic `.conf` keeps the host INI preview. The shared
     * special preview body reuses the DOC-17 CodeMirror controller. */

    /** The decoded file path of one file address, if it is a session file. */
    function nginxPathOfAddress(address) {
      if (typeof address !== 'string' || !address.startsWith(FILE_PREFIX)) return ''
      return navAddressPathOf(address, FILE_PREFIX) ?? ''
    }

    /** Register the nginx preview tab type (only nginx files may claim it). */
    function installNginxPreviewFeature() {
      return installSpecialFoldPreview({
        id: NGINX_FOLD_ID,
        kind: NGINX_PREVIEW_KIND,
        canOpen: address => nginxPreviewCanOpen(address, nginxPathOfAddress(address)),
        title: specialPreviewTitle,
        language: 'nginx',
      })
    }
