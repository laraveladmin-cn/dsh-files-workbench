/**
 * Known language servers and how to launch them.
 *
 * The catalog decides what the plugin can provision by itself: a Node-based
 * server found in an npm global root is launched through the DSH-bundled node,
 * while a system binary is resolved on PATH. Detection is read-only; installing
 * a missing npm package is a separate, explicitly requested step in
 * `auto-setup.js`. Keeping this table pure makes the "ready / needs install /
 * unsupported" decision unit-testable without a running Harness.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'

/** Longest npm install this plugin performs for one missing server. */
export const INSTALL_TIMEOUT_MS = 180000

/**
 * One known server recipe.
 * @typedef {object} ServerRecipe
 * @property {string} id - stable id used in the provider key.
 * @property {string} [packageName] - npm package that provides it.
 * @property {string} [entry] - entry file relative to an npm global root.
 * @property {string[]} args - extra server arguments (after the entry).
 * @property {string} [binaryName] - system executable instead of a node entry.
 * @property {Record<string,string>} extensions - extension → LSP language id.
 * @property {boolean} [typescript] - needs a TypeScript installation for tsserver.
 * @property {'tsdk'} [initStyle] - pass `typescript.tsdk` (Volar 1) instead of `tsserver.path`.
 * @property {string} [installSpec] - npm spec to install (may pin a compatible version).
 * @property {number} [requiredMajor] - installed major version the bridge supports.
 * @property {{ command: string, requires: string }} [manualInstall] - non-npm servers:
 *   the command the reader runs in a terminal and the toolchain it needs.
 */

/** Every language server this plugin knows how to start. */
export const SERVER_CATALOG = [
  {
    id: 'python', packageName: 'pyright', entry: 'pyright/langserver.index.js', args: ['--stdio'],
    extensions: { '.py': 'python', '.pyi': 'python' },
  },
  {
    id: 'typescript', packageName: 'typescript-language-server', entry: 'typescript-language-server/lib/cli.mjs',
    args: ['--stdio'], typescript: true,
    extensions: {
      '.ts': 'typescript', '.tsx': 'typescriptreact', '.mts': 'typescript', '.cts': 'typescript',
      '.js': 'javascript', '.jsx': 'javascriptreact', '.mjs': 'javascript', '.cjs': 'javascript',
    },
  },
  {
    /* Volar 1.x (1.8.27) is the compatible standalone flavor: it runs the
     * TypeScript service in-process and answers `textDocument/definition` over
     * plain stdio. Volar 3.x delegates TS work to an editor-side tsserver
     * bridge and cannot answer definitions through this channel. */
    id: 'vue', packageName: '@vue/language-server', entry: '@vue/language-server/bin/vue-language-server.js',
    args: ['--stdio'], initStyle: 'tsdk', installSpec: '@vue/language-server@1.8.27', requiredMajor: 1,
    extensions: { '.vue': 'vue' },
  },
  {
    id: 'php', packageName: 'dsh-lsp-php', entry: 'dsh-lsp-php/bin/dsh-lsp-php.mjs', args: ['--stdio'],
    extensions: { '.php': 'php', '.phtml': 'php' },
  },
  {
    id: 'java', packageName: 'dsh-lsp-java', entry: 'dsh-lsp-java/bin/dsh-lsp-java.mjs', args: ['--stdio'],
    extensions: { '.java': 'java' },
  },
  {
    id: 'clangd', binaryName: 'clangd', args: [],
    manualInstall: {
      command: 'macOS: xcode-select --install  |  Debian/Ubuntu: sudo apt install clangd  |  Windows: winget install LLVM.LLVM',
      requires: 'Xcode Command Line Tools (macOS)、clangd 软件包 (Linux) 或 LLVM (Windows)',
    },
    extensions: {
      '.c': 'c', '.h': 'c', '.cc': 'cpp', '.cpp': 'cpp', '.cxx': 'cpp',
      '.hpp': 'cpp', '.hh': 'cpp', '.hxx': 'cpp',
    },
  },
  {
    id: 'go', binaryName: 'gopls', args: ['serve'],
    manualInstall: { command: 'go install golang.org/x/tools/gopls@latest', requires: 'Go 工具链' },
    extensions: { '.go': 'go' },
  },
  {
    id: 'rust', binaryName: 'rust-analyzer', args: [],
    manualInstall: { command: 'rustup component add rust-analyzer', requires: 'Rust 工具链（rustup）' },
    extensions: { '.rs': 'rust' },
  },
  {
    id: 'csharp', binaryName: 'csharp-ls', args: [],
    manualInstall: { command: 'dotnet tool install -g csharp-ls', requires: '.NET SDK' },
    extensions: { '.cs': 'csharp' },
  },
  {
    id: 'ruby', binaryName: 'ruby-lsp', args: [],
    manualInstall: { command: 'gem install ruby-lsp', requires: 'Ruby >= 3.0 与 gem' },
    extensions: { '.rb': 'ruby' },
  },
]

