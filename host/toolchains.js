/**
 * One-click toolchain bootstrap for system language servers.
 *
 * npm servers only need a package. gopls / rust-analyzer / csharp-ls need a
 * toolchain that may be absent; when the reader presses the install button this
 * module downloads the official toolchain into DSH's own directory, verifies
 * published checksums where available, installs the server, and writes a small
 * wrapper that pins the environment at launch time. No sudo, no system-wide
 * changes, nothing under the repository.
 */
import { createHash } from 'node:crypto'
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import { spawn } from 'node:child_process'

/** Official Go release used when no compatible Go is present. Pinned because
 * newer gopls releases require a newer toolchain than many machines have. */
const GO_VERSION = '1.23.6'
/** gopls version compatible with the pinned Go toolchain. */
export const GOPLS_VERSION = 'v0.18.1'
/** Cheapest profile/component set for a language server. */
const RUSTUP_PROFILE = 'minimal'
/** csharp-ls version carrying a net8.0 tool package. Newer releases target
 * net9/net11; installing those with the .NET 8 SDK fails with the misleading
 * `DotnetToolSettings.xml not found` error, so the bootstrap pins this pair. */
export const CSHARP_LS_VERSION = '0.14.0'

/**
 * Map platform/arch to the Go release file suffix.
 * @param platform - `process.platform`.
 * @param arch - `process.arch`.
 * @returns file suffix, or undefined when unsupported.
 */
export function goReleaseSuffix(platform, arch) {
  const table = {
    'darwin-arm64': 'darwin-arm64',
    'darwin-x64': 'darwin-amd64',
    'linux-arm64': 'linux-arm64',
    'linux-x64': 'linux-amd64',
  }
  return table[`${platform}-${arch}`]
}

/**
 * Map platform/arch to the rustup release target.
 * @param platform - `process.platform`.
 * @param arch - `process.arch`.
 * @returns target triple, or undefined when unsupported.
 */
export function rustTarget(platform, arch) {
  const table = {
    'darwin-arm64': 'aarch64-apple-darwin',
    'darwin-x64': 'x86_64-apple-darwin',
    'linux-arm64': 'aarch64-unknown-linux-gnu',
    'linux-x64': 'x86_64-unknown-linux-gnu',
  }
  return table[`${platform}-${arch}`]
}

/**
 * Resolve the `go` executable from PATH or the usual install locations.
 * @param env - process environment.
 * @param dshRoot - DSH home (`~/.dsh`).
 * @returns absolute path, or undefined.
 */
export function findGo(env = process.env, dshRoot = '') {
  const names = ['go']
  const explicit = []
  for (const dir of String(env.PATH ?? '').split(delimiter)) {
    if (dir === '') continue
    for (const name of names) explicit.push(join(dir, name))
  }
  const home = env.HOME || homedir()
  explicit.push(join(home, '.local', 'go', 'bin', 'go'), '/usr/local/go/bin/go', '/opt/homebrew/bin/go')
  if (dshRoot !== '') explicit.push(join(dshRoot, 'toolchains', 'go', 'bin', 'go'))
  return explicit.find(path => existsSync(path))
}

/**
 * Resolve gopls from the plugin-managed install, user Go bin, or PATH.
 * @param env - process environment.
 * @param dshRoot - DSH home.
 * @returns absolute path, or undefined.
 */
export function findGopls(env = process.env, dshRoot = '') {
  const home = env.HOME || homedir()
  const candidates = [
    ...(dshRoot === '' ? [] : [join(dshRoot, 'toolchains', 'go-path', 'bin', 'gopls')]),
    join(home, 'go', 'bin', 'gopls'),
    join(home, '.local', 'go', 'bin', 'gopls'),
  ]
  for (const dir of String(env.PATH ?? '').split(delimiter)) {
    if (dir !== '') candidates.push(join(dir, 'gopls'))
  }
  return candidates.find(path => existsSync(path))
}

