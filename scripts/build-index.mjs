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
  en: "Turns the native “Workspace Files” page into an editor-style pinned tree plus preview tabs: one header icon opens a menu to pin the tree, switch new-tab/in-place preview, show hidden files/folders, toggle ten preview switches (including close-all), search previews, and open about & support. Clicking a file opens DSH's native preview, one tab per file by default; ⌘/Ctrl-click code jumps to definitions, the copy-path control, file/directory paths from a right-click, and selected code/text can be pasted into the conversation (including Markdown/PDF/Office and Excel/CSV/TSV tables), symlinked files open through their real target, oversized single-line files get a bounded 256 KiB segmented reader, symlinks follow their targets, previews auto-refresh, and right-sidebar tabs can be closed across sessions or the current pane (sole guides can be force-closed; sessions have a View button). 19 UI languages. QQ group: 391528810.",
  zh: '把 DeepSeek Harness 原生「工作区文件」页变成编辑器式的固定树 + 预览标签：标题栏一个图标打开菜单，可固定/取消固定、切换「新标签预览 / 原位预览」、显示隐藏文件/目录、十个预览功能开关、关闭所有标签命令、预览搜索与自动刷新、打开关于与支持；打开即固定并自动分栏，点文件交给 DSH 原生预览，默认每个文件一个新标签；⌘/Ctrl+点击代码跳转定义，复制路径、文件/目录右键与选中的代码/文字可粘贴到对话（含 Markdown/PDF/Office 与 Excel/CSV/TSV 表格），软链接按真实目标预览，单行超限文件按 256 KiB 分段只读；关闭所有支持保留当前树、改动审查默认勾选、强制关闭唯一引导页与会话查看。含 19 种界面语言。QQ 群：391528810。',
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
