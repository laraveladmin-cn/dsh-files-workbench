# 项目规则 · AGENTS.md

> 给每一次新会话的硬性约定。改代码/文档前先读本页。

## 项目是什么

- `dsh-files-workbench`：DeepSeek Harness 右侧栏插件。不新建页面，只增强宿主自带的「工作区文件」页：打开即自动点亮图钉并分栏，点击文件交给 DSH 原生预览——**默认每个文件新标签**（编辑器式，点已开文件聚焦去重），标题栏的「工作区树」图标菜单里可切回原位替换（菜单：固定 / 新标签预览 / 原位预览 / 显示隐藏文件/目录 / 分隔线 / **复制路径按钮 · 定位图标 · 代码点击跳转 · 选中右键菜单 · 粘贴到对话 · 打开软链接目标 · 分段预览超限文件** 七个功能开关 / 分隔线 / 关于与支持；固定行右侧显示「已固定 / 未固定」，点选项不自动关闭）。原生预览头部另有**预览操作组**（0.12.0）：一个控件点开宿主菜单，含「复制路径 / 粘贴到新会话 / 粘贴到最近会话」；预览里选中代码后右键也有一级三项「复制选中内容 / 粘贴到新会话 / 粘贴到最近会话」，添加时把文件路径 + 行列起止 + 代码写入目标会话输入框（不自动发送）并切到该会话。
- 纯 JavaScript，**单文件产物 + 分节源码**：宿主只加载 `client.js`（`window.__ModuleLoader__` 入口）；仓库里它由 `src/client/*.js` 的 27 个有序分节组装（`npm run build`），**不要手改 `client.js`**。`index.js` 是 Host half：只注册 `/files-workbench/lsp` 三条 LSP 只读路由 + `/files-workbench/resolve` 软链接解析路由（缺服务时 setup 自动配置），`webServer` 懒注入，没有 Web 载体的 profile 照常加载。
- 资源：`src/client/*.js`（分节源码，每文件 ≤800 行，`test/source.test.mjs` 守护；超限分段预览的文案/纯模型/UI 分别在 `13-large-strings.js`、`75-large-model.js`、`75-large-preview.js`）、`i18n/*.json`（19 语言，生成到 `src/client/10-i18n.js`）、`locale/*.json`（插件管理页标题/描述）、`docs/`（需求/实现/详情页/多语言 README）、`test/`、`scripts/`。

## 必须遵守

