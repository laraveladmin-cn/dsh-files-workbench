# 变更记录 · Changelog

## 0.40.0 — 2026-12-30

### 新增：工作区文件树多选与批量文件操作；目录加入对话改用 DSH 原生图标

- **用户需求**：工作区文件树支持单选、多选与快捷键全选，便于对选中的文件/文件夹右键进行剪切等批量操作；同时确认目录加入对话后为何显示引号而非图标+文件夹名，若是插件定义则与 DSH 统一。
- **选择交互（保留宿主原行为）**：普通单击仍打开文件/展开目录并只选中该项；⌘/Ctrl+单击切换多选且不触发行打开/展开；Shift+单击按当前可见行连选（支持上下两个方向）；文件树聚焦时 ⌘/Ctrl+A 全选当前可见的 `file`/`directory` 行，空白处单击或 Esc（树行聚焦）清除。搜索框、编辑器、菜单打开与模态对话框存在时不抢快捷键；切换挂载会话、关闭「文件管理」开关或功能销毁时清除选择。选中态与宿主 hover 使用同一 `--dsw-alias-interactive-bg-hover` 填充，无额外强调色或左侧条；通过不改变行高的行内伪元素背景上下各缩 1px，使相邻选中项之间保留 2px 视觉间距。选中/剪切样式由插件自有的一个 `<style data-files-workbench-selection>` 按宿主既有 `data-files-path` 写出，**不改宿主树节点**，使用 DSH 主题 token。
- **右键批量操作**：右键未选中行只选中该行；右键已选中的任意一行保留整个选择集。共享右键菜单在单选时保持原样（含重命名、新建、查找/替换等），多选时文件/目录菜单均提供 `剪切 N 项 / 复制 N 项 / 删除 N 项`，不显示只适用于单条的改名/新建/查找等项；批量操作前按路径规范化，去除重复、工作区根与「已被选中目录包含的子项」（避免目录和其内部文件被重复移动/删除），单次最多 100 个顶层项。多选状态下的目录会话行会隐藏，避免误以为只插入其中一项；宿主原生文件「添加到对话」仍只作用于被右键的单文件（宿主 provider，插件不改其行为）。
- **剪切 / 复制 / 粘贴**：窗口内同 Session 剪贴板改为多条目，粘贴向受控 Host `transfer` 一次发送全部源路径，复用既有的工作区围栏、冲突自动编号、跨设备保护、只读拒绝与逐项结果；成功移动会同步已打开预览标签。剪切项以 0.55 透明度标出，只有整批移动完成（或同目录 no-op）才清空剪贴板；部分失败保留剪贴板与原选择中仍存在的项。⌘/Ctrl+C/X 在焦点行属于多选集时作用于整个选择集，否则按当前行。
- **批量删除**：对话框显示选中数量、路径列表与目录警告；对每个顶层项调用既有受围栏 `delete` 动作，聚合完成/失败/打开标签关闭结果。默认移入系统废纸篓；任一项返回 `trash-unavailable` 时不会擅自永久删除，而是把剩余项带入需要勾选确认的永久删除阶段（部分已完成/失败会先如实汇总）；失败项按路径与错误码列出。
- **目录/文件加入对话的显示修复**：原目录通过 `insertQuote` 插入 `Directory: <路径>` 引用卡片，因此显示引号；文件则走 DSH 原生 file reference，所以显示图标+文件名。现 `73-chat-actions.js` 为工作区文件与目录生成与 `@` 选择器一致的原子引用：目录 `appearance: 'folder'`、标签 `<文件夹名>/`、规范 `@/绝对路径/`（含空格用 `@"..."`），文件 `appearance: 'file'`；优先调用公开 `input.addReferences`（检查 `canInsertReferences`），仍等待 composer ≤4s、只填草稿并聚焦，不切当前会话/不自动发送。旧版宿主缺少 `addReferences` 时回退既有 quote 插入；预览选区/代码引用完全不变。
- **实现文件**：新增 `src/client/96-file-selection-model.js`（纯规则：切换/连选/裁剪/操作规范化/CSS 属性转义）、`src/client/97-file-ops-selection.js`（选择状态、右键快照、自有样式、键盘/指针捕获）、`src/client/97-file-ops-delete.js`（批量删除编排）；扩展 `97-file-ops-transfer-run.js`（多条剪贴板）、`98-file-ops-tree-events.js`、`98-file-ops-menu.js`、`98-file-ops-ui.js`、`95-file-ops-strings.js`、`73-chat-actions.js` 与构建 ORDER。未手改 `dist/client.js`；未新增 Host 路由、功能开关、外部依赖或宿主 DOM 写入。
- **测试**：新增 `test/file-selection-model.test.mjs`、`test/file-selection.test.mjs`、`test/file-delete-batch.test.mjs`，扩展 `test/chat-actions.test.mjs`、`test/file-ops-transfer-run.test.mjs`、`test/client.test.mjs`；覆盖多选/连选/全选、空白/Esc、右键快照、批量菜单、100 项边界、子项规范化、多源粘贴、部分失败保留剪贴板、删除聚合与永久回退、原生 folder/file reference 与旧宿主回退。`npm test` **473/473**、`npm run check` 全绿。隔离 DSH 0.4.0-rc.2 + headless Chrome 实测：⌘+单击与 ⌘+A 高亮、右键 `剪切 3 项/复制 3 项/删除 3 项`、批量剪切后粘贴 `已移动 3 项`、删除对话框多选摘要/取消、目录普通点击仍展开；目录「粘贴到当前会话」在 composer 出现文件夹图标 + `src/` 的原生 chip 并聚焦，当前会话不变；console/page error 0。
- **未覆盖**：真实桌面 Electron 原生右键菜单与非 Chromium/Windows 平台未单独复测；宿主原生文件的「添加到对话」在多选右键时仍只插入被右键点击的那个文件（公开 provider 无法被插件隐藏）。

## 0.39.1 — 2026-12-28

### 修复：DSH 0.4.0 下代码折叠预览显示「无法加载此文件」

- **用户反馈**：在 `/Users/zhangshiping/code/dsh-customizer/docs/server-api-openapi.yaml` 使用「代码（可折叠）」预览时显示「无法加载此文件 重试」。
- **根因**：DSH 0.4.0-alpha.2 起 `workspaceFiles` 六个 Remote RPC 的参数改为 `(sessionId, location: { path, hostId? }, ...)`（运行中的 0.4.0-rc.1 typert 客户端已按此 schema 校验），插件仍把路径字符串直接传给 `read` / `readBytes` / `list`，请求在读取参数校验处失败，renderer 读取 `.catch` 落入通用错误态。受影响的不止 YAML 代码折叠：同一条读取/字节读取链路上的配置/JSON 预览、超限分段与搜索扫描、文档编辑原始字节读取、shebang 探测、文件树查找替换读取都会命中。
- **修复**：`src/client/64-addresses.js` 新增 `workspaceFileLocation(path, hostId)`，统一生成 `{ path }` 或 `{ path, hostId }`（本地不带 `hostId` 键）；`83-code-fold-viewer.js`、`93-config-viewer.js`、`88-json-viewer.js`、`75-large-preview.js`、`75-search-scan.js`、`96-doc-edit-store.js`、`81-code-fold-shell.js`、`97-file-ops-run.js` 的所有 `workspaceFiles.read` / `readBytes` / `list` 调用改为该 location 对象。`65-nav-model.js` 的 `navAddressPathOf()` 现在会剥离地址的 `?query` / `#fragment`（编码在路径内的 `%3F` / `%23` 不受影响），并新增 `navAddressHostOf()` 从 `dsh-resource://file/session/<id>/<path>?host=<hostId>` 解码执行主机；上述从 `resourceAddress` 读取的入口会把 `hostId` 一并传递。`fileOps*` 仍只生成本地 location，HOST 文件管理路由本身为本地路径。
- **回归**：新增 `test/workspace-files-location.test.mjs`（真实 YAML 路径/带 host 地址、分页拼接与 hostId 透传、Remote 错误码保留）；`test/nav-model.test.mjs` 补 host/query 地址解析；`test/doc-edit-store.test.mjs` 断言原始字节读取的 location 与 host；`test/file-ops-run.test.mjs` mock 改按 location 读取并断言入参；`test/client.test.mjs` 静态断言禁止再出现裸路径读取。`npm test` **452/452**、`npm run check` 全绿。

## 0.39.0 — 2026-12-25

### 新增：预览选区、预览头部与目录右键「粘贴到当前会话」

- **用户确认范围**：只给宿主自带「添加到对话」未覆盖的三处入口加「粘贴到当前会话」——预览选区右键（`previewSelection`）、预览头部操作菜单（`previewFile`）、工作区目录右键（`directory`）。文件右键沿用 DSH 原生「添加到对话」（`dsh-client-ui-reference` 只注册 `file` target，只插入单个 `@` 文件 mention，不含选区行列/代码），**不重复加**；既有「粘贴到新会话 / 粘贴到最近会话」保持不变。
- **顺序**：`粘贴到当前会话 → 粘贴到新会话 → 粘贴到最近会话`。新增 `currentChat` 19 语言文案（中文「粘贴到当前会话」），沿用 `features.addToChat`（「粘贴到对话」）开关，不新增开关、图标 key、Host 路由或依赖。
- **当前会话**：指界面主区域此刻显示的主视图会话 —— 用 `ctx.sessions.list.getSnapshot().byId[*].retainedBy.mainView > 0` 候选集合，并以 `ctx.uiSession.adapter.current.getSnapshot().key` 作为切换瞬间多个 mainView 引用的 tie-break（`60-apply.js` inject 增加 `uiSession`）；不按 `value.sessionId`、会话列表首条或更新时间猜。没有 mainView 会话时仅隐藏新增行，另两项照旧。
- **点击**：`navAddToCurrentChat` 在点击时重新读主视图，复用既有 composer 等待（≤4s）与 `input.insertQuote(quote.text, quote.summary)` 并 `focus()`，**不调用 `uiWorkspace.openSession`、不切会话、不自动发送**。当前界面是空白新会话/未发送草稿也直接插入（「最近会话」继续跳过 blank）；即使右键的预览/文件属于别的 session 也以主视图为准；取不到就 `navChatFailure()`，不回退最近/新建。
- **实现**：`src/client/73-chat-actions.js`（237 行）拆出无导航的 `navInsertQuoteToSession`，新增 `navMainSessionId` / `navAddToCurrentChat`，`navChatActions(value, quote, options)` 由 `options.current` opt-in（`73-selection-actions.js` 预览选区/头部三处调用传 `{ current: true }`，`navEntryChatActions` 传 `{ current: directory }`，所以 file 菜单原样）。
- **验证**：新增 `test/chat-actions.test.mjs` 8 项（3 处顺序、file 只有 2 项、无 mainView、不导航、blank、点击时重读、多 mainView tie-break、addToChat gate）；`test/client.test.mjs` / `test/nav-strings.test.mjs` 补静态契约与 19 语言字段。`npm test` **447/447**、`npm run check` 全绿。隔离 DSH 0.3.0-rc.5 + headless Chrome：预览选区右键 4 项（复制 + 当前/新/最近）、头部菜单 4 项、目录右键 3 个会话项；文件右键 2 个插件会话项 + 原生「添加到对话」且无 current；点击后 composer 出现引用并聚焦、session 不变、`data-chat-turn` 318→318 / `data-message-bubble` 1→1、console/page error 0；空白新会话可插入。文档 [DOC-37](./docs/需求-34-粘贴到当前会话.md) / [审计 37](./docs/37-需求审计报告.md) / 实现记录 §77 / M58。

## 0.38.1 — 2026-12-24

### 修复：编辑态路径输入框鼠标横移时箭头 / 竖线光标反复切换

- 根因不在路径校验或输入值，而是 0.38.0 的路径输入 overlay 放在宿主 `PathLabel` 的**下方 6px**。点击路径后鼠标仍停在原 label 上；左右移动会经过原 `span` 的 `cursor:auto` 文本/空白边界，同时还会经过输入框与 `↵` 按钮之间的 4px 空隙和按钮的 `pointer`，所以指针在 I-beam 与箭头之间反复切换。真实输入框内部本身逐像素一直是 `text`。
- 0.38.1：输入层改为**原位覆盖** `PathLabel`（`top = rect.top - 7`、`width = max(360, rect.width)`，随 label 宽度扩展，不再 720px 截断）；host/input/`↵` 按钮显式统一为 `cursor:text`，输入框与按钮之间保留可点击但不再出现空白箭头区。按 Enter 跳文件 / 目录、Esc、dirty 守卫、双击复制等逻辑不变；隔离 DSH 3000px 下原 label 中心点命中已变为 input，整段 360px 覆盖区游标采样均为 text（无 arrow 命中），Enter 仍成功打开 `math_utils.h`。
## 0.38.0 — 2026-12-24

### 新增：C/C++ 代码跳转（clangd）、编辑态路径栏、外部拖入按父目录

- **C/C++ 代码跳转 + 缺服务引导**：`host/server-catalog.js` 新增 `clangd` recipe（`.c/.h → c`、`.cc/.cpp/.cxx/.hpp/.hh/.hxx → cpp`；本机 Xcode 的 clangd 不接受 `--stdio`，因此 args 为空——clangd 默认 stdio）。`65-nav-model.navServerHintFor()` 增加同级扩展名，未知 `.c` 时不再直接 toast「没有配置语言」，而是进入既有「缺少语言服务」对话框；manual 安装命令含 macOS `xcode-select --install`、Debian/Ubuntu `sudo apt install clangd`、Windows `winget install LLVM.LLVM`，`xcode-select --install` 同时装 CLT clangd；`bootstrapToolchain` 不支持 clangd 时仍保留可复制提示，不自动改系统。`npm run verify:languages` 现 8 PASS：C → `math_utils.h:4`（675ms），C++ → `math.hpp:3`（667ms），简单工程不需 compile_commands；隔离 DSH 0.3.0-rc.5 headless UI：⌘点击 `add_numbers` 成功跳 `math_utils.h`；PATH 隐藏 clangd 时弹出带上述命令的安装对话框，关闭后再次点击出现「配置语言服务」按钮可重开。
- **编辑态路径栏可编辑**：新 `98-path-edit-model.js`（92 行，纯模型）+ `98-path-edit-ui.js`（323 行，自有 fixed 输入层，不改宿主 PathLabel）；编辑根增加 session/path data 属性。单击编辑态路径（延迟 260ms，双击仍走既有 path-copy，不回归）→ 输入路径 → Enter：文件经 `openInPreviewPane` 打开（新标签/原位按预览模式）；目录经 `locateFileInTree` 定位并展开；Esc/点外关闭；无效或越界显示 `pathEditInvalid`；dirty/saving 用 `docEditBlockTab('blockedClose')` 阻止且不丢草稿；相对路径按 Session cwd、`~`、引号/空白/`.`/`..`/Windows drive 归一化均覆盖。新增第 18 个开关 `features.pathEdit`（默认开、menu probe `data-files-workbench-toggle-path-edit`、19 语言 `pathEdit/pathEditInvalid`）。UI 实测：main.c 编辑态路径 → `fw-batch-verify/c/math_utils.h` 回车成功打开；目录 c 展开定位；不存在路径显示错误；关自动保存后 dirty guard 阻止跳转且内容保留；dblclick 复制仍成功。文档 `docs/需求-33-编辑态路径栏与目录文件跳转.md`（DOC-36）、`docs/36-需求审计报告.md`、`docs/实现记录.md §76.18`；`96-doc-edit-ui.js` 501 行、`test/path-edit-model.test.mjs` 49 行。
- **拖入文件按父目录接收**：文件行 → 该文件所在目录（不再报「请拖到文件夹上」）；当前预览的**文件**（路径栏/内容区，含 edit doc、code-fold）→ 该文件所在目录的**复制导入**（多文件/文件夹都可，不再走旧的「一次只能打开一个文件」）；目录行/根空白不变；「开始」引导页仍按 DOC-30 打开外部文件预览（DOC-30 的 preview 单文件打开行为被覆盖，文档已写明）。`98-file-ops-tree-events.js` 文件行改 `fileOpsDirname(filePath)`；`98-file-ops-preview-drop.js` 新增 `fileOpsPreviewDirectoryTarget()`（优先 `[data-textpreview-path]` title，回落 `data-textpreview-url`/openTabs，校验 cwd 围栏），复用既有 `fileOpsImportInto`/Host transfer 安全链路。列表或预览内容铺满时依然可拖。单测覆盖 file row parent、preview parent、多文件、目录、外部/缺桥/无效与开始页旧行为；`npm test` **438/438**，`npm run check` 全绿。
## 0.37.7 — 2026-12-24

### 修复：编辑模式内 Ctrl/⌘+F 无法搜索（只有点头部搜索图标）

- **用户反馈**：编辑修改时是不是只能点已有搜索图标才能搜，没有快捷键吗？
- **根因**：`75-search-ui.js` 的 window keydown 对所有 contenteditable 目标直接 return，把 CodeMirror 编辑区（`.cm-content`）也挡了；CodeMirror `defaultKeymap` 没有 Mod-f，因此编辑状态按 Ctrl/⌘+F 不会打开插件搜索。点击头部搜索图标走 `searchClassify`（编辑根带 `data-files-workbench-code-fold`）本来可用。
- **修复**：`searchOnKeyDown` 增加 `inEditor = target.closest('[data-files-workbench-doc-edit]') !== null`；命中文档编辑区时不走 text-target 早退，统一 `preventDefault` 后 `searchOpen(searchActivePreview())`。搜索框聚焦后仍走既有行为（Ctrl/⌘+F 聚焦并全选查找词，Enter/Shift+Enter、F3 翻结果、Esc 先关搜索条）。预览/普通 input 的既有保护不变。
- **验证**：`npm test` **433/433**、`npm run check` 全绿；`75-search-ui.js` 507 行、`dist/client.js` 24381 行（90 sections）。隔离 DSH（DSH_HOME=/tmp/fw-editsearch-home，port 63965，notes.md）UI 实测：进入编辑→聚焦 `.cm-content`→Meta+F → 搜索条出现且 input 聚焦→输入 `needle` 得到 `1 / 2`，CodeMirror 内 2 个 `.dsh-fw-search-match`→Enter 后 `2 / 2`→Esc 关闭搜索条；console/page error 0。
## 0.37.6 — 2026-12-24

### 修复：工具栏操作区回到右侧；滚动同步缓存锚点消除卡顿

- **用户反馈**：0.37.5 单行后所有按钮跑到左侧，要求操作按钮靠右；滚动预览又卡顿，询问是否能纯 CSS、是不是 JS 导致。
- **右对齐**：`toolbar` 加 `justifyContent: 'flex-end'`，`statusSlot` 加 `marginRight: 'auto'`。状态槽仍固定 74px 宽（既保留 0.37.5 不跳动），各换行行按钮由 justify-end 右对齐；1180/1600 两个宽度下每一行按钮的 right 边都等于工具栏内容右边（1170/1590），CLEAN/DIRTY/SAVED 全部 rect 仍完全一致。即使窄宽度换行，第二行（无 status）也整体靠右。
- **卡顿根因与 JS/CSS 结论**：纯 CSS 无法把两个独立滚动容器按源码位置双向同步（`animation-timeline: scroll()` 只能驱动样式/transform，不能跨容器读写/映射 scrollTop；`scroll-behavior:smooth` 只给单个滚动条做动画，反向会滞后振荡）。主流 VS Code/Joplin 同样用 JS 的 source-line 映射。真正让 JS 卡的是 0.37.4 的 `anchorsFor()` 每帧对 26 个标题执行 `getBoundingClientRect` + `view.lineBlockAt`（每帧强制量布局，52 次 DOM 测量/帧）。0.37.6 在该 effect 内缓存锚点：`anchorsCache` 命中条件（maxPreview/maxEditor 不变、`anchorsDirty=false`）直接线性插值；`snapshot.text` 变化时通过 `markdownScrollSyncRef` 显式 `anchorsDirty=true`，`window resize` 也置 dirty，`scrollHeight` 失配自动重算。滚动帧只做常量级计算 + 读滚动值，不再重排测量。
- **验证**：`npm test` **433/433**、`npm run check` 全绿；`96-doc-edit-ui.js` 499 行、`test/markdown-edit.test.mjs` 124 行、`test/edit-mode.test.mjs` 139 行、`dist/client.js` 24376 行（90 sections）。`/tmp/fw-right-ui.mjs`（port 63964）：1180 宽每行 `预览/保存/撤销`（top82）与 `重做/放弃修改/完成`（top111）全部 right=1170；1600 宽 `预览/保存/撤销/重做` top82 与 `放弃修改/完成` top111 全部 right=1590；两宽度 CLEAN/DIRTY/SAVED 的 bar rect 与所有 child rect 完全相同；console error 0。滚动 3px 连续映射为 0.37.4 已验证算法（本次不重置），缓存保证该算法每帧不测量。
## 0.37.5 — 2026-12-24

### 修复：0.37.4 强制两行工具栏浪费空间——“预览/未修改”独占一行

- **用户反馈**：0.37.4 把 `预览`、`未修改` 单独占了一行（首行只 status+切换按钮），太浪费空间；仍要求不跳动。
- **修复**：`96-doc-edit-ui.js` 回到**单行 flex-wrap**，不再强制两行；给 status 加**固定宽度槽**：`statusSlot`（inline-block）内放一个 `aria-hidden`、`visibility:hidden` 的“最长常规状态”模板（当前 locale 的 clean/dirty/saving/saved 取最长，zh 为“未保存修改”）撑开槽位，实际 `role=status` 文本绝对定位叠在同一格（`title`=完整文案，超长省略）。这样状态文本从 未修改→未保存修改→已保存 不会改变任何后续按钮的位置；若一行放不下，仅按固定宽度整组自然换行，不再出现单独的“预览/未修改”行。按钮 padding 2px6、gap4（0.37.4 已有）。
- **验证**：`npm test` **433/433**、`npm run check` 全绿；`96-doc-edit-ui.js` 488 行、`dist/client.js` 24365 行（90 sections）。隔离 DSH（DSH_HOME=/tmp/fw-bar-home，port 63963，long.md 451 行/26 标题），1180×650：CLEAN/DIRTY/SAVED 三态 bar top=76/height=67，status 槽恒 74px（h22），`预览` 与 `保存`、`撤销` 同处第一行（不再独占），第一行按钮始终 `[预览,保存,撤销]`、第二行 `[重做,放弃修改,完成]`；三态所有元素 left/top/width/height 完全一致。1600×1000：第一行变为 `[预览,保存,撤销,重做]`、第二行 `[放弃修改,完成]`，三态仍完全一致；console/page error 0。
## 0.37.4 — 2026-12-24

### 修复：预览滚动仍是阶梯状 + 自动保存时“预览”等按钮位置跳动

- **用户反馈**：预览滚动不丝滑，不能像左边编辑一样同步；保存时“预览”按钮位置还会跳，强调要保证位置不跳动。
- **滚动平滑（根因+修复）**：0.37.1 的滚动同步把编辑器顶部源码**整数行号**映射到预览标题锚点——滚轮在两条源码行之间移动时预览不动，越过行边界才跳一整段（典型阶梯抖动），且反向用 `Math.round(line)` 同样跳。0.37.4 改为**连续像素锚点**：每个匹配标题取编辑器块顶 `view.lineBlockAt(doc.line(line).from).top` 与预览标题 top 两轴，`mapPosition` 做分段线性插值（e↔p 双向同一锚点表），不足/不匹配时用滚动范围比例回退；不再出现行级量化。阈值 0.5px。
- **滚动实测**（隔离 DSH，`DSH_HOME=/tmp/fw-smooth-home`，port 63962，long.md 451 行/26 标题）：编辑器 3px 步进 24 次，preview.scrollTop 每步都变化（delta 2–3px，24/24 非零，最大 3；旧 line 映射会是 0 或 19+ 的阶梯）；preview 滚到 Section 12 → editor scrollTop 16508、可见首行 `## Section 12`；真实 wheel 120 → ed 16508→16628、p 20960→21087，350ms 后稳定无振荡；console/page error 0。
- **工具栏不再因状态文本跳位**：`96-doc-edit-ui.js`（489 行）把单行 flex-wrap toolbar 改成**固定两行**：row1 = `status`（flex 1、minWidth0、ellipsis 的固定槽）+ 预览开关/关闭/重试；row2 = 独立 actions 组（保存/撤销/重做/放弃修改/完成，gap4、按钮 padding 2px6，窄宽度仍整组排列）。状态文字长度变化（50→74→50 或 188/204px 槽内）不改变任何按钮位置；保存按钮文字不再在保存中变“保存中…”（状态标签显示），避免按钮宽度变化。
- **实测**（1180×650 与 1600×1000 两个宽度，CLEAN / DIRTY / SAVED 三态）：bar top=76、height=67 固定；预览按钮 rect 恒为 1180 下 `x=1132,y=82,w=38,h=25`，1600 下 `x=1552,y=82,w=38,h=25`；保存/撤销/重做/放弃修改/完成 rect 三态一致；row1 top=82、row2 top=111；status 槽宽恒 188/204（文字宽度变化不推动布局）；console/page error 0。`npm test` **433/433**、`npm run check` 全绿（`test/edit-mode.test.mjs` 136 行、`test/markdown-edit.test.mjs` 122 行）。
- **保留** 0.37.3 的修复：编辑中隐藏本预览的宿主旧内容 banner（`[data-document-preview]:has([data-files-workbench-doc-edit]) [data-textpreview-changed]`）、退出立即恢复 auto-refresh、状态点占文件图标槽。
## 0.37.3 — 2026-12-24

### 修复：保存成功后出现“文件已更新，当前显示为旧内容”横幅，并稳定编辑工具栏/页签状态

- **用户反馈**：0.37.2 修复自动保存闪动后，保存明明成功却弹出宿主“文件已更新，当前显示为旧内容 / 重新载入”横幅；顶部“预览”等工具条仍闪；要求编辑时 title 显示更合理、状态标签有边距、尽量用现有图标位展示状态、不要跳动界面。
- **根因**：0.37.2 为防自动保存后宿主 auto-refresh 重挂载编辑器，在编辑中的 tab 临时关闭了 auto-refresh。保存成功后宿主 `changed=true`（meta version 新于当前 renderer content），在 autoRefresh=false 时显示 `[data-textpreview-changed]` 横幅，并把工具栏往下推 59px——这既误报“旧内容”，又是用户看到的闪动。
- **修复**：
  - `50-styles.js` 增加窄范围规则 `[data-document-preview]:has([data-files-workbench-doc-edit]) [data-textpreview-changed] { display:none !important; }`：仅编辑器挂载的这个文档预览（此时编辑器持有最新已保存草稿）隐藏误导性横幅；其它预览、退出编辑后的正常重新载入不受影响。
  - `74-hot-reload.js` 的 `docEditSubscribe` 改为**立即** `hotReloadSync()`（清掉 120ms debounce timer），编辑退出时马上恢复宿主 auto-refresh 并重新载入；逐帧验证退出后横幅可见帧数为 0（`bannerVisible=0`，最终 `[data-textpreview-changed]` 消失，auto-refresh aria=true）。
  - `96-doc-edit-ui.js`：工具栏 `status` span 增 `display:inline-flex; align-items:center; padding:2px 7px; border-radius:999px; line-height:18px`，状态文字变化不再贴边/抖动；「预览」按钮的 `title`/`aria-label` 改为按状态取 `hidePreview`/`showPreview`（19 locale 新增 2 个文案键，`96-doc-edit-strings.js` 247 行、每表 26 key），文字仍「预览」+`aria-pressed`。
  - `96-doc-edit-guards.js`：状态点从 flex 前插（会占 6px 挤标题）改为 **`position:absolute; left:15px; top:11px` 占用现有 16px 文件图标位**；dirty/saving 时把 tab title 的 `svg` `visibility:hidden`（保留图标布局宽度），保存/放弃后恢复图标并移掉伪元素。未改标题宽度（仍 102px）、图标左侧仍 950px，不挤 title。
- **验证**：`npm test` **433/433**、`npm run check` 全绿；`test/edit-mode.test.mjs` 129 行 7 项（新增 status padding/preview title/绝对定位 icon-slot/隐藏 stale banner 契约）。隔离 DSH 0.3.0-rc.4 + headless Chrome（DSH_HOME=/tmp/fw-ui3-home，port 63961，viewport 1180×650）：CLEAN/DIRTY/SAVED 三态 toolbar top=76、height=69 恒定，按钮 x/y 完全一致（未保存修改→已保存、`hidePreview`→`showPreview` 切换也不移动）；状态 span 宽度随文字 50→74→50 但 flex spacer 吸收，padding [2px,7px]；tab width=102，iconLeft=950 稳定，dirty 时 iconVisibility=hidden、::before position=absolute/left=15px/width=6px，clean/saved visible 且 content=none；保存成功后 `[data-textpreview-changed]` 存在但 computed display=none/height=0，toolbar 不移动；退出后逐帧 68 帧 bannerVisible=0，最终 banner=null、docEdit=false、autoRefresh=true；console/page error 0。截图 `/tmp/fw-layout2-saved.png`。
## 0.37.2 — 2026-12-24

### 修复：自动保存后页面闪一下（编辑器被宿主自动刷新重挂载）

- **用户反馈**：编辑修改后自动保存会闪页面；对连续 bug 强烈不满。
- **根因（真实 UI 逐帧复现）**：`features.hotReload` 默认开时，宿主 TextPreview 的文件版本变化 effect 会 `reload()` 渲染器；我们的自动保存通过 `/files-workbench/files write` 写入成功 → 宿主观察到 version 变化 → `rendererReload` / `reset` 使 renderer body 重挂载。逐帧观测：自动保存前 `[data-files-workbench-doc-edit]` root 为 A，700–800ms 保存完成后变为 B，MutationObserver 记录 1 次 `.cm-editor` removed + 1 次 added（`rootSame=false`、`splitSame=false`）。关闭 `hotReload` 后同一操作 0 次 editor 变更，证实为宿主自动刷新引起。
- **修复**：`src/client/74-hot-reload.js`（194 行）新增 `hotReloadTabIsEditing(control)`（按 `control.closest(NAV_TAB)` 的 `data-sidebar-right-tab` 匹配 `docEditSessions` 中 `phase==='editing'` 的 tab）；`hotReloadSync` 中 `want = preferred && !hotReloadTabIsEditing(control)` —— 仅编辑中的 tab 的宿主 auto-refresh 控制暂时按 off，其它 tab 保持用户设置；`installHotReloadFeature` 增加 `docEditSubscribe(hotReloadSchedule)`，退出编辑（session removal）后自动恢复用户原设置（通常 aria-pressed=true）。不改 `features.hotReload` 偏好、不改宿主的文件写入/自动刷新契约、不加新路由。
- **验证**：`npm test` **432/432**、`npm run check` 全绿；新增 `test/edit-mode.test.mjs` 第 6 项（116 行）。隔离 DSH 0.3.0-rc.4 + headless Chrome（`DSH_HOME=/tmp/fw-flash-home`，port 63960）：编辑 Markdown → 输入 `Hello **autosave**` → 自动保存完成（status 已保存、dirty=false）全程 rootSame=true、hostSame=true、MutationObserver 0 次 `.cm-editor` removed/added（修复前 root same 变 false、1 次 removed+added）；编辑中宿主 auto-refresh 控件 aria-pressed=false 而插件 `features.hotReload` 仍 true；`[data-files-workbench-edit-exit]` 退出后 aria-pressed 恢复 true，document preview 回到 code 视图；console/page error 0。`dist/client.js` 24335 行（90 sections）。说明：编辑中禁用的是该 tab 的宿主 auto-refresh，不是用户的全局开关；退出编辑后恢复。
## 0.37.1 — 2026-12-23

### 增强：Markdown 编辑预览可开关、预览区留白、双向平滑滚动同步

