# composer.lock 打开预览没有高亮 / JSON 解析 · 需求文档

> **v0.4 最终方案（2026-12-22，取代本文件 v0.3 的 plain-body 方案）**：用户明确要求 `composer.lock` 的预览与 `composer.json` 一样。最终：`JSON_PREVIEW_EXTENSIONS` 增加 `lock` 后缀 → JSON 预览（`data-document-preview=dsh-files-workbench/json-preview`），`jsonPreviewModeForPath` 对 `lock` 使用严格 `json`；`JSON_PREVIEW_MAX_TREE_NODES` 5,000 → **10,000**，实际 composer.lock 5,389 节点显示 **JSON 树**（不是 plain text、不是降级源码），折叠/全部展开折叠/格式化显示/源码切换/搜索与 composer.json 相同。宿主只支持 `.lock` 后缀，不能精确只匹配 composer.lock；所有 `.lock` 后缀共享 JSON 预览，非 JSON lock（Cargo.lock 等）走既有解析错误/源码回退，可在「打开方式」选回纯文本（已知取舍）。v0.3 的 plain-body `composerlock` token 高亮保留为「纯文本」选项/`jsonPreview` 关时的次要回退，不再是默认路径。下文 §3–§11 中与本节冲突的旧口径以本节为准（§12 列出最终 FR/AC）。


> 增量需求（DOC-31）：用户打开 `/Users/zhangshiping/code/zhiruihou/server/composer.lock` 时预览是普通纯文本、没有语法高亮与 JSON 解析；查明根因并让 `composer.lock` 使用 JSON 预览（严格 JSON 解析 + 高亮）。与 DOC-30 一起由 2026-12-22 18:01（Asia/Shanghai）闲时定时任务实施。

| 项目 | 内容 |
| --- | --- |
| 文档编号 | `DOC-31` |
| 文档版本 | v0.4（v0.2 审计 + v0.3 中间实施 + v0.4 最终：与 composer.json 同一 JSON 预览） |
| 日期 | 2026-12-22 |
| 状态 | 已实现并验证（0.35.0，§75 / M55；v0.4 最终） |
| 关联文档 | [DOC-16 JSON 预览](./需求-13-JSON预览折叠与JSON5支持.md)；[DOC-25 JSON 源码折叠](./需求-22-源码折叠与文件高亮增强.md)；[DOC-30 外部文件拖入右栏](./需求-27-外部文件拖入右栏预览.md)；[审计报告](./31-需求审计报告.md)；[实现记录](./实现记录.md)（待实施后追加 §75 / M55） |
| 目标版本 | 与 DOC-30 同批，预计 `dsh-files-workbench@0.35.0` |

## 变更记录

| 版本 | 日期 | 说明 |
| --- | --- | --- |
| v0.1 | 2026-12-22 | 初稿：复现 composer.lock 无高亮并确认根因、定义识别/解析/高亮目标 |
| v0.2 | 2026-12-22 | `req-audit` 审计修订：强调用复合后缀精确匹配 `composer.lock` 而非裸 `lock`；明确严格 JSON 模式与既有 5000 节点阈值降级源码的行为；补非 JSON lockfile 回归、既有 19 语言/开关/路由/阈值边界、AC-300…AC-303 |

## 1. 背景与复现

用户原话（2026-12-22 15:37 Asia/Shanghai）：

> `/Users/zhangshiping/code/zhiruihou/server/composer.lock`
> 加入定时需求:为什么这个文件打开预览没有高亮显示解析?

实查（只读，2026-12-22）：