1. **测试全绿才能提交**：`npm run build`（改过 `src/client/` 或 `i18n/` 后）+ `npm test` + `npm run check`（`check:client`/`check:i18n`/`check:docs` 全链）。失败先修。
2. **i18n 只改源文件**：改 `i18n/<locale>.json`，然后 `npm run build`（`build-i18n` 生成 `src/client/10-i18n.js`，`build-client` 再组装 `client.js`）；不要手改 `src/client/10-i18n.js` 或 `client.js` 里 `// i18n:begin` 与 `// i18n:end` 之间的内容。新增文案键时**19 份词典必须同时补齐**，`--check` 会校验键集合。
3. **README/详情页链接自动生成**：新增语言时加 `docs/readme/<locale>.md`、`docs/DETAIL.<locale>.md`、`i18n/<locale>.json`、`locale/<locale>.json`，在 `scripts/build-lang-switch.mjs` 的 `LOCALES` 加一行，再跑 `node scripts/build-lang-switch.mjs`；不要手写语言切换行。`<!--LANG_SWITCH-->` 注释必须独占一行、链接在下一行——Markdown 会把以 `<!--` 开头的行整体当 HTML 块，同一行的链接不会解析。插件详情页（`docs/DETAIL.*.md`）由宿主的 Markdown 渲染器绘制，**会丢弃相对链接**，所以脚本给 DETAIL 生成的是 GitHub 绝对地址；README / `docs/readme/*.md` 才用相对链接，别把两者对调（`test/docs.test.mjs` 会校验）。
4. **版本按 semver**：修 bug → patch，新功能 → minor，破坏性 → major；同时写 `CHANGELOG.md` 新节并更新 `package.json` version。
5. **只用宿主公开 API**：右侧栏用 `ctx.sidebarRight` / `ctx.sidebarRightTabs`；预览打开方式默认「每文件新标签」（`ensurePreviewPane` 的首个预览接管宿主默认页，之后一律新标签），标题栏图标菜单里的「新标签预览 / 原位预览」两项可切 `replace` 原位替换（固定后才有意义）；固定行用稳定标签「固定」并在右侧显示当前状态「已固定 / 未固定」，入口图标固定时带小圆点；单入口图标 + 菜单（固定 / 新标签预览 / 原位预览 / 显示隐藏文件/目录 / 分隔线 / 关于与支持）且点选项不自动关闭菜单，是 0.8.2 起、0.9.0 增补「显示隐藏文件/目录」的形态，`replace` 下 ⌘/Ctrl 点击仍强制新标签；重载后宿主会恢复两栏布局而插件内存为空，点击前先用 `adoptPreviewPane` 采用宿主已画出的预览栏（不读写 `dsh.sidebar-right.v1.*`），栏被关闭合并时重新拆栏；用户拖过的分栏宽度按会话记录（`ratios`，clamp 16%–84%），预览栏合并后再次拆栏时自动恢复：`MutationObserver` 在分隔条插入时立即合成拖动（赶在该帧绘制前），最多 2 帧校正、失败静默回退；宿主恢复的旧预览栏 id 必须先经 `rememberedPreviewPane` 校验仍在 DOM（失效则清指针再 adopt/拆栏），启动时 `files-workbench: restored split width` 会在画出树后立即 adopt + 恢复宽度；固定态下宿主入口的纯文件打开（如对话里的文件链接）由 `files-workbench: host file opens` 包装层在宿主落笔前转进预览栏（`plainSidebarOpen` 判定，`params` 透传），不先落树栏；对话里的网页链接（HTTP(S)，宿主以 browser 标签打开）由 `files-workbench: host browser links` 包装层在固定态下改落预览栏（`plainTabOpen` 判定 + `params.url`，复用 `ensurePreviewPane` 的 adopt/重新分栏，其余打开与异常走宿主），不再盖住左侧树；重载后 adopt 宿主已恢复的分栏时也恢复宽度；树用 `renderFactorySlot('sidebar.files.navigator', …)`；**菜单「显示隐藏文件/目录」不复制宿主状态**：宿主树自带隐藏项过滤，开关是宿主搜索栏的眼睛按钮（`[data-files-show-hidden]`，选择存在宿主的 `dsh.sidebar-files.workspace-search.v1`，按工作区），插件行只转发一次点击——bar 收起时先点 `[data-files-search-toggle]` 打开、按下眼睛、同一任务内再收起（不留可见中间态），勾选态优先读眼睛的 `aria-pressed`、眼睛不在 DOM 时读宿主存的工作区偏好；宿主没有该开关时行是 no-op、不报错；**点文件用 `ctx.sidebarRight.openResource` 交给宿主原生预览渲染**（普通预览不由插件读取文件内容、不自绘；唯一例外是规则 18 的 `too-large` 分段兜底：只通过宿主既有 `readBytes` 按 256 KiB 窗口只读，不新增路由、不写文件）。「关于与支持」里的「插件详情」用 `ctx.inject(['pluginNavigation'])` 调插件管理的 `openBundle('dsh-files-workbench')`——服务由 `@deepseek-ai/dsh-client-ui-plugin-manager` 通过 `reflect.provide` 暴露，只能运行时获取，不要直接操作插件管理页 DOM。不替换宿主 UI、不读其它插件 DOM、不碰文件写入权限。
6. **文档索引同步**：新增/修改需求相关文档后，更新 [`docs/README.md`](docs/README.md) 的表格与状态。
7. **不要声称官方推荐**：可以写「收录于社区插件目录」，不得写「官方推荐/审核通过」。
8. **凭据不落仓库**：token、登录态只放 `~/.dsh/` 或环境变量。
9. **社区与支持入口**：QQ 群 **391528810** 与赞助二维码集中在「关于与支持」对话框（入口在文件页标题栏图标的菜单里）；对话框标题下先说明**这是哪个插件**（`support.about`），并显示**插件版本号、GitHub/Gitee 仓库链接、npm 包名与「插件详情 ›」**（经 `pluginNavigation.openBundle` 跳到 DSH 插件管理里本插件的详情页，可启用/停用/配置）；点二维码在应用内放大（不跳浏览器，Esc 先关放大层再关对话框）。文案改 `i18n/*.json` 的 `support.*`（19 份同步，共 17 个 support 键），README/详情页的交流与支持章节由 `npm test` 校验群号与外链；二维码/收款码用外链，不放进仓库。详见 [`docs/实现记录.md`](docs/实现记录.md) §7 与 §9。

