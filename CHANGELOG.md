# 变更记录 · Changelog

## 0.4.0 — 2026-12-08

### 原生预览、打开即固定与关于与支持增强

- **预览改由 DeepSeek Harness 原生预览渲染**：删除插件自绘的「代码预览」页面类型与 `<pre>` 渲染逻辑，点树中文件时把 `dsh-resource://file/...` 地址交给 `ctx.sidebarRight.openResource()`，Markdown 渲染、代码高亮、图片、PDF、Office 全部由宿主原生预览负责；已知预览标签时用 `replaceTab` 原位替换，预览标签不再堆叠。
- **打开即固定**：插件标签一挂载就自动点亮图钉并自动分栏（树在左、预览在右），用户不再需要手动点图钉；图钉仅用于取消/恢复固定，标签标题文案随界面语言实时切换。
- **关于与支持增强**：对话框新增插件版本号（可从界面核对发布版本）、GitHub 与 Gitee 仓库链接；点击 QQ / 支付宝 / 微信二维码改为在 DSH 内放大预览（`data-files-workbench-zoom`），不再跳转浏览器，Esc 第一次关放大层、第二次关对话框。
- **升级清理**：从 0.3.x 升级后自动关闭同会话遗留的「代码预览」标签，避免出现"这类内容还没有可用的查看方式"。
- **插件不再读取工作区文件**：移除 `remote.workspaceFiles` 读取、分页、错误码映射与 abort 逻辑，只保留原生预览路由；`dsh.client.inject` 由 5 个宿主模块精简为 2 个（locale、sidebar-right）。
- 19 种语言文案更新（`i18n/*.json` 共 21 键）：引导卡片改为单张「固定文件树」，新增 `support.project` / `support.version` / `support.openOriginal` 等键。
- 19 种语言 README 与插件详情页同步重写（原生预览、打开即固定、关于与支持、升级说明）；截图更新为 `window.*` / `guide.*` / `support.*` / `zoom.*`（`split.*` 移除）。
- 测试更新：`test/client.test.mjs` 断言不再存在自绘预览类型、`openResource(...replaceTab)` 路由、`autoPinned`/`pinSession` 自动固定、版本号与 `package.json` 同步、仓库链接与应用内放大；`test/i18n.test.mjs` 21 键校验；`npm run check` 16 项全绿。


## 0.3.1 — 2026-12-08

### 修复

- 修复 README 与插件详情页顶部的语言切换行在 GitHub/Gitee 上不渲染为链接的问题：`<!--LANG_SWITCH-->` 占位注释改为独占一行，语言链接另起一行。原因是 CommonMark 把以 `<!--` 开头的整行当作 HTML 块，同一行内的 `[语言](链接)` 会作为纯文本输出。
- `scripts/build-lang-switch.mjs` 改为两行输出，并兼容迁移旧的单行格式（幂等）；脚本注释说明该约束。
- `test/docs.test.mjs` 新增回归断言：占位注释必须单独一行、链接在其下一行，拒绝旧的单行格式。
- 19 种语言的 README 版本号同步为 `v0.3.1`。

## 0.3.0 — 2026-12-08

### 社区与支持入口

- 「工作区文件」标签标题栏新增 **♥** 按钮，打开「关于与支持」对话框：交流 QQ 群（**391528810**，含二维码）+ 支付宝/微信收款码标签页 + 自愿赞助说明；支持 Esc、遮罩点击、关闭按钮关闭，图片加载失败时降级为外链。
- 新增 11 个 `support.*` 界面文案键，19 种语言全部补齐（`i18n/*.json` 共 32 键）；插件管理页描述同步追加交流群信息。
- 19 种语言的 README 增加「加入讨论」「支持项目」两节（QQ 群二维码 + 收款码）；19 种语言的插件详情页末尾增加「交流与支持」入口。
- 新增测试：每个 locale 的 README/详情页必须包含 QQ 群号与二维码外链，`support.*` 键与 `{group}` 占位符必须齐全。

## 0.2.0 — 2026-12-08

### 多语言、README 与插件详情页

- 界面文案扩展到 **19 种语言**（`i18n/*.json`）：简体中文、繁体中文、英语、阿拉伯语、德语、西班牙语、法语、印地语、印尼语、意大利语、日语、韩语、荷兰语、波兰语、葡萄牙语、俄语、泰语、土耳其语、越南语；阿拉伯语按 RTL 排版；`node scripts/build-i18n.mjs` 把词典内联进 `client.js`，`--check` 校验键集合一致。
- 新增 18 份译文 README（`docs/readme/<locale>.md`）与 19 份插件详情页（`docs/DETAIL.<locale>.md`），根目录 `README.md` 为简体中文主文档（npm 显示这份）。
- 新增 `scripts/build-lang-switch.mjs`：按 `<!--LANG_SWITCH-->` 占位符生成各文档的语言切换行，`--check` 可在 CI 校验。
- 新增真实界面截图（`docs/images/`）：引导页入口、树与预览分栏、完整窗口上下文，中英双语。
- 新增 `CHANGELOG.md`、`LICENSE`（MIT）、`AGENTS.md`、`.gitignore`、GitHub Actions CI。
- 插件管理页标题/描述、`package.json` 元数据（`description`、`keywords`）随 19 语言补齐。

### 修复

- **固定后点文件不拆栏**：预览路由之前把「树所在栏」当作已知预览栏复用，导致固定后不再调用 `split()`；现在固定态下树栏不会被当作预览栏。
- **拆栏时预览丢失**：固定时先关新栏的种子标签再开预览，会让空栏立即被合并、`openTab(paneId)` 抛 `layout: unknown node`；改为先开预览、再清理种子标签，失败时也清理。
- **标签标题被关闭按钮遮住**：标题文字右侧预留 30px 给关闭按钮与淡出遮罩，去掉多余的文件夹图标，中英文标题都能完整显示。
- 宿主错误码带命名空间（如 `workspace-file/not-text`）时，预览错误文案未本地化；改为按最后一个 `/` 之后的部分匹配。
- 预览截断提示：`WorkspaceFileText.lines` 是行数（number），此前误按数组判断。

### 工程

- `client.js` 增加生成标记（`i18n:begin/end`），手写代码与生成词典分区维护。
- 移除页面实测用的临时调试钩子（`window.__filesWorkbench` 等）。
- 测试：`node --test test/*.test.mjs`（i18n 结构/占位符/键集合）、`node scripts/build-i18n.mjs --check`、`node --check client.js` 全部通过。

## 0.1.0 — 2026-12-08

- 首个可用版本：右栏两个页面标签类型「工作区文件」（复用原生 `sidebar.files.navigator` 树）与「代码预览」（只读文本、原位更新）。
- 标题图钉：固定后自动分栏并把空白预览放到另一栏，取消固定后复用原预览栏。
- 固定状态按会话存于 `localStorage`；读取走宿主 `remote.workspaceFiles.read`，只读、带错误码文案。
- 安装到 desktop profile 并完成真实 UI 实测 M1–M8（需求文档 AC-01…AC-18 主路径）。
