# JSON 家族格式验证样例（DOC-16 配套）

这些文件用于 DOC-16「JSON 预览折叠展开与 JSON5 支持」的验证；从 `dsh-files-workbench@0.22.0` 起已实现 JSON 树/源码高亮（`.json/.jsonc/.json5`），JSONL/NDJSON/IPYNB 仍按设计不接管。

| 文件 | 格式 | 说明 | 当前宿主（DSH）预览 | DOC-16 目标行为 |
| --- | --- | --- | --- | --- |
| [`json5-demo.json5`](./json5-demo.json5) | JSON5 | 注释、单/双引号、无引号键、尾逗号、十六进制、正负号、前导/尾随小数点、`Infinity`/`NaN`、大整数、`__proto__` 等 | 插件 JSON 树（折叠/展开）+ JSON5 源码高亮 | 默认 JSON 树（折叠/展开）+ JSON5 源码高亮（FR-57） |
| [`json5-comments-demo.json5`](./json5-comments-demo.json5) | JSON5 | API 响应示例：每个字段行右侧都有字段说明注释；树视图在对应字段值后显示 `// 注释` | 插件 JSON 树（字段注释显示）+ 源码视图 | 默认 JSON 树（折叠展开并显示字段注释）+ JSON5 源码高亮 |
| [`jsonl-demo.jsonl`](./jsonl-demo.jsonl) | JSON Lines（JSONL） | 每行一条完整 JSON 值，无外层数组、无行间逗号；常用于日志、流式数据、数据集 | 宿主「代码」预览，按 JSON 语法高亮 | 暂不接管（Q-65）；如需支持，按记录列表/逐行解析另议 |
| [`ndjson-demo.ndjson`](./ndjson-demo.ndjson) | NDJSON（Newline-Delimited JSON） | 与 JSONL 是同类格式的不同扩展名/叫法；每行一条 JSON | 宿主「代码」预览，按 JSON 语法高亮 | 同 `.jsonl`，暂不接管（Q-65） |
| [`notebook-demo.ipynb`](./notebook-demo.ipynb) | Jupyter Notebook（nbformat 4.5） | 本质是 JSON：`cells`（Markdown/代码单元）、`metadata`、`nbformat`、输出等 | 宿主「代码」预览，按 JSON 语法高亮（没有专用 Notebook 渲染） | 暂不接管（Q-65）；如需专用 Notebook 渲染另立需求 |

说明：

- `.jsonl` 与 `.ndjson` 是同一种「逐行 JSON」格式的两种常见命名，通常**每行必须是严格 JSON**（不支持注释、尾逗号、单引号）；每行可以是对象、数组或标量，但工程上以对象最常用。
- `.ipynb` 是 Jupyter Notebook 的持久化格式，**是 JSON 文档但不是普通配置 JSON**（有固定 schema：`nbformat`、`cells`、`cell_type`、`outputs` 等）；用 JSON 树查看只能看到原始结构，不是 Notebook 阅读视图。
- 三个格式目前都**不在** DOC-16 的 JSON 树渲染器注册范围（`.json` / `.json5` / `.jsonc`）；是否需要扩展见需求文档 §1.7 与 Q-65。