10. **预览代码跳转（0.10.0）**：客户端只读宿主预览的 DOM 契约（`[data-sidebar-right-tab]`、`[data-code-preview]` + `pre .line`、`[data-textpreview-plain]` + `[data-textpreview-line]`），绝不包裹/插入/修改宿主节点；唯一自建节点是 `document.body` 上带 `data-files-workbench-underline` 的下划线。跳转只走 `ctx.sidebarRight.openResource`：跨文件**按预览模式**（`tabs` 用 `paneId` 新标签、`replace` 用 `replaceTab` 原位）、同文件只递 `params.line`、Shift 强制新标签，并在开新标签前写 `routedAt` 防原生预览路由重复搬运。Host 路由只读、不返回文件内容；查询根优先会话 `cwd` 内更近的项目标记根（monorepo 子项目），否则会话 `cwd`；工作区外文件从目录向上探测项目标记（`composer.json`/`package.json`/`tsconfig.json`/`.git` 等），不强制 `cwd` 包含；`host/lsp-route.js` 可单测，`65-nav-model.js` 保持纯函数（新增规则时先补 `test/nav-model.test.mjs`）。等待体验：超过 1.2s 显示带实时秒数的常驻提示（`navActiveQuery`，可取消），超时提示「查询超时（Ns）」；关闭安装对话框后再次点击同一扩展名只出轻提示，提示上带「配置语言服务」按钮（`data-files-workbench-nav-action` → `navReopenInstall`，只重新探测并打开对话框、不自动安装），不刷新页面也能回来安装；`.vue` 先调 setup 探测版本：Volar 3.x 无法在通用通道完成定义（委托编辑器侧 tsserver），必须切到 pin 的 `@vue/language-server@1.8.27`（`requiredMajor: 1`、`initStyle: 'tsdk'`）；needs-install 时弹一键安装，装完提示完全重启 DSH。Vue 查询超时 20s。TS 系扩展名在答案为空/冷启动时按 `realpath` 比较并最多 3 轮退避重试；仍无解时 `host/js-imports.js` 用相对导入解析回退（不猜 `@/` 别名）。Volar 1.x 对模板组件标签返回空，`host/vue-sfc.js` 用**项目自带的官方 `vue/compiler-sfc`** 解析标签/import 后复用 `ctx.lsp` 查 import 定义（`.vue` 只在 Host 读取用于解析、不返回内容）。提示卡片的 × 关闭图标在右上角（绝对定位），长提示 12s 自动消失。Host 状态路由的 `hostRevision` 与客户端 `NAV_HOST_REVISION` 不匹配时提示完全重启 DSH（Host 半只在启动时加载）。`.html/.htm` 在查询 LSP 前走 `host/html-css.js` 回退（class/id → 文档引用的样式表/内联 style 选择器，支持 `.scss/.less/.sass/.styl`、LESS 嵌套、`@use/@import` partial、缩进 Sass/Stylus；点 `href`/`src` 文件引用 → 打开目标文件，`@use/@forward/@import` 模块路径 → 打开被引用文件；不需要 lsp seam；未命中返回空结果不弹安装）。provider 的 `initialize` 带 `workspaceFolders` 并在 `initialized` 后发 `workspace/didChangeWorkspaceFolders`（gopls 建 view 所需，其它服务器忽略）。非 npm 服务器（gopls/rust-analyzer/csharp-ls/ruby-lsp）由 `server-catalog.manualInstall` 给出精确命令与工具链要求，setup 在未授权时返回 `needs-manual-install` 与可复制指引；对话框主按钮带 `runManual: true` 时调用 `host/toolchains.js` 的 `bootstrapToolchain`（Go/Rust/.NET：官方源下载+校验+安装到 `~/.dsh/toolchains`，写 `toolchains/bin/*-dsh` 包装脚本），成功后重新探测/注册/持久化；Ruby/Windows 返回 `toolchain-unavailable`/`unsupported-platform` 回退复制；`detectLaunch` 额外查找 `~/go/bin`/`~/.cargo/bin`/`~/.dotnet/tools`/gem bin。Rust 安装器下载物**必须命名为 `rustup-init`**（rustup 按 argv[0] 分派，别的文件名报 `unknown proxy name`）并补 `rust-src` 组件；C# **固定 `csharp-ls@0.14.0` 搭配 .NET 8**（更新版 csharp-ls 目标 net11，.NET 8 会报误导性的「找不到 DotnetToolSettings.xml」），`DOTNET_CLI_HOME`/`NUGET_PACKAGES` 指向 toolchains 内避免写 `~/.dotnet`/`~/.nuget`；`host/stdio-provider.js` 对首次定义查询的 `-32801 content modified`/空结果做冷启动重试（首次成功前最多 6 次、250ms 递增退避），所以 `.rs`/`.cs` 第一次点击等几秒属正常。不会 sudo，工具链本身缺失时失败并保留可复制命令；没有创建会话/预填 composer 的公开 API，不要用 DOM 操作实现"新建会话自动发送"。npm 安装失败/缺 npm 时返回 `install-failed`/`install-unavailable` + `command`，对话框切复制模式而非死路。缺语言服务时由 Host 半自动配置：`server-catalog` 只读探测，`stdio-provider` 在运行时向 `ctx.lsp` 注册（不 import profile 包），`auto-setup` 仅在用户点击触发后写 profile 补丁（专用 `lsp-stdio-auto` 标记块 + `.files-workbench-auto.bak` 备份），npm 安装只在用户点「一键安装并启用」后执行；provider 进程环境必须经 `scrubEnvironment` 清洗。