- **用户要求**：Markdown 源码编辑的左右预览要可以按需开关（给按钮）；右侧内容预览缺 padding、不好看；预览滚动要和编辑位置对应，做到丝滑同步。
- **预览开关**：`96-doc-edit-ui.js`（486 行）为 Markdown 编辑工具栏增加「预览」按钮 `data-files-workbench-markdown-preview-toggle`（`aria-pressed`，19 语言 `markdownPreview`，`96-doc-edit-strings.js` 228 行）；默认开启，点一下关闭后编辑器占满全宽，再点恢复 50/50 分栏。root 带 `data-files-workbench-markdown-preview=open|closed`。**关键（UI 测试发现的 bug）**：预览开关必须保持 Markdown split wrapper 常驻，只条件挂载预览子节点；若关闭时把 wrapper 换成 editorHost 同类型 div，React 会复用外层并把 CodeMirror 子节点清掉导致编辑器消失。已改为 wrapper 始终存在，仅 `data-files-workbench-markdown-split` 属性在关闭时移除，CodeMirror 实例保持挂载。
- **留白**：右侧 `[data-files-workbench-markdown-split-preview]` 加 `padding: 16px 20px 24px`（`box-sizing:border-box`）；Markdown 渲染阅读 view 同步改为 `16px 20px 24px`，不再贴边。
- **滚动同步（主流 line-anchor 思路）**：`96-markdown-edit.js`（176 行）新增 `markdownEditSourceHeadings(text)`：忽略 frontmatter 与 fenced code，识别 ATX / setext 标题的行号；`96-doc-edit-ui.js` 的 scroll-sync effect：源标题数与预览 `h1..h6` 数一致时，用预览标题的 `getBoundingClientRect` 建 `{sourceLine, previewTop}` 锚点，按段线性插值（等价于主流编辑器的 source-line marker + anchor interpolation；无匹配时退回整篇比例）。编辑→预览用 `view.lineBlockAtHeight(view.scrollDOM.scrollTop)` 得到 top line 并映射 preview.scrollTop；预览→编辑用 topToLine + `view.lineBlockAt(docLine.from).top` 回设 scrollTop。两向 scroll listener 均 passive，coalesce 到一个 `requestAnimationFrame`；120ms owner/suppress guard 屏蔽程序性 scroll 的反馈回路，不用会抖动/滞后的 `scrollTo({behavior:'smooth'})` 动画；文本每次变化和重新开启预览后再对齐一次。编辑、预览独立滚动均保持。
- **验证**：`npm test` **431/431**、`npm run check` 全绿；`test/markdown-edit.test.mjs` 118 行 7 项（新增 source headings 测试 + toggle/padding/rAF 双向同步契约）。隔离 DSH 0.3.0-rc.4 + headless Chrome（`DSH_HOME=/tmp/fw-scroll-home`，port 63959，long.md 451 行 / 26 标题）：splitPreview 计算 padding `[16px,20px,24px,20px]`；编辑器 7 档 scroll 比值下 preview.scrollTop 从 2881 连续增到 41562（无回退）；预览滚到 Section 12 后 editor scrollTop 由 36265→18848 且可见首行是 `## Section 12`，350ms 后两向无振荡；点「预览」后 split=false、aria-pressed=false、state=closed（CodeMirror 仍在），再点恢复 split=true/state=open、preview 重新对齐到 Section 12 附近，padding 保持；console/page error 0。截图 `/tmp/fw-scroll-on.png`、`/tmp/fw-scroll-off.png`（测后清理临时环境）。

## 0.37.0 — 2026-12-23

### 调整：Markdown 渲染预览去掉「编辑」按钮；Markdown 源码编辑支持左编辑右实时预览

- **用户要求**：Markdown 默认直接预览，不需要「编辑」按钮；要维护 Markdown 时切「打开方式 → 代码 / 纯文本」编辑，并对 Markdown 的源码编辑提供左边编辑、右边预览的实时效果，方便调整。
- **预览纯化**：`96-markdown-edit.js`（140 行）移除 MarkdownEditBody 的 editing 状态、工具栏 `data-files-workbench-edit-open` 按钮和 `DocumentEditorView` 挂载；Markdown 渲染视图只读（仍是 host keyed markdown body shadow，复用公开 `MarkdownText`，保留 frontmatter / 同目录相对图片处理；IDE 模式也不出现编辑态）。渲染/预览逻辑提取为 `MarkdownEditPreview`，供阅读态和编辑分栏复用。
- **编辑分栏**：`96-doc-edit-ui.js`（332 行）在 `DocumentEditorView` 中检测 Markdown 路径（`markdownEditIsMarkdownPath`，`.md/.markdown/.mdown/.mkdn/.mkd/.mdwn/.mdx`），且仅在 `phase==='editing'` 时把正文排成 50/50 横向 flex：左 `[data-files-workbench-doc-edit-host]` CodeMirror，右 `[data-files-workbench-markdown-split-preview]`，外层 `[data-files-workbench-markdown-split]`；右侧用 `MarkdownEditPreview` 直接读 `snapshot.text`，每次输入即时重渲染（流式标志 false，frontmatter/相对图片逻辑同阅读态）。「打开方式 → 代码」与「纯文本」都适用；`.js` 等非 Markdown 不显示分栏。原来 Markdown 的阅读态编辑路径彻底移除；空/新建 `.md` 仍可切代码/纯文本编辑（IDE 模式自动进入）。
- **验证**：`npm test` **429/429**、`npm run check` 全绿；`test/markdown-edit.test.mjs` 85 行 5 项（frontmatter、图片 URL、preview-only no-edit-button/no-DocumentEditorView、路径识别、50/50 split 契约）；`test/edit-mode.test.mjs` 105 行 5 项、`test/doc-edit-contract.test.mjs` 89 行 5 项；`96-markdown-edit.js` 140 行、`96-doc-edit-ui.js` 332 行、`dist/client.js` 24100 行（90 sections）。隔离 DSH 0.3.0-rc.4 + headless Chrome（DSH_HOME=/tmp/fw-md-home，port 63958）：Markdown 默认 `editButtons=0`、h1 Notes；切代码后标准模式有 1 个编辑入口，点击后 `split=true`/`splitPreview=true`/h1 Notes；输入 `## Live Section` 和 `**bold**` 后右栏立即出现 h2 Live Section 与 strong bold；保存退出回代码只读，再切回 Markdown 渲染含新 h2 且仍 0 编辑按钮；纯文本编辑同样出现分栏；IDE 模式下代码/纯文本自动进入编辑且带分栏，Markdown 预览仍 0 编辑按钮、无 docEdit；IDE 下 `demo.js` 直接编辑但 `split=false`；console/page error 0。截图 `/tmp/fw-md-split.png`（测后清理临时环境）。

## 0.36.4 — 2026-12-23

### 修复：编辑器光标在深色主题下不可见

- **用户反馈**：进入编辑状态后看不到定位光标闪烁。
- **原因**：编辑器自动 `focus()` 实际成功（headless Chrome 验证 `.cm-editor.cm-focused=true`、`.cm-content` 为 `contenteditable`、`.cm-cursor` 已创建），但 `drawSelection()` 绘制的 `.cm-cursor`/`.cm-dropCursor` 仍使用 CodeMirror 默认黑色；DSH 深色主题下背景很暗，黑色光标几乎看不见。此前只设置了原生 `caretColor`，而 `drawSelection()` 并不使用它。
- **修复**：`src/fold/core.js` 的 CodeMirror theme 为 `.cm-cursor, .cm-dropCursor` 增加 `borderLeftColor: var(--dsw-alias-label-primary, var(--shiki-foreground, currentColor))`，光标/拖放光标跟随编辑器主题 ink；原生 `caretColor` 保留作为 fallback。无需用户重启 DSH；0.36.4 的 `dist/client.js` 由 HMR/刷新加载后光标可见。
- **验证**：`npm test` **427/427**（`doc-edit-contract` 增加 cursor theme token 断言）、`npm run check` 全绿；隔离 DSH 0.3.0-rc.4 + headless Chrome：点击「编辑」后自动 focused，`.cm-cursor` 存在且 `borderLeftColor` 从默认 `rgb(0,0,0)` 变为 host 的 `rgb(15,17,21)`（即 `--dsw-alias-label-primary`）；手动聚焦与点击内容结果一致；输入 `//x` 正常。`dist/client.js` 24100 行（90 sections），fold chunks gzip 预计仍 420,727 B ≤430,080 B。

## 0.36.3 — 2026-12-23

### 修复：编辑加载态重复显示两条「正在加载代码预览…」

- **用户反馈**：打开代码预览（如 `clean_system_logs.sh`）时页面同时出现两条「正在加载代码预览…」和「关闭」按钮。
- **原因/修复**：`DocumentEditorView` 的 `status` 在 `loading` 阶段被设为 `codeFoldText('loading')`，而 body 的 `statusBody` 又渲染了一次同一句；unavailable/error 阶段也有同样的工具栏 + body 重复风险。现在 `loading`/`unavailable`/`error` 阶段工具栏 `status` 留空，诊断文案只在 body 的 `statusBody` 渲染一次（`role=status` 仍保留在 body）；`editing` 阶段的保存/冲突/错误状态照常显示在工具栏。工具栏的关闭按钮保留，便于加载失败时退出。
- **测试**：`test/edit-mode.test.mjs` 新增 1 项断言（工具栏状态在 loading/unavailable/error 阶段为空、`96-doc-edit-ui.js` 中 `codeFoldText('loading')` 仅出现一次且在 body），共 104 行；`npm test` **427/427**、`npm run check` 全绿；`96-doc-edit-ui.js` 316 行、`dist/client.js` 24100 行（90 sections）、fold chunks gzip 420,727 B ≤ 430,080 B；`test/doc-edit-contract.test.mjs` 85 行。截图中的「关闭」按钮来自 DocumentEditorView 的 loading 工具栏（`!isEditing` 时保留退出入口），现在只余 body 一条加载文案。

## 0.36.2 — 2026-12-23

### 调整：自动保存开关移出单文件编辑工具栏；未保存时页签标题前显示状态点

- **用户要求**：自动保存不要在单个文件预览的编辑工具栏显示按钮；只在有未保存修改时于文件页签 title 前面加状态点。
- **修改**：`96-doc-edit-ui.js` 移除编辑工具栏里的 `data-files-workbench-edit-autosave` 按钮（及 `autoSaveOn` 局部变量）；`features.autoSave` 的开关仍只在 `70-files-actions.js` 工作区树菜单（`data-files-workbench-toggle-auto-save`），保存策略仍默认开启/持久化。`96-doc-edit-store.js` 新增全局 `docEditSubscribe` / `docEditNotifyChange`（`_set`/session open/remove 广播）。`96-doc-edit-guards.js` 新增 `syncDocumentEditTabDots()`：遍历内存会话，`docEditIsGuarded(snapshot)`（dirty 或 saving，editing）为真时把 DockKit 页签 chip `[data-dockkit-tab]` 加上 `data-files-workbench-edit-dirty-tab="true"`，否则移除；`DOC_EDIT_TAB_DIRTY_STYLE` 为 chip 加 `::before` 6×6px 圆点（主题 warn 色），脚本注入一次；订阅 edit store + `openTabs.subscribe`，MutationObserver 在页签重绘后重放，保存/放弃/清理时移除。非活动页签的状态点仍保留（dirty session 仍在内存）。
- **验证**：`npm test` **426/426**（`test/edit-mode.test.mjs` 96 行新增页签点/工具栏断言，`doc-edit-contract.test.mjs` 85 行），`npm run check` 全绿；`96-doc-edit-ui.js` 316 行、`96-doc-edit-guards.js` 129 行、`96-doc-edit-store.js` 322 行、`dist/client.js` 24100 行（90 sections），fold chunks gzip 420,727 B ≤430,080 B；隔离 DSH 0.3.0-rc.4 + headless Chrome（DSH_HOME=/tmp/fw-dot-home，port 63956）：编辑 `demo.js` 后工具栏 `[data-files-workbench-edit-autosave]` 数量为 0，菜单自动保存行存在且可关闭（关闭后 localStorage autoSave=false）；输入后 `data-files-workbench-edit-dirty-tab` 出现在 `demo.js` 的 `[data-dockkit-tab="tab7"]`，`::before` 6×6px、rgb(245,158,11)、content ""；保存后属性消失；自动保存关闭时 dirty 超过 1100ms 仍保留点，切到 notes.md 后该点仍在 demo 页签，切回后 dirty=true/点仍在，放弃（两次点击）后点清除且编辑态退出；console/page error 0。截图 `/tmp/fw-dot-dirty.png` 显示页签 `demo` 前的黄色点（测后清理临时环境）。

## 0.36.1 — 2026-12-23

### 修复：IDE 模式不能替换 Markdown 渲染预览和 JSON 树（DOC-35 v0.3）

- **用户复测**：0.36.0 的 `features.ideEdit` 初始编辑判断被套到所有载体，导致打开 Markdown 渲染视图或默认 JSON 树时直接变成源码编辑器，用户看不到渲染稿。用户明确要求：**预览仍然是预览，只有切到代码或文本（源码）模式才自动直接编辑**。
- **修正**：`96-markdown-edit.js` 的初始 `editing` 只恢复内存会话（`docEditSessionForTab`），不再用 `docEditShouldStartEditing`；Markdown 默认始终渲染 `[data-document-markdown]`（h1/strong 等），保留「编辑」按钮，只有 `打开方式 → 代码`（CodeEditBody）或 `纯文本`（PlainBodyHighlight）在 IDE 模式自动进入编辑。`88-json-viewer.js` 默认树视图同样不再自动编辑；新增 `ideAutoEditRef` 仅当 `state.view === 'source'`（非 loading、非 formatView）时自动进入编辑，`switchView('source')` 也直接进入编辑，退出后不自动重入；JSON 默认 `json-view=tree` 仍显示树。CodeFold、ConfigPreview、PlainBodyHighlight、宿主通用 code 视图（源码/代码/文本）保持 IDE 模式直接编辑与不可编辑自动回退。
- **文件/测试**：`96-markdown-edit.js` 156 行、`88-json-viewer.js` 786 行（仍 ≤800）、`test/edit-mode.test.mjs` 74 行、`test/doc-edit-contract.test.mjs` 84 行；`dist/client.js` 24049 行（90 sections），fold chunks gzip 420,727 B ≤430,080 B。`npm test` **425/425**、`npm run check` 全绿。隔离 DSH + headless Chrome 复测：IDE 模式打开 `notes.md` 得 `docEdit=false`、markdown=true、h1 `Notes` + strong `preview`、有编辑按钮；Open with→代码 `docEdit=true`；→纯文本 `docEdit=true`；再回 Markdown `docEdit=false` 且渲染恢复；打开 `data.json` 得 `docEdit=false`、`data-files-workbench-json-view=tree`；点源码→`docEdit=true`；退出保持源码只读。IDE 下 `demo.js`/`config.txt`/`LICENSE`/`sample.toml` 仍直接编辑；console/page error 0。详见 [DOC-35 v0.3](docs/需求-32-可配置编辑模式与代码视图.md) 与 [审计报告](docs/35-需求审计报告.md)。

## 0.36.0 — 2026-12-23

### 新增：可配置编辑模式（标准 / IDE）与宿主通用代码视图编辑（DOC-35）

- **设置**：新增第 17 个全局持久化开关 `features.ideEdit`（默认 `false`）；工作区树菜单 `data-files-workbench-toggle-ide-edit`，19 语言文案 `filesWorkBenchEdit.ideEdit`。标准模式完全保持既有「编辑」按钮与只读默认；开启后对源码/代码/纯文本视图直接进入编辑器（0.36.0 初版曾误把 Markdown 渲染和 JSON 树也直接编辑，已在 0.36.1 修正：渲染视图保持预览），点击「完成」回到只读阅读视图（0.36.1 语义为准）。切换设置不重挂当前已打开标签。
- **6 个可编辑载体**：CodeFold、JSON 源码、ConfigPreview、PlainBodyHighlight、Markdown 渲染视图、**宿主通用 Code 视图**均由 `docEditShouldStartEditing` 初始化；`DocumentEditorView` 的 `autoExitOnUnavailable` 使 >1MiB/二进制/读取错误在 IDE 初始挂载时自动 discard 空会话并回退只读，不卡住。`autoSave` 保持独立默认开，dirty/守卫/冲突不变。
- **宿主代码选项**：新增 `src/client/96-code-edit.js`（103 行）shadow `@deepseek-ai/dsh-client-ui-sidebar-documentpreview/code` body（`priority:-2`，优先于宿主 SourceBody 的 -1）；阅读态复用宿主公开 `CodeBlock`/`languageForPath`（保留宿主 metadata/viewer 菜单/header），编辑态 `DocumentEditorView` + `codeFoldLanguageForPath`；无匹配语言仍可纯文本编辑。标准/IDE 两个模式都可用；已真机验证 `sample.toml`（默认 code 定义）与 Markdown「打开方式→代码」。
- **测试/文件**：新增 `test/edit-mode.test.mjs`（65 行，3 项）；`doc-edit-model` 加了 IDE 模式默认 false/持久化/autoSave 独立测试；`doc-edit-contract` 更新 6 载体契约；行数变化 `96-doc-edit-store.js` 307、`96-doc-edit-ui.js` 322、`96-doc-edit-strings.js` 209、`96-markdown-edit.js` 154、`25-store.js` 199、`70-files-actions.js` 542、`76-registration.js` 476、`build-client.mjs` 347（90 sections）。`npm test` **425/425**、`npm run check` 全绿；真实隔离 DSH UI：标准模式 `demo.js` 只读点编辑；IDE 模式 `demo.js`/`notes.md`/`data.json`/`config.txt`/`LICENSE`/`sample.toml` 直接编辑并保存/退出；`big.js` 自动回退只读；关闭 IDE 后 `demo.js` 回到只读；console/page error 0。详见 [DOC-35](docs/需求-32-可配置编辑模式与代码视图.md) / [审计](docs/35-需求审计报告.md) / 实现记录 §76.5。

### 修复/增强：代码折叠箭头 90° 快速旋转动效（A，无新编号）

- **根因**：`@codemirror/language@6.13.1` 的 `FoldMarker` 在 open/closed 切换时标记值不同，gutter 会移除旧 marker DOM 并重建；旧实现两态都显示同一个 `⌄`，不存在可 transition 的稳定节点或方向差异。
- **实现**：只改 `src/fold/core.js` 折叠 gutter 动效：`foldGutter({ markerDOM })` 输出 `data-open=true/false`（展开朝下 0°、折叠朝右 **-90°**——`rotate(+90deg)` 在 CSS 中会指向左，切勿用正角）；`EditorState.transactionFilter` 识别 fold/unfold 事务并在本次 gutter 重建时给新节点 `data-animation=collapse/expand`，CSS 150ms `cubic-bezier(.4,0,.2,1)` keyframes 从上一方向转到新方向（初始渲染/滚动虚拟化不误触发；图标 14px 便于辨认）；`prefers-reduced-motion: reduce` 禁用动画但仍保持清晰的 0°/90° 静态方向；折叠语义、全部折叠/展开、键盘和 hit area 不变（测试 `test/fold-arrow.test.mjs` 4 项 + 真实 UI 复测）。**14:10 用户复测修正**：原 `cubic-bezier(.2,.8,.2,1)` 在 150ms 内前 ~45ms 已完成大部分旋转，看起来近似直接跳变；改为更均匀的 `cubic-bezier(.4,0,.2,1)`（34ms ≈16°、61ms ≈51°、103ms ≈83°、150ms 到 -90°），并修掉原 +90° 指向左的问题；已重新构建并触发运行中 DSH 的 HMR。

### 新增：右侧栏预览内文档编辑与保存（B，DOC-34）

- **需求/审计**：新增 [DOC-34 需求](docs/需求-31-文档预览编辑与保存.md) v0.4 与 [两轮审计报告](docs/34-需求审计报告.md)（首轮 P0 3/P1 6/P2 1 → 二轮 P1 4 → 无遗留 P0；按审计后设计实施）；开源选型复用现有 CodeMirror 6 + 官方 `@codemirror/commands@6.11.2`（MIT，history/defaultKeymap/historyKeymap/undo/redo），不引入 Monaco/Ace/CodeJar；复用现有 `/files-workbench/files` 受控 write（`replaceIfVersion`）和 `workspaceFiles.readBytes`，无新 Host 路由/无 shell/无直接 fs 写。
- **可编辑载体**：CodeFold（含空态、普通代码、HTML/CSS/Blade/shell/nginx/gitconfig、PHP plain-body）、JSON 源码（树/格式化显示仍只读，编辑进入原始文件文本）、ConfigPreview（`.env.*` 模板/ignore 家族/`.gitattributes`/`.txt`）、PlainBodyHighlight（宿主 `text` fallback，如无扩展名 LICENSE；HTML 可经宿主“打开方式→纯文本”）、**Markdown 渲染视图**（2026-12-23 用户复测追补：`96-markdown-edit.js` shadow 宿主 keyed markdown body，阅读态用宿主公开 `MarkdownText`，body 顶部「编辑」源码按钮；新建/空白 `.md` 同样可编辑；frontmatter 以只读源码框显示）。编辑入口为各工具栏「编辑」（`data-files-workbench-edit-open`），共用 `DocumentEditorView`；宿主原生 `CodeBody`（如 `.env`）默认视图不直接编辑，需切纯文本 fallback。
- **保存与开关**：手动保存按钮 + ⌘/Ctrl+S；新增第 16 个全局持久化开关 `features.autoSave`（默认开启，菜单 `data-files-workbench-toggle-auto-save` 与编辑工具栏 `data-files-workbench-edit-autosave` 同步）；dirty 后约 700ms 去抖自动保存（module-level store 单飞、跨组件卸载仍执行）；保存中再编辑保持 dirty 并再保存；改回原文清 dirty/取消 timer；conflict 不自动重试、保存按钮禁用。成功响应必须有字符串 version（缺失报 error 保草稿）；stale 进 conflict 保留本地草稿、不覆盖磁盘，可复制草稿/重新加载磁盘版本；其它失败显示本地化错误 code 并保留重试/草稿。自动保存 off 后只可手动保存。
- **未保存保护**：包装 `sidebarRight.closeIn` / `openResource(replaceTab)` 阻止 dirty/saving 标签关闭/替换并提示，clean 正常放行；`beforeunload` 原生确认；标签切换/会话切换草稿在内存 store 保留并在返回时恢复编辑态（不持久化 localStorage）；openTabs sweep 清理孤儿 clean。CodeFold 进入编辑销毁旧只读 controller、退出按最新文本重挂；Config scrollport 重绑；PlainBody 无 reload 用 `savedView` 立即显示最新保存文本（去恰好一个尾 LF 的 host 行语义）；notices 固定单一容器防 React 位置复用清空编辑器。
- **边界/安全**：编辑仅接受无 NUL 的有效 UTF-8 且 ≤1 MiB；`readBytes(0..1MiB+1)` 取原始字节，编辑器 LF 化；保留可选 UTF-8 BOM 与主 EOL（CRLF 优先、其次 LF/CR；混用统一为主风格）；空文件/无尾换行保留；>1MiB/二进制只读降级；只读会话/policy/围栏/regular-file 由既有 Host `writeEntry` 强制，`read-only` 等错误保留草稿。编辑 root 继续登记 `codeFoldControllers`（搜索/选中入对话/代码跳转兼容）；折叠语言 chunk 失败时编辑降级纯文本可保存；19 语言独立 `filesWorkBenchEdit` 表（23 key × 19 locale 完整非空译文）。
- **文件/验证**：新增 `src/client/96-doc-edit-{strings,model,store,ui,guards}.js`（190/187/301/308/87 行）；改 `src/fold/core.js` 522、`83-code-fold-viewer.js` 578、`88-json-viewer.js` 765、`93-config-viewer.js` 286、`81-code-fold-plain-body.js` 343、`70-files-actions.js` 535、`25-store.js` 199、`40-icons.js` 284、`76-registration.js` 475、`scripts/build-client.mjs` 346、新增 `96-markdown-edit.js` 153、`package/package-lock/THIRD_PARTY_NOTICES`；`test/client.test.mjs` 仅两处精确字面量替换。新增 `test/doc-edit-model.test.mjs`（8）、`test/doc-edit-store.test.mjs`（7）、`test/doc-edit-contract.test.mjs`（5）、`test/markdown-edit.test.mjs`（3），`npm run build`、`npm test` **425/425**、`npm run check` 全绿；fold chunks gzip 420,727 B ≤ 430,080 B（含 JSON 懒块 430,952 B，不计入 fold 预算；无需改 `test/source.test.mjs`）。隔离 DSH 0.3.0-rc.4 + headless Chrome 已验证四载体 + Markdown 渲染 body（空 `.md` 编辑→自动保存→渲染→再编辑、已有 md 编辑、frontmatter body）编辑、真实剪贴板粘贴空白文件、手动/自动保存与开关持久化、BOM+CRLF 字节保留、标签切换草稿保留、dirty 关闭拦截、beforeunload 原生确认、stale 冲突/复制草稿/重载磁盘、>1MiB 只读；console/page error 0。未实测项（真实 IME composition、只读会话 UI 切入、宿主 CodeBody 直接编辑、编辑态实时语法高亮、跨刷新 undo、非 closeIn pane 关闭孤儿、非 Chromium）见 DOC-34 §11.3。文档/实现记录 §76；A+B 同批 0.36.0，未提交/推送/打 tag/发布。

## 0.35.1 — 2026-12-22

### 修复：文件/目录右键「粘贴到新会话 / 粘贴到最近会话」没有图标

- **根因**：`73-selection-actions.js` 的 `NAV_ICON_COPY = 'dsh-files-workbench/copy'` 与 `98-file-ops-menu.js` 的 `FILE_OPS_ICON_COPY` 使用了同一个 `contextMenu.icon` slot key。`ctx.slots.inject('contextMenu.icon', () => [copy, chat])` 一次注册整个数组时，重复 key 抛错被外层 catch 吞掉，导致复制/对话两个图标都没注册（菜单槽为空，回退到 host 空 slot）；文件管理图标（new-file 等）正常，所以只有这些「添加到会话」项缺图标。
- **修复**：把 selection 的复制图标 key 改为 `dsh-files-workbench/selection-copy`；对话图标保持 `dsh-files-workbench/chat`；两套注册不再冲突。文件树 file/directory 菜单的「粘贴到新会话 / 粘贴到最近会话」现在显示对话气泡图标（与预览选区菜单同一图标），`复制` 菜单项与预览选区「复制选中内容」图标恢复。
- **验证**：`test/client.test.mjs` 增 contextMenu.icon key 唯一性断言；`npm run build`、`npm test`（394 项）、`npm run check` 全绿。隔离 DSH 0.3.0-rc.4 + headless Chrome：打开目录右键菜单，修复前两项 `svg=0`、slot 的 `data-plugin=@deepseek-ai/dsh-client-ui-context-menu`；修复后两项 `svg=1`、`data-plugin=dsh-files-workbench`，console/page error 0。

## 0.35.0 — 2026-12-22

### 新增：外部文件拖入右栏「开始」/预览直接打开（DOC-30）

- 在 DSH Desktop 里把**单个外部文件**拖到右栏「开始」引导页或文件预览窗上，直接只读打开原位置文件（宿主原生预览；JSON/代码折叠/换行等照旧）。不复制到工作区、不进文件树、不写入、不加入对话、不调用 transfer。用 `window.__DSH_HOST_PATHS__.pathFor(file)` → `fileAddressOf(sessionId,'',绝对路径)`，路径含空格/中文/`#`/`?` 正确编码；不依赖 `file/absolute`。
- 开始页被预览替换（不留重复 guide）；预览窗跟随当前 `previewMode`（tabs 新标签/同文件聚焦，replace 替换当前预览）；目标 pane 可识别时不新拆栏、不落树栏。document 捕获阶段接管 guide/preview，阻止宿主 DropOverlay/附件；对话区、树区和 DOC-26 的树导入/剪贴板/右键不回归；未固定（无 navigator）的右栏 guide/preview 也能用。
- 拖拽中显示主题 token 引导（合法「释放以打开「name」」/非法原因）；只接受真实 DataTransfer File 的合成外部路径；目录、多文件、Web 无桥、空/非法路径做本地化提示不打开；符号链接走只读 `/files-workbench/resolve`（悬空提示，`features.symlinks` 关闭时跳过）。沿用 `features.fileManagement` 开关生命周期（不新增开关/Host 路由/DOM）。
- 新 `src/client/98-file-ops-preview-drop.js`、`98-file-ops-tree-events.js` 捕获分支、`95-file-ops-strings.js` 19 语言 4 个新键（zh/zh-Hant 译文，其余英文回退）；`test/file-ops-tree-events.test.mjs` 新 4 用例。CDP 已验证 guide 替换与 preview 打开外部文件；原生 Finder 拖拽仍未自动化。

### 修复：`composer.lock` 预览没有 JSON 高亮（DOC-31）

- 根因：`.lock` 不在宿主 `languageForPath` 也不在插件的 JSON 预览扩展名表 → 宿主普通纯文本（无 token）。
- **最终（v0.4，用户要求与 composer.json 一样）**：`JSON_PREVIEW_EXTENSIONS` 增加 `lock`（宿主只能按带点后缀匹配，`.lock` 统一走 JSON 预览）→ `jsonPreviewLanguageForPath(composer.lock)='lock'`、`jsonPreviewModeForPath` 对 `lock` 用严格 `json`；`JSON_PREVIEW_MAX_TREE_NODES` 5,000→**10,000**，实际 5,389 节点 composer.lock 显示 **JSON 树**（与 composer.json 同一 `dsh-files-workbench/json-preview`，含折叠/全部展开折叠/格式化显示/源码切换/搜索）。v0.3 的 plain-body `composerlock` token 高亮保留为「打开方式→纯文本」/jsonPreview 关时的回退，不再默认。`.lock` 后缀共享 JSON 预览：Cargo.lock 等非 JSON lock 进入既有解析错误/源码回退（可在打开方式选回宿主纯文本）；这是宿主没有文件名谓词下的取舍。
- **CDP（v0.4 最终）**：隔离 DSH 0.3.0-rc.4 + headless Chrome 同页打开 fixture 的 composer.json 与 composer.lock（实际文件副本）→ 两者 `data-document-preview=dsh-files-workbench/json-preview`、`data-files-workbench-json-state=ready`、`data-files-workbench-json-view=tree`、viewer「JSON 预览（可折叠）」；composer.lock 根 `$: {12}`、可见 13 行、`packages: [78]`、无「结构较大」；composer.json 根 `$: {16}`、可见 17 行；无 console/page error。

### 新增：`.txt` 文本高亮与行号（DOC-32）

- 新增 `92-config-text-model.js`：`CONFIG_PREVIEW_EXTENSIONS` 加 `txt`（经既有 claim 过滤）→ 全部 `.txt` 由 config viewer 显示行号；basename 识别：requirements/constraints 家族（`requirements-dev.txt`、`requirements_test.txt`、`dev-requirements.txt`、`pip-requirements.txt`、`constraints.txt` 等）→`requirements`；`robots.txt`、`CMakeLists.txt`、`conanfile.txt`、`ads.txt`/`app-ads.txt`、`security.txt`、`llms.txt`、`humans.txt`、`sitemap.txt` → 各自的薄词法；其它 `.txt`→`text`（仅行号，不误染色）。不按内容嗅探、不认 `.text`/`.md`。
- requirements/robots 及 CMake（命令/变量/字符串/注释）、Conan（节/包引用）、ads（逗号字段/DIRECT|RESELLER）、security（RFC 9116 字段/URL/日期）、llms（Markdown 标题/链接）、humans（`/* TEAM */`/字段）、sitemap（URL 行）着色；只读、主题 token 色、逐行 `segments.join==line`、未知/异常安全回退 plain；不新增开关/路由/依赖。`93-config-viewer.js` 透传 language 并新增 `tab.navigation.params.line` 滚动，补回 `.txt` 原先的宿主行定位；保留搜索/选中/换行/大文件降级/`configHighlight` 关回宿主纯文本。
- 测试：`test/config-highlight.test.mjs` 增 DOC-32 识别/token 用例（15 项全绿）；CDP 实际 requirements.txt（6 行、lang requirements、多色）、robots.txt（2 行）、notes.txt（text、单色）及 CMake/conan/ads/security/llms/humans/sitemap 样本均 lang/行号/颜色正确；`params.line` 的 CDP 滚动与 `configHighlight=false` CDP 未单独触发（代码/静态覆盖）。
- **v0.4 补充（用户反馈 `LICENSE`）**：`.txt` 的 `LICENSE.txt` 已由 config viewer 显示 32 行行号（若窗口仍加载旧 0.34.0 bundle 则需重新加载 DSH 窗口）。无扩展名常见文本名（`LICENSE`/`LICENCE`/`COPYING`/`COPYRIGHT`/`NOTICE`/`AUTHORS`/`CONTRIBUTORS`/`PATENTS`/`README`/`CHANGELOG`/`CHANGES`/`INSTALL`/`UNINSTALL`/`VERSION`/`TODO`/`CREDITS`/`THANKS`/`UNLICENSE`）走宿主 text 预览 plain-body 阴影加行号（`data-files-workbench-line-numbers=plaintext`，`features.configHighlight` 控制，不染色、无新开关）；`LICENSE.md`/`README.rst`/`Makefile` 等不命中。CDP 验证 21 行 gutter + 空行，无 console/page error；`test/special-preview-model.test.mjs` 正反例。 行号 gutter 对齐宿主 CodeBlock 编号样式：padding 16px、宽度 max(2,digits)ch、右对齐、与正文 12px 间距（`.txt` 与无扩展名 plaintext 共用）。 行号 gutter 按用户反馈缩窄（minWidth 20、左内边距 0，保留右对齐/自动按位数加宽）——`.txt` config viewer 与无扩展名 plain-body 预览均生效。

