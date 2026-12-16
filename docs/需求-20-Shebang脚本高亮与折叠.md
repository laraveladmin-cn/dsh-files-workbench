# Shebang 脚本识别、高亮与折叠 · 需求文档

> 增量需求（DOC-23）：像 `/Users/zhangshiping/code/hyperf-admin/.githooks/post-commit` 这种无扩展名、首行声明 `#!/bin/sh` 的脚本，应该识别解释器并支持语法高亮与折叠/展开。
>
> **状态：v0.4 已实施（2026-12-16，dsh-files-workbench 0.29.0 修订；宿主原生工具栏）。** 按用户要求不另写工具栏；`.sh/.bash/.zsh` 已加入 DOC-17 `CODE_FOLD_LANGUAGES`，在宿主原生 `text` 预览中获得 shell 高亮 + 控制块/函数折叠；**无扩展名与 `.sample` hook** 改由共享 plain-body 阴影（与 Dockerfile/Git config 同一 keyed 槽位，`priority: -1`）在宿主原生 `text` 预览内从首行识别 shell shebang，并复用 DOC-17 `CodeFoldBody` 渲染 shell 高亮与折叠（保留宿主原生工具栏与折叠工具栏）；不注册空后缀/`.sample` 全局语言、不做打开路径拦截，旧 shebang 嗅探/自定义标签保持停用；无 shebang、未知解释器（php/python/node 等）与普通扩展名保持宿主纯文本。P1 通用解释器仍未做；[上游提案-07](./上游提案-07-DSH原生Shebang脚本识别.md)（未提交）仍建议宿主提供首行/文件名谓词与原生「代码（可折叠）」打开方式。实现记录 §62 / §64 / §68 / M44 / M48。

| 项目 | 内容 |
| --- | --- |
| 文档编号 | `DOC-23` |
| 文档版本 | v0.4 |
| 日期 | 2026-12-16 |
| 状态 | 已实施（0.29.0 修订：宿主原生工具栏 + 共享 plain-body 阴影；`.sh/.bash/.zsh` 走 DOC-17，无扩展名/`.sample` hook 阴影内 shell 高亮与折叠；P1 解释器未实现） |
| 关联文档 | [DOC-17 多语言代码折叠](./需求-14-多语言代码预览折叠.md)；[DOC-21 Nginx 配置](./需求-18-Nginx配置预览高亮与折叠.md)；[DOC-22 Dockerfile](./需求-19-Dockerfile文件类型高亮.md)；[DOC-20 SQL 高亮](./需求-17-SQL预览语法高亮.md)；[实现记录](./实现记录.md) |
| 实现版本 | 0.28.0 初版（在 DOC-22 0.27.0 之上独立 minor）；0.29.0 修订为宿主原生工具栏方案（当前工作区累计版本 0.29.0 含 DOC-24） |

## 0. 结论先行

1. **用户样本**：`.githooks/post-commit`、`post-checkout`、`post-merge`、`pre-commit` 首行都是 `#!/bin/sh`，无扩展名；其中 `post-commit` 含 `if command -v codegraph ... fi` 块，适合做折叠验证。`server/artisan` 等是 `#!/usr/bin/env php`，可作为通用 shebang 的 P1 样本。
2. **当前为什么不支持**：DSH 的 `languageForPath` 只看扩展名；`.githooks/post-commit` 没有扩展名 → 未知语言。宿主虽然已有 `.sh/.bash/.zsh` → `shellscript` 的高亮（需核对当前 DSH 实际注册）与 shell grammar，但不会读取文件首行 shebang；插件 DOC-17 code-fold 的 `CODE_FOLD_LANGUAGES` 没有 shell/sh，因此 extensionless hook 当前既无高亮也无折叠。
3. **核心难点（内容识别，比文件名更难）**：
   - `documentPreviews` 只按后缀匹配，无法按“第一行 shebang”认领无扩展名文件；
   - 不能在插件里注册空扩展名/全局无扩展名渲染器，否则会抢走所有无扩展名文件；
   - 必须让宿主或受控的插件打开路径读取**首行/前几 KB**判断解释器，再选择已有语言预览。
