# JSON 预览折叠展开与 JSON5 支持 · 需求文档

> 增量需求（DOC-16）：增强插件内 JSON 文件的预览显示操作——目前 JSON 只按宿主「代码/纯文本」预览，**不能折叠**；需要支持对象/数组节点的折叠与展开、全部展开/全部折叠，并支持 **JSON5** 格式（注释、单引号、无引号键、尾逗号、十六进制等）的树形预览与**源码语法高亮**；解析与高亮**优先复用成熟开源库**（见 §1.6）。本文先做需求分析、方案确认与验收定义，**不实施代码**；配套验证样例见 [`docs/demo/json5-demo.json5`](./demo/json5-demo.json5)。
>
> **状态：v0.4 已按推荐默认进入实现（2026-12-15，`dsh-files-workbench@0.22.0`，实现记录 §56）；Q-63…Q-79 采用推荐默认。** 已实现：JSON/JSON5/JSONC 受控树折叠、全部展开/折叠、JSON5 源码高亮与树/源码切换、严格 `.json` 失败后「按 JSON5 查看」、解析错误行列+源码回退、树搜索/选区入对话/源码视图兼容、自动刷新/大文件/分段入口、Momoa 3.3.13 惰性分块、第 12 个开关（DOC-17 已占第 11 个）；树视图显示字段行右侧 JSON5 注释（新增 `docs/demo/json5-comments-demo.json5` 样例）。复制菜单/搜索文本级高亮/19 语言 README·DETAIL/上游提案材料已完成；仍待 §56.3 的源码行定位、大文件与 too-large 分段入口逐项 CDP 复验及上游实际提交。原 v0.3 说明：v0.2 补充 JSON5 源码语法高亮与高亮库调研（§1.5、FR-57）；v0.3 按用户要求改为优先复用成熟库（Momoa 解析/tokens、官方 json5 对照、Prism 备选；§1.6、Q-77～Q-79），并补充 `.jsonl` / `.ndjson` / `.ipynb` 说明与样例（§1.7）。**

| 项目 | 内容 |
| --- | --- |
| 文档编号 | `DOC-16` |
| 文档版本 | v0.4 |
| 日期 | 2026-12-15 |
| 状态 | **已按推荐默认实施（0.22.0，P0 主体）**；剩余项见实现记录 §56.3 |
| 关联文档 | 主需求：[需求文档.md](./需求文档.md)；[DOC-06 功能开关](./需求-03-功能开关.md)；[DOC-08 选中代码操作](./需求-05-选中代码操作.md)；[DOC-09 超限文件分段预览](./需求-06-超限文件分段预览.md)；[DOC-10 选中内容入对话支持范围](./需求-07-选中内容入对话-支持范围扩展.md)；[DOC-12 预览内容搜索](./需求-09-预览内容搜索.md)；[DOC-13 跳转稳定性与自动刷新](./需求-10-代码跳转稳定性与本地预览热更新.md)；[DOC-15 右键关闭所有](./需求-12-右键关闭当前会话所有标签.md)；[实现记录](./实现记录.md) |
| 实现版本 | `dsh-files-workbench@0.22.0`（minor；0.21.0 已先落地 DOC-17，本项开关顺延为第 12 个） |

## 0. 给用户确认的摘要

### 0.1 现状与结论（先看这 5 条）

1. **为什么现在不能折叠**：DSH 原生预览对 `.json` 用的是「代码」渲染器（带行号与高亮，无折叠）；`.json5` 连代码高亮都不匹配（宿主代码高亮扩展名表只有 `json/jsonc/jsonl/ndjson/ipynb`，**没有 `json5`**），只能落到「纯文本」。宿主代码渲染器没有折叠 API，插件也不能改宿主预览的 DOM（AGENTS 规则 10/18）。
2. **可行的接入点**：DSH 预览本身开放了官方扩展点 `ctx.documentPreviews.register(...)`：插件可以注册一个更具体的**文件预览渲染器**，由宿主原生预览标签（`text` kind）加载，文件和标签体系完全不变。插件还可从宿主冻结模块表取得 `JsonTree` 基础组件（宿主 0.3.0-rc.1 的 `app.asar` 已确认包含 `documentPreviews`、`JsonTree` 字样）。
3. **推荐方案**：在宿主原生预览标签里，用 `documentPreviews` 注册一个插件自己的 **JSON 树渲染器**（`.json` / `.json5` / `.jsonc`），默认树视图；**不新建 tab 类型、不拦截 `openResource`、不改宿主 DOM、不新增 Host 路由**。宿主「打开方式」下拉仍保留「代码 / 纯文本」，可随切随回。为不依赖宿主 `JsonTree` 的内部状态限制（它无法受控展开全部/搜索自动展开），推荐**自建受控树**（Q-72 待确认）。
4. **JSON5 支持**：**复用成熟解析库 `@humanwhocodes/momoa@3.3.13`**（Apache-2.0，`mode: 'json5'`；不联网、不用 `eval/Function`），完整覆盖 JSON5 规范；树视图按带源码区间的 AST 显示，源码视图保留原始注释与格式；解析失败给出**行/列与原因**并回退到源码视图；大整数、十六进制、`+1`、`.5`、`1.`、`Infinity`、`NaN` 等按源码原文显示、复制时不被静默改成 `null`（见 §1.6）。
5. **还要一起做的配套**（否则会回退已有功能）：现有「预览搜索」（DOC-12）、「选中内容入对话」（DOC-08/10）、「超限单行 JSON 的分段预览入口」（DOC-09）、「预览自动刷新」（DOC-13）、标题栏复制路径/粘贴操作组都必须继续在 JSON 预览里工作；另外新增第 11 个功能开关「JSON 预览（折叠与 JSON5）」，默认开，可一键退回宿主原生预览。

> **v0.2 补充——JSON5 高亮现状（直接回答）**：当前在 DSH 里打开 `.json5` **没有语法高亮**，会落到「纯文本」——原因不是插件，也不只是「缺一个扩展名」：DSH 统一用 **Shiki** 高亮，但 `.json5` 在 **扩展名→语言表**（`@deepseek-ai/dsh-util-code-language` 的 `LANGUAGE_EXTENSIONS` 只有 `json/jsonc/jsonl/ndjson/ipynb`）、**语法别名表**（`ui-primitives` 的 `LANG_ALIASES` 只有 `json/jsonc`）、**懒加载 grammar 白名单**（`LAZY_GRAMMARS` 没有 `json5`）三处都缺失；而 DSH 已依赖的 Shiki 本身**自带官方 JSON5 grammar**（`@shikijs/langs/json5`，本机 `@shikijs/langs@4.4.3` 已核实存在，MIT，grammar 名 `json5`，约 3.7 KB）。所以：① DSH 上游只需补三处即可让原生「代码」预览直接高亮 `.json5`；② 插件侧在源码视图内置高亮也能用现成库或轻量 tokenizer 实现（现成库：Shiki、PrismJS 的 `prism-json5`、highlight.js 11.11.2+ 的 JSON grammar；比较见 §1.5）。本需求已把 **JSON5 源码语法高亮列为 P0（FR-57）**，并推荐「插件内置零依赖轻量高亮为主 + 同步向 DSH 上游提 json5 支持」。

> **v0.3 补充——优先复用成熟库与其它 JSON 家族格式（直接回答）**：① **解析/tokenize 不再自写**：推荐 `@humanwhocodes/momoa@3.3.13`（Apache-2.0；`parse` 支持 `json`/`jsonc`/`json5` 三种 mode，产出带 range 的 AST 与 tokens（含注释 token），错误自带 1-based `line`/`column` 与 `offset`；已用本机 demo 实测：JSON5 解析通过、36 个成员（含重复键 2 个）、大整数原文可按 range 保留、`Infinity`/`NaN`/`__proto__` 正常、错误示例返回 `line=1, column=6, offset=5`；dist 约 92 KB / gzip 19 KB、无运行时依赖）。高亮可直接复用它的 tokens（备选 PrismJS `prism-json5`）；官方 `json5@2.2.3` 仅作对照/降级。② **树 UI** 是薄展示层，现有树组件库（宿主 `JsonTree`、`vanilla-jsoneditor` 等）在受控展开/搜索自动展开/选中入对话/主题集成上不适配，建议保留薄自建 UI（§1.6.2、Q-78）。③ `.jsonl` / `.ndjson` 是「每行一条 JSON」的日志/流式数据格式，`.ipynb` 是 Jupyter Notebook 的 JSON 格式；三者**宿主代码预览已经按 JSON 高亮**，但本需求 JSON 树暂不接管；样例已放在 `docs/demo/`（§1.7、附录 C、Q-65）。

### 0.2 本次补充分析：你可能没考虑到的点（A-01…A-23）

| 编号 | 问题 / 遗漏 | 本需求的处理建议 |
| --- | --- | --- |
| A-01 | **`.json5` 现在没有代码高亮**：宿主扩展名表、别名表、grammar 懒加载白名单都不含 `json5`，装了 JSON 树后 `.json5` 的「打开方式」只有 JSON 树和纯文本 | 本渲染器内置「树视图 / 源码」切换 + **JSON5 源码语法高亮（P0，FR-57）**，不依赖宿主升级；高亮库调研见 A-20 / §1.5 |
| A-02 | **预览搜索会回退**：DOC-12 的搜索按 DOM 契约支持代码/纯文本；换成自绘 JSON 树后，`Ctrl/⌘+F` 若不适配就搜不到内容 | 列为 P0（FR-51）：树视图跨折叠分支搜索键/值、自动展开祖先、命中计数与 F3/Enter 跳转；源码视图沿用行搜索；不计入新开关以外的额外开关 |
| A-03 | **选中内容入对话会回退**：现有三个右键项只识别 `[data-code-preview]` / `[data-textpreview-plain]` 等宿主标记，自绘 DOM 选区不会被接管 | 列为 P0（FR-52）：树视图选区以 `textOnly` 入对话（不编造行列），源码视图用精确 1-based Range；沿用 `selectionMenu`/`addToChat` 开关，不新增文案键 |
| A-04 | **超限 JSON 的分段预览入口会失效**：DOC-09 入口依赖宿主「读取失败空态」的 `unpreviewable` 插槽；JSON 渲染器改为自己读取后宿主不会再进入该失败态 | 列为 P0（FR-53）：JSON 读取遇到 `workspace-file/too-large` 时，在 JSON 渲染器自己的错误态里复用「分段预览」入口与 `files-workbench-large-preview` 标签流程，`features.segmentedPreview` 关闭时隐藏 |
| A-05 | **自动刷新/重载时展开状态怎么办**：文件版本变化会触发重解析，折叠状态若丢失会很难用 | 折叠状态按「标签 + JSON 路径」保存在内存；文件重载后路径仍存在则保留、被删除的路径丢弃、新路径按默认层级；关闭标签即释放，不写 `localStorage` |
| A-06 | **「打开方式」与用户选择**：宿主候选按 `extension` 优先于 `builtin` 排序，用户切到「代码/纯文本」后由宿主在当前标签内存 store 中记住；插件开关关闭/重开时标签怎么回退 | 完全交给宿主选择（不持久化，刷新/重开后按默认候选回归）；开关关闭时注销渲染器，宿主自动回退到代码/纯文本；不在插件里另存选择（Q-68 确认是否要开关） |
| A-07 | **`.json` 与 JSON5 的语义边界**：`.json` 若用 JSON5 宽容解析，会把非法 JSON 当正常内容，可能掩盖真实问题 | 建议 `.json` 严格 JSON；失败但 JSON5 可解析时错误条给「按 JSON5 查看」按钮；`.json5` / `.jsonc` 直接 JSON5 解析（Q-66） |
| A-08 | **数值保真与复制陷阱**：`JSON.parse` 会把 `9007199254740993` 变成 `9007199254740992`，`JSON.stringify(Infinity/NaN)` 会静默变成 `null` | 解析器输出带源码区间的 AST；树按原文显示数字字面量；复制按 JSON5 语义保留 `Infinity`/`NaN`/大整数原文，不输出 `null`；限制复制体积（FR-47 / FR-49） |
| A-09 | **重复键与特殊键**：重复键、无引号键、`__proto__`/`constructor`/`prototype` 键在普通 JS 对象里会被覆盖、重排或污染原型 | 解析/模型用 AST + Map/数组，不用普通对象承载键；重复键全部显示并给非阻塞提示（P1）；`__proto__` 等键按普通数据显示且复制安全 |
| A-10 | **根值与非标准输入**：JSON5 允许顶层是字符串/数字/布尔/`null`；空文件、只有注释、BOM、CRLF、非法 UTF-8、NUL 都可能出现 | 全部列入边界（§6）；顶层标量单独一行展示；空/仅注释给友好空态；BOM 剥离、错误行列按规范化行计算 |
| A-11 | **大文件/大数组性能**：JSON 树默认展开根节点，10 万项根数组若一次性渲染全部子行会卡死；深度过大还会栈溢出 | 设定树阈值（大小/节点/深度）与分块渲染；超限自动降级源码视图并提示；禁止「全部展开」无上限渲染；解析失败/超限不崩溃（FR-54） |
| A-12 | **折叠状态的作用域**：折叠是每个标签独立、还是全局？源码视图切回来丢不丢？搜索自动展开算不算用户折叠？ | 按标签内存独立保存；树/源码切换保留；搜索自动展开祖先并保留展开状态；关闭标签释放；不同会话/同路径不同文件互不串扰（FR-48） |
| A-13 | **键盘与无障碍**：树控件若只用 `div` 点击，键盘无法操作；与 DOC-12 的 `Ctrl/⌘+F`、`F3`、`Esc` 优先序容易冲突 | `role="tree"`/`treeitem` + 方向键/Enter/Space + roving tabindex；搜索框内不触发树快捷键；`Esc` 先关搜索条（沿用 DOC-12 的 `stopImmediatePropagation`）；19 语言 aria-label（FR-56） |
| A-14 | **新功能开关**：插件现有 10 个开关；JSON 树是默认替换用户可见预览行为的功能，没有开关就无法退回原生代码预览 | 新增第 11 个开关「JSON 预览（折叠与 JSON5）」，默认开、持久化、即时生效；菜单行数估算同步 +1（FR-55、Q-68） |
| A-15 | **宿主版本兼容**：当前插件下限 `dsh >=0.2.2-rc.5`，`documentPreviews`/`JsonTree` 在旧宿主可能不存在；若把它们加入硬 `inject` 会导致整个插件不加载 | 用可选注入 + 特性检测；缺失时只跳过 JSON 渲染器注册（一次 console.info），插件其它功能照常；不硬依赖宿主组件导出（Q-72） |
| A-16 | **这是新的「自绘预览」例外**：规则 18 写着唯一自绘例外是分段预览；JSON 树是插件自绘正文，但不是新 tab 类型、不改宿主 DOM | 需在需求中明确：**仅通过宿主公开的 `documentPreviews` 渲染器扩展点**提供正文；写回 AGENTS 规则并在主需求中登记该例外（实现时） |
| A-17 | **验证与文档成本**：新增解析器、19 语言文案、开关、搜索/选中集成、截图和多语言文档 | 配套 `docs/demo/json5-demo.json5` 验证样例；测试清单、CDP 验收点与文档同步列入 FR-56 / §12 / 附录 A |
| A-18 | **行定位参数会丢失**：宿主代码/纯文本预览在 `text-pages` 模式下会消费 `openResource(address, { params: { line } })` 并滚动到行；换成 `loading: 'renderer'` 后宿主只标记已消费、不会滚动 | 列为 FR-53：JSON 渲染器读取 `useTabInfo().navigation.params.line`，切源码视图定位/高亮该行，树视图按源码区间展开到包含该行的节点；无 line 时默认树视图（AC-182） |
| A-19 | **与其它 JSON 渲染器共存**：其它插件也可能注册 JSON 渲染器，宿主扩展渲染器按后缀长度/注册顺序排序 | 本插件只注册/注销自己的渲染器，不干扰其它实现；多个候选同时出现在宿主「打开方式」中，用户可切换；第 11 个开关可整体退回原生预览 |
| A-20 | **JSON5 高亮缺口与实现路线**：DSH 用 Shiki（同步 core + JS regex 引擎 + `--shiki-token-*` 主题变量 + 懒加载 grammar 白名单）；`.json5` 缺失不是 Shiki 不支持，而是 DSH 三处白名单没接；插件又不能改宿主高亮表 | 新增 §1.5 与 FR-57：① 推荐同时向 DSH 上游补 `json5`（扩展名表 + `SHORT_BY_LANGUAGE` + `LANG_ALIASES` + `LAZY_GRAMMARS`，共 2 个文件、数行改动，补齐后宿主「代码」视图直接支持 `.json5`）；② 插件源码视图高亮**复用成熟库**，不自写 tokenizer：首选 **Momoa 的 `tokenize`/AST tokens**（解析同一个库，已含注释/字符串/数字等 token）；备选 **PrismJS 1.30.0 `prism-json5`**（MIT，最小）；highlight.js 11.11.2+ 备选；Shiki 仅用于上游方案；③ `languageForPath('x.json5')` 已能识别时（宿主已升级）自动改用宿主 `CodeBlock`/`useCodeHighlighter`（Q-75/Q-76） |
| A-21 | **高亮的配套细节**：token 颜色怎么和宿主一致、搜索高亮/选区会不会被 token span 破坏、非法输入/DOM 注入/超长行怎么办 | 高亮 token 来自 Momoa（或 Prism）；统一映射宿主全局 `--shiki-token-*`（`ui-theme/src/styles/shiki.css` 已有亮/暗值，不新增硬编码颜色）；token 用 React 文本节点渲染（**不用 innerHTML**，键/字符串里的 `<script>` 仍是文本）；搜索高亮沿用 Custom Highlight API/overlay，选区仍用 `Range` + `textContent` 映射；超长行按宿主做法（约 1000 UTF-16 单元以上）退化为未着色；高亮失败时降级为纯文本；语法错误时用 tokenizer 可得到的 tokens 着色、tokenizer 抛错则整段纯文本；任何情况下不阻塞树视图、搜索、选中（FR-57 / AC-183、AC-184） |
| A-22 | **「别自己写，复用库」的边界**：解析器/词法器/高亮器自写风险高；但第三方 JSON 树 UI 库可能和搜索/选中/主题不兼容 | 解析与 tokenize 复用 **Momoa**（见 §1.6.1）；高亮复用 Momoa tokens（备选 Prism）；官方 `json5` 仅作对照；**不再自写 JSON5 解析器/tokenizer**；树 UI 保留薄自建（§1.6.2 说明为何不直接用宿主 `JsonTree` 或 `vanilla-jsoneditor` 等）；第三方库固定版本 + LICENSE/NOTICE + 构建内联（Q-77～Q-79） |
| A-23 | **`.jsonl` / `.ndjson` / `.ipynb` 是什么、要不要支持**：三者不是普通 JSON 文档；`.jsonl`/`.ndjson` 每行一条 JSON（多文档），`.ipynb` 是 Jupyter Notebook 的 JSON 格式；宿主「代码」预览已经能给它们按 JSON 高亮 | 新增 §1.7 与 `docs/demo/` 样例（`jsonl-demo.jsonl`、`ndjson-demo.ndjson`、`notebook-demo.ipynb`）；本需求 JSON 树不默认接管（Q-65 待确认）；如需支持：`.jsonl/.ndjson` 需逐行记录视图（可复用 Momoa 逐行解析），`.ipynb` 需要通用 JSON 树或另立 Notebook 专用渲染需求 |