### 重构：根目录 21 个 `client*.js` 迁入 `dist/`（DOC-33）

- `client.js`、`client.json.js`、19 个 `client.fold-*.js` 全部移到 `dist/`（sha256 逐一一致、纯 rename，根目录不再有 `client*.js`）。`package.json` `exports['./client']='./dist/client.js'`、files 含 `dist`、check `node --check dist/client.js`；`.gitignore` 移除 dist 忽略（产物继续入仓+发 npm）；CI 同步；`scripts/build-client.mjs` 全部输出/检查/chunk 走 `OUT_DIR=ROOT/dist`；6 个测试读 `dist/...` 并断言根无旧文件；文档路径同步 `dist/…`。chunk 文件名/注册名与宿主 URL 不变（Host 按 `dirname(clientPath)` 读 chunk，**无需改宿主**）。
- 验证：`npm run build`、`npm test`（**391** 项）、`npm run check` 全绿；`npm pack --dry-run`（临时 cache）179 文件、dist 21、根无旧 client；CDP 已加载 dist 入口及 `client.fold-core.js`/`client.fold-js.js`（JS 折叠预览 ready）、`client.json.js` 请求成功，console/page error 0。
- 文档：新增 DOC-30…33 四份需求 + 四份审计报告（`docs/30-…33-需求审计报告.md`），实现记录 §75 / M55、AGENTS 规则 36、docs/README、README/DETAIL 中英文与版本/市场索引同步；版本 0.35.0。

## 0.34.0 — 2026-12-22

### 新增：全局「自动换行」开关（DOC-29）

- **工作区树菜单新增第 15 个功能开关「自动换行」**：`features.autoWrap` 默认开、全局持久化，菜单行 `data-files-workbench-toggle-auto-wrap`（`menuitemcheckbox`，`aria-checked` 反映开关状态，带新 `IconWrap` 图标；19 语言标签）。它统一控制 JSON 树/源码、代码折叠预览、配置高亮预览及宿主代码/纯文本预览的折行状态。
- **按宿主自己的换行按钮对齐**：新分节 `74-auto-wrap.js` 读取 `[data-textpreview-tool="wrap"]` 的 `aria-pressed`，不一致时才 `control.click()`：关闭全局开关会把当前所有预览切成不折行（`props.wrap=false` → JSON 树单行横向滚动、CodeMirror 去掉 lineWrapping、代码折叠 `setWrap(false)`）；打开则全部折回（`break-spaces`）。通过 `MutationObserver`（仅 `childList`，120ms 去抖）与 `openTabs.subscribe` 让之后新开的预览也自动跟随；`autoWrapSeen` 使已见过的控件不被后续新增重复改写，全局切换后单个 tab 仍可用标题栏「自动换行」按钮临时覆盖；WeakMap 500ms guard 防重渲染双击。只点宿主按钮，不改宿主 DOM、不新增 Host 路由、不写文件。
- **验证**：`test/auto-wrap.test.mjs` 4 项 + `client.test.mjs` 契约 + `nav-strings.test.mjs` 的 19 语言 `autoWrap` 键；`npm run build`、`npm test`（380 项）、`npm run check` 全绿。隔离 DSH 0.3.0-rc.4 + headless Chrome：菜单开关默认 `aria-checked=true`；关 → 宿主 wrap `aria-pressed=false`、JSON 树 `data-files-workbench-json-wrap=off`、滚动容器 `scrollWidth=2436`（clientWidth 360）；开 → on/360；关闭时新开 JS 代码折叠预览 `.cm-line` `white-space=pre`、开 → `break-spaces`；全局开时点单 tab 宿主按钮 500ms 后仍保持关闭（不回弹）；console/page error 0。文档：新增 [DOC-29](docs/需求-26-全局自动换行开关.md)、实现记录 §74 / M54、AGENTS 规则 35、docs/README 索引与 README/DETAIL 中英文同步；功能开关说明从 14 个更新为 15 个。

## 0.33.0 — 2026-12-22

### 新增：JSON 预览换行显示与全部折叠/展开按钮状态（DOC-28）

- **JSON 树视图跟随「自动换行」**：此前源码视图已经跟随宿主预览标题栏的「自动换行」按钮（`[data-textpreview-tool="wrap"]` / `props.wrap`，默认开），但树视图的行样式写死单行，长键、长值、长注释只能横向滚动、显示不全。现在换行开启时树行的键/冒号/值/注释放进同一个可换行的行内流容器（`pre-wrap` + `overflow-wrap:anywhere`），在预览栏内折行完整显示，箭头与复制按钮固定在两端，滚动容器不再横向溢出；关闭后恢复原有的单行 + 横向滚动，内容不丢失。复用宿主既有按钮，不新增重复控件或开关；源码视图仍跟随同一开关（CodeMirror `lineWrapping`）。根节点新增只读属性 `data-files-workbench-json-wrap="on|off"`。
- **「全部展开 / 全部折叠」按实际状态禁用**：新增 `src/fold/core.js` 的 `foldStateSummary(state)`（与 CodeMirror `foldAll` 同为最外层范围扫描）与 `87-json-model.js` 的 `jsonPreviewTreeFoldState(tree, expanded)`（空对象/空数组不计可折叠；祖先折叠后的不可见后代不计入折叠按钮状态）。JSON 树视图、JSON 源码视图与代码折叠预览（非 JSON）工具栏的按钮现在在「已全部展开」时禁用「全部展开」、在「已全部折叠」时禁用「全部折叠」、没有可折叠内容时两者禁用并沿用说明；带原生 `disabled` 与 0.42 透明度 / `not-allowed` 禁用样式，title 分别为「已全部展开 / 已全部折叠 / 当前视图没有可折叠的内容」。手动点折叠箭头/键名/键盘、搜索自动展开、切换树/源码视图、格式化显示、自动刷新、CodeMirror gutter 折叠，以及语法解析稍后完成时都会即时重算；禁用的按钮不再能点出无反应的事务。
- **文案**：`81-code-fold-strings.js` 新增 `foldAllDone` / `unfoldAllDone` / `noFoldable`（zh / zh-Hant 翻译，其余语言沿用英文回退；19 语言表键集合完整）。未改 `i18n/*.json`、未新增功能开关/Host 路由/文件写入，不改宿主 DOM。
- **验证**：`test/fold-state.test.mjs`（3 项）、`test/json-preview.test.mjs` 树折叠状态用例、`test/preview-style.test.mjs` 静态契约；`npm run build`、`npm test`（374 项）、`npm run check` 全绿。隔离 DSH 0.3.0-rc.4 + headless Chrome（1600×1000）实测：360px 预览栏内长值折成 163px 高、272px 宽，`scrollWidth=360=clientWidth`；关闭宿主换行后行回到 19px 高、`scrollWidth=2436` 可横向滚动，重新开启恢复；源码视图 `.cm-line` 的 `white-space` 随按钮在 `break-spaces` ↔ `pre` 切换；JSON 树展开全部后展开按钮禁用（title「已全部展开」）、折叠全部后折叠按钮禁用（title「已全部折叠」）、只展开根/部分展开时两者都可用，`flat.json` 初始展开按钮即禁用；源码视图全部折叠（1 行 / 1 占位）与全部展开（15 行）及嵌套 gutter 部分折叠状态正确；代码折叠预览 js 初始/全折（3 行 / 2 占位）/全展开（10 行）状态正确；pageerror/console error 0。文档：新增 [DOC-28](docs/需求-25-JSON预览换行与折叠按钮状态.md)、实现记录 §73 / M53、AGENTS 规则 34、docs/README 索引与 README/DETAIL 中英文同步。

## 0.32.0 — 2026-12-18

### 新增：文件树/预览路径双击复制（DOC-27）

- **双击文件树顶部路径直接复制**：在工作区文件树页顶部显示地址的位置双击，复制该地址的完整绝对路径（取宿主 `PathLabel` 的 `title`，不使用可能被裁切的可见文字）；不附加引号、换行或 `file://` 前缀。双击会清掉默认选词，成功通过宿主 toast 显示「已复制路径」，失败显示「复制路径失败」；无模态框、无宿主节点修改。
- **同时支持预览头部路径**：预览框头部的 `[data-textpreview-path][data-path-label]` 也按同一委托逻辑复制其完整路径（可见且可点击时生效）。只处理文件页与预览头部的 `PathLabel`；其它路径 label、树行、按钮、正文编辑器不受影响，单击/右键/键盘复制行为保持不变。
- **开关与范围**：沿用既有 `copyPath`（「复制路径按钮」）开关，关闭时完全跳过（不 `preventDefault`，保留原生文本选择）；打开即恢复，无需刷新。复用现有 `navWriteClipboard` 与 `preview.copiedPath` / `preview.copyPathFailed` 19 语言文案；不新增开关、i18n 键、Host 路由、依赖或 DOM 节点。事件在 document 捕获阶段委托，插件卸载/热重载时移除监听。
- **文档/验证**：新增 DOC-27 / [需求-24](docs/需求-24-文件树路径双击复制.md)，实现记录 §72 / M52、AGENTS 规则 33、README/DETAIL 中英文（en/zh）与 docs/README/CHANGELOG 同步，版本 0.32.0。新增 `test/file-ops-tree-events.test.mjs` 双击复制用例与 `test/client.test.mjs` 契约断言；`npm run build`、`npm test`（368 项）、`npm run check` 全绿。隔离宿主 DSH 0.3.0-rc.4 + headless Chrome（1600×1000）实测：文件树页顶部 `/Users/zhangshiping/code/test` 双击后剪贴板完全一致、选区清空、toast「已复制路径」；关闭 `copyPath` 后双击不写剪贴板、不拦截原生选择（剪贴板保持 sentinel），重新开启恢复；pageerror/console error 0。

## 0.31.0 — 2026-12-18

### 新增：空目录右键、外部拖入与文件树剪贴板（DOC-26）

- **空项目/空白区右键可用**：在文件树空白区或根级「空目录」提示上右键，打开宿主同一套共享目录菜单（复用 `ctx.contextMenus.open` 的 `directory` target，不自绘菜单）；宿主已有的「在 Finder 中显示」「复制文件夹路径」（在项目根上即复制项目根绝对路径）与插件的「新建文件」「新建文件夹」一起可达。根目录不再显示不可用的重命名/删除/剪切/复制；普通行/路径标题/搜索框/输入控件右键不受影响。
- **DSH Desktop 外部拖入目录**：可将系统文件/文件夹拖到目录行主按钮、空目录提示/根空白区域；使用与 DSH 对话拖入相同的 `DataTransfer.items` + `__DSH_HOST_PATHS__.pathFor(file)` 桌面路径桥。仅复制、不删源；目录递归保留隐藏项/空目录，不跟随符号链接；冲突自动编号不覆盖；拖拽引导层（`data-files-workbench-drop-guide`）仅在拖拽期间存在，离开/放下/关开关即移除；无桌面桥的 Web 显示明确提示而不发写请求；失败逐项汇总。
- **已固定时排除文件树与预览区（用户复测修正）**：宿主的对话附件入口会在任何外部文件拖入时显示 `position:fixed; inset:0; z-index:1000` 的全窗「文件或图片拖动到此处即可添加」遮罩。首版冒泡监听晚于宿主监听，导致已固定的文件树、readme 等预览被一起模糊遮挡且 drop 会被同时送入对话。现改为 document 捕获阶段处理右侧栏内的外部 `Files` 拖拽并停止传播：预览等非树区只阻止默认并提示「请拖到文件夹上」，树内合法落点显示自有引导并导入，不再触发宿主对话附件遮罩/drop；对话主区域仍保留宿主拖入对话。拖拽期间用临时插件自有 `style[data-files-workbench-drop-exclusion]` 将已固定右侧栏（`[data-sidebar-right-panel]:has([data-files-navigator]):has([data-files-workbench-pinned])`）`z-index` 提到 1001，高于宿主遮罩 1000，因此即使指针在对话区唤起了遮罩，文件树和预览仍保持清晰；同时把宿主 DropOverlay 的内容容器按右侧栏左边界向左平移（半栏宽）并限制最大宽度，使插画/标题/说明在剩余对话区居中可见，不再出现「只有遮罩层、没有文案」；结束/离开/关开关即移除，不改宿主节点。真实隔离 UI 已用已固定打开 readme.md 预览验证（预览内拖动无全窗遮罩、移动到对话区有遮罩且右侧栏清晰、遮罩标题/说明完整位于对话区（wrap x 620→260，title 右边界 580<右侧栏左边界 880）、回到文件树显示拖入引导；隔离空工作区 drop 成功且宿主遮罩 0）。
- **窗口内单条目剪切/复制/粘贴**：文件与非根目录菜单有「剪切」「复制」，目录菜单（含根）在有效剪贴板时出现「粘贴」；树焦点下支持 ⌘/Ctrl+C/X/V（搜索框、编辑器、聊天输入框等 editable 目标不拦截）；焦点在文件行时粘贴到其父目录，空白区粘贴到项目根。同 Session 内存剪贴板（切换挂载 Session/关「文件管理」/刷新清空），复制态可重复粘贴，剪切全部成功（或同目录 no-op）才清空；不写系统文件剪贴板。剪切/移动后成功项的打开预览标签跟随新路径（复用既有重命名同步链路）。
- **Host 受控传输**：现有受准入围栏的 `POST /files-workbench/files` 新 `transfer` action（`host/file-transfer.js`）：目标目录 realpath 工作区围栏、只读 Session 拒绝；内部源 copy/move，外部源仅 copy；复制用 `COPYFILE_EXCL`/`mkdir`/`symlink` 独占并冲突自动 `stem 2.ext`；目录不得进自身/子孙、根不可作为条目、外部 move 拒绝、跨设备 move 返回 `cross-device` 不删源；批量逐项结果、100 源/20,000 条目/深度 64 上限，复制失败清理不完整目标（`cleanupFailed` 如实标记）；不新增路由、不调用 shell、失败日志不含完整路径。Node `rename` 无跨平台原子 no-replace 的极小并发竞态已登记 V-112。
- **文档/测试/验证**：新增 DOC-26 需求（审计后 v0.2 → 最终 v0.4）与 `docs/26-需求审计报告.md`（无遗留 P0）；实现记录 §71 / M51、AGENTS 规则 32、README/DETAIL 中英文与索引同步，版本 0.31.0。新增 `test/file-transfer.test.mjs`、`test/file-ops-transfer-run.test.mjs`、`test/file-ops-tree-events.test.mjs`（含已固定右侧栏遮罩排除/宿主监听隔离用例），扩展模型/字符串/客户端契约测试；`npm run build`、`npm test`（366 项）、`npm run check` 全绿。隔离宿主 DSH 0.3.0-rc.3 + headless Chrome（空工作区 `/private/tmp/fw-doc26-empty-project-7c31`）实测：空目录右键菜单含四项、新建文件/文件夹与复制根路径、复制/粘贴/冲突编号/剪切移动/快捷键/预览标签跟随/根菜单保护/开关关闭移除菜单与拖拽监听；注入桌面桥的合成 drop 验证多文件+目录导入、空目录/根/目标冲突与文件行/缺桥提示。原生 Finder 拖拽未自动化（V-106），无桌面桥的普通 Web 仅验证提示路径。

## 0.30.2 — 2026-12-17

### 修复：JSON 源码选区样式与右键菜单

- **选区只高亮真正选中的文字**：移除 CodeMirror 的整行 active-line / active-line-gutter 背景；选区改用 DSH 原生源码预览的 `--dsw-alias-bg-document-selection` token（含 CodeMirror 基础主题高优先级的 `.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground` 选择器覆盖），拖动选择 `demo` 时只有该词 26.5px 宽的文字区域着色，其他行/整行无底色；与宿主代码源码预览一致。
- **右键恢复三项菜单**：`codeFoldSelectionRange` 的注释早已写着「fall back to the editor selection」，但实际未实现；当 `drawSelection()` 的原生 DOM Selection 为空/折叠或焦点变化时，`previewSelection` 无法解析选区，因而只弹出浏览器原生的单项 Copy 菜单。现在在 DOM Range 无法映射时回退到 `controller.selectionRange()`，再映射行列；选区由键盘或选区层产生时同样返回「复制选中内容 / 粘贴到新会话 / 粘贴到最近会话」。
- **验证**：清除浏览器缓存后重新加载隔离宿主：`pretty.json` 源码拖动选中 `demo`，`.cm-selectionBackground` 的矩形与文字 Range 完全一致（26.5px），计算背景色与 `--dsw-alias-bg-document-selection` 解析值一致，且没有 `.cm-activeLine`；右键菜单为三项。随后清空原生 DOM Selection（保留 CodeMirror state selection）并触发 `contextmenu`，`defaultPrevented=true`，菜单仍为三项。`npm run build`、`npm test`（348 项）、`npm run check` 全绿。

## 0.30.1 — 2026-12-17

### 修复：JSON 源码工具栏禁用态与源码区宽度

- **禁用按钮可见反馈**：JSON 预览工具栏的「树视图」在无合法树时、「格式化显示」在源码视图无树时、「全部展开 / 全部折叠」在当前视图没有可折叠范围时均为原生 `disabled`，同时改为低透明度（0.42）+ `cursor: not-allowed` 的禁用样式，不再看起来和可点击按钮一样。
- **源码区占满宽度**：`JsonSourceEditor` 的宿主容器此前是横向 flex，CodeMirror 的 `.cm-editor` 作为 flex 子项会按短内容收缩，导致压缩的单行 JSON 右侧留白；宿主改为 block/100% 宽并给 `.cm-editor` 加 `width: 100%`，行号 gutter、编辑区和滚动视口与预览栏等宽。
- **验证**：隔离宿主 DSH 0.3.0-rc.3 + headless Chrome CDP 实测：`invalid.json5` 中三个不可用按钮 `disabled=true`、计算 `opacity=0.42`、`cursor=not-allowed`；`minified.json` 源码态与非法态 `.cm-editor` 宽度均等于 360px 的预览栏宽度（无右侧留白）；`npm test` 347 项、`npm run build`、`npm run check` 全绿。

## 0.30.0 — 2026-12-17

### 新增/修复：JSON 源码折叠、点文件高亮、预览样式统一与 PHP 内容嗅探（DOC-25）

- **JSON 源码模式支持逐块折叠**：新增 `88-json-source.js` 的 `JsonSourceEditor`，源码视图复用代码折叠的 CodeMirror 核心与行号旁 fold gutter；折叠范围来自 Momoa AST（非空对象/数组、忽略字符串内括号、同起始行取最外层、单行根可折叠）。`全部折叠/全部展开` 改为按当前视图执行（树视图改树，源码视图改 CodeMirror）；没有可折叠内容时按钮按实际状态禁用并给出说明，不再「点了没反应」。源码选区、搜索（命中折叠块自动展开）、行号定位与代码跳转继续走 DOC-17 适配器。
- **只读「格式化显示」**：JSON 工具栏新增「格式化显示 / 显示原文」显示态（`aria-pressed`，banner「仅格式化显示，不会写回文件」）；用 `jsonPreviewSerialize(tree,'$',true)` 重新输出 2 空格文本并重新分词/计算折叠范围，未格式化/单行 JSON 可先格式化再做块级折叠。不会修改原文件；非法/无树时按钮禁用。
- **忽略规则与 gitattributes 家族**：`.dockerignore` 及 `.npmignore`、`.eslintignore`、`.prettierignore`、`.stylelintignore`、`.vscodeignore`、`.vercelignore`、`.netlifyignore`、`.babelignore`、`.slugignore`、`.gcloudignore`、`.helmignore`、`.cfignore` 与对应 `.example` 命中统一忽略词法（不注册裸 `example`/`env`、不误伤 `.npmrc` 等）；新增 `.gitattributes` 专属薄词法（引号/转义 pattern、glob、`-attr`/`!attr`/`attr=value`、注释与 `[attr]` 宏），并按语义说明其不支持折叠。
- **统一高亮预览样式**：`CodeFoldBody`、JSON 源码、配置文件查看器、PHP/代码 CodeMirror 的字体统一为宿主 `--dsw-font-markdown-code-block`（当前主题 11px/19px，跟随代码字号设置）、透明背景并复刻宿主 SourcePreview 的行/行号间距；dotenv token 颜色对齐宿主 dotenv Shiki（键/裸值为 foreground、`=`/插值为 keyword、带引号值及引号内文字为 string-expression），`.env` 与 `.env.example` 在同一主题下字号/行高/字体族及逐字符颜色一致。
- **含 `<?php` 的非 `.php` 文件**：共享 plain-body 阴影新增 PHP 开标签内容嗅探（BOM/空白/可选 shebang 后起始 `<?php`），`.php_cs`、`.php_cs.dist` 及类似未知后缀文件复用 DOC-17 `CodeFoldBody` + PHP chunk 获得语法高亮、折叠、全部折叠/展开与搜索/选中/行定位；不注册 `.php_cs`/空后缀，仅正文中提及 PHP 的文档保持纯文本。宿主原生工具栏保留。
- **测试/文档**：`npm run build`、`npm test`（347 项）、`npm run check` 全绿；新增 `test/preview-style.test.mjs`、`.dockerignore`/`.gitattributes` fixtures；新增 [需求-22](docs/需求-22-源码折叠与文件高亮增强.md)（DOC-25），更新 `docs/README.md`、`docs/实现记录.md` §70 / M50、`AGENTS.md` 规则 31、README、版本（package/lock/meta）与产品描述。隔离宿主 DSH 0.3.0-rc.3 + headless Chrome CDP（DOM/计算样式/事件，无截图）验证真实 `.env`/`.env.example`、`.dockerignore`、`.gitattributes`、`pretty.json`、`minified.json`、`invalid.json5`、`.php_cs`、`sample.inc`、`notes.txt`，0 未捕获异常。

## 0.29.1 — 2026-12-16

### 修复：DSH 升级后代码点击跳转反复失效（本地 LSP 兜底）

- **根因**：DSH 应用升到 `0.3.0-rc.3`，但 desktop profile 里独立安装的 `@deepseek-ai/dsh-lsp` / `@deepseek-ai/dsh-lsp-stdio` 仍是 `0.3.0-rc.2`，两者 `peerDependencies` 锁 exact 版本；启动兼容性预检直接禁用 `lsp` 与 `lsp-stdio` 两行，`ctx.lsp` 缺席，点击代码符号返回 `lsp-unavailable`。这与 2026-12-15 的「语言服务不可用」是同一根因（当时 DSH rc.2 + profile 的 rc.1 包），只升级一次包会随下次 DSH 升级复发。
- **兜底**：新增 `host/lsp-fallback.js`（`createLocalLspFallback`）。官方 `ctx.lsp` 存在时照旧优先；缺失时按 `server-catalog` 探测已安装服务器，用插件自带的 `host/stdio-provider.js` 执行 `goToDefinition`，status 返回 `available:true,fallback:true`；auto-setup 在官方 seam 缺席时注册到同一 fallback，并在插件卸载时释放。覆盖 PHP、TypeScript/JavaScript、Python、Java、Go、Rust、C#、Ruby、Vue 等 catalog 内语言，不新增路由、不写 profile、不修改官方包版本。
- **用户环境**：已把 desktop profile 的 `@deepseek-ai/dsh-lsp`、`@deepseek-ai/dsh-lsp-stdio` 升级到与运行时一致的 `0.3.0-rc.3`；需完全退出并重开 DSH 让 Host 重新加载，启动警告和自定义服务器（如 Swift sourcekit-lsp）随之恢复。此后每次 DSH 升级仍建议同步升级这两个包。
- **验证**：新增 `test/lsp-fallback.test.mjs` 7 项，`npm test` 338/338；`npm run check` 全绿。在 rc.3 运行时 + rc.2 LSP 包的隔离 profile 上复现两条 `disabling profile plugin row` 警告，status 为 `fallback:true`，PHP/TS 定义查询与 headless Chrome 中真实 ⌘+点击 `main.php` 的 `Greeter` 均跳到 `Greeter.php`。升级包后的 profile 无警告、status 走官方 seam；真实 ⌘+点击 `Greeter` → `Greeter.php`，TS `areaOf` → `shapes.ts:16`。详见 `docs/实现记录.md` §69 / M49、`docs/语言服务.md`、`docs/需求-10-代码跳转稳定性与本地预览热更新.md` §14。

## 0.29.0 — 2026-12-16

### 调整：特殊预览回退宿主原生工具栏（等待宿主文件名/谓词匹配）

- **问题**：DOC-21/22/23/24 初版把 `nginx.conf`/nginx 路径 `.conf`、`Dockerfile`、`.git/config`、无扩展名或 `.sample` hook 脚本放进插件自有的 `sidebarRightTabs` 标签，绕开了宿主 `TextPreview`，因此丢失了宿主原生预览工具栏（路径、打开方式、搜索、刷新、复制/粘贴、自动刷新等）；用户要求复用原生工具栏，不要另写一套。
- **原因**：宿主 0.3.0-rc.2 的 `documentPreviews` 只按 `name.endsWith('.' + extension)` 匹配，没有文件名/路径/谓词扩展点；`Dockerfile`、`.git/config`、无扩展名脚本没有可用后缀，注册 `dev`/`sample`/`config` 会误伤无关文件。
- **当前行为（0.29.0 调整后；nginx / Dockerfile / Git config / shebang 于下方修订恢复）**：
  - `.sh`/`.bash`/`.zsh` → 走 DOC-17 `documentPreviews` 的 shell 折叠预览（宿主 `text` 标签 + 原生工具栏 + 打开方式「代码（可折叠）/代码/纯文本」）；
  - `.gitmodules`、`.gitconfig` → 通过 `CODE_FOLD_LANGUAGES` 的 `gitmodules`/`gitconfig` 后缀走 DOC-17 `documentPreviews` 的 gitconfig 折叠预览（宿主原生工具栏）；
  - `nginx.conf`/nginx 路径 `.conf`（2026-12-16 修订后已恢复高亮/折叠，见下方「nginx 修订」节）、`.git/config`/`.git/worktrees/*/config`（见下方「Git config 修订」节：在宿主原生 `text` 预览 plain-body 阴影内高亮，`.gitmodules`/`.gitconfig` 仍走 DOC-17 折叠）、无扩展名或 `.sample` hook 脚本（见下方「Shebang 修订」节：同一共享 plain-body 阴影内 shell 高亮与折叠，宿主原生工具栏保留）、`Dockerfile`/`Containerfile` → 2026-12-16 修订为宿主原生 `text` 预览 plain-body 阴影高亮（同一原生工具栏，见下方修订条目）；
  - 已注册的自定义特殊标签类型（`files-workbench-nginx-preview`/`files-workbench-dockerfile-preview`/`files-workbench-gitconfig-preview`/`files-workbench-shell-preview`）、shebang 嗅探拦截与自绘工具栏的注册入口**全部停用**（代码/词法/折叠模型与 chunk 暂保留，待宿主上游支持 `fileName`/`match` 谓词后改回 `documentPreviews` 注册）；不新增自定义工具栏 UI。
- **保留能力**：`client.fold-shell.js`（`.sh/.bash/.zsh` 与无扩展名/`.sample` hook 的 shell 高亮 + if/for/while/case/函数折叠）、`client.fold-gitconfig.js`（`.gitmodules`/`.gitconfig` 的 Git config 高亮 + `[section]` 折叠，以及 `.git/config` 等 plain-body 路径的 `tokenizeGitconfig` 高亮）在宿主原生预览中生效；`client.fold-nginx.js` 于 nginx 修订后由 `.conf` 路径加载；`client.fold-dockerfile.js` 由共享 plain-body 阴影懒加载并导出 `tokenizeDockerfile`。
- **文档/上游**：上游提案-05…08 已记录文件名/谓词需求（未提交）；README/DETAIL/locale/market 描述、DOC-21…24 状态、实现记录 §64、AGENTS 规则 23/27–30 已同步为当前回退状态；`npm test` 325 项（含 2026-12-16 Dockerfile 与 nginx 修订）、`npm run build`、`npm run check` 全绿；隔离宿主 CDP 已补 Dockerfile 修订验证（见下）。

### 修订（2026-12-16）：Dockerfile 在宿主原生 text 预览内高亮（DOC-22）

- **用户反馈**：0.29.0 回退宿主原生工具栏后 Dockerfile 无高亮。宿主 `documentPreviews` 只按后缀匹配无法认领无后缀 `Dockerfile`/`Containerfile`；改为阴影宿主原生的 plain body keyed 插槽（`@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text`，`priority: -1`），Dockerfile 路径用懒加载的官方 legacy `dockerfile` grammar + `tokenizeDockerfile` 在宿主原生 `text` 预览正文内渲染 `--shiki-token-*` 主题 span；非 Dockerfile 纯文本输出与宿主 `TextBody` 等价标记；宿主原生工具栏（路径/换行/刷新/自动刷新/动作组）完整保留；仅 `features.codeFolding !== false` 时注册，关闭即回退宿主纯文本，重新开启恢复；>5 MiB/>50,000 行跳过高亮；旧自定义标签仍停用；折叠 P1 未实现。
- **验证**：`npm run build`、`npm test`（321 项）、`npm run check` 全绿；隔离宿主 DSH 0.3.0-rc.2 + headless Chrome CDP：Dockerfile 保持 `data-document-preview=@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text`、原生工具栏存在、13 行 22 个主题色 span（注释/指令/AS/变量/flag/字符串/heredoc），heredoc 内 FROM/RUN 不被当指令，`Dockerfile.dev` 3 span，普通 `.txt`/`build.dev` 0 span，`docker-compose.yml` 仍 YAML code-fold，开关 off 0 span/on 22 span。

### 修订（2026-12-16）：nginx 配置在宿主原生 text 预览中恢复高亮/折叠（DOC-21）