4. **推荐方向**：
   - **P0**：支持 shell shebang（`#!/bin/sh`、`#!/bin/bash`、`#!/usr/bin/env sh|bash|zsh`、`env -S` 参数形式等）→ shell 语法高亮 + shell 块折叠；真实 `.githooks/*` 至少 4 个样本验证；折叠至少覆盖 `if/fi`、`for/do/done`、`while/until`、`case/esac`、函数块（若实现成本可控），安全处理引号/注释/heredoc。
   - **P1**：通用 shebang 映射到已有语言（如 `#!/usr/bin/env php` → PHP、`python` → Python、`node`/`deno` → JavaScript、`ruby`/`perl` 按已有 grammar/代码折叠能力评估）；未识别解释器保持纯文本，不误染。
   - **匹配/集成**：优先 DSH 上游在文件/预览语言判断阶段支持 shebang；插件若需兜底，必须使用受控打开路径（可参考 DOC-21/超限分段的精确打开/自有 tab 方案），覆盖文件树、对话链接、新标签/原位、分栏/浮窗；禁止全局注册无扩展名/空后缀。写上游提案 `docs/上游提案-07-DSH原生Shebang脚本识别.md`。
   - **折叠**：复用 `features.codeFolding`，不新增开关；如果宿主原生高亮、插件 fold 两套链路，需明确在开关开/关两种下的行为。没有安全折叠实现时不得伪称支持，至少保证高亮与准确的行号/搜索。
5. **边界**：可执行权限不是必要条件（只看 shebang 声明；chmod -x 的脚本也应识别）；空文件、无 shebang 的无扩展名文件保持纯文本；带 BOM/CRLF 的 shebang 要安全处理（CRLF 首行、BOM 可 P1）；`post-commit` 内容短，但大脚本仍沿用 DOC-17 5MiB/50k 行阈值，读取首行只用很小字节窗口，不增加 Host 路由/不写文件。

## 1. 现状与匹配边界

- DSH 宿主语言表按扩展名：`shellscript: ['sh','bash','zsh']`（高亮器是否有对应 alias/lazy 需运行核对）；无 `shebang` 内容嗅探、无文件名规则。
- extensionless `.githooks/post-commit`：`languageForPath` 无扩展名 → 未知；`server/artisan` 也是无扩展名 + `#!/usr/bin/env php`。
- 插件 `src/client/82-code-fold-model.js` 的 `CODE_FOLD_LANGUAGES` 无 shell/sh/bash/zsh；`documentPreviews` 注册 suffix 无法命中无扩展名文件；`codeFoldSuffixOf` 的 exact-name 分支只用于客户端内部判断，宿主不会把无后缀文件派给 code-fold。
- 配置高亮 DOC-18 不认领无扩展名/shebang；DOC-22 Dockerfile 只认文件名 Dockerfile/Containerfile，不处理脚本 shebang。需回归这些功能不被误伤。
- 宿主 Shiki 的 `shellscript` grammar 已存在（`@shikijs/langs` 中作为 `shellscript`/`shell` 相关导出需核对）；CodeMirror 侧当前 `devDependencies` 未见 shell 语言包，可能需要成熟 legacy/Lezer 包或薄 tokenizer + foldService。

## 2. 功能需求

### FR-90 shebang 识别（P0）

- 读取文件开头很小的窗口（建议 ≤4 KiB）识别第一行 shebang：必须以 `#!` 开头（允许首行 `#!` 前无空白；CRLF 兼容；BOM 可 P1/记录）；解析解释器 basename 与参数：
  - 直接路径：`#!/bin/sh`、`#!/bin/bash`、`#!/usr/bin/zsh`；
  - env：`#!/usr/bin/env bash`、`#!/usr/bin/env sh`、`#!/usr/bin/env -S bash -e`、`#!/usr/bin/env node`、`#!/usr/bin/env python3` 等；
  - 忽略解释器参数（如 `bash -e`）；basename 不区分大小写需评估。
