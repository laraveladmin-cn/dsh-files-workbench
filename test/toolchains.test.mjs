/**
 * Toolchain bootstrap tests: platform mapping and the install/skip branches with
 * injected download/run collaborators, so no network or home-directory writes.
 */
import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { test } from 'node:test'
import {
  bootstrapCsharp,
  bootstrapGo,
  CSHARP_LS_VERSION,
  bootstrapRust,
  bootstrapToolchain,
  goReleaseSuffix,
  rustTarget,
} from '../host/toolchains.js'

test('platform tables map the supported OS/arch pairs', () => {
  assert.equal(goReleaseSuffix('darwin', 'arm64'), 'darwin-arm64')
  assert.equal(goReleaseSuffix('darwin', 'x64'), 'darwin-amd64')
  assert.equal(goReleaseSuffix('linux', 'x64'), 'linux-amd64')
  assert.equal(goReleaseSuffix('win32', 'x64'), undefined)
  assert.equal(rustTarget('darwin', 'arm64'), 'aarch64-apple-darwin')
  assert.equal(rustTarget('linux', 'arm64'), 'aarch64-unknown-linux-gnu')
  assert.equal(rustTarget('win32', 'x64'), undefined)
})

test('Go bootstrap reuses an existing toolchain and writes a wrapper', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-boot-'))
  try {
    const outcome = await bootstrapGo({
      env: { HOME: root, PATH: '' },
      dshRoot: root,
      platform: 'darwin',
      arch: 'arm64',
      deps: {
        findGo: () => '/opt/fake/go/bin/go',
        findGopls: () => '/opt/fake/gopls',
        run: async () => ({ ok: true, output: '' }),
        downloadTo: async () => ({}),
        fetchResource: async () => [],
      },
    })
    assert.equal(outcome.ok, true)
    assert.ok(existsSync(outcome.command))
    const wrapper = readFileSync(outcome.command, 'utf8')
    assert.ok(wrapper.includes('exec "/opt/fake/gopls"'))
    assert.ok(wrapper.includes('export PATH="/opt/fake/go/bin:'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('Go bootstrap installs gopls through the toolchain when missing', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-boot-'))
  try {
    const commands = []
    const outcome = await bootstrapGo({
      env: { HOME: root, PATH: '' },
      dshRoot: root,
      platform: 'darwin',
      arch: 'arm64',
      deps: {
        findGo: () => '/opt/fake/go/bin/go',
        findGopls: () => undefined,
        run: async (command, args) => { commands.push({ command, args }); return { ok: true, output: 'installed' } },
        downloadTo: async () => ({}),
        fetchResource: async () => [],
      },
    })
    assert.equal(outcome.ok, true)
    assert.equal(commands.length, 1)
    assert.equal(commands[0].command, '/opt/fake/go/bin/go')
    assert.deepEqual(commands[0].args.slice(0, 1), ['install'])
    assert.ok(commands[0].args[1].startsWith('golang.org/x/tools/gopls@'))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('Rust bootstrap downloads rustup, adds the component, and writes a wrapper', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-boot-'))
  try {
    const commands = []
    const downloads = []
    const outcome = await bootstrapRust({
      env: { HOME: root, PATH: '' },
      dshRoot: root,
      platform: 'darwin',
      arch: 'arm64',
      deps: {
        findRustAnalyzer: () => undefined,
        downloadTo: async (url, destination) => { downloads.push(destination); writeFileSync(destination, ''); return {} },
        fetchResource: async () => '',
        run: async (command, args, options) => { commands.push({ command, args, options }); return { ok: true, output: 'ok' } },
      },
    })
    assert.equal(outcome.ok, true)
    assert.ok(existsSync(outcome.command))
    const wrapper = readFileSync(outcome.command, 'utf8')
    assert.ok(wrapper.includes('CARGO_HOME='))
    assert.ok(wrapper.includes('exec "'))
    assert.ok(commands.some(entry => entry.args.includes('component')))
    /* rustup dispatches on argv[0]: the installer must be named rustup-init, or
     * it refuses with `unknown proxy name`. */
    assert.equal(downloads.length, 1)
    assert.equal(basename(downloads[0]), 'rustup-init')
    assert.equal(basename(commands[0].command), 'rustup-init')
    assert.ok(commands[0].options.env.CARGO_HOME.startsWith(root))
    assert.ok(commands[0].options.env.RUSTUP_HOME.startsWith(root))
    /* rust-src is what makes `std` definitions resolvable. */
    assert.ok(commands.some(entry => entry.args.includes('rust-src')))
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('C# bootstrap installs .NET and csharp-ls with a scoped CLI home', async () => {
  const root = mkdtempSync(join(tmpdir(), 'fw-boot-'))
  try {
    const commands = []
    const outcome = await bootstrapCsharp({
      env: { HOME: root, PATH: '' },
      dshRoot: root,
      platform: 'darwin',
      deps: {
        findCsharpLs: () => undefined,
        downloadTo: async (url, destination) => { writeFileSync(destination, ''); return {} },
        fetchResource: async () => '',
        run: async (command, args, options) => { commands.push({ command, args, options }); return { ok: true, output: 'ok' } },
      },
    })
    assert.equal(outcome.ok, true)
    assert.ok(existsSync(outcome.command))
    const wrapper = readFileSync(outcome.command, 'utf8')
    assert.ok(wrapper.includes('DOTNET_ROOT='))
    assert.ok(wrapper.includes('exec "'))
    const installer = commands[0]
    assert.equal(installer.command, 'bash')
    assert.ok(/dsh-fw-dotnet-install-\d+\.sh$/.test(installer.args[0]))
    const toolInstall = commands.find(entry => entry.args.includes('tool'))
    assert.ok(toolInstall !== undefined)
    /* The pinned tool version must ship a net8.0 package; latest csharp-ls
     * targets net11 and fails on the .NET 8 SDK. */
    assert.ok(toolInstall.args.includes('--version'))
    assert.ok(toolInstall.args.includes(CSHARP_LS_VERSION))
    /* dotnet writes first-run state to ~/.dotnet and restores into ~/.nuget:
     * both must stay inside DSH's directory, not the user's home. */
    assert.ok(toolInstall.options.env.DOTNET_CLI_HOME.startsWith(root))
    assert.ok(toolInstall.options.env.NUGET_PACKAGES.startsWith(root))
    assert.ok(toolInstall.options.env.DOTNET_ROOT.startsWith(root))
    assert.equal(toolInstall.options.env.DOTNET_CLI_TELEMETRY_OPTOUT, '1')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a language without an automatic toolchain reports unsupported', async () => {
  const outcome = await bootstrapToolchain('ruby', { env: { HOME: '/tmp' }, dshRoot: '/tmp' })
  assert.equal(outcome.ok, false)
  assert.equal(outcome.code, 'unsupported-toolchain')
})