- 文件存在：2,63,609 bytes、7,108 行（`wc -l -c`），`file` 判定为 **JSON data**；首行为 `{`，是 Composer 的标准 JSON 锁文件（`_readme` / `content-hash` / `packages`…）。
- 用插件既有 `jsonPreviewParse(text, 'json', momoa)` 可解析成功：`ok:true`，**5,389 个树节点**、最大深度 6、19,789 个 token；根有 12 个键。节点数超过既有 `JSON_PREVIEW_MAX_TREE_NODES = 5000` → 按既有规则会 `tooLarge`、**降级为源码视图**（不是纯文本）；源码视图的 token 着色由 `JSON_PREVIEW_EXTENSIONS` 匹配成功后才会用上，这里此前根本没进 JSON 预览。
- **根因：按扩展名分派时 `composer.lock` 的扩展名 `lock` 未被识别。** 插件 JSON 预览只注册 `JSON_PREVIEW_EXTENSIONS = ['json5','jsonc','json']`（`src/client/87-json-model.js:10`；`89-json-registration.js:24` 注册）；宿主共享扩展名表 `packages/util/code-language/src/index.ts:35` 的 json 只列 `json/jsonc/jsonl/ndjson/ipynb`，文件头注释还明确写着 "Certificate and lock extensions (`pem`, `crt`, `key`, `cer`, `lock`) stay unlisted"——`languageForPath('/…/composer.lock')` 实测返回 `undefined`。因此渲染器按扩展名分派时不会选 JSON 预览或代码高亮，落到宿主 plain text 视图（无 Shiki/无 JSON 树/无 token）。

## 2. 约束与可复用能力

- 宿主 `documentPreviews` 的扩展名匹配按文件名后缀（小写、反斜杠归一）进行。**v0.3 实施复核更正**：`matchedSuffixLength` 使用 `name.endsWith('.' + extension)`（`ui-sidebar-documentpreview/src/client/document/suffix.ts:31-36`），因此复合后缀 `composer.lock` 只能命中 `something.composer.lock`，**不命中精确的 `composer.lock`**（v0.2 曾误判）；同时注册裸 `lock` 会认领所有 `.lock`。结论：`composer.lock` 不走 `documentPreviews`（保持 DOC-16 JSON 注册不变），走宿主原生 text 预览的 plain-body 阴影（DOC-22/23/24 已有机制，按 basename 精确识别）。
- **不能注册裸 `lock`**：那会把 `Cargo.lock`（TOML）、`poetry.lock`（TOML）、`yarn.lock`（Yarn 自定义格式）、`Gemfile.lock`、`pubspec.lock`（YAML）、`go.sum` 等一并抢成 JSON 预览并报解析错误。宿主文档明确把 `lock` 视为“不确定格式”的后缀。
- 现有 JSON 视图的 `--shiki-token-*` 颜色映射、`jsonPreviewTokens`/`jsonPreviewSourceRows` 可复用，但**不把 `composer.lock` 加入 `JSON_PREVIEW_EXTENSIONS`**（保持 `json/jsonc/json5`）；`jsonPreviewModeForPath` 的 JSON5 判定无需为它改。宿主 text 预览的 plain-body 阴影内用 `jsonLoadMomoa()` + `jsonPreviewTokens(text, 'json', api)`（严格 JSON）和 `jsonPreviewSourceRows` 生成逐行 token 着色。
- 现有 JSON 视图已实现全部能力，无需新查看器：树默认根展开、源视图 Momoa tokens → `--shiki-token-*` 高亮与 CodeMirror 折叠（仅树可用时）、格式化显示、搜索、选中入对话、自动换行、全部折叠/展开（DOC-28/29）。`features.jsonPreview` 开关关闭时注册被注销，回退宿主预览；`features.autoWrap` 的全局换行照旧经宿主 `props.wrap` 生效。
- 宿主/插件没有为 `composer.lock` 的 `<script type>` 或 monaco 等其它高亮器；本轮不动宿主 `LANGUAGE_EXTENSIONS`，不新增 documentPreviews 后缀，改为在已有 plain-body 阴影中增加 `composerlock` 语言（与 Dockerfile/Git/shell 共用槽位）；不新增 Host 路由/依赖/开关。`installPlainBodyHighlightFeature()` 改为 `codeFolding !== false || jsonPreview !== false` 时存在，composer.lock 的 highlight 由 `features.jsonPreview` 单独判定。