- 映射：P0 sh/bash/zsh → shell 语言；P1 php/python/node/ruby/perl 等映射到已有代码折叠/高亮语言；未知解释器 → 纯文本，不误染；无 shebang → 不处理。不得使用可执行位/文件路径作为唯一依据。
- 仅当符合规则时接管；不要把所有无扩展名文件交给 code-fold。

### FR-91 shell 语法高亮（P0）

- `#!/bin/sh` hook 文件进入高亮预览，颜色覆盖 `#` 注释、shebang 行、命令/内建、关键字（`if/then/elif/else/fi`、`for/in/do/done`、`while/until`、`case/esac`、`function`/`() {` 等）、变量 `$VAR`/`${VAR}`、字符串/单双引号、here-doc、重定向/管道/操作符、`set -eu` 等参数；
- 使用主题 token 变量，不硬编码；注释/引号/heredoc 内的关键字不能误染色；优先复用宿主 Shiki shell grammar 或成熟 CodeMirror shell 包（保留许可），没有成熟包才用薄 tokenizer；不写完整 shell parser、不使用 `eval`/`new Function`/`innerHTML`。
- 高亮路径：宿主原生（若有）与插件 fold 兜底都要验证；`features.codeFolding` 关闭时回退宿主预览，若宿主没有 shebang 识别则记录缺口。

### FR-92 shell 折叠/展开（P0）

- 支持 shell 控制结构折叠/展开，至少：
  - `if ... then ... elif ... else ... fi`；
  - `for ... do ... done`、`while/until ... do ... done`；
  - `case ... esac`；
  - 函数 `name() { ... }` / `function name { ... }`（若纳入 foldService）；
  - 嵌套块、单行块、空块安全。
- 必须忽略注释、单双引号字符串、heredoc、`$()`/`${}` 内的关键字/括号；不能把 `if` 等字符串中的单词当折叠关键字；未闭合/异常代码安全回退（不崩溃、不吞行/不误折叠）。
- 接入现有代码折叠 UI（折叠/展开、全部展开/全部折叠、行号/搜索/选中/代码跳转/自动刷新/行定位/超限分段）；复用 `features.codeFolding`，不新增开关。大文件按 DOC-17 阈值降级并如实提示。
- 实现方式优先成熟 CodeMirror shell 语言+foldService；没有现成实现时可为 shell 写薄 foldService，但必须有确定性测试覆盖注释/引号/heredoc/嵌套边界，不产生明显错误折叠。

### FR-93 匹配与集成（P0/P1）

- 识别发生在“打开预览前/预览语言判断”阶段，必须覆盖：
  - 文件树点击（含隐藏目录 `.githooks/`；需显示隐藏文件项）；
  - 对话中的文件链接/宿主文件打开包装层；
  - 新标签/原位替换、分栏/浮窗；
  - 若仅作为自有 tab 打开，需与现有 code-fold 的搜索/选中/跳转适配一致。
- 不能靠注册空后缀/全局通配抢走所有无扩展名文件；必须精确到 shebang 解释器/明确受控路径。
- P1 通用解释器映射（PHP/Python/Node/Ruby/Perl 等）需评估已有 CodeMirror 语言/grammar、许可和包体；`server/artisan` 的 `#!/usr/bin/env php` 可作为验收附加样本，不阻塞 P0 shell。
- 上游提案：`docs/上游提案-07-DSH原生Shebang脚本识别.md`，建议 DSH 在语言识别/预览打开阶段读取首行 shebang（或给 `documentPreviews` 增加内容/文件名谓词），并注册 shellscript 的规范语言 id/alias；如实记录提交状态。
- 不新增 Host 路由（读取首行只走现有 `workspaceFiles` 只读能力或在 Host 语言判断中完成）；不写文件；不依赖 shell/child_process；新增 chunk 需构建/包体预算检查。