11. **发布与推广按清单走**：发版/上架/推广只按 [`docs/RELEASING.md`](docs/RELEASING.md) 与 [`docs/PROMOTION.md`](docs/PROMOTION.md) 执行；`market/index.json` 只能由 `npm run index` 生成（改完跑 `npm run check:index`）；npm 发布必须用 `python3 scripts/publish-npm.py`（2FA 需 TTY，勿直接 `npm publish`），token 过期先 `python3 scripts/npm-login.py` 并把授权链接交给用户；GitHub Release 由 `.github/workflows/release.yml` 在推 `v*` tag 时自动创建（仓库 `GITHUB_TOKEN`，无需 PAT）；GitHub Discussions、repo topics、awesome-dsh-plugin PR 仍需用户浏览器操作或 PAT，不得声称「官方推荐」。

12. **预览功能开关（0.11.0 / 0.12.0 / 0.13.0）**：`25-store.js` 的 `features`（全局，默认全开）控制「复制路径按钮 / 定位图标 / 代码点击跳转 / 选中右键菜单 / 粘贴到对话 / 打开软链接目标 / 分段预览超限文件」七个开关。开关行在「工作区树」菜单分隔线组里（`data-files-workbench-toggle-*`）；关闭复制路径/定位只隐藏对应头部动作，关闭跳转必须由 `installNavigationFeature()` 真正移除监听、下划线、选择器与提示并停止向 Host 查询；关闭「选中右键菜单」（`features.selectionMenu`）必须由 `installSelectionActions()` 移除 `contextmenu` 监听、右键恢复宿主默认菜单；关闭「粘贴到对话」（`features.addToChat`）只去掉两个菜单里的会话条目（右键只剩「复制选中内容」、头部组只剩「复制路径」），不再影响右键接管；关闭「分段预览超限文件」（`features.segmentedPreview`）只隐藏 `too-large` 空态的分段入口并让普通打开回到宿主原生预览，已打开的分段标签保留（规则 18）；文案 `NAV_MENU_STRINGS` 放在 `12-nav-strings.js`，不要塞回 `10-i18n.js`（行数预算）。需求见 [DOC-06](docs/需求-03-功能开关.md)、[DOC-08](docs/需求-05-选中代码操作.md) 与 [DOC-09](docs/需求-06-超限文件分段预览.md)，实现记录 §27 / §40 / §41。

