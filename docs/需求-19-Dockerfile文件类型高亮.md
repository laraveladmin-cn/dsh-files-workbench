# Dockerfile 文件类型高亮支持 · 需求文档

> 增量需求（DOC-22）：支持 `Dockerfile` / `Dockerfile.*` / `Containerfile` 一类无扩展名 Docker 构建文件的语法高亮；如现有代码折叠机制能安全支持，再评估多行续行/构建阶段折叠。
>
> **状态：v0.5 宿主原生 `text` 预览内高亮（2026-12-16，dsh-files-workbench 0.29.0 修订）。** 按用户要求复用宿主原生预览工具栏、不另写工具栏且必须可见高亮：旧 `files-workbench-dockerfile-preview` 自定义标签注册入口保持停用；改为在宿主原生 `text` 预览内阴影 plain body keyed 插槽（`@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text`，priority -1）——Dockerfile 路径用懒加载的官方 legacy `dockerfile` 语法 + hermetic 补充（heredoc 不 token 化）渲染主题 token span，非 Dockerfile 纯文本保持宿主 `TextBody` 等价标记；宿主原生工具栏（路径/换行/刷新/自动刷新/动作组）完整保留；关闭「代码折叠预览」卸载阴影回退宿主纯文本。**折叠 P1 仍未实现**；`.dockerignore` P1；上游提案-06 仍未提交。实现记录 §61 / §64 / §65 / M43。

| 项目 | 内容 |
| --- | --- |
| 文档编号 | `DOC-22` |
| 文档版本 | v0.5 |
| 日期 | 2026-12-16 |
| 状态 | 已实现（0.29.0 修订：宿主原生 `text` 预览 plain-body 阴影高亮，原生工具栏保留；折叠 P1 未实现） |
| 关联文档 | [DOC-17 多语言代码折叠](./需求-14-多语言代码预览折叠.md)；[DOC-18 配置文件高亮](./需求-15-环境与忽略文件语法高亮.md)；[DOC-20 SQL 高亮](./需求-17-SQL预览语法高亮.md)；[DOC-21 Nginx 配置](./需求-18-Nginx配置预览高亮与折叠.md)；[实现记录](./实现记录.md) |
| 实现版本 | 0.27.0（在 DOC-21 0.26.0 之上独立 minor；当前工作区累计版本 0.29.0 含 DOC-23/24） |
| 复核版本 | v0.5（2026-12-16：CDP 验证宿主原生 text 预览内高亮/工具栏/开关；v0.3 历史记录保留在 §6） |

## 0. 结论先行

1. **当前为什么没有 Dockerfile 专属高亮**：
   - DSH 宿主 `@deepseek-ai/dsh-util-code-language` 只按扩展名查表，没有 `dockerfile`/`docker` 语言，也没有 `Dockerfile`/`Containerfile` 文件名规则；`.docker/server/Dockerfile` 这类文件没有可用扩展名（或像 `Dockerfile.dev` 的最后扩展名是 `dev`），最终落到纯文本/未知语言。
   - Shiki 的 `@shikijs/langs` **已经有 `dockerfile` 和 `docker` grammar**（`dist/dockerfile.mjs`、`dist/docker.mjs`），但 DSH 高亮器的 `LAZY_GRAMMARS`/`LANG_ALIASES` 未注册 `dockerfile`/`docker`，所以宿主「代码」预览也无法使用它们。
   - 插件 DOC-17 的 `CODE_FOLD_LANGUAGES` 没有 dockerfile；DOC-18 的 `CONFIG_PREVIEW_EXTENSIONS` 只包含 env.*/gitignore，不会认领 Dockerfile。
2. **匹配难点（与 nginx.conf 同类）**：
   - `documentPreviews` 只按 `name.endsWith('.' + extension)` 匹配；`Dockerfile` 没有前导点，不能靠注册后缀 `dockerfile` 精确命中；注册 `dev`/`prod` 会误伤所有同名扩展名文件；
   - 必须在**文件名规则**层面判断（basename 或前缀），优先宿主上游补文件名识别；插件侧若要 fold/兜底，需要受控的打开路径或等上游提供文件名/谓词扩展点，不能全局注册某个扩展名抢占。
