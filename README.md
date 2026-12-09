# 工作区文件工作台 · dsh-files-workbench

**不重画 DeepSeek Harness 的「文件」页，只在它的标题栏加一个图标——点开是「固定 / 新标签预览 / 原位预览 / 显示隐藏文件 / 关于与支持」五项菜单（预览方式两项仅在固定后出现）。打开即固定并自动分栏，点击文件交给 DSH 原生预览渲染——默认像编辑器一样每个文件一个新标签，也可以切回「原位替换」；树始终不挪位，Markdown 渲染、代码高亮、图片 / PDF / Office 预览全部沿用宿主能力。**

<!--LANG_SWITCH-->
**简体中文** · [繁體中文](docs/readme/zh-Hant.md) · [English](docs/readme/en.md) · [العربية](docs/readme/ar.md) · [Deutsch](docs/readme/de.md) · [Español](docs/readme/es.md) · [Français](docs/readme/fr.md) · [हिन्दी](docs/readme/hi.md) · [Bahasa Indonesia](docs/readme/id.md) · [Italiano](docs/readme/it.md) · [日本語](docs/readme/ja.md) · [한국어](docs/readme/ko.md) · [Nederlands](docs/readme/nl.md) · [Polski](docs/readme/pl.md) · [Português](docs/readme/pt.md) · [Русский](docs/readme/ru.md) · [ไทย](docs/readme/th.md) · [Türkçe](docs/readme/tr.md) · [Tiếng Việt](docs/readme/vi.md)

`dsh-files-workbench` · v0.9.0 · macOS / Windows / Linux · DSH `>= 0.2.2-rc.5` · MIT

## 它解决什么

原生「文件」页点开一个文件后，文件树会退到预览旁边，换文件时当前预览又被替换；想「树固定在一栏、预览在另一栏跟着换」只能手动拖、还会被下一次点击打回原形。

本插件给原生页面补上这块拼图：

- **原生页增强，不重画**：路径、刷新、搜索、VS Code 下拉等原生按钮一个不少，标题栏右侧只多出**一个**「工作区树」图标；点开是五项菜单——**固定**（右侧显示「已固定 / 未固定」）、**新标签预览**、**原位预览**（两项用勾选表示当前方式，仅固定时出现）、**显示隐藏文件/目录**（勾选后文件树列出隐藏项）、分隔线、**关于与支持**。点选项后菜单不会自动关闭，方便连续切换。
- **打开即固定**：文件树标签一出现就自动点亮图钉，并把右侧栏拆成两栏——左边树、右边预览；图钉状态按会话记忆，手动取消固定后不会被自动重开。
- **原生预览**：文件内容交给 DSH 自己的预览类型渲染（Markdown、代码高亮、图片、PDF、Office……），插件不读取文件、不转换内容、没有任何写入权限。
- **默认新标签（编辑器式）**：每点一个文件就在预览栏新增一个标签并保留已开标签，点已打开的文件只聚焦它；拆栏带出的宿主默认页只被第一个预览接管，之后不会反复顶掉。
- **可选原位替换**：菜单里点「原位预览」即可切回旧行为——同一栏里始终只有一个预览标签，再点别的文件就地换内容；在这个方式下按住 **⌘/Ctrl 点击** 仍会新开标签。两种方式按会话记住，刷新后恢复。
- **显示隐藏文件/目录**：菜单里勾选「显示隐藏文件/目录」，文件树立即把 `.git`、`.trae`、`.DS_Store` 这类以点开头的隐藏文件与目录一并列出；取消勾选立即隐藏。选择和宿主搜索栏里的眼睛按钮同一份（按工作区记忆），刷新/重启后保持，菜单行勾选态与宿主开关永远一致。
- **刷新后依旧生效**：重载页面或重启 DSH 后，宿主会恢复上次的两栏布局而插件内存是空的；点文件前插件会先采用宿主已经画好的预览栏（只读页面结构，不碰宿主布局存储），点击照样进入该栏；两栏被合并时再点文件会自动重新拆栏。
- **对话链接直达预览栏**：固定后，从 AI 对话等宿主入口点文件链接（含带行号的定位链接）时，文件直接在右侧预览栏打开，不再先在文件树栏闪一下再被搬走；只有一栏时会先拆好栏再直接落入预览栏。
- **一键定位**：固定态下预览标题栏多一个瞄准器按钮，点一下就把固定树展开到该文件、滚动到可见并高亮整行；折叠的目录会逐级展开，点别的文件再点定位会跟着移动；取消固定后按钮消失。
- **关于与支持**：菜单最后一项打开内置对话框——插件说明（工作区文件工作台）、QQ 群 **391528810**、作者收款码、插件版本与 GitHub / Gitee 仓库；底部 **插件详情 ›** 直达 DSH 插件管理页，方便启用/停用/配置；点二维码会在 DSH 内放大，不跳浏览器。
- **19 种界面语言**：文案随 DSH 语言实时切换；发布物是单个 `client.js`，安装无需构建，也没有额外运行时依赖，纯 JavaScript。