### 0.3 推荐方案一览（待确认）

- **P0（本期建议做）**：宿主预览渲染器接入 + 树视图折叠/展开（含全部展开/全部折叠）+ **JSON5 解析与 tokenize 复用 Momoa（§1.6）** + **JSON/JSON5/JSONC 源码语法高亮与树类型着色（复用 Momoa tokens / 备选 Prism，FR-57）** + 错误定位与源码回退 + 源码/树切换 + 搜索/选中入对话/自动刷新/分段预览兼容 + 大文件边界 + 第 11 个开关 + 19 语言与测试。
- **P1（可下一期）**：`展开到 N 层`、面包屑路径、重复键/注释警告增强、整篇复制/复制为 JSON5、在宿主「打开方式」切走再切回时保留折叠状态、源码错误行跳转增强；**同步向 DSH 上游提交 `.json5` 原生高亮支持（独立改进，不阻塞本期）**；`.jsonl`/`.ndjson` 逐行记录视图、`.ipynb` 专用/通用预览（待 Q-65 确认）。
- **P2 / 非目标**：编辑/格式化写回、JSON Schema 校验、表格式视图、排序/过滤/查询（jq/JSONPath）、diff、下载导出、与其它工具联动。

---

## 1. 背景与目标

### 1.1 现状（平台事实）

- 插件目前把文件点击交给 **DSH 原生预览**；原生 `text` 预览（`@deepseek-ai/dsh-client-ui-sidebar-documentpreview`）按后缀选择渲染器：`.json` / `.jsonc` 命中内置「代码」渲染器（`CodeBlock` 带行号、自动换行、语法高亮，**没有折叠**）；`.json5` 不在宿主代码高亮扩展名表，落到「纯文本」。
- 宿主 `text` 预览已经提供公开的文件预览扩展点：
  - `ctx.documentPreviews.register({ id, extensions, priority, title, loading, wrap? })` 注册渲染器元数据；
  - 相同的 `id` 在 keyed、Session 作用域子 slot `sidebar.right.tab.document` 注册正文组件；
  - `extension` 优先级高于 `builtin`，再按更长后缀、注册顺序排序；
  - 宿主「打开方式」下拉会列出所有匹配实现＋纯文本回退（`TextPreview.tsx` 的 `candidates`/`Menu`），选择结果存宿主自己的标签内存状态（不持久化）；
  - `loading` 支持 `text-pages`（宿主分页读取）、`bytes-complete`（宿主整文件读字节）、`renderer`（正文自己加载，宿主给 `revision`、`loaded(version)`、`failed()`、`reload()`）；
  - 正文可拿到 `resourceAddress`、`content`、`wrap`、`scrollportRef`、`addResource`、`setResources`，以及标准 `useTabInfo`/`useResource` 钩子。
- 宿主还提供 `JsonTree` 基础组件（`@deepseek-ai/dsh-client-ui-primitives` 导出，并被 `packages/client/web/src/seed.ts` 放进冻结模块表）：支持节点折叠、行内复制值/JSON/路径、长字符串折叠、键盘树导航；但它**没有**受控展开状态、全部展开/全部折叠、搜索自动展开、源码行号/错误定位，大数组也缺少渲染上限。因此它适合作为视觉/交互参考，不足以直接满足本需求（Q-72）。
- 插件现状：46 个有序分节、单文件 `client.js`，无运行时依赖；已有 10 个全局功能开关；已有预览搜索（DOC-12）、选中入对话（DOC-08/10）、超限分段预览（DOC-09）、自动刷新（DOC-13）、目录树/分栏/多标签等。**本次全部在这些既有能力上兼容增量，不改既有标签和打开流程。**

### 1.2 主流工具参考与取舍

| 工具 | 与 JSON 预览相关的代表能力 | 本需求取舍 |
| --- | --- | --- |
| VS Code JSON / JSONC 编辑（<https://code.visualstudio.com/docs/languages/json>） | 所有对象与数组元素都可折叠；JSONC 支持 `//`、`/* */` 注释与尾逗号；格式化、大纲/转到符号、JSON Schema 校验 | 取「对象/数组折叠」「JSONC/JSON5 容忍」；不取格式化写回、Schema 校验、大纲（只读预览） |
| Chrome DevTools / Firefox JSON Viewer | JSON 树/可展开对象；折叠摘要；复制值/复制对象；pretty print；在响应里搜索 | 取树形折叠、摘要、复制值/JSON/路径、搜索；源码/树切换与宿主「打开方式」共存 |
| JSON Editor Online（<https://jsoneditoronline.org/features/>） | code / tree / table 三视图；排序、过滤、查询、转换、压缩/格式化；可编辑 | 取 code/tree 双视图、树操作、复制/排序路径；不取 table/查询/编辑/写回（本期非目标） |
| JSON Hero（<https://jsonhero.io/>） | 列式/树形浏览、面包屑、搜索、路径复制、元数据视图 | 取路径复制、搜索、层级导航思路；列式/表格式视图暂不做 |
| Postman / Insomnia 响应预览 | Pretty / Raw / Preview 切换；折叠对象、复制、搜索 | 取树/源码切换、折叠、复制、搜索 |
| `jq` / JSONPath | 表达式查询、过滤、转换 | **非目标**：只读预览不做查询语言；只提供「复制路径」（`$` 点/括号形式） |
| JSON5 规范（<https://json5.org/>、<https://spec.json5.org/>） | 注释、无引号键、单引号、跨行字符串、尾逗号、十六进制、前导/尾随小数点、正号、`Infinity`/`NaN` | **全部支持**（`.json5`、`.jsonc` 直接 JSON5；`.json` 见 Q-66） |

### 1.3 目标（G）

- **G1 折叠展开**：JSON / JSON5 / JSONC 默认以树视图展示，对象/数组可逐节点折叠展开，支持全部展开/全部折叠，折叠行有子项数量摘要。
- **G2 JSON5**：完整解析 JSON5 语法并树形展示；保留原始源码视图；非法输入有精确行/列错误提示与源码回退。
- **G3 不破坏现有预览**：仍走宿主原生预览标签（多标签/原位模式、固定、分栏、定位、复制路径、粘贴到对话、自动刷新、重载、搜索、选中入对话、分段预览全部继续工作）。
- **G4 明确边界**：只读、不写文件、不新增 Host 路由、不修改宿主 DOM、不联网、不使用 `eval/Function`；大文件有界降级。
- **G5 可退回**：第 11 个功能开关默认开；关闭后立即恢复宿主原生的代码/纯文本预览；19 语言文案与无障碍可达。
- **G6 可验证**：给出 `docs/demo/json5-demo.json5` 等样例与逐项验收标准（AC-156…AC-186）。

### 1.4 非目标

- 不做 JSON 编辑、保存、格式化写回、压缩写回、重命名、撤销/重做。
- 不做 JSON Schema 校验/补全/悬浮提示、不做大纲、不做 diff。
- 不做表格视图、排序/过滤/字段提取、`jq`/JSONPath 查询语言、下载/导出、分享链接。
- 不做 `.jsonl` / `.ndjson` / `.ipynb` 的专用预览（本期不注册这些后缀；仍走宿主既有「代码」预览，已有 JSON 语法高亮；三者说明与样例见 §1.7/附录 C，是否纳入由 Q-65 确认）。
- 不做**非 JSON 主流语言的代码折叠**：那是独立课题，已立项为 [DOC-17 需求-14-多语言代码预览折叠.md](./需求-14-多语言代码预览折叠.md)（CodeMirror 6 只读查看器、开关默认关闭；调研依据见 [调研-01](./调研-01-多语言代码预览折叠与代码查看器选型.md)）。
- 不改宿主内置「代码」预览、不注册新 tab 类型、不拦截 `openResource`、不替换宿主「打开方式」菜单。
- 不做源码行级折叠（VS Code 风格 gutter 折叠）作为本期 P0；仅在 Q-67 确认需要时作为 P1（树节点折叠已满足核心诉求）。
- 不保证注释在树视图中显示（树按 AST 显示数据，注释只在源码视图保留）；不做大整数运算（只保真显示/复制）。

### 1.5 DSH 原生高亮机制与 JSON5 高亮选型（v0.2 补充）

#### 1.5.1 DSH 现在怎么给其它文件类型做语法高亮（源码事实）

1. **后缀 → 语言 id**：`@deepseek-ai/dsh-util-code-language` 的 `LANGUAGE_EXTENSIONS`（如 `json: ['json','jsonc','jsonl','ndjson','ipynb']`、`yaml: ['yaml','yml']`）经 `languageForPath(path)` 查表；导出的 `CODE_HIGHLIGHT_EXTENSIONS` 被宿主「代码」渲染器直接当作 `extensions`（`ui-sidebar-documentpreview/src/client/code/index.ts` 注册 `extensions: CODE_HIGHLIGHT_EXTENSIONS`）。**不在这个表里的后缀不会获得「代码」预览候选**，只能落到「纯文本」。
2. **正文取语言**：`CodeBody.tsx` 调 `languageForPath(file.path)` 得到 `lang`，交给 `CodeBlock`（带行号、换行、复制）。
3. **统一高亮器**：`ui-primitives/src/markdown/highlight.ts` 只创建一个 Shiki core 单例（`createHighlighterCoreSync` + `createJavaScriptRegexEngine`，**JS 正则引擎、无 oniguruma WASM**）；主题为 CSS 变量（`--shiki-*` / `--shiki-token-*`，亮/暗值在 `ui-theme/src/styles/shiki.css`）。启动只加载 `typescript` / `shellscript` / `json` 三个 grammar；其它语言在 `LAZY_GRAMMARS` 白名单里按需 `import('@shikijs/langs/<name>')`；`LANG_ALIASES` 是语言提示（含 markdown fence 的 `json`/`jsonc`）到 grammar 的白名单；**不在别名表或 grammar 未加载时退回纯文本，从不报错**。`useCodeHighlighter`/`CodeBlock` 订阅 `grammarLoadCount` 在懒加载完成后重渲染。
4. **`.json5` 为什么没高亮**：三处都缺——`LANGUAGE_EXTENSIONS` 无 `json5`（所以连「代码」渲染器候选都没有）、`LANG_ALIASES` 只有 `json`/`jsonc`、`LAZY_GRAMMARS` 无 `json5`；另外 `SHORT_BY_LANGUAGE`/read 提示表也没有 `json5`。**不是 Shiki 不支持**：本机 `@shikijs/langs@4.4.3` 中确有 `dist/json5.mjs`（约 3.7 KB，`displayName: "JSON5"`、`name: "json5"`、`fileTypes: ["json5"]`，包导出 `./json5`，MIT 许可）。

#### 1.5.2 上游补全方案（建议同步提交 DSH / 等宿主升级后可复用）

若 DSH 上游补上以下三处，`.json5` 就能获得与其它类型一致的原生高亮：

| 文件 | 改动 | 说明 |
| --- | --- | --- |
| `packages/util/code-language/src/index.ts` | `LANGUAGE_EXTENSIONS` 增加 `json5: ['json5']`（**用独立语言 id `json5`，不要并入 `json`**，否则仍走严格 JSON grammar）；`SHORT_BY_LANGUAGE` 增加 `json5: 'json5'`；同步 read 提示测试 | `CODE_HIGHLIGHT_EXTENSIONS` 自动包含 `json5` → 宿主「代码」渲染器自动匹配 `.json5` 并列出「代码」候选；`code-file-types.ts` 已有 `'json5': 'json'` 图标映射，无需改图标 |
| `packages/client/ui-primitives/src/markdown/highlight.ts` | `LANG_ALIASES` 增加 `['json5', 'json5']`；`LAZY_GRAMMARS` 增加 `['json5', () => import('@shikijs/langs/json5')]` | 与其它懒加载 grammar 同一机制；Markdown 的 `json5` 围栏也会顺带支持 |
| 附带 | 可选：`@shikijs/langs/json5` 已在 DSH 依赖 `@shikijs/langs` 版本内，不需要新依赖 | 仅增加 ~3.7 KB grammar（懒加载） |

对插件的影响：升级后的宿主里 `languageForPath('x.json5')` 返回 `'json5'`，`.json5` 会出现「代码」候选；本插件源码视图可检测 `languageForPath('x.json5') === 'json5'` / `CODE_HIGHLIGHT_EXTENSIONS.includes('json5')`，优先复用宿主 `CodeBlock`/`useCodeHighlighter`（需 V-86 验证导出可用），否则走插件内置高亮。**不依赖该升级**：升级前插件仍必须自足高亮（FR-57）。

#### 1.5.3 现成高亮库对比（插件侧可选项）

| 库 | JSON5 支持（已核实） | 许可 | 体积 / 接入 | 适配评价 |
| --- | --- | --- | --- | --- |
| **Shiki**（DSH 已用，4.4.3） | 官方 grammar `@shikijs/langs/json5`（3.7 KB，`name: 'json5'`，`fileTypes: ['json5']`） | MIT | 宿主已有 core + JS 引擎；但高亮单例不暴露给插件，宿主别名/白名单也没有 json5；插件自行打包 `shiki/core` + JS 引擎 + grammar 对零依赖单文件产物偏重（dist 约 80 KB + 32 KB + grammar，未压缩） | **用于上游方案**；插件侧重用宿主能力，不自打包 |
| **PrismJS 1.30.0** | 官方组件 `components/prism-json5.js`（依赖 `prism-json`；已核实源码：扩展 json 的 property/string/number，支持单/双引号、无引号键、`NaN`/`Infinity`/十六进制、前导/尾随小数点） | MIT | core 很小、纯 JS 经典脚本、浏览器直接可用；`Prism.tokenize(code, Prism.languages.json5)` 可拿 token 树 | **备选独立高亮库**（若不用 Momoa tokens）：固定版本、保留 MIT 许可声明；用 tokenize 渲染 React 文本节点，**不用 `innerHTML`** |
| **highlight.js 11.11.2+** | `src/languages/json.js` 已支持 JSON5（别名 `jsonc`/`json5`、单/双引号属性、注释、扩展数字；已核实 main 源码；11.11.2 发布说明提及 `enh(json) add json5 support`） | BSD-3-Clause | 完整包含 190+ 语言体积大，需自定义构建（core + json）；API 默认输出 HTML，需转 token 树 | **备选**；只读预览用它不如 Prism 轻 |
| **Ace / CodeMirror / TanStack Highlight** | 有 JSON5 模式/别名（Ace linter 支持 json5；TanStack Highlight 的 JSON 别名含 jsonc/json5） | 各自 MIT 等 | 面向编辑器/框架集成，包体大、API 重 | **不推荐**：只为只读高亮引入编辑器不划算 |
| **Momoa 自带 `tokenize` / AST `tokens`**（3.3.13，与解析同库） | JSON/JSONC/JSON5 模式 token 化，token 含类型与 offset/range；已实测 demo：含注释 token（line/block）、字符串/标识符/数字/布尔/null/标点等；`parse` 的根节点也带 `tokens` | Apache-2.0 | 解析库已引入，**无额外依赖/包体**；键与字符串值靠“后随冒号/AST 成员”区分；token 文本用源区间切片 | **推荐默认**：高亮直接复用解析库 tokens，**不自写 tokenizer**；需补 token 映射单测与性能验证（V-87/V-89） |

**选型建议（Q-75 待确认，v0.3 按“优先复用库”修订）**：P0 源码高亮**首选复用 Momoa 的 tokenize/AST tokens**——解析与高亮用同一个成熟库，不再自写 JSON5 tokenizer；若希望用独立高亮库则选 **PrismJS 1.30.0 `prism-json5`**（MIT，最小、可 tokenize 后文本渲染）；highlight.js 仅作备选；Shiki 不自行打包。**同时建议向 DSH 上游提 issue/PR（Q-76）补 `json5` 三处白名单**——上游合入后原生「代码」视图即可高亮 `.json5`，插件源码视图也可优先复用宿主高亮器，届时可移除/替换插件内高亮。颜色一律映射宿主全局 `--shiki-token-*`（comment/string/constant/keyword/punctuation 等），树视图键/字符串/数字/关键字/标点同源，不新增硬编码颜色。

### 1.6 JSON5 解析器与 JSON 树 UI 的现成库评估（v0.3 补充）

> 用户要求：**能复用已有相关代码库尽量复用**，自写解析器/词法器/高亮容易有 bug，成熟库更稳定。结论：**解析、tokenize、高亮全部复用库**；只保留薄的 UI/适配代码。

#### 1.6.1 解析 / 词法 / AST 库

| 库 | 能力（已核实） | 许可 / 体积 | 适配结论 |
| --- | --- | --- | --- |
| **`@humanwhocodes/momoa` 3.3.13** | `parse(text, {mode: 'json' \| 'jsonc' \| 'json5', ranges, tokens})` 输出带 range 的 AST；`tokenize`、`evaluate`、`print`、`iterator`、`traverse`；JSON5 模式支持注释/无引号键/单引号/尾逗号/十六进制/前导尾随小数点/正号/`Infinity`/`NaN` 等；错误对象带 `line`/`column`（1-based）/`offset`/message；AST 保留重复键成员；token 文本可从 range 取原文（大整数不丢） | Apache-2.0；`dist/momoa.js` 92,472 B（gzip 19,027 B），`momoa.cjs` 95 KB；无运行时依赖；ESLint 官方 `@eslint/json` 用同一库的 json/jsonc/json5 模式 | **首选**：一个库同时解决解析、AST/源码区间、错误定位、注释/高亮 tokens；已用 `docs/demo/json5-demo.json5` 实测：JSON5 解析成功、36 个成员（保留两个 `duplicateKey`）、`bigInteger` 原文 `9007199254740993` 可保留、`Infinity`/`NaN` 为独立节点类型、`__proto__` 键正常、错误 `{line:1, column:6, offset:5}`；`mode:'json'` 能拒绝尾逗号/无引号键 |
| `json5` 2.2.3（官方参考实现） | `parse`/`stringify`；无 AST/range/tokens；重复键后者覆盖、`evaluate` 后大整数丢精度；错误有 `lineNumber`/`columnNumber` | MIT；`dist/index.min.js` 32 KB | 仅作**对照验证/极端降级**；若只用它，会失去原文保真/重复键/AST，不推荐作为唯一解析方案 |
| `jsonc-parser`（Microsoft） | JSONC 的 AST/错误/编辑；**不支持完整 JSON5**（无单引号/无引号键/十六进制/Infinity 等） | MIT | 不覆盖 JSON5，不选 |
| `@babel/parser` / `acorn` 等 JS 解析器 | 可解析 JSON5 子集但接受范围远超 JSON5，需要额外语义校验；包体大 | MIT | 不选（过重、语义不严格） |
| 自写/移植 JSON5 解析器或 tokenizer | 可完全定制 AST | 项目自有 | **不再作为首选**（用户明确要求复用成熟库）；仅在评估失败时保留作最后手段并需单独评审 |