13. **软链接文件预览（0.11.0）**：宿主 `file` 资源用 `lstat` 拒绝最终符号链接，插件打开前调 Host 半 `POST /files-workbench/resolve`（`host/paths.js`，只读、只返回路径）拿到 `realpath`，再用真实路径重建 `fileAddressOf` 地址交给原生预览；固定态树拦截（`70-files-actions.js`）与纯文件打开包装层（`76-registration.js`）都要走这条链路，悬空链接提示 `NAV_MENU_STRINGS.brokenSymlink`（含 `{target}`）；菜单开关 `features.symlinks` 关闭后不再发解析请求、恢复宿主原行为。取舍：预览标题与复制路径显示的是目标真实路径。

15. **语言跳转冒烟、TS 冷启动与 Vue 兼容版本（0.11.0）**：`host/lsp-route.js` 对 TS 系扩展名每个工作区根的首次查询，若结果疑似冷启动答案（唯一位置在请求文件内且行号在点击位置之前）则等 `WARMUP_RETRY_MS` 后重查一次；插件自带 provider 声明 `window.workDoneProgress`、等初始化进度结束再提问，并用 `languageIdFor` 推导 `didOpen` 语言 ID。冒烟 `npm run verify:languages`，需求/验证见 `docs/语言服务.md` 实测记录、实现记录 §31。

16. **预览路径复制（0.11.0）**：原生预览头部动作区最左端、宿主 `open-in-app` 控件（默认 `order: 0`）左边是插件的「复制路径」按钮，注册在 `sidebar.right.tab.document.actions` 的独立条目 `dsh-files-workbench/copy-path`（`order: -5`），与固定状态无关、任何预览都显示。点击只把槽位 owner prop `absolutePath`（绝对路径，不拼 `dsh-resource://`、不加引号/换行）经 `navWriteClipboard` 写入剪贴板（async API 优先、隐藏 textarea 回退）；成功换对勾并显示 `preview.copiedPath`，失败显示 `preview.copyPathFailed`，约 1.6 秒恢复，连续点击以最后一次为准。只复用宿主 sprite `dsw-icon-copy-outline-regular`，不改宿主节点、不读文件内容；新增文案键必须 19 份 `i18n/*.json` 同步（`preview.copyPath` / `preview.copiedPath` / `preview.copyPathFailed`）。需求见 [DOC-05](docs/需求-02-预览路径复制.md)，实现记录 §26 / M25。 0.12.0 起该按钮不再单独注册：`order: -5` 的条目改为「预览操作组」（复制路径 / 粘贴到新会话 / 粘贴到最近会话，见规则 17），复制路径走宿主菜单项，行为与文案不变。

