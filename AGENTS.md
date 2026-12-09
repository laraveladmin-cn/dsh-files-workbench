# 项目规则 · AGENTS.md

> 给每一次新会话的硬性约定。改代码/文档前先读本页。

## 项目是什么

- `dsh-files-workbench`：DeepSeek Harness 右侧栏插件。不新建页面，只增强宿主自带的「工作区文件」页：打开即自动点亮图钉并分栏，点击文件交给 DSH 原生预览——**默认每个文件新标签**（编辑器式，点已开文件聚焦去重），标题栏的「工作区树」图标菜单里可切回原位替换（菜单五项：固定 / 新标签预览 / 原位预览 / 显示隐藏文件/目录 / 分隔线 / 关于与支持；固定行右侧显示「已固定 / 未固定」，点选项不自动关闭）。
- 纯 JavaScript，**单文件产物 + 分节源码**：宿主只加载 `client.js`（`window.__ModuleLoader__` 入口）；仓库里它由 `src/client/*.js` 的 18 个有序分节组装（`npm run build`），**不要手改 `client.js`**。`index.js` 是空的 Host half。
- 资源：`src/client/*.js`（分节源码，每文件 ≤800 行，`test/source.test.mjs` 守护）、`i18n/*.json`（19 语言，生成到 `src/client/10-i18n.js`）、`locale/*.json`（插件管理页标题/描述）、`docs/`（需求/实现/详情页/多语言 README）、`test/`、`scripts/`。

## 必须遵守

1. **测试全绿才能提交**：`npm run build`（改过 `src/client/` 或 `i18n/` 后）+ `npm test` + `npm run check`（`check:client`/`check:i18n`/`check:docs` 全链）。失败先修。
2. **i18n 只改源文件**：改 `i18n/<locale>.json`，然后 `npm run build`（`build-i18n` 生成 `src/client/10-i18n.js`，`build-client` 再组装 `client.js`）；不要手改 `src/client/10-i18n.js` 或 `client.js` 里 `// i18n:begin` 与 `// i18n:end` 之间的内容。新增文案键时**19 份词典必须同时补齐**，`--check` 会校验键集合。
3. **README/详情页链接自动生成**：新增语言时加 `docs/readme/<locale>.md`、`docs/DETAIL.<locale>.md`、`i18n/<locale>.json`、`locale/<locale>.json`，在 `scripts/build-lang-switch.mjs` 的 `LOCALES` 加一行，再跑 `node scripts/build-lang-switch.mjs`；不要手写语言切换行。`<!--LANG_SWITCH-->` 注释必须独占一行、链接在下一行——Markdown 会把以 `<!--` 开头的行整体当 HTML 块，同一行的链接不会解析。插件详情页（`docs/DETAIL.*.md`）由宿主的 Markdown 渲染器绘制，**会丢弃相对链接**，所以脚本给 DETAIL 生成的是 GitHub 绝对地址；README / `docs/readme/*.md` 才用相对链接，别把两者对调（`test/docs.test.mjs` 会校验）。
4. **版本按 semver**：修 bug → patch，新功能 → minor，破坏性 → major；同时写 `CHANGELOG.md` 新节并更新 `package.json` version。
5. **只用宿主公开 API**：右侧栏用 `ctx.sidebarRight` / `ctx.sidebarRightTabs`；预览打开方式默认「每文件新标签」（`ensurePreviewPane` 的首个预览接管宿主默认页，之后一律新标签），标题栏图标菜单里的「新标签预览 / 原位预览」两项可切 `replace` 原位替换（固定后才有意义）；固定行用稳定标签「固定」并在右侧显示当前状态「已固定 / 未固定」，入口图标固定时带小圆点；单入口图标 + 菜单（固定 / 新标签预览 / 原位预览 / 显示隐藏文件/目录 / 分隔线 / 关于与支持）且点选项不自动关闭菜单，是 0.8.2 起、0.9.0 增补「显示隐藏文件/目录」的形态，`replace` 下 ⌘/Ctrl 点击仍强制新标签；重载后宿主会恢复两栏布局而插件内存为空，点击前先用 `adoptPreviewPane` 采用宿主已画出的预览栏（不读写 `dsh.sidebar-right.v1.*`），栏被关闭合并时重新拆栏；用户拖过的分栏宽度按会话记录（`ratios`，clamp 16%–84%），预览栏合并后再次拆栏时自动恢复：`MutationObserver` 在分隔条插入时立即合成拖动（赶在该帧绘制前），最多 2 帧校正、失败静默回退；宿主恢复的旧预览栏 id 必须先经 `rememberedPreviewPane` 校验仍在 DOM（失效则清指针再 adopt/拆栏），启动时 `files-workbench: restored split width` 会在画出树后立即 adopt + 恢复宽度；固定态下宿主入口的纯文件打开（如对话里的文件链接）由 `files-workbench: host file opens` 包装层在宿主落笔前转进预览栏（`plainSidebarOpen` 判定，`params` 透传），不先落树栏；重载后 adopt 宿主已恢复的分栏时也恢复宽度；树用 `renderFactorySlot('sidebar.files.navigator', …)`；**菜单「显示隐藏文件/目录」不复制宿主状态**：宿主树自带隐藏项过滤，开关是宿主搜索栏的眼睛按钮（`[data-files-show-hidden]`，选择存在宿主的 `dsh.sidebar-files.workspace-search.v1`，按工作区），插件行只转发一次点击——bar 收起时先点 `[data-files-search-toggle]` 打开、按下眼睛、同一任务内再收起（不留可见中间态），勾选态优先读眼睛的 `aria-pressed`、眼睛不在 DOM 时读宿主存的工作区偏好；宿主没有该开关时行是 no-op、不报错；**点文件用 `ctx.sidebarRight.openResource` 交给宿主原生预览渲染**（插件不读取文件内容、不自绘预览，也不需要 `remote.workspaceFiles`）。「关于与支持」里的「插件详情」用 `ctx.inject(['pluginNavigation'])` 调插件管理的 `openBundle('dsh-files-workbench')`——服务由 `@deepseek-ai/dsh-client-ui-plugin-manager` 通过 `reflect.provide` 暴露，只能运行时获取，不要直接操作插件管理页 DOM。不替换宿主 UI、不读其它插件 DOM、不碰文件写入权限。
6. **文档索引同步**：新增/修改需求相关文档后，更新 [`docs/README.md`](docs/README.md) 的表格与状态。
7. **不要声称官方推荐**：可以写「收录于社区插件目录」，不得写「官方推荐/审核通过」。
8. **凭据不落仓库**：token、登录态只放 `~/.dsh/` 或环境变量。
9. **社区与支持入口**：QQ 群 **391528810** 与赞助二维码集中在「关于与支持」对话框（入口在文件页标题栏图标的菜单里）；对话框标题下先说明**这是哪个插件**（`support.about`），并显示**插件版本号、GitHub/Gitee 仓库链接、npm 包名与「插件详情 ›」**（经 `pluginNavigation.openBundle` 跳到 DSH 插件管理里本插件的详情页，可启用/停用/配置）；点二维码在应用内放大（不跳浏览器，Esc 先关放大层再关对话框）。文案改 `i18n/*.json` 的 `support.*`（19 份同步，共 17 个 support 键），README/详情页的交流与支持章节由 `npm test` 校验群号与外链；二维码/收款码用外链，不放进仓库。详见 [`docs/实现记录.md`](docs/实现记录.md) §7 与 §9。

