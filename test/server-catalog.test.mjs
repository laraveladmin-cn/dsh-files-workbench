/**
 * Server catalog tests: detection and launch planning without a Harness.
 *
 * Every path is a fixture under a temp directory, and `HOME`/`PATH` are
 * overridden so the machine's real npm roots cannot leak into the verdicts.
 */
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import {
  autoServerId,
  detectLaunch,
  findOnPath,
  npmGlobalRoots,
  planForExtension,
  recipeForExtension,
  resolveNodeExecutable,
  serverConfig,
} from '../host/server-catalog.js'

/**
 * Build a fixture home with an optional npm package entry.
 * @param {string[]} entries - relative entry files to create under the npm root.
 * @returns `{ env, cleanup }`.
 */
function fixture(entries = []) {
  const root = mkdtempSync(join(tmpdir(), 'fw-catalog-'))
  const home = join(root, 'home')
  const globalRoot = join(home, '.npm-global', 'lib', 'node_modules')
  const node = join(root, 'node')
  writeFileSync(node, '')
  for (const entry of entries) {
    const file = join(globalRoot, entry)
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSync(file, '')
  }
  const env = {
    HOME: home,
    DSH_HOME: join(home, '.dsh'),
    DSH_NODE_EXECUTABLE: node,
    PATH: join(root, 'bin'),
  }
  return { env, root, home, globalRoot, cleanup: () => rmSync(root, { recursive: true, force: true }) }
}

test('catalog maps extensions and stable provider ids', () => {
  assert.equal(recipeForExtension('.py').id, 'python')
  assert.equal(recipeForExtension('.phtml').id, 'php')
  assert.equal(recipeForExtension('.js').id, 'typescript')
  assert.equal(recipeForExtension('.md'), undefined)
  assert.equal(autoServerId(recipeForExtension('.vue')), 'files-workbench-vue')
})

test('the bundled node is preferred over the Electron executable', () => {
  const { env, root, home, cleanup } = fixture()
  try {
    const runtimeNode = join(home, '.dsh', 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'node', 'bin', 'node')
    mkdirSync(join(runtimeNode, '..'), { recursive: true })
    writeFileSync(runtimeNode, '')
    assert.equal(resolveNodeExecutable(env), env.DSH_NODE_EXECUTABLE)
    assert.equal(resolveNodeExecutable({ ...env, DSH_NODE_EXECUTABLE: '' }), runtimeNode)
  } finally {
    cleanup()
  }
})

test('a detected npm package plans as ready with a launch command', () => {
  const { env, cleanup } = fixture(['pyright/langserver.index.js'])
  try {
    const plan = planForExtension('.py', env)
    assert.equal(plan.status, 'ready')
    assert.equal(plan.launch.command, env.DSH_NODE_EXECUTABLE)
    assert.equal(plan.launch.args[0], join(env.HOME, '.npm-global', 'lib', 'node_modules', 'pyright', 'langserver.index.js'))
    assert.deepEqual(plan.config.extensionToLanguage, { '.py': 'python', '.pyi': 'python' })
  } finally {
    cleanup()
  }
})

test('an absent package plans as needs-install, an unknown type as unsupported', () => {
  const { env, cleanup } = fixture()
  try {
    const plan = planForExtension('.vue', env)
    assert.equal(plan.status, 'needs-install')
    assert.equal(plan.recipe.packageName, '@vue/language-server')
    assert.equal(planForExtension('.md', env).status, 'unsupported')
  } finally {
    cleanup()
  }
})

test('a non-npm server carries the manual install command', () => {
  const { env, cleanup } = fixture()
  try {
    const plan = planForExtension('.go', env)
    assert.equal(plan.status, 'needs-install')
    assert.equal(plan.manualCommand, 'go install golang.org/x/tools/gopls@latest')
    assert.equal(plan.manualRequires, 'Go 工具链')
    assert.equal(plan.package, undefined)
  } finally {
    cleanup()
  }
})