/**
 * Resolve rust-analyzer from cargo, DSH toolchains, or PATH.
 * @param env - process environment.
 * @param dshRoot - DSH home.
 * @returns absolute path, or undefined.
 */
export function findRustAnalyzer(env = process.env, dshRoot = '') {
  const home = env.HOME || homedir()
  const candidates = [
    join(home, '.cargo', 'bin', 'rust-analyzer'),
    ...(dshRoot === '' ? [] : [join(dshRoot, 'toolchains', 'cargo', 'bin', 'rust-analyzer')]),
  ]
  for (const dir of String(env.PATH ?? '').split(delimiter)) {
    if (dir !== '') candidates.push(join(dir, 'rust-analyzer'))
  }
  return candidates.find(path => existsSync(path))
}

/**
 * Resolve csharp-ls from dotnet tools or PATH.
 * @param env - process environment.
 * @param dshRoot - DSH home.
 * @returns absolute path, or undefined.
 */
export function findCsharpLs(env = process.env, dshRoot = '') {
  const home = env.HOME || homedir()
  const candidates = [
    join(home, '.dotnet', 'tools', 'csharp-ls'),
    ...(dshRoot === '' ? [] : [join(dshRoot, 'toolchains', 'dotnet-tools', 'csharp-ls')]),
  ]
  for (const dir of String(env.PATH ?? '').split(delimiter)) {
    if (dir !== '') candidates.push(join(dir, 'csharp-ls'))
  }
  return candidates.find(path => existsSync(path))
}

/**
 * Download one URL to a file.
 * @param url - remote URL.
 * @param destination - absolute file path.
 * @returns response metadata.
 */