17. **预览选中代码操作与「粘贴到对话」（0.12.0 引入，0.13.0 优化显示文案；内部键 `addToChat` 不变）**：客户端分节 `73-selection-actions.js` 只读宿主预览 DOM 的选区（`[data-code-preview] pre .line` / `[data-textpreview-plain] [data-textpreview-line]`），按行元素 + `Range` 算 1-based 行列，**不写宿主 DOM**；0.14.0 起也接管渲染型预览的选区：Markdown 渲染 body（`[data-document-markdown]`）与 PDF/Office body（`[data-pdf-preview]` 的 pdf.js 文本层，页码读 `[data-pdf-page]`）——这两类没有源码行锚，引用改为 `File: <路径>` +（PDF/Office 另加 `Pages: <起>-<止>`）+ 选中文本（`textOnly`，**不编造行列**），summary 的 label 用文件名（带页码）、body 用选中文本；HTML（宿主 sandbox 隔离子 iframe，父页面读不到选区）、Excel（`@fortune-sheet/react` 画布）、图片/二进制不接管；右键仅在有非空选区时接管，菜单通过 `ctx.contextMenus` 注册自定义 target `previewSelection`（`{sessionId,path,startLine,startColumn,endLine,endColumn,text}`）与 `previewFile`（头部组 `{sessionId,path}`），图标注册在 `contextMenu.icon` 槽位，不要自绘菜单。菜单是**一级三项**（复制选中内容 / 粘贴到新会话 / 粘贴到最近会话），不要再给「粘贴到新会话」「粘贴到最近会话」包二级子菜单（`children`）。引用格式：quote 文本 = `File: <绝对路径>` + `Range: 起行:起列-止行:止列` + 围栏代码；summary = `{label:<文件名> <范围>, title:<路径>, detail:<范围>, body:<代码>}`。写入走 **公开 API**：`ctx.sessions.scope(id)?.get('conversation')?.input.for(scope)?.insertQuote(text, summary)`，之前先 `ctx.uiWorkspace.openSession(id)` 切会话；粘贴到新会话用 `ctx.uiWorkspace.connectWorkspace(workspaceId)`（`ctx.workspaces` 里按 cwd/filePath 找 workspace），无 workspace 时 `ctx.sessions.create({ cwd })`；粘贴到最近会话 = Host 会话列表按序第一条同 `cwd`、非子代理/子会话。**只填草稿，不自动发送**；composer 未就绪时轮询 ≤4s，失败用 `ctx.contextMenus.notify` 提示 `chatFailed`。头部 `sidebar.right.tab.document.actions` 的 `order: -5` 是一个操作组（复制路径 / 粘贴到新会话 / 粘贴到最近会话），不再单独注册复制按钮；`60-apply.js` 的 inject 必须含 `contextMenus`/`sessions`/`workspaces`/`uiWorkspace`。右键接管由 `features.selectionMenu` 控制（关闭后移除 `contextmenu` 监听、恢复宿主默认菜单），菜单里的会话条目由 `features.addToChat` 控制（显示名为「粘贴到对话」；关闭后右键只剩「复制选中内容」、头部组只剩「复制路径」），两者独立。需求见 [DOC-08](docs/需求-05-选中代码操作.md) 与 [DOC-06 增补](docs/需求-03-功能开关.md)，实现记录 §40。桌面版 Electron 原生右键菜单是否被 `preventDefault` 完全抑制未经桌面端验证，改动该监听时优先复测。

