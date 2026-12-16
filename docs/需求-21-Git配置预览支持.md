# Git 配置文件预览支持 · 需求文档

> 增量需求（DOC-24）：类似 `/Users/zhangshiping/code/test/dsh-stay-awake/.git/config` 的 Git 配置文件，需要能按 Git config 语法正确预览与高亮（`.git/config`、`.gitmodules`、`.gitconfig` 等）；评估 section 折叠。
>
> **状态：v0.4 已实施（2026-12-16，dsh-files-workbench 0.29.0 修订；宿主原生工具栏）。** 按用户要求不另写工具栏；`.gitmodules` 与 `.gitconfig` 通过安全后缀进入 DOC-17 `documentPreviews`（宿主原生工具栏 + Git config 高亮 + `[section]` 折叠，`client.fold-gitconfig.js`）；`.git/config`、`.git/config.worktree`、`.git/worktrees/*/config`、`.git/modules/*/config` 与无后缀 `gitconfig` 通过共享 plain-body 阴影在宿主原生 `text` 预览内高亮（`81-code-fold-plain-body.js` + `tokenizeGitconfig`，原生工具栏保留，**无 `[section]` 折叠**）；普通 `config`/`.ini`/`.conf` 不误判；[上游提案-08](./上游提案-08-DSH原生GitConfig预览.md)（未提交）仍建议宿主提供路径/文件名谓词与原生 grammar，以便去掉 plain-body 阴影并支持原生折叠。实现记录 §63 / §64 / §67 / M45 / M47。

| 项目 | 内容 |
| --- | --- |
| 文档编号 | `DOC-24` |
| 文档版本 | v0.4 |
| 日期 | 2026-12-16 |
| 状态 | 已实施（0.29.0 修订；宿主原生工具栏；`.gitmodules`/`.gitconfig` 含 `[section]` 折叠，`.git/config` 等 plain-body 高亮无折叠） |
| 关联文档 | [DOC-18 配置文件高亮](./需求-15-环境与忽略文件语法高亮.md)；[DOC-17 多语言代码折叠](./需求-14-多语言代码预览折叠.md)；[DOC-21 Nginx 配置](./需求-18-Nginx配置预览高亮与折叠.md)；[DOC-22 Dockerfile](./需求-19-Dockerfile文件类型高亮.md)；[DOC-23 Shebang](./需求-20-Shebang脚本高亮与折叠.md)；[实现记录](./实现记录.md) |
| 实现版本 | 0.29.0（在 DOC-23 0.28.0 之上独立 minor；`.git/config` 高亮为同日修订） |

## 0. 结论先行

1. **用户样本**：`/Users/zhangshiping/code/test/dsh-stay-awake/.git/config` 是标准 Git config：`[core]` key=value、`[remote "origin"]` URL 与 fetch refspec、`[branch "main"]`、`[remote "github"]` 等；属于 INI 风格的 Git 配置。
2. **当前为什么没有专属预览**：
   - DSH 宿主只按扩展名判断：`.ini`/`.conf`/`.cfg`/`.properties` → `ini`；`.git/config` 的文件名 `config` 没有扩展名，`languageForPath` 返回未知 → 走纯文本；
   - `.gitmodules`（basename 有扩展名 `gitmodules`）、`.gitconfig`（无扩展名）同样不在语言表；
   - Shiki 有 `ini` grammar 并被 DSH 注册，但**没有 gitconfig grammar**；Git config 的 section/subsection、`includeIf`、URL/refspec、布尔值、无值 key、`#`/`;` 注释等如果用普通 INI 高亮需检查覆盖度；
   - 插件 DOC-17 code-fold 没有 ini/gitconfig，DOC-18 config 高亮只认领 env.*/gitignore，所以无折叠也无 Git config 专属渲染。
3. **匹配难点**：
   - `documentPreviews` 只按 `name.endsWith('.' + extension)`；不能注册 `gitconfig` 来匹配 `.git/config`（其 basename 是 `config`，没有 `.gitconfig` 结尾），注册 `config` 会误伤所有普通 `config` 文件；
   - `.git/config` 是隐藏目录下的路径，识别必须是**路径/文件名规则**（如路径段 `.git` + basename `config`），不是扩展名；隐藏目录默认在宿主树中不显示，验收时可开启「显示隐藏文件/目录」，但不应改变宿主默认显隐规则。