**决策建议（Q-77）**：运行时主路径使用 **Momoa 3.3.13**；`json5@2.2.3` 仅作为测试对照/降级校验（不进入主路径）。**不自写 JSON5 解析器或词法器。** 注意：

- 展示数字/大整数、复制子树时**必须用 AST + 源区间原文**，不能用 `evaluate`/`print` 的数值（Momoa `evaluate` 会把 `9007199254740993` 变成 `9007199254740992`，`print` 也会按 JS 值输出）；`print` 会保留重复键且能打印 `Infinity`/`NaN`，但数字被归一化，所以复制序列化仍从 AST 取 raw 标量。
- 字符串显示可用 AST 解码后的值；复制/源码保持源区间原文；对象键顺序与重复键以 AST `members` 数组为准（不用 `Object.keys`）。
- `__proto__`/`constructor`/`prototype` 在 AST 中是普通成员；若调用 `evaluate`（不建议用于展示）需防原型污染（实测 Momoa `evaluate` 对 `__proto__` 作为 own property 处理、未污染 `Object.prototype`，但应以 AST 为主）。
- 解析错误直接使用库错误对象中的 `line`/`column`/`offset` 与 message（`line`、`column` 从 1 开始；已实测）；BOM 剥离与 CRLF 行列换算由适配层完成（Momoa 的 loc 基于原字符串；BOM 剥离后 offset 需换算）。
- 版本固定、构建内联、保留 Apache-2.0 LICENSE/NOTICE；不使用 `eval`/`Function`；离线运行（本地验证时曾用 jsDelivr 获取 dist 做调研，产品运行时不联网）。

#### 1.6.2 JSON 树 UI 库：为什么建议保留薄自建 UI

| 方案 | 能力 | 不足 / 风险 | 结论 |
| --- | --- | --- | --- |
| 宿主 `JsonTree`（`ui-primitives`，DSH 已在用） | 折叠、复制值/JSON/路径、长字符串折叠、键盘树 | 内部节点展开状态不受外部控制（无法全部展开、搜索自动展开祖先）；无源码行号/错误态；大数组不虚拟化；随宿主版本变化 | 仅作视觉/交互参考；不直接复用（Q-72） |
| 复制/改造宿主 `JsonTree` 源码 | 可加受控状态 | 与宿主版本/样式耦合；需要长期跟随宿主更新；归属/许可需核对 | 不推荐 |
| 第三方 React JSON 树（如 `react-json-tree`、`view-json-react`、`@microlink/react-json-view`、`mantine-json-tree` 等） | 现成折叠/搜索/主题各不相同 | 插件当前无打包器/运行时依赖；需要引入打包与 React 依赖；与 DOC-12 自有搜索条、DOC-08 选中入对话、受控展开集合、19 语言、宿主主题/RTL、大数组分块集成均需二次改造；库的维护/许可/包体不确定 | 本期不采用；若 Q-78 希望进一步复用，可再针对候选做集成评估 |
| `vanilla-jsoneditor`（JSON Editor Online 的 vanilla 版，ISC） | tree/code/table、查询、搜索、只读模式 | 编辑器级包体与样式自成体系；替换整个 JSON 预览会与现有搜索/选中/开关/主题集成冲突；编辑/表格/查询是本期非目标 | 不推荐 |
| **薄自建受控树 UI（基于 Momoa AST）** | 完全控制展开集合/全部展开折叠/搜索自动展开、选区/复制/ARIA/主题/分块 | 需写约数百行展示逻辑 | **推荐**：高风险部分（解析、tokenize、错误定位、AST）已由 Momoa 承担；UI 层是数据到 DOM 的薄映射，单测/集成可控 |

**决策建议（Q-78）**：树 UI 保留薄自建受控组件，数据/错误/高亮 token 均来自 Momoa；不引入重型编辑器组件。若用户希望“尽量用现成组件”，可单独评估某个 React JSON 树库的许可/包体/集成成本后再改。

### 1.7 JSON 家族其它格式：`.jsonl` / `.ndjson` / `.ipynb`（v0.3 补充）

| 格式 | 是什么 | 格式规则 | 样例 | 当前 DSH 与本需求 |
| --- | --- | --- | --- | --- |
| **`.jsonl`**（JSON Lines） | 面向日志/流式数据/数据集的「一行一条 JSON」格式 | 每行一个完整 JSON **值**（通常为对象）；**没有外层数组、行间没有逗号**；通常每行严格 JSON——不支持注释/尾逗号/单引号；空行一般忽略；行可以是对象/数组/标量 | [`docs/demo/jsonl-demo.jsonl`](./demo/jsonl-demo.jsonl)（4 条事件记录） | DSH 宿主 `LANGUAGE_EXTENSIONS.json` 已包含 `jsonl` → 宿主「代码」预览按 JSON 语法高亮；**本需求 JSON 树不注册 `.jsonl`**（Q-65） |
| **`.ndjson`**（Newline-Delimited JSON） | 与 JSON Lines **同一类格式**的另一种常见叫法/扩展名（很多工具两者混用） | 同 `.jsonl`：每行一条 JSON，通常严格 JSON，无外层数组 | [`docs/demo/ndjson-demo.ndjson`](./demo/ndjson-demo.ndjson)（4 条事件记录） | 宿主 `json` 扩展名表含 `ndjson` → 代码预览有 JSON 高亮；本需求 JSON 树不注册（Q-65） |
| **`.ipynb`**（Jupyter Notebook） | Jupyter Notebook 的持久化文件，本质是 JSON 文档（nbformat 4.x） | 顶层 `cells`/`metadata`/`nbformat`/`nbformat_minor`；每个 cell 有 `cell_type`（markdown/code/raw）、`source`、`metadata`；代码单元还有 `execution_count`、`outputs`（stream/execute_result/display_data/error 等） | [`docs/demo/notebook-demo.ipynb`](./demo/notebook-demo.ipynb)（1 个 Markdown cell + 1 个代码 cell，nbformat 4.5） | 宿主 `json` 扩展名表含 `ipynb` → 代码预览按 JSON 高亮；**没有 Notebook 专用阅读视图**；本需求 JSON 树不注册（Q-65） |

**为什么不直接把三者当 JSON 树**：

- `.jsonl`/`.ndjson` 是**多条 JSON 文档**（行之间无逗号、无外层数组），按单个 JSON 解析必然失败；若做预览需要「按行记录列表」的专门模型（每行折叠/行号/跨行搜索/坏行错误定位），并注意大文件逐行读取；可以复用 Momoa 逐行 `parse`（mode `json` 或 `json5`），但仍属于新增功能范围。
- `.ipynb` 是单个 JSON 文档，技术上可被 JSON 树展示；但它的价值在 Notebook 单元/输出渲染（代码高亮、Markdown、表格/图片输出），通用 JSON 树只是原始结构；专用 Notebook 预览需要额外成熟库或自写渲染器，属于独立需求，不在 DOC-16。
- 三者目前**在宿主「代码」预览中已有 JSON 语法高亮**（因为都在 `json` 扩展名表里），所以在 Q-65 确认前，保持宿主原生预览即可，不会退化为纯文本。
- 样例（已提供）：`docs/demo/jsonl-demo.jsonl`、`docs/demo/ndjson-demo.ndjson`、`docs/demo/notebook-demo.ipynb`，说明见 [`docs/demo/README.md`](./demo/README.md) 与附录 C；均通过严格 `JSON.parse` 校验（JSONL/NDJSON 逐行校验）。
- **范围建议（Q-65）**：本期继续只注册 `.json`/`.json5`/`.jsonc`；若用户希望支持，可把 `.jsonl`/`.ndjson` 作为 P1 追加（逐行记录视图，复用 Momoa 逐行解析），`.ipynb` 建议另立「Notebook 预览」需求（不要为了看 Notebook 把它当普通 JSON 树堆进范围）。

---

## 2. 变更点摘要（相对主文档）

| 类型 | 位置 | 变化 |
| --- | --- | --- |
| 新增 | 宿主预览渲染器扩展点 | `ctx.documentPreviews.register` 注册 `dsh-files-workbench/json`；正文注册到 `sidebar.right.tab.document` |
| 新增 | `src/client/81-json-strings.js`（暂拟） | 独立文案命名空间 `filesWorkBenchJson`（19 语言）；与解析模型/视图分开，守住 800 行/分节 |
| 新增 | `src/client/82-json-model.js`（暂拟） | **Momoa 适配/模型层**：按扩展名选 `json`/`jsonc`/`json5` mode，把 Momoa AST（members/ranges/tokens）转成展示模型；错误映射（line/column/offset）；复制序列化（标量取源区间原文）；路径格式化、搜索匹配、折叠纯规则；**不自写 JSON5 解析器/词法器** |
| 新增 | `src/client/83-json-viewer.js` / `84-json-preview.js`（暂拟） | 受控树组件（折叠/展开、键盘、ARIA、复制、源码视图、错误/空态）与注册/开关编排 |
| 新增 | `src/client/85-json-highlight.js`（暂拟） | **JSON/JSON5/JSONC 源码语法高亮**：复用 **Momoa `tokenize`/AST `tokens`**（token 类型 → 宿主主题变量；键/字符串区分；注释 token），映射后供 React 文本节点渲染（不用 innerHTML）；若 Q-75 选独立库则为固定版本 vendored PrismJS `prism-json5`（保留 MIT 许可）；**不自写 tokenizer** |
| 新增（vendor/构建） | `vendor/momoa/`（固定 `@humanwhocodes/momoa@3.3.13` 的 `dist/momoa.js` + Apache-2.0 LICENSE/NOTICE）与 `scripts/build-client.mjs` 的内联支持 | 构建时把固定版本库内联进 `client.js`（仍单文件产物）；不新增运行时依赖安装/不联网；`npm test`/`check` 校验版本、许可与组装新鲜度；`src/client` 分节行数守护不把第三方 dist 当手写分节（Q-79、V-89） |
| 修改 | `src/client/50-styles.js`（或高亮分节自带样式） | 高亮 token 颜色映射宿主 `--shiki-token-*` / `--dsw-alias-*`；树视图类型着色；亮/暗主题；不硬编码颜色 |
| 修改 | `src/client/25-store.js` | `FEATURE_NAMES`/`DEFAULT_FEATURES` 增加 `jsonPreview`（默认 true） |
| 修改 | `src/client/70-files-actions.js` | 「工作区树」菜单开关组增加第 11 行；`toggleMenu()` 行数估算 +1（固定 16→17、未固定 14→15，按实际校正） |
| 修改 | `src/client/60-apply.js` / `76-registration.js` | 注册文案命名空间；可选 `ctx.inject(['documentPreviews'])` 注册/注销 JSON 渲染器与正文（不加入硬 `inject`） |
| 修改 | `src/client/75-search-*.js` / `src/client/73-selection-actions.js` | 预览搜索、选中内容入对话识别 JSON 树/源码自绘 DOM（新标记 `data-files-workbench-json*`）；不误伤宿主代码预览 |
| 修改 | `src/client/75-large-preview.js`（或复用其入口） | JSON 渲染器读取 `workspace-file/too-large` 时提供同一「分段预览」入口/流程 |
| 修改 | `package.json` | 不新增运行时依赖；如需构建期生成/校验 vendor 可加开发脚本（固定版本），不改客户端运行时；客户端 inject/文件清单按实现最小调整（若需加载宿主 `ui-primitives` 需验证，见 V-74） |
| 新增 | `docs/demo/json5-demo.json5`、`docs/demo/jsonl-demo.jsonl`、`docs/demo/ndjson-demo.ndjson`、`docs/demo/notebook-demo.ipynb`、`docs/demo/README.md` | 本轮已提供的验证样例与格式说明（JSONL/NDJSON/IPYNB 是否纳入实现见 Q-65） |
| 新增 | 测试 | 库对照（Momoa vs 官方 `json5`）/JSON5 特性/错误行列/复制语义/搜索模型/**高亮 token 与主题/降级**/19 语言/开关/渲染器契约；vendor 版本/许可/内联校验；CDP M37 |
| 修改 | 主需求 / DOC-06 / DOC-08 / DOC-09 / DOC-12 / DOC-13 / AGENTS | 实现后同步：第 11 个开关、选中/搜索/分段/自动刷新兼容、自绘预览例外说明 |
| 上游建议（不在本仓库） | DSH `packages/util/code-language/src/index.ts`、`packages/client/ui-primitives/src/markdown/highlight.ts` | 提议补 `json5: ['json5']`（+ `SHORT_BY_LANGUAGE`）、`LANG_ALIASES` 与 `LAZY_GRAMMARS` 的 `json5`；合入后原生「代码」视图支持 `.json5`，插件可检测并复用宿主高亮（§1.5.2，Q-76） |
| 无改动 | `index.js` / `host/*` | 不新增 Host 路由、不读文件、不写文件 |

---

## 3. 术语

| 术语 | 定义 |
| --- | --- |
| JSON 树视图 | 本插件注册的文档预览渲染器正文：按 AST 显示对象/数组/标量，可折叠展开；用户可见标题暂定「JSON 树」 |
| 源码视图 | 同一渲染器内的原文只读视图：保留注释、缩进、引号与换行，带行号；解析失败时自动进入 |
| 折叠/展开 | 容器节点隐藏/显示其子节点；折叠行显示 `{…}` 或 `[…]` 与子项数量 |
| 节点/路径 | AST 节点；路径从 `$` 起，形如 `$.nested.level1`、`$.items[0]`、`$["key with spaces"]`（与宿主 `JsonTree` 的路径格式一致） |
| 渲染器（document preview renderer） | 通过 `ctx.documentPreviews.register` 注册的文件预览实现；与插件 `sidebarRightTabs` 的 tab 类型无关 |
| 宿主 `text` 标签 | DSH 原生文件预览标签（kind `text`），文件和标签体系不变；本需求只替换/追加它的正文渲染器 |
| JSON5 | <https://json5.org/> 定义的 JSON 超集；JSONC（注释+尾逗号）包含在 JSON5 语法范围内 |
| 打开方式 | 宿主预览标题栏查看器下拉菜单（`data-document-viewer-menu`），展示所有匹配渲染器与纯文本 |

---

## 4. 功能需求

### FR-46 渲染器接入（P0）

- **入口**：文件树点击、宿主文件链接等既有入口仍由插件/宿主打开到原生 `text` 标签；不新增点击拦截。文件后缀命中 `.json`、`.json5`、`.jsonc` 时，宿主按注册优先级默认选中本插件渲染器。
- **注册**：
  - `ctx.documentPreviews.register({ id: 'dsh-files-workbench/json', extensions: ['json', 'json5', 'jsonc'], priority: 'extension', title: 本地化「JSON 树」, loading: 'renderer', wrap: true })`（具体 id 名称以实现为准，需全局唯一）。
  - 同一 id 的正文注册到 keyed Session 子 slot `sidebar.right.tab.document`（通过 `ctx.slots.inject` 等待子 slot，注册/注销由 `ctx.effect` 持有）。
  - 不注册 `sidebarRightTabs` 页面/tab 类型；不修改 `ensurePreviewPane`、`openResource` 包装层、文件树点击拦截、多标签/原位模式逻辑。
- **候选与切换**：宿主候选顺序按 `extension` 优先于 `builtin`，因此 `.json`/`.jsonc` 的顺序为「JSON 树（默认）→ 宿主代码 → 纯文本」；`.json5` 为「JSON 树 → 纯文本」（宿主代码高亮表不含 json5，本期不新增第二个代码渲染器）。用户可用宿主「打开方式」随时切换；选择由宿主保存在标签内存 store（不持久化，刷新/重开后按默认候选顺序回归），插件不另存。
- **读取**：`loading: 'renderer'` 时正文自己读取。使用插件已注入的宿主既有只读远程（`ctx.remote.workspaceFiles.read` 分页，必要时 `readBytes`；不新增路由、不直接 `fetch`）：
  - 从 `resourceAddress`（或 slot 提供的 `resourceAddress` prop）解析 sessionId/path，只读该地址所属会话的文件；
  - 同一标签同一时刻只有一次在途读取；标签关闭、卸载、`revision` 变化、重载时 abort 旧请求，旧结果不得覆盖新 revision；
  - 读取成功后调用 `content.loaded(version)`（版本取自 `useResource<'file'>` 的当前 metadata 或读取结果），失败时调用 `content.failed()` 并自绘错误态；`content.reload` 可用于重试；
  - 错误按宿主既有错误码映射到本地化文案：`workspace-file/not-found`、`workspace-file/not-text`、`workspace-file/not-regular-file`、`workspace-file/too-large`、`workspace-file/outside-workspace`、`gateway/bad-request`、载体/未知错误；重试策略与宿主 `emptyFailureRecourse` 一致（`not-found`/`not-regular-file` 不提供无意义重试；`not-text`/`too-large` 提供后续能力入口；其余可重试）。
- **降级**：
  - `documentPreviews` 服务不存在/不可用（旧宿主、服务未加载）→ 不注册、不报错，只 `console.info('files-workbench: json preview unavailable')` 至多一次；JSON 仍走宿主原生预览；插件其它功能正常。
  - 若依赖宿主 `ui-primitives` 的组件（Q-72），`require` 失败也必须回退到原生预览/可用降级，不能崩溃。
  - 开关关闭时的行为见 FR-55。
- **数据/接口**：只读；不发送文件内容到网络；不改写 `resourceAddress`；不触碰宿主 `dsh.sidebar-right.v1.*`。