## 截图

![红框标注：原生文件页标题栏只多一个「工作区树」图标，点开是固定、预览方式、显示隐藏文件等选项的菜单；右栏是 DSH 原生预览的两个文件标签](docs/images/window.zh.png)

> 图注：① 原生页标题栏新增的一个「工作区树」图标及其选项菜单（固定 · 已固定 / 新标签预览 / 原位预览 / 显示隐藏文件等）；② 原生「工作区文件」页——打开即固定在左栏；③ DeepSeek Harness 原生预览——默认每个文件一个标签，可切换为原位替换。

| 关于与支持 | 二维码应用内放大 |
| --- | --- |
| ![关于与支持对话框](docs/images/support.zh.png) | ![放大预览二维码](docs/images/zoom.zh.png) |

**打开流程**

| ① 先打开右侧边栏 | ② 再选择「工作区文件」 |
| --- | --- |
| ![点会话右上角的「打开右侧边栏」图标](docs/images/open.zh.png) | ![在「开始」页选原生「工作区文件」，树随即固定并自动分栏](docs/images/guide.zh.png) |

## 安装

- **插件市场 / npm**：在 DSH 插件市场搜索 `dsh-files-workbench`，或在任意 profile 执行 `dsh plugin --profile <profile> add dsh-files-workbench`，然后启用。
- **本地目录**：DSH 的 **插件**（Plugins）→ **添加插件** → 选择本仓库目录；或由 Agent 执行 `plugin_manager` 的 `install_bundle`，target 填本目录绝对路径。
- 安装后**重启 DSH**（macOS `Cmd+Q` 再打开；Windows / Linux 退出应用后重开）或刷新页面（macOS `Cmd+R`，Windows / Linux `Ctrl+R`）让新的客户端 bundle 生效。

卸载：**插件**列表里移除本插件，或 `plugin_manager` 的 `remove_bundle`。

## 使用

1. 打开右侧栏，点栏顶的「+」，在引导页里点原生页面 **工作区文件**（本插件没有自己的新增卡片，只增强这个原生页）。
2. 文件树打开的同时图钉自动点亮，右侧栏分成两栏（右边若已两栏或空间不足，则按宿主规则放置并保持固定）。
3. 点树里的文件 → 右栏用 DSH 原生预览打开（默认新增一个预览标签）。
4. 再点另一个文件 → 再新增一个标签，之前打开的标签都保留；点回已打开的文件只聚焦它。想恢复「单标签原位替换」：点标题栏的「工作区树」图标，在菜单里点 **原位预览**（两项独立，勾选表示当前方式；这个方式下 ⌘/Ctrl 点击仍会新开标签）。想改回多标签点 **新标签预览**。
5. 固定态下预览标题栏有瞄准器按钮：点它，文件树会展开到当前预览的文件，滚动到可见并高亮整行（折叠的目录逐级展开）。
6. 想让隐藏文件也出现在树里：打开「工作区树」图标菜单，勾选 **显示隐藏文件/目录**，树立刻列出以点开头的隐藏文件与目录；取消勾选即恢复过滤。
7. 不想用插件的某个预览增强时：同一菜单里有 **复制路径按钮 / 定位图标 / 代码点击跳转 / 打开软链接目标** 四个开关（默认全开），关掉后插件立刻停止渲染对应按钮或安装对应监听，避免与 DSH 原生或其它插件的同类功能冲突；选择全局保存，刷新/重启后保持。
7. 看代码时按住 **⌘**（Windows / Linux 用 **Ctrl**）点击函数名、类名或方法名 → 跳到定义：同文件滚动定位；跨文件按当前预览方式——**新标签预览**模式新开标签、**原位预览**模式替换当前标签；**⇧ + 点击**始终另开标签保留当前文件；预览标题栏的 **← / →** 回到跳转前的位置；多个定义会弹出选择列表。
8. 想交还给宿主：在菜单里点 **固定** 这一行（此时右侧显示「已固定」）取消固定，之后点文件恢复原生行为；想恢复固定再点一次。
9. 反馈、赞助或拿二维码：菜单最后一项 **关于与支持**。

