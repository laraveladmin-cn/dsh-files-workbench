# 上游提案：DSH 原生代码预览支持代码折叠（DOC-17 FR-69）

> 状态：**提案已完成，待提交 DSH 上游 issue/PR**。2026-12-15 当前环境没有 DSH 上游仓库的写入凭据（无 `gh`、无 GitHub 写 token），未实际创建 issue/PR；不阻塞 `dsh-files-workbench@0.21.0` 的插件实现与验收。
>
> 关联：[DOC-17 多语言代码预览折叠](./需求-14-多语言代码预览折叠.md) §FR-69 / AC-206；[调研报告 R-01](./调研-01-多语言代码预览折叠与代码查看器选型.md)；[实现记录](./实现记录.md) §55 / M38。

> 目标上游仓库：`https://github.com/deepseek-ai/deepseek-harness`（由 DSH 包 `repository` 字段确认；当前无提交凭据）。

## 建议标题

`[Feature] Native code-preview folding (CodeMirror/tree-sitter folding, HTML/CSS/Blade source views)`

## Issue 正文（可直接粘贴）

### 背景

DSH 的原生代码预览（`ui-sidebar-documentpreview` 的 `CodeBody` + `CodeBlock`）目前对所有语言都没有折叠功能。宿主已经有 Shiki 高亮、行号、换行和复制，但函数/类/块、HTML 标签、CSS/SCSS/Sass/Less 规则块、PHP/Blade 块指令都无法折叠；大文件阅读体验受限。

插件 `dsh-files-workbench` 只能在 `documentPreviews` 注册自己的正文渲染器（CodeMirror 6 只读查看器），无法修改宿主 `CodeBlock` DOM。这带来三类不可避免的适配成本：

1. 插件替换代码正文后，必须重新实现 DOC-01 代码点击跳转（宿主依赖 `[data-code-preview] pre .line` DOM）、DOC-12 预览搜索（`pre .line` 文本映射）、DOC-08 选中入对话；
2. 宿主自身的高亮/行号/复制/自动刷新/行定位/失败态/超限分段入口都要在插件里再对齐一遍；
3. Linux/macOS/Windows 以及不同宿主版本的 DOM 契约变化，会持续影响插件。

如果宿主原生代码预览（以及 HTML 的「代码」查看方式）直接支持折叠，HTML/Markdown 等专用预览的「打开方式 › 代码」也能统一受益，插件无需重复维护正文层。

### 复现 / 现状

1. 打开任意 `.js`、`.py`、`.tsx`、`.css`、`.scss`、`.html`（打开方式 › 代码）或 `.blade.php`；
2. 原生代码预览没有折叠 gutter、折叠/展开当前、全部折叠/全部展开；
3. 宿主 HTML 渲染预览是网页视图，只能从「打开方式 › 代码」看源码，且代码视图没有折叠。

### 建议方案（任一可评审）

#### 方案 A（推荐）：宿主原生代码预览增加折叠扩展点

- 在 `CodeBlock`/`CodeBody`（以及 HTML 的「代码」视图）上增加只读折叠：
  - 技术选型：**CodeMirror 6 只读视图**（可直接复用现有 `CodeMirror` 依赖/构建约束）或 **tree-sitter/tree-sitter-blade** 计算折叠区间；
  - 保留现有 `[data-code-preview]`、`pre .line`、`[data-textpreview-plain]` 等 DOM 契约，或提供宿主级折叠扩展点，让 DOC-01/08/12 无需重写；
  - 折叠 gutter、折叠/展开当前、全部折叠/全部展开、折叠占位符、搜索自动展开、行号、复制、自动换行、主题 token、19 语言、无障碍；
  - HTML 折叠：标签/元素、`<script>/<style>`；CSS/SCSS/Sass/Less：选择器/规则块；PHP Blade：`@if/@endif`、`@foreach/@endforeach`、`@section/@endsection`、`@php/@endphp`、`@verbatim/@endverbatim` 等块指令（HTML/PHP 块保留）；
  - 大文件阈值（如 5 MiB/50,000 行）降级为只读纯文本 + 提示；超限文件沿用 DOC-09 分段入口；
  - 搜索/选中/代码跳转的 DOM 契约保持兼容或提供稳定接口；
  - 开关/配置：默认开启、可关闭；关闭立即回退原生 `CodeBlock`（或在宿主无折叠能力时保持原样）。

#### 方案 B（最小改动）：提供宿主级折叠扩展点 + 保持 Shiki