### FR-47 解析与 JSON5 支持（P0）

- **后缀与解析模式**：
  - `.json5`：JSON5 解析；
  - `.jsonc`：JSON5 解析（接受 `//`、`/* */` 注释与尾逗号；对合法 JSON 同样成立）；
  - `.json`：默认按严格 JSON 解析；若严格 JSON 失败但 JSON5 可解析，错误态提供「按 JSON5 查看」动作（仅当前标签内生效，不写文件、不改后缀）——最终以 Q-66 确认为准。
  - `.jsonl` / `.ndjson` / `.ipynb` 不注册本渲染器，保持宿主既有预览。
- **JSON5 语法覆盖**（以 <https://json5.org/> 与 <https://spec.json5.org/> 为准）：
  - 对象无引号键（ECMAScript IdentifierName，含 Unicode 标识符）、尾逗号；数组尾逗号；
  - 单引号字符串、双引号字符串、转义、反斜杠续行跨行字符串；额外空白字符；
  - 十六进制数、前导/尾随小数点、显式正号、`Infinity` / `-Infinity` / `NaN`；
  - 单行与多行注释；合法 JSON 必须是合法 JSON5。
- **解析器（复用成熟库，v0.3 修订）**：**不自写 JSON5 解析器/词法器**。主路径使用 `@humanwhocodes/momoa`（固定 `3.3.13`，Apache-2.0；§1.6.1 已实测兼容 JSON/JSONC/JSON5），`parse(text, { mode, ranges: true, tokens: true })` 得到 AST 与 tokens：
  - `.json` 用 mode `json`（严格）；`.jsonc` 用 mode `jsonc` 或 `json5`；`.json5` 用 mode `json5`；`.json` 严格失败后可按 Q-66 用 mode `json5` 重解析（仅当前视图，不写文件）；
  - 用库节点的 `range` 取源码原文（数字/大整数/字符串/键的原始字面量）、`type` 做类型显示、`members` 数组保序并保留重复键、`tokens`（含注释 token）供高亮；**不把 AST 转成普通 JS 对象渲染**，不拿 `evaluate`/`print` 的结果做展示/复制（Momoa `evaluate` 会把 `9007199254740993` 变成 `9007199254740992`、合并重复键语义；§1.6.1）；
  - 错误直接取库错误对象的 `line`/`column`/`offset` 与 message；适配层负责 BOM 剥离与 CRLF 行列换算；
  - 降级：库不可用/不兼容时用官方 `json5@2.2.3`（MIT，仅值解析，需对照验证，保真度会下降）或宿主原生预览兜底；不引入 `eval`/`Function`/网络；固定版本、构建内联、保留 LICENSE/NOTICE（Q-77、Q-79、V-89）。
- **显示语义**：
  - 字符串按解码后的内容显示（树中带引号呈现），键按解码后显示；数字按**源码字面量**显示（`0xdecaf`、`+1`、`.8675309`、`8675309.`、`Infinity`、`NaN`、`9007199254740993` 原样），**必须取 Momoa 节点的 range 原文**（Number 节点的 `value` 会丢大整数精度），不丢精度、不归一化；
  - `true`/`false`/`null` 按关键字显示；
  - 对象的键顺序按源码顺序呈现（用 AST `members` 顺序，不用 JS 对象键枚举）；
  - `__proto__`、`constructor`、`prototype` 等键作为普通数据键显示、搜索、复制，不得污染原型。
- **错误定位**：语法错误（缺括号/引号/冒号、非法转义、尾随内容、非法数字、非法键、未闭合注释等）使用 Momoa 错误对象给出的 **1-based `line`/`column`、`offset` 与 message**，再由 UI 加上本地化前缀与所在源码行；不得只显示浏览器原始 `JSON.parse` 报错。错误对象统一为 `{ line, column, offset?, message }`。
- **编码与不可读输入**：UTF-8 BOM 剥离后再解析；CRLF/CR 统一用于行列计算但源码视图保留原换行样式；NUL/非文本由宿主错误码处理（`not-text`）。

### FR-48 树视图与折叠展开（P0）

- **默认状态**：打开有效 JSON/JSON5 文件默认树视图；根节点展开，顶层子节点可见；容器子节点默认折叠（只有摘要行）；空对象 `{}` / 空数组 `[]` 无折叠控件。大文件默认层级按 Q-71/FR-54。
- **节点行**：缩进 + 折叠箭头（仅非空容器有）+ 键名 + 冒号 + 值或摘要；摘要至少包含括号与子项数量，如 `{…} 3 个键`、`[…] 10 项`；展开后显示全部子行；字符串过长（默认超过 3 行或 200 字符，具体阈值实现定）在树中截断并可单独展开；自动换行遵从宿主 `wrap` 开关（渲染器声明 `wrap: true`，复用宿主工具栏的换行按钮，不另加同名控件）。
- **折叠交互**：
  - 点击折叠箭头或键名切换；点击值/选中文本不触发折叠（避免复制/选择时误折叠）；
  - 折叠隐藏所有后代行；展开恢复；折叠/展开不改变数据或滚动位置到不可预期位置；
  - 工具栏提供「全部展开」「全部折叠」按钮（禁用态在加载/错误/源码视图）；「展开到层级」为 P1；
  - 大节点：单层子项超过预算时分块渲染（如先显示 500 项 +「显示更多」），「全部展开」超过预算时限制并给出提示，不冻结（FR-54）。
- **键盘与无障碍**：容器行遵循 WAI-ARIA tree 模式：`role="tree"`、`role="treeitem"`、`role="group"`、`aria-expanded`、`aria-level`、`aria-controls`；roving tabindex；`↑/↓` 移动、`→` 展开或进入首个子节点、`←` 折叠或回到父节点、`Home/End`、`Space/Enter` 切换；箭头按钮可聚焦、有 19 语言 `aria-label`；焦点可见；折叠摘要对屏幕阅读器可读。
- **状态范围**：
  - 折叠状态按标签（sessionId + tab/content 地址 + 文件版本无关的路径集合）保存在内存；
  - 同一标签内切「树视图/源码」再切回、文件自动刷新/重载后按路径保留仍存在的折叠状态，删除的路径清理，新路径用默认；
  - 搜索跳转自动展开祖先并保留展开（FR-51）；关闭标签/卸载即释放；不写 `localStorage`，同路径不同会话/不同标签互不影响；
  - 宿主「打开方式」切到代码/纯文本再切回时是否保留折叠列为 P1（可做内存保留）。

### FR-49 节点操作与复制（P0）

- **入口**：节点行悬停/聚焦出现复制按钮（复用宿主 `Menu`/`JsonTree` 风格；键盘可打开）；**不接管全局 `contextmenu`**，避免与选中内容右键菜单（FR-52）和宿主默认菜单冲突；可选行内快捷复制标题。
- **操作项**：`复制值`、`复制 JSON`、`复制格式化 JSON`、`复制路径`（容器节点提供容器对应项；标量节点不显示无意义的容器项；文案 19 语言）。
- **输出规则**：
  - `复制值`：字符串 → 解码后的内容（不带引号）；数字/布尔/null → 原始字面量（`0xdecaf`、`+1`、`Infinity`、`NaN`、大整数原文）；对象/数组 → 格式化 JSON5（2 空格）。
  - `复制 JSON`：当前子树紧凑序列化；`复制格式化 JSON`：2 空格缩进；输出为合法 JSON5（对严格 JSON 数据同时是合法 JSON）；**不得把 `Infinity`/`NaN` 变成 `null`，大整数不得丢位**；字符串双引号转义；注释与尾逗号不进入复制结果。
  - `复制路径`：`$` 起点的点/括号路径（与宿主 `JsonTree` 一致）：`$.scripts.build`、`$.dependencies["@types/node"]`、`$[0]`；根为 `$`。
  - 整篇复制（原文/格式化）为 P1，不做下载。
- **反馈与失败**：走既有剪贴板工具（`navWriteClipboard`，async API 优先 + 隐藏 textarea 回退）；成功显示对勾 +「已复制」约 1.6 秒；失败显示本地化「复制失败」；连续操作以最后一次为准；不用 `alert`。
- **体积上限**：序列化/复制结果超过阈值（建议 1 MiB）时提示「内容过大，未复制」并不执行；不冻结界面。

### FR-50 源码视图与解析失败（P0）

- **视图切换**：渲染器正文工具条提供「树视图 / 源码」切换（P0），默认树；源码视图显示原始文件内容与行号（只读），保留注释、引号、缩进与格式；切回树保留折叠状态。宿主「打开方式」仍可切到内置代码/纯文本（`.json`/`.jsonc` 有代码视图；`.json5` 至少纯文本）。
- **源码高亮**：**P0 必须做 JSON/JSON5/JSONC 源码语法高亮**（详见 FR-57，含注释、字符串、键、数字、关键字与标点）；同时保证等宽可读、行号、搜索、选中与换行/横向滚动；高亮失败/未加载时降级纯文本，不得阻塞主功能。
- **解析失败**：
  - 自动进入源码视图 + 错误条（文本 `JSON 解析失败：第 {line} 行，第 {column} 列` + 原因，19 语言），滚动并高亮出错行；
  - 源码其余内容仍可读、可滚动、可搜索、可选中入对话；
  - `.json` 严格解析失败但 JSON5 可解析时（按 Q-66），错误条提供「按 JSON5 查看」按钮，点击在当前标签内以 JSON5 重新解析并显示树；该切换不是文件修改；
  - 修正文件并自动刷新/重载后恢复树视图（保留存在路径的折叠状态）；错误条消失。
- **空态**：空文件或只有空白显示「文件为空」友好空态；只有注释/空白但无值显示「没有可显示的 JSON 值」；仍可切到源码。
- **读取失败**：按 FR-46 错误映射显示（如「文件不存在或不可读」「不是可读取的普通文件」「单页超过 2 MB 上限」等）；`too-large` 错误态同时提供「分段预览」入口（FR-53）；重试按错误码策略。
- **加载态**：读取/解析期间显示加载指示（不闪空白）；旧结果不覆盖新 revision；重载失败保留可读错误，不残留半棵树。

### FR-51 搜索集成（P0）

- **沿用 DOC-12**：`Ctrl+F` / `⌘F`（`Ctrl+Shift+F` 兜底）呼出既有浮动搜索条；`F3`/`Shift+F3`、输入框内 `Enter`/`Shift+Enter`、`Esc`（先关搜索条，`stopImmediatePropagation`）继续由既有搜索 UI 处理；插件搜索入口按钮（头部）必须出现在 JSON 预览中。扩展 `75-search-dom.js` 的 body 分类/文本映射以识别 JSON 自绘 DOM（新增 `data-files-workbench-json*` 标记），不得改动宿主节点。
- **树视图搜索**：
  - 搜索对象：整棵树（含折叠分支）的键文本与标量显示文本；大小写切换（Aa）沿用搜索条；容器摘要不参与命中（避免 `{…} 3 个键` 误命中）；
  - 计数与导航：显示当前/总数；`Enter`/`F3`/按钮循环跳转；命中位于折叠分支时**自动展开全部祖先**，滚动到该行并高亮键或值；折叠后跳下一个会重新展开；
  - 高亮：优先 CSS Custom Highlight API（仅本插件 DOM 文本节点），回退 body 级 overlay；清空搜索时清除；不使用 `innerHTML`；
  - 结果上限沿用 5,000 条；只在模型/已加载内容内扫描，不一次性挂载所有节点；搜索输入框聚焦时树键盘导航不响应；
  - 无结果时显示 `0/0` 与空结果提示（沿用现有搜索条文案）。
- **源码视图搜索**：对已加载源码按行搜索（行为与现有代码/纯文本搜索一致：高亮命中、上/下一个、大小写）；解析失败时仍可搜索源码；自动刷新后重扫。
- **开关**：`features.previewSearch` 关闭时按 DOC-12 移除入口/快捷键/高亮；JSON 渲染器不内置独立搜索 UI（可保留浏览器原生查找可见文本，折叠加未展开的命中不可见，属已知限制）。

### FR-52 选中内容入对话（P0）

- **沿用 DOC-08/10 的右键三项**：`复制选中内容` / `粘贴到新会话` / `粘贴到最近会话`，由既有 `installSelectionActions` 接管；扩展其 DOM 识别以包含 JSON 自绘正文（树/源码两个视图），仅在有非空选区且选区位于 JSON 正文内时接管，空选区保留宿主默认菜单。
- **引用格式**：
  - 源码视图：与代码预览一致，给出精确 1-based 行列 `Range: 起行:起列-止行:止列` + 围栏代码（语言按后缀 `json` / `json5`）；
  - 树视图：没有连续的源码行锚时使用 `textOnly`（**不编造行列**），引用为 `File: <绝对路径>` + 选中文本；summary 的 label 用文件名、body 用选中文本（与 Markdown 渲染型预览一致）；
  - 折叠摘要行文本也可选中并进入选区（按普通文本处理）。
- **开关与失败**：`features.selectionMenu` 关闭 → 右键恢复宿主默认；`features.addToChat` 关闭 → 仅剩「复制选中内容」；粘贴失败沿用 `chatFailed` 提示；不新增会话语义/接口。
- 树视图文本可正常用浏览器原生 `Ctrl/⌘+C` 复制；不阻止默认复制行为。

### FR-53 既有预览功能兼容（P0）

- **标题栏操作组**：复制路径、粘贴到新会话/最近会话、搜索图标、自动换行、重载、自动刷新控件、固定的「在文件树中定位」等既有入口保持不变并继续工作（由宿主和插件既有逻辑按绝对路径/标签工作，不依赖正文 DOM）。
- **标签与打开**：固定/取消固定、自动分栏、每文件新标签/原位替换、⌘/Ctrl 强制新标签、关闭所有、会话切换等不受影响；`.json`/`.json5`/`.jsonc` 仍以相同地址打开同一 `text` 标签；不创建第二个标签。
- **自动刷新与重载**：`features.hotReload` 仍只对齐宿主自动刷新控件（DOC-13）；自动刷新或手动重载时，本渲染器重新读取 + 解析（保留仍存在路径的折叠状态，FR-48）；旧读取结果不得覆盖新 revision；文件变为非法/合法时错误态与树正确切换；关闭标签 abort 在途读取，无未捕获异常。
- **超限单行 JSON（DOC-09）**：当读取返回 `workspace-file/too-large` 时，JSON 渲染器的错误态显示本地化的「单页内容超过 2 MB 上限」说明 + **与 DOC-09 相同的「分段预览」入口**（复用既有 `files-workbench-large-preview` 打开流程，`data-files-workbench-segmented-open` 探针；若宿主空态插槽不再触发，则由本渲染器直接渲染并复用同款样式/逻辑）；`features.segmentedPreview` 关闭时隐藏该入口；成功分段后行为与既有分段预览一致。
- **行定位参数**：宿主/插件既有 `openResource(address, { params: { line } })` 导航（代码/文件引用跳转）在 JSON 渲染器上仍有效：读取 `useTabInfo().navigation.params.line`，切到源码视图滚动/高亮该行；树视图可按 AST 源码区间展开包含该行的祖先并定位（至少不静默丢失）；未带 line 时保持默认树视图。
- **预览搜索**：按 FR-51；`features.previewSearch` 开关语义不变。
- **选中入对话**：按 FR-52；开关语义不变。
- **代码跳转（DOC-01）**：JSON 树/源码渲染器不在 `[data-code-preview]` 契约内，不参与符号跳转，不影响其它文件/宿主代码预览的点击跳转；不得在本渲染器上误加 `[data-code-preview]`/`[data-textpreview-plain]` 等宿主标记导致 `navHitTest` 误判。
- **宿主「打开方式」**：候选、下拉标题、当前标签的查看器选择均由宿主实现（选择存标签内存，不持久化）；插件不读写宿主预览 store；开关或渲染器注销时由宿主候选重算自然回退。

### FR-54 大文件、性能与安全边界（P0）

- **读取与解析阈值**（推荐默认，待 Q-70 确认；实现可按宿主上限与实测调整）：

  | 项 | 建议默认 | 超限行为 |
  | --- | --- | --- |
  | 树解析文件大小 | ≤ 5 MiB | 不构建树，显示源码视图 + 「文件过大，已切换到源码视图」提示 |
  | 源码行数（树解析） | ≤ 50,000 行 | 同上 |
  | AST 节点数 | ≤ 100,000 | 停止构建树，降级源码 + 提示 |
  | 嵌套深度 | ≤ 128 | 报告/提示嵌套过深，降级源码，不抛栈溢出 |
  | 单容器首屏子行 | 500 行（分块加载更多或虚拟化） | 只渲染已展开且限额内行；搜索仍覆盖模型全量（上限内） |
  | 全部展开总行数 | ≤ 5,000 行 | 按钮受限并提示「节点过多，无法全部展开」或分批展开 |
  | 复制结果 | ≤ 1 MiB | 提示「内容过大，未复制」 |
  | 搜索命中 | ≤ 5,000 条（与 DOC-12 一致） | 达到上限提示 |
  | 源码视图超大树文件 | 单页 5,000 行/2 MiB 由宿主 `read` 上限决定；按页读取并有「加载更多」/上限提示 | 超出自设总预算时提示改用宿主「打开方式 › 代码/纯文本」 |

- **性能**：只挂载已展开节点；树不把全部子节点一次性渲染；读取单在途、支持 abort；解析不得因异常输入卡死；解析/渲染性能以 1 MiB 常规 JSON 在目标机型上可接受为目标（具体阈值实测，V-79）；避免每次折叠重解析（复用 AST/模型）。
- **安全**：
  - 只读；不写文件、不写宿主存储、不改宿主 DOM；不新增 Host 路由；不直接 `fetch`；无网络请求；
  - 解析不使用 `eval`/`Function`；渲染只用文本节点（不用 `innerHTML`/`dangerouslySetInnerHTML`），键/字符串中的 `<script>` 等按文本显示；
  - 原型安全：AST/Map 承载；`__proto__` 等键显示、搜索、复制均正常且不污染对象；复制路径用安全转义；
  - 读数不改写文件、不缓存到持久化存储；关闭标签清空内存模型与折叠集合；所有读取按标签 signal/revision 中止并丢弃过期结果。
- **兼容已有边界**：宿主 `read` 的 `too-large`/`not-text`/`not-found`/`not-regular-file`/`outside-workspace`/`gateway/bad-request` 都按 FR-46 映射；`too-large` 与 DOC-09 联动（FR-53）；`not-text` 不显示树/不重试；二进制文件（`.bin` 等）不命中本渲染器（扩展名不匹配）。

