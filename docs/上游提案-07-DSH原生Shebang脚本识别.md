# 上游提案 07：DSH 原生 shebang 脚本识别、shell 高亮与折叠

> 目标上游仓库：`https://github.com/deepseek-ai/deepseek-harness`（由 DSH 包 `repository` 字段确认；当前环境无上游写凭据，**未实际提交 issue/PR**）。对应需求：DOC-23 FR-90…FR-93、AC-241 / AC-246。不阻塞 `dsh-files-workbench` 的插件内 shell 折叠预览。
> **插件现状（0.29.0 修订）**：`.sh/.bash/.zsh` 通过 DOC-17 `documentPreviews` 获得 shell 高亮与折叠；无扩展名/`.sample` hook 的自定义标签/shebang 嗅探已停用，改为在宿主原生 `text` 预览的共享 plain-body 阴影内识别首行并渲染 shell 高亮 + 折叠（`ShellPlainBody` → DOC-17 `CodeFoldBody`，保留宿主原生工具栏；不注册空后缀/`.sample` 全局语言、不做打开拦截）；无 shebang/未知解释器保持宿主纯文本，P1 未做。该兜底依赖宿主 plain-body 槽位契约，且「打开方式」仍只显示宿主纯文本；待首行/文件名谓词落地后改为正式 `documentPreviews` 注册并去掉阴影。

## 建议标题

`[Feature] 无扩展名脚本按首行 shebang 识别解释器 + shell 高亮/折叠`

## 现象（2026-12-16 核对运行中的桌面宿主 0.3.0-rc.2）

1. `@deepseek-ai/dsh-util-code-language` 的 `languageForPath` 只取最后一个点后的扩展名；`.githooks/post-commit`、`.git/hooks/applypatch-msg.sample` 等 hook 脚本（前者无扩展名、后者末段 `.sample`）都返回 `undefined`，落到纯文本。
2. 高亮器 `ui-primitives` 的启动 grammar 已包含 shellscript（`.sh/.bash/.zsh` 可高亮），但没有 shebang 内容嗅探；也没有无扩展名文件的文件名/内容规则。
3. 插件 0.28.0 已实现 P0：读取候选脚本（无扩展名或 `.sample`）开头 ≤4 KiB（宿主既有只读 `readBytes`，不新增路由、不写文件、不 spawn shell）识别 `#!/bin/sh|bash|zsh`、`#!/usr/bin/env sh|bash|zsh`、`env -S bash -e` 等 → `client.fold-shell.js`（官方 `@codemirror/legacy-modes/mode/shell` + 薄 `foldService` 支持 if/fi、for/while/until/done、case/esac、函数 `{}`，忽略注释/字符串/heredoc/`$()`/`${}`）；`.sh/.bash/.zsh` 同时加入 code-fold 支持。未知解释器（php/python/node 等）保持宿主纯文本（P1 未做）。
4. 插件 0.29.0 修订：无扩展名/`.sample` hook 在宿主原生 `text` 预览的共享 plain-body 阴影内，用宿主已加载文本首行经 `shellShebangLanguageFromText` 识别（不新增读取；`plainBodyContentLanguage`），命中后渲染 DOC-17 `CodeFoldBody`（`specialPreview.language='shell'`、`revision=props.content` 跟随重载/自动刷新）。仍保留宿主原生工具栏、无自定义标签；限制是宿主「打开方式」菜单仍只显示纯文本且依赖内部 plain-body 槽位契约（DOC-23 §6 / 实现记录 §68）。

## 建议改动

### 1. `@deepseek-ai/dsh-util-code-language`（或预览打开前的语言判断）

- 增加**内容嗅探规则**：仅对无扩展名或未知扩展名的文件读取开头小窗口（建议 ≤4 KiB）：
  - 首行以 `#!` 开头（允许 BOM/CRLF），解析解释器：
    - 直接路径 `/bin/sh`、`/bin/bash`、`/usr/bin/zsh`；
    - `/usr/bin/env bash`、`env -S bash -e`、跳过 `env` 选项与 `K=V` 赋值；
  - 映射 `sh`/`bash`/`zsh` → `shellscript`（与宿主现有 `.sh` 语言 id 一致）；
  - 未知解释器、无 shebang、无扩展名普通文本/二进制不得误判（保持 `undefined`）；
  - 是否映射 php/python/node/ruby/perl（P1）可按已有语言表逐步增加。
