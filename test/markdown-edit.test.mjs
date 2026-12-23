/**
 * Markdown rendered-preview edit follow-up: host Markdown body shadow contract
 * and the pure frontmatter/image helpers used without touching host internals.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = rel => readFileSync(join(ROOT, rel), 'utf8')

function markdownEditApi() {
  const source = read('src/client/96-markdown-edit.js')
  const start = source.indexOf('const MARKDOWN_EDIT_BODY_ID')
  const end = source.indexOf('const MARKDOWN_EDIT_STYLE')
  assert.ok(start >= 0 && end > start)
  return new Function(source.slice(start, end) + '\nreturn { MARKDOWN_EDIT_BODY_ID, markdownEditSplitFrontmatter, markdownEditImageUrl, markdownEditIsMarkdownPath, markdownEditSourceHeadings }')()
}

test('Markdown frontmatter splitter keeps CRLF/BOM and only takes a closed leading block', () => {
  const api = markdownEditApi()
  assert.deepEqual(api.markdownEditSplitFrontmatter('---\r\ntitle: Demo\r\n---\r\n# Body\r\n'), {
    source: 'title: Demo', body: '# Body\r\n',
  })
  assert.deepEqual(api.markdownEditSplitFrontmatter('\uFEFF---\n---\nnext'), { source: '', body: 'next' })
  assert.equal(api.markdownEditSplitFrontmatter('---\ntitle: unclosed\n# still body'), undefined)
  assert.equal(api.markdownEditSplitFrontmatter('not frontmatter'), undefined)
})

test('Markdown image resolution stays beside the file and rejects unsafe schemes', () => {
  const api = markdownEditApi()
  const base = 'http://127.0.0.1/app/'
  assert.equal(api.markdownEditImageUrl(base, '/repo/docs/guide.md', './img/a.png'), 'http://127.0.0.1/app/api/file?path=%2Frepo%2Fdocs%2F.%2Fimg%2Fa.png')
  assert.equal(api.markdownEditImageUrl(base, '/repo/docs/guide.md', '../a.png?x=1#frag'), 'http://127.0.0.1/app/api/file?path=%2Frepo%2Fdocs%2F..%2Fa.png')
  assert.equal(api.markdownEditImageUrl(base, '/repo/docs/guide.md', 'https://example.com/a.png'), undefined)
  assert.equal(api.markdownEditImageUrl(base, '/repo/docs/guide.md', 'data:image/png;base64,xx'), undefined)
  assert.equal(api.markdownEditImageUrl(base, '/repo/docs/guide.md', ''), undefined)
  assert.equal(api.markdownEditImageUrl(base, '/repo/docs/guide.md', '%E0%A4%A'), undefined)
})

test('Markdown reading view stays preview-only and keeps the public MarkdownText primitive', () => {
  const source = read('src/client/96-markdown-edit.js')
  assert.equal(markdownEditApi().MARKDOWN_EDIT_BODY_ID, '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/markdown')
  assert.match(source, /priority: -1/)
  assert.match(source, /data-document-markdown/)
  assert.match(source, /data-document-frontmatter/)
  assert.match(source, /function MarkdownEditPreview\(props\)/)
  assert.match(source, /React\.memo returns an object, not a function/)
  assert.ok(!/\.MarkdownText === 'function'/.test(source), 'React.memo(MarkdownText) is not a function')
  assert.ok(!source.includes('data-files-workbench-edit-open'), 'Markdown preview must not add an Edit button')
  assert.ok(!source.includes('DocumentEditorView'), 'Markdown preview must not mount the source editor')
  assert.ok(!source.includes('docEditShouldStartEditing'), 'Markdown preview stays rendered even in IDE mode')
  const registration = read('src/client/76-registration.js')
  assert.match(registration, /installMarkdownEditFeature\(\)/)
  assert.match(read('scripts/build-client.mjs'), /'96-markdown-edit\.js'/)
  assert.ok(read('dist/client.js').includes('function MarkdownEditBody'))
})

test('Markdown path detection is case-insensitive and rejects non-Markdown files', () => {
  const detect = markdownEditApi().markdownEditIsMarkdownPath
  assert.equal(detect('/repo/docs/readme.md'), true)
  assert.equal(detect('C:\\repo\\README.MD'), true)
  assert.equal(detect('/repo/guide.markdown'), true)
  assert.equal(detect('/repo/page.mdx'), true)
  assert.equal(detect('/repo/demo.js'), false)
  assert.equal(detect('/repo/readme.md.txt'), false)
  assert.equal(detect(''), false)
  assert.equal(detect(undefined), false)
})

test('Markdown source editing mounts a 50/50 live preview next to the shared editor', () => {
  const ui = read('src/client/96-doc-edit-ui.js')
  assert.match(ui, /const markdownSplit = isEditing && typeof markdownEditIsMarkdownPath === 'function' && markdownEditIsMarkdownPath\(props\.path\)/)
  assert.match(ui, /splitEditor: \{ flex: '1 1 50%'/)
  assert.match(ui, /splitPreview: \{/)
  assert.match(ui, /'data-files-workbench-markdown-split': showMarkdownPreview \? '' : undefined/)
  assert.match(ui, /'data-files-workbench-markdown-split-preview': ''/)
  assert.match(ui, /h\(MarkdownEditPreview, \{ text: snapshot\.text, path: props\.path, streaming: false \}\)/)
  const md = read('src/client/96-markdown-edit.js')
  assert.match(md, /function markdownEditIsMarkdownPath\(path\)/)
  assert.match(md, /function MarkdownEditPreview\(props\)/)
  assert.match(md, /h\(MarkdownText, \{/)
})

test('Markdown scroll anchors ignore frontmatter/fenced code and include ATX and setext headings', () => {
  const headings = markdownEditApi().markdownEditSourceHeadings
  const source = [
    '---', 'title: Demo', '---', '# Title', '', '```md', '# not a heading', '```', '',
    'Chapter', '-------', '#### Deep',
  ].join('\n')
  assert.deepEqual(headings(source), [
    { line: 4, level: 1 },
    { line: 10, level: 2 },
    { line: 12, level: 4 },
  ])
  assert.deepEqual(headings(''), [])
  assert.deepEqual(headings('```\n# only a fence\n```\n'), [])
})

test('Markdown split can toggle live preview, pads content, and wires rAF two-way scroll sync', () => {
  const ui = read('src/client/96-doc-edit-ui.js')
  assert.match(ui, /'data-files-workbench-markdown-preview-toggle': ''/)
  assert.match(ui, /'aria-pressed': markdownPreviewOpen \? 'true' : 'false'/)
  assert.match(ui, /onClick: \(\) => setMarkdownPreviewOpen\(value => !value\)/)
  assert.match(ui, /const showMarkdownPreview = markdownSplit === true && markdownPreviewOpen === true/)
  assert.match(ui, /'data-files-workbench-markdown-preview': markdownSplit \? \(showMarkdownPreview \? 'open' : 'closed'\) : undefined/)
  assert.match(ui, /splitPreview: \{\n\s+flex: '1 1 50%'[^\n]*\n\s+padding: '16px 20px 24px'/)
  assert.match(ui, /markdownEditSourceHeadings\(text\)/)
  assert.ok(!ui.includes('lineBlockAtHeight'), 'scroll sync must not quantize to integer source lines')
  assert.match(ui, /const mapPosition = \(anchors, sourceKey, targetKey, value\)/)
  assert.match(ui, /editorTop = view\.lineBlockAt\(view\.state\.doc\.line\(item\.line\)\.from\)\.top/)
  assert.match(ui, /mapPosition\(anchors, 'e', 'p'/)
  assert.match(ui, /mapPosition\(anchors, 'p', 'e'/)
  assert.match(ui, /if \(raf === 0\) raf = requestAnimationFrame\(run\)/)
  assert.match(ui, /view\.scrollDOM\.addEventListener\('scroll', onEditorScroll, \{ passive: true \}\)/)
  assert.match(ui, /preview\.addEventListener\('scroll', onPreviewScroll, \{ passive: true \}\)/)
  assert.match(ui, /if \(lastSource !== '' && lastSource !== source && stamp < suppressUntil\) return/)
  assert.match(ui, /markdownScrollSyncRef\.current = \(\) => \{ anchorsDirty = true; schedule\('editor'\) \}/)
  assert.match(ui, /anchorsCache\.maxPreview === maxPreview && anchorsCache\.maxEditor === maxEditor/)
  assert.match(ui, /window\.addEventListener\('resize', onResize\)/)
  assert.match(ui, /markdownPreviewRef = React\.useRef\(null\)/)
})