### FR-55 功能开关（P0）

- **新开关**：第 11 个全局开关 `features.jsonPreview`（名称以实现为准；显示名 `JSON 预览（折叠与 JSON5）` / `JSON preview (folding & JSON5)`），默认 `true`，存入既有 `dsh-files-workbench.state.v1.features`。
- **入口**：「工作区树」菜单功能开关组第 11 行，探针 `data-files-workbench-toggle-json-preview`；勾选态=开关值；点击即时生效；不自动关闭菜单（沿用既有形态）。
- **语义**：
  - 开：注册 `documentPreviews` 渲染器与正文；`.json/.json5/.jsonc` 默认选 JSON 树；
  - 关：注销渲染器（dispose 注册/正文）；宿主候选立即重算，已打开且手动选择本渲染器的标签回到代码/纯文本（宿主 `selected` 找不到则取候选第一项）；新建/后续打开走宿主原生预览；重新打开后恢复注册与默认选择；
  - 只控制 JSON 树渲染器，不影响搜索、选中、分段、自动刷新等其它开关；开关关闭后 JSON 文件仍可用宿主搜索（代码视图）与宿主行为；
  - `documentPreviews` 不可用时开关仍可切换并持久化偏好，但没有渲染器效果、不报错。
- **菜单行数**：`toggleMenu()` 估算同步 +1 行（固定 16→17、未固定 14→15，按实际行高校正），避免菜单被裁切；19 语言新增键与现有 `NAV_MENU_STRINGS` 测试同步。

### FR-56 交互、无障碍、国际化、测试与文档（P0/P1）

- **交互与视觉**：正文工具条使用宿主设计 token（`--dsw-alias-*`、`--ds-font-family-code`、`--dsw-radius-sm` 等），不硬编码颜色；亮/暗主题、RTL 方向正确；窄分栏（< 400px）工具条按钮收进溢出菜单或只留图标但保留 `aria-label`/tooltip；加载/空/错误/正常态不抖动；折叠箭头、缩进引导线、行悬停高亮与焦点环清晰可辨。
- **无障碍**：按 FR-48 实现 ARIA tree、键盘操作与焦点可见；复制按钮/模式切换/全部展开/全部折叠均可键盘触发；错误条与加载状态用 `aria-live`/`role=status`（不打断屏幕阅读器）；图标按钮都有本地化 `aria-label`。
- **国际化**：新文案放独立命名空间（如 `filesWorkBenchJson`）+ 独立分节（如 `81-json-strings.js`），19 个 locale 全补齐；键集合/非空由测试守护；不出现英文占位；解析器原始消息如需展示应包在本地化框架内（`JSON 解析失败：第 X 行，第 Y 列` 本地化；详情可为英文技术信息）。不出现「官方推荐」等违规措辞。
- **测试**：
  - 解析模型单测：复用 Momoa 后的 JSON5 全特性、错误行列（line/column/offset）、AST range、根标量、BOM/CRLF、重复键、`__proto__`、深度/节点上限、复制序列化（raw 原文保真）、路径格式化；与官方 `json5` 的对照夹具（V-89）；
  - 库合规测试：Momoa 版本固定（3.3.13）、LICENSE/NOTICE 存在、vendor 内联产物与新鲜度、无新增运行时依赖安装/无网络；若选 Prism 则同样固定版本+许可；
  - 高亮单测（FR-57）：JSON5 全部 token 类型（注释/键/字符串/数字/关键字/标点）、错误片段不染色、超长行退化、token 拼接文本等于原文、主题变量回退、高亮器缺失降级；
  - 折叠/搜索模型单测：默认层级、展开/折叠集合、全部展开限额、搜索匹配（键/值/大小写/自动展开祖先/折叠计数）、路径保留与清理；
  - 文案测试：19 语言键集合与代表性值；
  - 客户端契约测试：渲染器注册/注销与开关、DOM 标记与搜索/选中分类、不碰宿主节点/存储、无 Host 路由；
  - 样例测试：`docs/demo/json5-demo.json5` 必须可被 Momoa（mode json5）解析，结果与预期关键字段一致（含大整数原文字面量、`-0xFF`、`Infinity`、`NaN`、Unicode 键、`__proto__`、重复键等）；`docs/demo/jsonl-demo.jsonl`/`ndjson-demo.ndjson` 逐行严格 JSON、`notebook-demo.ipynb` 严格 JSON 的校验（格式样例有效性）；
  - 构建/检查：`npm run build`、`npm test`、`npm run check` 全绿；CDP/隔离宿主完成 M37 清单（附录 A）。
- **文档（实现后）**：更新主需求、DOC-06（第 11 个开关）、DOC-08/10（选中支持 JSON 树/源码）、DOC-09（too-large JSON 入口由 JSON 渲染器承接）、DOC-12（搜索支持 JSON 树/源码）、DOC-13（自动刷新兼容）、AGENTS（自绘预览例外/规则 18 补充，含高亮实现、宿主高亮机制与第三方库来源/许可）、实现记录新节与 M37、README/DETAIL 19 语言（补充 JSON5 源码高亮）、CHANGELOG；版本按 minor 升 `0.20.0`；记录 Momoa/Prism 版本与 Apache-2.0/MIT 许可来源；如提 DSH 上游则另记 issue/PR 链接。


### FR-57 JSON/JSON5/JSONC 源码语法高亮与树类型着色（P0，v0.2 补充）

- **现状与目标**：`.json5` 在宿主原生预览里无语法高亮（§1.5.1 已说明三处白名单缺失）；本需求要求插件自己的 JSON 渲染器在**源码视图**和**树视图**都提供语法高亮，不依赖宿主升级；**token 化复用 Momoa 的 `tokenize`/AST `tokens`（v0.3 修订，不再自写 tokenizer）**：
  - 源码视图：按语言规则给 token 着色——注释（`//` 行注释、`/* */` 块注释，含未闭合到文件尾的注释）、键（带引号字符串键、无引号标识符键）、字符串（单引号/双引号、转义序列、反斜杠续行跨行字符串）、数字（十六进制、前导/尾随小数点、显式正负号、`Infinity`/`-Infinity`/`NaN`）、关键字 `true`/`false`/`null`、标点（`{ } [ ] : ,`）；非法/未识别片段保持普通前景色，不把错误文本染色成合法 token；
  - 树视图：键、字符串值、数字、关键字、标点使用与源码视图同源的类型色（与宿主 `JsonTree` 的层次/视觉一致），折叠摘要行保持摘要色；
  - `.json` / `.jsonc` / `.json5` 三种扩展名都做源码高亮（严格 `.json` 也用 JSON 语法高亮；`jsonc`/`json5` 用 JSON5 规则，含注释/尾逗号/无引号键/单引号）。
- **颜色与主题**：token 颜色使用宿主已经提供的全局 CSS 变量 `--shiki-token-comment`、`--shiki-token-string`、`--shiki-token-string-expression`、`--shiki-token-constant`、`--shiki-token-keyword`、`--shiki-token-punctuation`、`--shiki-token-function`、`--shiki-token-parameter` 等（`ui-theme/src/styles/shiki.css` 已有亮/暗两套值）；缺失时回退 `--dsw-alias-*` 前景/次级色与默认色。**不新增硬编码颜色**；亮/暗主题自动切换；RTL 下 token 顺序与标点显示正确。
- **渲染与安全**：
  - token 来自 Momoa（`tokenize(text, { mode })` 或 `parse(...).tokens`）；如需键/字符串区分，用“后随冒号”或 AST `members` 的 name/range 判断；token 文本用源区间切片，空白区间按原文补齐；以 React 文本节点/`span` 渲染，**禁止 `innerHTML`/`dangerouslySetInnerHTML`**；键/字符串里的 `<script>`、`<img onerror>` 等按源码文本显示；
  - 高亮不能改变文本内容与换行（复制/搜索结果/选中文本必须仍等于原文）；行号仍由行 gutter 独立渲染，不把行号纳入高亮/复制；
  - 搜索高亮（FR-51）与选中内容入对话（FR-52）在带高亮 token span 的 DOM 上仍正常工作：token span 内文本节点可被 `Range` 选中、`textContent` 拼接等于原文；CSS Custom Highlight API / overlay 命中 token 内的文本节点；不得因高亮拆分节点破坏选区行列计算。
- **降级**：
  - Momoa 未加载、`tokenize` 抛错或未识别语法时：源码仍以纯文本 + 行号显示，不阻塞解析、树视图、搜索、选中、复制；高亮失败永远不能阻断主流程；
  - 语法错误文件：`parse` 失败不等于不能高亮——可单独调用 `tokenize`（实测 `{ a: }`、`{ a: 1` 仍能返回 tokens）按 token 着色；若 `tokenize` 也抛错（如未闭合字符串），整段源码退回纯文本；错误位置由 FR-50 错误条/行高亮呈现；不因高亮吞掉错误；
  - 单行超长（建议采用宿主同款上限：行长 ≥ 约 1,000 UTF-16 单元的行整行不 tokenize，避免正则/扫描卡顿，V-87 实测后确定）；大文件阈值与 FR-54 一致，超阈值源码仅按预算加载并降级；
  - 树视图解析失败不渲染树，高亮只服务源码视图。
- **实现选型**（§1.5.3 与 §1.6 已调研，Q-75 确认，**优先复用库**）：
  - **首选（推荐）**：直接复用 **Momoa 的 `tokenize`/AST `tokens`**（JSON5 模式已含注释/字符串/数字/标识符/关键字/标点 token；不需要再引入高亮库、也不自写 tokenizer）；把 token 类型映射到 `--shiki-token-*` 即可；
  - 若 Q-75 选择独立高亮库：**PrismJS 1.30.0 的 `prism-json5` 组件**（MIT，需 `prism-json` + core；固定版本、保留许可声明、以 `Prism.tokenize` 输出 token 渲染）；highlight.js 11.11.2+ 的 JSON grammar 支持 JSON5（BSD-3-Clause，需自定义构建，备选）；Shiki 不自行打包（宿主已内置但没有插件可用入口，§1.5.3）；
  - **上游路线（不阻塞本期）**：向 DSH 提 issue/PR 补 `json5`（§1.5.2）；若宿主版本已升级（`languageForPath('x.json5') === 'json5'` 或 `CODE_HIGHLIGHT_EXTENSIONS.includes('json5')`），插件可检测并优先复用宿主 `CodeBlock`/`useCodeHighlighter`（若插件能通过冻结模块表取到），失败则回退 Momoa tokens；
  - 若引入第三方高亮库：版本固定、license 文件/头注释齐全、无网络/eval/Function、不得显著增加单文件包体（建议增量 ≤ 40 KB，以实测为准），并补 V-87 的性能/包体验证。
- **无新增文案**：高亮不产生新用户可见字符串；如果提供“语法高亮”开关则是新文案/开关（本期不做，随 JSON 渲染器整体开关即可，Q-68）。

---

## 5. 交互与视觉

### 5.1 布局示意

```
宿主预览标题栏：[路径…] [JSON 树 ▾] [自动换行] [重载] [搜索] [复制路径] [粘贴到…] …
──────────────────────────────────────────────────────────────────────────────
正文工具条：    [树视图 | 源码]   [全部展开]   [全部折叠]   （窄栏时折叠为图标/更多）
──────────────────────────────────────────────────────────────────────────────
  ▾ {                                                    ← 根节点，默认展开
      name: "dsh-files-workbench"
      version: "0.20.0"
    ▸ nested: {…} 3 个键                               ← 折叠摘要，点击箭头/键名展开
    ▸ items: […] 10 项
      hexadecimal: 0xdecaf
      infinity: Infinity
    ▸ users: […] 2 项
    }
──────────────────────────────────────────────────────────────────────────────
来源视图： 1 | // JSON5 预览验证文件 …            （树/源码切换，保留原文与注释）
           2 | {
           3 |   name: 'dsh-files-workbench',
```

> 宿主标题栏的查看器下拉（`JSON 树 ▾`）由宿主渲染；我们的正文只加工具条和内容，不绘制标题栏、不修改宿主头部。

### 5.2 关键文案（zh / en，19 语言同步）

| 用途 | 中文 | English |
| --- | --- | --- |
| 渲染器标题（宿主打开方式） | `JSON 树` | `JSON tree` |
| 视图切换 | `树视图` / `源码` | `Tree` / `Source` |
| 全部展开 / 全部折叠 | `全部展开` / `全部折叠` | `Expand all` / `Collapse all` |
| 折叠/展开 aria | `展开（{count} 项）` / `折叠（{count} 项）` | `Expand ({count} items)` / `Collapse ({count} items)` |
| 复制菜单 | `复制值` / `复制 JSON` / `复制格式化 JSON` / `复制路径` | `Copy value` / `Copy JSON` / `Copy formatted JSON` / `Copy path` |
| 复制反馈 | `已复制` / `复制失败` / `内容过大，未复制` | `Copied` / `Copy failed` / `Too large to copy` |
| 解析错误 | `JSON 解析失败：第 {line} 行，第 {column} 列` | `Invalid JSON: line {line}, column {column}` |
| JSON5 回退（`.json`） | `按 JSON5 查看` | `View as JSON5` |
| 加载/重试 | `加载中…` / `重试` | `Loading…` / `Retry` |
| 空态 | `文件为空` / `没有可显示的 JSON 值` | `Empty file` / `No JSON value to display` |
| 超限提示 | `文件过大，已切换到源码视图` / `内容过大，无法全部展开` | `File is too large for the tree view; showing source` / `Too large to expand all` |
| 开关 | `JSON 预览（折叠与 JSON5）` | `JSON preview (folding & JSON5)` |
| 旧宿主提示 | `JSON 预览不可用，已使用宿主预览`（可选，轻提示/console） | `JSON preview unavailable; using the host preview` |

要求：短、直接、与宿主既有按钮风格一致；不使用内部术语（AST、revision、DOM）作为用户文案。

### 5.3 快捷键与焦点

| 场景 | 行为 |
| --- | --- |
| 树节点键盘 | 见 FR-48（↑/↓/←/→/Home/End/Enter/Space） |
| 搜索 | `Ctrl/⌘+F`、`Ctrl+Shift+F` 兜底、`F3`/`Shift+F3`、输入框 `Enter`/`Shift+Enter`、`Esc` 优先关搜索条（沿用 DOC-12） |
| 菜单/复制 | 宿主 `Menu` 或本组件 popup 的既有键盘导航；`Esc` 关菜单；不新增全局快捷键 |
| 鼠标 | 点击箭头/键名折叠；点击值文本选择；悬停/聚焦显示复制入口；不因拖选文本触发折叠 |

---

## 6. 边界与降级