- **用户反馈**：0.29.0 回退宿主工具栏后，真实文件 `.docker/nginx/vhost_testing/hyperf.laraveladmin.cn.conf` 没有 nginx 高亮/折叠。要求保留宿主原生预览工具栏，同时恢复 nginx 预览。
- **方案**：宿主 `documentPreviews` 只按后缀匹配，但 `.conf` 是可安全声明的后缀；将 `conf` 加入 `82-code-fold-model.js` 的 `CODE_FOLD_LANGUAGES`，`codeFoldLanguageForPath()` 做路径感知：`nginxPreviewIsNginxPath` 为真（`nginx.conf`/`*.nginx.conf`/nginx 路径 `.conf`）→ `nginx` 语言（`client.fold-nginx.js` + `src/fold/nginx-fold.js`，CodeMirror nginx 高亮 + `{}` 折叠）；其余 `.conf` → `ini` 标记，由 `CodeFoldBody` 的 INI 分支用宿主 `@deepseek-ai/dsh-client-ui-primitives/client` 的 `CodeBlock` + `languageForPath(path)`（INI Shiki）渲染宿主等价代码正文（`data-code-preview`/`[data-code-block-content]`/`pre .line`，无插件工具栏），保留宿主原生 `TextPreview` 头部（路径、打开方式、wrap、刷新、自动刷新、预览操作组、搜索/选中/跳转适配）。`CodeMirror` 挂载效应对 `ini` 跳过；`codeFoldLanguageSupportsFolding('ini')` 为 false；`50-styles.js` 补充 `[data-files-workbench-host-code]`/`.dsh-fw-host-code` 规则复刻宿主 code body 布局（无硬编码主题色）；宿主 primitives 以 try/catch 可选获取，失败时 `.conf` 降级只读纯文本（不崩）。
- **不误伤**：只有 `conf` 后缀被 code-fold 认领（`nginxPreviewIsNginxPath` 精确判定是否为 nginx），普通 `.conf` 走宿主 `CodeBlock` INI 视图；不把 `conf` 注册成 nginx、不添加 `.nginx`/`dev`/`sample`/`config`；nginx/Dockerfile/gitconfig/shebang 旧自定义标签仍保持停用/按 §64–§65 方案。
- **测试**：`test/nginx-fold.test.mjs`、`test/code-fold-model.test.mjs` 更新 `.conf` 映射（`nginx.conf`/nginx 路径 `.conf` → nginx，普通 `.conf` → ini）、INI 不支持折叠；`test/client.test.mjs` 增加 `conf`/host CodeBlock 契约断言；`npm run build`、`npm test`（325 项）、`npm run check` 全绿；隔离宿主 DSH 0.3.0-rc.2 实机验证见实现记录 §66 / M46（nginx 原生预览 + 普通 `.conf` 宿主 INI 回退均通过）。
- **未覆盖**：普通 `.conf` 的宿主 `CodeBlock` 回退依赖宿主 primitives 模块可 require（失败降级纯文本；宿主升级需复测）；普通 `.conf` 的“打开方式”默认项为「代码（可折叠）」（正文仍是宿主 INI CodeBlock）；`.conf.example` 不认领；搜索/选中/跳转/自动刷新/大文件/分段入口未逐项 CDP 复测（复用 DOC-17 链路）；上游提案-05 仍待上游支持路径谓词后可去掉 `ini` 回退。

### 修订（2026-12-16）：Git config 在宿主原生 text 预览内恢复高亮（DOC-24）

- **用户反馈/现状**：0.29.0 回退宿主原生工具栏后，`.gitmodules`/`.gitconfig` 经 DOC-17 `documentPreviews` 仍有 Git config 高亮与 `[section]` 折叠；但 `.git/config`、`.git/config.worktree`、`.git/worktrees/*/config` 与无后缀 `gitconfig` 没有安全后缀，只剩宿主纯文本。
- **方案（仍复用宿主原生工具栏，不注册 `config` 后缀）**：宿主 `TextPreview` 对未知语言固定选择 builtin plain body keyed 插槽（`@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text`）。把 Dockerfile 的 plain-body 阴影抽成共享 `src/client/81-code-fold-plain-body.js`（`installPlainBodyHighlightFeature()` / `PlainBodyHighlight`，`priority: -1`；keyed 槽位每个 `(key, priority)` 只能一条，因此 Dockerfile 与 Git config 共用同一阴影；`76-registration.js` effect 名改为 `files-workbench: plain-body highlight`）。`plainBodyHighlightLanguage(path)` 只认 `dockerfilePreviewIsPath` / `gitconfigPreviewIsPath` 精确路径；Git config 命中时懒加载 `client.fold-gitconfig.js` 的 `tokenizeGitconfig`（`src/fold/languages/gitconfig.js`，复用 `src/fold/gitconfig-fold.js` 同一薄词法）渲染每行 `--shiki-token-*` 主题 span（section/subsection/property/operator/string/url/refspec/path/boolean/number/quote/escape/punctuation）；未命中的普通纯文本仍输出宿主 `TextBody` 等价标记（`[data-textpreview-plain]`/`[data-textpreview-page]`/`[data-textpreview-line]`/`data-textpreview-target`）。
- **开关/范围**：仅 `features.codeFolding !== false` 时注册阴影，关闭后已开 `.git/config` 回退宿主纯文本、重新开启恢复；不新增开关/UI 文案、Host 路由，不写文件、不执行 git，不修改宿主 DOM。覆盖 `.git/config`、`.git/config.worktree`、`.git/worktrees/*/config`、`.git/modules/*/config`、任意 `.gitmodules`、`.gitconfig` 与无后缀 `gitconfig`；普通 `config`、`app.ini`、`app.conf`、`.git/HEAD` 不误高亮。`.gitmodules`/`.gitconfig` 仍走 DOC-17 `documentPreviews`（CodeMirror + `[section]` 折叠 + 原生工具栏）；**`.git/config` 等 plain-body 路径没有 `[section]` 折叠**（宿主原生 plain body 无折叠层，P1 不伪称完成）。
- **验证**：`test/gitconfig-fold.test.mjs` 增 `tokenizeGitconfig` 3 项（fixture、includeIf/无值 key/续行、`.gitmodules`/真实样本）；`test/special-preview-model.test.mjs` 增 plain-body 路径分发正反例；`test/client.test.mjs` 更新共享阴影契约；`npm run build`、`npm test`（331 项）、`npm run check` 全绿。真实 `/Users/zhangshiping/code/test/dsh-stay-awake/.git/config` 只读分析：436 B / 16 行、9 类 token（section/subsection/property/operator/boolean/number/url/refspec/string 等）、4 个 `[section]` 可折叠（`.gitmodules`/`.gitconfig` 路径）。隔离宿主 DSH 0.3.0-rc.2 + headless Chrome CDP：`.git/config` 保持宿主 `text` 预览 + 原生工具栏（wrap/auto-refresh/reload/动作组），16 行 57 个主题 span（section `rgb(250,162,193)`、property `rgb(177,151,252)`、boolean/refspec/number `rgb(77,171,247)`、url/subsection `rgb(140,233,154)`、quote/string `rgb(105,219,124)`、punctuation `rgb(206,212,218)`）；`config`/`.git/HEAD` 0 span，`app.ini` 宿主 INI，`app.conf` code-fold INI，`.gitmodules`/`.gitconfig` gitconfig `[section]` 折叠（fold gutter），搜索 1/5、命中高亮、选中右键三项，折叠开关 off→0 span / on→57 span，`.git/config.worktree` 与嵌套 `sub/.git/config` 同样高亮；测试后已清理临时文件与隔离进程。证据见实现记录 §67 / M47。
- **文档/上游**：DOC-24 升 v0.4；`docs/README.md`、`docs/实现记录.md` §67 / M47、AGENTS 规则 28/30、README/DETAIL 中英、`docs/readme/en.md`、上游提案-08（仍未提交）、`package.json` 描述与 `market/index.json` 更新；无新增 UI 文案故未改 i18n。

### 修订（2026-12-16）：Shebang hook 在宿主原生 text 预览内恢复 shell 高亮与折叠（DOC-23）

- **用户反馈/现状**：0.29.0 回退宿主原生工具栏后，`.sh`/`.bash`/`.zsh` 通过 DOC-17 `documentPreviews` 仍有 shell 高亮与折叠；但无扩展名 `.githooks/post-commit` 等与 `.git/hooks/*.sample` 没有安全后缀，只剩宿主纯文本。宿主 `documentPreviews` 仍只按后缀匹配、无 shebang/文件名谓词。
- **方案（复用宿主原生工具栏，不注册空后缀/`.sample` 全局语言，不做打开拦截）**：复用共享 `src/client/81-code-fold-plain-body.js` 的 plain-body 阴影（与 Dockerfile/Git config 同一 keyed 槽位，`priority: -1`，`features.codeFolding !== false` 时注册）。新增 `plainBodyContentLanguage(path, text)`：路径级规则之后，仅对无扩展名/`.sample` 候选（排除 Dockerfile/Git config）读取宿主已加载文本首行，用 `shellShebangLanguageFromText` 判断 `sh`/`bash`/`zsh`（含 `#!/usr/bin/env -S bash -e`、`--split-string=`、BOM/CRLF）；命中后 `PlainBodyHighlight` 渲染 `ShellPlainBody`（`81-code-fold-shell.js`），把宿主 tab/content/wrap/scrollport/address 交给 DOC-17 `CodeFoldBody`（`specialPreview.language='shell'`，`revision=props.content` 跟随宿主重载/自动刷新），保留宿主原生 `TextPreview` 工具栏（路径/换行/刷新/自动刷新/预览操作组），插件折叠工具栏提供全部折叠/全部展开/复制代码；无 shebang/未知解释器（`#!/usr/bin/env php`、python 等）/普通扩展名保持宿主纯文本；开启 `features.codeFolding` 才加载 shell 分块，关闭开关卸载阴影回退宿主纯文本、重新开启恢复。
- **高亮**：`src/fold/languages/shell.js` 继续使用官方 `@codemirror/legacy-modes/mode/shell`（MIT；注释、shebang、关键字、`$VAR`/`${VAR}`、字符串、heredoc、参数），外层 `shellStreamParser` 补充 legacy 模式缺少的 `case`/`select`/`time` 关键字、常见内建与 `| & ; < > ( ) { } [ ] !` 操作符 token（heredoc 内不产生关键字 token）；颜色只走 `src/fold/core.js` 的 `--shiki-token-*` 主题变量，无硬编码颜色。
- **折叠**：`src/fold/shell-fold.js` 现有 `if/fi`、`for/while/until/select/done`、`case/esac`、函数块 `name() {}` / `function name {}` 折叠、嵌套/单行/空块/未闭合安全回退与注释/引号/heredoc/`$()`/`${}` 屏蔽全部接入；无扩展名 hook 默认在 CodeMirror 折叠 gutter 中可折叠，`全部折叠`/`全部展开`/搜索/选中/代码跳转/自动刷新/行定位/5 MiB·50,000 行降级复用 DOC-17 链路；新增固定 fixture `test/fixtures/shebang/`（无 shebang、未知解释器、注释/引号/heredoc 含 `if`/`fi`/`{}`、嵌套 if/for/case、空、仅 shebang、CRLF、BOM、缺 `fi`、`env -S`）与 `test/shebang.test.mjs`（识别、token 类别、高亮、折叠、空/畸形安全）；`test/special-preview-model.test.mjs`、`test/client.test.mjs` 增 plain-body shebang 分发与契约断言。
- **验证**：`npm run build`、`npm test`（331 项）、`npm run check` 全绿。真实 4 个 `.githooks/*` 只读分析：全部识别 `shell`，折叠块数 `post-commit`=1、`post-checkout`=5、`post-merge`=3、`pre-commit`=5；`server/artisan`（`#!/usr/bin/env php`）保持宿主纯文本（P1 未实现）。隔离宿主 DSH 0.3.0-rc.2 + headless Chrome CDP（临时 workspace，测后已清理）：`custom-hook`/`.githooks/post-commit` 等 4 个 hook 均为宿主原生 `text` 预览（原生工具栏 wrap/auto-refresh/reload + 动作组，保留），正文有 `[data-files-workbench-code-fold]` lang=`shell` state=`ready` 与主题色 span（shebang/注释 `rgb(173,181,189)`、关键字/操作符 `rgb(250,162,193)`、内建/变量/参数 `rgb(255,169,77)`、字符串/heredoc `rgb(105,219,124)`、数字/原子 `rgb(77,171,247)`）；折叠 gutter + 插件折叠工具栏存在，`全部折叠` 将 `if...fi` 折叠为 `…`、`全部展开` 恢复 7 行；⌘F 搜索 `codegraph` 显示 `1 / 2` 并高亮 2 处；改文件后 3.5s 内自动刷新出新行；关闭「代码折叠预览」已开 hook 立即回退 7 行宿主纯文本、重新开启恢复 lang=`shell`；无 shebang 的 `plain-no-shebang`、`python-script`、`artisan`、`empty-script` 保持宿主原生纯文本（0 fold root）；`existing.sh` 仍走 DOC-17 `dsh-files-workbench/code-fold`；`.git/hooks/applypatch-msg.sample` 同路径可识别（隐藏目录开启后）。证据见实现记录 §68 / M48。
- **文档/上游**：DOC-23 升 v0.4；`docs/README.md`、`docs/实现记录.md` §68 / M48、AGENTS 规则 29、README/DETAIL 中英、`docs/readme/en.md`、上游提案-07、`package.json` 描述与 `market/index.json` 更新；无新增 UI 文案故未改 i18n。**未覆盖/限制**：无扩展名 hook 的宿主「打开方式」菜单仍只显示宿主纯文本（没有「代码（可折叠）」项；宿主原生 plain-body 阴影依赖 `PLAIN_BODY_ID` 契约，升级需复测）；`params.line` 行定位、选中右键、代码跳转未在本次 CDP 单独复测（复用 DOC-17 适配器）；符号链接预览/大文件 >5 MiB/>50,000 行与 `too-large` 分段入口沿用 `CodeFoldBody` 链路未单独 CDP；P1 解释器（php/python/node/ruby/perl）未实现；上游提案-07 仍未提交。

### 新增：Git 配置预览（`.git/config` / `.gitmodules` / `.gitconfig`，DOC-24）

- **精确路径识别**：`src/client/81-code-fold-gitconfig-model.js` 的 `gitconfigPreviewIsPath` 识别 `.git` 目录段下的 `config`/`config.worktree`（含 `.git/worktrees/*/config`、`.git/modules/*/config`）、任意 `.gitmodules`、basename `.gitconfig`/`gitconfig`；规范化 `/` 与 `\`、大小写不敏感；**不匹配普通 `config`、`.ini`/`.conf`**，不注册 `config` 后缀。
- **高亮**：新增薄 Git config 词法（`src/fold/gitconfig-fold.js` 的 `gitconfigTokenize` / `gitconfigTokenizeLine`）覆盖 `[section]`、`[section "subsection"]`（含引号中转义/`]`）、key/value、`#`/`;` 注释、引号字符串与转义、续行 `\`、URL、refspec、路径、布尔/数字、无值 key；仅用 `--shiki-token-*` 主题变量（`src/fold/core.js` 的 `.dsh-fw-gitconfig-*` 类）；复用 `features.codeFolding`，无新增开关/UI 文案。
- **折叠（P1）**：`computeGitconfigFoldRanges` 把每个 `[section]` 折叠到下一 section 前（从 header 下一行到 section 末尾，header 保持可见）；忽略注释、引号内 `[`/`]`、续行与值内括号；空 section 不折叠；接入现有 CodeMirror `foldService` 与全部折叠/展开。
- **专属标签**：注册 `files-workbench-gitconfig-preview`（`id = dsh-files-workbench/gitconfig-fold`，`canOpen` 路径谓词，`priority: extension`），复用共享特殊预览正文（`CodeFoldBody` + 自动刷新 + 搜索/定位/预览操作组工具栏）；覆盖文件树（开启「显示隐藏文件/目录」后 `.git/config` 可见）、对话链接、新标签/原位、分栏/浮窗；开关关闭时已开标签原位回退宿主 `text` 预览。新增 `client.fold-gitconfig.js`（约 3.0 KB gzip）。
- **测试**：新增 `test/gitconfig-fold.test.mjs`、`test/fixtures/gitconfig/`（真实样本脱敏 fixture + `.gitmodules` 示例）、`test/special-preview-model.test.mjs` 的 Git config 正反例与开关门控；`test/code-fold-model.test.mjs` 更新 chunk group；`test/source.test.mjs` chunk 总 gzip 预算调整为 420 KiB（新增四个语言分块后实测约 410 KB）。真实 `/Users/zhangshiping/code/test/dsh-stay-awake/.git/config` 只读分析：识别为 gitconfig、4 个 section 折叠、11 类 token。
- **文档/上游**：DOC-24 升 v0.2；新增 [上游提案-08-DSH原生GitConfig预览.md](docs/上游提案-08-DSH原生GitConfig预览.md)（未提交）；实现记录 §63 / M45；AGENTS 规则 30；README/DETAIL 中英、locale 描述与 market index 更新。`npm run build`、`npm test`（317 项）、`npm run check` 全绿；隔离宿主 CDP 待补。

## 0.28.0 — 2026-12-16

> 注：按用户要求，0.29.0 起 shebang 自定义标签/打开拦截停用；无扩展名与 `.sample` hook 于 0.29.0 修订改为在宿主原生 `text` 预览的共享 plain-body 阴影内恢复 shell 高亮与折叠（原生工具栏保留）；`.sh/.bash/.zsh` 仍通过 DOC-17 获得宿主原生工具栏下的 shell 折叠；见 0.29.0「调整」与「Shebang 修订」节。

### 新增：Shebang 脚本识别、高亮与折叠（DOC-23）

- **P0 shebang 识别**：`src/client/81-code-fold-shell-model.js` 的 `shellShebangLanguage` 解析首行（BOM/CRLF 安全）：`#!/bin/sh|bash|zsh`、`#!/usr/bin/env bash`、`env -S bash -e`、跳过 `env` 选项/`K=V` 赋值；仅映射 sh/bash/zsh → shell，`php`/`python`/`node` 等保持宿主纯文本（P1 未实现）。候选仅限无扩展名或 `.sample` 文件（且排除 Dockerfile/Git config 路径），不会全局注册空后缀。
- **受控打开（嗅探）**：`shellOpenBySniff` 用宿主既有只读 `remote.workspaceFiles.readBytes` 读取 ≤4 KiB 首段（不新增 Host 路由、不写文件、不 spawn shell），成功才以 `files-workbench-shell-preview` 标签打开；覆盖固定/未固定文件树点击（`70-files-actions.js` 拦截并保留 `paneId`/浮窗/会话）、对话文件链接与宿主文件打开包装层（`76-registration.js`）、新标签/原位/分栏/浮窗；无 shebang/读取失败回退宿主。
- **高亮与折叠**：新增 `client.fold-shell.js`，基础 token 用官方 `@codemirror/legacy-modes/mode/shell`（MIT，已加入 devDependencies 与 `THIRD_PARTY_NOTICES.md`），折叠用薄 `computeShellFoldRanges`（`src/fold/shell-fold.js`）：`if/fi`、`for/while/until/select/done`、`case/esac`、函数 `name() { }` / `function name {}`，忽略注释、单/双引号、heredoc、`$()`/`${}`/反引号；单行/空块/未闭合安全回退。`.sh/.bash/.zsh` 加入 `CODE_FOLD_LANGUAGES`（宿主文档预览自动进入 shell 折叠）。
- **测试**：新增 `test/shell-fold.test.mjs`（6 项）、`test/fixtures/shell/`（`.githooks/post-commit`、`post-merge`、`.git/hooks/applypatch-msg.sample` 脱敏 fixture）、`test/special-preview-model.test.mjs` shebang/候选正反例；真实 4 个 `.githooks/*` 只读分析折叠数 1/5/3/5，`.git/hooks/applypatch-msg.sample` 识别为 shell（0 折叠、仍有高亮）。`client.fold-shell.js` 约 3.5 KB gzip。
- **文档/上游**：DOC-23 升 v0.2；新增 [上游提案-07-DSH原生Shebang脚本识别.md](docs/上游提案-07-DSH原生Shebang脚本识别.md)（未提交）；实现记录 §62 / M44；AGENTS 规则 29；`npm run build`、`npm test`（317 项）、`npm run check` 全绿；隔离宿主 CDP 待补。

## 0.27.0 — 2026-12-16

> 注：按用户要求，0.29.0 起此特殊预览回退宿主原生预览工具栏（Dockerfile 当前走宿主纯文本预览），代码保留待宿主 `fileName`/`match` 谓词支持；见 0.29.0「调整」节。

### 新增：Dockerfile / Containerfile 文件类型高亮（DOC-22）

- **精确识别**：`src/client/81-code-fold-dockerfile-model.js` 的 `dockerfilePreviewIsPath` 只匹配 basename `Dockerfile`/`Containerfile` 与 `Dockerfile.*`/`Containerfile.*`（大小写不敏感、任意目录，含 `.docker/server/Dockerfile`）；不匹配 `build.dev`、`docker-compose.yml` 等，不注册 `dev`/`prod`/空后缀。
- **高亮**：新增 `client.fold-dockerfile.js`：基础用官方 `@codemirror/legacy-modes/mode/dockerfile`（MIT：指令、注释、字符串、AS、exec form、续行），外层用 heredoc 感知的 `dockerfileStreamParser` 让 heredoc 正文不进入指令 tokenizer；补充 `src/fold/dockerfile-lex.js` 装饰 `$VAR`/`${VAR}`、`--flag`、heredoc（`<<EOF`/`<<'EOF'`/`<<-` 体）；仅用 `--shiki-token-*` 主题变量，无新开关/UI 文案。
- **折叠（P1，未实现）**：legacy Dockerfile 模式没有语法树，按要求不自造阶段/括号折叠；工具栏不显示「全部折叠/全部展开」，标签标题只用文件名（不带“可折叠”后缀），保留只读代码与搜索/选中/跳转/复制；大文件沿用 DOC-17 5 MiB/50,000 行阈值与降级提示。
- **专属标签**：注册 `files-workbench-dockerfile-preview`（`id = dsh-files-workbench/dockerfile-fold`，`canOpen` 路径谓词）并复用共享特殊预览正文；覆盖文件树/对话链接/新标签/原位/分栏/浮窗；开关关闭时已开标签回退宿主 `text` 预览。`client.fold-dockerfile.js` 约 3.6 KB gzip。
- **测试**：新增 `test/dockerfile.test.mjs`（4 项：补充范围、fixture、legacy 语法 token、heredoc 正文不 token 化）、`test/fixtures/dockerfile/Dockerfile`、`test/special-preview-model.test.mjs` 识别正反例与折叠能力标记；真实 5 个 Dockerfile 样本只读分析全部识别（85/11/24/55/53 行，补充范围 12/1/5/3/2 处）。`npm run build`、`npm test`（320 项）、`npm run check` 全绿；隔离宿主 DSH 0.3.0-rc.2 + headless Chrome CDP（2026-12-16 复核）：`Dockerfile`/`Dockerfile.dev`/`Containerfile`/`Containerfile.prod`/子目录 `Dockerfile` 进入 Dockerfile 预览，注释/指令/AS/字符串/变量/flag/heredoc 主题色正确，heredoc 内 `FROM`/`RUN` 不被当指令；`build.dev`/`config.prod` 保持宿主纯文本，`docker-compose.yml` 走 YAML；新标签/原位通过，关闭「代码折叠预览」回退宿主 `text`、重开新打开恢复；对话链接/分栏/浮窗与隐藏目录树内打开未单独 CDP。
- **文档/上游**：DOC-22 升 v0.2；新增 [上游提案-06-DSH原生Dockerfile高亮.md](docs/上游提案-06-DSH原生Dockerfile高亮.md)（未提交）；实现记录 §61 / M43；AGENTS 规则 28、`THIRD_PARTY_NOTICES.md`（`@codemirror/legacy-modes`）、README/DETAIL 中英与 locale 描述同步。

## 0.26.0 — 2026-12-16

### 新增：nginx 配置预览语法高亮与折叠（DOC-21）

- **识别范围（不误伤普通 `.conf`）**：`nginx.conf`（任意路径，含 `.docker/nginx/nginx.conf`、大小写不敏感）、`*.nginx.conf`、以及路径含 `nginx` 目录段的 `.conf`（至少 `.docker/nginx/**/*.conf`，如 vhost_testing/vhost_production/generated/upstreams）；`nginx.conf.example` 按现有 `.example` 规则剥一次。**不把裸 `.conf` 全局映射为 nginx**，也不新增 `.nginx` 等 P1 扩展名；普通 `.conf` 继续走宿主 INI 预览。规则在 `src/client/81-code-fold-nginx-model.js`（`nginxPreviewIsNginxPath`），单测覆盖正反例。
- **nginx 专属语法高亮**：新增薄 nginx 词法（`src/fold/nginx-fold.js` 的 `nginxTokenize`）：`#` 行注释、单双引号字符串与转义、`$name`/`${name}` 变量、数字与单位（`10m`/`60s`）、`~`/`~*` 正则、指令名、关键字、分号/花括号标点；CodeMirror 视口装饰 `dsh-fw-nginx-*` 类，颜色只用宿主 `--shiki-token-*` 主题变量（`src/fold/core.js`），不硬编码颜色。没有成熟 CodeMirror/Lezer nginx 包，因此用薄 tokenizer，不写完整 nginx parser，不用 `eval`/`new Function`/`innerHTML`。
- **`{}` 块折叠/展开**：`computeNginxFoldRanges` 用栈配对 `http`/`server`/`location`/`upstream`/`map`/`types`/`events`/`if` 等 `{}` 块，接入现有 CodeMirror `foldService` 与「全部折叠/全部展开」；忽略 `#` 注释、单双引号字符串、`~`/`~*` 正则内的花括号；支持嵌套、空块、单行块（`location / { return 200; }` 不折叠）、未闭合/多余 `}` 安全回退（不崩溃、不吞行）。纯模型单测覆盖 9 项。
- **精确文件名认领（不注册 `conf`）**：宿主 `documentPreviews` 只按后缀匹配、无文件名/谓词扩展点，因此注册 `sidebarRightTabs` 专属标签类型 `files-workbench-nginx-preview`（`NGINX_FOLD_ID = dsh-files-workbench/nginx-fold`，`patterns` 文件地址，`priority: extension`），其 `canOpen` 直接使用路径谓词 `nginxPreviewIsNginxPath`；宿主侧栏注册表会先过 `canOpen` 再排序，所以文件树（固定/未固定）、对话文件链接、新标签/原位替换、分栏/浮窗与代码跳转/行定位（`paneId`/`replaceTab`/`params` 透传）都按路径只认领 nginx 文件，不包装/修改宿主 `openResource`/`claim` 方法。普通 `.conf`、显式其它 `kind`、开关关闭均仍走宿主。
- **预览正文复用 DOC-17 链路**：`NginxFoldBody` 复用 `CodeFoldBody`（只读 CodeMirror、工具栏、全部折叠/展开、复制代码、搜索/选中入对话/代码跳转适配、行号、大文件 5 MiB/50,000 行降级、`too-large` 分段入口），并在工具栏补回头部动作（搜索图标 / 在文件树中定位 / 预览操作组：复制路径、粘贴到会话）；新增 `client.fold-nginx.js` 分块（约 2.9 KB gzip，开关关闭不加载并已打开的 nginx 标签原位回退宿主 `text` 预览），`CODE_FOLD_CHUNK_GROUPS` 增加 `nginx: 'nginx'`；nginx 标签通过可选注入的 `ctx.resources` 订阅文件版本实现自动刷新（遵守 `features.hotReload`，不新增 watcher/路由、不写文件），`CodeFoldBody` 支持外部 `revision`、外部 `toolbarExtra` 与无宿主 `content.reload()` 的原地重试。复用 `features.codeFolding`，不新增开关/菜单/UI 文案，19 语言词典无需改动。
- **文档与上游**：新增 [上游提案-05-DSH原生Nginx与文件名匹配.md](docs/上游提案-05-DSH原生Nginx与文件名匹配.md)（建议宿主补 `nginx.conf`/`*.nginx.conf` 文件名规则、注册 Shiki `nginx` grammar、`documentPreviews` 增加 `fileName`/`match` 谓词；**当前无上游写凭据，未实际提交**）；DOC-21 升 v0.2；实现记录 §60 / M42；AGENTS 规则 27；README/DETAIL 中英更新；版本 0.26.0（DOC-20 SQL 已关闭未占版本，本项为独立 minor）。
- **测试**：新增 `test/nginx-fold.test.mjs`（识别正反例、fixtures `test/fixtures/nginx/**` 的折叠边界、注释/字符串/正则内花括号、未闭合安全、tokenizer 各类 token、`include` 路径、CodeMirror `foldable()` 集成）与 `test/fixtures/nginx/` 小样本；`test/code-fold-model.test.mjs` 增加 `nginx` chunk group；`test/client.test.mjs` 断言第二个受控标签类型与 nginx 识别函数。`npm run build`、`npm test`（298 项）、`npm run check` 全绿；真实 hyperf-admin `.docker/nginx/nginx.conf` 与 `vhost_testing/hyperf.laraveladmin.cn.conf` 只读手测见实现记录 §60；隔离宿主 + headless Chrome CDP 实机点击/截图待补。

## 0.25.0 — 2026-12-15

### 新增：文件树目录右键「新建文件 / 新建文件夹」

- 目录右键菜单（含工作区根路径标题）在文件管理组新增 **新建文件**、**新建文件夹** 两行，沿用宿主共享菜单、不自绘、不改文件树 DOM；各带独立图标（文件+ / 文件夹+），受第 14 个「文件管理」开关控制，关闭即移除。
- 弹窗输入名称：复用重命名的空/空白、`.`/`..`、路径分隔符、控制字符、长度、Windows 非法字符/保留设备名/尾随点空格等校验，以及 19 语言错误提示（新增 not-directory 原因）。
- 受控 Host 路由 `POST /files-workbench/files` 新增 `create` action：父目录 `realpath` 围栏（允许工作区根，拒绝越界/符号链接逃逸/非目录父路径）、不覆盖已存在目标、只读会话拒绝；新文件经 `ctx.fs.writeText(..., { kind: 'createIfAbsent' })`（`FS_NOT_OBSERVED` 映射为已存在），新目录用围栏内 `mkdir`。
- 创建成功后提示并依赖宿主目录监视刷新树；新建文件会按当前预览模式打开预览。文案在 `filesWorkBenchFiles` 命名空间补齐 19 语言；新增 `98-file-ops-create.js` 分节（共 66 节）。
- 测试：`test/files-route.test.mjs` 增加创建文件/目录、冲突、保留名、越界/符号链接逃逸、只读、非目录父路径、无 fs 服务用例；`test/client.test.mjs` 增加新建行/图标/弹窗契约断言；`npm run build`、`npm test`（287 项）、`npm run check` 全绿。

## 0.24.0 — 2026-12-15

### 新增：文件树右键「在文件中查找 / 替换 / 重命名 / 删除」（DOC-19）