## 3. 功能需求

### FR-124（P0，v0.3 实施修订）精确识别 `composer.lock` 的 JSON 高亮路径

- **宿主限制（v0.3 复核）**：`matchedSuffixLength(name, extensions)` 只接受 `name.endsWith('.' + extension)`，所以精确文件名 `composer.lock` **不能**通过注册复合后缀 `composer.lock` 命中（那需要文件名为 `something.composer.lock`）；若注册裸 `lock` 又会认领所有 `.lock`。因此 `JSON_PREVIEW_EXTENSIONS` 保持 `['json5','jsonc','json']`，**不**注册 `lock`/`composer.lock` documentPreviews 后缀。
- 采用既有 DOC-22/23/24 的**宿主 text 预览 plain-body 阴影**：`81-code-fold-plain-body.js` 的 `plainBodyHighlightLanguage(path)` 新增 exact filename 识别 `composer.lock`（或 `x.composer.lock`）→ 语言 `'composerlock'`；`plainBodyContentLanguage` 沿用。只认 basename（小写、反斜杠归一）；不认 `Cargo.lock`、`poetry.lock`、`yarn.lock`、`Gemfile.lock`、`foo.lock`、`composer.lock.bak`、`mycomposer.lock`。
- 阴影由 `features.jsonPreview` 控制：`installPlainBodyHighlightFeature()` 在 `codeFolding !== false || jsonPreview !== false` 时存在；`PlainBodyHighlight` 对 `'composerlock'` 的 `highlight` 用 `features.jsonPreview !== false` 单独判定（与其它 Dockerfile/Git 的 codeFolding 门控分开）。`features.jsonPreview=false` 时 composer.lock 看宿主 plain text，不显示 JSON token；`codeFolding=false` 不影响 composer.lock 的 JSON 高亮。
- 不改宿主 `languageForPath`/`LANGUAGE_EXTENSIONS`、不新增 Host 路由/依赖/开关、不写文件。

### FR-125（P0）严格 JSON token、宿主工具栏与 5000 节点文件

- `features.jsonPreview !== false` 时，宿主原生 text 预览仍被选中（`data-document-preview="@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text"`，保留路径/打开方式/换行/重新读取/自动刷新/搜索/行定位等宿主工具栏与 plain 行锚点）。`PlainBodyHighlight` 在宿主 body 槽内把 `composer.lock` 的正文各 token 着色：通过 `jsonLoadMomoa()` 懒加载 `client.json.js`，用 `jsonPreviewTokens(text, 'json', api)`（**严格 JSON**，非 JSON5）与 `jsonPreviewSourceRows(text, tokens)` 得到逐行 token，再以 `--shiki-token-*` 主题变量渲染。颜色覆盖 JSON 字符串/key/常量/标点、注释；仅用主题变量无硬编码颜色。
- 该路径不提供 JSON 树/JsonPreview 的格式化、全部折叠等 JSON 视图专属工具（宿主 text 预览本身无这些按钮）；合规的 `.json/.jsonc/.json5` 仍由 DOC-16 的 JSON 预览渲染器负责，不回归。`composer.lock`（本机 263,609 B / 7,108 行 / 5,389 节点）会以宿主 text 分页显示（首批 5,000 行）并全部着色；不提高 `JSON_PREVIEW_MAX_TREE_NODES`。不显示 JSON parse 错误 UI：Momoa 返回 token 失败/无 token 时保持 plain 文本（宿主文本仍可读），用户要求的是高亮而非新错误 UI。
- 保持源文本原样：token 拼接等于原行，不改变换行/空白/内容；`header`、自动刷新与 `props.wrap` 由宿主提供。浏览器 CDP 使用工作区临时同名副本 `composer.lock`（内容与真实 `/Users/zhangshiping/code/zhiruihou/server/composer.lock` 相同 sha256）；不修改真实文件。

### FR-126（P0）边界与回归

