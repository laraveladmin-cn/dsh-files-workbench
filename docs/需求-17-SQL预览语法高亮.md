# SQL 文件预览语法高亮 · 需求文档

> 增量需求（DOC-20）：确保 `.sql` 文件预览有语法高亮，并排查用户实际看到「无高亮」的原因；优先复核当前已支持的 SQL 代码折叠/宿主代码预览链路，再补实际缺口。
>
> **状态：v0.2 已关闭（2026-12-16，Asia/Shanghai）：经核实大文件无高亮是 DOC-17 的既有设计行为，不作为缺陷实施；原 18:05 定时任务已取消。**

| 项目 | 内容 |
| --- | --- |
| 文档编号 | `DOC-20` |
| 文档版本 | v0.2 |
| 日期 | 2026-12-16 |
| 状态 | 已关闭（设计如此，不实施；原 18:05 定时任务已取消） |
| 关联文档 | [DOC-17 多语言代码折叠](./需求-14-多语言代码预览折叠.md)；[DOC-18 配置文件高亮](./需求-15-环境与忽略文件语法高亮.md)；[DOC-19 文件管理](./需求-16-文件树右键查找替换重命名删除.md)；[实现记录](./实现记录.md) |
| 实现版本 | 不实施（无代码/语法变更） |

### 关闭结论（v0.2，2026-12-16）

- 复核用户给的两个样本：
  - `/Users/zhangshiping/code/zhiruihou/doc/部署/插件表字段备注-同步SQL.sql`：**9,223 bytes / 78 行 / 最长行 345 字符**，在阈值内，DOC-17 code-fold 的 SQL 高亮可正常使用；
  - `/Users/zhangshiping/code/zhiruihou/crm_zhiruihou_co.sql`：**167 MiB / 335,699 行 / 最长行 54,498 字符**，同时超过 `CODE_FOLD_MAX_BYTES = 5 MiB` 与 `CODE_FOLD_MAX_LINES = 50,000` 阈值，按 DOC-17 FR-64/66 的既定设计降级为**只读纯文本（未启用折叠与语法分析）**，并非 SQL 语言识别/grammar 缺失。
- 因此本问题**不是缺陷**：不修改 SQL grammar、不提高大文件阈值、不增加大文件 SQL 高亮；原 2026-12-16 18:05（Asia/Shanghai）的 DOC-20 定时任务已删除/取消，`docs/README.md` 状态改为已关闭。
- 如后续希望「大 SQL 文件也有高亮/折叠」，那是改变 DOC-17 大文件降级策略的独立新需求（需评估内存/首屏/扫描性能），不包含在本项内。

## 0. 结论先行

1. **当前 0.25.0 已声明支持 `.sql`**：`src/client/82-code-fold-model.js` 把 `sql → sql`；`src/fold/languages/sql.js` 使用 `@codemirror/lang-sql`；`client.fold-sql.js` 存在，`test/code-fold-languages.test.mjs` 有 `sql()` 样例。宿主 `@deepseek-ai/dsh-util-code-language` 也有 `sql: ['sql']`，Shiki 懒加载 `sql` grammar。**因此不要先入为主地重新实现一个 SQL 渲染器**；定时任务必须先复现用户实际文件/上下文。
2. **本地 0.25.0 隔离宿主快速探针**：打开一个含 `--` 注释、`CREATE TABLE`、`SELECT ... WHERE` 的 `.sql` 文件，命中 `dsh-files-workbench/code-fold`、`data-files-workbench-code-fold-lang="sql"`、`state=ready`，21 个 token span / 5 种颜色。说明基础 SQL 高亮在代码折叠链路里可用。
3. **最可能的实际缺口**（按优先级排查）：
   - **SQL 方言**：当前 `sql()` 使用标准 SQL 方言；MySQL/MariaDB dump 的 `#` 注释、反引号标识符、`ENGINE=InnoDB`/`AUTO_INCREMENT`、`DELIMITER`，PostgreSQL 的 `::`/`jsonb`/`$$` 等，可能高亮不完整或解析错误。优先检查 hyperf-admin 下真实 SQL（`structure.sql`、`data/*.sql`、`logs_0_part0.sql` 等）。
   - **大文件降级**：`.sql` 超过 5 MiB 或 50,000 行时，DOC-17 代码折叠会降级为只读纯文本（无语法高亮）；如果用户打开的是大 SQL dump，这就是「没有高亮」的直接原因。需要决定是否为大 SQL 增加有界的 SQL token 高亮（不能无界渲染）。
   - **宿主/开关/缓存**：`features.codeFolding` 关闭时走宿主「代码」预览（当前宿主支持 sql，但旧版 DSH 可能不支持 _language/grammar_）；桌面端旧页面可能缓存旧 `client.js`/`client.fold-*.js`；确认不是用户环境/旧 chunk。
   - **文件类型边界**：`.SQL`/`.ddl`/`.mysql`/`.pgsql`/`.psql`/`.sqlite`/`.mssql` 等变体、BOM/CRLF/非法 UTF-8、空文件/仅注释、单行 >2 MiB `workspace-file/too-large`、新配置预览是否误抢 `.sql`（当前 DOC-18 `CONFIG_PREVIEW_EXTENSIONS` 不含 `sql`，需回归确认）。
   - **显示颜色**：仅有 token span 不代表一定有色；需要在真实主题下检查 `--shiki-*` CSS 变量、`color` 数量与截图；不能只看 `span` 数量。