18. **超限文件分段预览（0.13.0，唯一自绘预览例外）**：宿主文本预览按行分页，单行 > 2 MiB 时报 `workspace-file/too-large`，重试无解。唯一例外：只在 `sidebar.right.tab.document.unpreviewable` 空态、且外层 `[data-textpreview-failed="workspace-file/too-large"]` 时，于宿主「打开」控件右侧同排显示「分段预览」按钮（`data-files-workbench-segmented-open`；只读 DOM 标记，不改宿主节点；`not-text`/二进制不显示）。点击用同一文件地址 `openResource(address, { kind: LARGE_PREVIEW_KIND, replaceTab })` 替换失败标签；tab 类型 `files-workbench-large-preview` 声明 file patterns，但 `canOpen` 只对 `largePendingOpen` 或已打开的同类标签为 true，普通文件仍归宿主；`62-panel.js` 的 `openPreviewTabOf` 必须在开关关闭时过滤该类标签。读取只用宿主既有 `remote.workspaceFiles.readBytes(sessionId, path, { range: { offset, length } }, signal)`：窗口 256 KiB、`workspace-file/too-large` 时减半至 16 KiB、一次一个在途请求、翻页/跳转/关标签 abort、20 s 超时、版本变化回到首段；不新增 Host 路由、不写文件、不累积整文件。渲染上限：每段 2,000 行（预留长行硬切预算）、每显示行 2,000 code point、单段文本 ≤256 KiB、无语法高亮；UTF-8 只回退不完整尾字符、非法字节替换并提示、BOM/NUL/CRLF 处理；顺序翻页绝对行号，跳转后不显示累计行号。开关 `features.segmentedPreview` 默认开；菜单行 `data-files-workbench-toggle-segmented` 为第七个开关，关闭只隐藏入口并让普通打开回宿主，已打开分段标签保留。文案在独立命名空间 `filesWorkbenchLarge` + `13-large-strings.js`（26 键 × 19 语言，`test/large-strings.test.mjs`），纯规则在 `75-large-model.js`（`test/large-model.test.mjs`），UI/入口在 `75-large-preview.js`。宿主升级若改 `data-textpreview-failed`/`unpreviewable` 契约，入口应自然消失（不可误开），升级后必须复测。入口按钮必须与宿主空态 36px/12px 的「打开」动作按钮同排（10px 间距、同 border-l2、14px 字号、18px 图标）；宿主 slot wrapper 默认 inline `display: contents`，只在入口可见时用 `[data-slot="sidebar.right.tab.document.unpreviewable"]:has(> [data-files-workbench-segmented-entry])` + `display:flex !important` 改成居中 flex row，入口隐藏/开关关闭/`not-text` 时回退宿主纵向布局；查看器控件用 `--dsw-radius-sm` 与 `--dsw-alias-*`/`--ds-font-family-code` 主题 token，禁止硬编码颜色。需求见 [DOC-09](docs/需求-06-超限文件分段预览.md)，实现记录 §41。

## 验证方式

- 静态：`npm run build`；`node --check client.js`；`npm test`；`npm run check`。
- 端到端：用 dsh CLI 在 `/tmp` 建隔离 profile（`DSH_HOME=/tmp/dsh-home-test`，`dsh --profile testfw --from-default-profile web`），`dsh plugin --profile testfw add <本目录>`，`dsh testfw --port 63888` 起真实宿主；细节见 `docs/实现记录.md` §3.2。
- 页面实测清单 M1–M28 与需求文档 AC-01…AC-48（增量需求文档另有 AC-51…AC-74）的对照见 `docs/实现记录.md` §4 与 §26；功能开关见 §27；超限分段预览见 §41；聊天网页链接见 §42；渲染型预览选中文本入对话见 §43。
- 真实 UI 点击回归：隔离 profile + headless Chrome CDP（§34 方法/结果）；选中代码操作/粘贴到对话的 CDP 验收见实现记录 §40；语言跳转冒烟：`npm run verify:languages`（真实服务器 + 真实 Host 路由，输出 PASS/FAIL 与扩展名探测；当前 Python/TS/JS/React TSX/React JSX/PHP PASS；Go/Rust/C#/Ruby 为系统二进制，会给出可复制命令；Java 走 npm 一键安装，失败回退为可复制命令；Vue 需 `@vue/language-server@1.8.27`。