3. **目标范围**：
   - **P0 语法高亮**：精确识别 `Dockerfile`（不区分大小写，任意目录，含 `.docker/server/Dockerfile`）、`Dockerfile.*`（如 `.dev`/`.prod`/`.example`）、`Containerfile` 及 `Containerfile.*`；`.dockerignore` 不在本轮范围（可 P1 与 ignore family 一起评估）。
   - **P0 不能误伤**：所有无扩展名文件不能被当成 Dockerfile；`docker-compose.yml` 继续走 YAML；普通 `.dev`/`.prod` 文件不能因 `Dockerfile.dev` 规则被泛化；`.docker` 目录本身不决定文件语言。
   - **P1 折叠**：Dockerfile 没有 nginx/SQL 那种 `{}` 块结构；若 CodeMirror/成熟 Dockerfile 语言提供折叠，可支持多行 `RUN`/`ENV` 续行、heredoc、多阶段构建的折叠；不能为了“支持折叠”自造不准确的括号/阶段 folding。用户未强制要求折叠，首轮以语法高亮为主。
4. **实现建议**：
   - 宿主原生优先：为 `Dockerfile`/`Containerfile` 文件名规则返回 `dockerfile` 语言，并在 `ui-primitives` 注册 `dockerfile` 别名与 `LAZY_GRAMMARS['dockerfile'] = import('@shikijs/langs/dockerfile')`（先确认 alias/grammar 实际导出；保留依赖/许可）。`.dev` 等 `Dockerfile.*` 需要通过“文件名前缀”判断，不是扩展名 `dev`。
   - 插件兜底：若宿主尚未支持且本轮需可见高亮，优先复用既有 code-fold 代码预览链路（增加 Dockerfile 语言/薄 tokenizer）；同样需要解决精确文件命中问题，不能注册 `dev`/`prod` 通配。需要 fold 时另评估，不新增 Host 路由、不写文件。
   - 写上游提案 `docs/上游提案-06-DSH原生Dockerfile高亮.md`（文件名匹配 + grammar 注册 + 若需要 fold 的扩展点），如实记录提交状态。
5. **真实样本（只读）**：
   - `/Users/zhangshiping/code/hyperf-admin/.docker/server/Dockerfile`
   - `/Users/zhangshiping/code/hyperf-admin/.docker/nginx/Dockerfile`
   - `/Users/zhangshiping/code/hyperf-admin/.docker/elasticsearch/Dockerfile`
   - `/Users/zhangshiping/code/hyperf-admin/server/Dockerfile`
   - `/Users/zhangshiping/code/hyperf-admin/server/.devcontainer/Dockerfile`

## 1. 现状与匹配边界

- 宿主 `LANGUAGE_EXTENSIONS` 是扩展名表，当前无 `dockerfile`/`docker` 语言映射，也没有 `Dockerfile`/`Containerfile` 文件名规则；`languageForPath('Dockerfile')` 无扩展名 → 未知；`Dockerfile.dev` → 最后扩展名 `dev` → 未知；`Containerfile` → 无扩展名 → 未知。
- 宿主 Shiki lang 包有 `dockerfile`/`docker` grammar 但 DSH 未注册；DOC-18 已确认宿主当前只按最后扩展名、无 gitignore grammar；本项的 `.gitignore`/`.env` 修复模式可参考，但 Dockerfile 没有类似 `.env.example` 的现成后缀，必须文件名规则。
- 插件代码折叠实现依赖宿主 `documentPreviews` 的 suffix 匹配；插件自身树点击/打开流程是否能精确识别路径需先核对，若没有谓词能力，只能用受控的自有预览打开路径（类似超限分段的自有 tab/打开拦截）或推动上游。
- `docker-compose.yml` 已由 YAML 语言支持（DOC-17），不在本项改走 Dockerfile；`.dockerignore` 可后续与 ignore family 合并评估（Q-123）。

## 2. 功能需求

### FR-86 Dockerfile 识别（P0）

- 识别 basename（不区分大小写）：
  - `dockerfile`（精确）；
  - `containerfile`（精确）；
  - `dockerfile.` 前缀（`Dockerfile.dev`、`Dockerfile.prod`、`Dockerfile.example` 等）与 `containerfile.` 前缀；
  - 包含任意目录（含隐藏目录 `.docker/**`）；不依赖当前工作区根。