4. **目标**：`.sql` 预览在**代码折叠开启**和**代码折叠关闭/宿主代码预览**两条路径中都保持语法高亮；按真实 SQL 方言补齐必要的词法/解析能力；大文件有明确可控的降级/高亮策略；不破坏 X，不新增 Host 路由/不写文件/不引入不安全依赖；补回归测试和 19 语言文档（只有新增 UI 文案时）。
5. **不建议**：把 `.sql` 从代码折叠里删掉改走新渲染器；在没有复现前新增第二个 SQL 高亮器；把 SQL 当 JSON/config 预览；或用 BigInt/正则自写完整 SQL parser。优先 `@codemirror/lang-sql` 的官方 dialect（`MySQL`/`PostgreSQL`/`SQLite`/`MSSQL` 等，按当前版本导出核对）；宿主 Shiki SQL grammar 已存在，宿主层问题写上游提案。

## 1. 现状证据

- 代码折叠模型：`CODE_FOLD_LANGUAGES` 包含 `['sql','sql']`；chunk 分组 `sql: 'sql'`；`src/fold/languages/sql.js` 导入 `@codemirror/lang-sql`；
- 测试：`test/code-fold-model.test.mjs` 包含 `a.sql` 映射；`test/code-fold-languages.test.mjs` 对 `sql()` 样例断言有折叠范围和 highlighted tokens；
- 宿主：`@deepseek-ai/dsh-util-code-language` 的 `LANGUAGE_EXTENSIONS.sql=['sql']`、`SHORT_BY_LANGUAGE.sql='sql'`；Shiki `LAZY_GRAMMARS` 有 `sql`（需核对当前运行 DSH 版本）。
- 0.25.0 隔离宿主探针（2026-12-16 本机）：见 §0 第 2 条。
- 用户提供的 hyperf-admin 中真实 SQL 文件（只读参考）：
  - `docs/exclude/线上数据/qingsongstu/structure.sql`（结构）
  - `docs/exclude/线上数据/qingsongstu/logs/data/logs_0_part0.sql`（约 3.5 MB、905 行）
  - `docs/exclude/线上数据/qingsongstu/customers/data/customers_0_part0.sql`（约 844 KB）
  - 实际最大样本均在 5 MiB/50,000 行阈值内；如需验证大文件降级可另造 >5 MiB 的合成 fixture。

## 2. 功能需求

### FR-77 `.sql` 识别与两条预览链路（P0）

- `.sql`（大小写不敏感，含正常路径/隐藏路径/项目子目录）始终识别为 SQL；代码折叠开启时 `code-fold` 必须为 `lang=sql`，关闭时宿主「代码」预览也必须尝试 SQL 高亮。
- 任何其它渲染器（配置高亮、文件管理、JSON、HTML 等）不得抢占 `.sql`；如发现抢占，记录冲突规则并让 `sql` 归位。
- 复核 `features.codeFolding` 关闭/开启、宿主「打开方式 › 代码」、`client.fold-sql.js` 是否按需加载、旧页面缓存提示；不新增 Host 路由、不写文件。

### FR-78 SQL 方言与高亮完整性（P0/P1）

- 先以真实 hyperf-admin SQL 文件复现；若标准 `sql()` 导致明显漏色或解析错误，按实际方言选择/配置官方 `@codemirror/lang-sql` dialect（优先 MySQL；SQLite/PostgreSQL 可作为扩展，确认当前 CodeMirror 导出的 dialect 与包体增量）。
- 高亮应覆盖：行/块注释（`--`、`/* */`、MySQL `#` 若 dialect 支持）、字符串/引号/反引号标识符、关键字/数据类型、数字、函数/操作符/标点；不把注释/字符串中的关键字错误染色；不得用 `innerHTML`/`eval`。
- 方言选择策略：优先按文件/内容自动识别或有明确可覆盖的默认（建议默认 MySQL 兼容 hyperf-admin，或保持标准 SQL 并允许文件内容/配置选择；Q-107）。不能退化为只做括号折叠。
- 保留现有 SQL 折叠；若新增 dialect 导致折行/搜索/选中/行定位回归，必须修到旧测试全绿。

