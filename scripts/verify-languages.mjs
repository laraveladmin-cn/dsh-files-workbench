#!/usr/bin/env node
/**
 * Language smoke verification for preview code navigation.
 *
 * For every language server the plugin's catalog can launch on this machine,
 * build a throw-away project with one known cross-file definition, drive the
 * real Host query route over the real server, and report PASS/FAIL plus the
 * resolved target. Languages whose server is absent are reported as
 * "needs-install" (the in-app dialog would offer the install), and Vue is
 * reported as unsupported (Volar delegates to an editor-side tsserver bridge).
 *
 * Usage: npm run verify:languages
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join } from 'node:path'
import { createLspQueryRoute } from '../host/lsp-route.js'
import { createStdioProvider } from '../host/stdio-provider.js'
import { planForExtension, recipeForExtension, serverConfig } from '../host/server-catalog.js'

/** Minimal request/response stand-ins for the Host route. */
class Request {
  constructor(body) {
    this.method = 'POST'
    this.handlers = new Map()
    this.body = body
  }

  on(event, handler) {
    const list = this.handlers.get(event) ?? []
    list.push(handler)
    this.handlers.set(event, list)
    return this
  }

  start() {
    for (const handler of this.handlers.get('data') ?? []) handler(Buffer.from(this.body))
    for (const handler of this.handlers.get('end') ?? []) handler()
  }
}

class Response {
  constructor() {
    this.status = 0
    this.body = ''
  }

  writeHead(status) {
    this.status = status
  }

  end(body) {
    this.body = body
  }
}

/**
 * Drive the route once.
 * @param route - Host query handler.
 * @param payload - request body object.
 * @returns the parsed response.
 */
async function query(route, payload) {
  const request = new Request(JSON.stringify(payload))
  const response = new Response()
  const pending = route(request, response)
  request.start()
  await pending
  return JSON.parse(response.body)
}

/**
 * Write one fixture file.
 * @param path - absolute file path.
 * @param text - file content.
 */
function write(path, text) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
}

/**
 * Build the fixture projects used by the checks.
 * @param root - temporary directory.
 * @returns named cases.
 */
function fixtures(root) {
  write(join(root, 'python', 'lib.py'), 'def helper() -> int:\n    return 1\n')
  write(join(root, 'python', 'app.py'), 'from lib import helper\n\n\ndef run():\n    return helper()\n')

  write(join(root, 'ts', 'tsconfig.json'), '{ "compilerOptions": { "strict": true, "module": "commonjs", "target": "es2020" } }\n')
  write(join(root, 'ts', 'src', 'math.ts'), 'export function add(a: number, b: number): number {\n  return a + b\n}\n')
  write(join(root, 'ts', 'src', 'main.ts'), "import { add } from './math'\n\nconst total = add(1, 2)\nconsole.log(total)\n")

  write(join(root, 'js', 'jsconfig.json'), '{ "compilerOptions": { "allowJs": true, "checkJs": false, "module": "commonjs", "target": "es2020" } }\n')
  write(join(root, 'js', 'lib.js'), "export function greet() {\n  return 'hi'\n}\n")
  write(join(root, 'js', 'app.js'), "import { greet } from './lib'\n\nconst msg = greet()\nconsole.log(msg)\n")

  write(join(root, 'react', 'tsconfig.json'), '{ "compilerOptions": { "jsx": "react-jsx", "strict": true, "module": "esnext", "target": "es2020", "moduleResolution": "node" }, "include": ["src/**/*"] }\n')
  write(join(root, 'react', 'src', 'Button.tsx'), 'export function Button() {\n  return <button>ok</button>\n}\n')
  write(join(root, 'react', 'src', 'App.tsx'), "import { Button } from './Button'\n\nexport function App() {\n  return <Button />\n}\n")

  write(join(root, 'reactjs', 'jsconfig.json'), '{ "compilerOptions": { "jsx": "react-jsx", "allowJs": true, "checkJs": false, "module": "esnext", "target": "es2020", "moduleResolution": "node" }, "include": ["src/**/*"] }\n')
  write(join(root, 'reactjs', 'src', 'Button.jsx'), 'export function Button() {\n  return <button>ok</button>\n}\n')
  write(join(root, 'reactjs', 'src', 'App.jsx'), "import { Button } from './Button'\n\nexport function App() {\n  return <Button />\n}\n")

  write(join(root, 'php', 'composer.json'), '{ "autoload": { "psr-4": { "App\\\\": "src/" } } }\n')
  write(join(root, 'php', 'src', 'Greeter.php'), '<?php\n\nnamespace App;\n\nclass Greeter\n{\n    public function hello(): string\n    {\n        return \'hi\';\n    }\n}\n')
  write(join(root, 'php', 'public', 'index.php'), '<?php\n\nrequire __DIR__ . \'/../src/Greeter.php\';\n\n$greeter = new \\App\\Greeter();\n$text = $greeter->hello();\necho $text;\n')

  write(join(root, 'c', 'math_utils.h'), '#ifndef MATH_UTILS_H\n#define MATH_UTILS_H\n\nint add_numbers(int left, int right);\n\n#endif\n')
  write(join(root, 'c', 'math_utils.c'), '#include "math_utils.h"\n\nint add_numbers(int left, int right) {\n    return left + right;\n}\n')
  write(join(root, 'c', 'main.c'), '#include <stdio.h>\n#include "math_utils.h"\n\nint main(void) {\n    int sum = add_numbers(2, 3);\n    printf("%d\\n", sum);\n    return 0;\n}\n')

  write(join(root, 'cpp', 'math.hpp'), '#pragma once\n\nint add_numbers(int left, int right);\n')
  write(join(root, 'cpp', 'math.cpp'), '#include "math.hpp"\n\nint add_numbers(int left, int right) {\n    return left + right;\n}\n')
  write(join(root, 'cpp', 'main.cpp'), '#include <iostream>\n#include "math.hpp"\n\nint main() {\n    auto sum = add_numbers(2, 3);\n    std::cout << sum;\n}\n')

  return [
    { name: 'Python (pyright)', ext: '.py', root: join(root, 'python'), file: join(root, 'python', 'app.py'), line: 4, character: 12, target: 'lib.py' },
    { name: 'TypeScript (tsserver)', ext: '.ts', root: join(root, 'ts'), file: join(root, 'ts', 'src', 'main.ts'), line: 2, character: 15, target: 'math.ts' },
    { name: 'JavaScript (tsserver)', ext: '.js', root: join(root, 'js'), file: join(root, 'js', 'app.js'), line: 2, character: 14, target: 'lib.js' },
    { name: 'PHP (dsh-lsp-php)', ext: '.php', root: join(root, 'php'), file: join(root, 'php', 'public', 'index.php'), line: 4, character: 23, target: 'Greeter.php' },
    { name: 'React TSX (tsserver)', ext: '.tsx', root: join(root, 'react'), file: join(root, 'react', 'src', 'App.tsx'), line: 3, character: 13, target: 'Button.tsx' },
    { name: 'React JSX (tsserver)', ext: '.jsx', root: join(root, 'reactjs'), file: join(root, 'reactjs', 'src', 'App.jsx'), line: 3, character: 13, target: 'Button.jsx' },
    { name: 'C (clangd)', ext: '.c', root: join(root, 'c'), file: join(root, 'c', 'main.c'), line: 4, character: 18, target: ['math_utils.h', 'math_utils.c'] },
    { name: 'C++ (clangd)', ext: '.cpp', root: join(root, 'cpp'), file: join(root, 'cpp', 'main.cpp'), line: 4, character: 18, target: ['math.hpp', 'math.cpp'] },
  ]
}

