    const NS = 'filesWorkbench'
    /** The plugin's own page tab kind up to 0.4.x, retired in 0.5.0. */
    const TREE_KIND = 'files-workbench'
    /** The plugin's own preview tab type up to 0.3.x, retired in 0.4.0. */
    const LEGACY_PREVIEW_KIND = 'files-workbench-preview'
    const STORAGE_KEY = 'dsh-files-workbench.state.v1'
    const PLUGIN_VERSION = '0.11.0'
    /** The npm package name, also the id the Plugins panel knows the bundle by. */
    const PACKAGE_NAME = 'dsh-files-workbench'
    const CURRENT_KEY = 'current'

    /** The client files 'dsh-resource://' file addresses under. */
    const FILE_PREFIX = 'dsh-resource://file/'

    /** The store key for a session; the slot may render before one commits. */
    function sessionKey(sessionId) {
      return sessionId ?? CURRENT_KEY
    }
    const GITHUB_REPO = 'https://github.com/laraveladmin-cn/dsh-files-workbench'
    const GITEE_REPO = 'https://gitee.com/zsping1989/dsh-files-workbench'

    /* ------------------------------------------------------------ community */

    const QQ_GROUP = '391528810'
    const QQ_QR_CODE = 'https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png'
    const SUPPORT_CHANNELS = [
      { id: 'alipay', image: 'https://www.laraveladmin.cn/dist/img/alipay.jpg' },
      { id: 'wechat', image: 'https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg' },
    ]