### FR-79 大 SQL 文件（P0 调查、推荐降级增强）

- 复现大 `.sql`（>5 MiB 或 >50,000 行）是否走 `code-fold` 的 plain 降级；若是用户问题，提供**有界**的 SQL 高亮方案：例如只高亮源码首屏/前 5,000 行或按需分块，不得无界解析/渲染；并显示明确提示（当前降级/仅首段高亮）。
- 单行 >2 MiB 仍走 `too-large` 分段预览入口；不得绕过既有超限保护。
- 如最终决定保持纯文本降级，必须在需求/实现记录/用户回复中说明原因，并给出限制，不宣称「所有 SQL 已高亮」。

### FR-80 扩展名/编码/边界（P1，不阻塞 P0）

- 评估 `.ddl`、`.mysql`、`.pgsql`、`.psql`、`.sqlite`、`.mssql` 等 SQL 变体；未确认前不擅自扩张范围。
- BOM/CRLF/UTF-8 非法字节、空文件、仅注释、SQL dump 中 `DELIMITER`/`INSERT` 巨行、特殊字符、`#` 注释等有安全降级；不崩溃、不卡死。
- 19 语言：仅当新增菜单/开关/提示时补 i18n；不改变现有 19 语言文案结构。

### FR-81 验证与上游（P0）

- 用真实 hyperf-admin SQL 文件（至少 structure + data + 最大样本）在隔离宿主 + headless Chrome 中打开，记录 viewer、lang、span、颜色数、折叠/搜索/选中是否正常；补小型固定 fixture 到 `test/fixtures/sql/` 与测试。
- 若根因在 DSH 宿主（如某版本缺少 sql grammar 或文件识别），写 `docs/上游提案-04-DSH原生SQL高亮.md` 并如实标注是否提交；插件不通过 shell/宿主私有 API 绕过。
- 更新 `docs/实现记录.md`、CHANGELOG、版本（按 semver）、必要文档；`npm run build`、`npm test`、`npm run check` 全绿。

## 3. 验收标准（初稿）

- AC-223（识别）：普通 .sql 在代码折叠开启时进入 code-fold、`lang=sql`、有语法 token 颜色（非仅 span 数）；关闭开关/宿主代码预览仍有宿主 SQL 高亮（按当前宿主能力）。
- AC-224（真实样本）：hyperf-admin 真实 structure/data 样本及最大样本显示预期高亮；注释、字符串、关键字、数字等有区别；无解析/渲染错误。
- AC-225（方言）：若采用 MySQL/其它 dialect，至少用 SQL dump 样本验证 `#` 注释/反引号/方言关键字；标准 SQL 样例不回归。
- AC-226（大文件/边界）：大 SQL 的降级/有界高亮行为明确且有提示；超限文件走既有分段入口；空/仅注释/BOM/CRLF 不崩溃。
- AC-227（集成）：搜索/选中/代码折叠/行定位/自动刷新不回归；`client.fold-sql.js` 按需加载；不新增 Host 路由/运行时依赖；测试/文档齐备。
- AC-228（根因）：若当前 0.25.0 基础 SQL 已能高亮，任务必须记录复现结论、失败文件/条件与修复或“无需修改”的证据；若未找到用户实际失败场景，明确说明未复现和已补充的回归测试，不虚构修复。

## 4. 关键问题（推荐默认）

| 编号 | 问题 | 推荐默认 |
| --- | --- | --- |
| Q-107 | SQL 方言？ | 先以真实 hyperf-admin dump 检查；若 MySQL 语法漏色则 `sql({ dialect: MySQL })` 或按文件默认 MySQL，标准 SQL 保持兼容 |
| Q-108 | 大 SQL 降级？ | 先复现；若判定为问题，做有界首段/分块 SQL 高亮或明确提示，禁止无界渲染 |
| Q-109 | 扩展名变体？ | P1 评估，不在 P0 擅自扩；.sql 优先 |
| Q-110 | 新开关？ | 不新增；复用现有 `codeFolding` 及宿主代码预览；如新增提示才补 19 语言 |
| Q-111 | 宿主缺 SQL？ | 写上游提案，不绕过权限；当前版本先确认实际宿主能力 |
| Q-112 | 是否需要插件兜底 SQL 渲染器？ | 仅当宿主关闭 codeFolding 后无 SQL 高亮且上游不可用；优先修代码折叠/宿主识别，避免重复实现 |

## 5. 排期

- 原定时任务 **2026-12-16 18:05（Asia/Shanghai）** 已取消/删除（2026-12-16 用户复核确认：大文件无高亮属于设计行为，不再实施）。
