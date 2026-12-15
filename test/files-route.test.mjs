/**
 * DOC-19 Host file-management route tests: workspace containment, rename
 * validation/conflict/symlink/case handling, recursive delete without following
 * symlinks, platform trash layouts, guarded writes and the HTTP route shape.
 */
import assert from 'node:assert/strict'
import {
  existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  createEntry, createFilesRoute, deleteEntry, renameEntry, resolveEntryTarget, trashEntry, validateEntryName, writeEntry,
} from '../host/files.js'

function httpFixture(payload) {
  const handlers = new Map()
  const body = typeof payload === 'string' ? payload : JSON.stringify(payload)
  const req = {
    method: 'POST',
    on(event, handler) {
      const list = handlers.get(event) ?? []
      list.push(handler)
      handlers.set(event, list)
      return req
    },
  }
  const res = { status: 0, body: '', writeHead(status) { this.status = status }, end(value) { this.body = value } }
  queueMicrotask(() => {
    for (const handler of handlers.get('data') ?? []) handler(Buffer.from(body))
    for (const handler of handlers.get('end') ?? []) handler()
  })
  return { req, res }
}

function workspace() {
  return mkdtempSync(join(tmpdir(), 'fw-files-'))
}

test('entry names reject empty, separators, control chars and platform rules', () => {
  assert.deepEqual(validateEntryName('', 'linux'), { ok: false, code: 'empty' })
  assert.deepEqual(validateEntryName('  ', 'linux'), { ok: false, code: 'empty' })
  assert.deepEqual(validateEntryName('.', 'linux'), { ok: false, code: 'invalid-name' })
  assert.deepEqual(validateEntryName('..', 'linux'), { ok: false, code: 'invalid-name' })
  assert.deepEqual(validateEntryName('a/b', 'linux'), { ok: false, code: 'invalid-name' })
  assert.deepEqual(validateEntryName('a\\b', 'linux'), { ok: false, code: 'invalid-name' })
  assert.deepEqual(validateEntryName('a\u0000b', 'linux'), { ok: false, code: 'invalid-name' })
  assert.deepEqual(validateEntryName('line\nbreak', 'linux'), { ok: false, code: 'invalid-name' })
  assert.deepEqual(validateEntryName('ok:name', 'linux'), { ok: true })
  assert.deepEqual(validateEntryName('ok:name', 'win32'), { ok: false, code: 'invalid-name' })
  assert.deepEqual(validateEntryName('CON.txt', 'win32'), { ok: false, code: 'reserved' })
  assert.deepEqual(validateEntryName('name.', 'win32'), { ok: false, code: 'trailing' })
  assert.deepEqual(validateEntryName('normal.md', 'win32'), { ok: true })
})