### FR-94 验证（P0）

- 用真实 4 个 `.githooks/*` 样本（`post-commit`、`post-checkout`、`post-merge`、`pre-commit`）只读手测；补小型固定 fixture 到 `test/fixtures/shebang/`。`post-commit` 的 `if ... fi` 必须可折叠；`server/artisan` 可 P1 附加验证。
- 边界 fixture：无 shebang 无扩展名文件、未知解释器、注释/引号/heredoc 中的 `if`/`fi`/`{}`、嵌套 if/for/case、空文件、仅 shebang、CRLF、BOM、缺 `fi`、`set -eu` + 条件命令。
- 测试应检查语言识别、颜色 token 数量/实际颜色、折叠范围，以及不回归 DOC-17 全部语言、DOC-18 配置高亮、DOC-20 SQL、DOC-21 nginx、DOC-22 Dockerfile、现有搜索/选中/跳转/自动刷新。
- 更新 `AGENTS.md`、CHANGELOG、docs/实现记录、docs/README、版本（独立 minor）；有新增文案才同步 19 语言；`npm run build`、`npm test`、`npm run check` 全绿。

## 3. 验收标准（初稿）

- AC-241（shebang 识别）：4 个 `.githooks/*` 的首行 `#!/bin/sh` 被识别为 shell；`#!/usr/bin/env bash`/`#!/bin/bash` 等同样；无 shebang 无扩展名文件保持纯文本；可执行位缺失不影响识别。
- AC-242（高亮）：hook 文件注释、关键字、变量、字符串、重定向/参数有颜色；注释/字符串/heredoc 内关键字不误染；用真实主题验证颜色，不只是 span 数。
- AC-243（折叠）：`post-commit` 的 `if/fi` 可折叠；嵌套/多行 `if/for/case`、单行/空块、注释/字符串中含 `fi`/`{}` 场景符合预期；全部展开/折叠可用；异常代码不崩溃。
- AC-244（打开路径）：文件树（含隐藏目录）、对话链接、新标签/原位、分栏/浮窗都能得到高亮/折叠；无扩展名但无 shebang 的文件不被误接管；`features.codeFolding` 关闭回退正常。
- AC-245（通用/P1）：若实现 P1，`server/artisan` 的 `#!/usr/bin/env php` 能正确映射；未实现的解释器如实列为未覆盖，不错误高亮。
- AC-246（质量/上游）：`npm run build`、`npm test`、`npm run check` 全绿；文档/测试/版本更新；上游提案完成并如实标注未提交/已提交；不新增 Host 路由/写文件/不安全依赖；与 DOC-20/21/22 不冲突。

## 4. 关键问题（推荐默认）

| 编号 | 问题 | 推荐默认 |
| --- | --- | --- |
| Q-127 | P0 shebang 范围？ | P0 只做 sh/bash/zsh → shell；php/python/node/ruby/perl 为 P1，避免一次扩大过大 |
| Q-128 | shell 折叠实现？ | 优先成熟 CodeMirror shell 语言/foldService；没有则薄 foldService，覆盖 if/for/while/case/函数；必须处理注释/引号/heredoc |
| Q-129 | 无扩展名如何认领？ | 优先宿主内容嗅探；插件需受控打开路径/上游谓词，禁止注册空后缀或抢所有无扩展名文件 |
| Q-130 | 文件位置限制？ | 任意目录，不依赖 `.githooks`/`.git` 路径或可执行位；只看文件首行 shebang |
| Q-131 | 通用映射的 grammar？ | 复用已有 code-fold/宿主语言（php/python/js 等）；没有成熟 grammar 的解释器保持纯文本 |
| Q-132 | 新开关？ | 复用 `codeFolding`；不新增；只有新增 UI 文案才同步 19 语言 |
| Q-133 | 上游方案？ | 写 `上游提案-07-DSH原生Shebang脚本识别.md`；如无写权限如实标注，不阻塞插件侧验证 |