- 仅 exact `composer.lock` 与 `*.composer.lock` 命中 plain-body JSON 高亮；`Cargo.lock`、`poetry.lock`、`yarn.lock`、`Gemfile.lock`、`pubspec.lock`、`foo.lock` 等不被本需求着色（仍按宿主原样/其它插件规则）；`composer.lock.bak`、`mycomposer.lock` 不命中；`composer.LOCK` 经小写归一可命中。
- `JSON_PREVIEW_EXTENSIONS` 的 `json/json5/jsonc` 与既有 JSON 预览测试、JSON 树/源码视图不回归；`package-lock.json` 等仍走 JSON 预览。`test/json-preview.test.mjs` 的扩展名排序断言保持 `['json','json5','jsonc']`。
- 不改宿主 `languageForPath`/`LANGUAGE_EXTENSIONS`；不新增功能开关；不改 JSON 阈值；不动 HTML/JS/CSS 等其它预览注册。文档/版本在实施验证后同步。

### FR-127（P1）验证与文档

- `test/special-preview-model.test.mjs` 增加 `composerLockPreviewPath`/`plainBodyHighlightLanguage` 的正反例（composer.lock、server/composer.lock、x.composer.lock、大小写；Cargo.lock/poetry.lock/yarn.lock/Gemfile.lock/foo.lock/composer.lock.bak/mycomposer.lock 不命中）。`test/json-preview.test.mjs` 保持原 suffix 断言且断言 `composer.lock` 不再被 JSON_PREVIEW_EXTENSIONS 认领（由 plain-body 路径处理）。
- 隔离 DSH 0.3.0-rc.4 + headless Chrome：在 workspace 放一份 composer.lock 副本并从树打开 → `[data-document-preview="@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text"]`、`[data-textpreview-state]` 内文本含 `_readme`/`packages`、`[data-textpreview-plain] span[style]` 存在且至少 3 种不同计算色（实测 14,052 个带色 span、4 种颜色、首批 5,000 行）；`[data-files-workbench-json-root]` 不存在；无 console/page error；临时 Cargo.lock/yarn.lock 不产生 JSON token 着色。真实 `zhiruihou/server/composer.lock` 为只读样本，内容相同。
- 文档：实现后更新 `docs/实现记录.md` §75 / M55、`AGENTS.md` 规则 36、`CHANGELOG.md` 0.35.0、README/DETAIL 中英文、`docs/README.md` 状态；`market/index.json` 由 `npm run index` 重建，version 0.35.0。无需新增用户可见文案或 19 语言键（无新 UI 控件）。

## 4. 验收标准

| 编号 | 验证条件与标准 | 对应 FR |
| --- | --- | --- |
| AC-300 | 单测：`JSON_PREVIEW_EXTENSIONS` 保持 `['json','json5','jsonc']`，`composer.lock` 不命中 JSON 预览；`plainBodyHighlightLanguage('/x/composer.lock')==='composerlock'`、`x.composer.lock`/大小写命中；`Cargo.lock`/`yarn.lock`/`poetry.lock`/`Gemfile.lock`/`foo.lock`/`composer.lock.bak`/`mycomposer.lock` 不命中；`plainBodyContentLanguage` 的其他 Dockerfile/Git/shebang 分支不回归。 | FR-124、FR-126 |
| AC-301 | 隔离 DSH CDP（workspace 临时同名副本，内容与真实 composer.lock 相同 sha256）：宿主仍选 `@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text`（保留宿主工具栏），`[data-textpreview-state]` 的正文含 `_readme`/`"packages"`，`[data-textpreview-line]` 无 JSON root；`[data-textpreview-plain] span[style]` 有该文件的 token 着色，至少 3 种不同计算色（实测 14,052 个带色 span、4 种颜色，首批 5,000 行）；无 console/page error。 | FR-125 |
| AC-302 | 高亮门控：`features.jsonPreview=false` 时 `PlainBodyHighlight` 不加 JSON token（仍宿主 plain text）；`codeFolding=false` 时 composer.lock 仍可高亮（两个开关独立）；`.json` 文件仍走原 JSON 预览树/源码与既有阈值；临时 Cargo.lock/yarn.lock 不被着色、不出现 JSON parse error。 | FR-124、FR-125、FR-126 |
| AC-303 | `npm run build`、`npm test`、`npm run check` 全绿（含新增 DOC-31 用例）；隔离 DSH CDP 覆盖 AC-301/302 并记录 token 颜色/视图/无 console/page error；文档（实现记录、AGENTS、CHANGELOG 0.35.0、README/DETAIL、docs README、requirements/audit）同步；未伪造未实测项。 | FR-124…FR-127 |