async function downloadTo(url, destination) {
  const response = await fetch(url, { redirect: 'follow' })
  if (response.ok !== true) throw new Error(`${url}: HTTP ${response.status}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  mkdirSync(dirname(destination), { recursive: true })
  writeFileSync(destination, bytes)
  return { url, size: bytes.length }
}

/**
 * Fetch one URL as text or JSON.
 * @param url - remote URL.
 * @returns parsed JSON when possible, otherwise text.
 */
async function fetchResource(url) {
  const response = await fetch(url, { redirect: 'follow' })
  if (response.ok !== true) throw new Error(`${url}: HTTP ${response.status}`)
  const text = await response.text()
  try {
    return JSON.parse(text)
  } catch (_error) {
    return text
  }
}

/**
 * SHA-256 of one local file.
 * @param path - absolute file path.
 * @returns lowercase hex digest.
 */
function sha256File(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

/**
 * Run one command and capture output.
 * @param command - executable.
 * @param args - argv.
 * @param options - `{ env, cwd?, timeoutMs? }`.
 * @returns `{ ok, output }`.
 */
function run(command, args, options = {}) {
  return new Promise(resolve => {
    let output = ''
    let settled = false
    const finish = result => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(result)
    }
    const child = spawn(command, args, {
      env: options.env ?? process.env,
      cwd: options.cwd,
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: false,
    })
    const timer = setTimeout(() => {
      try { child.kill('SIGKILL') } catch (_error) { /* gone */ }
      finish({ ok: false, output: output + '\n[timed out]' })
    }, options.timeoutMs ?? 900000)
    child.stdout?.on('data', chunk => { output = (output + String(chunk)).slice(-6000) })
    child.stderr?.on('data', chunk => { output = (output + String(chunk)).slice(-6000) })
    child.on('error', error => finish({ ok: false, output: output + '\n' + String(error?.message ?? error) }))
    child.on('exit', code => finish({ ok: code === 0, output }))
  })
}

/**
 * Write an executable wrapper script.
 * @param path - absolute wrapper path.
 * @param lines - shell body lines (before exec).
 * @param execLine - final exec line.
 * @returns wrapper path.
 */
function writeWrapper(path, lines, execLine) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, ['#!/bin/sh', '# Generated by dsh-files-workbench.', ...lines, execLine, ''].join('\n'))
  chmodSync(path, 0o755)
  return path
}

/**
 * Bootstrap Go + gopls into DSH's own directory when missing.
 * @param options - `{ env, dshRoot, platform, arch, deps }`.
 * @returns `{ ok, command, output, message? }`.
 */
export async function bootstrapGo(options) {
  const env = options.env ?? process.env
  const dshRoot = options.dshRoot
  const deps = { downloadTo, fetchResource, run, findGo, findGopls, ...(options.deps ?? {}) }
  const suffix = goReleaseSuffix(options.platform ?? process.platform, options.arch ?? process.arch)
  if (suffix === undefined) return { ok: false, code: 'unsupported-platform', message: 'Go bootstrap supports macOS/Linux only' }
  const toolchains = join(dshRoot, 'toolchains')
  const wrapper = join(toolchains, 'bin', 'gopls-dsh')
  let go = deps.findGo(env, dshRoot)
  let gopls = deps.findGopls(env, dshRoot)
  let output = ''
  if (go === undefined) {
    const metadata = await deps.fetchResource('https://go.dev/dl/?mode=json')
    const release = Array.isArray(metadata) ? metadata.find(item => item.version === `go${GO_VERSION}`) : undefined
    const file = release?.files?.find(item => item.filename === `go${GO_VERSION}.${suffix}.tar.gz` && item.kind === 'archive')
    if (file === undefined || typeof file.sha256 !== 'string') {
      return { ok: false, code: 'download-failed', message: `Go ${GO_VERSION} archive not found for ${suffix}` }
    }
    const archive = join('/tmp', `dsh-fw-go-${Date.now()}.tar.gz`)
    try {
      await deps.downloadTo(`https://go.dev/dl/${file.filename}`, archive)
      if (sha256File(archive) !== file.sha256) {
        return { ok: false, code: 'checksum-failed', message: 'Go archive checksum mismatch' }
      }
      rmSync(join(toolchains, 'go'), { recursive: true, force: true })
      const extract = await deps.run('tar', ['-xzf', archive, '-C', toolchains], { env, timeoutMs: 180000 })
      output += extract.output
      if (extract.ok !== true) return { ok: false, code: 'extract-failed', message: extract.output }
      go = join(toolchains, 'go', 'bin', 'go')
    } finally {
      rmSync(archive, { force: true })
    }
  }
  const goPath = join(toolchains, 'go-path')
  if (gopls === undefined) {
    const result = await deps.run(go, ['install', `golang.org/x/tools/gopls@${GOPLS_VERSION}`], {
      env: {
        ...env,
        PATH: `${dirname(go)}${delimiter}${dshRoot}/toolchains/bin${delimiter}${env.PATH ?? ''}`,
        GOPATH: goPath,
        GOBIN: join(goPath, 'bin'),
        GOMODCACHE: join(toolchains, 'go-mod'),
        GOCACHE: join(toolchains, 'go-cache'),
        GOPROXY: 'https://goproxy.cn,https://proxy.golang.org,direct',
      },
      timeoutMs: 900000,
    })
    output += result.output
    if (result.ok !== true) return { ok: false, code: 'server-install-failed', message: result.output }
    gopls = join(goPath, 'bin', 'gopls')
  }
  writeWrapper(wrapper, [
    `export PATH="${dirname(go)}:\$PATH"`,
    `export GOPATH="${goPath}"`,
  ], `exec "${gopls}" "\$@"`)
  return { ok: true, command: wrapper, output: output || 'gopls ready', requires: 'Go 工具链' }
}

/**
 * Bootstrap Rust + rust-analyzer into DSH's own directory when missing.
 * @param options - `{ env, dshRoot, platform, arch, deps }`.
 * @returns `{ ok, command, output, message? }`.
 */
