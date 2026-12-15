# 上游提案 03：DSH 原生 `.env.*` / `.gitignore` 语法高亮与文件名规则

> 目标上游仓库：`https://github.com/deepseek-ai/deepseek-harness`（由 DSH 包 `repository` 字段确认；当前环境无上游仓库写凭据，**未实际提交 issue/PR**）。对应需求：DOC-18 FR-75 / AC-214；不阻塞 `dsh-files-workbench` 的插件内兜底高亮。

## 建议标题

支持 `.env.*` 模板与 `.gitignore` 的文件名语言规则和 grammars

## 现象（2026-12-15 核对运行中的桌面宿主 0.3.0-rc.2）

1. **`.env.example` / `.env.local` 等落到纯文本**：`@deepseek-ai/dsh-util-code-language`（`lib/index.js` 的 `extensionForPath` / `languageForPath`）只取最后一个点后的扩展名查 `LANGUAGES`；`dotenv: ['env']` 命中 `.env`，但 `.env.example` 的末段是 `example`、`.env.local` 的末段是 `local`，均未注册，返回 `undefined`。读取卡片的 `readLangHintForPath` 与 diff 等 code surface 共用这张表，因此同样没有语言。
2. **`.gitignore` 落到纯文本**：扩展名表没有 `gitignore`，且 `languageForPath` 注释明确未列出的 dotfile（如 `.gitignore`）返回 `undefined`；也没有文件名规则表。
3. **`.gitignore` 没有 grammar**：宿主 `@deepseek-ai/dsh-client-ui-primitives` 的 `LAZY_GRAMMARS` 已有 `dotenv`，Shiki 4.4.3 的 `@shikijs/langs` 有 `dotenv`/`git-commit`/`git-rebase`，**没有** `gitignore`/`ignore` grammar；`LANG_ALIASES` 也只有 `dotenv`/`env`，无 ignore 别名。即使扩展名表识别 `.gitignore`，没有 grammar 仍无法高亮。
4. **`.example` 不应被全局映射**：`config.example`、`model.example` 等无语言基名，不能因为 `.example` 一律染成 dotenv 或其它语言；应沿“只剥最终 `.example` 一段再判断”的规则（`config.json.example` → `config.json` → JSON，`deploy.yml.example` → YAML，`config.example` → 无匹配）。

插件当前行为（0.23.0）：因宿主未支持，`dsh-files-workbench` 用窄范围 `documentPreviews` 渲染器只覆盖 `.env.*` 复合后缀与 `.gitignore`/`.gitignore.example`（第 13 个开关可关），`.env` 仍走宿主；因此宿主原生视图、读取卡片 `lang`、diff 与其它插件仍缺这项能力，且插件无法用后缀表覆盖任意 `.env.<custom>`。

## 建议改动

### 1. `@deepseek-ai/dsh-util-code-language`

- 在 `LANGUAGE_EXTENSIONS` 之外增加**文件名规则**（对最终路径段小写匹配，可共享给读取卡片）：
  - basename 为 `.env` 或 `.env.*` → `dotenv`；
  - basename 为 `.gitignore` → `gitignore`（需同时登记语言与 grammar，见下）；
  - 可选（与本提案核心解耦）：`Makefile` → `make`、`Dockerfile` → `dockerfile` 等常见无扩展名文件；宿主代码目前明确注释 `Makefile` 不列入，若暂不处理请保持现状，不强制。
- 增加**模板后缀回退**（仅在文件名规则/扩展名均未命中的最后一步）：
  - basename 以 `.example` 结尾（大小写不敏感、仅最后一段、只剥一次）时，剥去 `.example` 后重新执行“文件名规则 → 扩展名表”；
  - **不要**把裸 `example` 加入扩展名表，也**不要**递归剥多次（`config.json.example.example` 不得成为 JSON）；
  - 推荐把该逻辑抽成共享函数，让 `languageForPath` 与 `readLangHintForPath` 使用同一结果；读取卡片的 `lang` 短名映射补 `gitignore: 'gitignore'`。
- 更新该包 README 与单测（大小写、复合 `.env.*`、`.example` 只剥一次、`config.example` 无匹配、`C:\dir\.env.example`、`.gitignore`、现有扩展名回归）。

### 2. `packages/client/ui-primitives` 的 `highlight.ts`

