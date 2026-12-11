# 发布流程（RELEASING）

> 本文件是 `dsh-files-workbench` 的**发包/上架检查清单**。每次发版按顺序执行，任何一步失败先修再继续。

## 0. 发布前自检（仓库干净、测试全绿）

```bash
npm run build          # i18n → src/client/10-i18n.js → client.js
npm test               # 客户端契约 / i18n / docs / source 守护
npm run check          # check:client + check:i18n + check:docs + check:index + npm test
npm pack --dry-run     # 检查 npm 包内容（docs/readme 已排除，DETAIL 与截图必须包含）
```

同时确认：

- `package.json` 的 `version` 已按 semver 升好，`CHANGELOG.md` 有对应小节（标题格式 `## 0.8.2 — 2026-12-08`）。
- `docs/需求文档.md` / `docs/实现记录.md` / `docs/README.md` 的状态、M 清单、AC 编号已同步。
- `market/index.json` 由 `npm run index` 重新生成（版本/描述/时间戳），`market/awesome-dsh-plugin-entry.yml` 的描述与版本一致。
- 19 份 README 译文与 19 份 DETAIL 已同步（`npm run check:docs`）。
- 截图 `docs/images/window.*.png` 等是当前版本的真实界面。

## 1. 提交、打标、推送两个远端

本仓库有两个远端：

- `origin` → GitHub `laraveladmin-cn/dsh-files-workbench`
- `gitee` → Gitee `zsping1989/dsh-files-workbench`

```bash
git add -A
git commit -m "chore: release v0.8.2"
git tag -a v0.8.2 -m "dsh-files-workbench 0.8.2"
git push origin main && git push origin v0.8.2
git push gitee main --tags
```

### 全自动发布（推荐，一次性配置）

**方式 A：Trusted Publishing（npm 官方推荐，无 token）**

1. npmjs.com → 本包 **Settings → Trusted publishing → Add a publisher → GitHub Actions**：
   - Organization/user：`laraveladmin-cn`
   - Repository：`dsh-files-workbench`
   - Workflow filename：`release.yml`
   - Environment：留空
2. 之后推 `v*` tag，`release.yml` 的 `publish` job 会用 GitHub OIDC 临时凭证自动发布（`permissions: id-token: write`，Node 24 自带 npm 11），**不需要 token、不需要 OTP、不需要网页授权**。

**方式 B：Automation token（兜底）**

1. 到 npmjs.com → Access Tokens → **Automation**（或 granular token 勾选 bypass 2FA）生成一个 token；
2. 把它加为 GitHub 仓库 secret：**Settings → Secrets and variables → Actions → New repository secret**，名称 **`NPM_TOKEN`**；
3. 推 `v*` tag 时同样的 `publish` job 会优先使用该 token。

两种方式互不影响：没配 token 就走 Trusted Publishing，配了 token 就用 token。

本地终端也可以做同样的免交互配置（一次性，写 `~/.npmrc`）：`npm config set //registry.npmjs.org/:_authToken "<token>"`，之后 `npm publish` 不再要求 2FA。

## 2. npm 登录 / 发包

> **2FA 需要 TTY**：不要直接 `npm publish`，用仓库提供的 PTY 脚本，它们会抓取网页授权链接。

```bash
# token 过期时（npm whoami 返回 401）先登录：
python3 scripts/npm-login.py
#   → 打印 URL https://www.npmjs.com/...；把链接发给用户点击批准；退出码 0 即成功

python3 scripts/publish-npm.py
#   → 若出现 AUTH_URL https://www.npmjs.com/auth/cli/... 把链接发给用户批准，
#     脚本等待并完成发布；退出码 0 即成功
#   → 失败时看 /tmp/npm-publish-files-workbench.log 末尾
```

登录 token 会写入 `~/.npmrc`（**不要**把 token 提交进仓库）。

## 3. 发布后校验