4. **推荐方向**：
   - **P0 高亮**：新增 Git config 文件识别：路径含 `.git` 的 `config`（含 `.git/config`、`.git/worktrees/*/config`、`.git/config.worktree` 等）、`.gitmodules`、`~/.gitconfig` 等 `gitconfig` 文件；语言上优先复用 Shiki `ini` grammar，若 Git 特有语法覆盖不足则引入成熟 gitconfig grammar/薄 tokenizer（不写完整 Git 配置解析器）。宿主原生优先；插件兜底须精确路径匹配，不抢普通 `config`/无扩展名文件。
   - **P1 折叠**：`.git/config` 以 `[section]` 为自然块，可折叠 section（从 `[header]` 到下一 `[header]` 前）及多行续行；先评估成熟 grammar 是否原生提供 fold；不要为 fold 自造不准确的 INI 解析。用户未强制要求折叠，P0 以语法高亮为主。
   - **上游**：写 `docs/上游提案-08-DSH原生GitConfig预览.md`，建议 DSH 增加 `.git/config` 路径/文件名规则和 Git config 语法支持（若使用 ini grammar 需记录覆盖差异）；如实标注提交状态。
5. **不扩大范围**：
   - 不映射任意 `config` 文件、不把所有 INI 都改 Git config；通用 `.ini`/`.conf` 维持现有行为；
   - `.gitattributes`/`.gitignore`/`.gitmodules` 属不同语法，`.gitmodules` 可归 Git config；`.gitignore` 已由 DOC-18 处理、`.gitattributes` 不在本项；
   - 不修改宿主仓库内容、不写 `.git/config`、不执行 git 命令。

## 1. 现状与匹配边界

- 宿主 `LANGUAGE_EXTENSIONS` 有 `ini: ['ini','conf','cfg','properties']`；无文件名/路径规则；`.git/config` 无扩展名，未知；`.gitmodules` 扩展名 `gitmodules` 未知；`.gitconfig` 无扩展名，未知。
- 宿主 Shiki 有 `ini`、`properties`、`ssh-config` grammar，但无 `gitconfig`；DSH `ui-primitives` 注册了 `ini`，没有 Git config 专属映射。
- 插件 `src/client/92-config-model.js` 的 config preview 仅覆盖 `.env.*`/`.gitignore`（DOC-18）；`src/client/82-code-fold-model.js` 无 ini/gitconfig；不能直接通过后缀注册 `.git/config`。
- `.git/config` 通常在隐藏的 `.git/` 目录中；宿主树默认隐藏隐藏项（「显示隐藏文件/目录」眼睛按钮）。本项不修改默认显隐，验收时打开该开关后从树中点击，或通过文件路径链接打开。
- 与 DOC-21/22/23 类似，精确路径识别和无扩展名/特殊路径文件的打开路径需要先核对 DSH 是否有文件名/谓词扩展点；没有则优先上游，插件侧只做受控打开路径。

## 2. 功能需求

### FR-95 Git config 识别（P0）

- 识别以下文件/路径（大小写、路径分隔符、Windows 反斜杠需规范化）：
  - 路径中 `.git` 段下的 `config`（如 `.git/config`、`.git/config.worktree`、`.git/worktrees/<name>/config`）；
  - 任意位置的 `.gitmodules`；
  - basename 为 `.gitconfig` 或 `gitconfig` 的 Git 配置文件（若 workspace 内可访问）；
  - `~/.gitconfig` 若通过绝对路径/允许的预览路径打开（会话工作区外读取按宿主能力，不新增权限）。
- 不得把普通 `config`（例如 `config/app.json` 之外的 `config` 文本）、任意 `.ini`/`.conf` 误判为 Git config；通用 INI 仍走现有语言。

### FR-96 Git config 语法高亮（P0）

