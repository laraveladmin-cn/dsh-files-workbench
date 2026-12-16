# Nginx 配置文件预览语法高亮与折叠 · 需求文档

> 增量需求（DOC-21）：`nginx.conf` 及 nginx 配置文件需要**nginx 语法高亮**与**代码块折叠/展开**；不是把所有 `.conf` 都当 nginx，需要精确的文件名/路径判断。
>
> **状态：v0.4 已在宿主原生 text 预览中恢复高亮/折叠（2026-12-16，dsh-files-workbench 0.29.0 修订）。** 按用户要求不另写工具栏；`conf` 加入 DOC-17 `CODE_FOLD_LANGUAGES`（`documentPreviews` priority extension，宿主原生 `TextPreview` 头部/打开方式/搜索/刷新/动作组保留），`codeFoldLanguageForPath` 路径感知：`nginxPreviewIsNginxPath` 为真 → `nginx` 语言（`client.fold-nginx.js` 高亮 + `{}` 折叠，`CodeFoldBody`）；普通 `.conf` → `ini` 标记，`CodeFoldBody` 用宿主 primitives `CodeBlock` 渲染宿主等价 INI 正文；旧 `files-workbench-nginx-preview` 自定义标签保持停用；nginx 词法/折叠模型保留；待上游 [上游提案-05](./上游提案-05-DSH原生Nginx与文件名匹配.md)（未提交）支持路径/文件名谓词后可去掉 `ini` 回退。实现记录 §60 / §64 / §66。

| 项目 | 内容 |
| --- | --- |
| 文档编号 | `DOC-21` |
| 文档版本 | v0.4 |
| 日期 | 2026-12-16 |
| 状态 | 已在宿主原生 text 预览中恢复高亮/折叠（0.29.0 修订）；静态/单测全绿，隔离宿主 CDP 见 §66 |
| 关联文档 | [DOC-17 多语言代码折叠](./需求-14-多语言代码预览折叠.md)；[DOC-20 SQL 高亮](./需求-17-SQL预览语法高亮.md)；[DOC-18 配置文件高亮](./需求-15-环境与忽略文件语法高亮.md)；[实现记录](./实现记录.md) |
| 实现版本 | 0.26.0（DOC-20 已关闭、未占版本；本项独立 minor） |

## 0. 结论先行

1. **当前为什么没有 nginx 专属高亮**：
   - 宿主 `@deepseek-ai/dsh-util-code-language` 只有扩展名表：`ini: ['ini','conf','cfg','properties']`，所以 `nginx.conf`/`*.conf` 走的是 **INI** 语法，不是 nginx 语法；
   - `@shikijs/langs` 有 `nginx` grammar，但 DSH 高亮器的 `LAZY_GRAMMARS`/`LANG_ALIASES` 当前没有注册 nginx，更没有 `nginx.conf` 文件名规则。
2. **当前为什么没有折叠**：
   - 插件 DOC-17 的 `CODE_FOLD_LANGUAGES`/`CODE_FOLD_CHUNK_GROUPS` 只有 js/ts/python/java/cpp/go/rust/php/css/html/yaml/sql/xml/vue/blade，没有 nginx/conf；
   - `documentPreviews` 只按 `name.endsWith('.' + extension)` 匹配，`nginx.conf` 没有可精确指向它的复合后缀（注册 `conf` 会抢走**所有** `.conf`，不可取）；需要文件名规则或受控的独立预览打开路径。
3. **推荐方向**：
   - **高亮**优先走宿主上游：补 `nginx.conf`/`*.nginx.conf` 文件名规则并在高亮器注册 `nginx` grammar（Shiki 已有 nginx；`.conf` 本身不要全局改成 nginx）。同时补上游提案。
   - **折叠**在插件侧接入现有代码折叠功能（CodeMirror + 折叠服务）更合理；需要解决“精确命中 nginx.conf、但不抢所有 .conf”的打开/认领问题：评估 DSH 是否有文件名匹配扩展点；若没有，使用插件已有受控预览打开方式（类似超限分段的自有 tab/打开拦截）或等上游提供文件名能力，**禁止直接把 `conf` 注册成全局 nginx**。
   - 若采用薄 nginx tokenizer/foldService，必须只做词法着色 + `{}` 块折叠，不写完整 nginx parser；优先成熟 grammar（Shiki nginx 或兼容 CodeMirror 的成熟包），保留 LICENSE/NOTICE。