## 5. 非目标 / 边界

- **不注册裸 `lock`**（会劫持 TOML/YAML/自定义 lockfile）；不为 `Cargo.lock`、`yarn.lock`、`poetry.lock` 等其它格式添加语法高亮（各自格式不同，另立需求）。不引入内容嗅探。
- 不提高 `JSON_PREVIEW_MAX_TREE_NODES`（5000）/`MAX_DEPTH`（128）阈值——实际 composer.lock（5389 节点）按既有策略**源码高亮，不是树**；如果用户期望树，另评估阈值与性能（P1）。
- composer.lock 的 `tooLarge` 源码视图不新增“折叠全部/源码折叠 gutter”保证；它只是高亮 JSON 源码（既有 `JsonSourceEditor` + tokens，可行时现有代码自然生效）。不增加新查看器、不改宿主 `languageForPath`、不新增开关/Host 路由。
- 不写回/格式化 composer.lock（只读预览）；不将该文件复制到工作区（与 DOC-30 独立）。
- 非正常 JSON 的 composer.lock（用户改坏）走严格解析错误 UI + 既有按 JSON5 查看（不新增特例）；无 `features.jsonPreview` 时回退宿主视图（可能仍是 plain text），这是用户主动关闭功能的预期。

## 6. 假设与待验证

| 编号 | 假设/风险 | 影响 | 验证 |
| --- | --- | --- | --- |
| V-116 | v0.2 误判「复合后缀 composer.lock 可匹配精确文件」；v0.3 复核 `matchedSuffixLength` 需 `name.endsWith('.' + extension)` → 改走 plain-body 阴影，basename 精确匹配；宿主 text 预览槽位/keyed priority -1 的兼容性 | 识别/渲染路径是否生效 | 单测 `plainBodyHighlightLanguage` 正反例 + 隔离 DSH CDP 打开同名副本实测 token 计算色 |
| V-117 | `composer.lock` 严格 JSON 可成功解析；当前 5,389 节点/19,789 tokens（超出 5000 阈值 → 源码视图）的实测口径 | 验收预期（高亮来源视图）| 实施时对同一文件/同大小样本复测并记录；阈值不改 |

## 7. 已确认口径 / 待确认（低风险默认）

| 编号 | 问题 | 结论/推荐 | 依据 |
| --- | --- | --- | --- |
| Q-151 | 只支持 composer.lock 还是所有 `.lock`？ | **只认 exact composer.lock/x.composer.lock 走 plain-body JSON 高亮；不注册裸 `lock`、也不注册不可命中的复合后缀** | 宿主仅按带点后缀匹配，注册裸 lock 会误伤 Cargo/poetry/yarn/Gemfile lock |
| Q-152 | 要不要为了 composer.lock 提高 5000 节点阈值出树？ | **本轮不提高**；按既有阈值源码高亮 + 降级提示；树的诉求另评估 | 5389 仅略超限，阈值是运行保护；用户主诉是没高亮/解析 |
| Q-153 | 严格 JSON 还是 JSON5 模式？ | **严格 `json`**（显式 asJson5 fallback 仍可用） | composer.lock 是标准 JSON；与 .json 一致 |

## 8. 验证记录（审计阶段）