- 新增第十四个功能开关「文件管理」（`features.fileManagement`，默认开，19 语言菜单）。宿主共享文件树右键菜单（`ctx.contextMenus` 的 `file` / `directory` target）新增：目录「在文件中查找…」「在文件中替换…」「重命名…」「删除…」，文件「重命名…」「删除…」；沿用宿主菜单，不自绘菜单、不改宿主文件树 DOM；开关关闭立即移除贡献。
- **在文件中查找**：通过宿主只读 `workspaceFiles.list` / `readBytes` 递归扫描所选目录，工作区根围栏；默认跳过 `.git`、`node_modules`、`dist`、`build`、`.next`、`vendor` 等常见目录并尊重嵌套 `.gitignore`，可切换「显示被忽略的文件」「包含隐藏文件」；支持大小写、全词、正则、包含/排除 glob；跳过二进制/NUL/非 UTF-8/超限（1 MiB）文件，目录解析路径去重加深度上限防止符号链接循环；结果按文件分组显示行/列与 ≤160 字符片段，命中上限 5,000 并提示截断；显示已扫描文件数/进度、可取消、单飞，错误按文件汇总；点击命中按当前预览模式打开/聚焦已有预览标签并跳到对应行（`params.line`）。
- **在文件中替换**：与查找相同的范围、选项与忽略规则；先扫描预览影响文件和命中数，再确认批量应用；逐文件重新读取并用预览版本号经 Host `ctx.fs.writeText(..., { kind: 'replaceIfVersion' })` 做版本守卫，预览后被外部修改的文件跳过并列为冲突；保留原换行符（CRLF/LF/CR）与 BOM；不写二进制/符号链接/只读会话/超限文件；正则查找时替换文本按字面量插入（捕获组替换为 P1）；部分失败、冲突、跳过逐项汇总；可取消，已写文件如实列出；无自动撤销（提示使用版本控制）。
- **重命名**：弹窗默认选中文件名主体（目录全选完整名），提供「全选」按钮；校验空/空白、`.`/`..`、路径分隔符、NUL/控制字符、长度、Windows 非法字符/保留设备名/尾随点空格、同名未改、目标已存在、工作区根、越界；符号链接只改链接本身；仅大小写改名使用同目录临时名并在失败时回滚；同目录原子 `rename` 保留内容/mtime/权限；重命名成功后同步打开中的预览标签（原地替换、保留分栏/浮窗位置）、更新插件标签记忆并按当前模式重新打开，树由宿主目录监视自动刷新。
- **删除**：确认弹窗显示完整路径与目录子项数/非空提示，默认「移到废纸篓」；macOS 移到 `~/.Trash`，Linux 按 freedesktop 规范写 `$XDG_DATA_HOME/Trash/{files,info}` 与 `.trashinfo`，跨设备/不可用时明确返回 `trash-unavailable` 并需要勾选确认后的「永久删除」（二次确认）；Windows 无纯 Node 回收站接口时走同样的明确永久删除回退；禁止删除工作区根；永久删除递归清理且不跟随符号链接（删链接不删目标），逐项报告部分失败；成功项对应的已打开预览标签关闭并提示。
- **Host 路由**：新增 `POST /files-workbench/files`（`rename` / `delete` / `write`），与现有 LSP/路径路由共用 `index.js` 的准入包装（旧 Host `connection.requestRejection` 围栏，新 Host `auth: 'required'`）；规范化父目录真实路径做工作区围栏并拒绝根/越界/路径穿越；只读会话由 `ctx.sandboxPolicy` 拒绝；`write` 仅写工作区内普通文件（拒绝最终符号链接），通过 `ctx.fs.writeText` 原子替换与版本守卫；不使用 shell/child_process，不暴露在路由外；失败只记录 action/code，不记录文件内容。
- **XML 家族预览扩展**：代码折叠/高亮支持更多 XML 变体扩展名：`.iml`、`.ipr`、`.iws`（IntelliJ `.idea/*.iml` 等）、`.pom`、`.csproj`、`.vbproj`、`.fsproj`、`.props`、`.targets`、`.nuspec`、`.resx`、`.xaml`、`.wsdl`、`.rss`、`.atom`、`.xlf`、`.xliff`、`.dtd`、`.xib`、`.storyboard`、`.kml`、`.gpx`、`.rdf`、`.xul`，均复用既有 XML CodeMirror 语言块（`.xml/.xsd/.xsl/.xslt/.plist` 原样支持）；`.svg` 仍交给宿主图片/专用预览，不被折叠预览抢占。
- 菜单图标与文案：新增四个 `contextMenu.icon` 图标单元格（查找放大镜 / 替换双向箭头 / 重命名铅笔 / 删除垃圾桶，16px currentColor 宿主风格），文件与目录右键行均带图标；菜单标签去掉结尾省略号（与宿主菜单行一致，19 语言统一处理）。文案在独立命名空间 `filesWorkbenchFiles`（`95-file-ops-strings.js`，19 语言，菜单/标题/按钮与短校验文案本地化，较长说明回退英文）；开关行 `data-files-workbench-toggle-file-management`；菜单行/对话框/结果均可通过键盘与 Esc 操作，样式只用宿主主题 token。
- 测试：`test/file-ops-model.test.mjs`（查询/全词/正则/行列片段/CRLF+BOM/二进制/glob/gitignore/命名校验/路径与地址重写）、`test/file-ops-strings.test.mjs`（19 语言键与占位符）、`test/file-ops-run.test.mjs`（内存 workspaceFiles 远程的递归扫描、忽略、二进制/超限、glob、版本冲突替换、CRLF/BOM）、`test/files-route.test.mjs`（围栏/根/符号链接/大小写/废纸篓布局/权限保护写/路由）；`test/client.test.mjs` 与 `test/host-route.test.mjs` 更新。
- 文档与边界：需求 DOC-19 升 v0.2 并记录实施结果；实现记录 §58 / M41；AGENTS 规则 26；P1 建议（新建文件/文件夹、复制/移动、多选、路径复制、系统文件管理器/终端入口等）已追加到需求与实现记录，不在本轮扩大实现。已知边界：Windows 系统回收站需宿主原生 API，当前回退为明确永久删除；正则替换捕获组为 P1；保存的外部未打开会话标签无法改写宿主持久化布局（仅同步当前窗口已采用会话的标签）；未做上游 API 提案文件（`ctx.fs.moveFile` 非原子目录/符号链接移动、缺 trash API 已记录在实现记录 §58.4）。

## 0.23.0 — 2026-12-15

### 新增：`.env.*` 模板与 `.gitignore` 预览语法高亮（DOC-18）

- 新增第十三个功能开关「配置文件高亮」（`features.configHighlight`，默认开，19 语言菜单与「打开方式」标题文案）。宿主 DSH 0.3.0-rc.2 的 `dsh-util-code-language` 仍只按最后扩展名判断、Shiki 4.4.3 无 gitignore grammar，因此插件用窄范围 `documentPreviews` 只读渲染器兜底：`dsh-files-workbench/config-highlight`，`priority: 'extension'`、`loading: 'renderer'`、`wrap: true`；开关关闭或宿主/其它插件已认领某后缀时自动注销/让出。
- `.env.example`、`.env.local`、`.env.production`、`.env.testing` 等 `.env.*` 模板与 `.gitignore` / `.gitignore.example` 显示只读语法高亮：dotenv 覆盖注释、`export`、键、`=`、值、单双引号、转义、`${VAR}` 插值、行尾注释；gitignore 覆盖整行注释、否定 `!`、根锚定 `/`、目录 `/`、`*`/`**`/`?`/`[...]`、转义与普通路径。token 颜色只用宿主 `--shiki-token-*` 变量并带主题回退，无硬编码颜色。
- 语言判断规则：basename 大小写不敏感，先判文件名（`.env` / `.env.*` → `dotenv`、`.gitignore` → `gitignore`），再只剥最终 `.example` 一次回退判断（`config.json.example` → JSON、`deploy.yml.example` → YAML、`Makefile.example` → Makefile、`.gitignore.example` → gitignore、`config.example` → 纯文本）；**不把裸 `.example` 映射为语言**，不注册 `env`（`.env` 仍走宿主原生预览），不抢 `.md`/JSON/图片/Office/二进制等专用渲染器。
- 不新增 Host 路由、不改宿主 DOM、不用 `eval`/`new Function`/`innerHTML`、不引入运行时依赖；`documentPreviews` 缺失静默跳过；大文件/未知语言/tokenizer 异常安静回退纯文本；错误态保留重试与 `too-large` 分段入口。
- 测试：`test/config-highlight.test.mjs`（9 项：文件名/`.example` 单次规则、注册后缀白名单不含 `example`/`env`/JSON 等、宿主已认领过滤、真实 `.env.example` 与 `.gitignore` fixture 的 token 覆盖、异常回退、开关/注册契约、19 语言文案）与固定 fixture `test/fixtures/env/.env.example`、`test/fixtures/ignore/.gitignore`；`test/client.test.mjs` 更新 13 个开关断言。
- 实测（隔离宿主 DSH 0.3.0-rc.2 + headless Chrome，真实 `/Users/zhangshiping/code/hyperf-admin/.env.example` 与 `.gitignore` 只读）：`.env.example`（352 行、621 span、5 色）与 `.gitignore`（55 行、144 span、4 色）进入 `config-highlight`；`.env.local` dotenv、`.gitignore.example` gitignore；`.env` 仍为宿主 code 预览、`config.example` 仍为宿主纯文本、`config.json`/`README.md` 保持各自渲染器；「打开方式」可在「配置文件（高亮）/ 纯文本」间切换；开关关闭回落纯文本、再开恢复。
- 文档：需求 DOC-18 升 v0.2 并记录实施结果；新增 [上游提案-03](docs/上游提案-03-DSH原生Env与Ignore高亮.md)（建议宿主补文件名规则、`.example` 单次回退与 gitignore grammar；**当前未实际提交**，无上游写凭据）；同步 19 语言 README/DETAIL、i18n 插件描述、AGENTS 规则 25、`docs/README.md` 与实现记录 §57 / M40。

## 0.22.0 — 2026-12-15

### 新增：JSON / JSON5 预览折叠与源码高亮（DOC-16，P0 主体）

- 新增第十二个功能开关「JSON 预览（折叠与 JSON5）」（`features.jsonPreview`，默认开）；通过宿主公开的 `documentPreviews` 扩展点注册 `dsh-files-workbench/json-preview`，接管 `.json`、`.jsonc`、`.json5`，不新建 tab 类型、不改宿主 DOM；开关关闭立即回退宿主「代码/纯文本」候选。
- 默认受控 JSON 树：根节点展开、顶层子节点可见（嵌套容器默认折叠）；箭头/键名点击、Enter/Space、左右方向键折叠展开；全部展开/全部折叠；树行显示键名、原文值/容器摘要与复制原值按钮；保留重复键、`__proto__` 等键、`9007199254740993` 等大整数原文、注释与单引号 JSON5 语法。
- JSON5 源码视图：树/源码切换；Momoa 3.3.13 tokens（注释/键/字符串/常量/标点/标识符）映射宿主 `--shiki-token-*`；源码行号在独立 gutter（不进入搜索/选区文本）。`.json` 严格解析失败但 JSON5 可解析时显示错误条 +「按 JSON5 查看」按钮；纯非法内容显示行列错误并回退源码。
- 兼容：JSON 树搜索（跨折叠分支命中、当前命中自动展开祖先并滚动，行高亮）、源码视图沿用宿主纯文本搜索；树选区以 `textOnly` 进入 DOC-08 选中菜单，源码选区保留精确行列；自动刷新/重载、行定位、`workspace-file/too-large` 分段入口、大文件（>5 MiB 或 >50,000 行）源码降级；超过 10,000 节点/128 深度的树降级源码并提示。
- 依赖与包体：`@humanwhocodes/momoa@3.3.13`（Apache-2.0）打入惰性 `client.json.js` 分块（约 20 KB gzip；开关关闭/未打开 JSON 文件不加载）；`vendor/momoa/LICENSE`、`NOTICE` 与 `THIRD_PARTY_NOTICES.md` 保留许可。
- 注释案例：新增 `docs/demo/json5-comments-demo.json5`（API 响应示例，每个字段行右侧都有字段说明注释）；树视图按 Momoa 注释 token 把注释关联到字段并在对应行显示 `// 注释`（根/数组标量项除外），注释可被搜索命中；源码视图显示注释 token。
- 测试：`test/json-preview.test.mjs` 覆盖 demo 解析（126 节点/36 顶层成员）、注释案例 34 个字段注释、严格 JSON 回退、重复键/大整数/`__proto__`、树展开集合、源码 token 行、复制序列化、19 语言 JSON 文案；`npm test` 共 249 项通过。
- 已补：行级复制菜单（复制值 / 复制 JSON / 复制格式化 JSON / 复制路径，复制值保持数字原文、字符串解码，容器 2 空格 JSON5；1 MiB 上限）；树搜索文本级 `<mark>` 高亮；19 语言 README/DETAIL 与上游提案材料 [上游提案-02](docs/上游提案-02-DSH原生JSON5高亮.md)。仍待：上游实际提交、源码视图 `params.line`/大文件/CDP too-large 分段入口等逐项复验（见实现记录 §56.3）。

## 0.21.0 — 2026-12-15

### 新增：多语言代码预览折叠（DOC-17）

- 新增第十一个功能开关「代码折叠预览」（`features.codeFolding`，默认开）。开关开启时，支持的代码文件在宿主原有预览标签内直接显示带折叠的只读 CodeMirror 预览，不再需要先选择查看器或打开额外页面。
- 支持语言：JS/TS/JSX/TSX、Python、Java、C/C++、Go、Rust、PHP、**PHP Blade 模板（`.blade.php`/`.blade`）**、**CSS/SCSS/Sass/Less**、HTML/HTM/XHTML、YAML、SQL、XML、Vue。HTML 的宿主渲染预览仍保留在「打开方式」下拉中，可随时切回；`.blade.php` 用复合后缀优先于 `.php`，普通 `.php` 行为不变。
- 折叠交互：gutter 折叠标记、折叠/展开当前、全部折叠/全部展开、行号、语法高亮（映射宿主 `--shiki-token-*` 令牌）、自动换行、复制代码、主题/窄栏/19 语言、加载/空/错误/降级态。Blade 额外折叠 `@if/@endif`、`@foreach/@endforeach`、`@forelse/@empty/@endforelse`、`@section/@endsection`、`@push/@endpush`、`@php/@endphp`、`@verbatim/@endverbatim` 等块指令，忽略注释/字符串/`@verbatim` 内的指令。
- 既有功能适配为 P0：DOC-12 搜索（折叠文本可命中，命中自动展开并高亮）、DOC-08 选中入对话（精确 1-based 行列引用、右键三项）、DOC-01 代码点击跳转、自动刷新/重载、行定位、超限分段入口、大文件 5 MiB/50,000 行降级、复制代码与只读保护。
- 包体与延迟加载：CodeMirror 6 核心与语言包按语言族打成 `client.fold-core.js` + 14 个 `client.fold-<group>.js` 延迟分块（总计约 391 KB gzip，在 400 KiB 预算内；通过宿主 `require.async` 先载共享核心，再只载当前语言所在分块）；开关关闭时首屏不加载编辑器，按语言分块实际按需加载。`client.js` 仍为单入口，源码新增 `81`–`85` 分节且每节 ≤800 行。
- 许可：CodeMirror/Lezer 为 MIT，新增 `THIRD_PARTY_NOTICES.md`；`npm test` 校验分块新鲜度、无 `eval`/`new Function`、关键实现与 19 语言文案；`npm run check` 全绿。
- 全语言自检：按 FR-58 对 20 个语言 id / 32 个浏览器样例逐项验证高亮与折叠；所有样例均产生 token 颜色（每语言 3–6 色），有块结构的样例均存在可见折叠标记并成功折叠；`.blade` 的指令/回显装饰、无标签 PHP plain 模式、全部扩展名变体已覆盖。
- 修复（用户抽查）：无 `<?php`/`<?=` 起始标签的纯 `.php` 片段此前被 CodeMirror 当 HTML 解析而丢失高亮/折叠；现在检测到无标签 PHP 时使用 `php({ plain: true })`，恢复宿主 Shiki 原有的 PHP 高亮并支持函数/类/数组/控制块折叠；带标签文件仍走正常 PHP+HTML 模式。
- 实测（隔离宿主 DSH + headless Chrome）：默认打开 JS/HTML/BLADE/CSS/SCSS/Sass/Less 均进入「代码（可折叠）」；Blade `@if` 折叠、HTML 折叠、全部展开、搜索 1/2 命中与自动展开、选中右键三项、代码跳转悬停下划线、HTML 切回渲染预览并切回代码折叠、开关关闭回退宿主预览/再开启恢复、自动刷新、超过 50,000 行降级只读文本、`workspace-file/too-large` 显示分段预览入口；`client.fold-core.js` 与对应语言分块仅在支持文件预览时加载（浏览器实测加载了 core/js/blade/styles/html，未加载 python 等无关分块）。
- 上游：新增 [docs/上游提案-01-DSH原生代码折叠.md](docs/上游提案-01-DSH原生代码折叠.md)（issue/PR 正文与设计/验证材料；**未实际提交**，当前环境无上游仓库凭据）。

## 0.19.6 — 2026-12-15

### 修复：选项菜单被分栏线切开 + 市场预览图缺少中文版

- 标题栏「工作区树」选项菜单改由 `ReactDOM.createPortal` 渲染到 `document.body`（与宿主菜单同一方式），并补 `boxSizing: border-box`、按触发按钮右对齐。DSH 右侧栏的分栏是独立 stacking context，菜单作为 pane 内的 `position: fixed` 子节点会绘制在分栏线和相邻预览之下；英文长标签把菜单撑到 280px 时，右侧就会被分栏线切开。旧市场图（0.15.2，7 个开关）仍留着这个问题。
- 重拍中英两套预览图（当前 10 个开关 + 关闭所有标签）；`screenshots.json` 按市场限制调整为「英文 3 张在前（卡片用）+ 中文 3 张在后（详情 6 张内可见）」的成对声明（市场不会按界面语言切换截图：卡片只取前 3 张、详情最多 6 张）。这样卡片保持英文，详情能同时看到中英两套 `preview-pinned / preview-menu / preview-selection`；其余两张功能图仍在 README 与插件详情页。
- 同步更新包描述：`package.json`、`market/index.json` 与 `market/awesome-dsh-plugin-entry.yml` 补齐十个预览开关、预览搜索/自动刷新、复制路径、预览/文件/目录/表格粘贴与关闭所有等当前能力。
- 验证：`npm test`、`npm run check` 全绿；隔离宿主 DSH 0.3.0-rc.1 + headless Chrome 实测菜单 `parentElement === BODY`、英文 280px / 中文 224px 都右对齐触发按钮（右边缘 1178.5）且完整落在树栏内，分栏线不再穿过菜单。

## 0.19.5 — 2026-12-14

### 修复：DSH 0.3.0-rc.1 下 LSP Host 路由 503

- DSH 0.3.0-rc.1 的 Connection 移除了 `requestRejection`，改为由 WebServer 的 `auth: 'required'` 在路由前准入。插件 Host 半仍调用旧 fence，导致 `/files-workbench/lsp/status` 等路由一律 503，代码跳转完全不可用。
- 现在按 Host 版本自动选择：旧 Host 保留 `requestRejection` fence；DSH 0.3.0-rc.1+ 注册 `auth: 'required'` 交给 WebServer 准入，不再手写 503。四条 LSP/路径路由均走同一登记入口，未使用 `anonymous`。
- 隔离 DSH 0.3.0-rc.1 实测：无 Cookie 401，登录 Cookie 后 `/files-workbench/lsp/status` 200；代码跳转恢复。

## 0.19.4 — 2026-12-14

### 修复

- 代码跳转的 `http-502/503/504`、`network`、`internal` 等可重试失败提示不再永久停留：保留「重试」按钮，但 15 秒后自动消失，也可手动关闭。Host 半返回 503 时，不再需要刷新页面才能去掉提示。

> 注：503 表示 Host 半 LSP 路由不可用；自动消失只修复提示体验，不会让 Host 路由恢复。仍应完全退出并重开 DSH，必要时重装插件。

## 0.19.3 — 2026-12-14

### 插件描述（补发）

- 0.19.2 发布时插件管理页 `locale` 文案由 `i18n/*.json` 生成，源文件未同步，包内仍是旧描述。本次直接更新 `i18n/zh.json`、`i18n/en.json`、`i18n/zh-Hant.json` 的 `meta.description` 并重新生成，补齐十个预览开关、跨会话/当前分栏关闭所有标签、强制关闭唯一引导页、会话查看、改动审查默认勾选、预览搜索、自动刷新、软链接、超限分段预览、代码跳转、复制路径与粘贴到对话等能力。

## 0.19.2 — 2026-12-14

### 插件描述

- 补齐插件管理页的中文 / 英文 / 繁体中文描述：十个预览开关、跨会话与当前分栏关闭所有标签、唯一引导页强制关闭、会话列表查看、改动审查默认勾选、预览搜索、自动刷新、软链接、超限分段预览、代码跳转、复制路径与粘贴到对话等现有能力。
- 市场 / npm 包描述同步补充关闭所有标签、预览搜索与自动刷新等能力。

## 0.19.1 — 2026-12-14

### 修复

- 「关闭所有标签」会话列表每行新增「查看」按钮，点击切换到该会话并关闭对话框。
- 「改动审查」加入默认勾选分类。
- 唯一引导页在默认模式下先标记为宿主保护，不再出现“预计关闭 N、实际 0 关闭”的误导计数。
- 新增「强制关闭唯一引导页」勾选：执行时先临时打开工作区文件标签，再关闭 guide 与临时标签；关闭后按实际标签列表统计，清理异常不再一律算失败。
- 调整对话框选项间距，「保留当前工作区树」紧邻“默认清理”分组，移除空选项容器。

## 0.19.0 — 2026-12-14

### 新增：跨会话关闭右侧栏标签（DOC-14）

- **入口**：「工作区树」标题图标菜单新增「关闭所有标签」，右侧实时显示 `N 个会话 · M 个标签`；无标签时置灰。
- **范围**：所有右侧栏标签分类可选；默认勾选文件预览、网页预览、工作区树、引导页、改动审查；终端、计划、定时任务、子代理对话、压缩摘要、其它默认不勾选。
- **默认保留当前会话的工作区树**（可在对话框取消），只关其它会话的树；取消保留并关闭后，完成页提供「重新打开工作区树」。
- **含终端的已保存会话**默认「全部关闭（含终端）」；只对已有非 guide 已选标签的休眠会话生效，避免为了一个引导页去激活并重连终端。取消该选项则整会话跳过。
- **关闭顺序**：引导页最先（避免宿主唯一停靠保护）、非终端其次、终端最后；活会话后台直接关闭、不切换界面；休眠会话逐个短暂激活清理后恢复原会话。
- **安全守卫**：执行期间跳过插件自动固定/分栏/预览路由、取消待执行重试；不读写宿主 `dsh.sidebar-right.v1.*`，不新增 Host 路由，只关闭开始快照内仍存在的标签。
- **反馈**：对话框显示统计、分类、逐会话列表、警告、进度、取消和完成结果（关闭/失败/宿主保留/跳过/恢复失败）；19 语言、RTL、键盘与 `aria-live`。
- **未做**：不撤销、不跨另一个 DSH 客户端窗口、不追关快照后新开的标签；终端/全关路径的进程结束只做静态/模型验证，列入 V-66。

### 新增：右键关闭当前会话所有标签（DOC-15）

- 右侧栏 tab 右键菜单在宿主「关闭」「关闭其它标签页」之后新增「**关闭所有**」：只关闭**右键所在分栏**的全部标签（含锚点），不关闭另一分栏、浮窗或其它会话；唯一停靠引导页受宿主保护。
- 关闭顺序同样是引导页先、终端最后；唯一停靠 guide 受宿主保护；关闭工作区树后插件入口消失，可从右侧栏 `+`/引导页重开。
- 「工作区树」菜单新增第十个功能开关「**关闭所有（右键菜单）**」，默认开；关闭后右键项立即移除，刷新后保持；只控制右键项，不影响 DOC-14 的跨会话命令。
- 通过宿主 context menu 的 `tab` target provider（order 110）贡献，不修改宿主菜单/DOM；失败通过宿主菜单的本地化 failureLabel 提示。

### 实现与验证

- 新增 `src/client/15-close-all-strings.js`、`16-close-all-result-strings.js`、`77-close-all-model.js`、`78-close-all.js`、`79-close-all-run.js`、`80-close-session-menu.js`；`client.js` 由 46 个分节组装；为守住 800 行预算，`73-selection-actions.js` 拆为预览选区/表头（625）与 composer/会话/工作区/文件目录菜单（181）。
- 对照 DOC-14 FR/AC 补齐：菜单打开期间实时统计、`data-files-workbench-close-all-count` 与 `title` 提示、每组覆盖整组的「全选/清空」、顶部「已选/共」、其它类型原文 kind 摘要、仅保留当前树的零目标提示、休眠切换/全关/跳过/终端说明、未知会话短 id、完成页「当前会话的工作区树已保留」、重开失败置灰；这些文案放在紧凑 hint 表，`15-close-all-strings.js` 保持 719 ≤800。
- 新增 `test/close-all-model.test.mjs`、`test/close-all-strings.test.mjs`；`test/nav-strings.test.mjs` 补 3 个菜单键；`test/client.test.mjs` 补右键项/开关/对话框契约。
- `npm test` **204/204**、`npm run check` 全绿。
- 隔离宿主 DSH 0.3.0-rc.1 + headless Chrome CDP 实测：DOC-15 右键「关闭所有」关闭右键所在 pane 的多个标签；开关关闭后右键项消失、刷新后保持、再开恢复；DOC-14 菜单统计、分类默认值、保留当前树、活会话后台关闭、休眠会话激活后恢复原会话、唯一 guide 保护与结果计数均通过；含终端全关选项逻辑由模型测试覆盖，终端进程结束未在 CDP 覆盖（V-66）。
- 文档：DOC-14 v1.0、DOC-15 v1.0 已确认；主需求 v0.33、实现记录 §51/§52、M35/M36。

## 0.18.4 — 2026-12-14

### 修复：跨 Session 的同名 tab 串台，导致恢复预览无下划线/误读 .png

- **已由用户实测**：`session-bf84ba74` 的 `BrokerController.php` 预览修复后可以按住 ⌘ 点击跳转。
- **根因**：`openTabs` 是宿主全局列表（实测 395 个 tab），`tabId` 只在单个 Session 内唯一。旧 `navHitTest()` 用全局 `find(tabId)`，会命中外层 Session 的另一个 `tab12`（之前正好是 `.png`）；二进制过滤把这个错误地址直接丢弃，于是没有下划线、没有查询、也没有 Console 错误。
- **修复**：`navHitTest()` 优先读取预览体 `data-textpreview-url`，并用 `data-sidebar-right-occurrence` 唯一实例 id 关联正确的 open-tab；属性挂在 tab 自身或子节点都可读取，缺 URL 时再用 `data-textpreview-path` 的绝对路径兜底。
- **清理**：移除了本地诊断 beacon（`dsh-files-workbench.diag.v1` 会在启动时删除），发布包不写诊断数据。
- **测试**：新增 `navPickTabRecord` 纯规则测试，覆盖两个 Session 同为 `tab12`、一个 `.png` 一个 `.php` 的串台场景；`npm test` **189/189**，`npm run check` 全绿。

## 0.18.3 — 2026-12-14

### 修复：宿主恢复/默认打开的文件预览没有下划线、无法点击跳转

- **根因**：`navHitTest()` 只按 DOM 里的 `data-sidebar-right-tab` 去 `ctx.sidebarRight.openTabs` 取 `contentId`。宿主恢复/默认打开的 tab 可能先绘制、后登记（或登记内容不同），此时 `tab` 为 `undefined`/`contentId` 不可用，函数在 `tab` 判断处直接返回；表现出来就是按住 ⌘ 没有下划线、点击无反应、Console 也没有错误（根本没走到 `navJump`）。
- **修复**：优先读取预览体自己携带的 `data-textpreview-url`（宿主渲染时写入的真实资源地址），把它作为 `navHitTest` 的地址；只有 DOM 没有该属性时才回退 `openTabs.contentId`。这样插件自己开的 tab、宿主默认开的 tab、重启后恢复的 tab 都能拿到正确地址。
- **验证**：`npm test` **188/188**，`npm run check` 全绿；隔离宿主复现的 PHP `BrokerController.php` 预览在修复后能出现下划线并发出 `POST /files-workbench/lsp`。
- **注意**：这次是客户端修复，刷新页面/重开 DSH 后生效；Host 半无需再次重启。

## 0.18.2 — 2026-12-14

### 修复：图片/二进制预览误弹“缺少语言服务”，以及跨会话残留的安装对话框

- **二进制预览不参与跳转**：`navHitTest()` 在读取预览地址后先判断 `.png/.jpg/.pdf/.zip/Office/媒体/字体` 等二进制扩展名；这类预览即使宿主以纯文本兜底显示，也不会出现下划线、不会查询 Host、不会弹安装对话框。
- **未知扩展名不再进入安装流程**：安装/重开对话框只对 `server-catalog` 认识的扩展名开放；`.png`、`.md`、`.sh` 等只给一条 `nav.noProvider` 轻提示，不再生成“点击的 .png 文件还没有配置语言服务”的安装引导。
- **安装对话框不再跨会话残留**：对话框记录所属 `sessionId`，切换 Session 时自动关闭；开始新的跳转（点击另一个符号）也会先关闭旧对话框，避免上一个预览的 PNG 对话框盖住当前 PHP 文件。
- **发布链路**：0.18.1 已发布到 npm；CI 的 registry 校验延长到 300s（30×10s），避免刚发布、镜像尚未传播时误报失败。
- **测试**：新增二进制扩展名纯规则测试与客户端契约断言；`npm test` **188/188**，`npm run check` 全绿。

## 0.18.1 — 2026-12-14

### 修复：npm 发布链路校验

- 0.18.0 的 CI `publish` job 报告成功，但 npm registry 未出现 `0.18.0`；本版补上发布后的 registry 校验（`npm view dsh-files-workbench@<tag>`，重试等待传播），发布失败即让 job 失败并把 `npm publish` 日志写入 job summary，避免再次“假成功”。
- 功能与 0.18.0 相同：代码跳转稳定性、工作区相对路径 400 修复、第九个开关「预览自动刷新」。
- 测试仍为 `187/187`，`npm run check` 全绿。

## 0.18.0 — 2026-12-13

### 修复：预览代码点击跳转「没有反应」与 Host 路由 400；新增「预览自动刷新」第九个开关

- **复现的根因（隔离宿主 DSH 0.2.2-rc.5 + CDP）**：
  1. **状态探测把整个跳转功能门控住了**：`installNavigation()` 只在 `GET /files-workbench/lsp/status` 成功且 `available: true` 后才 `navAttach()`；宿主启动瞬间（用户 Console 里的 `/plugins/events` ERR_FAILED、`connection lost`）探测失败一次，整页就再也不装 ⌘/Ctrl+点击监听，也没有任何提示——用 `Network.setBlockedURLs` 拦掉 status 可稳定复现「点击无请求、无提示」。
  2. **会话 id 没有兜底**：请求体里的 `sessionId` 只取 `tab.sessionId`；`undefined` 会被 `JSON.stringify` 整个丢掉，Host 因此返回 `400 {"code":"invalid-arguments"}`（已用 curl 复现）。地址本身（`dsh-resource://file/session/<id>/…`）才是权威来源。
  3. **400 不可诊断**：Host 只回 code 不写日志，`webserver` 还会把未捕获异常统一变成无 body 的裸 400；客户端折叠成 `http-400` + 2.6 秒轻提示，用户看不出原因。
  4. **瞬时失败不重试**：连接短暂丢失时的一次 `fetch` 失败没有第二次机会，也没有持久的可重试提示。
- **客户端修复**：`installNavigation()` 先 `navAttach()` 再后台探测（失败按 1s/3s/10s/30s 退避，`visibilitychange` 与点击补探）；新增 `navSessionOfPreview()`（地址 → `tab.sessionId` → `sidebarRight.mounted` 三级兜底），请求体不再携带空 `sessionId`；失败解析 Host 的 `code`/`message`，`network`/`5xx` 自动重试一次，其余服务端失败给可关闭 +「重试」提示；`console.warn('files-workbench: navigation failed', {code, filePath, sessionId})` 便于下次定位；`hostStale` 专门覆盖 Host 半未加载/版本过旧（404/405）。
- **Host 修复**：`/files-workbench/lsp` 的 `sessionId` 改为可选（只校验绝对路径），缺会话时用文件自身的项目标记根；`invalid-json`/`invalid-arguments`/`body-too-large` 都带 `message` 并写一行 Host 日志；路由外层兜底未捕获异常为 `200 {ok:false,code:'internal'}`，不再产生裸 400；`HOST_NAV_REVISION` 4 → 5（客户端同步，旧 Host 半提示完全重启）。
- **热更新现状（实测）**：DSH 文本/代码预览本来就在文件版本变化时自动重读（`file` 资源经 `workspaceFiles.changes()` 推送新 version，预览受控于宿主默认开启的自动刷新），此前没有任何用户入口——宿主把 `[data-textpreview-tool="auto-refresh"]` 按钮放在 `<span hidden>` 里。
- **第九个开关「预览自动刷新」**：`features.hotReload` 默认开，行 `data-files-workbench-toggle-hot-reload`（19 语言 `NAV_MENU_STRINGS.hotReload`）。新分节 `74-hot-reload.js` 只在宿主既有控件上按 `aria-pressed` 双向对齐：开启时把所有预览 tab 的自动刷新点开（宿主重置也补上），关闭时主动点关，改文件后预览保留旧内容并出现宿主「文件已更新，当前显示为旧内容 / 重新载入」；新 tab、宿主重绘、开关切换都会重新对齐（MutationObserver + `openTabs` 订阅，120ms 合并、500ms 点击防回环）。不新增 Host 路由、不读取文件、不写宿主 DOM。
- **v0.5 相对路径 400 修复**：桌面文件页的 `contentId` 可能是工作区相对路径，客户端原样发查询导致 Host `400 invalid-arguments`、点击无跳转。客户端新增 `navAbsoluteFilePath()`（按 Session `cwd` 补全，覆盖查询与软链解析）；Host 对相对路径按 `sessionWorkspaceRoot` 补全并用 `insideRoot` 拒绝越界，无 cwd 才 400；补 host 单测与客户端契约断言（187/187）。
- **v0.4 结构规划 Phase 0/1 实施**（DOC-13 §13.10）：① 拆出 `src/client/69-nav-failure.js`（失败呈现/安装恢复/一次性提示），`69-nav-io.js` 795 → 658 行；② 新增 `navGeneration` 单飞 token + `navBeginGeneration()`，旧请求 abort，seam/Vue/查询/失败前比对，杜绝后到响应覆盖；③ `navCache` key 增加 `sessionId`；④ 隔离宿主 CDP 回归点击 200、404 提示仅一次、热更新开/关仍生效；⑤ 39 节组装、185/185 测试与 `npm run check` 全绿。
- **v0.3 二次审计与代码结构规划**（DOC-13 §12–§13）：① `available:false` 改为点击时 `await navProbeStatus(true)` 强制重探，避免页面早于 LSP 插件激活时永久拦截；② AC 表增加 S/U/I/E 验证等级，明确 AC-119…AC-121 等尚未 CDP；③ 记录 V-49（并发跳转/过期响应）、V-50（导航缓存 key 缺 session）与 `69-nav-io.js` 795/800 行的结构瓶颈，文档新增模块拆分、依赖顺序、状态/生命周期、数据流、测试矩阵与 Phase 0–6 实施门禁，供下一阶段实施参考。
- **v0.2 需求评审修正**（DOC-13 §11 F-01…F-15）：① 探测成功但 `available:false` 时点击只提示「语言服务不可用」，**不再**进入语言服务器安装流程（装 server 修不了未挂载的 seam）；② 缺 Host 路由（404/405/`method-not-allowed`）提示改为每页面会话一次，成功查询后重置；③ 宿主无自动刷新控件时，在 2.5s 宽限后给一次 `hotReloadUnavailable` 可关闭提示（19 语言）+ console，避免开关「可切但不生效」；④ 文档补全失败码映射、自动/手动重试区别、120ms 合并 + 500ms 防回环的真实时序，新增 AC-119…AC-121、V-45…V-48、Q-49…Q-52；⑤ 明确热更新以宿主工具栏为准（Markdown/PDF/Office 未逐类型实测）、工作区外 watch 边界、AC-116 滚动位置属于宿主行为。
- **测试**：新增/更新 `test/host-route.test.mjs`（无会话回退、空会话字符串、拒绝原因 + 日志、内部异常兜底、`HOST_NAV_REVISION === 5`）、`test/client.test.mjs`（常驻监听、会话兜底、重试集合、错误提示、`aria-pressed` 双向对齐、九行开关）、`test/nav-strings.test.mjs`（`retry`/`hotReload` 19 语言）；`npm run build` + `npm test` 185/185 + `npm run check` 全链通过。
- **隔离宿主 CDP 实测**：status 被拦截时点击仍发出 `POST /files-workbench/lsp` 并 200；九行开关默认勾选；自动刷新开 → 改文件 4s 内预览更新；关 → 控件 `aria-pressed=false`、改文件不更新且出现「文件已更新」横幅；再开 → 立即读到最新内容。

