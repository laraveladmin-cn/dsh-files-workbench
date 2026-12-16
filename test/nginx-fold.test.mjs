/**
 * DOC-21 nginx tests: filename/path recognition (never global `.conf`),
 * the thin nginx tokenizer, `{}` block folding boundaries (comments, strings,
 * regexes, nesting, single-line/empty/unclosed blocks), the `nginx` lazy
 * chunk group and the fixture files under test/fixtures/nginx.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { computeNginxFoldRanges, nginxTokenize, nginxFoldAtLine } from '../src/fold/nginx-fold.js'
import { EditorState } from '@codemirror/state'
import { foldable, foldService } from '@codemirror/language'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const modelSource = readFileSync(join(ROOT, 'src/client', '82-code-fold-model.js'), 'utf8')
  + '\n' + readFileSync(join(ROOT, 'src/client', '81-code-fold-nginx-model.js'), 'utf8')
const model = new Function('getSnapshot', 'ctx', `${modelSource}\nreturn {
  CODE_FOLD_LANGUAGES,
  CODE_FOLD_CHUNK_GROUPS,
  codeFoldLanguageForPath,
  codeFoldChunkGroupForLanguage,
  nginxPreviewIsNginxPath,
  nginxFoldLanguageForPath,
  NGINX_PREVIEW_ID,
  NGINX_PREVIEW_KIND,
}`)(() => ({ features: {} }), { sidebarRight: { openTabs: { getSnapshot: () => [] } } })

const fixture = name => readFileSync(join(ROOT, 'test', 'fixtures', 'nginx', name), 'utf8')

test('nginx recognition is filename/path based and never global .conf', () => {
  const yes = [
    'nginx.conf',
    '/etc/nginx/nginx.conf',
    '.docker/nginx/nginx.conf',
    'C:\\app\\.docker\\nginx\\nginx.conf',
    'conf/NGINX.CONF',
    'app.nginx.conf',
    'config/app.nginx.conf',
    'nginx.conf.example',
    '.docker/nginx/vhost_testing/hyperf.laraveladmin.cn.conf',
    '.docker/nginx/vhost_production/upstreams.conf',
    '.docker/nginx/generated/seo-maps.conf',
    '.docker/nginx/real-ip.example.conf',
    '/etc/nginx/conf.d/default.conf',
    'nginx/foo.conf',
  ]
  for (const path of yes) assert.equal(model.nginxPreviewIsNginxPath(path), true, path)
  const no = [
    'foo.conf',
    'app.conf',
    'myapp.conf',
    'apache2/sites-enabled/000-default.conf',
    '/etc/httpd/conf.d/vhost.conf',
    'php.ini',
    'config.example',
    'nginx.example',
    'nginx.txt',
    'nginx/foo.ini',
    'nginx.conf.txt',
    'mynnginx.conf',
    '',
  ]
  for (const path of no) assert.equal(model.nginxPreviewIsNginxPath(path), false, path)
  assert.equal(model.nginxFoldLanguageForPath('nginx.conf'), 'nginx')
  assert.equal(model.nginxFoldLanguageForPath('foo.conf'), '')
  // DOC-21 native-toolbar mode: `.conf` is claimed through the DOC-17
  // document-previews table, but the language stays path-aware: nginx paths
  // get the nginx chunk, generic `.conf` gets the host INI fallback marker.
  assert.equal(model.codeFoldLanguageForPath('nginx.conf'), 'nginx')
  assert.equal(model.codeFoldLanguageForPath('.docker/nginx/vhost_testing/hyperf.laraveladmin.cn.conf'), 'nginx')
  assert.equal(model.codeFoldLanguageForPath('foo.conf'), 'ini')
  assert.equal(model.codeFoldLanguageForPath('a.nginx'), '', '.nginx suffix is P1, not registered globally')
  assert.equal(model.CODE_FOLD_CHUNK_GROUPS.nginx, 'nginx')
  assert.equal(model.codeFoldChunkGroupForLanguage('nginx'), 'nginx')
  assert.equal(model.NGINX_PREVIEW_ID, 'dsh-files-workbench/nginx-fold')
  assert.equal(model.NGINX_PREVIEW_KIND, 'files-workbench-nginx-preview')
})

test('nginx {} folding handles nesting, single-line, empty and unclosed blocks', () => {
  const text = fixture('nginx.conf')
  const ranges = computeNginxFoldRanges(text)
  // Three multi-line blocks: map $sent_http_content_type, map $request_uri,
  // upstream hyperf_backend. Single-line maps/upstreams/empty blocks fold nothing.
  assert.equal(ranges.length, 3, JSON.stringify(ranges))
  const lines = text.split('\n')
  for (const range of ranges) {
    assert.ok(lines[range.openLine - 1].includes('{'), `open line ${range.openLine}`)
    assert.ok(lines[range.closeLine - 1].includes('}'), `close line ${range.closeLine}`)
    assert.ok(range.to > range.from)
  }
  assert.deepEqual(ranges.map(range => [range.openLine, range.closeLine]), [[5, 12], [15, 18], [20, 23]])
})

test('braces inside comments, strings and regexes do not fold or break nesting', () => {
  const text = [
    '# comment { with braces } and a keyword server {',
    'map $a $b {',
    '    default "value { not a block }";',
    "    ~*^/x/(?:\\{y\\})  1;",
    '    ~ ^/z/(?:a{1,2})  2;',
    '    # inner comment { }',
    '}',
  ].join('\n')
  const ranges = computeNginxFoldRanges(text)
  assert.equal(ranges.length, 1, JSON.stringify(ranges))
  assert.equal(ranges[0].openLine, 2)
  assert.equal(ranges[0].closeLine, 7)
})

test('nested server/location/if blocks pair correctly; single-line and empty blocks do not fold', () => {
  const text = fixture('vhost_testing/hyperf.conf')
  const ranges = computeNginxFoldRanges(text)
  const openLines = ranges.map(range => range.openLine)
  const closeLines = ranges.map(range => range.closeLine)
  // Outer server blocks (1, 14), nested location blocks and the if block.
  assert.deepEqual(ranges.map(range => [range.openLine, range.closeLine]), [
    [1, 12], [5, 7], [9, 11], [14, 45], [25, 28], [30, 34], [36, 39], [41, 44],
  ])
  // `location = /health { return ...; }` and `location /empty { }` are single-line.
  assert.equal(openLines.includes(22), false)
  assert.equal(openLines.includes(23), false)
  assert.equal(ranges.some(range => range.openLine === 1 && range.closeLine === 12), true)
  assert.equal(ranges.some(range => range.openLine === 14 && range.closeLine === 45), true)
})

test('escaped or quantified braces inside regex arguments do not disturb the block stack', () => {
  const escaped = 'server {\n  location ~ ^/open/\\{$ {\n    root /x;\n  }\n}\n'
  assert.deepEqual(computeNginxFoldRanges(escaped).map(range => [range.openLine, range.closeLine]), [[1, 5], [2, 4]])
  const quantified = 'map $a $b {\n  ~ ^/foo{1,2}$ 1;\n}\nserver {\n  root /y;\n}\n'
  assert.deepEqual(computeNginxFoldRanges(quantified).map(range => [range.openLine, range.closeLine]), [[1, 3], [4, 6]])
  const bracesInMap = 'map $x $y {\n  ~*^/open/(?:\\{foo\\}) 30s;\n}\n'
  assert.deepEqual(computeNginxFoldRanges(bracesInMap).map(range => [range.openLine, range.closeLine]), [[1, 3]])
  // A quoted regex with a quantifier and the following lines must keep folding.
  const quoted = 'location ~ "^/(?<k>[a-z0-9-]{8,128})\\.txt$" {\n  root /a;\n}\nserver {\n  root /b;\n}\n'
  assert.deepEqual(computeNginxFoldRanges(quoted).map(range => [range.openLine, range.closeLine]), [[1, 3], [4, 6]])
})

test('the tokenizer keeps regex, include path and statement state after a closing brace', () => {
  const rows = nginxTokenize([
    'location ~ ^/foo\\{1,2\\}$ {',
    '    include /etc/nginx/conf.d/*.conf;',
    '    include mime.types;',
    '}',
    'server {',
  ].join('\n'))
  const location = rows[0]
  assert.ok(location.segments.some(segment => segment.cls === 'operator' && segment.text === '~'))
  assert.ok(location.segments.some(segment => segment.cls === 'regex' && segment.text === '^/foo\\{1,2\\}$'))
  assert.ok(location.segments.some(segment => segment.cls === 'punctuation' && segment.text === '{'))
  const absolute = rows[1]
  assert.ok(absolute.segments.some(segment => segment.cls === 'path' && segment.text === '/etc/nginx/conf.d/*.conf'))
  const relative = rows[2]
  assert.ok(relative.segments.some(segment => segment.cls === 'path' && segment.text === 'mime.types'))
  const afterBlock = rows[4]
  assert.ok(afterBlock.segments.some(segment => segment.cls === 'directive' && segment.text === 'server'))
})

test('unclosed and stray braces fall back safely without swallowing lines', () => {
  const broken = fixture('vhost_production/broken.conf')
  const ranges = computeNginxFoldRanges(broken)
  // The closed `location /a` pairs; the unclosed outer server and location /b do not.
  assert.deepEqual(ranges.map(range => [range.openLine, range.closeLine]), [[3, 5]])
  const stray = computeNginxFoldRanges('}\n}\nserver {\n}\n')
  assert.deepEqual(stray.map(range => [range.openLine, range.closeLine]), [[3, 4]])
  const weird = computeNginxFoldRanges('server {\n  root /;\n')
  assert.equal(weird.length, 0)
})

test('foldAtLine maps an opening line to its fold range', () => {
  const text = 'http {\n  server {\n    listen 80;\n  }\n}\n'
  const ranges = computeNginxFoldRanges(text)
  assert.equal(ranges.length, 2)
  const httpRange = nginxFoldAtLine(ranges, 1, 0)
  assert.ok(httpRange !== undefined)
  assert.equal(httpRange.from, 'http {\n'.length)
  const serverRange = nginxFoldAtLine(ranges, 2, 'http {\n'.length)
  assert.ok(serverRange !== undefined)
  assert.equal(nginxFoldAtLine(ranges, 3, 0), undefined)
})

test('the nginx tokenizer colours comments, strings, variables, numbers, regex and directives', () => {
  const rows = nginxTokenize([
    '# top comment',
    'server {',
    '    listen 443 ssl;',
    '    server_name example.test;',
    '    add_header X-Test "value { not block }" always;',
    '    location ~* ^/api/(.*)$ {',
    '        proxy_pass http://$host:8080/$1;',
    '        client_max_body_size 10m;',
    '        set $x "\\"quoted\\"";',
    '    }',
    '}',
  ].join('\n'))
  const classesOf = row => row.segments.map(segment => segment.cls)
  const findRow = prefix => rows.find(row => row.text.startsWith(prefix))
  assert.deepEqual(classesOf(findRow('# top')), ['comment'])
  assert.ok(classesOf(findRow('server {')).includes('directive'))
  assert.ok(classesOf(findRow('server {')).includes('punctuation'))
  const listen = findRow('    listen')
  assert.ok(listen.segments.some(segment => segment.cls === 'directive' && segment.text === 'listen'))
  assert.ok(listen.segments.some(segment => segment.cls === 'number' && segment.text === '443'))
  const header = findRow('    add_header')
  assert.ok(header.segments.some(segment => segment.cls === 'string'))
  assert.ok(header.segments.some(segment => segment.cls === 'keyword' && segment.text === 'always'))
  const location = findRow('    location ~*')
  assert.ok(location.segments.some(segment => segment.cls === 'operator' && segment.text === '~*'))
  assert.ok(location.segments.some(segment => segment.cls === 'regex' && segment.text.includes('^/api/')))
  const proxy = findRow('        proxy_pass')
  assert.ok(proxy.segments.some(segment => segment.cls === 'variable' && segment.text === '$host'))
  const bodySize = findRow('        client_max_body_size')
  assert.ok(bodySize.segments.some(segment => segment.cls === 'number' && segment.text === '10m'))
  const set = findRow('        set $x')
  assert.ok(set.segments.some(segment => segment.cls === 'variable' && segment.text === '$x'))
  // Every row's segments concatenate back to the source line.
  for (const row of rows) {
    assert.equal(row.segments.map(segment => segment.text).join(''), row.text)
  }
})

test('the nginx fixture set stays small and representative', () => {
  for (const name of ['nginx.conf', 'app.nginx.conf', 'nginx.conf.example', 'vhost_testing/hyperf.conf', 'vhost_testing/upstreams.conf', 'vhost_production/broken.conf']) {
    const text = fixture(name)
    assert.ok(text.length > 0, name)
    assert.ok(text.length < 20000, `${name} is too large for a fixture`)
  }
  const nginx = fixture('nginx.conf')
  assert.ok(nginx.includes('$sent_http_content_type'))
  assert.ok(nginx.includes('include /etc/nginx/'))
  assert.ok(nginx.includes('~image/'))
})

test('the nginx fold service works through CodeMirror foldable()', () => {
  const text = 'http {\n  server {\n    listen 80;\n  }\n}\n'
  const ranges = computeNginxFoldRanges(text)
  const service = foldService.of((state, lineStart) => {
    const line = state.doc.lineAt(lineStart)
    return nginxFoldAtLine(ranges, line.number, lineStart) ?? null
  })
  const state = EditorState.create({ doc: text, extensions: [service] })
  const line1 = state.doc.line(1)
  const line2 = state.doc.line(2)
  const line3 = state.doc.line(3)
  assert.ok(foldable(state, line1.from, line1.to) !== null)
  assert.ok(foldable(state, line2.from, line2.to) !== null)
  assert.equal(foldable(state, line3.from, line3.to), null)
  const range = foldable(state, line1.from, line1.to)
  assert.equal(state.doc.sliceString(range.from, range.to), '  server {\n    listen 80;\n  }\n}')
})