/**
 * The recipe that owns one extension.
 * @param {string} extension - leading-dot lowercase extension.
 * @returns {ServerRecipe | undefined} the recipe, or undefined when not catalogued.
 */
export function recipeForExtension(extension) {
  const ext = String(extension === undefined ? '' : extension).toLowerCase()
  if (ext === '') return undefined
  return SERVER_CATALOG.find(recipe => recipe.extensions[ext] !== undefined)
}

/**
 * The stable provider key one recipe registers under.
 * @param {ServerRecipe} recipe - catalog entry.
 * @returns a provider id that cannot collide with a profile-configured server.
 */
export function autoServerId(recipe) {
  return 'files-workbench-' + recipe.id
}

/**
 * The home directory DSH uses for this request.
 * @param {object} env - process environment.
 * @returns the DSH home.
 */
export function dshHome(env = process.env) {
  const configured = typeof env.DSH_HOME === 'string' && env.DSH_HOME !== '' ? env.DSH_HOME : ''
  return configured !== '' ? configured : join(homedir(), '.dsh')
}

/**
 * Candidate profile directories, most specific first.
 * @param {object} env - process environment.
 * @returns existing-or-plausible profile directories.
 */
export function profileDirCandidates(env = process.env) {
  const home = dshHome(env)
  const candidates = []
  if (typeof env.DSH_PROFILE_DIR === 'string' && env.DSH_PROFILE_DIR !== '') candidates.push(env.DSH_PROFILE_DIR)
  const profile = typeof env.DSH_PROFILE === 'string' && env.DSH_PROFILE !== '' ? env.DSH_PROFILE : 'desktop'
  candidates.push(join(home, 'profiles', profile))
  try {
    for (const name of readdirSync(join(home, 'profiles'))) candidates.push(join(home, 'profiles', name))
  } catch (_error) { /* no profiles directory yet */ }
  return [...new Set(candidates)]
}

/**
 * The node executable language servers should run under.
 *
 * The Desktop main process is an Electron binary, so `process.execPath` is the
 * app, not node: prefer the runtime DSH installed for plugins.
 * @param {object} env - process environment.
 * @returns an absolute path, or the current executable when nothing else exists.
 */
export function resolveNodeExecutable(env = process.env) {
  const explicit = typeof env.DSH_NODE_EXECUTABLE === 'string' ? env.DSH_NODE_EXECUTABLE : ''
  if (explicit !== '' && existsSync(explicit) && /node(\.exe)?$/.test(explicit)) return explicit
  /* The configured DSH_HOME first, then the user's default home: a plugin host
   * may be started with a temporary DSH_HOME while the runtime lives in $HOME. */
  const homes = [dshHome(env), join(homedir(), '.dsh')]
  for (const home of homes) {
    const runtimes = join(home, 'dsh-runtimes')
    try {
      for (const name of readdirSync(runtimes)) {
        const candidate = join(runtimes, name, 'dependencies', 'node', 'bin', process.platform === 'win32' ? 'node.exe' : 'node')
        if (existsSync(candidate)) return candidate
      }
    } catch (_error) { /* runtime layout differs */ }
  }
  if (/node(\.exe)?$/.test(process.execPath)) return process.execPath
  return undefined
}

/**
 * npm global roots that may hold a language-server package.
 * @param {string[]} extra - roots learned from npm itself.
 * @param {object} env - process environment.
 * @returns candidate `node_modules` directories, de-duplicated.
 */
export function npmGlobalRoots(extra = [], env = process.env) {
  const home = typeof env.HOME === 'string' && env.HOME !== '' ? env.HOME : homedir()
  const candidates = []
  for (const prefix of [env.NPM_CONFIG_PREFIX, env.npm_config_prefix]) {
    if (typeof prefix === 'string' && prefix !== '') candidates.push(join(prefix, 'lib', 'node_modules'))
  }
  candidates.push(
    join(home, '.npm-global', 'lib', 'node_modules'),
    '/opt/homebrew/lib/node_modules',
    '/usr/local/lib/node_modules',
    join(home, '.local', 'lib', 'node_modules'),
  )
  for (const dir of extra) if (typeof dir === 'string' && dir !== '') candidates.push(dir)
  for (const dir of profileDirCandidates(env)) candidates.push(join(dir, 'node_modules'))
  return [...new Set(candidates)].filter(dir => existsSync(dir))
}

/**
 * PATH directories from the environment.
 * @param {object} env - process environment.
 * @returns absolute directories.
 */
export function pathDirectories(env = process.env) {
  const value = typeof env.PATH === 'string' ? env.PATH : ''
  return value.split(delimiter).filter(part => part !== '')
}