- 不得把任意无扩展名文件识别为 Dockerfile；不得把所有 `.dev`/`.prod` 文件识别为 Dockerfile；`Dockerfile.example` 可走模板后缀逻辑。`docker-compose*.yml`/`.yaml` 仍归 YAML。
- 若本项采用宿主上游修复，需在宿主语言表增加文件名规则（不能仅加扩展名 `dockerfile`）；插件兜底也必须在精确路径上判断。

### FR-87 Dockerfile 语法高亮（P0）

- 使用成熟 Dockerfile grammar（优先 Shiki `dockerfile`/`docker`；CodeMirror 侧没有官方包时评估兼容成熟包，再考虑薄 StreamLanguage tokenizer），覆盖：
  - 注释 `#`、指令（`FROM`/`RUN`/`CMD`/`ENTRYPOINT`/`COPY`/`ADD`/`ENV`/`ARG`/`WORKDIR`/`USER`/`EXPOSE`/`VOLUME`/`LABEL`/`SHELL`/`HEALTHCHECK`/`STOPSIGNAL`/`ONBUILD` 等）；
  - 字符串/单双引号、`$VAR`/`${VAR}` 变量、JSON 数组/exec form、`--flag` 与 `=` 参数、数字/版本、多阶段 `AS`、heredoc；
  - 指令大小写（Dockerfile 通常大写但可混用）；
  - 颜色用主题 token 变量，不硬编码；注释/heredoc 中的关键字不能误染色。
- 只用语法高亮，不写完整 Dockerfile 解析器/不执行 Dockerfile；不使用 `eval`/`new Function`/`innerHTML`。
- 高亮路径：宿主原生（若已修）和插件 code-fold（若采用兜底/折叠）都验证；`features.codeFolding` 开关关闭时回退宿主预览；若宿主版本旧且无 Dockerfile grammar，记录缺口。

### FR-88 折叠评估（P1，不阻塞 P0）

- Dockerfile 没有 `{}` 块；如 CodeMirror/所采用 grammar 原生提供 folding，可支持多行 `RUN`/`ENV` 续行、heredoc、多阶段构建等折叠；否则不声称支持折叠，不为了 fold 自造阶段/括号解析。
- 如实现折叠，需复测列表/搜索/选中/代码跳转/行定位/自动刷新/超限分段；复用 `features.codeFolding`，不新增开关（只有新增 UI 文案才补 19 语言）。
- 大文件沿用 DOC-17 5MiB/50k 行阈值；不能无界渲染；超限文件走既有分段入口。

### FR-89 集成与上游（P0）

- 优先宿主原生文件名规则 + Shiki dockerfile grammar；补上游提案 `docs/上游提案-06-DSH原生Dockerfile高亮.md`。
- 插件侧如果需要自有预览命中 Dockerfile，必须覆盖文件树、对话文件链接、新标签/原位、分栏/浮窗，并且不误拦截普通文件/其它扩展名；不新增 Host 路由、不写文件。
- 文档变更：`AGENTS.md`、`CHANGELOG.md`、`docs/实现记录.md`、`docs/README.md`、README/详情页 19 语言（仅新增文案/支持说明时），版本按 semver 独立 minor；运行 `npm run build`、`npm test`、`npm run check`。

## 3. 验收标准（初稿）

- AC-235（识别）：真实 `.docker/server/Dockerfile`、`Dockerfile.dev`、`Containerfile` 按 Dockerfile 语言打开；`somefile` 无扩展名、`build.dev`/`config.prod`、`docker-compose.yml` 不被误判为 Dockerfile。
- AC-236（高亮）：Dockerfile 样本中注释、指令、字符串、变量、exec/JSON 参数、`--flag`、多阶段 `AS` 有颜色区分；在主题下验证颜色/截图；不把 heredoc 内任意文本误当指令。
- AC-237（匹配/集成）：若宿主原生支持，插件无重复渲染器；若插件兜底，文件树/对话链接/新标签/原位/分栏/浮窗打开一致，普通文件不受影响。
- AC-238（开关/回归）：`codeFolding` 开关切换/宿主打开方式正常；DOC-20 SQL、DOC-21 nginx、DOC-18 config、DOC-17 语言和既有搜索/选中/跳转/自动刷新不回归；`npm run build`、`npm test`、`npm run check` 全绿。
- AC-239（上游/文档）：上游提案材料完成并如实标注提交状态；没有复现/未覆盖的项写明；不虚构“已支持折叠”。
- AC-240（边界）：`.dockerignore` 如未列入本轮则明确不改；`#` 注释、BOM/CRLF、空文件、超长 `RUN` 行、缺少 FROM 的片段等不崩溃、安全降级。

