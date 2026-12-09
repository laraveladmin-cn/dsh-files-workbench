# 变更记录 · Changelog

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