## 5. 排期

- 已创建定时任务：**2026-12-16 19:15（Asia/Shanghai）** 开始，仅此一次；范围为本需求。此前 DOC-20（18:05）、DOC-21（18:15）、DOC-22（18:45）先执行；若前面任务未完成，以最新工作区状态为基础，避免并发修改同一文件，必要时在汇报中说明等待/冲突。

## 6. 实施结果（0.29.0 修订：宿主原生预览内 plain-body 阴影）

### 6.1 实现映射

- **识别模型**：`src/client/81-code-fold-shell-model.js` 的 `shellShebangCandidatePath(path)` 仅匹配无扩展名或 `.sample`（排除 Dockerfile/Git config，不依赖 `.githooks`/`.git` 路径与可执行位）；`shellShebangLanguage` / `shellShebangLanguageFromText` 解析首行（BOM/CRLF、`#!`、`/bin/sh|bash|zsh`、`/usr/bin/env sh|bash|zsh`、`env -S`/`--split-string=`、跳过 env 选项与 `K=V` 赋值，基名大小写不敏感）；P0 仅 sh/bash/zsh → `shell`，php/python/node 等返回 `''` 保持宿主纯文本；`shellPendingOpen`/`shellPreviewCanOpen`/`shellOpenBySniff`/`installShellPreviewFeature` 仅为未来宿主谓词保留（**不安装/不拦截**）。
- **宿主原生预览内识别与渲染（当前生效路径）**：复用共享 `src/client/81-code-fold-plain-body.js`（`PlainBodyHighlight`，宿主 `sidebar.right.tab.document` 的 plain body keyed 插槽 `@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text`，`priority: -1`，仅 `features.codeFolding !== false` 时注册）。新增 `plainBodyContentLanguage(path, text)`：先查 Dockerfile/Git config 路径规则，再仅对无扩展名/`.sample` 候选读取宿主已加载文本首行，命中 shell shebang → `'shell'`。命中后 `PlainBodyHighlight` 渲染 `ShellPlainBody`（`81-code-fold-shell.js`），把宿主 `content`/`tab`/`wrap`/`scrollportRef`/`resourceAddress` 交给 DOC-17 `CodeFoldBody`（`specialPreview.language='shell'`、`specialPreview.path/sessionId`、`revision=props.content`），从而获得 CodeMirror shell 高亮 + 控制块折叠 + 全部折叠/全部展开/复制代码工具栏，同时保留宿主原生 `TextPreview` 工具栏（路径/换行/自动刷新/重新读取/预览操作组）与打开方式；`revision=props.content` 让宿主自动刷新/重载后重新读取。无 shebang/未知解释器/普通扩展名/空文件仍渲染宿主等价纯文本标记（`[data-textpreview-plain]`/`[data-textpreview-page]`/`[data-textpreview-line]`）；`features.codeFolding` 关闭卸载阴影回退宿主原始纯文本，重新开启恢复。不新增开关/UI 文案/Host 路由，不写文件，不注册空后缀/`.sample` 全局语言，不做打开路径拦截，不修改宿主 DOM。
- **高亮**：`src/fold/languages/shell.js` 使用官方 `@codemirror/legacy-modes/mode/shell`（MIT；shebang、注释、关键字、变量、字符串、heredoc、参数），`shellStreamParser` 包装补充 `case`/`select`/`time` 关键字、常见内建（如 `command`/`grep`/`break`）与 `| & ; < > ( ) { } [ ] !` 操作符 token；颜色只走 `--shiki-token-*` 主题变量（`src/fold/core.js`），无硬编码颜色；不写完整 shell parser、不使用 `eval`/`new Function`/`innerHTML`。
- **折叠**：`src/fold/shell-fold.js` 的 `computeShellFoldRanges` 配对 `if/fi`、`for/while/until/select/done`、`case/esac`、函数 `name() {}` / `function name {}`，忽略注释/单双引号/heredoc/`$()`/`${}`/反引号，支持嵌套/单行/空块/未闭合安全回退；`client.fold-shell.js` 通过 `foldService` 接入 CodeMirror；大文件沿用 DOC-17 5 MiB/50,000 行阈值与降级提示，`workspace-file/too-large` 分段入口、行定位、搜索、选中、代码跳转适配复用 DOC-17 链路。
- **测试/fixtures**：新增 `test/fixtures/shebang/`（`no-shebang`、`unknown-interpreter`、`comments-quotes-heredoc`、`nested-blocks`、`empty`、`only-shebang`、`crlf-shell`、`bom-shell`、`missing-fi`、`env-bash`）与 `test/shebang.test.mjs`（识别、token 类别、高亮、折叠、空/畸形安全）；`test/special-preview-model.test.mjs` 增 `plainBodyContentLanguage` 正反例；`test/client.test.mjs` 增 plain-body shebang 契约断言。