| 场景 | 行为 |
| --- | --- |
| `.json` 合法 | 默认 JSON 树；可折叠/展开、搜索、选中入对话、复制、源码切换 |
| `.json5` / `.jsonc` 合法 | 同上；JSON5 语法全部接受；源码保留注释/尾逗号 |
| `.jsonl` / `.ndjson` / `.ipynb` | 不注册 JSON 树渲染器（Q-65 未确认纳入时）：保持宿主「代码」预览（宿主 `json` 扩展名表含这三个后缀，已有 JSON 语法高亮）或纯文本；不按单个 JSON 解析、不报解析错误；若 Q-65 确认追加支持，按新 FR/AC 处理 |
| `.json` 含 JSON5 扩展语法（按 Q-66） | 严格解析失败 → 源码 + 错误条 + 「按 JSON5 查看」按钮；点击后以 JSON5 显示树；不写文件 |
| 语法错误（任一扩展名） | 错误条含 1-based 行/列与原因；源码视图自动展示并定位/高亮出错行；半棵树不残留 |
| 解析错误后文件被修正 | 自动刷新/重载后重新解析成功 → 树恢复（保留仍存在路径的折叠），错误条消失 |
| 根为标量（字符串/数字/布尔/null） | 单行根节点正常展示；可复制、可搜索、源码切换 |
| 空文件 / 仅空白 | 空态「文件为空」；不崩溃；可切源码 |
| 仅注释/空白的 JSON5 | 空态「没有可显示的 JSON 值」；不崩溃；可切源码 |
| BOM / CRLF / CR / Unicode | 正常解析；行列基于规范化行计算；源码保留原文换行；Unicode 键/字符串/emoji 正常显示/搜索/复制 |
| 非法 UTF-8 / NUL / 非文本 | 宿主错误码 `not-text` 映射为本地化错误；不渲染树；不重试（无意义） |
| 文件不存在 / 是目录 / 符号链接拒绝 | 错误映射与宿主一致（`not-found`/`not-regular-file`）；不提供无意义重试；符号链接先走既有解析逻辑（插件既有软链接功能不变） |
| 读取/网络/宿主服务失败 | 可重试错误（带本地化原因）；重试/重载重新读取；旧结果作废；`console.warn` 至多一次，不刷屏 |
| `workspace-file/too-large`（单行 > 2 MiB 等） | JSON 渲染器错误态显示本地化超限说明 +「分段预览」入口（复用 DOC-09 流程）；`features.segmentedPreview` 关闭时隐藏；不崩溃 |
| 超树阈值（大小/节点/深度/行数） | 自动降级源码视图 + 提示；不卡死；可切宿主「打开方式 › 代码/纯文本」看完整；源码搜索/复制在预算内有界 |
| 根数组 10 万项 / 单层大量子项 | 默认分层渲染，首屏分块（如 500 行 + 显示更多）；全部展开受限并提示；不一次挂载全部 DOM |
| 搜索命中在折叠分支 | 计数包含；跳转时自动展开所有祖先、滚动并高亮；再折叠不改变计数 |
| 搜索无结果 | `0/0` 提示（沿用既有搜索条）；不改变树状态；清空高亮 |
| 搜索条打开时按 Esc | 优先关闭搜索条（DOC-12 既有顺序）；第二次 Esc 再按宿主/其它层处理 |
| 关闭 `features.previewSearch` | 移除搜索入口/快捷键/高亮；树/源码仍可读；不新增独立搜索 |
| 关闭 `features.selectionMenu` / `features.addToChat` | 独立按 DOC-08 生效；JSON 渲染器不绕过开关 |
| 关闭 `features.segmentedPreview` | 超限 JSON 不显示分段入口；其它行为不变 |
| 关闭 `features.hotReload` | 宿主自动刷新关闭（既有逻辑）；手动重载仍重新读取并保留折叠（存在路径） |
| 关闭 `features.jsonPreview` | 注销 JSON 渲染器；新建/当前标签回退宿主候选（代码/纯文本）；重新打开立即恢复默认 JSON 树；偏好持久化 |
| 旧宿主无 `documentPreviews` / 无宿主组件 | 不注册、无报错、一次 console.info；JSON 保持宿主原生预览；其它功能正常；开关仍可切换并保存偏好 |
| 宿主升级改 `documentPreviews`/slot 契约 | 检测失败即降级；不阻断插件加载；按 V-85 复测 |
| 同一文件多标签/同路径不同会话 | 状态按标签/session+地址隔离；读取归属地址所属会话；互不串扰 |
| 用户在宿主「打开方式」选代码/纯文本 | 宿主切换并在标签内存中记住；我们的正文卸载；刷新/重开后按默认候选回归；切回 JSON 树后按该标签默认/保留状态（P1 保留折叠） |
| 多标签自动刷新同时发生 | 每标签独立 abort/revision；不互相覆盖；无未捕获异常 |
| 宿主/插件以 `params.line` 打开 JSON | 源码视图滚动/高亮该行（树视图展开到包含该行的节点）；不崩溃、不修改文件；无 line 不改变默认树视图 |
| 其它插件也注册 JSON/JSON5 渲染器 | 宿主按优先级/后缀长度/注册顺序排序，候选同时出现在「打开方式」；本插件不注销其它渲染器；可用第 11 个开关退回 |
| 嵌套过深/极端输入 | 深度上限检测后降级源码 + 提示；不栈溢出；不抛未捕获异常 |
| 重复键 | 树按源码顺序显示全部键值对（不合并）；非阻塞提示（P1）；复制按 AST 保留（见 FR-49/Q-73） |
| `__proto__` / `constructor` / `prototype` 键 | 普通数据显示/搜索/复制；不污染原型；不丢键 |
| 复制超限 / 剪贴板拒绝 | 本地化提示；不弹 alert；不冻结 |
| 超大字符串/巨长单行 | 树中截断显示并可展开；超过复制上限拒绝；不一次性渲染为巨大 DOM |
| JSON/JSON5/JSONC 源码语法高亮 | 注释/字符串/键/数字/关键字/标点按 token 着色；树视图类型同源配色；扫描器按扩展名自动选规则（`.json` 严格、`.jsonc/.json5` JSON5）；亮/暗主题由 `--shiki-token-*` 切换（FR-57） |
| 高亮 token 与搜索 / 选区 | token span 内文本可被 `Range` 选中、`textContent` 拼接等于原文；搜索高亮命中 token 内文本；行号/复制/入对话文本不受影响（FR-51/52/57） |
| Momoa 未加载/内联失败/`tokenize` 抛错 | JSON 渲染器降级：优先宿主原生预览（不注册/注销渲染器）或官方 `json5`/纯文本兜底；源码仍可读；不影响插件加载；不弹错误、不卡死 |
| 高亮 `tokenize` 失败、语法错误或未识别 | 解析失败时仍可单独 tokenize 的按 tokens 着色（`{ a: }` 等实测可用）；`tokenize` 抛错（如未闭合字符串）则整段源码纯文本 + 行号；错误条仍显示；树/搜索/选中/复制不受阻 |
| 超长行高亮 | 单行 ≥ 约 1,000 UTF-16 单元整行不着色（沿用宿主 `TOKENIZE_MAX_LINE_LENGTH` 思路）；不阻塞界面；纯文本仍可读（V-87） |
| 宿主升级后已支持 `.json5` 高亮 | 检测 `languageForPath('x.json5') === 'json5'`（或 `CODE_HIGHLIGHT_EXTENSIONS.includes('json5')`）后优先复用宿主 `CodeBlock`/`useCodeHighlighter`；拿不到/失败则回退内置 tokenizer；不影响既有行为（Q-76、V-86） |
| 引入第三方高亮库（若 Q-75 选择 Prism 等） | 固定版本、保留 license、无网络/`eval`/`Function`、不用 `innerHTML`（tokenize 后文本渲染）；包体增量有预算；不新增运行时依赖安装步骤 |
| RTL 语言 | 工具条/树缩进按方向正确；文本/路径方向处理；不破坏宿主 RTL |
| 窄分栏 | 工具条响应式折叠为图标/更多菜单；aria-label/tooltip 仍在；不溢出遮挡 |
| 卸载/关闭标签/关闭所有 | abort 所有读取、清空内存 AST/折叠/搜索状态；无泄漏；无 console error |

---

## 7. 数据与权限

- **只读**：不写文件、不新建/删除文件、不修改工作区；不读取任何会话/工作区之外的文件；仅通过 `resourceAddress` 指向的 sessionId/path 使用宿主既有 `ctx.remote.workspaceFiles.read` / `readBytes`。
- **不新增 Host 路由**：`index.js`、`host/*` 不改；不新增 LSP/HTTP 路由；不申请工具/命令权限；不联网（不使用 HTTP、CDN、下载）。
- **宿主公开 API**：
  - `ctx.documentPreviews.register(...)`（预览渲染器扩展点）与 `ctx.slots.inject('sidebar.right.tab.document')`（正文 slot）；
  - `ctx.remote.workspaceFiles.read` / `readBytes`（既有只读远程）；
  - `useTabInfo` / `useResource`、`content` 的 `loaded/failed/reload`、`wrap` 属性、`scrollportRef`；
  - 宿主 `ui-primitives` 的 `JsonTree`/`Menu` 仅在 Q-72 确认时按冻结模块表引用，必须有缺失降级；不直接引用宿主源码/内部模块；
  - 高亮颜色使用宿主已注入的全局主题变量 `--shiki-token-*`（`ui-theme/src/styles/shiki.css` 的亮/暗值）与 `--dsw-alias-*`；不改宿主样式表、不注入覆盖宿主变量的全局规则；
  - 第三方库：**Momoa 3.3.13（Apache-2.0）** 作为解析/词法/tokens 依赖，固定版本 vendor（含 LICENSE/NOTICE）并在构建时内联；若 Q-75 另选高亮库（PrismJS `prism-json5`，MIT）同样固定版本 + 许可声明；不新增运行时依赖安装、不联网加载 CDN；
  - 插件既有 store（`features.jsonPreview`）、`navWriteClipboard`、搜索（DOC-12）、选中（DOC-08）、大文件预览（DOC-09）、自动刷新（DOC-13）；
  - 不读写宿主 `dsh.sidebar-right.v1.*`、不读写宿主预览 store、不修改宿主 DOM/节点、不派发合成事件改写宿主行为。
- **持久化**：仅沿用 `localStorage['dsh-files-workbench.state.v1']` 的 `features.jsonPreview`（全局偏好）；折叠状态、搜索状态、解析结果、视图模式（树/源码）都是标签内存，不写存储；关闭标签释放。
- **安全**：文本渲染不使用 `innerHTML`/`dangerouslySetInnerHTML`（高亮 token 也必须渲染为文本节点/`span`）；不使用 `eval`/`Function`；解析器采用 AST/Map/数组，防原型污染；写剪贴板失败本地化；对错误详情不直接拼 HTML；高亮库（若引入）必须通过 token 输出渲染，不把源码当 HTML 插入。
- **资源**：读取有界、可中止；解析/渲染/高亮有阈值（FR-54/FR-57）；高亮器单例/缓存不随标签无限增长；超长行与超阈值文件不 tokenize；AST/源码/搜索上下文内存有上限；源文件不整份长期驻留超过树阈值（源码视图按页/预算加载；超过预算提示切宿主代码预览）；引入第三方库需记录包体增量与许可（V-87）。
- **许可与依赖**：复用 `@humanwhocodes/momoa@3.3.13`（Apache-2.0）需保留 LICENSE/NOTICE 与版本来源、构建时固定版本内联；官方 `json5@2.2.3`（MIT）仅测试对照/降级；PrismJS（MIT）/highlight.js（BSD-3-Clause）若被选为高亮备选同样保留许可与版权头；**不新增运行时依赖安装步骤**，不改变现有 package 运行时依赖结构；必要的构建期生成/校验脚本优先零额外依赖或仅 dev 依赖（Q-79）。不再使用自写/移植 JSON5 解析器（用户要求复用成熟库）。

---

## 8. 验收标准（AC-156…AC-186）

| 编号 | 验收标准（Given/When/Then，可判定） | 对应 FR |
| --- | --- | --- |
| AC-156 | 用隔离宿主打开 `.json` / `.json5` / `.jsonc`：默认渲染器为「JSON 树」且宿主预览标签仍为同一 `text` tab；`.jsonl`/`.ndjson`/`.ipynb` 不进入 JSON 树；不注册新 tab 类型、不拦截 `openResource`；宿主标题栏、分栏/多标签/原位模式无变化；固定、分栏、定位、复制路径等既有流程仍正常 | FR-46 / FR-53 |
| AC-157 | 打开 `.json`：宿主「打开方式」候选包含 JSON 树（默认）、代码、纯文本；切换到代码/纯文本后立即生效，同一标签存活期间保持，刷新/重开后按默认候选回归 JSON 树（插件不写自己的选择存储）；`.json5` 候选包含 JSON 树与纯文本；`documentPreviews` 注册优先级高于内置代码 | FR-46 |
| AC-158 | 打开合法嵌套 JSON：根节点展开，顶层子节点可见，嵌套容器默认折叠并显示 `{…}`/`[…]` 与子项数量；空对象/空数组无折叠箭头；点击箭头或键名展开/折叠，折叠时其后代全部隐藏，展开时恢复；点击值文本只选中不折叠 | FR-48 |
| AC-159 | 树视图获得焦点后：↑/↓ 移动节点、→ 展开或进入子节点、← 折叠或回父节点、Home/End、Enter/Space 切换均可用；`aria-expanded`/`aria-level`/`role=treeitem` 正确同步；折叠/展开控件有本地化 aria-label 且可 Tab 聚焦 | FR-48 |
| AC-160 | 点击「全部展开」：限额内所有容器展开；点击「全部折叠」：只剩根行；大节点下全部展开受限并显示本地化提示，不冻结；单层超过 500 项时按分块显示且可加载更多（或等效虚拟化），不全量挂载 DOM | FR-48 / FR-54 |
| AC-161 | 折叠 `$.nested.level1` → 切到源码再切回树 → 仍折叠；文件自动刷新/重载且结构未变 → 仍折叠；删除该节点后其路径从状态中清理；新节点按默认折叠；关闭标签后重新打开恢复默认；同路径不同标签/会话互不串扰 | FR-48 |
| AC-162 | 打开 `docs/demo/json5-demo.json5`：不出现解析错误；注释、单引号、双引号、无引号键（含 Unicode 键）、跨行字符串、对象/数组尾逗号、十六进制、正号、前导/尾随小数点、`Infinity`/`-Infinity`/`NaN`、`__proto__`/`constructor` 键全部正确显示；源码视图可见全部注释与原始格式；树中长字符串截断可展开 | FR-47 / FR-50 |
| AC-163 | 构造非法 JSON5（缺右括号、未闭合字符串/注释、非法转义、尾随内容）：错误条显示 1-based 行/列与本地化原因；自动进入源码视图并高亮出错行；不崩溃、不空白；修正文件后自动刷新恢复树视图；再次非法后错误态重新出现 | FR-47 / FR-50 |
| AC-164 | `.json` 含 `//` 注释/尾逗号（按 Q-66 结论）：默认严格解析失败并显示错误条与「按 JSON5 查看」按钮；点击后以 JSON5 解析显示树且不修改文件；纯非法内容不出现按钮；`.jsonc` / `.json5` 直接解析成功 | FR-47 / FR-50 |
| AC-165 | 根为字符串/数字/true/null 的 JSON 文件可正常显示单行根节点；空文件显示「文件为空」；仅注释/空白的 JSON5 显示「没有可显示的 JSON 值」；BOM/CRLF/Unicode/emoji 正常；NUL/非文本走本地化 `not-text` 错误 | FR-47 / FR-50 |
| AC-166 | 大整数 `9007199254740993` 在树中显示原文；`0xdecaf`、`+1`、`.8675309`、`8675309.`、`Infinity`、`NaN` 显示原文；复制 JSON 后 `Infinity`/`NaN` 仍可读且不是 `null`、大整数不丢位；`__proto__` 键出现在树中且 `Object.prototype` 未被污染；重复键全部显示并可按 P1 给提示 | FR-47 / FR-49 |
| AC-167 | 节点复制：字符串「复制值」为解码内容；数字/布尔/null 为原文字面量；容器「复制值/JSON/格式化 JSON」输出符合 FR-49；「复制路径」输出 `$` 点/括号路径；成功显示已复制并可再次操作；剪贴板失败显示本地化错误；超过 1 MiB 提示未复制且不卡死 | FR-49 |
| AC-168 | 树视图 `Ctrl/⌘+F`：搜索条打开，输入 `seven` 命中折叠的 `items` 内项目并显示计数；`Enter`/F3 跳到匹配项时自动展开 `items` 及其祖先、滚动并高亮；折叠后计数不变；`Aa` 大小写开关生效；`Esc` 先关搜索条；搜索框聚焦时树方向键不误触；关闭 `features.previewSearch` 后入口与快捷键移除 | FR-51 |
| AC-169 | 源码视图 `Ctrl/⌘+F` 搜索与现有代码/纯文本搜索一致（计数、上下跳转、高亮、大小写）；解析失败时仍可搜索源码；源码与树视图搜索状态互不破坏（切回树后计数按树内容重算） | FR-51 |
| AC-170 | 在树视图选中若干文本并右键：出现「复制选中内容 / 粘贴到新会话 / 粘贴到最近会话」；复制得到选中文本；粘贴写入 `File: <路径>` + 选中文本（不含编造的行列 Range）；源码视图选中则带精确 1-based Range；`selectionMenu`/`addToChat` 开关关闭时按 DOC-08 生效；空白处右键仍是宿主默认菜单 | FR-52 |
| AC-171 | JSON 预览中：复制路径按钮、粘贴操作组、搜索图标、自动换行、重载、自动刷新控件、固定后的定位按钮全部仍显示且可用；宿主导航/关闭所有/多标签/原位模式行为不变；不出现重复正文或宿主代码预览 DOM 残留 | FR-53 |
| AC-172 | 使文件在外部变化（改值/加减键，保持合法）：自动刷新生效后树更新且折叠按路径保留、新键按默认；手动重载同样生效；连续修改时旧读取结果不覆盖新内容；关闭标签后无在途读取回调、无 console error | FR-53 / FR-48 |
| AC-173 | 打开单行 > 2 MiB 的 `.json` 并启用 JSON 预览：显示本地化超限错误与「分段预览」入口；点击后进入既有 `files-workbench-large-preview` 分段标签且行为与 DOC-09 一致；关闭 `features.segmentedPreview` 后入口消失；普通小型 JSON 不受影响 | FR-53 |
| AC-174 | 打开超过树阈值的 JSON（大小/节点/深度/行数任一）：不构建树、不冻结；显示源码视图 + 本地化提示；源码可滚动/搜索/复制；使用宿主「打开方式 › 代码/纯文本」可查看完整；根数组 10 万项时分块渲染、全部展开受限并提示；无未捕获异常 | FR-54 |
| AC-175 | 第 11 个开关默认勾选（探针 `data-files-workbench-toggle-json-preview`）；关闭后立即注销 JSON 渲染器，新建与已开标签回退宿主代码/纯文本（手动选择代码的标签保持），重新打开后默认恢复 JSON 树；刷新后偏好保留；菜单行数估算 +1 且菜单完整可见；其它 10 个开关行为不变 | FR-55 |
| AC-176 | 模拟旧宿主（无 `documentPreviews` 服务/无 `JsonTree` 导出）：插件仍正常加载且所有其它功能可用；JSON 走宿主原生预览；只记录至多一次 console.info；无报错、无未捕获异常 | FR-46 / FR-54 |
| AC-177 | 19 语言键集合一致且非空；树/工具条/错误/复制/开关均有本地化文案；RTL 下方向正确；亮/暗主题颜色来自宿主 token、无硬编码颜色；窄分栏工具条不溢出且按钮仍有 aria-label/tooltip | FR-56 |
| AC-178 | 静态检查：不新增 Host 路由；不写文件/不写宿主 localStorage（只写插件既有 features 键）；不修改宿主 DOM；无 `eval`/`Function`/`innerHTML`；无网络请求；`client.js` 单文件，手写分节 ≤800 行（第三方 vendor 单独存放并由构建内联，不计入手写分节）；无运行时依赖安装 | FR-46 / FR-54 / FR-55 |
| AC-179 | 测试：新增解析/折叠/搜索/复制/路径纯模型单测、19 语言测试、渲染器注册与开关契约测试、demo 样例解析测试全绿；`npm run build` + `npm test` + `npm run check` 全通过；`node --check client.js` 通过 | FR-56 |
| AC-180 | 读取失败矩阵：`not-found` / `not-regular-file` / `not-text` / `too-large` / `gateway/bad-request` / 载体失败各有本地化说明与正确的重试/入口策略；`not-found` 不做无意义重试；`too-large` 有分段入口（开关开启时）；页面无未捕获异常 | FR-46 / FR-50 |
| AC-181 | 实现完成后：主需求/DOC-06/DOC-08/DOC-09/DOC-10/DOC-12/DOC-13、AGENTS、实现记录（M37）、README/DETAIL 19 语言、CHANGELOG 同步更新；版本 `dsh-files-workbench@0.20.0`（minor）；`docs/README.md` 索引状态更新 | FR-56 |
| AC-182 | 以 `openResource(address, { params: { line: N } })` 打开 JSON 文件（N≥1）：源码视图滚动并高亮第 N 行，或树视图自动展开并定位到包含第 N 行的节点；不带 line 打开时仍为默认树视图；页面无异常、文件不变 | FR-53 |
| AC-183 | 打开 `docs/demo/json5-demo.json5` 切「源码」：行注释/块注释、单/双引号字符串、跨行字符串、带引号与无引号键、十六进制/正负号/前导/尾随小数点/`Infinity`/`NaN` 数字、`true/false/null`、标点均按 token 着色；非法/未闭合片段不被染成合法 token；`escaped`/`multiline` 原文与颜色正确；`.json`/`.jsonc` 源码也有对应高亮；切回树视图时键/字符串/数字/关键字/标点使用同源类型色 | FR-57 |
| AC-184 | 高亮实现与安全：token 以文本节点渲染（DOM 中无 `innerHTML`/原始 HTML 注入；`<script>` 键/字符串按文本显示）；复制/搜索/选中得到的文本与原文完全一致（含 token span 内选区）；亮/暗主题切换后颜色来自 `--shiki-token-*`/`--dsw-alias-*` 且无硬编码颜色；高亮器不可用/抛错时源码降级纯文本 + 行号，不阻塞树/搜索/选中；单行 ≥ 约定上限不 tokenize；若引入第三方库：固定版本、license 保留、无网络/eval、包体增量在预算内；若宿主已支持 `json5` 则检测到并优先复用宿主高亮或安全回退（V-86/V-87） | FR-57 / FR-56 |
| AC-185 | 库复用与许可：主路径 JSON5 解析/tokenize 使用固定版本 `@humanwhocodes/momoa@3.3.13`（若 Q-77 变更按确认项）；仓库含其 Apache-2.0 LICENSE/NOTICE 与版本来源记录；构建把 vendor 内联进 `client.js` 后仍为单文件，无运行时 npm 安装、无网络、无 `eval`；官方 `json5@2.2.3` 仅在测试/降级中使用；高亮 token 来自 Momoa（或 Q-75 选定的 Prism 等库），不再存在自写 JSON5 解析器/tokenizer；测试校验 vendor 版本/许可/内联新鲜度；gzip 包体增量在预算内（目标 ≤ 40 KB，实测记录，V-89） | FR-47 / FR-57 / FR-56 |
| AC-186 | 格式范围样例：`docs/demo/jsonl-demo.jsonl`、`ndjson-demo.ndjson` 逐行严格 JSON 校验通过，`notebook-demo.ipynb` 为合法 nbformat 4.5 JSON；在 Q-65 保持不纳入时，打开三者走宿主「代码」预览（按 JSON 高亮，不出现 JSON 树/解析错误），不会被 JSON 解析器当作单个 JSON 解析；`json5-demo.json5` 走 JSON 树与 JSON5 高亮 | FR-47 / Q-65 |