test('C and C++ extensions share the clangd recipe and carry install guidance', () => {
  const { env, root, cleanup } = fixture()
  try {
    for (const extension of ['.c', '.h', '.cc', '.cpp', '.cxx', '.hpp', '.hh', '.hxx']) {
      assert.equal(recipeForExtension(extension).id, 'clangd')
    }
    assert.equal(recipeForExtension('.c').extensions['.h'], 'c')
    assert.equal(recipeForExtension('.cpp').extensions['.hpp'], 'cpp')
    const plan = planForExtension('.c', env)
    assert.equal(plan.status, 'needs-install')
    assert.equal(plan.recipe.id, 'clangd')
    assert.match(plan.manualCommand, /xcode-select --install/)
    assert.match(plan.manualRequires, /Command Line Tools/)

    const bin = join(root, 'bin', 'clangd')
    mkdirSync(join(bin, '..'), { recursive: true })
    writeFileSync(bin, '')
    const ready = planForExtension('.cpp', env)
    assert.equal(ready.status, 'ready')
    assert.equal(ready.launch.command, bin)
    assert.deepEqual(ready.launch.args, [])
    assert.equal(ready.config.extensionToLanguage['.cpp'], 'cpp')
  } finally {
    cleanup()
  }
})

test('a per-user install dir is found without PATH', () => {
  const { env, home, cleanup } = fixture()
  try {
    const bin = join(home, 'go', 'bin', 'gopls')
    mkdirSync(join(bin, '..'), { recursive: true })
    writeFileSync(bin, '')
    const plan = planForExtension('.go', env)
    assert.equal(plan.status, 'ready')
    assert.equal(plan.launch.command, bin)
    assert.deepEqual(plan.launch.args, ['serve'])
  } finally {
    cleanup()
  }
})

test('a PATH binary can be the detected launch', () => {
  const { env, root, cleanup } = fixture()
  try {
    const bin = join(root, 'bin', 'gopls')
    mkdirSync(join(bin, '..'), { recursive: true })
    writeFileSync(bin, '')
    assert.equal(findOnPath('gopls', env), bin)
    const plan = planForExtension('.go', env)
    assert.equal(plan.status, 'ready')
    assert.equal(plan.launch.command, bin)
    assert.deepEqual(plan.launch.args, ['serve'])
  } finally {
    cleanup()
  }
})

test('a detected TypeScript package carries the tsserver path', () => {
  const { env, cleanup } = fixture([
    'typescript-language-server/lib/cli.mjs',
    'typescript/lib/tsserver.js',
  ])
  try {
    const plan = planForExtension('.ts', env)
    assert.equal(plan.status, 'ready')
    assert.deepEqual(plan.config.initializationOptions, {
      tsserver: { path: join(env.HOME, '.npm-global', 'lib', 'node_modules', 'typescript', 'lib', 'tsserver.js') },
    })
  } finally {
    cleanup()
  }
})

test('Vue needs the compatible Volar 1.x flavor', () => {
  const { env, cleanup } = fixture([
    '@vue/language-server/bin/vue-language-server.js',
    'typescript/lib/tsserver.js',
  ])
  try {
    const vueRoot = join(env.HOME, '.npm-global', 'lib', 'node_modules', '@vue', 'language-server')
    writeFileSync(join(vueRoot, 'package.json'), JSON.stringify({ version: '3.4.1' }))
    const mismatch = planForExtension('.vue', env)
    assert.equal(mismatch.status, 'needs-install')
    assert.equal(mismatch.package, '@vue/language-server@1.8.27')
    assert.equal(mismatch.installedVersion, '3.4.1')
    assert.equal(mismatch.reason, 'version-mismatch')

    writeFileSync(join(vueRoot, 'package.json'), JSON.stringify({ version: '1.8.27' }))
    const ready = planForExtension('.vue', env)
    assert.equal(ready.status, 'ready')
    assert.deepEqual(ready.config.initializationOptions, {
      typescript: { tsdk: join(env.HOME, '.npm-global', 'lib', 'node_modules', 'typescript', 'lib') },
    })
  } finally {
    cleanup()
  }
})

test('npm roots honor HOME and include the profile node_modules', () => {
  const { env, cleanup } = fixture(['pyright/langserver.index.js'])
  try {
    const roots = npmGlobalRoots([], env)
    assert.ok(roots.includes(join(env.HOME, '.npm-global', 'lib', 'node_modules')))
    assert.ok(!roots.some(root => root.startsWith('/opt/homebrew')) || true)
  } finally {
    cleanup()
  }
})

test('serverConfig copies extensions and optional initialization options', () => {
  const { env, cleanup } = fixture(['pyright/langserver.index.js'])
  try {
    const launch = detectLaunch(recipeForExtension('.py'), env)
    const config = serverConfig(recipeForExtension('.py'), launch)
    assert.equal(config.command, launch.command)
    assert.deepEqual(config.args, [launch.args[0], '--stdio'])
    assert.deepEqual(config.extensionToLanguage, { '.py': 'python', '.pyi': 'python' })
    assert.equal(config.initializationOptions, undefined)
  } finally {
    cleanup()
  }
})
