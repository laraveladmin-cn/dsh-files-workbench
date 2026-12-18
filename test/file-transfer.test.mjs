/**
 * DOC-26 controlled transfer tests: recursive copies without following
 * symlinks, Finder-like conflict names, internal moves and tab path data,
 * root/outside fences, external copy-only semantics, partial batches, limits
 * with cleanup and route dispatch.
 */
import assert from 'node:assert/strict'
import {
  existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync,
  rmSync, symlinkSync, writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { transferEntries } from '../host/file-transfer.js'
import { createFilesRoute } from '../host/files.js'

function tempDir(prefix = 'fw-transfer-') {
  return mkdtempSync(join(tmpdir(), prefix))
}

async function withRoot(fn) {
  const root = tempDir()
  try {
    return await fn(root)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

test('copy duplicates files, hidden entries, empty directories and symlinks without following links', async () => {
  await withRoot(async root => {
    const outside = tempDir('fw-transfer-outside-')
    try {
      const target = join(root, 'out')
      mkdirSync(target)
      const source = join(root, 'bundle')
      mkdirSync(join(source, 'nested', 'empty'), { recursive: true })
      writeFileSync(join(source, 'a.txt'), 'alpha')
      writeFileSync(join(source, '.hidden'), 'hidden')
      writeFileSync(join(source, 'nested', 'b.txt'), 'beta')
      writeFileSync(join(outside, 'secret.txt'), 'outside')
      symlinkSync(join(outside, 'secret.txt'), join(source, 'escape-link'))

      const first = await transferEntries(root, target, [source], { mode: 'copy' })
      assert.equal(first.ok, true, JSON.stringify(first))
      assert.equal(first.operation, 'transfer')
      assert.equal(first.completed, 1)
      assert.equal(first.items[0].action, 'copy')
      assert.equal(first.items[0].path, join(target, 'bundle'))
      assert.equal(first.items[0].renamed, false)
      assert.equal(readFileSync(join(target, 'bundle', 'a.txt'), 'utf8'), 'alpha')
      assert.equal(readFileSync(join(target, 'bundle', '.hidden'), 'utf8'), 'hidden')
      assert.equal(existsSync(join(target, 'bundle', 'nested', 'empty')), true)
      assert.equal(lstatSync(join(target, 'bundle', 'nested', 'empty')).isDirectory(), true)
      assert.equal(lstatSync(join(target, 'bundle', 'escape-link')).isSymbolicLink(), true)
      assert.equal(readlinkSync(join(target, 'bundle', 'escape-link')), join(outside, 'secret.txt'))
      assert.equal(readFileSync(join(outside, 'secret.txt'), 'utf8'), 'outside')

      const again = await transferEntries(root, target, [source], { mode: 'copy' })
      assert.equal(again.ok, true, JSON.stringify(again))
      assert.equal(again.items[0].path, join(target, 'bundle 2'))
      assert.equal(again.items[0].renamed, true)
      assert.equal(readFileSync(join(target, 'bundle 2', 'a.txt'), 'utf8'), 'alpha')
      assert.equal(existsSync(join(target, 'bundle', 'a.txt')), true)
    } finally {
      rmSync(outside, { recursive: true, force: true })
    }
  })
})

test('copy conflict names preserve the final extension and dotfiles keep their whole name', async () => {
  await withRoot(async root => {
    const target = join(root, 'out')
    mkdirSync(target)
    writeFileSync(join(root, 'a.tar.gz'), 'one')
    writeFileSync(join(root, '.env'), 'env')
    writeFileSync(join(target, 'a.tar.gz'), 'taken')
    writeFileSync(join(target, '.env'), 'taken')
    const result = await transferEntries(root, target, [join(root, 'a.tar.gz'), join(root, '.env')], { mode: 'copy' })
    assert.equal(result.ok, true, JSON.stringify(result))
    assert.deepEqual(result.items.map(item => item.name), ['a.tar 2.gz', '.env 2'])
    assert.equal(readFileSync(join(target, 'a.tar.gz'), 'utf8'), 'taken')
    assert.equal(readFileSync(join(target, 'a.tar 2.gz'), 'utf8'), 'one')
    assert.equal(readFileSync(join(target, '.env 2'), 'utf8'), 'env')
  })
})

test('external sources are copied but never moved, and symlinks are copied as links', async () => {
  await withRoot(async root => {
    const outside = tempDir('fw-transfer-outside-')
    try {
      const target = join(root, 'inbox')
      mkdirSync(target)
      const externalFile = join(outside, 'note.txt')
      writeFileSync(externalFile, 'external')
      const externalLink = join(outside, 'link.txt')
      symlinkSync(externalFile, externalLink)
      const copied = await transferEntries(root, target, [externalFile, externalLink], { mode: 'copy' })
      assert.equal(copied.ok, true, JSON.stringify(copied))
      assert.equal(readFileSync(join(target, 'note.txt'), 'utf8'), 'external')
      assert.equal(lstatSync(join(target, 'link.txt')).isSymbolicLink(), true)
      assert.equal(readlinkSync(join(target, 'link.txt')), externalFile)
      assert.equal(readFileSync(externalFile, 'utf8'), 'external')

      const moved = await transferEntries(root, target, [externalFile], { mode: 'move' })
      assert.equal(moved.ok, false)
      assert.equal(moved.items[0].code, 'source-outside')
      assert.equal(existsSync(externalFile), true)
      assert.equal(existsSync(join(target, 'note 2.txt')), false)
    } finally {
      rmSync(outside, { recursive: true, force: true })
    }
  })
})

test('internal moves rename files and directories, auto-number conflicts and skip same-directory pastes', async () => {
  await withRoot(async root => {
    const target = join(root, 'dest')
    mkdirSync(target)
    writeFileSync(join(root, 'a.txt'), 'one')
    mkdirSync(join(root, 'tree', 'nested'), { recursive: true })
    writeFileSync(join(root, 'tree', 'nested', 'x.txt'), 'x')

    const first = await transferEntries(root, target, [join(root, 'a.txt')], { mode: 'move' })
    assert.equal(first.ok, true, JSON.stringify(first))
    assert.equal(first.items[0].action, 'move')
    assert.equal(first.items[0].path, join(target, 'a.txt'))
    assert.equal(existsSync(join(root, 'a.txt')), false)
    assert.equal(readFileSync(join(target, 'a.txt'), 'utf8'), 'one')

    writeFileSync(join(root, 'a.txt'), 'two')
    const second = await transferEntries(root, target, [join(root, 'a.txt')], { mode: 'move' })
    assert.equal(second.ok, true, JSON.stringify(second))
    assert.equal(second.items[0].name, 'a 2.txt')
    assert.equal(readFileSync(join(target, 'a 2.txt'), 'utf8'), 'two')
    assert.equal(readFileSync(join(target, 'a.txt'), 'utf8'), 'one')

    const dirMove = await transferEntries(root, target, [join(root, 'tree')], { mode: 'move' })
    assert.equal(dirMove.ok, true, JSON.stringify(dirMove))
    assert.equal(readFileSync(join(target, 'tree', 'nested', 'x.txt'), 'utf8'), 'x')
    assert.equal(existsSync(join(root, 'tree')), false)

    const noop = await transferEntries(root, target, [join(target, 'a.txt')], { mode: 'move' })
    assert.equal(noop.ok, true)
    assert.equal(noop.skipped, 1)
    assert.equal(noop.items[0].action, 'skip')
    assert.equal(noop.items[0].code, 'same-directory')
    assert.equal(existsSync(join(target, 'a.txt')), true)
    assert.equal(existsSync(join(target, 'a 3.txt')), false)
  })
})

test('fences refuse roots, outside targets, into-self copies and symlinked escapes', async () => {
  await withRoot(async root => {
    const outside = tempDir('fw-transfer-outside-')
    try {
      writeFileSync(join(root, 'a.txt'), 'a')
      mkdirSync(join(root, 'folder', 'nested'), { recursive: true })
      writeFileSync(join(outside, 'x.txt'), 'x')
      const outsideLink = join(root, 'escape')
      symlinkSync(outside, outsideLink)

      const rootSource = await transferEntries(root, root, [root], { mode: 'copy' })
      assert.equal(rootSource.ok, false)
      assert.equal(rootSource.items[0].code, 'root')

      const intoSelf = await transferEntries(root, join(root, 'folder', 'nested'), [join(root, 'folder')], { mode: 'copy' })
      assert.equal(intoSelf.ok, false)
      assert.equal(intoSelf.items[0].code, 'into-self')
      assert.equal(existsSync(join(root, 'folder', 'nested', 'folder')), false)

      const outTarget = await transferEntries(root, outside, [join(root, 'a.txt')], { mode: 'copy' })
      assert.equal(outTarget.ok, false)
      assert.equal(outTarget.code, 'outside')
      assert.equal(existsSync(join(outside, 'a.txt')), false)

      const escapeTarget = await transferEntries(root, outsideLink, [join(root, 'a.txt')], { mode: 'copy' })
      assert.equal(escapeTarget.ok, false)
      assert.equal(escapeTarget.code, 'outside')
      assert.equal(existsSync(join(outside, 'a.txt')), false)

      const readonly = await transferEntries(root, root, [join(root, 'a.txt')], { mode: 'copy', readOnly: true })
      assert.deepEqual(readonly, { ok: false, code: 'read-only' })

      const fileTarget = await transferEntries(root, join(root, 'a.txt'), [join(root, 'a.txt')], { mode: 'copy' })
      assert.equal(fileTarget.code, 'not-directory')
      const relative = await transferEntries(root, 'relative', [join(root, 'a.txt')], { mode: 'copy' })
      assert.equal(relative.code, 'invalid-path')
      const noMode = await transferEntries(root, root, [join(root, 'a.txt')], {})
      assert.equal(noMode.code, 'invalid-arguments')
    } finally {
      rmSync(outside, { recursive: true, force: true })
    }
  })
})

test('batches report per-item results honestly and duplicate sources are skipped', async () => {
  await withRoot(async root => {
    writeFileSync(join(root, 'a.txt'), 'a')
    writeFileSync(join(root, 'b.txt'), 'b')
    const result = await transferEntries(root, root, [join(root, 'a.txt'), root, join(root, 'missing.txt'), join(root, 'b.txt'), join(root, 'a.txt')], { mode: 'copy' })
    assert.equal(result.ok, false)
    assert.equal(result.completed, 2)
    assert.equal(result.failed, 2)
    assert.equal(result.skipped, 1)
    assert.deepEqual(result.items.map(item => item.ok), [true, false, false, true, true])
    assert.equal(result.items[1].code, 'root')
    assert.equal(result.items[2].code, 'not-found')
    assert.equal(result.items[4].code, 'duplicate')
    assert.equal(existsSync(join(root, 'a 2.txt')), true)
    assert.equal(existsSync(join(root, 'b 2.txt')), true)
  })
})

test('entry and depth limits fail the item and clean up its incomplete destination', async () => {
  await withRoot(async root => {
    const target = join(root, 'out')
    mkdirSync(target)
    mkdirSync(join(root, 'big', 'more'), { recursive: true })
    writeFileSync(join(root, 'big', 'a.txt'), 'a')
    writeFileSync(join(root, 'big', 'more', 'b.txt'), 'b')
    const limited = await transferEntries(root, target, [join(root, 'big')], { mode: 'copy', maxEntries: 1 })
    assert.equal(limited.ok, false)
    assert.equal(limited.items[0].code, 'too-many')
    assert.equal(limited.items[0].cleanupFailed, undefined)
    assert.equal(existsSync(join(target, 'big')), false)
    const shallow = await transferEntries(root, target, [join(root, 'big')], { mode: 'copy', maxDepth: 1 })
    assert.equal(shallow.ok, false)
    assert.equal(shallow.items[0].code, 'too-deep')
    assert.equal(existsSync(join(target, 'big')), false)
  })
})

function httpFixture(payload) {
  const handlers = new Map()
  const body = JSON.stringify(payload)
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

test('the existing files route dispatches transfer and keeps read-only sessions closed', async () => {
  await withRoot(async root => {
    const target = join(root, 'dest')
    mkdirSync(target)
    writeFileSync(join(root, 'a.txt'), 'payload')
    let readOnly = false
    const ctx = {
      sessions: { get: id => id === 's1' ? { header: { cwd: root } } : undefined },
      sandboxPolicy: { resolve: () => ({ workspaceRoot: root, mode: readOnly ? 'read-only' : 'workspace-write' }) },
      logger: { warn: () => {} },
    }
    const route = createFilesRoute(ctx)
    const ok = httpFixture({ action: 'transfer', sessionId: 's1', path: target, mode: 'copy', sources: [join(root, 'a.txt')] })
    await route(ok.req, ok.res)
    assert.equal(ok.res.status, 200)
    const okBody = JSON.parse(ok.res.body)
    assert.equal(okBody.ok, true, ok.res.body)
    assert.equal(readFileSync(join(target, 'a.txt'), 'utf8'), 'payload')

    writeFileSync(join(root, 'b.txt'), 'blocked')
    readOnly = true
    const denied = httpFixture({ action: 'transfer', sessionId: 's1', path: target, mode: 'copy', sources: [join(root, 'b.txt')] })
    await route(denied.req, denied.res)
    assert.equal(JSON.parse(denied.res.body).code, 'read-only')
    assert.equal(existsSync(join(target, 'b.txt')), false)
  })
})