## 4. 关键问题（推荐默认）

| 编号 | 问题 | 推荐默认 |
| --- | --- | --- |
| Q-120 | Dockerfile 文件名范围？ | P0: `Dockerfile`、`Containerfile`、`Dockerfile.*`、`Containerfile.*`（大小写不敏感）；不含任意无扩展名文件 |
| Q-121 | grammar 来源？ | 宿主 Shiki 已有 `dockerfile`/`docker`；插件 fold 优先成熟包，无则薄 tokenizer；保留许可 |
| Q-122 | 需要折叠吗？ | P0 仅高亮；折叠 P1，只有 grammar 原生支持才做，不能自造不准确折叠 |
| Q-123 | `.dockerignore`？ | P1 与 ignore family 一起评估；本轮不擅自扩大 |
| Q-124 | 精确文件名匹配？ | 优先宿主文件名规则；插件需受控打开路径/上游谓词，禁止注册 `dev`/`prod` 等通配扩展名 |
| Q-125 | 新开关？ | 复用 `codeFolding`；不新增；仅新增文案才同步 19 语言 |
| Q-126 | 上游提案编号？ | SQL 04、Nginx 05 已预留；Dockerfile 用 06；如实记录提交状态 |

## 5. 排期

- 已创建定时任务：**2026-12-16 18:45（Asia/Shanghai）** 开始，仅此一次；范围为本需求。此前 DOC-20（18:05）/DOC-21（18:15）优先；若 18:45 时前序任务尚未完成，以最新工作区状态为基础，避免并发修改同一文件，必要时在汇报中说明等待/冲突。

## 6. 复核与实测（v0.3 历史记录，2026-12-16；自定义标签方案已被 v0.5 取代）

- **静态/单测**：`npm run build`、`npm test`（320 项全绿）、`npm run check` 全绿。`test/dockerfile.test.mjs` 4 项（补充范围、fixture、legacy 语法 token、heredoc 正文不被 token 化），`test/special-preview-model.test.mjs` 覆盖路径识别/开关门控/Dockerfile 不支持折叠能力标记。
- **隔离宿主 CDP**（`DSH_HOME=/tmp/dsh-home-codefold`，profile `testfw`，端口 63889，headless Chrome）：`Dockerfile`（13 行，23 span）、`Dockerfile.dev`、`Containerfile`、`Containerfile.prod`、`fw-dockerfile-sub/Dockerfile`（子目录）均打开 `files-workbench-dockerfile-preview`，`data-files-workbench-code-fold-lang="dockerfile"`、state=ready；注释/指令/AS/字符串/variable/flag/heredoc 均有独立颜色（注释 `rgb(173,181,189)`、指令/flag `rgb(250,162,193)`、variable `rgb(77,171,247)`、字符串/heredoc `rgb(105,219,124)`，来自主题 token）；heredoc 内 `FROM not-an-instruction` / `RUN echo heredoc` 只带 `dsh-fw-dockerfile-heredoc`，无指令 token，opener 行 `RUN` 正常高亮。
- **不误伤/集成**：`build.dev`、`config.prod` 保持宿主纯文本 `data-textpreview-plain`；`docker-compose.yml` 打开 YAML 折叠预览（`lang="yaml"`，非 dockerfile）。默认新标签打开独立标签；切到「原位预览」后点击另一 Dockerfile，标签数量不变且仍为 dockerfile 预览；切回「新标签预览」。
- **折叠控件/标题**：Dockerfile 预览工具栏仅保留复制/搜索/定位/预览操作组，不显示「全部折叠/全部展开」，标签标题为文件名 `Dockerfile`（不带“可折叠”后缀），无 fold gutter 标记；未伪造折叠区间。
- **开关/降级**：关闭「代码折叠预览」后菜单勾选变 false，已打开的 Dockerfile 标签切换为宿主 `text`/纯文本预览（无 `files-workbench-code-fold`）；重新打开后新文件/重新打开仍进入 Dockerfile 预览，原有已回退标签保持宿主 `text`（与 nginx 同机制）。
- **未单独 CDP 覆盖**：对话文件链接、分栏/浮窗打开路径（由宿主 `sidebarRightTabs` 候选过滤 `canOpen` 统一判定，与文件树同一路径谓词）；隐藏 `.docker/server/Dockerfile` 的树内打开（需宿主开启「显示隐藏文件/目录」；路径识别由单测与 5 个真实样本只读分析覆盖）；关闭开关后旧标签的自动回切（不自动回切，需重新打开）。
- **仍不包含**：Dockerfile 折叠（P1，未实现，不自造阶段/括号折叠）；`.dockerignore`（P1）；完整 Dockerfile 语义解析（heredoc/续行/参数为薄词法补充）；上游提案-06 仍未提交。