- 由宿主暴露折叠区间/折叠状态 API，保留现有 Shiki 高亮与 `pre .line` DOM；折叠层可由宿主或插件提供，但不替换正文。
- 优点：对 DOC-01/08/12 兼容成本最小；缺点：需要宿主维护折叠交互/无障碍/状态。

#### 方案 C（仅 HTML 代码视图）

- 先为 HTML 的「打开方式 › 代码」视图增加折叠（复用 HTML/JS/CSS 解析），作为方案 A 的子集；不改变 HTML 渲染预览默认。

### HTML / CSS / Sass / Blade 的相关建议

- **HTML**：`.html/.htm` 默认仍是渲染预览；「打开方式 › 代码」应提供可折叠源码（标签、内嵌 `<script>`/`<style>`）；`.xhtml` 无 HTML 渲染器，默认代码视图可折叠。
- **CSS/Sass/SCSS/Less**：`lang-css`/`lang-sass`（SCSS 与缩进 Sass）/`lang-less` 已验证规则块折叠；宿主代码语言表当前有 css/scss/less、无 sass，可顺手补 `sass`。
- **PHP Blade**：宿主 `@shikijs/langs@4.4.3` **已内置 `blade` 语法**（`dist/blade.mjs`，约 112KB），但宿主扩展名表/别名/懒加载未包含 `blade.php`/`blade`；建议上游补：
  - 文件扩展名：`blade.php`（复合后缀优先于 `php`）、`blade`；
  - Shiki 别名/懒加载 `blade`；
  - 折叠：HTML/PHP 块 + Blade 块指令（CodeMirror 无 Blade 语法包；`tree-sitter-blade@0.11.0` MIT 可折叠，需 web-tree-sitter；插件当前用薄 Blade 指令 foldService 作为 BLADE 折叠适配）。
  - Blade 语义边界：只做通用块指令/HTML/PHP 块；自定义/动态指令不保证。

### 兼容性/迁移

- 若宿主合入，`dsh-files-workbench` 的 `features.codeFolding` 可默认关闭/退场（保留开关作为回退）；插件不双开折叠。
- 宿主需保持 DOC-01/08/12 所依赖的 DOM 契约，或在变更时给出版本/迁移说明。
- 新代码折叠不应改变 HTML 渲染预览、Markdown/CSV/SVG/PDF/Office 等专用预览的默认行为。

### 验证数据/参考

- 插件侧已实现并实测：[DOC-17](./需求-14-多语言代码预览折叠.md)、[实现记录 §55 / M38](./实现记录.md)。
- CodeMirror 6 核心只读查看器约 **286,212 B min / 92,838 B gzip**；最终 P0 语言集（HTML/CSS/Sass/Less/Vue 等，不含 JSON/Markdown）静态打包 **987,634 B min / 344,289 B gzip**（本机 2026-12-15 实测；实际插件按需分块为 `client.fold-core.js` + 14 个 `client.fold-<group>.js`，合计约 391 KB gzip，首开 core 约 222 KB gzip 起）。
- CodeMirror 官方语言包折叠测试：JS/TS/TSX、Python、Java、C/C++、Go、Rust、PHP、CSS/SCSS/Sass/Less、HTML（标签/内嵌 script·style）、YAML、SQL、XML、Vue 均有折叠；legacy 模式（C#/Ruby/Kotlin/Swift/Shell 等）无折叠。
- Blade：无 CodeMirror 官方/社区语法包（npm 搜索）；`@codemirror/lang-php@6.0.2`（含 HTML）可折 HTML/PHP 但不识别 Blade 指令；`@shikijs/langs@4.4.3` 有 `blade` 语法；`tree-sitter-blade@0.11.0`（MIT）有折叠；插件薄 foldService 在本机隔离宿主 CDP 验证 `@if` 折叠。
- 实测环境：隔离 DSH profile（`DSH_HOME=/tmp/dsh-home-codefold`，profile `testfw`，端口 63889）+ headless Chrome CDP 9229；证据见实现记录 §55。

### 插件退场/迁移说明

上游合入后，插件可将 `features.codeFolding` 默认改为关闭或移除代码折叠元数据注册；已安装用户不需要同时启用两套折叠。插件仍保留 DOC-01/08/12 等原有功能；如上游提供折叠扩展点，插件可改为贡献折叠 provider 而不是替换正文。

## 提交记录

| 日期 | 动作 | 链接/结果 |
| --- | --- | --- |
| 2026-12-15 | 提案文档完成；`gh` 不可用且无 GitHub 写凭据，未创建上游 issue/PR | 待提交；AC-206 记账为“材料完成、提交待具备凭据” |