4. **复核样本**：用户提供的真实 nginx 配置（只读参考）：
   - `/Users/zhangshiping/code/hyperf-admin/.docker/nginx/nginx.conf`（`map`/`include`/`$variable`/`#` 注释、多行字符串与正则、无顶层 http 块）
   - `/Users/zhangshiping/code/hyperf-admin/.docker/nginx/vhost_testing/hyperf.laraveladmin.cn.conf`（`server`/`location`/`include`/`ssl_*`/`if`/`add_header` 等嵌套块）
   - 其它 `.docker/nginx/vhost_*/**.conf`、`generated/*.conf`、`upstreams.conf`
   - 验证时用真实 nginx 文件只读手测；小型脱敏 fixture 放 `test/fixtures/nginx/`，不要复制整个项目配置进包。

## 1. 现状与匹配边界

- 宿主语言表 `ini` 覆盖 `.conf`、`.cfg`、`.properties`，无 nginx id、无 `nginx.conf` 文件名规则；Shiki lazy grammar 有 `nginx` 文件（`@shikijs/langs/dist/nginx.mjs`）但 DSH 未注册 alias/lazy 加载。
- `ui-primitives/src/markdown/highlight.ts` 当前 `LAZY_GRAMMARS` 包含 `dotenv`/`ini` 等，但没有 `nginx`；只靠宿主无法得到 nginx 语法。
- 插件 `82-code-fold-model.js` 的 `CODE_FOLD_LANGUAGES` 没有 conf/nginx；`codeFoldSuffixOf` 支持 `name === suffix` 与 `name.endsWith('.' + suffix)`，但宿主 `DocumentPreviewDefinition.extensions` 只做 `endsWith('.' + extension)`，所以仅靠注册 `nginx.conf` 不能匹配顶层文件 `nginx.conf`；注册 `conf` 又会吞掉全部 `.conf`。
- 插件 `92-config-model.js` 的 DOC-18 配置高亮只注册 `env.*`/`gitignore` 后缀，不包含 conf/nginx；需回归确认不会误抢。
- 其它明确不应被 nginx 抢走的 `.conf`：Apache/通用 INI/工具配置等。只在明确是 nginx 文件名或路径规则时使用 nginx；范围见 Q-113。

## 2. 功能需求

### FR-82 nginx 文件识别（P0）

- P0 至少精确识别：
  - basename 为 `nginx.conf`（任意路径，含 `.docker/nginx/nginx.conf`；大小写不敏感）；
  - basename 以 `.nginx.conf` 结尾（如 `app.nginx.conf`）与 `nginx.conf.example`/`nginx.conf.*` 模板（只按已有 `.example` 逻辑剥一次，若实现）；
  - 明确的 nginx 配置目录下的 `.conf` 文件（如路径段为 `nginx` 或 nginx 配置目录；建议覆盖 `.docker/nginx/**/*.conf`、`conf.d/**/*.conf` 中路径有 nginx 上下文的文件；路径判断在 Q-113 确认）。
- **不得**把任意扩展名 `.conf` 全局映射为 nginx；generic `.conf` 保持当前 INI/宿主行为。`nginx.conf` 不得再以 INI 作为最终语言。
- 扩展名变体（`.nginx`、`.nginxconf`、`nginx.conf.default`）为 P1，不在 P0 擅自扩大。

### FR-83 nginx 语法高亮（P0）

- 使用 nginx 专属 grammar/词法，覆盖：`#` 行注释、字符串/单双引号、指令名、参数、变量 `$name`/`${name}`、数字与单位（`10m`/`60s`/`1h`）、正则/`~`/`~*`、`include` 路径、分号/花括号/块关键字（`http`/`server`/`location`/`upstream`/`map`/`types`/`events`/`if` 等）。
- 颜色统一使用宿主 `--shiki-token-*` / 主题 CSS 变量与现有 code-fold 风格，不硬编码颜色；注释/字符串中的花括号、变量、关键字不能误染色。
- 优先复用 `@shikijs/langs/nginx`（宿主路径）或评估成熟 CodeMirror/Lezer nginx 包；没有现成依赖时允许薄 StreamLanguage tokenizer，但不得用正则替代整份配置的语义/结构解析，不用 `eval`/`new Function`/`innerHTML`。
- 两种路径均需验证：代码折叠开启时进入插件 fold 预览；关闭或采用宿主「打开方式 › 代码」时，宿主若已识别 nginx 则同样高亮（否则记录上游缺口）。

### FR-84 折叠/展开（P0）

