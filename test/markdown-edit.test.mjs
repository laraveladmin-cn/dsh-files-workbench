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
  return new Function(source.slice(start, end) + '\nreturn { MARKDOWN_EDIT_BODY_ID, markdownEditSplitFrontmatter, markdownEditImageUrl }')()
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

test('Markdown reading view shadows the host body and keeps the public MarkdownText primitive', () => {
  const source = read('src/client/96-markdown-edit.js')
  assert.equal(markdownEditApi().MARKDOWN_EDIT_BODY_ID, '@deepseek-ai/dsh-client-ui-sidebar-documentpreview/markdown')
  assert.match(source, /priority: -1/)
  assert.match(source, /data-document-markdown/)
  assert.match(source, /data-document-frontmatter/)
  assert.match(source, /data-files-workbench-edit-open/)
  assert.match(source, /DocumentEditorView/)
  assert.match(source, /React\.memo returns an object, not a function/)
  assert.ok(!/\.MarkdownText === 'function'/.test(source), 'React.memo(MarkdownText) is not a function')
  const registration = read('src/client/76-registration.js')
  assert.match(registration, /installMarkdownEditFeature\(\)/)
  assert.match(read('scripts/build-client.mjs'), /'96-markdown-edit\.js'/)
  assert.ok(read('dist/client.js').includes('function MarkdownEditBody'))
})