> **软链接文件**：工作区里指向真实文件的软链接（如 `docker-compose.yml -> .docker/docker-compose-local.yml`）会由插件在打开前解析目标后交给原生预览，因此可以正常预览；悬空链接会提示目标不存在。菜单里的「打开软链接目标」可关闭此行为（恢复宿主原始限制）。Go/Rust/C# 点击安装按钮会**自动下载官方工具链并安装语言服务器**（Go/Rust 校验 sha256；装到 `~/.dsh/toolchains`，无 sudo），Ruby 需 Ruby>=3.0、Windows 不支持自动安装，回退可复制命令；Java 可一键安装 `dsh-lsp-java`，失败时对话框给出可复制命令。

> **代码跳转的前提**：profile 里要装好语言服务（`@deepseek-ai/dsh-lsp` + `@deepseek-ai/dsh-lsp-stdio`；PHP 再加 `dsh-lsp-php`，TS / JS 用 `typescript-language-server`）。**已实测可用**：PHP、TypeScript、JavaScript、React（`.tsx`/`.jsx`）、Python（含同文件函数、跨文件 import；`npm run verify:languages` 可复跑）；**Vue**：点击 `.vue` 会提示安装兼容版本 `@vue/language-server@1.8.27`（一键安装）并重启 DSH，之后脚本符号与**模板组件标签**均可跳转；已装 3.x 时插件会检测并引导切换。扩展名没有语言服务时，插件会**自动探测本机已装服务器并在本次会话直接注册**（无需重启），同时写进 profile 配置供下次启动；服务器没装时弹「缺少语言服务」对话框，可**一键安装并启用**，失败才退回「复制安装提示交给 AI 助手」。插件本身不内置语言服务器，配置模板见 [docs/语言服务.md](docs/语言服务.md)。

## 与原生「文件」页的关系

- **不替换页面，只做增强**：插件没有自己的页面类型、没有自绘预览器，也没有自己的文件读取逻辑。
- 唯一的视觉新增是原生文件页标题栏右侧的一个图标及其菜单；固定/取消固定只是布局编排，取消后完全交还宿主。
- 不接管其它标签、不读写其它插件的 DOM、不改变宿主权限与工作区边界；代码跳转只读原生预览的文本与行结构用于定位，不接管渲染。

## 怎么实现的（给想改的人）