## 目录速览

```
client.js                 # 组装产物（勿手改；由 src/client 组装）
src/client/*.js           # 分节源码：banner/入口/i18n/meta/store/icons/styles/apply/helpers/组件/注册（每文件 ≤800 行）
                          # 代码跳转：12-nav-strings（19 语言安装提示）/65-nav-model（纯规则）/67-nav-dom（只读预览 DOM）/69-nav-io（请求/导航/历史）/71-nav-ui（按钮、浮层、缺服务引导）
                          # 选中操作：73-selection-actions（右键菜单/头部操作组/粘贴到对话）
                          # 超限分段：13-large-strings（19 语言文案）/75-large-model（纯模型）/75-large-preview（入口/分段 tab/UI）
index.js                  # Host half：LSP 三条只读路由（status/query/setup）+ /files-workbench/resolve（懒注入 webServer）
host/lsp-route.js         # 查询/状态路由 + 可单测纯函数
host/server-catalog.js    # 已知语言服务器目录、探测、npm 安装与路径定位
host/stdio-provider.js    # 插件自带最小 stdio LSP provider（运行时注册，无需 profile 导入）
host/auto-setup.js        # setup 路由：探测→可选安装→运行时注册→持久化 profile 补丁
host/paths.js             # 软链接解析只读路由（realpath/readlink，供预览打开前跟随目标）
i18n/*.json               # 19 语言文案源
locale/*.json             # 插件管理页标题/描述
scripts/build-client.mjs  # src/client/*.js → client.js（`npm run build`）
scripts/build-i18n.mjs    # i18n/*.json → src/client/10-i18n.js
scripts/build-lang-switch.mjs  # 语言切换行生成
scripts/verify-languages.mjs  # 语言跳转冒烟（真实服务器 + 真实路由）
docs/README.md            # 文档索引（先读这里）
docs/需求-01-预览代码点击跳转.md  # 0.10.0 增量需求（DOC-01）
docs/需求-02-预览路径复制.md      # 0.11.0 增量需求（DOC-05）
docs/需求-03-功能开关.md          # 0.11.0 增量需求（DOC-06）
docs/需求-04-软链接文件预览.md      # 0.11.0 增量需求（DOC-07）
docs/需求-05-选中代码操作.md        # 0.12.0 增量需求（DOC-08）
docs/需求-06-超限文件分段预览.md      # 0.13.0 增量需求（DOC-09）
docs/语言服务.md           # 代码跳转前提：lsp-stdio 各语言配置模板与错误码对照
docs/需求文档.md           # 需求与验收（v0.27，§0 为 0.5.x 行为约定 + 0.6.x/0.7.x/0.8.x/0.8.1–0.8.6/0.9.0/0.13.1/0.14.0 增补）
docs/实现记录.md           # 实现映射与验证记录（v1.45，§37 一键工具链引导、§38 文档/样式文件跳转、§39 轻提示重开安装对话框、§40 选中代码操作与添加到对话、§41 超限文件分段预览、§42 聊天网页链接落预览栏、§43 渲染型预览选中文本入对话）
docs/readme/*.md          # 译文 README（18 份）
docs/DETAIL.*.md          # 插件详情页（19 份）
docs/images/              # 截图
test/client.test.mjs      # 客户端契约测试（菜单/固定/预览路由）
test/i18n.test.mjs        # i18n 结构测试
test/source.test.mjs      # 分节行数 / 组装新鲜度守护
test/nav-model.test.mjs   # 代码跳转纯规则（取词/UTF-16 列/地址解码/缓存）
test/host-route.test.mjs  # Host 路由契约（校验/错误码/位置归一）
test/paths.test.mjs       # 软链接解析路由（普通/有效/悬空/非法路径）
```