### 6.2 验证与限制

- 静态：`npm run build`、`npm test`（331 项全绿）、`npm run check` 全绿。
- 真实样本只读分析（2026-12-16）：`hyperf-admin/.githooks/post-commit`（7 行，识别 shell，1 折叠：5–7，token 类别 meta/keyword/attribute/builtin/operator/number/atom）、`post-checkout`（36 行，5 折叠，11 类 token）、`post-merge`（22 行，3 折叠，9 类 token）、`pre-commit`（27 行，5 折叠，11 类 token）；`server/artisan`（`#!/usr/bin/env php`）识别为 `''`、`plainBodyContentLanguage` 为 `''`，保持宿主纯文本（P1 未实现）。
- 隔离宿主 DSH 0.3.0-rc.2 + headless Chrome CDP（临时 workspace，测后已清理）：`.githooks/post-commit`、`post-checkout`、`post-merge`、`pre-commit`、自定义无扩展名 `custom-hook` 与 `sample-hook.sample` 均保持宿主原生 `text` 预览（`[data-document-preview="@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text"]`，`[data-textpreview-tool]` wrap/auto-refresh/reload，动作组存在），正文含 `[data-files-workbench-code-fold]` lang=`shell` state=`ready`；主题色 shebang/注释 `rgb(173,181,189)`（注释斜体）、关键字/操作符 `rgb(250,162,193)`、内建/变量/参数 `rgb(255,169,77)`、字符串/heredoc `rgb(105,219,124)`、数字/原子 `rgb(77,171,247)`；heredoc 内 `if`/`fi` 为 string 色、不误染关键字；折叠 gutter 与工具栏（全部折叠/全部展开/复制代码）存在，`全部折叠` 把 post-commit `if...fi` 折成 `…`、`全部展开` 恢复；⌘F 搜索 `codegraph` 显示 `1 / 2` 并高亮 2 处；修改文件后自动刷新出新行（4→5 行）；关闭「代码折叠预览」后已开 hook 回退宿主纯文本 7 行、重新开启恢复 lang=`shell`；`plain-no-shebang`/`python-script`/`artisan`/`empty-script` 保持宿主纯文本（无 fold root）；`existing.sh` 仍走 DOC-17 `dsh-files-workbench/code-fold`。未单独 CDP：对话链接/分栏/浮窗/新标签/原位（与文件树同一宿主 `text` 预览路径）、`params.line` 行定位、选中右键、代码跳转、符号链接、大文件/分段入口（复用 `CodeFoldBody` 链路）。
- 已知限制：无扩展名 hook 的宿主「打开方式」菜单仍只显示宿主纯文本（没有「代码（可折叠）」项；宿主原生 plain-body 阴影依赖 `PLAIN_BODY_ID` 契约，宿主升级需复测）；P1 解释器映射（php/python/node/ruby/perl）未实现；`.git/hooks/*.sample` 需开启「显示隐藏文件/目录」；上游提案-07 仍未提交。