/**
 * Resolve an executable on PATH.
 * @param {string} name - executable name.
 * @param {object} env - process environment.
 * @returns an absolute path, or undefined.
 */
export function findOnPath(name, env = process.env) {
  const suffixes = process.platform === 'win32' ? ['.exe', '.cmd', '.bat', ''] : ['']
  for (const dir of pathDirectories(env)) {
    for (const suffix of suffixes) {
      const candidate = join(dir, name + suffix)
      try {
        if (existsSync(candidate) && statSync(candidate).isFile()) return candidate
      } catch (_error) { /* unreadable PATH entry */ }
    }
  }
  return undefined
}

/**
 * Find a TypeScript installation next to one npm root.
 * @param {string} root - npm global `node_modules` directory.
 * @returns the absolute `tsserver.js` path, or undefined.
 */
/**
 * Read one installed npm package's version from the global roots.
 * @param {string} packageName - package name (no version spec).
 * @param {object} env - process environment.
 * @param {string[]} extraRoots - npm roots learned from npm itself.
 * @returns the version string, or undefined when not installed.
 */
export function readPackageVersion(packageName, env = process.env, extraRoots = []) {
  if (typeof packageName !== 'string' || packageName === '') return undefined
  for (const root of npmGlobalRoots(extraRoots, env)) {
    const manifest = join(root, packageName, 'package.json')
    if (!existsSync(manifest)) continue
    try {
      const parsed = JSON.parse(readFileSync(manifest, 'utf8'))
      if (typeof parsed.version === 'string' && parsed.version !== '') return parsed.version
    } catch (_error) {
      /* unreadable manifest: treat as not installed from this root */
    }
  }
  return undefined
}

export function findTsserver(root) {
  const candidate = join(root, 'typescript', 'lib', 'tsserver.js')
  return existsSync(candidate) ? candidate : undefined
}

/**
 * Typical per-user install locations for system language servers, so an install
 * performed while DSH is running is still detected before a PATH refresh.
 * @param {ServerRecipe} recipe - catalog entry.
 * @param {object} env - process environment.
 * @returns absolute candidate paths.
 */
export function knownBinaryCandidates(recipe, env = process.env) {
  const home = typeof env.HOME === 'string' && env.HOME !== '' ? env.HOME : homedir()
  const dsh = dshHome(env)
  switch (recipe.id) {
    case 'go': {
      const candidates = [join(dsh, 'toolchains', 'bin', 'gopls-dsh'), join(home, 'go', 'bin', 'gopls')]
      if (typeof env.GOPATH === 'string' && env.GOPATH !== '') candidates.push(join(env.GOPATH, 'bin', 'gopls'))
      return candidates
    }
    case 'rust':
      return [join(dsh, 'toolchains', 'bin', 'rust-analyzer-dsh'), join(home, '.cargo', 'bin', 'rust-analyzer')]
    case 'csharp':
      return [join(dsh, 'toolchains', 'bin', 'csharp-ls-dsh'), join(home, '.dotnet', 'tools', 'csharp-ls')]
    case 'ruby': {
      const roots = [join(home, '.gem', 'ruby'), join(home, '.local', 'share', 'gem', 'ruby')]
      const candidates = []
      for (const root of roots) {
        let versions
        try {
          versions = readdirSync(root)
        } catch (_error) {
          continue
        }
        for (const version of versions) candidates.push(join(root, version, 'bin', 'ruby-lsp'))
      }
      return candidates
    }
    default:
      return []
  }
}

/**
 * Detect how one recipe would launch, without starting anything.
 * @param {ServerRecipe} recipe - catalog entry.
 * @param {object} env - process environment.
 * @param {string[]} extraRoots - npm roots learned from npm itself.
 * @returns `{ command, args, initializationOptions }` or undefined when not installed.
 */
export function detectLaunch(recipe, env = process.env, extraRoots = []) {
  if (typeof recipe.binaryName === 'string') {
    const fromPath = findOnPath(recipe.binaryName, env)
    if (fromPath !== undefined) return { command: fromPath, args: [...recipe.args] }
    /* A one-click install may land in a per-user bin dir that the running GUI
     * process does not have on PATH yet. */
    for (const candidate of knownBinaryCandidates(recipe, env)) {
      if (existsSync(candidate)) return { command: candidate, args: [...recipe.args] }
    }
    return undefined
  }
  for (const root of npmGlobalRoots(extraRoots, env)) {
    const entry = join(root, recipe.entry)
    if (!existsSync(entry)) continue
    const launch = { command: resolveNodeExecutable(env), args: [entry, ...recipe.args] }
    if (recipe.initStyle === 'tsdk' || recipe.typescript === true) {
      const tsserver = findTsserver(root)
      if (tsserver !== undefined) {
        launch.initializationOptions = recipe.initStyle === 'tsdk'
          ? { typescript: { tsdk: dirname(tsserver) } }
          : { tsserver: { path: tsserver } }
      }
    }
    return launch
  }
  return undefined
}