```bash
npm view dsh-files-workbench version dist-tags.latest dist.shasum
npm pack dsh-files-workbench@0.8.2 --pack-destination /tmp
# 解包比对：client.js / icon.svg / locale/*.json / market/index.json / docs/DETAIL.*.md / docs/images 是否齐全
```

- 用 `shasum` 与本地 `npm pack` 的产物比对（同一版本号内容必须一致）。
- 确认 `market/index.json` 的 `versions[0].version` 与新版本一致。
- 刷新 jsDelivr 缓存（市场图标与 index 走 CDN）：

```bash
node scripts/build-index.mjs --purge-only
```

## 4. 插件市场（awesome-dsh-plugin 收录）

DSH 插件市场的目录来自社区精选列表 **awesome-dsh-plugin**（不是 dshmarket 仓库）。上架步骤：

1. Fork `awesome-dsh-plugin` 仓库；
2. 用本仓库的 `market/awesome-dsh-plugin-entry.yml` 作为内容，新建 `data/plugins/laraveladmin-cn__dsh-files-workbench.yml`；
3. 本地预检（如仓库提供 `scripts/generate-readme.mjs`），或按仓库 `contributing.md` 自查：
   - `url` 指向 GitHub 仓库根，`name` 为 `owner/repo`；
   - `category` 在合法集合内（本插件用 `ui`）；
   - `description.en` 单行、以句号结尾；含 `: ` 的文本要加引号；
   - `icon` 必须是 GitHub 托管的位图（本仓库 `assets/icon-180.png`）；
   - 仓库已加 topic `dsh-plugin`，`package.json` 含 `dsh.bundle.patch`（可安装），创建满 1 天。
4. 提交 PR，等待合并；市场与站点会自动同步（通常 1 天内）。

## 5. GitHub 发布（让别人搜到）

- **GitHub Release 自动生成**：`.github/workflows/release.yml` 在推送 `v*` tag 时用仓库自带的 `GITHUB_TOKEN`（`permissions: contents: write`）创建 Release，标题为 tag 名，正文取 `CHANGELOG.md` 对应版本小节 + 安装命令；**不需要 PAT**。若 review 后要补截图/文案，可在网页上编辑该 Release。
- 手动补发（workflow 失败时）：在 GitHub 网页用 tag `vX.Y.Z` 新建 Release，正文用 `CHANGELOG.md` 对应小节 + 截图 + 安装命令（三条以内说清）。
- 仓库 **About** 填 description、homepage、topics：`dsh`、`dsh-plugin`、`deepseek-harness`、`file-tree`、`preview-tabs`。
- 在 GitHub **Discussions → Show and tell** 发一篇介绍（模板见 [PROMOTION.md](./PROMOTION.md)）。
- 到官方仓库 `deepseek-ai/deepseek-harness` 的「Show Your Plugins!」讨论帖（#15047）跟帖。
- 发布后把 Release 链接、图表与安装方式同步到 README 顶部（如有必要）。

## 6. 回滚

- npm 版本不可覆盖：发错版本时发 `0.8.3` 修正，并在 `CHANGELOG.md` 说明；必要时 `npm deprecate dsh-files-workbench@0.8.2 "reason"`。
- 市场条目：修改 awesome-dsh-plugin 的 PR/文件并说明。
- 插件本身：`plugin_manager` → `remove_bundle`，或 `dsh plugin --profile <profile> remove dsh-files-workbench`，然后重启 DSH。

## 7. 用户侧验证（发版后）

1. 插件市场搜索 `dsh-files-workbench` → 安装并启用；
2. 重启 DSH（macOS `Cmd+Q` 再打开）；
3. 打开右侧栏 → 「+」→ 原生「工作区文件」；
4. 确认：单入口图标 + 四项菜单、打开即固定分栏、点文件默认每文件新标签、「原位预览」可切回单标签、「关于与支持」对话框与二维码放大。