---

## 9. 待验证项（V-73…V-90）

| 编号 | 风险/验证项 | 影响 | 备选 |
| --- | --- | --- | --- |
| V-73 | 目标宿主（当前桌面版 0.3.0-rc.1）里插件能否通过 `ctx.inject(['documentPreviews'])` 拿到服务并注册；已从 `app.asar` 确认字符串存在，但需真机验证 API 形状与优先级 | 方案可行性 | 若不可用：不注册渲染器、保持原生预览（功能暂缓）；不要加硬 inject |
| V-74 | 插件 `require('@deepseek-ai/dsh-client-ui-primitives')` 是否可从冻结模块表拿到 `JsonTree`/`Menu` 及其版本兼容；若自建树则不依赖 | 复用组件（Q-72） | 自建受控树组件，避免依赖宿主导出与版本差异 |
| V-75 | `loading: 'renderer'` 在真实宿主里的生命周期：`prepareRenderer`、`content` 回调、`reload`、自动刷新 revision、切换渲染器、关闭标签 abort；`failed()` 后宿主 UI 表现 | 读取与刷新正确性 | 错误态由本渲染器自绘；若宿主行为不稳，重评加载模式（不可行时改读字节 + 自绘） |
| V-76 | 自定义渲染器下「超限分段预览」：宿主原生失败空态/`unpreviewable` 不再触发，自建入口复用 `openResource` + `files-workbench-large-preview` 是否可行、CSS 与探针是否保持 | DOC-09 兼容 | 本渲染器错误态内直接渲染既有按钮并复用打开函数；必要时给宿主空态插槽另一个触发路径（不新增路由） |
| V-77 | 现有搜索（`searchClassify`/`searchBodyNodeOf`/高亮/快捷键）与选中操作（`73-selection-actions`）对 JSON 自绘 DOM 的识别、自动展开与高亮；打开/关闭 `previewSearch` 开关后的清理；RTL/暗色 | DOC-12 / DOC-08 不回归 | 新增 JSON 分类器与标记；沿用 Custom Highlight API 或 overlay；不碰宿主节点 |
| V-78 | 宿主「打开方式」候选与选择：注册/注销渲染器时已开标签的选择、切到代码/纯文本后刷新再开（确认宿主是否不持久化、按默认回归）、开关切换后的回退 | 行为一致 | 依赖宿主既有行为；开关关闭时接受回退；必要时文档说明 |
| V-79 | 大文件性能：树阈值（5 MiB/100k 节点/深度 128/行 50k）与 500 行分块的实测；主线程解析 1 MiB 常规 JSON 的耗时；嵌套/巨长字符串/重复键的最坏情况；低配机/窄栏 | 卡顿或内存风险 | 下调阈值（2 MiB/50k 节点）、分块 yield 解析或仅源码视图 |
| V-80 | JSON5 解析器库选型与质量（Q-77）：Momoa 3.3.13 vs 官方 `json5@2.2.3`；JSON5 规范特性覆盖/边界（注释、无引号键、单引号、续行、尾逗号、十六进制、前导/尾随小数点、正号、Infinity/NaN、Unicode 标识符）；与官方 json5 的对照夹具；错误位置/消息；性能 | 正确性 | 主选 Momoa；官方 json5 做测试对照；不自己实现解析器；若 Momoa 有已知兼容问题再评估其他 AST 库（V-89） |
| V-81 | `.json` 严格解析 +「按 JSON5 查看」是否符合用户预期；与 VS Code/Chrome 默认行为差异（Q-66） | 语义一致性 | 全部用 JSON5 宽容解析（简单但会掩盖非法 JSON）；或仅 `.json5`/`.jsonc` 启用 |
| V-82 | JSON5 源码高亮 P0 的行为规格：token 分类覆盖范围、错误片段不染色、超长行退化、与搜索高亮/选区的协同 | 可读性/正确性 | 按 FR-57 实现并逐项验收 AC-183/184；配套词法单测与 CDP 截图（亮/暗） |
| V-83 | 复制语义在剪贴板/宿主输入框/对话引用中的表现：`Infinity`/`NaN`/大整数/引号/换行/Unicode 路径；1 MiB 上限 | 数据正确性 | 以 JSON5 序列化输出；`复制值` 字符串不带引号；必要时提示“已按 JSON5 复制” |
| V-84 | 同文件多标签、跨会话同路径、标签恢复/刷新后的状态隔离与清理；关闭所有/终端场景 | 串台/泄漏 | 状态键含 sessionId + content 地址 + tabId；关闭清理；内存上限 |
| V-85 | DSH 升级后 `documentPreviews`/keyed document slot/`JsonTree`/`useResource` 契约变化；旧版宿主加载 | 升级兼容 | 特性检测 + 降级回原生预览；不新增硬 `inject`；回归 M37 |
| V-86 | DSH 上游补 `json5` 高亮的改动面与回归：`LANGUAGE_EXTENSIONS`+`SHORT_BY_LANGUAGE`+`LANG_ALIASES`+`LAZY_GRAMMARS`；read-hint/图标/代码渲染器候选/ Markdown `json5` fence 测试；合入后宿主版本与插件版本错配时的行为 | 原生高亮体验、插件可否复用宿主高亮 | 先按 §1.5.2 写 issue/PR；插件用 `languageForPath('x.json5')` 特性检测；拿不到宿主高亮器就用内置 tokenizer；不把上游升级作为本期前置 |
| V-87 | 高亮复用库的实现与性能：Momoa `tokenize`/tokens（首选）vs PrismJS `prism-json5`（备选）vs highlight.js 11.11.2+；token 映射（键/字符串区分、注释、数字、Infinity/NaN）；token 化 1 MiB 文件耗时；超长行/巨量 token 内存；token span 数量对滚动/搜索性能；包体增量预算 | 性能/包体/许可 | 首选复用 Momoa tokens（不写 tokenizer）；若选 Prism 固定版本+license+tokenize 文本渲染；超阈值/超长行退化为纯文本；补 token 映射单测与性能用例 |
| V-88 | 高亮 token 与现有 DOM 契约的协同：`Range`/`textContent` 在 token span 上的行列计算、搜索 Custom Highlight 对 token 内文本的命中、复制/入对话不含/不丢字符、RTL 下 token 显示、切换视图/刷新后高亮重建不重复叠加 | 搜索/选中/复制不回归 | token 仅拆分文本不改文本内容；搜索/选区映射基于完整行文本；关闭/切换时清理高亮状态；CDP 覆盖 AC-167/168/170/183/184 |
| V-89 | 库集成与构建：Momoa 3.3.13 的 vendor 方式（ESM/CJS dist → 单文件内联）、Apache-2.0 LICENSE/NOTICE 保留、版本固定与哈希/新鲜度校验、无运行时依赖安装；gzip 包体增量（实测 92,472 B / gzip 19,027 B）；与官方 `json5@2.2.3` 对照的规范边界；可用性/降级；`__proto__`、重复键、BOM/CRLF、超长行、错误字段（line/column/offset）；`tokenize` 在坏输入上的稳定性 | 正确性/包体/许可 | 提交 vendor dist + 许可；构建脚本内联；测试守护；若 Q-77 改选官方 json5 则需重新评估原文保真限制；提供宿主原生预览兜底 |
| V-90 | 若 Q-65 确认扩展 `.jsonl`/`.ndjson`/`.ipynb`：JSONL/NDJSON 逐行解析（每行严格 JSON 或宽容 JSON5？）、坏行错误定位、大文件逐行读取/虚拟化；`.ipynb` 用通用 JSON 树还是专用 Notebook 渲染（@jupyterlab/nbformat 等库/自写 view）；与宿主代码预览的候选取舍 | 范围/体验 | 本期默认不纳入；`.jsonl/.ndjson` 作为 P1 逐行记录视图（复用 Momoa 逐行 parse）；`.ipynb` 另立需求 |

---

## 10. 待决策（Q-63…Q-79）

| 编号 | 问题 | 建议（推荐项在前） |
| --- | --- | --- |
| Q-63 | 是否接受「自绘 JSON 渲染器」这一新例外？ | **接受**：通过宿主公开 `documentPreviews` 接入，不新建 tab 类型、不改宿主 DOM；否则宿主代码预览无折叠 API，本需求只能等宿主升级 |
| Q-64 | 默认视图 | **树视图**；提供「树/源码」切换和宿主「打开方式」 |
| Q-65 | 支持的扩展名（v0.3 补充了 `.jsonl`/`.ndjson`/`.ipynb` 样例与说明，见 §1.7） | **本期 P0 仍只注册 `.json`、`.json5`、`.jsonc`**；`.jsonl`/`.ndjson`/`.ipynb` 当前走宿主「代码」预览（已有 JSON 高亮）。如需支持：`.jsonl`/`.ndjson` 建议 P1 做「逐行记录视图」（复用 Momoa 逐行解析，每行折叠/坏行定位）；`.ipynb` 建议另立 Notebook 专用预览需求（通用 JSON 树只能看原始结构）。请确认是否纳入 |
| Q-66 | `.json` 是否严格解析 | **严格 JSON；失败但 JSON5 可解析时给「按 JSON5 查看」按钮**；`json5`/`jsonc` 直接 JSON5。备选：全部按 JSON5 宽容解析 |
| Q-67 | 是否要做 VS Code 风格的**源码行折叠**（gutter 折叠对象/数组块） | **本期不做（P0 只做树节点折叠）**；如需可在 P1 增加源码行折叠 |
| Q-68 | 是否新增第 11 个开关「JSON 预览（折叠与 JSON5）」 | **新增、默认开、持久化、即时生效**；关闭回退宿主原预览（与插件既有 10 个开关模式一致） |
| Q-69 | 搜索与选中入对话是否纳入 P0 | **是**：否则默认渲染器切换会让 DOC-12/DOC-08 在 JSON 文件上回退；树视图搜索自动展开、树选区用 `textOnly`、源码视图用精确 Range |
| Q-70 | 大文件阈值 | **建议 5 MiB / 100,000 节点 / 深度 128 / 50,000 行；单层首屏 500 行**；可按实测更保守（2 MiB / 50k 节点） |
| Q-71 | 默认展开层级 | **根展开、顶层子节点可见（默认深度 1）**；大文件按阈值降级；用户可全部展开/折叠 |
| Q-72 | 是否直接复用宿主 `JsonTree` | **推荐自建受控树**：宿主 `JsonTree` 无法外部控制展开、全部展开/搜索自动展开，且无源码定位/错误态；可参考其视觉与交互 |
| Q-73 | 复制操作集合与 JSON5 值语义 | **行级：复制值 / 复制 JSON / 复制格式化 JSON / 复制路径**；JSON 输出保持 JSON5 可表示（`Infinity`/`NaN`/大整数不丢）；整篇复制/复制为 JSON5 列 P1；是否需要额外“复制原始字面量”请确认 |
| Q-74 | 其它非目标 | **JSON5 源码语法高亮已升为 P0（见 FR-57/Q-75）**；**表格式视图、排序/过滤/查询、Schema 校验、编辑/写回、下载导出确认为非目标** |
| Q-75 | JSON5 源码语法高亮用哪种实现？（v0.3 改为**优先复用库**） | **推荐：直接用 Momoa 的 `tokenize`/AST `tokens`**（与解析同库，零额外依赖，JSON5 模式含注释/字符串/数字/标识符/关键字/标点 token）；若希望独立高亮库，选 **PrismJS 1.30.0 的 `prism-json5`（MIT，体量最小、`Prism.tokenize` 后可文本渲染）**；highlight.js 11.11.2+ 备选；Shiki 仅用于上游方案（§1.5.3）。**不再自写 tokenizer**；P0 行为（FR-57）不因选型改变 |
| Q-76 | 是否同时向 DSH 上游提「补 json5 原生高亮」的 issue/PR？ | **建议同时提**（§1.5.2 两处文件数行改动：扩展名表 + 别名 + 懒加载 grammar；Shiki 已自带 `@shikijs/langs/json5`）；合入后原生「代码」视图可高亮 `.json5`，插件可复用宿主高亮；**不作为本期 P0 前置**，插件仍自带高亮 |
| Q-77 | JSON5 解析/tokenize 库选型（v0.3） | **推荐 `@humanwhocodes/momoa@3.3.13`**（Apache-2.0；json/jsonc/json5 三模式、AST+range+tokens+注释、错误 line/column/offset、保留重复键/原文；本机 demo/错误已实测，ESLint `@eslint/json` 同款）；官方 `json5@2.2.3`（MIT）仅测试对照/降级；**不自写解析器/词法器**。详见 §1.6.1 |
| Q-78 | JSON 树 UI 是否也换成现成组件库？（v0.3） | **推荐保留薄自建受控树 UI（基于 Momoa AST）**：宿主 `JsonTree` 无受控展开/全部展开/搜索自动展开，第三方 React 树/`vanilla-jsoneditor` 需引入打包与依赖、且与 DOC-12 搜索条、DOC-08 选中入对话、主题/RTL/分块集成成本高（§1.6.2）；若希望进一步减少自写 UI，可再评估某 React 树库（需许可/包体/集成评审） |
| Q-79 | 第三方库的打包/许可方式（v0.3） | **推荐 vendor 固定版本 dist + 保留 LICENSE/NOTICE + 构建脚本内联进 `client.js`**（仍单文件产物、无运行时依赖安装、无网络；`npm test/check` 校验版本/许可/新鲜度；gzip 包体增量实测记录）；备选：新增构建依赖用打包器（需改构建链/CI，评审后定） |

---

## 11. 影响的主文档条目

- 主需求：升 **v0.34**（或实现时最新版本下一个增量），增补 FR-46…FR-57、AC-156…AC-186、V-73…V-90、Q-63…Q-79；§1.3 非目标中「不自绘预览」例外需补充「通过宿主 `documentPreviews` 渲染器扩展点提供 JSON/JSON5 预览正文（不新建 tab 类型、不改宿主 DOM）」；补充 JSON5 源码高亮、宿主高亮机制、第三方库（Momoa、Prism 备选）与 JSON 家族格式说明（§1.5–§1.7）。
- DOC-06 功能开关：新增第 11 个开关 `jsonPreview`（默认开，控制 JSON 渲染器注册）。
- DOC-08 / DOC-10：选中内容入对话新增 JSON 树（`textOnly`）与 JSON 源码（Range）支持。
- DOC-09：超限单行 JSON 的分段入口改由 JSON 渲染器错误态承接（复用既有流程/开关），避免 `loading: 'renderer'` 导致宿主失败空态不可达。
- DOC-12：预览搜索新增 JSON 树（模型搜索、自动展开、折叠计数）与源码视图支持。
- DOC-13：自动刷新/重载与 JSON 渲染器的 revision/折叠保留兼容。
- 第三方库与许可：记录 Momoa 3.3.13（Apache-2.0，LICENSE/NOTICE）与可选 PrismJS 1.30.0（MIT）等来源、版本与构建内联方式（Q-77～Q-79、V-89）。
- 格式范围：`docs/demo/README.md` 与 §1.7 说明 JSONL/NDJSON/IPYNB 样例与当前宿主行为；若 Q-65 确认追加支持，另增 FR/AC 并更新主需求。
- DSH 上游（独立 issue/PR，不阻塞本期）：按 §1.5.2 补 `json5` 的扩展名表/别名/懒加载 grammar，使宿主原生「代码」视图支持 `.json5` 高亮；合入后插件检测到即复用宿主高亮、否则用内置 tokenizer（Q-76、V-86）。
- AGENTS：规则 18 的「唯一自绘预览例外」扩展说明；规则 12 开关数量 10→11；规则 5/17 增加 JSON 渲染器集成约束；文档索引指向 DOC-16。
- 实现记录：实现后新增章节（如 §54）与 M37 实测清单；隔离宿主 CDP 覆盖 demo、折叠、JSON5、搜索、选中、自动刷新、分段入口、开关、旧宿主降级。
- README / `docs/readme/*` / `docs/DETAIL.*.md`：实现后 19 语言同步，功能列表补充「JSON/JSON5 树形预览：折叠展开、JSON5 语法、源码高亮、源码切换、搜索/选中兼容」；不写「官方推荐」。
- 版本：新功能按 semver 升 **0.20.0**（minor）；CHANGELOG 记一行。

---

## 12. 实施顺序（确认后）