- 只读核验：`wc -l -c` → 7108 行 / 263609 B；`file` → JSON data；`head` 以 `{` 开头；以 `@humanwhocodes/momoa` + `jsonPreviewParse(text,'json')` 解析 → `ok:true`、树节点 5389、深度 6、tokens 19789（> `JSON_PREVIEW_MAX_TREE_NODES=5000` → tooLarge）。`languageForPath('/Users/zhangshiping/code/zhiruihou/server/composer.lock')` 入口读源码实测返回 `undefined`（宿主 `code-language/src/index.ts:35` 的 json 列表无 lock；文件头明确 lock unlisted）。
- 代码位置：`src/client/87-json-model.js:10,17-24,36-41`（扩展名/后缀/模式）、`src/client/89-json-registration.js:24`（注册 extensions）、`test/json-preview.test.mjs:31`（当前排序断言）、`packages/client/ui-sidebar-documentpreview/src/client/document/suffix.ts:31-36`（复合后缀匹配）。
- 本轮只新增/修改 DOC-31 需求、审计报告与 docs/README（与 DOC-30 一起）；**未改业务代码/版本/未提交**。实施由 2026-12-22 18:01 Asia/Shanghai 的已排程闲时任务执行（同一 schedule 增加 DOC-31 任务）。


## 9. 实施结果（2026-12-22，0.35.0）

- 代码：`src/client/81-code-fold-plain-body.js` 新增 `composerLockPreviewPath` / `composerlock` 语言：宿主 text 预览阴影 + Momoa JSON token（`PLAIN_BODY_JSON_STYLE`、`jsonLoadMomoa`、`jsonPreviewTokens`、`jsonPreviewSourceRows`）；`installPlainBodyHighlightFeature()` 在 codeFolding 或 jsonPreview 开时都可用，composer.lock 的 highlight 由 `features.jsonPreview` 单独控制。`JSON_PREVIEW_EXTENSIONS` 保持原样、不注册 `lock`。测试见 `test/special-preview-model.test.mjs` DOC-31 用例与 `test/json-preview.test.mjs` 扩展名断言、`test/client.test.mjs` 静态契约。
- CDP（隔离 DSH 0.3.0-rc.4 + headless Chrome，工作区临时副本）：打开 composer.lock 副本（与真实 `/Users/zhangshiping/code/zhiruihou/server/composer.lock` 内容相同，263,609 B/7,108 行）→ `[data-document-preview="@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text"]`；`[data-textpreview-plain] span[style]` = 14,052 个、4 种不同计算色；首批 5,000 行（宿主分页）、无 JSON root、无 console/page error；不是 JSON 树，不提升阈值。`Cargo.lock`/`yarn.lock` 等未命中此高亮的反例由单测覆盖。
- `npm run build`、`npm test`、`npm run check` 全绿；`npm pack --dry-run` 含 dist 21 产物（DOC-33）。
| v0.4 | 2026-12-22 | 用户要求与 composer.json 一样：`JSON_PREVIEW_EXTENSIONS` 加 `lock`、strict json、`JSON_PREVIEW_MAX_TREE_NODES` 10000 → JSON 树；plain-body token 高亮降为纯文本/关闭 jsonPreview 的回退；§12 最终 AC |


## 12. v0.4 最终修订（2026-12-22，用户要求与 composer.json 一样）

