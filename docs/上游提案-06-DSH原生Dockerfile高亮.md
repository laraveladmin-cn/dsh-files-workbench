# 上游提案 06：DSH 原生 Dockerfile / Containerfile 文件名识别与高亮

> 目标上游仓库：`https://github.com/deepseek-ai/deepseek-harness`（由 DSH 包 `repository` 字段确认；当前环境无上游写凭据，**未实际提交 issue/PR**）。对应需求：DOC-22 FR-86 / FR-87 / FR-88、AC-235 / AC-240。不阻塞 `dsh-files-workbench` 的插件内 Dockerfile 高亮预览。
> **插件现状（0.29.0 调整）**：按用户要求不另写工具栏，当前 `Dockerfile`/`Containerfile` 回退宿主原生 `text` 纯文本预览；待本提案的文件名匹配落地后，通过 `documentPreviews` 注册 Dockerfile 语言块并复用宿主原生工具栏。

## 建议标题

`[Feature] Dockerfile/Containerfile 文件名规则 + Shiki dockerfile grammar 注册`

## 现象（2026-12-16 核对运行中的桌面宿主 0.3.0-rc.2）

1. **无文件名规则**：`@deepseek-ai/dsh-util-code-language` 的 `LANGUAGES` 只按扩展名查表，没有 `dockerfile` 语言，也没有 `Dockerfile` / `Containerfile` / `Dockerfile.*` 文件名规则；`/Users/zhangshiping/code/hyperf-admin/.docker/server/Dockerfile` 没有扩展名 → 未知 → 纯文本；`Dockerfile.dev` 末段 `dev` 也未知。
2. **高亮器未注册 grammar**：`ui-primitives/src/client/markdown/highlight.ts` 的 `LANG_ALIASES` / `LAZY_GRAMMARS` 没有 `dockerfile`/`docker`；Shiki `@shikijs/langs` 4.4.3 已有 `dockerfile` 与 `docker` grammar（MIT，已核对 unpkg 可访问），只缺宿主注册。
3. **插件现状（0.27.0，2026-12-16 复核；0.29.0 修订）**：插件通过精确文件名识别（`Dockerfile`、`Containerfile`、`Dockerfile.*`、`Containerfile.*`，大小写不敏感、任意目录，不映射 `dev`/`prod` 扩展名）；为保留宿主原生工具栏，自定义标签 `files-workbench-dockerfile-preview` 注册入口停用，改为在宿主原生 `text` 预览内阴影 plain body keyed 插槽（`@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text`，priority -1）：Dockerfile 路径用懒加载的官方 `@codemirror/legacy-modes/mode/dockerfile`（MIT；指令、注释、字符串、AS、exec form、续行）+ heredoc 感知包装 + `$VAR`/`${VAR}`/`--flag`/heredoc 补充 token，由 `tokenizeDockerfile` 渲染成宿主原生正文行内的主题 token span；非 Dockerfile 纯文本保持宿主等价标记；宿主原生工具栏（路径/换行/刷新/自动刷新/动作组）保留。折叠为 P1 未实现（legacy 模式无语法树，不自造阶段折叠；Dockerfile 不显示折叠按钮、标题不带“可折叠”）。宿主「打开方式 › 代码」仍没有 Dockerfile 高亮（仍建议上游补文件名规则/grammar）。

## 建议改动

### 1. `@deepseek-ai/dsh-util-code-language`

- 增加**文件名规则**（basename 小写匹配，任意目录）：
  - `dockerfile`、`containerfile` → `dockerfile`；
  - `dockerfile.*`、`containerfile.*` 前缀 → `dockerfile`（如 `Dockerfile.dev`、`Dockerfile.example`；注意只按文件名前缀，不把 `.dev`/`.prod` 全局映射为 Dockerfile）；
  - 路径分隔符 `/` 与 `\`、大小写不敏感。
- `LANGUAGES`/`SHORT_BY_LANGUAGE`/`readLangHintForPath` 增加 `dockerfile: ['dockerfile']` 与 `dockerfile: 'dockerfile'`；不要给 `dev`/`prod` 加扩展名映射。
- 单测覆盖：`Dockerfile`、`.docker/server/Dockerfile`、`Dockerfile.dev`、`Containerfile.prod`、`docker-compose.yml`（仍 yaml）、`build.dev`/`config.prod`（不得匹配）、大小写/Windows 路径。

### 2. `ui-primitives` 的 `highlight.ts`

- `LANG_ALIASES` 增加 `['dockerfile', 'dockerfile']`（可选 `docker` 别名）。
- `LAZY_GRAMMARS` 增加 `['dockerfile', () => import('@shikijs/langs/dockerfile')]`（保留 MIT 许可与现有懒加载机制，不增加首屏包体）。
- 主题继续使用 `--shiki-token-*`。

### 3. 可选：折叠扩展点

- Dockerfile 没有统一 `{}` 块语法；多阶段/续行/heredoc 折叠需要语法树或显式扩展点。若宿主为 `documentPreviews`/代码预览提供折叠区间 API，插件可贡献折叠 provider；当前不要求上游实现折叠。

## 验证建议

1. 宿主「打开方式 › 代码」打开 `Dockerfile`、`Dockerfile.dev`、`Containerfile`、`.docker/server/Dockerfile`：出现注释/指令/字符串/AS/exec form/续行着色；`build.dev`、`docker-compose.yml` 保持原语言。
2. 首次打开 Dockerfile 只懒加载 `@shikijs/langs/dockerfile`，不影响启动包体；未知扩展名仍纯文本。
3. 回归 `.env.*`/`.gitignore`、JSON、代码折叠、nginx 等不回归。

## 可复用的实测数据（插件侧，2026-12-16）

- 5 个真实样本均识别为 Dockerfile：`.docker/server/Dockerfile`（85 行）、`.docker/nginx/Dockerfile`（11 行）、`.docker/elasticsearch/Dockerfile`（24 行）、`server/Dockerfile`（55 行）、`server/.devcontainer/Dockerfile`（53 行）。
- 插件 `client.fold-dockerfile.js` 约 3.3 KB gzip；`test/fixtures/dockerfile/Dockerfile` 与 `test/dockerfile.test.mjs` 覆盖变量/flag/heredoc 补充范围。
- 隔离宿主 DSH 0.3.0-rc.2 + headless Chrome CDP 复核（2026-12-16，0.29.0 plain-body 方案）：`Dockerfile` 保持宿主原生 `text` 预览与原生工具栏，13 行正文内 22 个主题色 span（注释/指令/AS/字符串/变量/flag/heredoc），heredoc 内 `FROM`/`RUN` 不 token 化；`Dockerfile.dev` 高亮；普通 `.txt`/`build.dev` 0 span 纯文本；`docker-compose.yml` 仍走 YAML code-fold；关闭「代码折叠预览」后高亮消失、重新开启恢复。
- 当前未向上游实际创建 issue/PR；需要用户提供上游写权限或 GitHub token 后提交。

## 提交记录

| 日期 | 动作 | 链接/结果 |
| --- | --- | --- |
| 2026-12-16 | 提案文档完成；无上游写凭据，未创建上游 issue/PR | 待提交；AC-240 记账为“材料完成、提交待具备凭据” |