- `LANG_ALIASES` 增加 `['gitignore', 'gitignore']`（也可同时接受 `ignore` 别名，但规范语言名建议 `gitignore`）。
- `LAZY_GRAMMARS` 增加 `['gitignore', () => import(...)]`，沿用现有懒加载机制，**不增加首屏 grammar/包体**。
- `gitignore` grammar 来源（Q-97）：
  - 优先选择成熟、宽松许可、兼容 Shiki/TextMate 的 grammar（例如若上游 `@shikijs/langs` 或 VS Code 生态提供 `gitignore` grammar，则随 Shiki 版本升级引入并在 LICENSE/NOTICE 中保留许可）；
  - Shiki 4.4.3 当前无该 grammar，若短期无合适第三方 grammar，应写一个极薄的 TextMate/Tokenizer 规则，仅覆盖整行 `#` 注释、`!` 否定、根锚定 `/`、目录后缀 `/`、`*`/`**`/`?`/`[...]`、转义与普通路径；**不得**执行完整 gitignore 匹配语义。
- 主题 token 使用现有 `--shiki-token-*`（注释/字符串/关键字/常量/标点等），不新增硬编码颜色。
- `.env.*` 继续使用宿主已有的 `dotenv` grammar/别名，无需新增 grammar；只需文件名规则返回 `dotenv`。

### 3. 边界与兼容

- 不抢专用渲染器：本次只改“语言/代码”判断，`.md`/JSON/图片/Office/二进制仍由既有渲染器优先。
- 未识别扩展名、未知 dotfile、`.sample`/`.template`/`.dist` 等其它模板后缀保持纯文本（本轮仅 `.example`）；ignore family 的 `.dockerignore`/`.npmignore`/`.eslintignore`/`.prettierignore`/`.rgignore` 可留作后续，不在本提案强制范围。
- 保留现有 `.env` → dotenv、`dotenv` grammar 高亮与 `LANG_ALIASES`/`LAZY_GRAMMARS` 懒加载行为。

## 验证建议

1. 在宿主「代码」预览与读取卡片分别打开：`.env`、`.env.example`、`.env.local`、`.env.production`、`.env.testing`、`.gitignore`、`.gitignore.example`、`config.example`、`config.json.example`、`deploy.yml.example`、`Makefile.example`；断言 `.env*` 均为 dotenv、`.gitignore` 高亮生效、`config.example` 纯文本、`.example` 只剥一次。
2. `.gitignore` 样本（`.DS_Store`、`node_modules/`、`.env`、`!artifacts/README.md`、`artifacts/*`、`docs/review/assets/**/preview-qr.png`）显示注释/否定/目录/glob/转义等 token 颜色；暗色主题跟随 `--shiki-token-*`。
3. 首次打开 `.gitignore` 只懒加载 ignore grammar，不影响启动包体；无 grammar 或语言识别失败时安静回退纯文本。
4. 检查读取卡片持久化的 `lang` 与原扩展名回归（`.env` 仍 `dotenv`、`foo.env` 不变），更新相关单测/CHANGELOG。
5. 上游合入后，插件可将 `features.configHighlight` 关闭或移除此兜底，避免与宿主重复。

## 可复用的实测数据（插件侧，2026-12-15）

- 运行宿主 0.3.0-rc.2 的 `languageForPath`：`.env` → `dotenv`，`.env.example` → `undefined`，`.env.local` → `undefined`，`.gitignore` → `undefined`；`LANG_ALIASES` 有 `dotenv`/`env`，`LAZY_GRAMMARS` 有 `dotenv`，无 `gitignore`（`app.asar` 内无 `client.gitignore.js`）。
- 插件模型 `configPreviewLanguageForPath` 已验证：`.env`/`.env.example`/`.env.local` → dotenv，`.gitignore`/`.gitignore.example` → gitignore，`config.json.example` → json，`deploy.yml.example` → yaml，`Makefile.example` → make，`config.example`/`foo.example`/`config.json.example.example` → 空。
- 真实样本：`/Users/zhangshiping/code/hyperf-admin/.env.example`（17,586 B，352 行）与 `.gitignore`（1,590 B，55 行）在插件兜底渲染器下只读手测通过（5 / 4 种 token 颜色）。
- 当前未向 `github.com/deepseek-ai/deepseek-harness` 实际创建 issue/PR；需要用户提供上游写权限或 GitHub token 后提交。
