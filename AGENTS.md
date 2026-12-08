# 项目规则 · AGENTS.md

> 给每一次新会话的硬性约定。改代码/文档前先读本页。

## 项目是什么

- `dsh-files-workbench`：DeepSeek Harness 右侧栏插件。不新建页面，只增强宿主自带的「工作区文件」页：打开即自动点亮图钉并分栏，点击文件交给 DSH 原生预览——**默认每个文件新标签**（编辑器式，点已开文件聚焦去重），标题栏「预览方式」图标可切回原位替换。
- 纯 JavaScript、**无构建步骤**：`client.js` 由宿主直接加载；`index.js` 是空的 Host half。
- 资源：`i18n/*.json`（19 语言，生成进 `client.js`）、`locale/*.json`（插件管理页标题/描述）、`docs/`（需求/实现/详情页/多语言 README）、`test/`、`scripts/`。

## 必须遵守

1. **测试全绿才能提交**：`npm test`（`node --test test/*.test.mjs`）+ `npm run check:i18n` + `npm run check:docs`。失败先修。
2. **i18n 只改源文件**：改 `i18n/<locale>.json`，然后 `node scripts/build-i18n.mjs`；不要手改 `client.js` 里 `// i18n:begin` 与 `// i18n:end` 之间的内容。新增文案键时**19 份词典必须同时补齐**，`--check` 会校验键集合。
3. **README/详情页链接自动生成**：新增语言时加 `docs/readme/<locale>.md`、`docs/DETAIL.<locale>.md`、`i18n/<locale>.json`、`locale/<locale>.json`，在 `scripts/build-lang-switch.mjs` 的 `LOCALES` 加一行，再跑 `node scripts/build-lang-switch.mjs`；不要手写语言切换行。`<!--LANG_SWITCH-->` 注释必须独占一行、链接在下一行——Markdown 会把以 `<!--` 开头的行整体当 HTML 块，同一行的链接不会解析。插件详情页（`docs/DETAIL.*.md`）由宿主的 Markdown 渲染器绘制，**会丢弃相对链接**，所以脚本给 DETAIL 生成的是 GitHub 绝对地址；README / `docs/readme/*.md` 才用相对链接，别把两者对调（`test/docs.test.mjs` 会校验）。
4. **版本按 semver**：修 bug → patch，新功能 → minor，破坏性 → major；同时写 `CHANGELOG.md` 新节并更新 `package.json` version。
5. **只用宿主公开 API**：右侧栏用 `ctx.sidebarRight` / `ctx.sidebarRightTabs`；预览打开方式默认「每文件新标签」（`ensurePreviewPane` 的首个预览接管宿主默认页，之后一律新标签），标题栏「🔀 预览方式」可切 `replace` 原位替换，`replace` 下 ⌘/Ctrl 点击仍强制新标签；树用 `renderFactorySlot('sidebar.files.navigator', …)`；**点文件用 `ctx.sidebarRight.openResource` 交给宿主原生预览渲染**（插件不读取文件内容、不自绘预览，也不需要 `remote.workspaceFiles`）。「关于与支持」里的「插件详情」用 `ctx.inject(['pluginNavigation'])` 调插件管理的 `openBundle('dsh-files-workbench')`——服务由 `@deepseek-ai/dsh-client-ui-plugin-manager` 通过 `reflect.provide` 暴露，只能运行时获取，不要直接操作插件管理页 DOM。不替换宿主 UI、不读其它插件 DOM、不碰文件写入权限。
6. **文档索引同步**：新增/修改需求相关文档后，更新 [`docs/README.md`](docs/README.md) 的表格与状态。
7. **不要声称官方推荐**：可以写「收录于社区插件目录」，不得写「官方推荐/审核通过」。
8. **凭据不落仓库**：token、登录态只放 `~/.dsh/` 或环境变量。
9. **社区与支持入口**：QQ 群 **391528810** 与赞助二维码集中在「关于与支持」对话框（树标签栏 ♥）；对话框标题下先说明**这是哪个插件**（`support.about`），并显示**插件版本号、GitHub/Gitee 仓库链接、npm 包名与「插件详情 ›」**（经 `pluginNavigation.openBundle` 跳到 DSH 插件管理里本插件的详情页，可启用/停用/配置）；点二维码在应用内放大（不跳浏览器，Esc 先关放大层再关对话框）。文案改 `i18n/*.json` 的 `support.*`（19 份同步，共 17 个 support 键），README/详情页的交流与支持章节由 `npm test` 校验群号与外链；二维码/收款码用外链，不放进仓库。详见 [`docs/实现记录.md`](docs/实现记录.md) §7 与 §9。

## 验证方式

- 静态：`node --check client.js`；`npm test`。
- 端到端：用 dsh CLI 在 `/tmp` 建隔离 profile（`DSH_HOME=/tmp/dsh-home-test`，`dsh --profile testfw --from-default-profile web`），`dsh plugin --profile testfw add <本目录>`，`dsh testfw --port 63888` 起真实宿主；细节见 `docs/实现记录.md` §3.2。
- 页面实测清单 M1–M15 与需求文档 AC-01…AC-34 的对照见 `docs/实现记录.md` §4。

## 目录速览

```
client.js                 # Client half（i18n 生成段 + 手写逻辑）
index.js                  # Host half（空）
i18n/*.json               # 19 语言文案源
locale/*.json             # 插件管理页标题/描述
scripts/build-i18n.mjs    # i18n → client.js
scripts/build-lang-switch.mjs  # 语言切换行生成
docs/README.md            # 文档索引（先读这里）
docs/需求文档.md           # 需求与验收（v0.14，§0 为 0.5.x 行为约定 + 0.6.x/0.7.x/0.8.x 增补）
docs/实现记录.md           # 实现映射与验证记录（v1.12）
docs/readme/*.md          # 译文 README（18 份）
docs/DETAIL.*.md          # 插件详情页（19 份）
docs/images/              # 截图
test/i18n.test.mjs        # i18n 结构测试
```