- 结果同时供 `languageForPath` 与读取卡片 `readLangHintForPath`/预览语言判断使用（需要路径 + 只读首行；注意不要在每个 code surface 都同步读文件，可在预览/读取入口缓存）。

### 2. 高亮与折叠

- 高亮复用已注册的 shellscript/boot grammar，无需新 grammar。
- 折叠若由宿主提供：`if/fi`、`for/do/done`、`while/until/done`、`case/esac`、函数体；忽略注释/字符串/heredoc/命令替换；代码块折叠可作为宿主折叠扩展点（见上游提案 01/06）。

### 3. 边界

- 不得靠扩展名 `sample`/空后缀全局映射；不得根据可执行位置 `.githooks` 或可执行位限定（DOC-23 FR-90），否则自定义无扩展名脚本仍无高亮。
- 不新增权限/写入；读取失败/二进制安全回退纯文本。

## 验证建议

1. `.githooks/post-commit`（`#!/bin/sh`）、`post-checkout`、`post-merge`、`pre-commit` 与 `.git/hooks/applypatch-msg.sample` 显示 shell 高亮；`post-commit` 的 if/fi、`post-merge` 的 case/esac 与 if/fi 可折叠；`applypatch-msg.sample` 无控制块不误折叠。
2. 无 shebang 的 `LICENSE`、`README`、`build.dev` 与 `#!/usr/bin/env python3` 脚本保持宿主纯文本；首行 `#!/usr/bin/env node` 若未注册不得误染成 shell。
3. BOM/CRLF、`env -S`、`env -i FOO=1 bash`、长首行/超限/二进制安全；`npm run build/test/check` 与其它需求回归。

## 可复用的实测数据（插件侧，2026-12-16）

- 4 个 `.githooks/*`：首行均为 `#!/bin/sh`，折叠块数 `post-commit`=1、`post-checkout`=5、`post-merge`=3、`pre-commit`=5；`.git/hooks/applypatch-msg.sample` 识别为 shell、0 个控制块折叠（仍然高亮注释/字符串/变量/`$()` 等）。
- 插件 `client.fold-shell.js` 约 3.9 KB gzip（0.29.0 补 `shellStreamParser` token 后）；`test/shell-fold.test.mjs`、`test/shebang.test.mjs`、`test/fixtures/shell/`、`test/fixtures/shebang/` 覆盖块/注释/引号/heredoc/命令替换/未闭合/空/CRLF/BOM/未知解释器边界。
- 隔离宿主 DSH 0.3.0-rc.2 + headless Chrome CDP（DOC-23 §6.2）：4 个 hook 保持宿主原生 `text` 预览 + 原生工具栏，插件折叠工具栏存在，主题色覆盖 shebang/注释/关键字/内建/变量/参数/字符串/heredoc/操作符/数字，`全部折叠`/`全部展开`、搜索、自动刷新、开关 off/on 恢复均通过；`server/artisan`（`#!/usr/bin/env php`）保持宿主纯文本。
- 当前未向上游实际创建 issue/PR；需要用户提供上游写权限或 GitHub token 后提交。

## 提交记录

| 日期 | 动作 | 链接/结果 |
| --- | --- | --- |
| 2026-12-16 | 提案文档完成；无上游写凭据，未创建上游 issue/PR | 待提交；AC-246 记账为“材料完成、提交待具备凭据” |
| 2026-12-16 | 插件 0.29.0 修订：无扩展名/`.sample` hook 在宿主原生 `text` 预览 plain-body 阴影内恢复 shell 高亮/折叠（文档同步）；提案仍未提交 | 待提交；上游落地首行/文件名谓词后可去掉阴影与「打开方式」限制 |
