/**
 * The stdio provider derives the `didOpen` language id when the Host request
 * carries none: some servers (typescript-language-server) answer definition
 * queries against a degraded document otherwise.
 */
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PassThrough } from 'node:stream'
import { test } from 'node:test'
import { createStdioProvider, languageIdFor } from '../host/stdio-provider.js'

const MAP = { '.ts': 'typescript', '.tsx': 'typescriptreact', '.js': 'javascript', '.jsx': 'javascriptreact', '.php': 'php' }

test('languageIdFor maps extensions case-insensitively', () => {
  assert.equal(languageIdFor(MAP, '/tmp/a.ts'), 'typescript')
  assert.equal(languageIdFor(MAP, '/tmp/a.TS'), 'typescript')
  assert.equal(languageIdFor(MAP, '/tmp/a.jsx'), 'javascriptreact')
  assert.equal(languageIdFor(MAP, '/tmp/a.php'), 'php')
})

test('languageIdFor returns undefined for unknown or malformed input', () => {
  assert.equal(languageIdFor(MAP, '/tmp/a.unknown'), undefined)
  assert.equal(languageIdFor(MAP, '/tmp/no-extension'), undefined)
  assert.equal(languageIdFor(undefined, '/tmp/a.ts'), undefined)
  assert.equal(languageIdFor(MAP, undefined), undefined)
})

/**
 * Fake language server child: frames decode into a request callback, and
 * `send` writes one framed response back on stdout.
 */
function fakeChild(onMessage) {
  const child = new EventEmitter()
  child.stdout = new PassThrough()
  child.stderr = new PassThrough()
  child.stdin = new PassThrough()
  child.kill = () => {}
  let buffer = ''
  child.stdin.on('data', chunk => {
    buffer += String(chunk)
    for (;;) {
      const headerEnd = buffer.indexOf('\r\n\r\n')
      if (headerEnd < 0) return
      const match = buffer.slice(0, headerEnd).match(/Content-Length: (\d+)/i)
      if (match === null) { buffer = buffer.slice(headerEnd + 4); continue }
      const length = Number(match[1])
      if (buffer.length < headerEnd + 4 + length) return
      const message = JSON.parse(buffer.slice(headerEnd + 4, headerEnd + 4 + length))
      buffer = buffer.slice(headerEnd + 4 + length)
      onMessage(message)
    }
  })
  const send = message => {
    const body = JSON.stringify(message)
    child.stdout.write(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`)
  }
  return { child, send }
}

test('the first definition retries the "content modified" warm-up answer', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-provider-'))
  const file = join(root, 'a.rs')
  try {
    writeFileSync(file, 'fn main() { greet(); }\n')
    const definitionRequests = []
    let responder
    const fake = fakeChild(message => {
      if (message.method === 'initialize') {
        fake.send({ jsonrpc: '2.0', id: message.id, result: { capabilities: {} } })
        return
      }
      if (message.method === 'textDocument/definition') {
        definitionRequests.push(message)
        responder(definitionRequests.length, message.id)
      }
    })
    responder = (attempt, id) => {
      if (attempt === 1) {
        fake.send({ jsonrpc: '2.0', id, error: { code: -32801, message: 'content modified' } })
        return
      }
      fake.send({
        jsonrpc: '2.0',
        id,
        result: [{ uri: 'file://' + file, range: { start: { line: 0, character: 0 }, end: { line: 0, character: 3 } } }],
      })
    }
    const provider = createStdioProvider(
      { id: 'fake-rust', extensionToLanguage: { '.rs': 'rust' }, command: 'fake', args: [] },
      { spawn: () => fake.child },
    )
    try {
      const locations = await provider.query({
        operation: 'goToDefinition',
        filePath: file,
        workspaceRoot: root,
        position: { line: 0, character: 13 },
      })
      assert.equal(locations.locations.length, 1)
      assert.equal(locations.locations[0].uri, 'file://' + file)
      assert.equal(definitionRequests.length, 2)
    } finally {
      provider.dispose()
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a real protocol error is not retried as warm-up', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-provider-'))
  const file = join(root, 'a.rs')
  try {
    writeFileSync(file, 'fn main() {}\n')
    let definitionCount = 0
    const fake = fakeChild(message => {
      if (message.method === 'initialize') {
        fake.send({ jsonrpc: '2.0', id: message.id, result: { capabilities: {} } })
        return
      }
      if (message.method === 'textDocument/definition') {
        definitionCount += 1
        fake.send({ jsonrpc: '2.0', id: message.id, error: { code: -32603, message: 'internal error' } })
      }
    })
    const provider = createStdioProvider(
      { id: 'fake-rust', extensionToLanguage: { '.rs': 'rust' }, command: 'fake', args: [] },
      { spawn: () => fake.child },
    )
    try {
      await assert.rejects(provider.query({
        operation: 'goToDefinition',
        filePath: file,
        workspaceRoot: root,
        position: { line: 0, character: 0 },
      }), /-32603/)
      assert.equal(definitionCount, 1)
    } finally {
      provider.dispose()
    }
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
