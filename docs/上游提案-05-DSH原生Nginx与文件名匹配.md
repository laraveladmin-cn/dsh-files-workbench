# 上游提案 05：DSH 原生 nginx 高亮与文件名/谓词预览匹配

> 目标上游仓库：`https://github.com/deepseek-ai/deepseek-harness`（由 DSH 包 `repository` 字段确认；当前环境无上游仓库写凭据，**未实际提交 issue/PR**）。对应需求：DOC-21 FR-82 / FR-83 / FR-85、AC-229 / AC-234；不阻塞 `dsh-files-workbench` 的插件内 nginx 折叠预览。提案编号 05（04 为 SQL 预留，未提交）。
> **插件现状（0.29.0 调整 + 同日修订）**：按用户要求不另写工具栏；当前通过 `conf` 后缀 + `nginxPreviewIsNginxPath` 路径感知，在宿主原生 `text` 预览中为 nginx 路径启用 `client.fold-nginx.js` 高亮/`{}` 折叠（普通 `.conf` 用宿主 `CodeBlock` INI 回退）；待本提案的 `documentPreviews` 路径/文件名谓词落地后，可不再认领全部 `conf`、直接按路径注册 nginx 语言块。

## 建议标题

`[Feature] 原生 nginx 语法高亮 + documentPreviews 文件名/谓词匹配（nginx.conf / *.nginx.conf / nginx 路径 .conf）`

## 现象（2026-12-16 核对运行中的桌面宿主 0.3.0-rc.2）

1. **`.conf` 全部落到 INI**：`@deepseek-ai/dsh-util-code-language`（`lib/index.js`）的 `LANGUAGES` 只有 `ini: ['ini','conf','cfg','properties']`，没有 `nginx` 语言，也没有按文件名判断的规则；`extensionForPath` 只取最后一个点后的扩展名，`nginx.conf` 的末段是 `conf`，因此宿主「代码」预览把 nginx 配置按 INI 高亮。
2. **高亮器没有 nginx grammar**：`@deepseek-ai/dsh-client-ui-primitives/src/client/markdown/highlight.ts` 的 `LANG_ALIASES` 与 `LAZY_GRAMMARS` 均无 `nginx` 项（宿主 0.3.0-rc.2 的 `client.js` 内 `LAZY_GRAMMARS` 列表从 `python` 到 `groovy`，没有 `nginx`）；`@shikijs/langs` 4.4.3 已自带 `nginx` grammar（`@shikijs/langs/nginx`，MIT），只缺宿主注册。因此即使扩展名表识别了 nginx，也没有高亮。
3. **`documentPreviews` 只按后缀匹配**：`ui-sidebar-documentpreview` 的 `DocumentPreviewRegistry` / `matchingDocumentPreviews` 只做 `name.endsWith('.' + extension)`（大小写不敏感、取最长后缀），没有文件名（`nginx.conf`）或谓词回调（路径上下文 `nginx/` 目录下的 `.conf`）匹配；`nginx.conf` 没有唯一复合后缀（注册 `conf` 会抢走全部 `.conf`），插件无法用现有扩展点精确认领 nginx 文件。
4. **插件现状（0.26.0）**：`dsh-files-workbench` 已在代码折叠链路里补了 nginx 专属折叠/薄 tokenizer 分块（`client.fold-nginx.js`），并通过侧栏注册表的专属 tab 类型（`files-workbench-nginx-preview`，`canOpen` 为路径谓词）只把 `nginx.conf`、`*.nginx.conf`、`nginx` 路径上下文下的 `.conf` 认领到 nginx 折叠预览；普通 `.conf` 仍走宿主 INI 预览。该方案不改宿主、不注册全局 `conf`，但绕开了 `documentPreviews` 的后缀限制，且宿主「打开方式 › 代码」对 nginx 文件仍无原生高亮（插件内也没有宿主「打开方式」切换，开关关闭才回退宿主 `text` 预览）。

## 建议改动

### 1. `@deepseek-ai/dsh-util-code-language`：文件名规则 + nginx 语言

- 在扩展名表之外增加**文件名规则**（对最终路径段小写匹配，读取卡片 `readLangHintForPath` 与代码预览 `languageForPath` 共用同一结果）：
  - basename 为 `nginx.conf` 或 `*.nginx.conf` → `nginx`（任意路径，含 `.docker/nginx/nginx.conf`）；
  - 可选路径规则：路径段包含 `nginx` 的 `.conf` → `nginx`（至少 `.docker/nginx/**/*.conf`、`/etc/nginx/conf.d/*.conf`）；**不要**把裸 `.conf` 全局映射为 nginx；
  - 模板后缀：仅剥最终 `.example` 一次后重新按文件名/路径规则判断（`nginx.conf.example` → `nginx.conf` → nginx），不要把裸 `example` 加进扩展名表。
- 扩展名表可保持现状（不把 `conf` 改 nginx）；若要新增 `nginx` 扩展名（`.nginx`）列为 P1。
- `LANGUAGES`/`SHORT_BY_LANGUAGE` 增加 `nginx: ['nginx']` / `nginx: 'nginx'`，并更新单测（大小写、Windows 路径、`.docker/nginx/**`、`nginx.conf.example`、`foo.conf` 仍 ini、`nginx.conf.txt` 不匹配）。