## 7. 0.29.0 修订（v0.5，2026-12-16）：宿主原生 text 预览内高亮

- **原因**：v0.4 为保留宿主原生工具栏停用自定义标签后，Dockerfile 回到宿主 `text` 纯文本（用户复测“还是没高亮”）。宿主 0.3.0-rc.2 的 `documentPreviews` 只按 `name.endsWith('.' + extension)` 匹配，无法认领无后缀 `Dockerfile`/`Containerfile`（也禁止注册 `dev`/空后缀）；宿主原生 `TextPreview` 对这类文件固定选择 `PLAIN_BODY_ID` 纯文本正文。
- **实现**：`81-code-fold-dockerfile.js` 新增 `installDockerfilePlainBodyFeature()`，在 `features.codeFolding !== false` 时以 `priority: -1` 阴影宿主 plain body keyed 插槽 `@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text`；`DockerfilePlainBody` 对 `dockerfilePreviewIsPath(path)` 的路径懒加载 `client.fold-dockerfile.js` 并调用 `tokenizeDockerfile`（同一官方 `@codemirror/legacy-modes/mode/dockerfile` MIT grammar、heredoc 感知包装、`$VAR`/`--flag`/heredoc 补充），把每行 token 渲染成带 `--shiki-token-*` 主题色的 span；非 Dockerfile 纯文本输出与宿主 `TextBody` 相同的 `[data-textpreview-plain]`/`[data-textpreview-page]`/`[data-textpreview-line]`/`data-textpreview-target` 标记。>5 MiB 或 >50,000 行跳过高亮；开关关闭时注销阴影插槽、重新打开恢复。旧自定义标签类型 `files-workbench-dockerfile-preview` 与 `installDockerfilePreviewFeature()` 保持停用、不注册。
- **验证**：`npm run build`、`npm test`（321 项全绿）、`npm run check` 全绿。隔离宿主 DSH 0.3.0-rc.2 + headless Chrome CDP：`Dockerfile` 保持宿主原生 `[data-document-preview="@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text"]` 与原生工具栏（wrap/auto-refresh/动作组均在），13 行纯文本正文内 22 个 token span：注释 `rgb(173,181,189)` 斜体、指令/AS/`--flag` `rgb(250,162,193)`、`${PHP_VERSION}`/`$PHPIZE_DEPS` `rgb(77,171,247)`、字符串/heredoc `rgb(105,219,124)`；heredoc 内 `FROM not-an-instruction`/`RUN echo heredoc` 只按 heredoc 着色、无指令 token；`Dockerfile.dev` 2 行 3 span（FROM/RUN/--no-cache）；普通 `.txt` 与 `build.dev` 0 span 纯文本；`docker-compose.yml` 仍为 `code-fold` YAML 预览；关闭「代码折叠预览」后 Dockerfile 13 行 0 span（阴影注销），重新开启恢复 22 span。
- **未覆盖/限制**：Dockerfile 折叠 P1 未实现；`.dockerignore` P1；依赖宿主 plain-body keyed 插槽（`PLAIN_BODY_ID` 与 `TextBody` 标记契约，宿主升级需复测）；对话链接/分栏/浮窗与搜索/选中/跳转未单独 CDP 复测（宿主原生 `text` 预览链路与同一正文标记，并保留插件适配）；上游提案-06 未提交。旧 `installDockerfilePreviewFeature` 代码保留但未注册，待宿主提供 `fileName`/谓词后改为 `documentPreviews` 注册。