## 0.17.1 — 2026-12-13

### 优化：市场预览图改 WebP，单图从「十几秒」压到「约一秒」

- **背景**：插件市场的卡片缩略图与灯箱走 GitHub 托管。国内 `raw.githubusercontent.com` 直连会被重置，市场先把缩略图交给 `images.weserv.nl`（国内同样被重置），失败后回退 `gh-proxy.com` 下载**原图**。实测 768 KB 的 PNG 经代理要 **10–14 秒**（TTFB 2.6–6.0 s），而 9 KB 的图标只要 0.55–0.8 s——瓶颈是字节数，不是代理本身。
- **改法**：中英各 5 张功能预览图由 1500px JPEG（143–199 KB）改 1500px WebP q78（58–106 KB）；`README.md`、18 份 `docs/readme/*.md`、19 份 `docs/DETAIL.*.md` 的引用同步换成 `.webp`，旧 JPEG 删除。市场仍全部走 GitHub 托管（市场只接受 GitHub 域名），不新增图床。
- **新增 `screenshots.json`**：精选 6 张（封面为「固定树 + DSH 原生预览」英文版，另含 4 张英文功能图与 1 张中文封面），市场卡片按固定顺序取图，不再依赖 README 抽图；声明集合计 **456 KiB**。
- **配套**：`test/screenshots.test.mjs` 固化「1–8 张 / 仅 GitHub 域名 / 真实 WebP 魔数 / 合计 ≤640 KiB / 封面与 README 引用一致」，防止以后又把 700 KB 级原图塞回去。
- **国内取图更快**：市场设置里的「下载区域」选**中国内地**时，原图与缩略图都先走 `gh-proxy.com`（实测可用），配合小体积单图约 1 秒；「全球」区域直连 GitHub，海外用户本来就是同区 CDN。
- **验证**：`npm test`、`npm run check` 全链通过；`market/index.json` 已重新生成。

## 0.17.0 — 2026-12-11

### 新增：预览内容搜索（快捷键 + 头部图标 + 第八个开关）

- **背景**：预览打开代码、纯文本、Markdown、PDF/Office、超限分段文件后只能滚动肉眼查找，没有「查找」能力。
- **新增**：`75-search-ui.js` 的浮动搜索条（输入框 / 匹配计数 / 上一个 / 下一个 / 大小写开关 / 关闭）覆盖活动预览；`Ctrl+F` / `⌘F` 呼出，`Ctrl+Shift+F` 同时监听兜底（`V-35`：宿主可能消费 `⌘F`），`Enter`/`Shift+Enter`、`F3`/`Shift+F3` 循环翻结果（末尾回绕），`Esc` 关搜索条并把焦点还给呼出入口或预览正文；中文输入法组合输入期间不触发搜索。
- **入口**：宿主预览头部复制图标旁新增搜索图标（动作槽条目 `dsh-files-workbench/preview-search`，`order: -4`，仅可搜索类型渲染）；分段预览的搜索按钮在自绘控制行「复制本段」旁。图标与快捷键等价，作为快捷键不可用时的兜底。
- **支持范围（按 DOM 契约分层）**：代码高亮（`pre .line`）、纯文本（`[data-textpreview-line]`）、Markdown 渲染（`[data-document-markdown]`）、分段预览完整支持；PDF/Office 走 pdf.js 文本层尽力搜索（仅已渲染页）；Excel/HTML/图片不支持——快捷键轻提示，CSV/TSV/HTML 附带「切打开方式 › 代码/纯文本」引导；Markdown inline 元素与 pdf.js 逐 span 的**跨文本节点命中**用 Range 跨节点合并定位。
- **分段预览全文扫描**：复用既有 `readBytes` 字节窗口（与查看器同一套窗口切分，跳转落点可靠），后台顺序扫全文件；搜索条内显示「已扫描 N% · 已找到 M 处」并可取消；扫描与手动翻页共用单在途管道时**翻页优先、扫描退避**（`Q-37`）；**结果有界**——命中上限 5,000、每条只存窗口元数据 + ≤160 字符上下文、窗口文本用完即弃，扫描中手动翻页/跳转不中止扫描，取消/关标签/切文件/关开关/版本变化才中止（`AC-100`）。
- **高亮**：首选 CSS Custom Highlight API（零 DOM 改动，`::highlight(dsw-search-matches/current)` 双色，当前匹配用主题 token）；不可用时回退 body 级 fixed rect overlay（下划线先例），滚动/resize 重排。
- **开关**：`features.previewSearch`（「预览搜索」，默认开、全局保存，第八个开关）。关闭后移除快捷键监听、搜索图标与分段控制行按钮一并消失、搜索条与两套高亮全部清理、正在扫描的请求中止（`AC-101`/`AC-104`）。
- **审计修正（跨模型复审）**：修复 3 个致命问题——① 头部图标用 `closest(NAV_TAB)` 拿到的是标签头（`data-sidebar-right-tab` 在标题与 body 上重复出现），分类恒为 `none` 导致图标永不出现，改为按 tabId 解析带渲染标记的 body；② `PreviewSearchAction` 每次渲染新建 target 对象造成无限重渲染，改为相等时保留原引用；③ `Esc` 只 `stopPropagation()` 挡不住同一 window 节点上的支持对话框监听，改用 `stopImmediatePropagation()` 并保留 `searchBarIsOpen()` 守卫。另修 3 个功能缺陷：分段扫描自然结束后进度条不消失（先 `stopped` 再 progress 导致早退）、切换预览时旧扫描泄漏、防抖定时器跨会话脏读。回归断言已加入 `test/client.test.mjs`。
- **只读边界**：不写宿主 DOM、不自绘宿主节点（仅自建 body 级浮层与高亮样式/overlay）；不新增 Host 路由；分段扫描只走既有 `readBytes`；无新运行时依赖。
- **实测反馈修复（CDP 前用户实测发现）**：① 搜索条在 `shell.overlay` 里没有 `pointerEvents: 'auto'`——浮层容器默认 `pointer-events: none`，导致输入框点不进去、×/上一个/下一个/Aa 全部点不动（表现为「不能关闭」），已补上并沿 `NavOverlay` 的既有写法；② 搜索条与高亮配色使用了宿主不存在的 token（`--dsw-alias-bg-elevated` / `--dsw-alias-bg-sunken` / `--dsw-alias-text-inverse`），回退成深色，改为插件已验证的 `COLORS` 体系（`bg-layer-3` / `border-l2` / `label-primary` / `label-secondary` / `state-business-primary`）；③ 预览头部搜索图标依赖「标签头挂载时 body 已存在」，但宿主的 body 往往晚几个 commit 挂载，分类恒为 none 且不再重渲染——改为短暂重试探测（100ms × 30）+ 点击时按当前 tabId 重新解析；④ 输入框内补 Esc 兜底，防止宿主监听先消费按键。
- **生命周期修复（用户实测反馈）**：搜索条之前只在**输入过关键词**后才登记所属 tab，空搜索时关闭预览标签、或在原位模式换文件，浮窗会悬空残留。改为**打开即登记 tab 会话**（记录 contentId），并在浮层打开期间每 600ms 校验：tab 已被关闭、文件被原位替换、已切到别的标签、或宿主重绘导致 body 断开——任一情况立即关闭搜索条（含高亮清理）。
- **定位规则（内容对齐 + 不遮挡图标栏 + 响应式）**：搜索条顶边 = `max(内容顶边, 图标栏底边) + 8`——与内容区顶边平齐，且永远在搜索触发图标所在行的下方；右边与内容区右边缘对齐并**留出 24px 边距**（不贴边、不压滚动条）；宽度 `min(420, 内容宽 − 32)`，最小 200px。拖拽分栏/窗口缩放用 `ResizeObserver`（内容 + 视口 + 根元素）实时重排，滚动时钳制在视口内。
- **界面重做（主流单行 find widget）**：搜索条改为**单行**布局——输入框 / 计数 / ‹ › / Aa / × 在同一行，不再换行成两排；锚点从 tab 包装节点改为**内容滚动视口**（代码区），不再盖住路径行与标签栏，宽度按面板宽度自适应（240–420px）；头部图标入口拆到独立分节 `75-search-entry.js`，并加 `MutationObserver` 探测 body 晚挂载（大文件加载慢时图标也能补上）。
- **验证**：`npm run build`（34 分节组装、语法检查）、`npm test` **175/175**、`npm run check` 全链通过；`test/search-model.test.mjs`（17 例：跨窗缝合、cap、续行映射、回绕）、`test/search-strings.test.mjs`（19 语言 × 16 键）。真实宿主 CDP 实测（M33）**待补**。
- **文档**：新增 DOC-12（FR-21…FR-27、AC-93…AC-104、V-35…V-39、Q-36…Q-37，两轮需求审计 + 一轮代码审计）、实现记录 §48/M33、AGENTS 规则 12（七→八）、README（zh/en）与 zh/en 详情页；`market/index.json` 已重新生成。

## 0.16.0 — 2026-12-11

### 新增：工作区文件/目录右键「粘贴到新会话 / 粘贴到最近会话」

- **背景**：0.12.0 起，「粘贴到对话」的入口只在预览选区右键菜单和预览头部操作组里；在「工作区文件」树里右键一个文件或目录时，宿主共享菜单只有打开/显示/复制路径/下载等动作，没办法把该路径直接带进对话。
- **新增**：`src/client/73-selection-actions.js` 向宿主公开的共享菜单 target 注册两条 action——`file`（`dsh-files-workbench/file-conversation`）与 `directory`（`dsh-files-workbench/directory-conversation`），`order: 300`，排在宿主打开/复制/下载动作之后。文件与目录行都出现 **粘贴到新会话 / 粘贴到最近会话** 两行，一级两项、无子菜单；点击后复用 0.12.0 的会话逻辑（新建/复用当前项目空白会话，或取同 cwd 最近的非空白会话），只填草稿、不自动发送。
- **引用格式**：文件 `File: <绝对路径>`（summary label = 文件名）；目录 `Directory: <绝对路径>`（summary label = 目录名 + `/`，与文件区分）。树里的 target 本身就是绝对路径；其它宿主表面传来的工作区相对路径会按会话 `cwd` 拼接（含 Windows 分隔符）。目标 session 未知时不显示两行。
- **开关**：沿用既有 `features.addToChat`（「粘贴到对话」，默认开、全局保存），**不新增开关**。「工作区树」菜单仍是七个开关行；关闭后文件/目录右键只剩宿主原有动作，重新打开恢复。
- **只读边界**：不自绘/不替换宿主菜单，不接管右键事件；只读取 target value 与会话列表，不读文件内容、不写宿主 DOM、不新增 Host 路由与运行时依赖；图标与文案复用 `contextMenu.icon` 的 `dsh-files-workbench/chat`、`NAV_MENU_STRINGS.newChat` / `recentChat`，19 语言无新增键。
- **验证**：隔离宿主（`DSH_HOME=/tmp/dsh-home-test`，e2e profile，link 安装本仓库）+ headless Chrome CDP：文件右键菜单末尾出现两行、目录右键菜单末尾同样出现；文件「粘贴到最近会话」写入 `File: …/clean_system_logs.sh`，目录写入 `Directory: …/awesome-dsh-plugin`（summary label 带 `/`）；清空空白会话草稿后「粘贴到新会话」插入正常；关闭「粘贴到对话」后两行消失、重开恢复，开关行仍为七个。另用 fake-host 运行时 smoke 覆盖 addToChat 开关、绝对/相对路径与未知会话分支。`npm test` **151/151**、`npm run check` 全链通过。
- **文档**：新增 DOC-11（FR-16…FR-20、AC-86…AC-92）、主需求 v0.31、DOC-06 v0.4、DOC-08 v0.4、实现记录 v1.49（§47、M32）、AGENTS 规则 12/17、README（zh/en）与 zh/en 详情页、`package.json` 与 `market/index.json` 同步。
- **已知边界**：目标空白会话若已有保存中的草稿，宿主 `connectWorkspace` 切换后的草稿恢复可能覆盖同一 tick 内插入的引用（DOC-08 的「粘贴到新会话」同路径）；清空草稿后正常，记录为 DOC-11 V-34 / 实现记录 §47.4。

## 0.15.2 — 2026-12-11

### 文档与市场截图：功能预览图补齐，支持/捐助图片移到文末

- **问题**：插件市场安装详情的截图按 README 语义挑选，之前 README 只有一张主图，且「关于与支持 / 放大二维码」夹在截图区中间；DSH 插件管理详情页（`docs/DETAIL.*.md`）的图片用的是相对路径，宿主 Markdown 渲染器会丢弃相对链接，导致详情页预览图显示不全。
- **截图重排**：新增中英各 5 张功能预览图（`docs/images/preview-*.zh.jpg` / `.en.jpg`）：固定树 + DSH 原生预览、工作区树菜单、选中右键三项、引用进入会话输入框、超限文件分段预览；README 的「截图 / Screenshots」重写为这 5 张 + 打开流程两图，市场会优先取到主功能图。
- **支持图片移到文末**：README 里「关于与支持 / 二维码应用内放大」两图从截图区移到最后的支持章节；QQ 群、支付宝 / 微信收款码仍保留在文档末尾，捐助与支持图片不再和功能截图混在一起。
- **详情页图片改为绝对地址**：19 份 `docs/DETAIL.*.md` 的首图与支持区图片改成 `https://raw.githubusercontent.com/laraveladmin-cn/dsh-files-workbench/main/docs/images/…`，并补上 5 张功能图；支持/捐助图片统一放在文末的 Support 小节。宿主详情页与市场都能正常加载。
- **市场描述补充能力**：`market/index.json` 的 en/zh 描述加入「选中代码/文字可粘贴到对话（含 Markdown/PDF/Office 与 Excel/CSV/TSV 表格）、⌘/Ctrl+点击代码跳转、复制路径、软链接与超限分段预览」。
- **验证**：新增/引用的 GitHub raw 图片 URL 均 200；`node --test test/docs.test.mjs` 与 `npm test` 全绿；`npm run check` 全链通过；19 语言文件同步。

## 0.15.1 — 2026-12-11

### 修复：Host 半的 HTTP 路由接入 DSH 连接准入层

- **问题**：社区收录时维护者指出（awesome-dsh-plugin#21872 合并后补充说明，commit a70dd66571）：插件通过 `webServer` 注册的 `/files-workbench/lsp`（status/query/setup）与 `/files-workbench/resolve` 四条路由没有接入 DSH 的连接准入层——在支持的宿主上，浏览器里打开的其它页面可能直接调用这些只读路由。
- **修复**：`index.js` 给四条路由统一套上 `connection.requestRejection(req)` 准入（Host/Origin 围栏 + 浏览器登录令牌）；被拒绝时原样返回其 401/403 且不进入路由逻辑；fence 抛错按 403 处理；宿主没有 `connection` 服务时**失败关闭**（503），不再暴露路由。无新依赖、无 API 变化。
- **验证**：隔离宿主（应用运行时 0.2.2-rc.5）实测：无令牌 401；带登录 Cookie 的正常请求 200（status 返回 available/guide/hostRevision，resolve 返回路径）；带登录 Cookie 但伪造 `Origin` 403；伪造 `Host` 403。`npm test` **150/150**（新增 「every host route answers the connection trust fence before its handler」），`npm run check` 全链通过；补实现记录 §45 / M30。
- **兼容**：`engines.dsh` 保持 `>=0.2.2-rc.5`（该运行时已提供 `connection.requestRejection`；缺少该服务的更老宿主会得到 503 而不是无准入的路由）。

## 0.15.0 — 2026-12-10

### 新增：选中内容入对话覆盖分段预览与电子表格；HTML 场景推荐 `dsh-builtin-browser`

- **背景**：0.14.0 让代码 / 纯文本 / Markdown / PDF-Office 的选中内容可入对话，但两类常见预览仍没有入口——单行超限文件的**分段预览**是插件自绘的 DOM，不在右键接管选择器里；**Excel / CSV / TSV** 用 `@fortune-sheet/react` 画在 canvas 上，没有可读文本；HTML 用 sandbox 隔离子 iframe，父页面读不到选区。
- **分段预览**：`src/client/75-large-preview.js` 给正文 span 加 `data-files-workbench-large-text`、给续行加 `data-files-workbench-large-continuation`；`src/client/73-selection-actions.js` 新增分段选区解析——只从正文取文本（不含行号 gutter），长行硬切的续行之间不插换行、换源码行才插 `\n`，空行还原为空格；右键菜单与代码 / 纯文本一样出现三项，引用为 `File: <绝对路径>` + 选中文本（`textOnly`，不编造行列）。分段预览没有宿主 `sidebar.right.tab.document.actions` 头部操作组，因此只做右键。
- **电子表格（xlsx / xls / csv / tsv）**：Excel 画布没有 DOM 选区，但宿主自己的复制会把选区写进临时节点 `#fortune-copy-content`（TSV）。插件**只读监听**宿主的 `copy` 事件并读取该节点，不派发合成事件、不抑制或改写剪贴板、不写宿主节点、不读 `sessionStorage`；用户在表格里选中并按 ⌘/Ctrl+C 后，预览头部操作组的「粘贴到新会话 / 粘贴到最近会话」写入 `File: <绝对路径>` + ```tsv 围栏的 TSV。捕获有效期 60 秒、上限 512 KiB、按「复制前最后一次在 Excel 预览内的交互 tab」归因；无捕获或归因失败时 toast「表格选区未复制…」并回退 0.14.0 的「仅路径」引用，**绝不使用旧内容**。新增文案 `tableFailed`（19 语言）。
- **修复**：「粘贴到最近会话」会命中宿主新建但尚未发送的空白草稿会话（`blank: true`），把引用插进草稿而不是最近的真实对话；现在跳过空白会话。
- **HTML**：默认视图仍只提供「仅路径」引用（父页面读不到 iframe 选区）；网页选区的场景推荐安装社区插件 `dsh-builtin-browser`（侧栏浏览器，划选网页内容即可加入对话并保留段落/链接/表格/公式），README / 详情页给出 `dsh plugin --profile desktop add dsh-builtin-browser` 安装命令；本地 `.html` 文件可切「打开方式 › 代码/纯文本」后用现有精确 Range。
- **只读边界**：两条新通道都只读——插件不新增 Host 路由、不读文件内容、不写宿主节点、不新增运行时依赖；`73-selection-actions.js` 仍然只通过宿主的公开服务写对话草稿。
- **验证**：隔离宿主（应用运行时 0.2.2-rc.5）+ headless Chrome CDP，用临时 `window.__fw` 探针捕获 `insertQuote` 实参（验证后重建清除）；CSV 复制后粘贴得到 `File: …/fw-e2e-table.csv` + `tsv` 围栏 `85\tsecond\n70\tthird`；无捕获时得到 `File: …/fw-e2e-table2.csv` 并 toast；分段预览跨行得到 `File: …/fw-e2e-long2.txt` + `rt first line\nBBBBB`（无 Range、无行号、续行不产生假换行）；代码预览回归 `Range: 1:1-2:15`；Markdown 回归 textOnly；`npm test` **149/149**、`npm run check` 全链通过。
- **文档**：需求文档 v0.28（FR-15″、AC-49）、DOC-10 v0.3、DOC-08 v0.3、实现记录 v1.46（§44、M29）、AGENTS、README / 详情页 19 语言、`docs/README.md` 同步。

## 0.14.0 — 2026-12-10

### 新增：Markdown / PDF / Office 预览里选中的文本也能「复制 / 粘贴到对话」

- **背景**：0.12.0 的选中右键菜单只挂在代码预览（`[data-code-preview] pre .line`）与纯文本预览（`[data-textpreview-plain] [data-textpreview-line]`）上；Markdown 渲染预览（`[data-document-markdown]`）没有源码行锚点，PDF/Office 预览（`[data-pdf-preview]` 的 pdf.js 文本层）也没有行锚，右键只会出宿主默认的「复制」，没法把选中的文字带进对话。
- **新增**：`src/client/67-nav-dom.js` 增加渲染型预览的 DOM 契约常量（Markdown / PDF / Office 页面）；`src/client/73-selection-actions.js` 把右键接管扩展到这两类预览——选中非空文本后同样弹出「复制选中内容 / 粘贴到新会话 / 粘贴到最近会话」；引用格式为 `File: <绝对路径>` +（PDF/Office 另加 `Pages: <起>-<止>`）+ 选中文本，**不再编造行列**（渲染型预览没有源码行号）；预览头部操作组的「粘贴到…」也会带上当前渲染型预览里的选区。代码 / 纯文本预览仍是精确的 `Range: 起行:起列-止行:止列` + 围栏代码，行为不变。
- **明确不支持**：HTML 预览（宿主用 `sandbox` 隔离子 iframe 渲染，父页面读不到框内选区）、Excel 预览（`@fortune-sheet/react` 画布，自有「复制」右键菜单）、图片 / 二进制预览（没有可选文本），仍走宿主默认行为。
- **验证**：隔离宿主 + headless Chrome CDP（link 安装本仓库；临时 `window.__fw` 探针捕获 `insertQuote` 实参，验证后重建清除）：Markdown 选区右键 → 菜单三项，粘贴到最近会话得到 `File: …/fw-e2e-selection.md` + 选中文字（无 Range）；PDF 选区得到 `File: …/fw-e2e-selection.pdf` + `Pages: 1` + 文本；代码预览选中第 2 行回归得到 `Range: 2:1-2:17`；纯文本预览同样带 Range；全程 0 console error。`npm test` **148/148**、`npm run check` 全链通过。
- **文档**：需求文档 v0.27（FR-14″、AC-48）、实现记录 v1.45（§43、M28）、DOC-08 更新支持范围、AGENTS、19 语言 README / 详情页 / docs/README 同步。

## 0.13.1 — 2026-12-10

### 修复：固定树后，对话里的网页链接会盖住左侧文件树

- **问题**：DSH 把聊天里的 HTTP(S) 链接当作浏览器标签打开（设置里链接打开方式为「侧栏」时调用 `ctx.sidebarRight.openTab('browser', { params: { url } })`），宿主默认把它放在**当前活动栏**；固定文件树后活动栏通常就是树所在栏，于是网页标签盖住左侧树，看起来像"在菜单树的分栏里打开"。插件此前只接管了工作区文件链接（`dsh-resource://file/…`），没有接管浏览器标签。
- **修复**：`src/client/62-panel.js` 新增 `plainTabOpen(options)`（无 `paneId`/`replaceTab`/`preferNewPane` 才算宿主默认放置）；`src/client/76-registration.js` 新增 `files-workbench: host browser links` 效果——固定态下，把满足默认放置且带 `url` 参数的 `openTab('browser', { params })` 在宿主落笔前重定向到记忆中的预览栏（复用 `ensurePreviewPane` 的 adopt/重新分栏；新分栏带出的空白种子页让位，已打开的预览标签保留）。未固定、显式指定栏位/替换、其它页面类型一律走宿主原逻辑；任何异常静默回退；链接打开方式为「新标签页（系统浏览器）」时不产生浏览器标签，行为不变。
- **验证**：隔离宿主（`DSH_HOME=/tmp/dsh-home-test`，启用 desktop 专属 browser 标签的 e2e profile）+ headless Chrome CDP：固定两栏后把树栏设为活动栏，调用与聊天完全相同的 `ctx.sidebarRight.openTab('browser', { params: { url } })` → 网页标签出现在**右侧预览栏**（`example.com`），左侧 `[data-files-page]` 文件树仍在、未被盖住；再调用一次在预览栏追加第二个标签（`example.org`）；拦截包装标记 `__filesWorkbenchHostRoute` 存在、`openTab` 为自有包装方法；全程 0 console error / exception。
- **文档**：需求文档 v0.26（FR-13″、AC-47），实现记录 v1.44（§42、M27），AGENTS、README / 详情页 / `docs/README.md` 同步。

## 0.13.0 — 2026-12-10

### 新增：单行超过 2 MB 的「分段预览」

- **入口**：宿主文本预览按行分页，单行 > 2 MiB 时返回 `workspace-file/too-large`，空态只显示「单页内容超过 2 MB 上限，无法读取」和宿主的「打开」控件。插件现在在这个空态**同一行右侧**加一个「分段预览」按钮；只在 `too-large` 出现，`not-text`、二进制容器、普通文件都不显示。**触发条件不是文件类型，而是单行字节数**（压缩 JSON、单行 SQL/CSV、base64 等最常见）。
- **打开**：点击后用同一个文件地址、以插件新增的 tab 类型 `files-workbench-large-preview` 替换掉失败的原生预览标签；普通文件点击、对话文件链接、其它插件的打开仍然 100% 走宿主原生预览（`canOpen` 只认显式请求或已经打开的分段标签）。
- **读取**：只调用宿主既有的只读 `remote.workspaceFiles.readBytes(sessionId, path, { range: { offset, length } })`，**不新增 Host 路由、不写文件**。每次窗口 256 KiB；Host 的 `maxBytes` 更小时捕获 `too-large` 减半到最低 16 KiB；一次只允许一个在途请求，翻页/跳转/关标签 abort，20 s 超时；文件版本变化且不在首段时清空历史并从头重读。
- **不卡死**：每段最多 2,000 个显示行（预留长行硬切预算）、每个显示行最多 2,000 code point、单段文本 ≤256 KiB；超长单行被硬切成多个显示行，不把数 MB 文本塞进一个 DOM 节点；只保留当前窗口，不累积整文件；不做语法高亮/搜索/编辑。
- **交互**：头部显示文件名/目录/字节区间/百分比；工具栏有上一段、下一段、从头重读、复制本段、跳到字节（输入 + 跳转/Enter）；顺序翻页绝对行号，跳转后显示段内占位并提示不显示累计行号；非法 UTF-8、NUL、BOM、CRLF、段尾未结束、文件末尾都有就地提示；复制本段复制当前窗口原文。19 语言文案放在独立命名空间 `filesWorkbenchLarge`（26 键 × 19 语言）。
- **视觉统一**：分段入口按钮与宿主空态里的「打开」split button 对齐——同 36px 高、12px 圆角、14px 字号、border-l2 边框、透明底、18px 图标；宿主 slot wrapper 默认 inline `display: contents`，插件用 `:has` + `!important` 只在入口可见时把它改成居中的 flex row，让「打开」与「分段预览」左右并排（10px 间距），入口隐藏时恢复宿主纵向布局。查看器工具栏/输入框改用 `--dsw-radius-sm`（8px），警告用 `--dsw-alias-state-warn-*`，徽标用 `--dsw-alias-state-business-*`，代码字体用 `--ds-font-family-code`，亮/暗主题均由 token 解析，不再硬编码黄/蓝色块。
- **文案优化**：0.12.0 的功能开关「添加到对话」显示名改为「粘贴到对话」（内部 `features.addToChat` 键不变），失败提示同步改为「粘贴到对话失败」；与菜单里两个实际动作「粘贴到新会话 / 粘贴到最近会话」保持一致，避免把开关误读成一次点击动作。
- **功能开关**：「工作区树」菜单的功能开关增至**七个**，新增「分段预览超限文件」（`features.segmentedPreview`，默认开，全局持久化）。关闭后入口消失、普通打开回到宿主原生预览；已打开的分段标签保留。菜单高度估算改为固定 12 行/未固定 10 行，并给菜单加 `maxHeight` 滚动兜底。
- **实现**：新增客户端分节 `13-large-strings.js`（19 语言）、`75-large-model.js`（UTF-8 窗口/行号/硬切/预算纯模型）、`75-large-preview.js`（入口/分段 tab/UI）；`25-store.js` 增加 `segmentedPreview`；`40-icons.js` 增加 `IconSegment`；`50-styles.js` 增加入口与查看器样式；`62-panel.js` 在原位预览去重时按开关过滤分段标签；`70-files-actions.js` 增加第七个开关行；`76-registration.js` 注册入口、tab 类型、tab body 与语言命名空间；`scripts/build-client.mjs` 顺序加入三个分节。宿主 `data-textpreview-failed` / `sidebar.right.tab.document.unpreviewable` 两个渲染契约只读，不改宿主 DOM；宿主升级改名时入口自然消失（不会误开）。
- **参考的主流思路**：VS Code 对大文件关闭 tokenization/限制超长行并提示内存上限；GitHub >1 MB 只给纯文本、>5 MB 只给 raw；CodeMirror 用 line gap/硬切避免超长行撑爆浏览器布局；Monaco 视口渲染。本功能对应为「纯文本降级 + 有界字节窗口 + 硬切长行 + 显式翻页 + 开关」。
- **验证**：`npm test` 146/146（新增 `test/large-model.test.mjs` 12 项、`test/large-strings.test.mjs` 4 项；客户端契约测试更新）；`node --check client.js`、`npm run check` 全链通过。隔离宿主 + headless Chrome/CDP（`DSH_HOME=/tmp/dsh-home-test`，2026-12-10）：2.5 MiB 单行文件 → `too-large` 空态出现分段按钮；点击后首段 132 行 / `0 B – 256 KB` / 10%；下一段 20%、上一段回 1 行；跳转 1 MiB 显示「跳转后不显示累计行号」；复制本段变「已复制」；2.2 MiB 巨行 + 10,000 短行文件的行数保持在 1,974/1,979（≤2,000）并到达「已到文件末尾」；第七个开关关闭后入口消失、重新打开后立即恢复；`not-text`/`.bin` 不出现按钮；刷新后分段标签恢复并自动读取；0 console error。详见 `docs/实现记录.md` §41。
## 0.12.0 — 2026-12-10

### 新增：选中代码的操作菜单与「添加到对话」