export async function bootstrapRust(options) {
  const env = options.env ?? process.env
  const dshRoot = options.dshRoot
  const deps = { downloadTo, fetchResource, run, findRustAnalyzer, ...(options.deps ?? {}) }
  const target = rustTarget(options.platform ?? process.platform, options.arch ?? process.arch)
  if (target === undefined) return { ok: false, code: 'unsupported-platform', message: 'Rust bootstrap supports macOS/Linux only' }
  const toolchains = join(dshRoot, 'toolchains')
  const cargoHome = join(toolchains, 'cargo')
  const rustupHome = join(toolchains, 'rustup')
  const wrapper = join(toolchains, 'bin', 'rust-analyzer-dsh')
  let analyzer = deps.findRustAnalyzer(env, dshRoot)
  let output = ''
  if (analyzer === undefined) {
    const base = `https://static.rust-lang.org/rustup/dist/${target}`
    /* rustup dispatches on argv[0]: an installer saved under any other name is
     * treated as a rustup proxy (`unknown proxy name`) and refuses to install,
     * so the downloaded binary must keep the rustup-init basename. */
    const installerDir = join(tmpdir(), `dsh-fw-rustup-${Date.now()}`)
    const installer = join(installerDir, 'rustup-init')
    mkdirSync(installerDir, { recursive: true })
    try {
      await deps.downloadTo(`${base}/rustup-init`, installer)
      const checksum = await deps.fetchResource(`${base}/rustup-init.sha256`)
      const expected = typeof checksum === 'string' ? checksum.trim().split(/\s+/)[0] : ''
      if (expected !== '' && sha256File(installer) !== expected) {
        return { ok: false, code: 'checksum-failed', message: 'rustup-init checksum mismatch' }
      }
      chmodSync(installer, 0o755)
      const install = await deps.run(installer, ['-y', '--no-modify-path', '--profile', RUSTUP_PROFILE, '--default-toolchain', 'stable'], {
        env: {
          ...env,
          CARGO_HOME: cargoHome,
          RUSTUP_HOME: rustupHome,
          PATH: `${join(cargoHome, 'bin')}${delimiter}${env.PATH ?? ''}`,
        },
        timeoutMs: 900000,
      })
      output += install.output
      if (install.ok !== true) return { ok: false, code: 'toolchain-install-failed', message: install.output }
    } finally {
      rmSync(installerDir, { recursive: true, force: true })
    }
    const rustup = join(cargoHome, 'bin', 'rustup')
    const rustEnv = { ...env, CARGO_HOME: cargoHome, RUSTUP_HOME: rustupHome, PATH: `${join(cargoHome, 'bin')}${delimiter}${env.PATH ?? ''}` }
    const component = await deps.run(rustup, ['component', 'add', 'rust-analyzer'], { env: rustEnv, timeoutMs: 600000 })
    output += component.output
    if (component.ok !== true) return { ok: false, code: 'server-install-failed', message: component.output }
    /* Std sources let rust-analyzer resolve `std` definitions; without them it
     * still navigates project code but warns "can't load standard library". The
     * component is an extra, so a failure here does not fail the bootstrap. */
    const stdSources = await deps.run(rustup, ['component', 'add', 'rust-src'], { env: rustEnv, timeoutMs: 600000 })
    output += stdSources.output
    analyzer = join(cargoHome, 'bin', 'rust-analyzer')
  }
  writeWrapper(wrapper, [
    `export PATH="${join(cargoHome, 'bin')}:\$PATH"`,
    `export CARGO_HOME="${cargoHome}"`,
    `export RUSTUP_HOME="${rustupHome}"`,
  ], `exec "${analyzer}" "\$@"`)
  return { ok: true, command: wrapper, output: output || 'rust-analyzer ready', requires: 'Rust 工具链（rustup）' }
}

/**
 * Bootstrap .NET + csharp-ls into DSH's own directory when missing.
 * @param options - `{ env, dshRoot, platform, arch, deps }`.
 * @returns `{ ok, command, output, message? }`.
 */