- 通过 `ctx.slots.inject('sidebar.right.tab.files.actions', …)` 把一个入口按钮注入原生文件页标题栏——这个 slot 由原生 files 包在 `FilesBody` 中声明，并按会话提供 `absolutePath`；按钮点开的是插件自绘的菜单（`role="menu"` + `menuitemcheckbox`/`menuitem`）。
- 固定状态只存在 `localStorage`（按会话/sessionId）；打开文件页会自动固定一次，手动取消固定后不会被立刻重新点亮；菜单「固定」行用 `aria-checked` 表达勾选状态，右侧额外显示「已固定 / 未固定」。
- 固定态点文件时，插件在原生文件页的捕获阶段拦截文件行点击（目录行、未固定、其它点击都不拦），解析出 `dsh-resource://file/session/<sid>/<path>` 后直接 `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` 打开到右侧预览栏，所以树所在栏不会先闪一下；未拦截到（例如宿主以程序方式打开文件）时退回观察式路由：用 `openTabs` 快照找到宿主开的 tab，再用 `openResource(..., { replaceTab })` 移入固定栏并关闭宿主那份（放在 `setTimeout` 中，避免在同一次通知里改布局导致崩溃）。
- 刷新/重启后的两栏是宿主恢复的，插件内存为空：点文件前先用 `adoptPreviewPane` 采用页面上已经画出的预览栏（只读 DOM 结构，不读写 `dsh.sidebar-right.v1.*` 存储），把该栏原有 tab 记入 `opened`；两栏已被宿主合并时重新 `split()`。
- 代码跳转：插件只读原生预览渲染出的行列文本（`[data-sidebar-right-tab]`、`[data-code-preview]` 的行、`[data-textpreview-line]`），不包裹、不插入、不修改宿主节点；把点击换算成「行 + UTF-16 列」后 POST 给本插件 Host 半的 `/files-workbench/lsp`，Host 半用会话 `cwd` 做工作区校验并调用 `ctx.lsp.query(goToDefinition)`，返回绝对路径与 1-based 行。跳转只用 `openResource`：跨文件按预览模式选择新标签（`paneId`）或原位替换（`replaceTab`）、同文件只递 `params.line`、Shift 强制新标签；历史只存内存，不落盘。
- 显示隐藏文件/目录：文件树与隐藏项过滤都是宿主的，宿主在搜索栏里已有眼睛按钮（`[data-files-show-hidden]`），选择存在宿主自己的 `dsh.sidebar-files.workspace-search.v1` 中。插件不复制这份状态，菜单行只**转发**一次点击：搜索栏未展开时先点开、按下眼睛、再收起（同一任务内完成，用户看不到中间态）；菜单打开时按眼睛的 `aria-pressed`（未展开时按宿主存的工作区偏好）显示勾选。宿主版本没有这个开关时点行不改变状态，也不报错。
- 软链接预览：打开前调 Host 半 `POST /files-workbench/resolve`（`lstat`/`readlink`/`realpath`，只返回路径、不读内容），用真实路径重建资源地址再交给原生预览；悬空链接提示目标不存在；菜单开关 `features.symlinks` 可回退。
- 预览方式：`localStorage` 里按会话存 `modes[sessionId]`（默认 `tabs` 不写库）；`tabs` 模式下插件记录自己打开的预览 tab（`opened` 列表，最多 64 个）用于聚焦去重，`replace` 模式下把 `replaceTab` 指向该栏当前的预览 tab，实现原位替换。两项菜单行只在固定时出现，点行切换不关闭菜单。
- 拆栏用 `ctx.sidebarRight.split()`，再用 `openTabs` 差集清理新栏的种子标签；宿主最多两栏，空间不足时插件放弃拆栏、交还原生放置。
- 全程只用宿主公开 API（`slot` 注入、`openResource` / `split` / `close` / `openTabs` / `mounted`），不读取文件内容，不依赖 `remote.workspaceFiles`。

## 文档

- [文档索引](docs/README.md)：所有需求、实现与发布文档的入口
- [需求文档](docs/需求文档.md) · [实现记录](docs/实现记录.md)：行为约定、验收标准与实测记录
- [多语言 README](docs/readme/en.md) · [插件详情页](docs/DETAIL.zh.md) · [变更记录](CHANGELOG.md) · [LICENSE](LICENSE)

## 加入讨论

QQ 群：**391528810**，扫码加入，有问题、建议或者只是想聊聊 DSH 插件都欢迎。

[![LaravelAdmin QQ 群二维码](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)](https://cdn.jsdelivr.net/gh/laraveladmin-cn/dsh-stay-awake@main/docs/images/qq-group.png)

## 支持项目

如果「工作区文件工作台」帮到了你，可以请作者喝杯咖啡。赞助完全自愿，不影响开源许可、功能与更新。

| 支付宝 | 微信支付 |
| --- | --- |
| [![支付宝收款码](https://www.laraveladmin.cn/dist/img/alipay.jpg)](https://www.laraveladmin.cn/dist/img/alipay.jpg) | [![微信支付收款码](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg)](https://www.laraveladmin.cn/dist/img/wxpay-2026.jpg) |

插件内也有同一个入口：文件页标题栏图标 → 菜单里的「关于与支持」，版本、QQ 群二维码与收款码都在里面；二维码点一下在 DSH 内放大，不跳浏览器。

## License

MIT © 2026 zhangshiping
