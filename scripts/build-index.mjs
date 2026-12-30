#!/usr/bin/env node
/**
 * Build `market/index.json` — the plugin catalog entry used by plugin-market
 * clients that read a repository-local index (format 1).
 *
 * Usage:
 *   node scripts/build-index.mjs               # write market/index.json
 *   node scripts/build-index.mjs --check       # fail if it is stale
 *   node scripts/build-index.mjs --timestamp 1730000000
 *   node scripts/build-index.mjs --purge-only  # purge the jsDelivr cache
 *
 * The publish timestamp is kept stable across runs: unless `--timestamp` is
 * given, an existing entry's timestamp is reused, so `--check` stays green.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const OUTPUT = join(root, 'market', 'index.json')
const CDN = `https://cdn.jsdelivr.net/npm/${pkg.name}`
const REPO = 'https://github.com/laraveladmin-cn/dsh-files-workbench'

const TITLE = { en: 'Workspace Files Workbench', zh: '工作区文件工作台' }
const DESCRIPTION = {
  en: "Turns the native “Workspace Files” page into an editor-style pinned tree plus preview tabs: one header icon opens a menu to pin the tree, switch new-tab/in-place preview, show hidden files/folders, open eighteen feature switches, including the default-on JSON, code-folding and config-file highlighting previews, close right-sidebar tabs across sessions or the current pane, and open about & support. Opening the tree pins and splits the sidebar; clicking a file opens DSH's native preview, one tab per file by default (clicking an open file focuses it). JSON/JSON5/JSONC open in a controlled foldable tree with JSON5 source highlighting, following the global Auto wrap switch in the workspace-tree menu; `.env.*` templates and `.gitignore` open in a read-only highlighted fallback (`.env` keeps the host preview); supported code, HTML, CSS/SCSS/Sass/Less and PHP Blade files open in the existing preview with fold/expand (the rendered HTML view stays under Open with); Includes code navigation, preview search, copy path, paste of selected preview content, workspace file/directory paths and Excel/CSV/TSV table selections into chat (Markdown/PDF/Office included), symlink previews through their real target, segmented oversized-file previews and preview auto-refresh; close-all cleans up by type across sessions, keeps the current tree and changes-review by default, supports a forced close for a sole guide and a per-session View button; a tab-menu Close all handles the current pane. 19 UI languages; previews stay read-only while explicit file-management actions are confirmation-gated and workspace-fenced. File management: the workspace-tree file/directory context menu offers Find in Files, Replace in Files, Rename and Delete; search respects .gitignore/exclusions with progress/cancel, replace previews and applies with per-file version guards preserving line endings/BOM, delete moves to the system trash by default with an explicit confirmed permanent fallback, and rename/delete sync open preview tabs. `.sh`/`.bash`/`.zsh` scripts and `.gitmodules`/`.gitconfig` files get shell / Git config highlighting and folding inside the host native preview tab (reusing the host toolbar); nginx configs (`nginx.conf`, `*.nginx.conf`, `.conf` under nginx paths) get nginx highlighting and `{}` folding inside the host native preview (generic `.conf` keeps the host INI CodeBlock view); Dockerfile/Containerfile files and `.git/config`/`.git/config.worktree`/`.git/worktrees/*/config`/extensionless `gitconfig` highlight inside the host native plain body (shared plain-body shadow; `.git/config` path has no folding); extensionless/`.sample` shebang hooks get shell highlighting and block folding inside the host native plain body via the shared shadow (native toolbar preserved; the host Open with menu still labels them as plain text; upstream proposal 07). The file tree supports single, Cmd/Ctrl-click, Shift-range and Cmd/Ctrl+A multi-selection; right-click offers multi-entry Cut/Copy/Paste and batch Delete, and workspace file/folder chat insertion uses native DSH icon chips (folder icon plus folder name, with a quote fallback on older hosts). QQ group: 391528810.",
  zh: '把 DeepSeek Harness 原生「工作区文件」页变成编辑器式的固定树 + 预览标签：标题栏一个图标打开菜单，可固定/取消固定、切换「新标签预览 / 原位预览」、显示隐藏文件/目录、十八个功能开关、跨会话或当前分栏关闭所有标签、打开关于与支持；打开即固定并自动分栏，点文件交给 DSH 原生预览，默认每个文件一个新标签（点已打开文件只聚焦）；JSON 预览（树折叠与 JSON5 源码高亮，跟随工作区树菜单的全局「自动换行」开关）、配置文件高亮（`.env.*` 模板与 `.gitignore` 只读语法高亮，`.env` 保持宿主预览）与代码折叠预览默认开启（JS/TS/Python/Java/C/C++/Go/Rust/PHP/Blade/CSS/Sass/Less/HTML/YAML/SQL/XML/Vue，HTML 渲染预览保留在打开方式）；⌘/Ctrl+点击代码跳转定义，支持预览搜索、复制路径、将预览选中内容、工作区文件/目录路径与 Excel/CSV/TSV 表格选中内容粘贴到对话（含 Markdown/PDF/Office），软链接按真实目标预览，超限文件分段预览与预览自动刷新；关闭所有标签按类型跨会话清理，默认保留当前树、改动审查默认勾选，支持强制关闭唯一引导页与会话查看；另有当前分栏右键「关闭所有」。含 19 种界面语言；预览保持只读，文件管理写操作逐次确认并受工作区围栏约束。文件管理：工作区文件树右键菜单提供在文件中查找/替换、重命名与删除；查找尊重 .gitignore/排除规则并支持进度与取消，替换先预览后经逐文件版本守卫应用并保留换行/BOM，删除默认移到系统废纸篓并在不可用时明确确认永久删除，重命名/删除同步已打开预览标签。`.sh`/`.bash`/`.zsh` 与 `.gitmodules`/`.gitconfig` 在宿主原生预览中提供 shell / Git config 高亮与折叠（复用宿主工具栏）；nginx 配置（`nginx.conf`、`*.nginx.conf`、nginx 路径下的 `.conf`）在宿主原生预览中提供 nginx 高亮与 `{}` 折叠（普通 `.conf` 仍走宿主 INI CodeBlock 视图）；Dockerfile/Containerfile 与 `.git/config`/`.git/config.worktree`/`.git/worktrees/*/config`/无后缀 `gitconfig` 在宿主原生 plain body 内高亮（共享 plain-body 阴影；`.git/config` 路径无折叠）；无扩展名/`.sample` shebang 脚本通过共享 plain-body 阴影在宿主原生 plain body 内获得 shell 高亮与折叠（原生工具栏保留；打开方式仍显示宿主纯文本；见上游提案-07）。工作区文件树支持单选、⌘/Ctrl 多选、Shift 连选与 ⌘/Ctrl+A 全选；右键提供多条目剪切/复制/粘贴与批量删除；工作区文件/目录加入对话改用 DSH 原生图标引用（文件夹图标+名称，旧宿主回退 quote）。QQ 群：391528810。',
}
const LABELS = ['file-tree', 'native-preview', 'workspace', 'sidebar']

const args = process.argv.slice(2)
const check = args.includes('--check')
const purgeOnly = args.includes('--purge-only')
const timestampAt = args.indexOf('--timestamp')

function existingTimestamp() {
  if (!existsSync(OUTPUT)) return undefined
  try {
    return JSON.parse(readFileSync(OUTPUT, 'utf8'))?.plugins?.[0]?.versions?.[0]?.publishTimestamp
  } catch {
    return undefined
  }
}

function publishTimestamp() {
  if (timestampAt !== -1 && args[timestampAt + 1]) {
    const value = Number(args[timestampAt + 1])
    if (!Number.isFinite(value) || value <= 0) throw new Error('--timestamp expects unix seconds')
    return value
  }
  return existingTimestamp() ?? Math.floor(Date.now() / 1000)
}

function buildIndex() {
  return {
    format: 1,
    title: TITLE,
    description: DESCRIPTION,
    metadata: {
      categories: { ui: { title: { en: 'Interface', zh: '界面' } } },
      labels: LABELS,
      sortKeys: {},
    },
    plugins: [
      {
        name: pkg.name,
        title: TITLE,
        description: DESCRIPTION,
        icon: `${CDN}/icon.svg`,
        author: typeof pkg.author === 'string' ? pkg.author : pkg.author?.name,
        homepage: pkg.homepage ?? REPO,
        repository: { url: pkg.repository?.url ?? `git+${REPO}.git` },
        metadata: {
          category: 'ui',
          keywords: pkg.keywords ?? [],
          labels: LABELS,
          sortKeys: {},
        },
        versions: [
          {
            version: pkg.version,
            publishTimestamp: publishTimestamp(),
            source: { type: 'npm' },
            engines: pkg.engines ?? {},
          },
        ],
      },
    ],
  }
}

async function purge() {
  const url = `https://purge.jsdelivr.net/npm/${pkg.name}/market/index.json`
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) })
  console.log(`purge ${url} -> ${response.status}`)
}

if (purgeOnly) {
  await purge()
  process.exit(0)
}

const next = `${JSON.stringify(buildIndex(), null, 2)}\n`

if (check) {
  const current = existsSync(OUTPUT) ? readFileSync(OUTPUT, 'utf8') : ''
  if (current !== next) {
    console.error('build-index: market/index.json is stale — run `npm run index`')
    process.exit(1)
  }
  console.log('build-index: market/index.json is up to date')
  process.exit(0)
}

mkdirSync(join(root, 'market'), { recursive: true })
writeFileSync(OUTPUT, next)
console.log(`build-index: wrote market/index.json (${pkg.name}@${pkg.version})`)