- 支持 nginx 嵌套 `{}` 块折叠/展开（如 `http`/`server`/`location`/`upstream`/`map` 等），并接入现有「全部展开/全部折叠」；显示折叠标记/折叠行占位，展开后恢复完整内容。
- 折叠解析必须忽略 `#` 注释、字符串、正则/`location ~*` 等内部的花括号；支持嵌套、空块、单行块；未闭合/异常花括号要安全回退（不崩溃、不吞行）。
- 只读、行号、搜索/选中入对话/代码跳转/自动刷新/行定位/超限分段入口等现有行为不回归；不写文件、不新增 Host 路由。
- 复用 `features.codeFolding` 与现有 chunk 机制（新增 nginx 组需构建/包体检查）；关闭开关后回退宿主预览，不再加载 nginx 预览 chunk。
- 大文件沿用 DOC-17 阈值；即使走 plain 降级也必须有明确提示，不宣称所有大 nginx 配置都有折叠（若需要扩展单独评估）。

### FR-85 匹配/集成方案（P0/上游）

- 先核对当前 DSH 是否有可用的文件名/谓词扩展点；没有则：
  - 插件侧「精确认领 nginx.conf + nginx 路径下的 .conf」实现受控的预览打开路径（可复用现有插件局部预览/自定义 tab 机制，像超限分段那样在树/链接打开前定向到自己的 fold tab）；必须覆盖从文件树、对话文件链接、原位/新标签、分栏/浮窗打开，且不误伤普通 `.conf` 和宿主预览；
  - 同时写 `docs/上游提案-05-DSH原生Nginx与文件名匹配.md`，建议 DSH 增加 `nginx.conf`/`*.nginx.conf` 文件名判断、注册 `nginx` grammar，并考虑给 `documentPreviews` 增加文件名/谓词匹配能力；如实记录提交状态。
- 若直接走宿主原生 nginx 高亮，插件侧仍需要有可折叠的 nginx 预览路径；不要在插件里注册 `conf` 全局抢占所有 `.conf`。

## 3. 验收标准（初稿）

- AC-229（识别/不误伤）：`nginx.conf` 与 `.docker/nginx/nginx.conf` 以 nginx 语言打开；`foo.conf` 不是 nginx 上下文时仍保持原 INI/宿主行为；`nginx.conf.example` 规则按确认结果生效。
- AC-230（高亮）：真实 `nginx.conf`/vhost 样本中注释、字符串、变量、正则、指令、块关键字和数字有不同颜色；`#` 注释中的花括号/关键字不误染；在真实主题下颜色数量/截图验证，不只看 span 数。
- AC-231（折叠）：`map`/`server`/`location`/`upstream` 等嵌套 `{}` 可折叠/展开；全部展开/折叠可用；注释/字符串/正则中的 `{}` 不导致误折叠；单行/空块/未闭合安全。
- AC-232（打开路径/集成）：文件树、对话文件链接、新标签/原位、分栏/浮窗都能打开 nginx 折叠预览；普通 `.conf` 未被错误拦截；开关关闭/宿主代码预览回退正常。
- AC-233（回归）：搜索/选中/跳转/自动刷新/行定位/超限分段、DOC-17 所有语言、DOC-18 配置高亮、DOC-20 SQL 不回归；`npm run build`、`npm test`、`npm run check` 全绿；新增 chunk 体积在预算内；19 语言仅在有新文案时同步。
- AC-234（上游）：`nginx` grammar 未注册/无文件名匹配的宿主缺口有提案或实现说明，不伪造上游已支持。

## 4. 关键问题（推荐默认）

| 编号 | 问题 | 推荐默认 |
| --- | --- | --- |
| Q-113 | nginx.conf 之外的匹配范围？ | P0: `nginx.conf`、`*.nginx.conf`、含 nginx 路径上下文的 `.conf`（至少 `.docker/nginx/**/*.conf`）；不全局匹配 `.conf`；其它 P1 |
| Q-114 | nginx grammar 来源？ | 宿主用 Shiki `nginx`；插件 fold 优先成熟 CodeMirror/Lezer nginx 包，没有则薄 tokenizer + 花括号 foldService，保留许可 |
| Q-115 | 精确文件名怎么匹配？ | 先查宿主文件名/谓词能力；没有则受控打开路径或上游补文件名匹配，禁止注册 `conf` 全局 |
| Q-116 | 折叠边界？ | 仅 `{}` 块折叠，忽略注释/字符串/正则中的括号；单行/空块/异常不崩溃 |
| Q-117 | 上游提案编号？ | SQL 提案占用 04，nginx 用 05；如实标注未提交/已提交 |
| Q-118 | 新开关？ | 复用 `codeFolding`；不新增开关；只有新增 UI 文案才补 19 语言 |
| Q-119 | 大文件/降级？ | 沿用 DOC-17 5MiB/50k 行阈值；是否做大文件高亮另评估，不在本轮无界渲染 |

## 5. 排期

- 已创建定时任务：**2026-12-16 18:15（Asia/Shanghai）** 开始，仅此一次；范围为本需求。若此前有新的确认/优先级，以最新确认覆盖推荐默认。