- **事实/取舍**：宿主 `documentPreviews` 只能按 `name.endsWith('.' + extension)` 后缀匹配；要命中精确 `composer.lock`，只能登记后缀 `lock`（登记复合 `composer.lock` 只会命中 `foo.composer.lock`，不命中 `composer.lock`）。因此最终改成**全局后缀 `lock` → JSON 预览**：`JSON_PREVIEW_EXTENSIONS = ['json5','jsonc','json','lock']`；`jsonPreviewModeForPath` 对 `json`/`lock` 用严格 `json`，`.jsonc/.json5` 仍 json5；其它 `.lock` 文件（Cargo.lock/poetry.lock/yarn.lock 等）也落入 JSON 预览——非 JSON 内容走既有解析失败提示 + 源码回退（仍可在「打开方式」菜单选择宿主纯文本），这是宿主没有文件名谓词下的取舍。先前「不注册裸 lock / 不出树」为 v0.2/v0.3 口径，**已作废**。
- **JSON 阈值**：`JSON_PREVIEW_MAX_TREE_NODES` 从 5,000 提到 **10,000**（`JSON_PREVIEW_MAX_DEPTH` 仍 128）。实际 composer.lock 5,389 节点、深度 6 不再 tooLarge → 默认 JSON 树（根展开，`_readme`/`content-hash`/`packages: [78]` 等顶层字段与 composer.json 同款），可切源码、全部展开/折叠、格式化显示、搜索；JSON 源码折叠（DOC-25）沿用。`jsonPreview` 开且其它 JSON 预览功能不变。
- **plain-body 回退**：v0.3 的 `composerLockPreviewPath` → `'composerlock'` 的 JSON token 高亮不删除：当用户经「打开方式」选择纯文本（或 `jsonPreview=false` 时关闭高亮）仍可作为纯文本备选；但默认预览已由 documentPreviews 的 `json-preview` 接管，不再经 plain-body。`features.jsonPreview` 仍控制 JSON 预览；不新增开关/路由/依赖；不写文件。
- **FR-139（P0）**：`composer.lock` 与 `composer.json` 同一 JSON 预览；`JSON_PREVIEW_EXTENSIONS` 含 `lock`、`jsonPreviewLanguageForPath('/…/composer.lock') === 'lock'`、`jsonPreviewModeForPath(...,'lock') === 'json'`、`JSON_PREVIEW_MAX_TREE_NODES === 10000`、实际 5,389 节点解析 `tooLarge === false`。JSON 树/源码、全部折叠、格式化、搜索遵循既有 JSON 预览实现；不改宿主；不新增路由/开关。非 JSON `.lock` 允许解析错误/源码回退并保留纯文本选项（取舍）。
- **AC-313**：单测更新 `test/json-preview.test.mjs`（suffix 含 lock、strict mode、阈值 10000、6000 节点示例不再 tooLarge）；隔离 DSH 0.3.0-rc.4 + headless Chrome 同页打开 composer.json 与 composer.lock：两者 `[data-document-preview=dsh-files-workbench/json-preview]`、`[data-files-workbench-json-state=ready]`、`data-files-workbench-json-view=tree`、`[data-document-viewer-menu]` 文本 `JSON 预览（可折叠）`；composer.lock 树 13 行（根 `$: {12}`，`packages: [78]`，不再显示「结构较大」），composer.json 树 17 行，console/page error 0。`npm run build`、`npm test`、`npm run check` 全绿。
- **V-126**：`JSON_PREVIEW_MAX_TREE_NODES=10000` 对极端 10k 节点树的展开全部性能未做专项测量；宿主阈值扩大后已有 JSON 预览均受益，性能回退由现有可见节点渲染与用户操作限制承担。非 JSON `.lock` 的 JSON 预览回退（不崩溃）未逐一 CDP — 单测覆盖 parser error fallback；打开方式仍可选纯文本。

## 13. 最终实施结果（v0.4）

- 修改：`src/client/87-json-model.js` `JSON_PREVIEW_EXTENSIONS` 加 `lock`、`JSON_PREVIEW_MAX_TREE_NODES=10000`、`jsonPreviewModeForPath` 对 `lock` 用 json；`test/json-preview.test.mjs`、`test/client.test.mjs` 更新断言（`test/special-preview-model.test.mjs` 的 plain-body 回退仍保留）。
- 验证：`npm run build`、`npm test`（**393** 项）、`npm run check` 全绿；隔离 DSH 0.3.0-rc.4 CDP：composer.json 16 字段/17 可见行树、composer.lock 树 root 12 字段/78 packages，viewer「JSON 预览（可折叠）」，state ready，view=tree，无「结构较大」；无 console/page error。详见实现记录 §75.2。