- **右键菜单**：在 DSH 原生预览里选中代码/文本后右键，弹出插件贡献的宿主菜单，一级三项：**复制选中内容** / **粘贴到新会话** / **粘贴到最近会话**（无二级子菜单）。菜单图标走宿主的 `contextMenu.icon` 槽位，行顺序、键盘、点外部关闭、Esc 都由宿主菜单负责；只拦截「有非空选区」的右键，未选中时保留宿主默认菜单。没有自绘菜单、没有宿主 DOM 写入。
- **添加到对话**：把 **文件绝对路径 + 选中行列起止（1-based，`14:1-19:1`）+ 代码内容** 作为一条 Markdown 引用插入目标会话的输入框（composer quote chip，摘要显示 `main.go 14:1-19:1`，发送时展开为带围栏的引用块）。**不会自动发送**，只填充草稿。
- **粘贴到新会话 / 粘贴到最近会话**：粘贴到新会话通过 `ctx.uiWorkspace.connectWorkspace(workspaceId)` 创建或复用当前项目的空白会话；粘贴到最近会话取当前项目（同 `cwd`）在 Host 会话列表里最近的一条（通常就是当前会话）。两条路径都会 `ctx.uiWorkspace.openSession(id)` 切到目标会话，再把引用写进它的 composer。
- **预览头部操作组**：原先预览标题栏的「复制路径」按钮聚合为一组，点开宿主共享菜单的三项：**复制路径 / 粘贴到新会话 / 粘贴到最近会话**；有选区时两个会话项带代码内容与行列范围，无选区时只带文件路径。入口位置不变（仍然在宿主 open-in-app 控件左侧、`order: -5`）。
- **功能开关**：「工作区树」菜单新增两个开关（默认全开，全局保存），总数由四个变为六个：**选中右键菜单** 决定插件是否接管预览里的右键（关闭后恢复宿主默认菜单，头部操作组不受影响）；**添加到对话** 决定两个菜单里是否显示「粘贴到新会话 / 粘贴到最近会话」（关闭后右键菜单只剩「复制选中内容」、头部组只剩「复制路径」）。两者独立，点击立即生效、菜单不关闭。
- **多语言**：19 语言新增 8 条菜单文案（复制选中内容 / 粘贴到新会话 / 粘贴到最近会话 / 选中右键菜单 / 预览操作 / 添加到对话失败 / 复制失败），仍放在 `NAV_MENU_STRINGS`（不挤占 `10-i18n.js` 行数预算）。
- **实现**：新增客户端分节 `73-selection-actions.js`；`60-apply.js` 注入 `contextMenus`/`sessions`/`workspaces`/`uiWorkspace` 服务；`70-files-actions.js` 增加两个开关行（`data-files-workbench-toggle-selection-menu` / `-add-to-chat`）与菜单高度估算（固定 11 行 / 未固定 9 行）；`72-preview-actions.js` 移除单独的复制按钮；`76-registration.js` 注册操作组与菜单/图标贡献；`25-store.js` 增加 `selectionMenu` / `addToChat` 默认开，右键监听由 `selectionMenu` 控制。
- **验证**：`npm test` 128/128、`npm run check` 全绿；隔离宿主 + headless Chrome/CDP 端到端实测（2026-12-10）：右键菜单显示三项「复制选中内容 / 粘贴到新会话 / 粘贴到最近会话」；复制选中内容写入剪贴板 = 选中的 6 行代码；头部组菜单显示三项「复制路径 / 粘贴到新会话 / 粘贴到最近会话」，复制路径写入绝对路径；「粘贴到新会话」把选中内容以 `main.go 14:1-19:1` 引用插入新/空白会话的 composer（当前会话从 `session-3c05…` 切到 `session-b8ff…`）；「粘贴到最近会话」插入当前会话 composer；菜单每项各渲染 1 个图标；「工作区树」菜单为六行开关（多出「选中右键菜单」）；关闭「选中右键菜单」后右键不再被拦截（插件菜单 0 个、恢复宿主原生菜单）、头部组仍三项；关闭「添加到对话」后右键菜单只剩「复制选中内容」、头部组只剩「复制路径」；开关状态重载页面后保持（关闭态重载后右键仍走宿主原生菜单）；恢复后三项菜单回来；全程 0 console error。详见 `docs/实现记录.md` §40。

## 0.11.1 — 2026-12-10

> 说明：0.11.1 未单独发布到 npm（registry 上最新仍是 0.11.0），该修复随 0.12.0 一并发布。

### 修复：关闭语言服务对话框后再也找不到安装入口

- **问题**：缺语言服务的扩展名第一次点击会做一次自动配置尝试并弹「缺少语言服务」对话框；关闭对话框后，本次页面会话里再点同一类型只显示轻提示「该文件类型（.ext）没有配置语言服务」，没有任何入口重新打开安装/配置对话框，只能刷新页面重置。
- **修复**：这类轻提示现在带一个「配置语言服务」按钮（`data-files-workbench-nav-action`，`navReopenInstall`）：点击后重新探测一次（**不会自动安装**，只有对话框里的主按钮才会执行安装/一键工具链），并重新打开原来的安装/配置对话框，安装提示与可复制内容都在。原来的「同一扩展名只自动尝试一次、不反复弹窗」防打扰逻辑保持不变。
- **国际化**：19 语言新增 `NAV_INSTALL_STRINGS.configure` 文案（19 份同步，`nav-strings` 契约测试守护）。
- **验证**：`npm test` 128/128、`npm run check` 全链通过（新增 toast action 契约、19 语言 configure 字段契约）。

## 0.11.0 — 2026-12-09

### 新增：预览路径栏一键复制路径

- **功能**：DSH 原生文件预览的路径栏最右侧动作区新增一个「复制路径」图标，位置在宿主「用编辑器打开」按钮（open-in-app）的左边、整个动作组的最左端。单击直接把当前预览文件的**绝对路径**写入剪贴板，完整路径不再需要手动选中或从文件管理器里找。图标在任意预览里都显示，不依赖文件树固定；切换文件、刷新后仍在。
- **反馈**：复制走宿主同款剪贴板实现（优先 `navigator.clipboard.writeText`，不可用时回退到隐藏 textarea + `execCommand`）。成功后按钮变成对勾并显示「已复制路径」，约 1.6 秒后恢复；失败显示「复制路径失败」，不弹窗、不改变预览内容。连续点击以最后一次为准。
- **实现**：`src/client/40-icons.js` 复用宿主精灵 `dsw-icon-copy-outline-regular`；`src/client/72-preview-actions.js` 新增 `CopyPathAction`；`src/client/76-registration.js` 以 `order: -5` 注册到 `sidebar.right.tab.document.actions`（宿主 open-in-app 默认 order 0 在其右侧）。只读槽位 owner prop `absolutePath`，不读文件内容、不拼资源地址、不修改宿主节点。
- **国际化**：19 语言新增 `preview.copyPath` / `preview.copiedPath` / `preview.copyPathFailed`（共 36 键）。
- **验证**：`npm test` **74/74**（新增复制路径契约）；`npm run check` 全链通过。隔离宿主（`DSH_HOME=/tmp/dsh-home-test`，profile `testfw`，端口 63888）+ headless Chrome CDP：动作区顺序为「复制路径 → 用 Xcode 打开 → 更多打开方式 → 后退 → 前进 → 在文件树中定位」；点击后剪贴板探针收到 `/Users/zhangshiping/code/test/clean_system_logs.sh`，按钮显示「已复制路径」+ 对勾，1.8 秒后恢复；无插件相关 console error / exception。
- **文档**：新增 [docs/需求-02-预览路径复制.md](docs/需求-02-预览路径复制.md)（DOC-05）、`docs/实现记录.md` §26 / M25，`docs/README.md`、`AGENTS.md` 同步。

### 新增：菜单里的功能开关（避免与宿主或其它插件冲突）

- **入口**：「工作区树」图标菜单在「显示隐藏文件/目录」与「关于与支持」之间新增一组开关，默认全部开启，勾选即启用：
  - **复制路径按钮**：预览头部右侧的「复制路径」图标（0.11.0 新功能）；
  - **定位图标**：固定态预览头部的「在文件树中定位」瞄准器（0.7.0）；
  - **代码点击跳转**：预览里 ⌘/Ctrl+点击代码符号跳到定义（0.10.0，含悬停下划线、历史、多定义、自动配置语言服务）。
- **目的**：当 DSH 后续原生提供同类能力，或其它插件提供同名按钮/跳转时，用户可以直接在本菜单关掉插件对应实现，避免两个实现同时响应或按钮重复；关掉后插件不再安装对应监听、不再渲染对应按钮，刷新/重启后保持。
- **存储**：开关是**全局偏好**（不分会话），写入现有 `localStorage` 状态键的 `features` 字段（`{ copyPath, locate, navigation }`，默认 `true`）；旧状态没有该字段时按全开处理，互不影响。
- **实现**：`25-store.js` 增加 `FEATURE_NAMES`/默认值/读取/`featureOf`/`setFeature`；`70-files-actions.js` 菜单新增三行 `menuitemcheckbox`（`data-files-workbench-toggle-*`）并更新菜单高度估算；`72-preview-actions.js` 两个头部动作按开关隐藏；`69-nav-io.js` 新增 `installNavigationFeature()` 订阅开关，关闭时移除监听、下划线、选择器与常驻提示，重新打开时重新探测/挂载；`12-nav-strings.js` 附 19 语言菜单文案（放在通用词典外币，避免 `10-i18n.js` 超出 800 行预算）。
- **验证**：`npm test` **76/76**、`npm run check` 全链通过；新增开关契约测试（三行探针、默认值、导航开关订阅、两个头部动作的隐藏判断）与 19 语言菜单文案契约。

### 新增：软链接文件跟随目标预览

- **问题**：DSH 原生文件预览的 `file` 资源会拒绝"最终路径是符号链接"的文件，所以工作区里的软链接（例如 `hyperf-admin/docker-compose.yml -> .docker/docker-compose-local.yml`、`server/.env -> ../.env`）点开无法预览。
- **修复**：Host half 新增只读 `POST /files-workbench/resolve`（`lstat`/`readlink`/`realpath`），客户端在打开前把软链接解析成真实目标路径，再交给原生预览读取；固定态的树点击拦截与宿主入口的纯文件打开（对话链接等）都走这条链路。只解析路径，不读文件内容、不改宿主权限；目标在工作区外时仍可预览。
- **悬空链接**：解析失败时不打开空预览，提示「软链接目标不存在：{target}」（19 语言）。
- **菜单开关**：功能开关组新增「打开软链接目标」（默认开，全局保存）；关闭后恢复宿主原行为。
- **取舍**：预览标签标题与「复制路径」会显示/复制解析后的目标路径（真实文件），而不是软链接路径。
- **验证**：`npm test` **82/82**（新增 `test/paths.test.mjs`：普通文件、有效软链接、悬空链接、非法/不存在路径、路由方法）；`npm run check` 全链通过；对 `hyperf-admin/docker-compose.yml` 实测解析到 `.../.docker/docker-compose-local.yml`。

### 优化：定义跳转遵循预览模式（新标签 / 原位替换）

- **变化**：之前 ⌘/Ctrl+点击跳转**总是原位让位**（跨文件替换当前标签）。现在按菜单里的预览方式决定：**新标签预览**模式下跨文件跳转在预览栏新开一个标签；**原位预览**模式下替换当前标签；`⇧`+点击始终强制新标签；同文件跳转只滚动定位、不换标签。
- **实现**：`src/client/69-nav-io.js` 的 `navCommit()` 读取 `previewModeOf(sessionKey(...))` 决定 `openResource` 方式（`paneId` 新标签 vs `replaceTab`），开新标签前仍写 `routedAt` 防原生预览路由重复搬运；历史回退/前进维持"替换当前标签"不变。
- **验证**：`npm test` 增加"跳转遵循预览模式"的契约断言；`npm run check` 全链通过（客户端改动，刷新页面即可生效）。

### 体验：查询等待可取消 + 明确 Vue 限制

- **等待可见**：定义查询超过约 1 秒后，提示会变成常驻状态并**每秒刷新已等待秒数**（「正在查询定义…已等待 Ns」），旁边有「取消」按钮；取消立即中止请求并提示「已取消查询」，不再让人对着不动的提示猜是不是 bug。
- **超时有解释**：等待超过上限后显示「查询超时（Ns）：语言服务器未响应」，而不是笼统的「跳转失败」；所有失败分支都会先清掉等待提示。
- **Vue 支持：固定 Volar 1.8.27**：Volar 3.x 的独立 `vue-language-server` 把 TypeScript 工作通过 `tsserver/request` 委托给编辑器客户端（VS Code 扩展负责起 tsserver 并回 `tsserver/response`），DSH 的通用通道无法完成定义查询（实测 `projectInfo` 桥接可通、定义仍为空）。插件改为自动检测并切换兼容版本 `@vue/language-server@1.8.27`（Volar 1.x 在进程内跑 TypeScript，标准 stdio 即可返回定义）：点击 `.vue` 时若检测到 3.x 或未安装，弹出安装对话框（包名带版本），一键安装后提示完全重启 DSH；重启后 `.vue` 定义跳转可用。
- **提示卡片细节**：Vue/超时等长提示带 × 关闭图标（卡片右上角）、12 秒后自动消失；此前误用常驻提示会一直挂在界面上。
- **模板组件跳转**：Volar 1.x 对 `<script setup>` 里的脚本符号返回定义，但对 `<template>` 里的组件标签返回空。Host 半新增回退：用**项目自己的官方 `vue/compiler-sfc` 解析模板**找到光标下的标签与对应 `import`，再让语言服务解析该 import 的定义。实测用户文件 `client/web/src/pages/admin/admins/edit.vue`：模板 `<AdminDetail>` → `detail.vue`、`<CrudForm>` → `CrudForm.vue`、`<CrudFormGroupCard>` → `CrudFormGroupCard.vue`，脚本 import 也正常。
- **冷启动与无配置 JS 的点击跳转加固**：profile 的 TypeScript 服务在**每个新工作区根的第一次查询**会返回"本文件 import 行"的冷启动答案（实测第二次才正确）；此前重试只做一次且用字符串比较 URI，macOS 的 `/tmp`↔`/private/tmp` 会让重试失效。现在按 `realpath` 比较、空答案/冷答案最多做 3 轮退避重试；若仍无解（例如没有 tsconfig/jsconfig 的普通 `.js`，TypeScript 会一直返回 import 绑定），用**相对导入回退**：读取点击处的标识符与 `import … from './x'`，按 TS/Vue 的扩展名与 `index.*` 规则解析到真实文件并返回，不猜测 `@/` 别名。
- **实测**：用 Volar 1.8.27 走插件自身 provider + 真实 Host 路由，`App.vue` 的 `greet` → `lib.ts:1`（734ms）；模板组件回退见上；无 jsconfig 的 JS fixture 与首次冷启动 TS fixture 均返回正确目标；`npm test` **94/94**。
- **旧 Host 检测**：Host 状态路由新增 `hostRevision`；客户端检测到运行中的 Host 半是旧版本时，会弹出「跳转功能已更新：请完全退出并重开 DSH」提示（一次），避免把"没重启"误判成跳转仍失败。
- **React / JSX 验证**：`.tsx`、`.jsx` 由 TypeScript 语言服务处理；实测 `App.tsx`/`App.jsx` 里 `<Button />` 与 `import { Button }` 均跳到 `Button.tsx`/`Button.jsx`；`npm run verify:languages` 覆盖到 **6 个用例 PASS**（Python/TS/JS/PHP/React TSX/React JSX）。
- **HTML 里的 class/id 跳 CSS**：Vue SFC 内 `class="x"` → `<style>` 的 `.x` 由 Volar 直接支持（已实测）；独立 `.html` 新增回退：点击 `class`/`id` 里的 token，按文档的 `<link rel="stylesheet">` 与内联 `<style>` 查找对应选择器并跳转（支持多 class、连字符 class、id），不需要语言服务器。支持预处理器：`.scss`/`.less`（花括号语法、嵌套选择器）、缩进式 `.sass` 与 Stylus `.styl` 选择器行；会递归跟随 `@use`/`@forward`/`@import` 到 partial（深度 4，如 `_buttons.scss`）；Vue SFC `<style lang="scss|less|sass">` 的 class 跳转由 Volar 原生支持（已逐项实测）。限制：只覆盖该文档引用的样式表（不做全工作区 CSS 索引）；HTML 若链接的是编译后的 `.css`，会跳到编译文件而非 SCSS/LESS 源码；动态 `:class`、CSS Modules、Tailwind 工具类等没有本地选择器时显示"未找到定义"。
- **HTML 里的文件引用也能跳**：点击 `<link href="...">` / `<script src="...">` / `<a href="...">` 里的文件路径，直接打开目标文件（相对路径；`#fragment`/`?query` 自动剥离；http(s)/`data:`/图片等非代码引用不响应）；在 `.css/.scss/.sass/.less/.styl` 预览里点击 `@use`/`@forward`/`@import` 的模块路径，打开被引用的文件（partial `_x.scss` 与 `index` 规则同 class 跳转）。Host 半 `host/html-css.js` 新增 `findHtmlFileReference`/`findStyleImportTarget`/`isStyleFile`，`host/lsp-route.js` 的 HTML 分支先 class/id 再文件引用、并新增样式文件分支（无需语言服务器、不弹安装框），`hostRevision` 升到 4。验证：真实 Host 路由 6 项 PASS（`advanced.html` 的 `href="advanced.scss"` → `advanced.scss`、`class="hero"` → `advanced.scss:3`、`class="btn"` → `_buttons.scss`、`class="card"` → `styles.css:7`、`advanced.scss` 的 `@use "partials/buttons"` → `_buttons.scss`、`styles.css` href → `styles.css`）；`npm test` **126/126**。
- **一键工具链自动引导（Go / Rust / C#）**：系统语言服务器的安装按钮现在会先补齐工具链，而不是只执行命令：
  - Go：从 go.dev 官方索引取 `go1.23.6`（按平台）下载并校验 SHA-256，解压到 `~/.dsh/toolchains/go`，安装 `gopls@v0.18.1`；
  - Rust：下载官方 rustup-init（校验 SHA-256），以 `CARGO_HOME/RUSTUP_HOME` 装到 `~/.dsh/toolchains`，再 `rustup component add rust-analyzer`；
  - C#：用微软官方 `dotnet-install.sh` 把 .NET 8 装到 `~/.dsh/toolchains/dotnet`，再 `dotnet tool install csharp-ls`。
  全部写入 `~/.dsh/toolchains/bin/*-dsh` 包装脚本（固定 PATH/GOPATH/CARGO_HOME/DOTNET_ROOT），注册 provider 并持久化到 profile；**不需要 sudo、不改系统、不改仓库**。客户端安装等待上限提到 15 分钟。
  - 不支持自动工具链的情况（Ruby 需 Ruby>=3.0、Windows 平台、网络/权限失败）仍回退到带命令的复制指引。
- **旧 Host 检测跟进**：Host 半的跳转/安装行为有变，`hostRevision` 由 2 升到 3；页面刷新后如果 DSH 核心仍是旧进程（Host 半只在启动时加载），第一次点击跳转会提示「跳转功能已更新：请完全退出并重开 DSH」，不会静默地把新按钮当无效。
- **工具链引导的真实端到端验证与四处修复（2026-12-10）**：
  - Rust：真实联网安装耗时 **6.05 分钟**（Rust 1.100.1 stable + rust-analyzer 组件）。修复：rustup 按 `argv[0]` 分派，安装器下载物必须以 **`rustup-init`** 命名，此前用临时文件名会报 `unknown proxy name`；额外安装 `rust-src` 组件，否则 rust-analyzer 报 "can't load standard library"，`std` 定义不可用。装好后首次点击 `.rs` **1.8s** 跳到 `greeter.rs:19`。
  - C#：真实联网安装耗时 **23s**（.NET 8 SDK 210MB + csharp-ls）。修复：① NuGet 上最新 csharp-ls（0.29）的目标框架是 `tools/net11.0`，用 .NET 8 SDK 安装会报误导性的「找不到 DotnetToolSettings.xml」，改为固定 **`csharp-ls@0.14.0`** + .NET 8 SDK；② dotnet CLI 的 first-run 状态和 NuGet 缓存默认写 `~/.dotnet`/`~/.nuget`，改为 `DOTNET_CLI_HOME`/`NUGET_PACKAGES` 指向 `~/.dsh/toolchains/{dotnet-cli-home,nuget-packages}`，不弄脏用户目录。装好后 `Program.cs` 的 `Greeter` → `Greeter.cs:8`（2.1s）。
  - 冷启动重试：provider 的首次定义查询遇到 `-32801 content modified`（rust-analyzer 工作区尚未加载完）或空结果时，在首次成功前最多重试 6 次（250ms 递增退避）；此前第一次点 `.rs` 会直接显示「未找到定义」。
  - 安装对话框在「正在安装」期间显示已等待秒数（每秒刷新），工具链下载要几分钟时不会看起来像卡死；× 按钮随时可关，安装继续在 Host 后台完成。
  - 测试工程：新增 `rust-nav-demo`、`csharp-nav-demo` 并更新 `go-nav-demo` 的一键安装说明，装完可立即点符号验证。`npm test` **122/122**（新增 Rust basename/rust-src、C# 版本固定与 CLI home、provider 冷启动重试与真实错误不重试共 4 组回归）。
- **系统语言服务器支持"一键执行安装命令"**：安装对话框对 gopls/rust-analyzer/csharp-ls/ruby-lsp 增加了主按钮（原为只可复制）：点击后由 Host 以**无 shell 的精确 argv** 执行 `server-catalog.manualInstall.command`，捕获输出；成功后重新探测并注册 provider，失败则保留可复制指引与输出。**后续（见上一条）主按钮改为先自动补齐工具链**（Go/Rust/.NET 装进 `~/.dsh/toolchains`，仍不 sudo、不改系统）：工具链完整后直接执行安装命令；Ruby（需 Ruby>=3.0）、Windows、下载/校验失败时才回退到带命令的复制指引，这是有意的权限边界。
- **安装目录自动发现**：一键安装把 gopls 等装到 `~/go/bin`、`~/.cargo/bin`、`~/.dotnet/tools`、gem user bin 时，即使运行中的 DSH 进程 PATH 尚未包含这些目录，探测也能找到绝对路径，无需立即重启。
- **Go 真实链路验证**：临时安装 Go 1.23.6 + `gopls@v0.18.1`（`/tmp`，验证后已清理），插件 catalog 识别 `gopls serve`，真实 Host 路由查询 `greeter.New()` → `greeter/greeter.go:13`（首次 3.19s 模块加载）。provider 的 `initialize` 现在带 `workspaceFolders` 与 workspace-folder 通知（gopls 建 view 需要；其它服务器无副作用）；gopls 子进程需要 Go 工具链在 PATH。
- **非 npm 语言服务的安装流程修正（Go / Rust / C# / Ruby）**：这些服务器是系统二进制（gopls、rust-analyzer、csharp-ls、ruby-lsp），此前"一键安装"会执行无意义/失败的 npm 安装并进入死胡同。现在 `server-catalog` 为它们声明 `manualInstall`（含精确命令与工具链要求），Host setup 返回 `needs-manual-install`，客户端弹出**可复制的 AI 指引**（含具体命令，如 `go install golang.org/x/tools/gopls@latest`），不再盲目 npm 安装。
- **安装失败不再死路**：npm 语言（如 Java 的 `dsh-lsp-java`）一键安装失败/缺少 npm 时，setup 返回 `install-failed`/`install-unavailable` 并带上 `npm install -g <pkg>` 命令；客户端把对话框切换到**复制模式**，保留错误状态和可复制指引，权限/网络问题可交给终端或 AI 助手处理。
- **关于"一直提示索引"**：该提示只在**语言服务已存在、首次查询大项目**时出现（带已等待秒数与取消按钮）；缺少语言服务时不会显示索引提示，而是弹出安装/手动指引。
- **端到端 UI 实测（真实点击）**：隔离宿主（desktop 同构 profile）+ headless Chrome CDP，真实 `⌘+点击` 预览代码：TS 函数 `add` → 新标签 `math.ts` ✅；无 jsconfig 的 JS `greet` → `lib.js` ✅；Vue 模板 `<Hello>` → `Hello.vue` ✅；PHP `Greeter` → `Greeter.php` ✅；Vue 模板表达式 `message` 同文件定位无报错，悬停下划线正常。
- **实现**：`69-nav-io.js` 增加 `navActiveQuery`/`navCancelQuery`、等待计时器、超时/Vue 分支；`navRequestQuery` 支持外部 `AbortSignal` 与超时；`71-nav-ui.js` 的 Toast 增加取消按钮；`12-nav-strings.js` 增补 `waiting/cancel/cancelled/timeout/vueUnsupported` 19 语言文案；`65-nav-model.js` 新增 `NAV_VUE_TIMEOUT`。
- **验证**：`npm test` **82/82**、`npm run check` 全链通过；Volar 实测记录见 `docs/实现记录.md` §30（initialize 200–300ms，definition 240s+ 无响应）。

### 验证与修复：主流语言定义跳转实测

- **实测**（真实语言服务器 + 真实 Host 路由，`npm run verify:languages`）：PHP ✅、TypeScript ✅、JavaScript ✅、Python ✅（各自跨文件定义定位正确，冷启动 0.3–0.6s）；Java / Go / Rust / C# / Ruby 本机**缺服务器或工具链**，点击会弹安装引导（后续条目的「一键工具链自动引导」把 Go/Rust/C# 的这步也变成点按钮自动完成，Ruby 仍回退复制命令）；Vue 为协议限制（见上）。
- **修复：TypeScript / JavaScript 冷启动返回错误位置**。profile 里的 `dsh-lsp-stdio` 在 tsserver 尚未初始化完成时就会回答第一次查询，跨文件定义会变成"本文件 import 行"的位置。现在 Host 路由对 TypeScript 系扩展名**每个工作区首次查询做一次暖机重试**（仅当结果看起来是冷启动答案时：唯一位置在请求文件内且行号在点击位置之前），重试后返回真实定义；后续查询不再重试。实测冷启动答案 `main.ts:1` → 暖机后 `math.ts:1`。
- **修复：插件自带 stdio provider 的初始化与语言 ID**。provider 现在声明 `window.workDoneProgress`、跟踪 `$/progress`，首次查询等待初始化进度结束再提问（避免 tsserver 把请求路由到语法服务器）；同时在 Host 请求未携带 `languageId` 时按扩展名映射推导（`languageIdFor`），否则 `didOpen` 缺少语言 ID 也会让 TS 服务器退化。
- **验证入口**：新增 `scripts/verify-languages.mjs` 与 `npm run verify:languages`（临时项目 + 真实服务器 + 真实路由，输出 PASS/FAIL 与扩展名探测表）。`npm test` **85/85**、`npm run check` 全链通过。

## 0.10.0 — 2026-12-09

### 新增：预览里 ⌘/Ctrl+点击代码符号跳到定义

- **功能**：在 DSH 原生文件预览里读代码时，按住平台修饰键（macOS `⌘`，Windows / Linux `Ctrl`）点击函数名、类名、方法名或组件名，跳到它的定义：同文件滚动到定义行并闪烁；跨文件时在预览分栏里原位打开目标文件并定位。⇧（Shift）+ 点击可保留当前文件、另开一个标签。原生菜单、文件树、预览渲染全部不变——插件仍然不新增页面、不自绘预览、不读取文件内容。
- **语言**：插件本身与语言无关，能否跳转由 profile 的 `@deepseek-ai/dsh-lsp` + `@deepseek-ai/dsh-lsp-stdio` 决定；PHP（`dsh-lsp-php`）、Java（`dsh-lsp-java`）、TypeScript / JavaScript（`typescript-language-server`）、Vue（`@vue/language-server`）以及任意 stdio LSP 服务器都走同一条链路。没有语言服务时功能完全静默，预览行为不受影响。
- **交互（对照主流编辑器）**：修饰键悬停在标识符上时给该词画下划线并切换手型光标；查询期间预览顶部显示细进度条；没有定义 / 没有语言服务 / 失败时用 3 秒轻提示说明。多定义（接口实现、`vendor` 或 `node_modules` 副本）弹出选择列表，↑↓/Enter/Esc 可选，不静默取第一个。每个预览栏维护一条内存历史（最多 50 条），预览标题栏新增 `← / →`，可回到跳转前的位置，历史不落磁盘。
- **实现**：`index.js` 从空 Host half 变成一条只读桥：`ctx.inject(['webServer'])` 懒注入，注册 `GET /files-workbench/lsp/status` 与 `POST /files-workbench/lsp`；后者用 `ctx.get('sessions')` 取会话 `cwd` 做工作区校验，用 `ctx.get('lsp').query({ operation: 'goToDefinition' })` 查询，返回绝对路径 + 1-based 行。Web 载体缺失的 profile 照常加载插件，只是不注册路由。客户端新增 4 个分节（`65-nav-model` 纯规则、`67-nav-dom` 只读预览 DOM 与命中、`69-nav-io` 请求/导航/历史、`71-nav-ui` 历史按钮与浮层），每节 ≤ 400 行；跳转只用宿主公开的 `ctx.sidebarRight.openResource`——跨文件用 `replaceTab` 让被点击的标签原位让位，目标已打开则宿主自动聚焦，`params.line` 交给宿主完成滚动与高亮。
- **缺语言服务时自动配置，点完即用**：`LSP_UNAVAILABLE`/`lsp-unavailable` 时插件自己完成配置——Host 半按扩展名在已知服务器目录里探测（pyright / typescript-language-server / @vue/language-server / dsh-lsp-php / dsh-lsp-java / gopls / rust-analyzer / csharp-ls / ruby-lsp），找到就**在运行时向 `ctx.lsp` 注册一个本插件自带的最小 stdio provider**（`host/stdio-provider.js`，不依赖导入 profile 里的其它包），当前会话**无需重启即可跳转**；同时把同一份服务器配置合并进 profile 的 `cordis.patch.yml`（专用 `lsp-stdio-auto` 行 + 标记块，改前自动备份 `.files-workbench-auto.bak`），下次启动继续生效。没有装服务器的语言（如 Vue）先弹对话框，点「一键安装并启用」后自动 `npm install -g`、重新探测、注册并持久化；npm 不可用或安装失败时，才退回「复制安装提示交给 AI 助手」的手动路径。自动探测/注册/持久化全部在插件 Host 半完成，用户只做了"点一下符号"这一个动作。
- **修复：预览工作区外的文件时一律"跳转失败"**：之前查询路由要求文件必须落在会话 `cwd` 内，而宿主预览本身允许打开工作区外文件（例如在 `/Users/zhangshiping/code/test` 的会话里打开 `/Users/zhangshiping/code/hyperf-admin/.../PasskeyController.php`），于是返回 `path-outside-workspace`，客户端显示成笼统的"跳转失败"。现在查询根不再强制会话 cwd：文件在会话 cwd 内时**优先用 cwd 内更近的项目根**（如 monorepo 里的 `server/composer.json`，索引小得多），否则从文件所在目录**向上探测项目标记**（`composer.json` / `package.json` / `tsconfig.json` / `pyproject.toml` / `go.mod` / `Cargo.toml` / `.git` 等，最多 12 层），回退到文件所在目录；查询超时提到 60s，超过 1.2s 时显示"正在查询定义（大项目首次会建索引）"的常驻提示。实测 hyperf-admin（37,863 个 PHP 文件）首次定义查询约 8.6s 返回 `CrudController.php` 正确位置。
- **失败提示仍按原因区分**：语言服务未挂载、该文件类型没有服务器、会话无工作区、服务器启动失败文案不同；Console 仍输出 `files-workbench: navigation failed`（code + filePath）。19 语言文案与安装提示放在独立分节 `12-nav-strings.js`，不占用通用词典的行数预算；Host 半的 `GET /files-workbench/lsp/status` 回报本机 `docs/语言服务.md` 绝对路径。
- **降级与提示**：没有 Host 路由（旧版本）、没有 `ctx.lsp`、扩展名没有 provider、超时或没有定义，都只是静默或一条提示，不改变页面状态；宿主预览 DOM 契约探测失败时整功能不安装监听。**提示按原因区分**：语言服务未挂载、该文件类型没有配置服务器（提示里带扩展名，如「该文件类型（.vue）没有配置语言服务」）、会话无工作区、服务器启动/查询失败，四种情况文案不同；失败同时向浏览器 Console 打一条 `files-workbench: navigation failed`（含 code 与 filePath）便于排查。各语言 `lsp-stdio` 配置模板与错误码对照见新增的 `docs/语言服务.md`。
- **验证**：`npm test` **73/73**（`nav-model` 11 项纯规则、`host-route` 11 项契约、`server-catalog` 8 项探测/启动、`auto-setup` 10 项自动配置流程、`nav-strings` 2 项 19 语言文案契约、客户端契约）；`npm run check` 全链通过（构建新鲜度、19 语言键集、语言切换、市场索引）。隔离宿主验证：`POST /files-workbench/lsp/setup {"extension":".py"}` 返回 `ready` 且把配置写入副本 profile（command 为 DSH 自带 node），二次调用幂等返回 `already-served`，`.md` 返回 `unsupported`；插件自带 provider 直接对接 pyright 的 definition 查询返回正确位置。真实宿主冒烟通过：隔离 profile 下 `/files-workbench/lsp/status` 返回 200、错误分支 405/400/200 符合预期；headless Chrome 加载页面无 console 错误且页面内 fetch 可达（Web 形态）。完整 UI 实测（含 PHP / TypeScript / Vue、macOS 与 Windows 修饰键、Desktop 形态）待真机验收。
- **文档**：新增 `docs/需求-01-预览代码点击跳转.md`（DOC-01），`docs/README.md`、`README.md`、`docs/DETAIL.zh.md` / `DETAIL.en.md`、`AGENTS.md` 同步；`docs/需求文档.md` 不动（增量需求独立成文）。