### 2. `packages/client/ui-primitives` 的 `highlight.ts`：注册 nginx grammar

- `LANG_ALIASES` 增加 `['nginx', 'nginx']`。
- `LAZY_GRAMMARS` 增加 `['nginx', () => import('@shikijs/langs/nginx')]`（Shiki 4.4.3 已自带，MIT），沿用现有懒加载机制，不增加首屏 grammar/包体。
- 主题 token 继续用现有 `--shiki-token-*`；nginx grammar 的 `comment`/`string`/`variable`/`keyword`/`number`/`regexp` 等 scope 会自然映射。
- 相关单测/CHANGELOG 更新。

### 3. `ui-sidebar-documentpreview`：给 `documentPreviews` 增加文件名/谓词匹配（可选但推荐）

- `register({ id, extensions, fileName?, match?, ... })` 增加：
  - `fileName?: (name: string) => boolean`（只收到小写 basename；如 `nginx.conf`、`*.nginx.conf`、`nginx.conf.example`）；
  - 或 `match?: (path: string) => boolean`（收到完整解码路径，可做路径上下文 `nginx/` 判断；需在 registry 排序中定义与 `extensions` 的关系：`match` 命中优先级高于后缀长度或使用显式 `priority`）。
- `matchingDocumentPreviews` 对每个 definition 同时检查后缀与 `fileName`/`match`；`candidates(path)` 传入路径。保留现有 `extensions` 必填与「最长后缀优先」的语义，新增匹配只在未命中后缀时或按显式优先级参与。
- 这样插件不再需要专属 tab 类型：可像其它语言一样直接注册 `dsh-files-workbench/nginx-fold` 的 `fileName`/`match` 谓词，宿主「打开方式」也会出现插件的 nginx 折叠预览候选。
- 若短期不做，也可先只做第 1、2 点（宿主代码视图高亮 nginx），插件继续用受控打开路径（当前 0.26.0 的做法），并在文档说明该差异。

### 4. 边界

- 不抢其它渲染器：`.conf` 无 nginx 上下文仍为 INI/纯文本；`.nginx.conf` 之外的 `.conf` 不全局变成 nginx；`nginx.conf.default`、`.nginx`、`.nginxconf` 列为 P1。
- 不修改宿主现有 `documentPreviews` 注册/候选排序对其它后缀的行为；不改变「打开方式」默认顺序（除非宿主显式优先级）。

## 验证建议

1. 宿主「打开方式 › 代码」打开 `nginx.conf`、`app.nginx.conf`、`.docker/nginx/vhost_testing/hyperf.laraveladmin.cn.conf`：出现 nginx 语法高亮（`#` 注释、字符串、`$variable`/`${variable}`、数字/单位、`~`/`~*` 正则、指令/块关键字），`foo.conf` 仍为 INI；`nginx.conf.example` 按规则识别。
2. 首次打开 nginx 文件只懒加载 `@shikijs/langs/nginx`，不影响启动包体；未知扩展名仍纯文本。
3. 若合入第 3 点：`documentPreviews` 注册 `fileName`/`match` 后，打开 `nginx.conf` 不注册 `conf` 也能进入插件 nginx 预览；`foo.conf` 仍走宿主 INI；`.docker/nginx/**/*.conf` 命中路径谓词。
4. 回归：`.env.*`/`.gitignore`（DOC-18）、JSON/JSON5（DOC-16）、代码折叠（DOC-17）及其它渲染器不受影响；大小写、Windows 路径、`.example` 只剥一次。

## 可复用的实测数据（插件侧，2026-12-16）

- 运行中宿主 0.3.0-rc.2：`dsh-util-code-language` 的 `LANGUAGES` 中 `ini: ['ini','conf','cfg','properties']`，无 `nginx`；`ui-primitives` 的 `LAZY_GRAMMARS`/`LANG_ALIASES` 无 `nginx`；`ui-sidebar-documentpreview` 的 `matchingDocumentPreviews` 只按 `name.endsWith('.' + extension)` 排序。
- 插件 0.26.0 已实现：`src/client/81-code-fold-nginx-model.js`（`nginxPreviewIsNginxPath`：`nginx.conf`、`*.nginx.conf`、`.example` 一次、`nginx` 路径段 `.conf`；裸 `.conf` 不匹配）、`src/fold/nginx-fold.js`（薄 tokenizer + `{}` 折叠，忽略注释/字符串/正则内花括号）、`src/fold/languages/nginx.js`（CodeMirror 折叠服务 + 视口 token 装饰）、`client.fold-nginx.js`（约 2.9 KB gzip）；真实样本 `.docker/nginx/nginx.conf` 与 `vhost_testing/hyperf.laraveladmin.cn.conf` 只读验证。
- 当前未向 `github.com/deepseek-ai/deepseek-harness` 实际创建 issue/PR；需要用户提供上游写权限或 GitHub token 后提交。

## 提交记录

| 日期 | 动作 | 链接/结果 |
| --- | --- | --- |
| 2026-12-16 | 提案文档完成；当前环境无上游写凭据，未创建上游 issue/PR | 待提交；AC-234 记账为“材料完成、提交待具备凭据” |