export async function bootstrapCsharp(options) {
  const env = options.env ?? process.env
  const dshRoot = options.dshRoot
  const platform = options.platform ?? process.platform
  if (platform !== 'darwin' && platform !== 'linux') {
    return { ok: false, code: 'unsupported-platform', message: '.NET bootstrap supports macOS/Linux only' }
  }
  const deps = { downloadTo, fetchResource, run, findCsharpLs, ...(options.deps ?? {}) }
  const toolchains = join(dshRoot, 'toolchains')
  const dotnetRoot = join(toolchains, 'dotnet')
  const toolPath = join(toolchains, 'dotnet-tools')
  /* dotnet CLI writes its first-run sentinel to `$HOME/.dotnet` and restores
   * tools into `$HOME/.nuget`; point both inside DSH's own directory so the
   * bootstrap never depends on (or dirties) the user's home. */
  const cliHome = join(toolchains, 'dotnet-cli-home')
  const nugetPackages = join(toolchains, 'nuget-packages')
  const wrapper = join(toolchains, 'bin', 'csharp-ls-dsh')
  let server = deps.findCsharpLs(env, dshRoot)
  let output = ''
  if (server === undefined) {
    const script = join(tmpdir(), `dsh-fw-dotnet-install-${Date.now()}.sh`)
    try {
      await deps.downloadTo('https://dot.net/v1/dotnet-install.sh', script)
      chmodSync(script, 0o755)
      const install = await deps.run('bash', [script, '--channel', '8.0', '--install-dir', dotnetRoot, '--no-path'], {
        env: { ...env, DOTNET_ROOT: dotnetRoot },
        timeoutMs: 900000,
      })
      output += install.output
      if (install.ok !== true) return { ok: false, code: 'toolchain-install-failed', message: install.output }
      mkdirSync(cliHome, { recursive: true })
      mkdirSync(nugetPackages, { recursive: true })
      const tool = await deps.run(join(dotnetRoot, 'dotnet'), ['tool', 'install', '--tool-path', toolPath, 'csharp-ls', '--version', CSHARP_LS_VERSION], {
        env: {
          ...env,
          DOTNET_ROOT: dotnetRoot,
          DOTNET_CLI_HOME: cliHome,
          NUGET_PACKAGES: nugetPackages,
          DOTNET_CLI_TELEMETRY_OPTOUT: '1',
          DOTNET_NOLOGO: '1',
          DOTNET_SKIP_FIRST_TIME_EXPERIENCE: '1',
          PATH: `${dotnetRoot}${delimiter}${env.PATH ?? ''}`,
        },
        timeoutMs: 600000,
      })
      output += tool.output
      if (tool.ok !== true) return { ok: false, code: 'server-install-failed', message: tool.output }
      server = join(toolPath, 'csharp-ls')
    } finally {
      rmSync(script, { force: true })
    }
  }
  writeWrapper(wrapper, [
    `export DOTNET_ROOT="${dotnetRoot}"`,
    `export PATH="${dotnetRoot}:${toolPath}:\$PATH"`,
  ], `exec "${server}" "\$@"`)
  return { ok: true, command: wrapper, output: output || 'csharp-ls ready', requires: '.NET SDK' }
}

/**
 * Bootstrap one recipe's toolchain + server.
 * @param recipeId - catalog recipe id.
 * @param options - `{ env, dshRoot, platform?, arch?, deps? }`.
 * @returns `{ ok, command?, output?, message?, code? }`.
 */
export async function bootstrapToolchain(recipeId, options) {
  try {
    switch (recipeId) {
      case 'go':
        return await bootstrapGo(options)
      case 'rust':
        return await bootstrapRust(options)
      case 'csharp':
        return await bootstrapCsharp(options)
      default:
        return { ok: false, code: 'unsupported-toolchain', message: '该语言需要系统工具链，插件不会自动安装' }
    }
  } catch (error) {
    return { ok: false, code: 'bootstrap-failed', message: String(error?.message ?? error) }
  }
}