## 0.9.0 — 2026-12-09

### 新增：菜单里「显示隐藏文件/目录」

- **功能**：原生文件页标题栏「工作区树」图标菜单新增一行「显示隐藏文件/目录」（`role="menuitemcheckbox"`，勾选表示当前显示隐藏项），固定与未固定时都在；勾选后固定树里立即出现 `.trae`、`.DS_Store` 之类的隐藏文件与目录，取消勾选立即隐藏。设置属于**工作区**（同一工作区的会话共享），刷新/重启后保持。
- **实现（转发宿主开关，不复制状态）**：隐藏项是宿主树自己的过滤（`workspaceEntries(levels, showHidden)`），开关是宿主搜索栏里的眼睛按钮 `[data-files-show-hidden]`，选择存在宿主的 `dsh.sidebar-files.workspace-search.v1` 里。插件菜单行**转发**这一次点击：搜索栏未展开时先点开、按下眼睛、再收起（同一任务内完成，不留可见中间态），因此树、宿主眼睛按钮与菜单行三者永远不会不一致。菜单打开时按宿主眼睛的 `aria-pressed` 读当前值；搜索栏收起（眼睛不在 DOM）时按宿主存的该工作区偏好读，刷新后仍正确。
- **降级**：宿主没有这个开关（更老版本），或搜索栏已展开却没有开关时，点菜单行不改变任何状态，也不报错。
- **验证**：隔离宿主（`DSH_HOME=/tmp/dsh-home-test`，profile `testfw`，端口 63888）+ headless Chrome CDP：默认 `.fwe2e-hidden-file` / `.fwe2e-hidden-dir` 不在树中；点菜单行后两行出现（树行 24→29、`hiddenRows` 0→2），搜索栏保持收起（`aria-expanded=false`、眼睛不在 DOM），宿主偏好写为 `showHidden:true`，菜单行 `aria-checked` 变 `true`；再点一次全部还原；搜索栏已展开时切换后栏保持展开、眼睛 `aria-pressed` 同步翻转；刷新后勾选态从宿主偏好恢复（菜单行 `checked=true`，树仍显示隐藏项）；未固定时菜单为「固定 + 显示隐藏文件/目录 + 关于与支持」3 行；全程 `problems: []`。`npm test` **27/27**、`npm run check` 全链通过。
- **文档**：`docs/需求文档.md` 升 v0.24（FR-12″、AC-46），`docs/实现记录.md` 升 v1.23（§24、M24），19 语言 README / 详情页 / `docs/README.md` / `AGENTS.md` 同步。

## 0.8.6 — 2026-12-09

### 优化：固定后从对话点文件链接直接进预览栏，不再闪

- **问题**：聊天里的文件链接由宿主插件调用 `ctx.sidebarRight.openResource(address)`（默认 placement，不带 `paneId`）打开。宿主先把它落到当前活动栏（固定树栏），插件的 `openTabs` 观察器随后才发现并「关闭 + 在预览栏重开」，于是用户看到文件先在左边闪一下再跳到右边；只有一栏时还要先拆栏，闪动更明显。
- **修复（根因接管）**：`src/client/76-registration.js` 新增 `files-workbench: host file opens` 效果，在当前会话已固定时包一层 `ctx.sidebarRight.openResource`——凡是「纯文件地址 + 默认 placement」的打开（`plainSidebarOpen`：无 `paneId`/`replaceTab`/`preferNewPane`/`destination`），在宿主落笔前直接转给插件自己的 `openInPreviewPane`：已有预览栏就开在该栏，只有一栏就当场拆栏再开；参数（如行号 `params.line`）原样透传。清理时恢复原方法（若别人又包过则不动）。
- **兼容**：未固定、非文件地址、或调用方显式指定 placement 时完全走宿主原逻辑；树栏点击路径不变。
- **验证**：隔离宿主 + headless Chrome CDP 三个场景——已两栏调用 plain open：新标签只出现在预览栏（树栏 tab 数不变、零新增记录）；合并回单栏后调用：原地拆出新栏并把标签直接开在新栏（记录里两个 tab 都只出现在新栏，旧栏无追加）；带 `{line:1200}` / `{line:10}` 打开长文件时预览滚动位置分别为 36553 / 339，说明行号参数透传成功；全程 `problems: []`。`npm test` **26/26**、`npm run check` 全链通过。
- **文档**：`docs/需求文档.md` 升 v0.23（AC-45），`docs/实现记录.md` 升 v1.22（§23、M23），README / 详情页 / `docs/README.md` 同步。

## 0.8.5 — 2026-12-09

### 修复：重启后分栏宽度回落成 50/50（宿主恢复的旧预览栏 id 未校验）

- **原因**：桌面重启时宿主把右栏两栏布局持久化恢复（`dsh.sidebar-right.v1.<sessionId>`，尺寸可能就是上次的 50/50），但插件状态里记住的 `previews[<sessionId>].paneId` 是上一次运行遗留的 id。旧逻辑见到 `paneId` 已存在就直接信任：既不校验那一栏是否还画在 DOM 里，也不走 `adoptPreviewPane` / `restoreSplitRatioLater`。结果点击文件时 `openResource(..., { paneId })` 落到不存在的栏 → 抛错 → 再尝试 `split()`（已两栏）失败 → 回退宿主原生行为；宽度永远停在宿主持久化的 50/50。
- **修复**：新增 `rememberedPreviewPane(key)`（`src/client/62-panel.js`）——只有宿主仍画出该栏、且该栏不是文件树栏时才认为记忆有效。`ensurePreviewPane` / `ensurePreviewPaneLater` / `routePreview` / `openInPreviewPane` 在采用或打开前先校验，失效时清掉旧指针再 adopt 或重新拆栏；每次打开文件与聚焦已开标签后都会重放记忆比例。`src/client/63-ratio.js` 新增 `splitAroundTree(tree)` 兜底：即使旧 pane id 失效，只要 DOM 里存在包含文件树的二格分栏，仍能测量与恢复宽度。
- **启动即恢复**：`src/client/76-registration.js` 新增 `files-workbench: restored split width` 效果，订阅 `sidebarRight.mounted` / `openTabs`，侧栏一画出文件树就 adopt 已恢复的预览栏并重放 `ratios`（100ms 重试，最多 80 次），不需要等用户点击。
- **验证**：隔离宿主 + headless Chrome CDP 复现桌面场景——拖到 27.6% → 把插件状态 `previews[*].paneId` 改成不存在的 `pane999`、宿主布局 `sizes` 改成 `[0.5, 0.5]` → 刷新：首个两栏采样帧就是 `0.276`（看不到 50/50），`previews` 自动纠正为真实 `pane4`，恢复期间合成拖动手势恰好 1 次，随后点击文件仍为 `0.276`，`problems: []`。`npm test` **25/25**、`npm run check` 全链通过。

## 0.8.4 — 2026-12-09

### 插件详情页补上「安装」与「平台」说明

- 19 种语言的插件详情页新增 **安装** 章节（插件市场 / CLI / 本地目录 / 重启或刷新生效），解决详情页看完功能却不知道如何安装的问题。
- 详情页兼容性章节新增 **平台** 说明：macOS / Windows / Linux 上只要有 DSH 即可使用；插件是纯客户端 JavaScript，无原生模块、无操作系统相关代码、无额外运行时依赖（快捷键 ⌘ / Ctrl）。
- README 元信息补上平台标识，`package.json` keywords 增加 `macos` / `windows` / `linux` / `cross-platform`，便于市场搜索。
- **分栏宽度恢复不再抖动**：0.8.3 会先画 50/50 的两栏，再在 80ms / 240ms 后跳回记忆比例；0.8.4 改为在分隔条插入 DOM 时立刻恢复（MutationObserver，赶在浏览器绘制该帧之前），最多再校正 2 帧——用户只看到最终比例，没有中间跳动。重载后采用宿主已恢复的两栏时也会恢复记忆比例。
- 详情页「安装」章节同时写明 Windows / Linux 的重启（退出重开）与刷新（`Ctrl+R`）方式。

## 0.8.3 — 2026-12-08

### 记住用户拖过的分栏宽度，重拆时恢复

- **分栏宽度记忆**：拖动「工作区文件」树 / 预览两栏之间的分隔条后，宽度比例按会话写入插件状态（`ratios[<sessionId>]`，限制在 16%–84%，只有与 50% 相差超过 0.5% 才保存）；当预览栏被关闭/合并回单栏、之后再点文件重新分栏时，自动恢复用户设置的比例，不再回到 50/50。
- **实现**：新增 `src/client/63-ratio.js`（第 18 个分节，`build-client` 自动纳入；`test/source.test.mjs` 守护分节顺序与行数）：量宿主两栏 DOM 宽度得到树栏占比；重新拆栏后对宿主分隔条派发一次合成 pointer 拖动手势（临时把 `Element.prototype.setPointerCapture`/`releasePointerCapture` 置为 noop，手势期间 `restoringSplit` 守卫避免过渡态被记录），无法拖动时静默回退默认比例。`client.js` 组装后 2098 行。
- **测试**：`node --test` **23/23** 通过，新增分栏比例契约断言（记忆/恢复/守卫/边界常量）；`npm run check` 全链通过。
- **验证**：隔离宿主（`DSH_HOME=/tmp/dsh-home-test`，profile `testfw`，端口 63888）+ headless Chrome CDP——真鼠标拖到 68%（tree 514 / preview 242）→ 关闭预览栏全部标签合并回单栏 → 再点文件，约 120ms 后新两栏为 `0.68fr / 0.32fr`（树在左 514），插件状态 `ratios=0.68` 保持，`problems: []`（无 console error/exception）。
- **文档**：`docs/需求文档.md` 升 v0.20（AC-42/AC-43），`docs/实现记录.md` 升 v1.19（§20、M20），`docs/README.md` 状态同步；`AGENTS.md` 补充分栏比例行为。

## 0.8.2 — 2026-12-08

### 菜单定为四项（固定 / 新标签预览 / 原位预览 / 关于与支持）+ 固定状态可见 + 代码拆分

- **菜单形态**：原生「文件」页标题栏仍只占一个「工作区树」图标；点开后依次是 **① 固定 / 取消固定**、**② 新标签预览**、**③ 原位预览**（②③ 用 `menuitemcheckbox` 勾选当前模式，仅固定时出现）、**分隔线**、**④ 关于与支持**。此前的「捐赠 / 预览方式」混排不再使用。
- **交互**：点任一菜单项只执行对应动作，**菜单不自动关闭**——可以连续切换固定/模式；仍由点页面其它位置、Esc、滚动或缩放关闭。入口 `aria-haspopup="menu"`/`aria-expanded`，菜单 `role="menu"`，锚定按钮右下、空间不足自动上翻。
- **原生按钮零改动**：路径、刷新、搜索、VS Code 分栏菜单、Open in Finder、More ways to open 全部保留，插件只在 actions list（`order: -10`）追加一个按钮。
- **代码拆分**：`client.js`（1883 行）拆成 `src/client/` 的 17 个有序分节（最大 618 行），由 `scripts/build-client.mjs` 组装回宿主要求的单文件入口；`build-i18n` 改为生成 `src/client/10-i18n.js`。新增 `test/source.test.mjs` 守护「每分节 ≤800 行 / 组装结果与提交一致」，`package.json` 新增 `build` 与 `check:client`。拆分顺手复用：`sessionKey`、`safeClose`、`probeAttrs`、`MODE_ROWS`、`HOVER_RULES`/`installActionStyles`、`FILE_PREFIX`（详见 [实现记录 §16](./docs/实现记录.md)）。
- **固定状态可见**：菜单「固定」行改用稳定标签，右侧显示当前状态「已固定 / 未固定」（不再靠「固定 / 取消固定」动词反推）；入口图标在固定时右下角带小圆点，菜单未打开也能看出状态。19 语言新增 `menu.pin` / `menu.pinned` / `menu.unpinned` 三键（共 32 键），测试扩至 23 项。
- **重载后固定仍然生效（修复）**：宿主把右栏两栏布局持久化在 `dsh.sidebar-right.v1.<sessionId>`，重载后两栏已经恢复，但本插件内存里的「预览栏」映射是空的；此时侧栏已达两栏上限、`split()` 返回 `undefined`，旧的点击路径因此回退到宿主原生行为——看起来和「没固定」一样。现在点击文件前会先辨认宿主已经画出的、**不承载文件树**的那一栏并直接采用（`adoptPreviewPane`：记录该栏的 pane id、当前活动标签与已开资源标签），再按当前预览模式把文件送进去；该栏后来被关掉/合并时记住的 pane id 会被遗忘并重新拆栏。首次打开文件页时的分栏、以及已保存布局的重载恢复都会走到这条路径。
- **捐赠二维码按原图比例显示（修复）**：支付宝（640×960）与微信（640×663）、QQ 群（480×757）三张图并非正方形，此前统一塞进 132×132 的方块，`object-fit: contain` 导致左右出现空白边。改为按原图比例 hug（`width/height: auto` + `max-width: 180` / `max-height: 240`），三种二维码实测渲染比例与原始比例误差 < 0.02，对话框内不再有空白边。
- **测试**：`node --test` **22 项**全绿；`npm run check`（含组装新鲜度、i18n、docs）通过。
- **验证**：隔离宿主 + CDP 27 项断言全绿（菜单四项与勾选、fresh 开页自动两栏、**重载后点击被 adopt 进宿主恢复的预览栏**、预览栏被关掉后重新拆栏、固定↔未固定后的点击路由、两种预览模式与 ⌘/Ctrl 强制新标签、定位按钮、支持对话框与二维码比例、Esc 关闭、菜单点选项不关闭），`PROBLEMS []`（无 exception/console error）。
- **文档与翻译**：19 语言 README 译文与 19 份插件详情页按 v0.8.2 四项菜单整篇重写；插件管理页描述（`locale/*.json`）同步为「单入口图标 + 四项菜单 / 重载 adopt」措辞；主 README、`docs/readme/en.md`、`DETAIL.zh/en.md` 全量更新，`docs/需求文档.md` 升至 v0.19（AC-37…AC-41），`docs/实现记录.md` 记到 §18。
- **截图**：`docs/images/window.{zh,en}.png`（单入口图标 + 打开的菜单 + 固定树 + 两个原生预览标签）、`support.*.png`（关于与支持对话框）、`zoom.*.png`（二维码应用内放大）全部重拍，删除不再引用的临时截图。
- **i18n 清理**：删除 8 个 0.4–0.7 遗留键（`type.tree`、`guide.tree.title/description`、`tree.refresh/pin/unpin/toTabs/toReplace`），19 语言统一为 **24 键**；`languages`/`support.*` 等现行键不变。
- **发布准备**：`package.json` 补齐 `description`（英文长描述）、`keywords`、`repository/homepage/bugs`、`files`（保留 `client.js`、`i18n`、`locale`、`icon.svg`、`market`、`docs`、`!docs/readme`）、`publishConfig`（`access: public`、npmjs 源）；新增 `assets/icon-180.png`（awesome 条目要求的 GitHub 托管位图）、`market/index.json`（format 1，由 `scripts/build-index.mjs` 生成，支持 `--check`/`--timestamp`/`--purge-only`）、`market/awesome-dsh-plugin-entry.yml`；新增 `scripts/npm-login.py`、`scripts/publish-npm.py`（PTY 处理 npm 网页 2FA）；新增 `docs/RELEASING.md`（发布检查清单）与 `docs/PROMOTION.md`（推广文案与渠道）；CI 增加 `build-client --check` 与 `build-index --check`；`npm run check` 串入 `check:index`。
- **测试**：`node --test` **23 项**全绿（新增「运行期文件清单」「组装新鲜度」等守护），`npm run check` 全链通过。

## 0.8.1 — 2026-12-08

### 标题栏只占一个图标位：其余操作收进菜单

- **一个入口，一个菜单**：原生「文件」页标题栏不再并排三个图标，只保留一个「工作区树」图标；点开是小菜单——固定/取消固定（勾选态即当前状态）、「新标签预览」「原位预览」两项（勾选态即当前模式，**仅固定时出现**）、分隔线、「关于与支持」。此前单列的「🔀 预览方式」图标在未固定时点了没有作用，现在只在有固定树可切换时出现。
- **菜单行为**：`role="menu"` + `role="menuitemcheckbox"`/`aria-checked`，入口按钮 `aria-haspopup="menu"`/`aria-expanded`；点页面其它地方、按 Esc、滚动或缩放窗口都会关闭；锚定按钮右下，空间不足时自动翻到按钮上方，不会被标题栏裁切。
- **原生观感**：28×28 入口按钮与原生「刷新」「搜索」同尺寸、同层级（actions slot `order: -10`），菜单沿用宿主 `--dsw-alias-*` 颜色、悬停与键盘焦点反馈由插件注入的一条 scoped 样式提供，卸载即移除。
- **19 语言**：`i18n/*.json` 新增 `menu.open` / `menu.modeTabs` / `menu.modeReplace` 三键（共 29 键），`node scripts/build-i18n.mjs` 重新生成 `client.js` 词典段；19 份插件管理页描述同步改写为单入口措辞。
- **测试**：`test/client.test.mjs` 更新为单入口 + 菜单契约（`menuitemcheckbox`、`aria-checked`、Esc/外部点击关闭、只保留一个 entry、无调试钩子）；`node --test` **19 项**全绿，`npm run check` 通过。
- **验证**：隔离宿主 + CDP 实测——固定态菜单 4 行且勾选正确、未固定只剩「固定 + 关于与支持」2 行、Esc 与鼠标点外部都能关、切换「原位预览」勾选态正确且 `modes` 按会话写库、控制台无插件错误（见 [实现记录 §14](./docs/实现记录.md)）。
- **截图**：`docs/images/window.{zh,en}.png` 重拍——标题栏一个图标 + 打开的菜单，右栏两个文件标签。
- **文档**：需求文档 v0.15（FR-01″/FR-09″/FR-11″ 与 AC-24/AC-34 改写、新增 AC-35/AC-36）、插件详情页与 19 份 README/详情页同步菜单措辞。

## 0.8.0 — 2026-12-08

### 预览标签支持像编辑器一样「每个文件一个新标签」

- **默认行为变了**：点击文件时不再替换预览栏里唯一的那一个标签，而是**新增一个标签并保留已开的标签**（与 VS Code 等编辑器一致的直觉）；再次点击同一个已打开的文件只会聚焦那个标签，不会重复打开。拆栏时宿主带出的默认页（「开始」）只被第一个预览接管一次。
- **原位替换仍可切回**：原生文件页标题栏从两个图标变成三个——「📌 固定 → 🔀 预览方式 → ♥ 关于与支持」。点「预览方式」在两种模式间切换：`新标签`（默认）↔ `原位预览`（0.7.0 的旧行为：预览栏只留一个标签，再点其它文件就地换内容）。按钮 `aria-pressed` 表达当前是否为新标签模式，标题会说明点下去的后果。
- **临时强制新标签**：在「原位预览」模式下按住 **⌘/Ctrl** 点击文件，仍会新开一个标签（等同编辑器的“在新标签中打开”），不需要来回切模式。
- **按会话记住**：模式与固定状态一起存在 `localStorage['dsh-files-workbench.state.v1']`，刷新/重启后恢复；默认的新标签模式不写库，切回默认即删除键。
- **只聚焦自己开的预览**：插件记录经由自己打开的预览 tab（`opened` 列表，最多 64 个），点击已开文件时只聚焦这些 tab，避免误聚焦宿主留在树所在栏里的副本。
- **19 语言**：`i18n/*.json` 新增 `tree.toTabs` / `tree.toReplace` 两键（共 26 键），`node scripts/build-i18n.mjs` 重新生成 `client.js` 词典段。
- **测试**：`test/client.test.mjs` 新增双模式契约（默认 tabs、模式切换、`replaceTabFor`/`openPreviewTabOf`、`opened` 记录、⌘/Ctrl `forceTabs`、图标）；`node --test` **19 项**全绿，`npm run check` 通过。
- **验证**：隔离宿主 + CDP 实测——默认 tabs 下两个文件依次成为两个标签、点回第一个只聚焦；切 replace 后点第三个文件标签总数不变（原位替换）；replace 下 ⌘ 点击仍新增标签；刷新后模式、固定状态、标签布局恢复；控制台无插件错误（见 [实现记录 §13](./docs/实现记录.md)）。
- **截图**：`docs/images/window.{zh,en}.png` 重拍——标题栏三个图标、预览栏两个文件标签。

## 0.7.0 — 2026-12-08

### 预览标签里新增「在文件树中定位」

- **在哪**：固定态下，DSH 原生文件预览的头部（路径行右侧）多一个瞄准器圆圈图标；点击后，左侧固定的「工作区文件」树会展开到该文件所在位置、滚动到可见处，并用宿主「当前文件」同款底色标出这一行。取消固定后图标消失，因为此时没有固定的树可定位。
- **怎么实现**：只按宿主的公开接口与现有 DOM 约定操作——在页面里按 `[data-files-root]` 找到包含该文件的树，逐个按下宿主自己的目录展开按钮（`button[aria-expanded]`），等远程目录列表把子行渲染出来，再 `scrollIntoView({ block: 'nearest' })` 并把行标记为 `data-files-workbench-located`；高亮来自插件注入的一条 scoped 样式，使用宿主 `--dsw-alias-interactive-bg-active`（与原生 `.current` 相同）。不复制宿主的树组件、不改它的数据流。
- **槽位**：`sidebar.right.tab.document.actions`（原生预览头部的动作列表），注册 id `dsh-files-workbench/locate`、`order: 10`；仅在 `pins[session] === true` 时渲染。
- **异步边界**：目录展开后子项由宿主远程列目录返回，定位逻辑以 40ms 轮询等待目标行（逐级 2s、展开子级 3s 上限），找不到就安静退出，不影响宿主。
- **19 语言**：`i18n/*.json` 新增 `preview.locate` 一键（共 24 键）；`node scripts/build-i18n.mjs` 重新生成 `client.js` 词典段。
- **测试**：`test/client.test.mjs` 新增定位控件契约（槽位、仅固定态渲染、按宿主按钮展开、标记行、样式变量、瞄准器图标）；`node --test` 18 项全绿。

## 0.6.2 — 2026-12-08

### 修插件详情页的语言切换链接点了没反应

- **原因**：插件详情页由 DSH 插件管理的 Markdown 渲染器绘制（`@deepseek-ai/dsh-client-ui-primitives` 的 `DetailDocument`）。它只把绝对 URL 变成链接：相对地址会被 `sanitizeUrl` 判为不安全而直接丢弃，`[English](DETAIL.en.md)` 于是只渲染成灰色文字，点不动。
- **修法**：`scripts/build-lang-switch.mjs` 在生成 `docs/DETAIL.*.md` 的切换行时改用绝对地址，指向 GitHub 仓库里对应语言的详情页（`https://github.com/laraveladmin-cn/dsh-files-workbench/blob/main/docs/DETAIL.<locale>.md`）。README / `docs/readme/*.md` 的切换行保持相对链接不变（它们只在 GitHub、Gitee 与 npm 上阅读，相对路径即可）。
- **测试防回归**：`test/docs.test.mjs` 新增断言——每份 DETAIL 的切换行里，除当前语言外的每个链接都必须是 `http(s)://` 绝对地址。
- **验证**：隔离宿主 + CDP 打开插件管理 → 本插件详情页，切换行 18 个链接全部渲染为 `<a>` 且 `href` 指向 GitHub；点击其中一个能交给宿主的 `openExternalLink`（不改变当前会话）。19 份详情页重新生成，`npm run check` 全绿。
- 无功能代码变更（`client.js` 仅版本号），无新增文案键。

## 0.6.1 — 2026-12-08

### 修掉点击文件时文件树闪一下

- **固定时改由插件直接打开预览，不再让宿主先在自己的栏里开一份**：图钉点亮时，在原生文件页的捕获阶段拦截文件行点击（仅 `li[data-files-path][data-files-entry="file"]`，目录行、未固定状态、其它点击都不拦截），解析出 `dsh-resource://file/session/<sid>/<abs path>` 地址后直接 `ctx.sidebarRight.openResource(address, { paneId, revealIfOpened: false })` 打开到右侧预览栏，并阻止原生点击。宿主不再先把预览标签插进树所在的栏再被移走，树标签页全程不切换。
- **拆栏后清掉宿主留下的默认页标签**：`split()` 新建的预览栏会带一个宿主默认页（「开始」）。现在等预览标签落地后再关闭它，预览栏始终只有一个预览标签；不会先关空标签导致栏位被合并回去。
- **自动分栏增加重试**：部分会话里文件页先于侧边栏完成布局测量挂载，此时 `split()` 返回 `undefined`，固定状态亮着却没有分栏。现在自动固定会在 250ms 间隔内重试最多 12 次，布局可用后补上分栏；手动取消固定会立刻停止重试。
- **未固定时行为不变**：仍走宿主的原生点击路径，预览开在树所在的栏里、遮住树但不替换文件页。
- **验证**：隔离宿主 + CDP 逐帧采样——固定态点击文件后文件页在 70 帧内始终可见、无中间态；第二次点击在原预览标签内原位替换；控制台 0 错误 / 0 异常。`npm run check` 全绿。
- **兼容**：无新增文案键（19 语言 × 23 键不变），无新 API 依赖，无新增 slot。

## 0.6.0 — 2026-12-08

### 「关于与支持」补插件说明与插件详情跳转

- **说清这是哪个插件**：对话框标题下新增一行本地化说明（`support.about`，如「DeepSeek Harness 右侧栏插件：工作区文件工作台」），用户点开 ♥ 就能确认正在支持/交流的是哪个插件，不再只看到一个通用捐赠框。
- **插件详情直达**：项目信息区新增一行——左侧显示 npm 包名 `dsh-files-workbench`，右侧为「插件详情 ›」；点击先关闭对话框，再调用插件管理页暴露的 `pluginNavigation.openBundle('dsh-files-workbench')`，在 DSH 插件管理里打开本插件的详情页（启用 / 停用 / 配置 / 卸载都在那里，不改变当前会话）。
- **服务获取方式**：`ctx.inject(['pluginNavigation'], scoped => …)` 在运行时捕获；`dsh.client.inject` 增加 `@deepseek-ai/dsh-client-ui-plugin-manager` 保证加载顺序；插件管理客户端插件不可用时该行隐藏，不报错。
- **19 语言文案**：`i18n/*.json` 新增 `support.about`、`support.details` 两键，19 份同步（共 23 键，`support.*` 17 个）；README / 插件详情页支持章节同步补充插件说明与详情入口。
- **截图**：`docs/images/support.{zh,en}.png` 与 `zoom.{zh,en}.png` 重拍（对话框含插件说明与「插件详情 ›」，版本 v0.6.0）。
- **测试**：`test/i18n.test.mjs` support 键计数断言 15 → 17；`node --test` 17 项、`npm run check` 全绿。

## 0.5.1 — 2026-12-08

### 标题栏图标风格与位置对齐原生按钮

- **图标改用宿主图标字体**：📌 固定改为 DeepSeek Harness 原生图标 `dsw-icon-pin-fill-regular`（已固定）/ `dsw-icon-pin-outline-regular`（未固定），与原生「刷新」「搜索」图标同一套描边与尺寸；♥ 关于与支持保留自绘图形，但统一为 16px、1.5 描边并改用原生次级文字色，两个图标颜色与原生按钮一致（`rgb(97,102,107)` / `var(--dsw-alias-label-secondary)`）。
- **位置调整**：标题栏右侧顺序固定为「📌 固定 → ♥ 关于与支持 → 宿主原生按钮（VS Code 打开等）」，即固定图标排在扩展元素最左、支持图标位于最右原生按钮左侧（右数第二）。实现方式为把 actions slot 的注册顺序改为 `order: -10`（宿主列表按 `priority`、`order` 升序排列），不改动宿主任何按钮。
- **尺寸与交互对齐原生**：两个按钮从 22×22 改为 **28×28**、圆角 6，与原生标题栏按钮一致；插件以一条作用域样式表提供 hover 背景与 `:focus-visible` 焦点环（`--dsw-alias-*` 变量，卸载时移除），不再使用高亮强调色表示固定状态，状态改由实心/空心图标表达。
- 无新增文案键（19 语言 × 21 键不变）；README/详情页仅同步版本号；`npm run check` 17 项全绿。
- 文档：新增「打开流程」两张红框截图 —— `docs/images/open.*`（右侧边栏收起时容器右上角的「打开右侧边栏」图标）与 `guide.*`（侧边栏「开始」页的「工作区文件」卡片），19 语言 README 同步插入「打开流程 / How to open it」表格。

## 0.5.0 — 2026-12-08

### 原生「工作区文件」页增强：固定图钉 + 关于与支持

- **不再有自己的页面类型**：删除 0.4.x 的「工作区文件」页面标签与自绘预览，改为在 DeepSeek Harness 原生「文件」页标题栏注入两个图标——📌 固定图钉（仅在该页、按会话记忆状态）与 ♥ 关于与支持。原生页的路径、刷新、搜索、VS Code 菜单等按钮全部保留，插件不替换、不重画宿主页面。
- **打开即固定**：树页面一打开就自动点亮图钉，并把右侧栏拆成两栏（左树右预览）；点文件后由 `ctx.sidebarRight.openResource()` 交给 DSH 原生预览（Markdown、代码高亮、图片、PDF、Office 全部由宿主渲染），再点另一个文件时用 `replaceTab` 在原标签内原位替换，树保持不动。
- **稳定路由**：宿主打开的原始文件标签通过 `ctx.sidebarRight.openTabs` 快照识别，在下一个任务里移动到固定栏并关闭原标签（不在 slot 通知内同步改动布局，避免 `tab has no committed occurrence` 崩溃）；两栏上限或空间不足时放弃拆栏并保留原生放置。
- **插件不再读取文件**：移除对 `remote.workspaceFiles` 的全部依赖（`dsh.client.inject` 精简为 `dsh-client-locale` + `dsh-client-ui-sidebar-right`），只把 `dsh-resource://file/...` 地址交给宿主原生预览；只读、无写入、无额外依赖。
- **关于与支持**：对话框保留 QQ 群 391528810、支付宝 / 微信收款码与「在应用内放大二维码」（Esc 先关放大层再关对话框），新增插件版本号 `v0.5.0` 与 GitHub / Gitee 仓库链接。
- **截图与文档**：README（含 19 语言译文）、插件详情页与插件市场描述按 0.5.0 行为重写；主截图改为带红框标注（① 原生页新增图标、② 原生文件页、③ 原生预览），新增 `zoom.*`（应用内放大）截图，移除 `guide.*` / `split.*`。
- **测试**：`test/client.test.mjs` 改为断言「只注入 actions slot、不注册页面类型与 viewer、`openResource` 走 `replaceTab` + `revealIfOpened:false`、自动固定、版本号、仓库链接与应用内放大」；`test/i18n.test.mjs`（19 语言 × 21 键）与 `test/docs.test.mjs` 同步更新；`npm run check` 16 项全绿。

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