test('resolved targets enforce workspace containment and refuse the root', async () => {
  const root = workspace()
  try {
    mkdirSync(join(root, 'sub'))
    writeFileSync(join(root, 'a.txt'), 'a')
    assert.equal((await resolveEntryTarget(root, join(root, 'a.txt'))).ok, true)
    assert.equal((await resolveEntryTarget(root, join(root, 'sub', '..', 'a.txt'))).ok, true)
    assert.equal((await resolveEntryTarget(root, join(root, 'sub', '..', '..', 'outside.txt'))).code, 'outside')
    assert.equal((await resolveEntryTarget(root, root)).code, 'root')
    assert.equal((await resolveEntryTarget(root, 'relative.txt')).code, 'invalid-path')
    assert.equal((await resolveEntryTarget(root, join(root, 'a\u0000b'))).code, 'invalid-path')
    const outside = mkdtempSync(join(tmpdir(), 'fw-outside-'))
    try {
      writeFileSync(join(outside, 'x.txt'), 'x')
      assert.equal((await resolveEntryTarget(root, join(outside, 'x.txt'))).code, 'outside')
      symlinkSync(outside, join(root, 'escape'))
      assert.equal((await resolveEntryTarget(root, join(root, 'escape', 'x.txt'))).code, 'outside')
    } finally {
      rmSync(outside, { recursive: true, force: true })
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('rename moves files and directories and refuses conflicts and roots', async () => {
  const root = workspace()
  try {
    mkdirSync(join(root, 'dir'))
    writeFileSync(join(root, 'dir', 'a.txt'), 'hello')
    writeFileSync(join(root, 'other.txt'), 'other')
    const file = await renameEntry(root, join(root, 'dir', 'a.txt'), 'b.txt')
    assert.equal(file.ok, true)
    assert.equal(readFileSync(join(root, 'dir', 'b.txt'), 'utf8'), 'hello')
    assert.equal(existsSync(join(root, 'dir', 'a.txt')), false)
    const dir = await renameEntry(root, join(root, 'dir'), 'renamed')
    assert.equal(dir.ok, true)
    assert.equal(readFileSync(join(root, 'renamed', 'b.txt'), 'utf8'), 'hello')
    // Create a real conflict.
    writeFileSync(join(root, 'renamed', 'taken.txt'), 'taken')
    const exists = await renameEntry(root, join(root, 'renamed', 'b.txt'), 'taken.txt')
    assert.equal(exists.ok, false)
    assert.equal(exists.code, 'exists')
    assert.equal(readFileSync(join(root, 'renamed', 'b.txt'), 'utf8'), 'hello')
    assert.equal((await renameEntry(root, join(root, 'renamed', 'b.txt'), 'b.txt')).code, 'unchanged')
    assert.equal((await renameEntry(root, root, 'nope')).code, 'root')
    assert.equal((await renameEntry(root, join(root, 'missing.txt'), 'x.txt')).code, 'not-found')
    assert.equal((await renameEntry(root, join(root, 'renamed', 'b.txt'), 'x.txt', { readOnly: true })).code, 'read-only')
    assert.equal((await renameEntry(root, join(root, 'renamed', 'b.txt'), 'a/b')).code, 'invalid-name')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('rename moves a symlink itself without touching its target', async () => {
  const root = workspace()
  try {
    writeFileSync(join(root, 'target.txt'), 'target')
    symlinkSync('target.txt', join(root, 'link.txt'))
    const outcome = await renameEntry(root, join(root, 'link.txt'), 'link2.txt')
    assert.equal(outcome.ok, true)
    assert.equal(lstatSync(join(root, 'link2.txt')).isSymbolicLink(), true)
    assert.equal(readlinkSync(join(root, 'link2.txt')), 'target.txt')
    assert.equal(readFileSync(join(root, 'target.txt'), 'utf8'), 'target')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a case-only rename uses the temporary-name path and keeps the file', async () => {
  const root = workspace()
  try {
    writeFileSync(join(root, 'Readme.md'), 'content')
    const outcome = await renameEntry(root, join(root, 'Readme.md'), 'README.md', { platform: 'darwin' })
    assert.equal(outcome.ok, true, JSON.stringify(outcome))
    assert.equal(readFileSync(join(root, 'README.md'), 'utf8'), 'content')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('permanent delete removes a tree and a symlink without deleting the target', async () => {
  const root = workspace()
  try {
    mkdirSync(join(root, 'tree', 'nested'), { recursive: true })
    writeFileSync(join(root, 'tree', 'a.txt'), 'a')
    writeFileSync(join(root, 'tree', 'nested', 'b.txt'), 'b')
    const targetFile = join(root, 'target.txt')
    writeFileSync(targetFile, 'keep')
    symlinkSync(targetFile, join(root, 'tree', 'link.txt'))
    const outcome = await deleteEntry(root, join(root, 'tree'), { permanent: true })
    assert.equal(outcome.ok, true)
    assert.equal(outcome.method, 'permanent')
    assert.equal(existsSync(join(root, 'tree')), false)
    assert.equal(readFileSync(targetFile, 'utf8'), 'keep')
    assert.ok(Array.isArray(outcome.removedPaths))
    assert.equal((await deleteEntry(root, root, { permanent: true })).code, 'root')
    assert.equal((await deleteEntry(root, join(root, 'missing'), { permanent: true })).code, 'not-found')
    assert.equal((await deleteEntry(root, targetFile, { permanent: true, readOnly: true })).code, 'read-only')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('trash layouts work for macOS and Linux test roots and report unsupported platforms', async () => {
  const root = workspace()
  const home = mkdtempSync(join(tmpdir(), 'fw-home-'))
  try {
    writeFileSync(join(root, 'mac.txt'), 'mac')
    const mac = await trashEntry(join(root, 'mac.txt'), 'darwin', { home })
    assert.equal(mac.ok, false, 'missing .Trash is unavailable')
    mkdirSync(join(home, '.Trash'))
    const mac2 = await trashEntry(join(root, 'mac.txt'), 'darwin', { home })
    assert.equal(mac2.ok, true)
    assert.equal(readFileSync(join(home, '.Trash', 'mac.txt'), 'utf8'), 'mac')
    writeFileSync(join(root, 'linux.txt'), 'linux')
    const xdg = join(home, 'xdg')
    const linux = await trashEntry(join(root, 'linux.txt'), 'linux', { home, xdgDataHome: xdg })
    assert.equal(linux.ok, true)
    assert.equal(readFileSync(join(xdg, 'Trash', 'files', 'linux.txt'), 'utf8'), 'linux')
    const info = readFileSync(join(xdg, 'Trash', 'info', 'linux.txt.trashinfo'), 'utf8')
    assert.match(info, /^\[Trash Info\]\nPath=/)
    assert.match(info, /DeletionDate=\d{4}-\d{2}-\d{2}T/)
    const unsupported = await trashEntry(join(root, 'linux.txt'), 'win32', { home })
    assert.equal(unsupported.ok, false)
    assert.equal(unsupported.code, 'trash-unavailable')
  } finally {
    rmSync(root, { recursive: true, force: true })
    rmSync(home, { recursive: true, force: true })
  }
})

test('delete defaults to trash and never deletes when trash is unavailable', async () => {
  const root = workspace()
  const home = mkdtempSync(join(tmpdir(), 'fw-home-'))
  try {
    writeFileSync(join(root, 'a.txt'), 'a')
    const unavailable = await deleteEntry(root, join(root, 'a.txt'), { platform: 'win32', home })
    assert.equal(unavailable.ok, false)
    assert.equal(unavailable.code, 'trash-unavailable')
    assert.equal(readFileSync(join(root, 'a.txt'), 'utf8'), 'a')
    mkdirSync(join(home, '.Trash'))
    const trashed = await deleteEntry(root, join(root, 'a.txt'), { platform: 'darwin', home })
    assert.equal(trashed.ok, true)
    assert.equal(trashed.method, 'trash')
    assert.equal(existsSync(join(root, 'a.txt')), false)
  } finally {
    rmSync(root, { recursive: true, force: true })
    rmSync(home, { recursive: true, force: true })
  }
})

test('guarded writes use ctx.fs version checks and refuse symlinks/read-only sessions', async () => {
  const root = workspace()
  try {
    writeFileSync(join(root, 'a.txt'), 'old')
    writeFileSync(join(root, 'target.txt'), 'target')
    symlinkSync('target.txt', join(root, 'link.txt'))
    const writes = []
    const fs = {
      async resolve(path) { return { targetKey: path, displayPath: path } },
      async stat() { return { version: 'v1', type: 'file', size: 3 } },
      async writeText(target, content, expected) {
        if (expected?.kind !== 'replaceIfVersion' || expected.version !== 'v1') {
          throw Object.assign(new Error('stale'), { code: 'FS_STALE_VERSION' })
        }
        writes.push({ path: target.displayPath, content })
        return { operation: 'update', version: 'v2', before: 'old', after: content }
      },
    }
    const ctx = {
      get(name) {
        if (name === 'fs') return fs
        return undefined
      },
    }
    const ok = await writeEntry(ctx, root, join(root, 'a.txt'), 'new\r\ntext', 'v1', {})
    assert.equal(ok.ok, true)
    assert.equal(ok.version, 'v2')
    assert.equal(writes[0].content, 'new\r\ntext')
    const stale = await writeEntry(ctx, root, join(root, 'a.txt'), 'new', 'v0', {})
    assert.equal(stale.ok, false)
    assert.equal(stale.code, 'stale')
    const readOnly = await writeEntry(ctx, root, join(root, 'a.txt'), 'new', 'v1', { policy: { mode: 'read-only' } })
    assert.equal(readOnly.code, 'read-only')
    const link = await writeEntry(ctx, root, join(root, 'link.txt'), 'new', 'v1', {})
    assert.equal(link.code, 'not-regular-file')
    const missing = await writeEntry(ctx, root, join(root, 'no.txt'), 'new', 'v1', {})
    assert.equal(missing.code, 'not-found')
    const noFs = await writeEntry({ get() { return undefined } }, root, join(root, 'a.txt'), 'new', 'v1', {})
    assert.equal(noFs.code, 'fs-unavailable')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('create makes files and folders inside the workspace fence without overwriting', async () => {
  const root = workspace()
  const outside = workspace()
  try {
    mkdirSync(join(root, 'sub'))
    const writes = []
    const fs = {
      async resolve(path) { return { targetKey: path, displayPath: path } },
      async writeText(target, content, expected) {
        if (expected?.kind !== 'createIfAbsent') throw Object.assign(new Error('bad intent'), { code: 'FS_IO_ERROR' })
        writes.push({ path: target.displayPath, content })
        return { operation: 'create', version: 'v1', before: null, after: content }
      },
    }
    const ctx = { get(name) { return name === 'fs' ? fs : undefined } }
    const madeFolder = await createEntry(ctx, root, root, 'new-folder', 'directory')
    assert.equal(madeFolder.ok, true)
    assert.equal(lstatSync(join(root, 'new-folder')).isDirectory(), true)
    const madeFile = await createEntry(ctx, root, join(root, 'sub'), 'new.txt', 'file')
    assert.equal(madeFile.ok, true)
    assert.equal(madeFile.path, join(root, 'sub', 'new.txt'))
    assert.equal(writes[0].content, '')
    writeFileSync(join(root, 'sub', 'taken.txt'), 'taken')
    const exists = await createEntry(ctx, root, join(root, 'sub'), 'taken.txt', 'file')
    assert.equal(exists.code, 'exists')
    assert.equal(readFileSync(join(root, 'sub', 'taken.txt'), 'utf8'), 'taken')
    assert.equal((await createEntry(ctx, root, root, 'CON.txt', 'file', { platform: 'win32' })).code, 'reserved')
    assert.equal((await createEntry(ctx, root, root, 'a/b', 'file')).code, 'invalid-name')
    assert.equal((await createEntry(ctx, root, root, 'x', 'file', { readOnly: true })).code, 'read-only')
    writeFileSync(join(root, 'sub', 'plain.txt'), 'x')
    assert.equal((await createEntry(ctx, root, join(root, 'sub', 'plain.txt'), 'x', 'file')).code, 'not-directory')
    assert.equal((await createEntry(ctx, root, join(root, 'missing'), 'x', 'directory')).code, 'not-found')
    assert.equal((await createEntry(ctx, root, outside, 'x', 'directory')).code, 'outside')
    symlinkSync(outside, join(root, 'escape'))
    assert.equal((await createEntry(ctx, root, join(root, 'escape'), 'x', 'directory')).code, 'outside')
    assert.equal(existsSync(join(outside, 'x')), false)
    const noFs = await createEntry({ get() { return undefined } }, root, root, 'y.txt', 'file')
    assert.equal(noFs.code, 'fs-unavailable')
  } finally {
    rmSync(root, { recursive: true, force: true })
    rmSync(outside, { recursive: true, force: true })
  }
})

test('the route validates method/action and answers rename outcomes', async () => {
  const root = workspace()
  try {
    writeFileSync(join(root, 'old.txt'), 'x')
    const policy = { mode: 'workspace-write', workspaceRoot: root }
    const ctx = {
      get(name) {
        if (name === 'sessions') return { get: id => (id === 's1' ? { header: { cwd: root } } : undefined) }
        if (name === 'sandboxPolicy') return { resolve: () => policy }
        return undefined
      },
    }
    const route = createFilesRoute(ctx)
    const badMethod = { method: 'GET' }
    const badRes = { status: 0, writeHead(status) { this.status = status }, end(value) { this.body = value } }
    await route(badMethod, badRes)
    assert.equal(badRes.status, 405)
    const invalid = httpFixture({ action: 'explode', sessionId: 's1', path: join(root, 'old.txt') })
    await route(invalid.req, invalid.res)
    assert.equal(invalid.res.status, 400)
    assert.equal(JSON.parse(invalid.res.body).code, 'invalid-action')
    const unknown = httpFixture({ action: 'rename', sessionId: 'nope', path: join(root, 'old.txt'), name: 'x' })
    await route(unknown.req, unknown.res)
    assert.equal(unknown.res.status, 400)
    const rename = httpFixture({ action: 'rename', sessionId: 's1', path: join(root, 'old.txt'), name: 'new.txt' })
    await route(rename.req, rename.res)
    assert.equal(rename.res.status, 200)
    const payload = JSON.parse(rename.res.body)
    assert.equal(payload.ok, true)
    assert.equal(readFileSync(join(root, 'new.txt'), 'utf8'), 'x')
    const escaped = httpFixture({ action: 'rename', sessionId: 's1', path: '/etc/hosts', name: 'x' })
    await route(escaped.req, escaped.res)
    const escapedPayload = JSON.parse(escaped.res.body)
    assert.equal(escapedPayload.ok, false)
    assert.equal(escapedPayload.code, 'outside')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
