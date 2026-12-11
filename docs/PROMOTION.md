# 推广与曝光（PROMOTION）

> 目标：让别人在**搜 DSH 文件树 / 预览标签 / 侧栏插件**时能找到 `dsh-files-workbench`。
> 规则：**不得声称「官方推荐 / 官方审核通过」**，只能说「收录于社区插件目录」；所有链接用仓库默认分支。

## 0. 一句话卖点（各渠道复用）

- 中文：**把 DSH 原生「工作区文件」页变成编辑器式工作台**——标题栏一个图标，菜单里固定树、切换「每文件新标签 / 原位预览」、打开关于与支持；点文件交给 DSH 原生预览，树永远不挪位。
- English: **An editor-style upgrade for DSH's native "Files" page** — one header icon opens a menu to pin the tree, switch between new-tab and in-place preview, and open about & support; clicking a file goes to DSH's native preview and the tree never moves.

## 1. 仓库元数据（GitHub 搜索主要靠这里）

- **About description**：`DSH 右侧栏「工作区文件」增强：固定树 + 原生预览多标签 / 原位替换；单入口图标菜单 19 语言。`
- **Topics**：`dsh` `dsh-plugin` `deepseek-harness` `file-tree` `preview-tabs` `sidebar` `i18n`
- **Homepage**：GitHub Pages 或无（用仓库 README）。
- **Social preview**：用 `docs/images/window.zh.png`（1680×1050）裁成 1280×640 上传。

## 2. GitHub Release（每个版本，已自动化）

- `.github/workflows/release.yml` 在推送 `v*` tag 时自动创建 Release（正文取 `CHANGELOG.md`，仓库自带 `GITHUB_TOKEN`，无需 PAT）。
- 已发布：`v0.8.2`、`v0.8.3`（https://github.com/laraveladmin-cn/dsh-files-workbench/releases）。
- 手动补发时标题：`vX.Y.Z`
- 正文结构：一句话卖点 → 本次变更（CHANGELOG 摘要 3–6 条）→ 截图（`docs/images/window.zh.png`）→ 安装（市场 / `dsh plugin --profile <profile> add dsh-files-workbench`）→ 兼容性（DSH `>= 0.2.2-rc.5`）。
- 勾选 **Set as the latest release**。

## 3. GitHub Discussions（Show and tell）

- **已完成（2026-12-08）**：https://github.com/laraveladmin-cn/dsh-files-workbench/discussions/1
- **0.13.0 更新（2026-12-10，跟帖）**：https://github.com/laraveladmin-cn/dsh-files-workbench/discussions/1#discussioncomment-20279225
- 标题：`[Plugin] Workspace Files Workbench — pinned file tree + native preview tabs for DSH`

正文（可直接用）：

```markdown
Hi! I built **dsh-files-workbench**, a small plugin that upgrades DSH's own "Files" page instead of replacing it.

- One extra icon in the native files header. Its menu: Pin, New tab per file, In-place preview, About & support.
- Opening the tree pins it and splits the right sidebar: tree on the left, native preview on the right.
- Clicking a file hands the address to DSH's native preview — Markdown, highlighting, images, PDF, Office all stay native. Default is one tab per file (like an editor); "In-place preview" switches back to single-tab replacement.
- Works after reloads too (it adopts the two-pane layout the host restores).
- 19 UI languages; read-only — the plugin never reads file contents itself.

Install: DSH Plugins → add `dsh-files-workbench` (or `dsh plugin --profile <profile> add dsh-files-workbench`), then restart DSH.

Screenshots and details: <repo link>
```

## 4. 官方仓库「Show Your Plugins!」讨论帖

- **已完成（2026-12-08）**：https://github.com/deepseek-ai/deepseek-harness/discussions/15184
- **0.13.0 更新（2026-12-10，在已有帖下跟帖，未新开帖）**：https://github.com/deepseek-ai/deepseek-harness/discussions/15184#discussioncomment-20279227
- 方式：在官方仓库 `Show Your Plugins!` 分类下**新开一帖**（标题 `DSH | dsh-files-workbench | ...`，正文含「非官方声明 / 项目链接 / 功能 / 安装 / 截图」）。
- 注意：`#15047` 是本仓库守夜的专属展示帖，不是通用征集帖；不要往别人的插件帖下面贴自己的插件（首次误发的一条评论已删除）。

## 5. X / 社交平台（英文 + 中文两条）

```text
Workspace Files Workbench for DeepSeek Harness: an editor-style upgrade for the native Files page.
One header icon → Pin / New tab per file / In-place preview / About. Tree stays pinned, preview tabs stay native.
19 UI languages, read-only. <repo link> #DSH #DeepSeekHarness
```

```text
给 DeepSeek Harness 写了个「工作区文件工作台」插件：不重画原生页，只加一个图标菜单——固定树、每文件新标签 / 原位替换、关于与支持；点文件交给原生预览，树永远不挪位。19 种界面语言，只读安全。仓库：<repo link>
```

## 6. 其它社区目录（按实际情况）

- awesome-dsh-plugin：**PR #21872 已于 2026-12-10 16:21 UTC 合并**（`data/plugins/laraveladmin-cn__dsh-files-workbench.yml`，category `ui`，已确认文件存在）。
  - 合并后维护者 fkysly 在 `a70dd66571` 给条目补了「HTTP 路由未接入 DSH 权限校验」说明；插件 **0.15.1**（npm latest 已发布）已给四条 `webServer` 路由套上 `connection.requestRejection`（无令牌 401、伪造 Host/Origin 403、缺服务 503）。已在 PR #21872 留评论说明（2026-12-11，comment 7607408377），请求移除该提示。
  - 后续 PR 已提交：https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/22328 （2026-12-11，仅删除条目描述里的两行安全提示；基于上游 `main`，用带 `repo` + `workflow` scope 的 PAT 推送 fork 分支）。等维护者合并后再复查站点索引是否收录。
  - 站点索引 `https://awesome-dsh-plugin.com/index.json`（8052 条）**当前尚未包含本插件**；同批合并的其它新条目也未出现，判断为站点索引/部署未刷新，等下一次构建后再复查。
  - 市场/镜像：dshmarket 读取的索引源见下一条；若市场里搜不到，先确认站点索引已有本插件。
- dshhub / deepseekharnessplugins 等社区站点：按其 README 的方式自荐（一般读取 awesome 列表或支持提交 URL）。
- 插件市场（dshmarket）读取的索引源：`https://awesome-dsh-plugin.com/index.json`、`https://cdn.jsdelivr.net/npm/dsh-plugin-catalog/index.json`；若用户市场里搜不到，可在「插件 → 发现 → 索引源」手动添加后者。

## 7. 发布节奏建议

- 每个 **minor** 版本发一次 Release + Discussions 更新（不必每次 patch 都发）。
- 在 README 顶部保留「安装」与「截图」，不要放长篇历史；历史放 CHANGELOG / Release。
- 下次搜不到时优先检查：GitHub topics、awesome 条目是否合并、npm 是否已发布、市场索引是否已有该包名。