/**
 * Fake Host context: a live Session whose root is the fixture and one provider
 * that answers the seam query exactly like the registered provider does.
 * @param root - fixture workspace root.
 * @param provider - stdio provider.
 * @returns Host context stand-in.
 */
function context(root, provider) {
  return {
    get(name) {
      if (name === 'sessions') return { get: () => ({ header: { cwd: root } }) }
      if (name === 'lsp') return { query: (request, signal) => provider.query(request, signal) }
      return undefined
    },
  }
}

/** Extensions the catalog knows, for the status table. */
const ALL_EXTENSIONS = ['.py', '.ts', '.tsx', '.js', '.jsx', '.vue', '.php', '.java', '.c', '.cpp', '.go', '.rs', '.cs', '.rb']

const root = mkdtempSync(join(tmpdir(), 'fw-lang-verify-'))
const cases = fixtures(root)
let passed = 0
let failed = 0
console.log('== 定义跳转实测（真实语言服务器 + 真实 Host 路由） ==')
for (const item of cases) {
  const plan = planForExtension(item.ext)
  if (plan.status !== 'ready') {
    console.log(`${item.name}: SKIP (${plan.status})`)
    continue
  }
  const provider = createStdioProvider(serverConfig(recipeForExtension(item.ext), plan.launch))
  const route = createLspQueryRoute(context(item.root, provider))
  const started = Date.now()
  try {
    const payload = await query(route, {
      sessionId: 'session-verify',
      filePath: item.file,
      position: { line: item.line, character: item.character },
    })
    const first = payload.locations?.[0]
    const targetNames = Array.isArray(item.target) ? item.target : [item.target]
    const pass = payload.ok === true && first !== undefined && targetNames.includes(basename(first.path))
    if (pass) {
      passed += 1
      console.log(`${item.name}: PASS → ${basename(first.path)}:${first.line} (${Date.now() - started}ms)`)
    } else {
      failed += 1
      console.log(`${item.name}: FAIL ${JSON.stringify(payload).slice(0, 240)}`)
    }
  } catch (error) {
    failed += 1
    console.log(`${item.name}: ERROR ${String(error).slice(0, 200)}`)
  } finally {
    provider.dispose()
  }
}

console.log('')
console.log('== 语言服务器探测（缺失的扩展名会在点击时弹出安装/复制引导） ==')
for (const extension of ALL_EXTENSIONS) {
  const plan = planForExtension(extension)
  const recipe = recipeForExtension(extension)
  let detail = plan.status
  if (plan.status === 'ready') detail = `ready (${recipe.id})`
  else if (plan.status === 'needs-install') detail = `needs-install (${recipe.packageName ?? recipe.binaryName ?? recipe.id})`
  console.log(`${extension.padEnd(6)} ${detail}`)
}
console.log('')
console.log('Vue: 需要 @vue/language-server@1.8.27（Volar 1.x，进程内 TS）；3.x 会显示 needs-install 并引导安装后重启（见 docs/实现记录.md §32）')
rmSync(root, { recursive: true, force: true })
console.log('')
console.log(`结果：${passed} PASS，${failed} FAIL`)
process.exitCode = failed === 0 ? 0 : 1