10. **发布与推广按清单走**：发版/上架/推广只按 [`docs/RELEASING.md`](docs/RELEASING.md) 与 [`docs/PROMOTION.md`](docs/PROMOTION.md) 执行；`market/index.json` 只能由 `npm run index` 生成（改完跑 `npm run check:index`）；npm 发布必须用 `python3 scripts/publish-npm.py`（2FA 需 TTY，勿直接 `npm publish`），token 过期先 `python3 scripts/npm-login.py` 并把授权链接交给用户；GitHub Release 由 `.github/workflows/release.yml` 在推 `v*` tag 时自动创建（仓库 `GITHUB_TOKEN`，无需 PAT）；GitHub Discussions、repo topics、awesome-dsh-plugin PR 仍需用户浏览器操作或 PAT，不得声称「官方推荐」。

## 验证方式

- 静态：`npm run build`；`node --check client.js`；`npm test`；`npm run check`。
- 端到端：用 dsh CLI 在 `/tmp` 建隔离 profile（`DSH_HOME=/tmp/dsh-home-test`，`dsh --profile testfw --from-default-profile web`），`dsh plugin --profile testfw add <本目录>`，`dsh testfw --port 63888` 起真实宿主；细节见 `docs/实现记录.md` §3.2。
- 页面实测清单 M1–M24 与需求文档 AC-01…AC-46 的对照见 `docs/实现记录.md` §4。

## 目录速览

```
client.js                 # 组装产物（勿手改；由 src/client 组装）
src/client/*.js           # 分节源码：banner/入口/i18n/meta/store/icons/styles/apply/helpers/组件/注册（每文件 ≤800 行）
index.js                  # Host half（空）
i18n/*.json               # 19 语言文案源
locale/*.json             # 插件管理页标题/描述
scripts/build-client.mjs  # src/client/*.js → client.js（`npm run build`）
scripts/build-i18n.mjs    # i18n/*.json → src/client/10-i18n.js
scripts/build-lang-switch.mjs  # 语言切换行生成
docs/README.md            # 文档索引（先读这里）
docs/需求文档.md           # 需求与验收（v0.24，§0 为 0.5.x 行为约定 + 0.6.x/0.7.x/0.8.x/0.8.1–0.8.6/0.9.0 增补）
docs/实现记录.md           # 实现映射与验证记录（v1.23）
docs/readme/*.md          # 译文 README（18 份）
docs/DETAIL.*.md          # 插件详情页（19 份）
docs/images/              # 截图
test/client.test.mjs      # 客户端契约测试（菜单/固定/预览路由）
test/i18n.test.mjs        # i18n 结构测试
test/source.test.mjs      # 分节行数 / 组装新鲜度守护
```
