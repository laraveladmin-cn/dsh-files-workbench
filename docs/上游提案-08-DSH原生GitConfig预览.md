# 上游提案 08：DSH 原生 Git config 路径识别与高亮

> 目标上游仓库：`https://github.com/deepseek-ai/deepseek-harness`（由 DSH 包 `repository` 字段确认；当前环境无上游写凭据，**未实际提交 issue/PR**）。对应需求：DOC-24 FR-95…FR-99、AC-247 / AC-252。不阻塞 `dsh-files-workbench` 的插件内 Git config 预览。
> **插件现状（0.29.0 修订，2026-12-16）**：按用户要求不另写工具栏。`.gitmodules`/`.gitconfig` 通过 DOC-17 `documentPreviews` 获得 Git config 高亮与 `[section]` 折叠；`.git/config`/`.git/config.worktree`/`.git/worktrees/*/config`/`.git/modules/*/config` 与无后缀 `gitconfig` 通过插件 shadow 宿主原生 `text` 预览的 plain body（`priority: -1`，`81-code-fold-plain-body.js` + `client.fold-gitconfig.js` 的 `tokenizeGitconfig`）获得 Git config 高亮，仍保留宿主原生工具栏；不注册 `config` 后缀/无扩展名通配，该路径**没有 `[section]` 折叠**。待路径/文件名谓词落地后可通过 `documentPreviews` 原生注册并去掉 plain-body 阴影。

## 建议标题

`[Feature] .git/config / .gitmodules / .gitconfig 的路径识别与 Git config 语法高亮`

## 现象（2026-12-16 核对运行中的桌面宿主 0.3.0-rc.2）

1. 宿主 `@deepseek-ai/dsh-util-code-language` 只按扩展名查表（`ini: ['ini','conf','cfg','properties']`）。`.git/config` 的 basename 是 `config`（无扩展名）、`.gitmodules` 的末段是 `gitmodules`、`.gitconfig`/`gitconfig` 无扩展名，都返回 `undefined` → 纯文本；`.git` 是隐藏目录，树里需显示隐藏项才能点到。
2. 宿主 Shiki 4.4.3 有 `ini` grammar（已注册为懒加载 `client.ini.js`），**没有独立 `gitconfig` grammar**；`ini` 对 `[remote "origin"]` 子 section、refspec、`includeIf`、续行、无值 key 等 Git 特有语法覆盖有限。
3. 插件 0.29.0（修订后）已实现：按路径/文件名精确识别（`.git` 目录段下 `config`/`config.worktree`、`.git/worktrees/*/config`、`.git/modules/*/config` 等；任意 `.gitmodules`；basename `.gitconfig`/`gitconfig`；不匹配普通 `config`/`.ini`/`.conf`）。`.gitmodules`/`.gitconfig` 经 DOC-17 `documentPreviews` 使用 `client.fold-gitconfig.js`（薄 tokenizer + P1 `[section]` 折叠）；`.git/config` 等无安全后缀路径经共享 plain-body 阴影在宿主原生 `text` 预览内高亮（`tokenizeGitconfig`，无折叠）；不写文件、不执行 git、不新增 Host 路由、不注册 `config` 后缀。宿主原生 `TextPreview` 对未知语言的 plain body keyed 插槽（`@deepseek-ai/dsh-client-ui-sidebar-documentpreview/text`）是插件当前的精确兜底位置；上游提供路径谓词后应改为原生注册，避免依赖宿主内部槽位。

## 建议改动

### 1. `@deepseek-ai/dsh-util-code-language`

- 增加**路径/文件名规则**：
  - 规范化 `/` 与 `\`、大小写不敏感；路径含 `.git` 目录段且 basename 为 `config` 或 `config.worktree` → `gitconfig`；
  - basename `.gitmodules`、`.gitconfig`、`gitconfig` → `gitconfig`；
  - **不得**把裸 `config` 或无扩展名全局映射为 Git config；通用 `.ini`/`.conf` 保持 `ini`。
- `LANGUAGES`/`SHORT_BY_LANGUAGE`/`readLangHintForPath` 增加 `gitconfig` 与短名；更新单测。

### 2. `ui-primitives` 的 `highlight.ts`

- 二选一：
  - （推荐）新增/引入成熟 Git config TextMate grammar（如 VS Code 生态 `gitconfig` 语法）并注册 `LANG_ALIASES`/`LAZY_GRAMMARS` 的 `gitconfig`；
  - 短期复用 `ini` grammar（`LANG_ALIASES` 增加 `['gitconfig', 'ini']`）并在文档标注 Git 特有语义未完全覆盖。
- 继续使用 `--shiki-token-*` 主题变量。

### 3. 可选：折叠扩展点

- `[section]` 到下一 section 前的折叠可作为宿主代码预览折叠扩展点（上游提案 01/06/07 的同一扩展点）；插件内已用薄 `foldService` 验证可行。

## 验证建议

1. 显示隐藏文件后从树打开 `.git/config`（及 `.git/config.worktree`、`.gitmodules`、`.gitconfig`）：section/subsection、key、值、注释、URL/refspec、布尔/无值 key、续行有清晰颜色；`.git/HEAD`、普通 `config`、`app.ini` 保持原行为。
2. `.git/config` 的 `[section]` 折叠（若宿主提供折叠）准确且不误折叠注释/引号内的 `[`；未实现则明确记录。
3. 精确路径识别覆盖 Windows 反斜杠与大小写；回归 DOC-18/20/21/22/23。

## 可复用的实测数据（插件侧，2026-12-16）

- 真实样本 `/Users/zhangshiping/code/test/dsh-stay-awake/.git/config`（16 行 / 436 B）：识别为 gitconfig，4 个 `[section]` 可折叠（`.gitmodules`/`.gitconfig` 的 CodeMirror 路径）；薄 tokenizer 覆盖 11 类 token（section/subsection/property/operator/url/refspec/boolean/number/string/quote/punctuation）；在隔离宿主 DSH 0.3.0-rc.2 + headless Chrome 中，宿主原生 `text` 预览 plain-body 阴影渲染 57 个主题 span，原生工具栏（wrap/auto-refresh/reload/action group）保留，普通 `config`/`.git/HEAD` 0 span。
- 插件 `client.fold-gitconfig.js` 约 3.1 KB gzip；`test/gitconfig-fold.test.mjs` 与 `test/fixtures/gitconfig/` 覆盖 subsection 含 `]`、续行、转义、注释、无值 key/`includeIf` 与折叠；`test/special-preview-model.test.mjs` 覆盖 plain-body 精确路径分发。
- 当前未向上游实际创建 issue/PR；需要用户提供上游写权限或 GitHub token 后提交。

## 提交记录

| 日期 | 动作 | 链接/结果 |
| --- | --- | --- |
| 2026-12-16 | 提案文档完成；无上游写凭据，未创建上游 issue/PR | 待提交；AC-252 记账为“材料完成、提交待具备凭据” |