1. 用户确认 §10 的 Q-63…Q-79（尤其 Q-63 路线、Q-65 扩展名、Q-66 严格性、Q-68 开关、Q-70 阈值、Q-72 组件、Q-75 高亮实现、Q-76 上游支持、Q-77 解析库、Q-78 树 UI、Q-79 打包许可）。
2. **库接入（不自写）**：固定并 vendor `@humanwhocodes/momoa@3.3.13`（LICENSE/NOTICE），在构建脚本中内联；**适配层/纯模型**：按扩展名选 mode、把 Momoa AST（range/members/tokens）转展示模型、错误映射（line/column/offset）、复制序列化（raw 原文）、路径格式化、搜索匹配、折叠展开纯规则 + 高亮 token 映射（复用 Momoa tokens） + 单测（含 demo 样例、与官方 json5 对照、边界向量）；确定 `docs/demo/json5-demo.json5` 作为固定测试夹具。
3. 文案：新增 19 语言命名空间与测试；`25-store` 第 11 个开关 + 菜单行；`toggleMenu()` 行数。
4. 视图：受控树组件（折叠/展开/摘要/键盘/ARIA/分块，类型着色，基于 Momoa AST）、源码视图 + **语法高亮**（FR-57；Momoa tokens 映射 `--shiki-token-*`）、错误/空/加载态、复制入口；样式 token/RTL/窄栏。
5. 接入：可选 `documentPreviews` 注册/注销、正文 slot、`loading: 'renderer'` 读取/abort/`loaded/failed/reload`、读取错误映射与 `too-large` 分段入口复用；旧宿主降级。
6. 集成：搜索分类/高亮/自动展开（DOC-12）、选中右键（DOC-08）、自动刷新/重载（DOC-13）、复制路径/粘贴组/定位等回归验证。
7. 大文件阈值、分块渲染、复制/搜索上限、超长行高亮退化、高亮失败降级、内存清理与异常保护。
8. 测试与验证：`npm run build`、`npm test`、`npm run check`；隔离宿主 + headless CDP 完成 M37（附录 A）；旧宿主/关闭服务场景模拟。
9. 文档与发布：主需求/DOC-06/08/09/10/12/13/AGENTS/实现记录/README/DETAIL 19 语言/CHANGELOG；版本 `0.20.0`；按 RELEASING 流程发布。

---

## 13. 变更记录

| 版本 | 变化 |
| --- | --- |
| v0.1 | 初稿（2026-12-15）：提出宿主 `documentPreviews` 自绘 JSON 渲染器方案；树视图折叠展开/全部展开/折叠；JSON5 支持与严格 `.json` 回退；错误行列/源码回退；复制语义（JSON5 保真）；搜索/选中/自动刷新/分段预览/行定位兼容；大文件边界；第 11 个开关；AC-156…AC-182、V-73…V-85、Q-63…Q-74；新增 `docs/demo/json5-demo.json5` 验证样例 |
| v0.2 | 用户补充「JSON5 不支持预览高亮吗？原生 DSH 如何高亮其它类型？有现成库吗？」：新增 §1.5（DSH Shiki 高亮机制、`.json5` 三处白名单缺失、上游补全改动点、Shiki/Prism/highlight.js 等库对比与选型建议）；新增 **FR-57 JSON5 源码语法高亮（P0）**；新增 AC-183/AC-184、V-86…V-88、Q-75/Q-76、A-20/A-21；更新 FR-50/54…56、§2/6/7/11/12/13 与附录 A；范围改为 AC-156…AC-184、V-73…V-88、Q-63…Q-76 |
| v0.3 | 用户要求「能复用已有的相关代码库尽量复用，避免自写 bug」，并询问 `.jsonl`/`.ndjson`/`.ipynb`：新增 §1.6（Momoa 3.3.13 解析/tokenize 库实测评估与选型、树 UI 库评估）、§1.7（三种 JSON 家族格式说明、宿主现状、样例与范围建议）、附录 C 与 `docs/demo/` 样例（jsonl/ndjson/ipynb/README）；FR-47 改为 Momoa 解析、FR-57 改为复用 Momoa tokens（不再自写解析器/tokenizer）；新增 Q-77/Q-78/Q-79、AC-185/AC-186、V-89/V-90、A-22/A-23；更新 §2/6/7/11/12 与范围 AC-156…AC-186、V-73…V-90、Q-63…Q-79 |

---

## 附录 A：JSON5 验证样例与手工验证步骤

**样例文件**：[`docs/demo/json5-demo.json5`](./demo/json5-demo.json5)（本次随需求文档提供，不实施功能）。

样例覆盖的语法与验证点：

| 编号 | 样例内容 | 验证点 |
| --- | --- | --- |
| 1 | `name: 'dsh-files-workbench'`、双引号字符串、单引号字符串 | 无引号键、单/双引号 |
| 2 | `nested.level1.level2.level3`（含对象/数组/空容器） | 折叠展开、摘要、空容器、嵌套 |
| 3 | `trailingCommaObject` / `trailingCommaArray` | 对象/数组尾逗号 |
| 4 | `'quoted-key'`、`"key with spaces"`、`$dollar`、`_underscore`、`中文键` | 引号键、含空格键、Unicode 无引号键 |
| 5 | `escaped`、`multiline`（反斜杠续行）、`emoji`、`longString` | 转义、跨行字符串、长值截断/换行 |
| 6 | `hexadecimal`、`negativeHex`、`positiveSign`、`leadingDecimalPoint`、`trailingDecimalPoint` | 十六进制、正号、前导/尾随小数点 |
| 7 | `infinity`、`negativeInfinity`、`notANumber`、`bigInteger` | 特殊数值原文、大整数保真、复制不为 null |
| 8 | `users`（行注释/块注释/尾逗号混排） | 注释与尾逗号 |
| 9 | `items`（10 项嵌套对象数组）、`searchHint` | 折叠压力、搜索折叠分支、自动展开 |
| 10 | `"__proto__"`、`constructor` | 原型安全与普通键显示 |
| 11 | `duplicateKey`（first/last） | 重复键非阻塞提示（P1）与保真 |

**已验证（2026-12-15，编写本文档时）**：

- 参考解析器 `json5@2.2.3`（位于本机 DSH 源码依赖缓存）解析 `docs/demo/json5-demo.json5` 成功，顶层 35 个键；`bigInteger` 被参考 JS 解析为 `9007199254740992`（证明需要按原文显示以保真）；`JSON.parse` 因含 JSON5 扩展语法拒绝该文件（符合预期）。
- **Momoa 3.3.13**（从 jsDelivr 取 dist 调研，Apache-2.0）JSON5 模式解析同一文件成功：36 个 members（重复键 `duplicateKey` 保留为两个成员）、`bigInteger` 原文 `9007199254740993` 可由 AST range 取回、`Infinity`/`NaN` 为独立节点类型、`__proto__`/`constructor` 正常显示为成员；错误样例 `{ a: }` 抛错带 `line=1, column=6, offset=5`；`mode:'json'` 拒绝 JSON5 扩展语法；token 化包含 `LineComment`/`BlockComment`/`Identifier`/`String`/`Number`/`Boolean`/`Null`/标点等；`tokenize` 在 `{ a: }`、`{ a: 1` 等坏输入上仍返回 tokens，未闭合字符串抛错（高亮应按此降级）。`evaluate`/`print` 会把大整数归一化且 `evaluate` 合并重复键，所以展示/复制用 AST + range 原文。
- 三个新格式样例：`jsonl-demo.jsonl`（4 行）、`ndjson-demo.ndjson`（4 行）逐行 `JSON.parse` 通过；`notebook-demo.ipynb` 严格 JSON 解析通过（nbformat 4.5，2 个 cells：markdown、code）。

**手工验证步骤（功能实现后）**：

1. 在 DSH 右侧「工作区文件」打开 `dsh-files-workbench/docs/demo/json5-demo.json5`。
2. 期望默认显示 JSON 树，根展开、顶层键可见；点 `nested` / `items` 的箭头或键名展开/折叠，折叠行显示子项数量。
3. 点「全部展开」「全部折叠」；折叠 `items` 后按 `Ctrl/⌘+F` 搜索 `seven`，确认命中、自动展开祖先并高亮。
4. 切「源码」，确认 `//` 与 `/* */` 注释、单引号、尾逗号、跨行字符串仍为原文，行号正确，且**注释/键/字符串/数字（十六进制、正号、前导/尾随小数点、Infinity、NaN）/true·false·null/标点都有语法高亮**（亮/暗主题切换后颜色随 `--shiki-token-*` 变化）；切回树折叠状态保留，树中类型着色正确。
5. 选中一段文本右键，确认「复制选中内容 / 粘贴到新会话 / 粘贴到最近会话」可用（树视图不带编造行列）。
6. 用副本把末尾 `}` 删除或改成非法字符，保存后确认自动刷新显示错误条（行/列 + 原因）并回退源码；恢复后树恢复。
7. 复制 `bigInteger` / `infinity` / `notANumber` 的值与 JSON，确认分别为 `9007199254740993` 原文、`Infinity`、`NaN`（不是 `null`）。
8. 用副本测试 `.json` 含注释（按 Q-66）和超大单行 JSON（分段预览入口）场景。
9. 在文件树分别打开 `docs/demo/jsonl-demo.jsonl`、`ndjson-demo.ndjson`、`notebook-demo.ipynb`：默认应走宿主「代码」预览（JSON 语法高亮、不报 JSON 解析错误）；若 Q-65 后续确认纳入，则按对应新增需求验证。

---

## 附录 B：DSH 平台事实与源码索引

| 事实 | 来源（DSH 源码，本地参考检出 0.2.2-rc.1；桌面宿主 0.3.0-rc.1 已确认含相关字符串） |
| --- | --- |
| 代码预览无折叠：`CodeBody` 使用 `CodeBlock`（行号、换行、语言高亮），无折叠状态/控件 | `packages/client/ui-sidebar-documentpreview/src/client/code/CodeBody.tsx` |
| 文档预览渲染器扩展点：`ctx.documentPreviews.register({id, extensions, binaryExtensions?, priority, title, loading, wrap?})`；正文注册 `sidebar.right.tab.document`（keyed、Session 作用域） | `packages/client/ui-sidebar-documentpreview/src/client/document/registry.ts`、`src/client/index.ts`、`README.zh.md` |
| 候选排序：`priority: 'extension'` 优先于 `'builtin'`，再按后缀长度、注册顺序；候选数量 > 1 时显示「打开方式」下拉 | `packages/client/ui-sidebar-documentpreview/src/client/document/registry.ts` 的 `matchingDocumentPreviews`；`src/client/TextPreview.tsx` 的 `candidates`/`data-document-viewer-menu` |
| 渲染器加载模式：`text-pages` / `bytes-complete` / `renderer`；`renderer` 模式正文自己加载并通过 `content.loaded(version)` / `failed()` / `reload()` 反馈；宿主 `prepareRenderer` 在挂载/重载时递增 revision | `packages/client/ui-sidebar-documentpreview/src/client/document/contract.ts`、`src/client/face.ts`、`src/client/TextPreview.tsx`、`src/client/store.ts` |
| `text` preview 的加载/失败/分页：`loadPage`、`loadNext`、`scroll` 触底加载；失败空态渲染 `sidebar.right.tab.document.unpreviewable`；`too-large` 等走 `failureLine`；重试策略 `emptyFailureRecourse` | `src/client/TextPreview.tsx`、`src/client/failure-line.ts`、`src/client/face.ts` |
| 宿主代码高亮扩展名：`json` 包含 `json/jsonc/jsonl/ndjson/ipynb`，**不包含 `json5`** | `packages/util/code-language/src/index.ts` 的 `LANGUAGE_EXTENSIONS`；`CODE_HIGHLIGHT_EXTENSIONS` 由 `@deepseek-ai/dsh-client-ui-primitives` 导出 |
| DSH 高亮实现：Shiki 4.4.3 + JS 正则引擎（无 oniguruma WASM）+ CSS 变量主题；启动 grammar `typescript`/`shellscript`/`json`；其余走 `LAZY_GRAMMARS` 懒加载 + `LANG_ALIASES` 别名白名单；`jsonc` 映射到 `json`；无 `json5` 别名/grammar | `packages/client/ui-primitives/src/markdown/highlight.ts`（`LANGS`、`LAZY_GRAMMARS`、`LANG_ALIASES`、`TOKENIZE_MAX_LINE_LENGTH=1000`、`useCodeHighlighter`）；`ui-sidebar-documentpreview/src/client/code/CodeBody.tsx`；`ui-sidebar-documentpreview/src/client/code/index.ts`（`extensions: CODE_HIGHLIGHT_EXTENSIONS`） |
| 主题 token：`--shiki-token-comment/string/string-expression/constant/keyword/punctuation/parameter/function/link` 等全局变量，亮/暗两套 | `packages/client/ui-theme/src/styles/shiki.css` |
| Shiki 自带 JSON5 grammar：`@shikijs/langs` 4.4.3 包含 `dist/json5.mjs`（约 3.7 KB，`name: "json5"`、`fileTypes: ["json5"]`，包导出 `./json5`，MIT） | 本机 DSH 依赖 `node_modules/.pnpm/@shikijs+langs@4.4.3/.../dist/json5.mjs`（2026-12-15 核实） |
| 可备选高亮库：PrismJS 1.30.0 有官方 `components/prism-json5.js`（扩展 `json`，需先加载 `prism-json`，MIT）；highlight.js 11.11.2+ 的 `src/languages/json.js` 已支持 JSON5（别名 `jsonc`/`json5`，BSD-3-Clause）；Shiki 4.4.3 有 `json5`；Ace/CodeMirror/TanStack Highlight 有 JSON5 模式/别名但偏编辑器 | Prism 组件源码（GitHub `PrismJS/prism/components/prism-json5.js`）、highlight.js `src/languages/json.js`（main）、Shiki `@shikijs/langs/json5`；详见 §1.5.3 |
| JSON5 解析/AST 候选：`@humanwhocodes/momoa` 3.3.13（Apache-2.0；`mode: json/jsonc/json5`、AST+range+tokens（含注释）、错误 `line/column/offset`、保留重复键、无运行时依赖；dist 92,472 B / gzip 19,027 B；ESLint `@eslint/json` 使用其 jsonc/json5 模式） | 本机调研：从 `https://cdn.jsdelivr.net/npm/@humanwhocodes/momoa@3.3.13/dist/momoa.js` 获取并用 Node 实测（§1.6.1、附录 A）；README/package.json 同版本（Apache-2.0） |
| 官方 `json5@2.2.3`（MIT；`dist/index.min.js` 32 KB）无 AST/range/tokens；`evaluate` 语义会合并重复键、归一化大整数 | 本机 DSH 依赖 `node_modules/.pnpm/json5@2.2.3`（2026-12-15 实测） |
| JSONL/NDJSON 格式说明（每行一条 JSON，无外层数组/逗号；与 `.jsonl`/`.ndjson` 命名）与 Jupyter Notebook `nbformat` 结构 | 样例 `docs/demo/jsonl-demo.jsonl`、`docs/demo/ndjson-demo.ndjson`、`docs/demo/notebook-demo.ipynb`、`docs/demo/README.md`；宿主扩展名表已含 `jsonl`/`ndjson`/`ipynb` |
| 宿主 `JsonTree` 组件：可折叠节点、行复制（值/JSON/路径/格式化）、长字符串折叠、树键盘；无受控展开集合、无全部展开/折叠、无搜索自动展开、无源码行号/错误定位；大数组不虚拟化 | `packages/client/ui-primitives/src/JsonTree.tsx`（导出见 `src/index.ts`） |
| 宿主 `ui-primitives` 被放入冻结模块表，插件理论上可通过 `require('@deepseek-ai/dsh-client-ui-primitives')` 获取（需 V-74 验证） | `packages/client/web/src/seed.ts` 的 `getStaticModules()` |
| 读取上限：`read` 每页默认/最大 `maxLines=5000`，单页字节超 `maxBytes=2 MiB` 报 `workspace-file/too-large`；整文件 `readBytes` 上限 `maxFileBytes=32 MiB`；`readBytes` 字节窗口上限 `maxBytes=2 MiB` | `packages/api/workspace-files/src/index.ts` 的配置默认值、`cutPage`、`read`/`readBytes` |
| 桌面宿主 0.3.0-rc.1 的 `app.asar` 中已存在 `documentPreviews` 与 `JsonTree` 字符串 | 本机 `/Applications/DeepSeek Harness.app/Contents/Resources/app.asar`（`grep -a`，2026-12-15） |
| 插件现有关键集成点：`inject` 列表、渲染器/菜单注册、开关、搜索、选中、大文件、文案 | `src/client/60-apply.js`、`76-registration.js`、`25-store.js`、`70-files-actions.js`、`75-search-*.js`、`73-selection-actions.js`、`75-large-preview.js`、`i18n/*.json`、`scripts/build-*.mjs` |

> 注：本地 DSH 源码检出为 0.2.2-rc.1，桌面宿主为 0.3.0-rc.1；实现前须按 V-73/V-75/V-85 在契约实际版本上复测。插件适配宿主下限声明保持在 `>=0.2.2-rc.5`（若升下限需另评审）。

---

## 附录 C：JSON 家族格式样例（v0.3 新增）

样例均位于 `docs/demo/`（`README.md` 有统一说明）：

| 文件 | 格式 | 内容摘要 | 当前打开效果（未实现本需求时） |
| --- | --- | --- | --- |
| [`docs/demo/jsonl-demo.jsonl`](./demo/jsonl-demo.jsonl) | JSON Lines | 4 行，每行一条完整 JSON 对象（事件日志：timestamp/level/message/嵌套 detail） | 宿主「代码」预览（JSON 语法高亮）；不是单个 JSON，不会被 JSON 树注册 |
| [`docs/demo/ndjson-demo.ndjson`](./demo/ndjson-demo.ndjson) | NDJSON（同 JSONL） | 4 行 JSON 对象（事件：page_view/click/signup/error） | 同上 |
| [`docs/demo/notebook-demo.ipynb`](./demo/notebook-demo.ipynb) | Jupyter Notebook JSON（nbformat 4.5） | 1 个 Markdown cell + 1 个代码 cell（含 stdout 输出），metadata/kernelspec | 宿主「代码」预览（JSON 语法高亮）；没有 Notebook 专用视图 |
| [`docs/demo/json5-demo.json5`](./demo/json5-demo.json5) | JSON5 | 全部 JSON5 语法与折叠/搜索/复制/安全用例 | 当前纯文本（宿主不含 json5）；实现后默认 JSON 树 + JSON5 源码高亮 |

**需要支持时的方向（尚未确认，Q-65）**：

- `.jsonl`/`.ndjson`：复用 Momoa 逐行 `parse`（默认严格 `json` mode，可选宽容 `json5`），渲染「记录列表（每行一条、可折叠）」；行号即记录号，坏行单独标错；大文件逐行读取/分页；搜索跨记录。不要把它当单个 JSON 解析。
- `.ipynb`：如果是「看原始结构」，通用 JSON 树即可（只需把 `ipynb` 加入渲染器扩展名，但会把 Notebook 当普通树）；如果要「读 Notebook」，需专用渲染（code/markdown/outputs 渲染、语法高亮、图片/表格），建议独立需求并评估成熟 Notebook 渲染库。