- 至少覆盖：`[section]`、`[section "subsection"]`（含空格/引号）、`key = value`、带点/连字符 key、布尔值（`true/false`/`yes/no`）、无值 key、`#` 与 `;` 注释、URL/路径/`~`、refspec（`+refs/heads/*:refs/remotes/origin/*`）、`include.path`/`includeIf`、续行 `\`；
- 颜色使用主题 token 变量，不硬编码；注释/引号内文本不能误染成 key/section；
- 尽量复用宿主 Shiki `ini` grammar，若其不能正确区分 Git config section/subsection/值/注释，则使用成熟 Git config grammar 或薄 tokenizer；不得写完整 Git 配置语义解析器/不执行 git 命令；不用 eval/new Function/innerHTML。
- 高亮路径同时核对：宿主代码预览（原生修复后）与插件代码折叠（若采用兜底）在 `features.codeFolding` 开/关下的表现。

### FR-97 折叠（P1，不阻塞 P0）

- `.git/config` 可按 `[section]` 折叠 section（到下一 section 前），并评估多行续行/`includeIf` 块折叠；必须正确识别 `[section "sub"]` 与字符串中的 `[`/`]`。
- 如采用 CodeMirror code-fold，需补 ini/gitconfig 语言/折叠服务，保持行号、搜索、选中、代码跳转、自动刷新、超限分段；复用 `features.codeFolding`，不新增开关；
- 若不能可靠实现，不得伪称支持折叠；先交付高亮并记录 P1。

### FR-98 集成/上游（P0）

- 优先宿主文件名/路径规则 + 语法高亮；写 `docs/上游提案-08-DSH原生GitConfig预览.md`，说明 `.git/config` 无扩展名、`config` basename 不可全局映射、建议的路径/grammar 方案；如实标注提交状态。
- 插件若需兜底/折叠，需受控打开路径，覆盖文件树（显示隐藏目录后）、对话文件链接、新标签/原位、分栏/浮窗；不能注册 `config` 通配后缀或抢所有 INI/无扩展名文件。
- 不新增 Host 路由、不写文件、不执行 git/不依赖 shell/child_process；新增 chunk 需检查构建/包体预算。

### FR-99 验证/交付

- 用真实 `.git/config` 样本只读手测，复制脱敏小样本为 fixture；可选 `.gitmodules`/`.gitconfig` 样本；补无关键/负例。
- 更新 AGENTS、CHANGELOG、docs/实现记录、docs/README、版本（独立 minor，预计 0.30.0 左右）；有新增 UI 文案才同步 19 语言；`npm run build`、`npm test`、`npm run check` 全绿。
- 回归 DOC-17 代码折叠、DOC-18 配置高亮、DOC-20 SQL、DOC-21 nginx、DOC-22 Dockerfile、DOC-23 shebang 与既有搜索/选中/跳转/自动刷新。

## 3. 验收标准（初稿）

- AC-247（识别）：真实 `.git/config` 被识别为 Git config/INI 语言，正常显示高亮；无扩展名普通 `config` 文件不被误判；`.gitmodules`/`.gitconfig` 按范围识别。
- AC-248（高亮）：section/subsection、key、值、注释、URL/refspec、布尔值/无值 key、续行有颜色区分；注释/字符串中的 section/key 不误染；真实主题下验证颜色而非只看 span。
- AC-249（路径/展示）：显示隐藏目录后从树中可打开 `.git/config`；对话文件链接/新标签/原位/分栏/浮窗（按实际支持路径）打开一致；路径规范化覆盖 Windows 分隔符场景。
- AC-250（折叠 P1）：若实现 section 折叠，折叠范围准确、嵌套/引号/注释不误折叠；未实现则明确记录，不宣称完成。
- AC-251（回归/质量）：现有功能与 DOC-18/20/21/22/23 不回归；`npm run build`、`npm test`、`npm run check` 全绿；文档/测试/版本完整；不新增 Host 路由/写文件/git 命令。
- AC-252（上游）：上游提案完成并如实标注提交状态；未覆盖的 Git config 语法/文件类型列明。

## 4. 关键问题（推荐默认）

| 编号 | 问题 | 推荐默认 |
| --- | --- | --- |
| Q-134 | 识别范围？ | P0: `.git/config`、`.git/worktrees/*/config`、`.git/config.worktree`、`.gitmodules`、`.gitconfig`；不含任意 `config` |
| Q-135 | 使用什么 grammar？ | 优先宿主 Shiki `ini`，检查 Git 特有点；不足则成熟 Git config grammar/薄 tokenizer；Shiki 当前无 gitconfig grammar |
| Q-136 | 折叠？ | P1 section 折叠；只有可靠实现才做，否则仅高亮并记录 |
| Q-137 | 隐藏目录？ | 不改宿主默认显隐；验收时开启显示隐藏文件；不读取 `.git` 内部私有数据写入 |
| Q-138 | 插件匹配？ | 精确路径/文件名；优先上游；禁止注册 `config`/无扩展名通配 |
| Q-139 | 新开关？ | 复用 `codeFolding`（折叠时）；不新增；只有新增文案才补 19 语言 |
| Q-140 | 上游提案编号？ | 04 SQL、05 Nginx、06 Dockerfile、07 Shebang 已预留；本项用 08；如实记录提交状态 |

## 5. 排期

- 已创建定时任务：**2026-12-16 19:45（Asia/Shanghai）** 开始，仅此一次；范围为本需求。此前 DOC-20（18:05）、DOC-21（18:15）、DOC-22（18:45）、DOC-23（19:15）先执行；若前序任务未完成，基于最新工作区状态并避免并发修改同一文件。
