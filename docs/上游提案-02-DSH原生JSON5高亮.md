# 上游提案 02：DSH 原生 `.json5` 代码高亮

> 目标上游仓库：`https://github.com/deepseek-ai/deepseek-harness`（由 DSH 包 `repository` 字段确认；当前未实际提交，需上游仓库写凭据/授权）。对应需求：DOC-16 Q-76；这是独立改进，不阻塞 `dsh-files-workbench` 的插件内 JSON5 预览。

## 建议标题

支持 `.json5` 文件的代码高亮（扩展名表 / 语法别名 / Shiki grammar 白名单）

## 现象

DSH 的 `@shikijs/langs@4.4.3` 已自带 `json5` grammar，但宿主统一高亮链路有三处扩展名/别名白名单没有接上：

1. `@deepseek-ai/dsh-util-code-language` 的 `LANGUAGE_EXTENSIONS`（`.json/.jsonc/.jsonl/.ndjson/.ipynb`，无 `json5`）；
2. `packages/client/ui-primitives/src/markdown/highlight.ts` 的 `LANG_ALIASES`（无 `json5`）；
3. 同文件的 `LAZY_GRAMMARS`（无 `json5` 懒加载项）。

结果：在 DSH 原生「打开方式 › 代码」中打开 `.json5` 时落到纯文本，无语法高亮；`.json5` 文件目前在插件侧已由 `dsh-files-workbench` 的 JSON 预览渲染器提供树视图/源码高亮，但宿主原生代码视图仍缺失该能力，其它插件也无法复用宿主高亮。

## 建议改动

- `packages/util/code-language/src/index.ts`（或实际 `LANGUAGE_EXTENSIONS` 所在文件）：增加
  - `json5: ['json5']`（以及对应 `SHORT_BY_LANGUAGE`/`languageForPath` 入口）；
  - 可同时核对 `.jsonc` 的映射保持现状。
- `packages/client/ui-primitives/src/markdown/highlight.ts`：
  - `LAZY_GRAMMARS` 增加 `['json5', () => import('@shikijs/langs/json5')]`；
  - `LANG_ALIASES` 增加 `['json5', 'json5']`（若考虑 `jsonc`，保持现状即可）。
- 保持扩展名/别名大小写归一化与其他 code 扩展名一致；使用现有懒加载机制，不增加首屏 grammar 加载。
- 更新相关单测（`LANGUAGE_EXTENSIONS`、别名、懒加载白名单）与 CHANGELOG。

## 验证建议

1. 打开实际 `.json5` 文件（含单引号、无引号键、注释、尾逗号、十六进制、`Infinity`/`NaN`、续行字符串），宿主「代码」视图应出现 Shiki token 颜色（与 `.json` 类似）。
2. 首次打开 `.json5` 时只懒加载 `@shikijs/langs/json5`（约 3.7 KB），不得影响启动包体；未知/二进制扩展名仍回退纯文本。
3. `.json5` 在「打开方式」中保留其它渲染器候选（插件 JSON 树、纯文本）；宿主代码视图的高亮不改变扩展名优先级。
4. 对照 Shiki JSON5 grammar 的上游版本与许可（MIT）。

## 可复用的实测数据（插件侧，2026-12-15）

- 插件通过 `@humanwhocodes/momoa@3.3.13` 解析 `docs/demo/json5-demo.json5`：JSON5 mode 成功，126 个树节点/36 个顶层成员，452 个 tokens；严格 JSON mode 正确拒绝同一文件。
- 插件已内置树视图 + 源码 token 高亮（`client.json.js` 约 20 KB gzip），因此本提案合入前 `.json5` 在插件内可用；本提案的目标是让 DSH 原生代码视图和其它插件也能识别 `.json5`。
- 当前未向 `github.com/deepseek-ai/deepseek-harness` 实际创建 issue/PR；需要用户提供上游写权限或 GitHub token 后提交。