/**
 * Plan what to do for one extension.
 * @param {string} extension - leading-dot lowercase extension.
 * @param {object} env - process environment.
 * @param {string[]} extraRoots - npm roots learned from npm itself.
 * @returns one of
 *   `{ status: 'ready', recipe, launch, config }`,
 *   `{ status: 'needs-install', recipe }`,
 *   `{ status: 'unsupported' }`.
 */
export function planForExtension(extension, env = process.env, extraRoots = []) {
  const recipe = recipeForExtension(extension)
  if (recipe === undefined) return { status: 'unsupported' }
  const packageSpec = recipe.installSpec ?? recipe.packageName
  const manual = recipe.manualInstall === undefined
    ? {}
    : { manualCommand: recipe.manualInstall.command, manualRequires: recipe.manualInstall.requires }
  const launch = detectLaunch(recipe, env, extraRoots)
  if (launch === undefined) {
    return { status: 'needs-install', recipe, ...(packageSpec === undefined ? {} : { package: packageSpec }), ...manual }
  }
  if (recipe.requiredMajor !== undefined) {
    const installedVersion = readPackageVersion(recipe.packageName, env, extraRoots)
    const major = installedVersion === undefined ? undefined : Number.parseInt(installedVersion.split('.')[0], 10)
    if (Number.isFinite(major) && major !== recipe.requiredMajor) {
      /* The installed flavor cannot work in this channel (Volar 3.x delegates
       * TypeScript to an editor-owned tsserver); offer the pinned compatible one. */
      return {
        status: 'needs-install', recipe, package: packageSpec,
        installedVersion, reason: 'version-mismatch', ...manual,
      }
    }
  }
  return { status: 'ready', recipe, launch, config: serverConfig(recipe, launch) }
}

/**
 * The `lsp-stdio` server entry for one detected launch.
 * @param {ServerRecipe} recipe - catalog entry.
 * @param {object} launch - `{ command, args, initializationOptions? }`.
 * @returns one `LspLocalServerConfig`.
 */
export function serverConfig(recipe, launch) {
  const config = {
    command: launch.command,
    args: [...launch.args],
    extensionToLanguage: { ...recipe.extensions },
  }
  if (launch.initializationOptions !== undefined) config.initializationOptions = launch.initializationOptions
  return config
}

/**
 * Learn npm's own global root, when npm can be executed.
 * @param {string} npmPath - absolute npm executable.
 * @param {object} env - process environment.
 * @param {string} cacheDir - npm cache directory under DSH home.
 * @returns the `node_modules` root, or undefined.
 */
export function npmRootFromCli(npmPath, env = process.env, cacheDir = '') {
  try {
    const result = spawnSync(npmPath, ['root', '-g', ...(cacheDir === '' ? [] : ['--cache', cacheDir])], {
      encoding: 'utf8',
      timeout: 30000,
      env,
    })
    if (result.status !== 0) return undefined
    const root = String(result.stdout ?? '').trim().split('\n').pop()
    return typeof root === 'string' && root !== '' ? root : undefined
  } catch (_error) {
    return undefined
  }
}

/**
 * Locate npm, preferring PATH and then the usual install prefixes.
 * @param {object} env - process environment.
 * @returns an absolute npm path, or undefined.
 */
export function findNpm(env = process.env) {
  const fromPath = findOnPath('npm', env)
  if (fromPath !== undefined) return fromPath
  for (const candidate of ['/opt/homebrew/bin/npm', '/usr/local/bin/npm', '/usr/bin/npm']) {
    if (existsSync(candidate)) return candidate
  }
  return undefined
}

/**
 * Install one npm package globally, into the user's npm prefix.
 * @param {string} packageName - package spec (a pinned version is allowed).
 * @param {object} options - `{ env, npmPath, cacheDir }`.
 * @returns `{ ok: true, output }` or `{ ok: false, output }`.
 */
export function installPackage(packageName, options = {}) {
  const env = options.env ?? process.env
  const npmPath = options.npmPath ?? findNpm(env)
  if (npmPath === undefined) return { ok: false, output: 'npm executable not found' }
  const cacheDir = options.cacheDir ?? join(dshHome(env), 'cache', 'npm-files-workbench')
  const args = ['install', '-g', '--cache', cacheDir, packageName]
  try {
    const result = spawnSync(npmPath, args, { encoding: 'utf8', timeout: INSTALL_TIMEOUT_MS, env })
    const output = String(result.stdout ?? '') + String(result.stderr ?? '')
    if (result.status !== 0) return { ok: false, output: output.slice(-2000) }
    return { ok: true, output: output.slice(-2000) }
  } catch (error) {
    return { ok: false, output: String(error?.message ?? error) }
  }
}
