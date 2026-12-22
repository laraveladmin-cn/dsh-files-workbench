/**
 * DOC-22/23/24 recognition and shebang model tests: Dockerfile/Containerfile
 * names, Git config paths, shebang candidates and interpreter parsing, plus
 * switch gating and the shell pending-open marker.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = [
  'src/client/82-code-fold-model.js',
  'src/client/81-code-fold-dockerfile-model.js',
  'src/client/81-code-fold-gitconfig-model.js',
  'src/client/81-code-fold-shell-model.js',
  'src/client/81-code-fold-plain-body.js',
].map(file => readFileSync(join(ROOT, file), 'utf8')).join('\n')
let features = { codeFolding: true }
const model = new Function('getSnapshot', `${source}\nreturn {
  DOCKERFILE_PREVIEW_ID, DOCKERFILE_PREVIEW_KIND,
  GITCONFIG_PREVIEW_ID, GITCONFIG_PREVIEW_KIND,
  SHELL_PREVIEW_ID, SHELL_PREVIEW_KIND,
  dockerfilePreviewIsPath, dockerfilePreviewCanOpen,
  codeFoldLanguageSupportsFolding,
  gitconfigPreviewIsPath, gitconfigPreviewCanOpen,
  shellShebangCandidatePath, shellShebangLanguage, shellShebangLanguageFromText,
  shellPreviewCanOpen, shellPendingOpen,
  plainBodyHighlightLanguage,
  plainBodyContentLanguage,
  phpPlainBodyLanguageFromText,
}`)(() => ({ features }))

test('Dockerfile / Containerfile names are recognised and generic files are not', () => {
  for (const path of [
    'Dockerfile', '/app/.docker/server/Dockerfile', 'Dockerfile.dev', 'Dockerfile.prod.example',
    'Containerfile', 'a/b/containerfile.test', 'DOCKERFILE.DEV',
  ]) {
    assert.equal(model.dockerfilePreviewIsPath(path), true, path)
  }
  for (const path of [
    'build.dev', 'docker-compose.yml', 'DockerfileX', 'MyDockerfile', 'container',
    'app.dockerfile.txt.bak', '.dockerignore', 'config/foo.dockerfile', '',
  ]) {
    assert.equal(model.dockerfilePreviewIsPath(path), false, path)
  }
  assert.equal(model.DOCKERFILE_PREVIEW_ID, 'dsh-files-workbench/dockerfile-fold')
  assert.equal(model.DOCKERFILE_PREVIEW_KIND, 'files-workbench-dockerfile-preview')
})

test('Dockerfile preview does not advertise folding (P1 not implemented)', () => {
  assert.equal(model.codeFoldLanguageSupportsFolding('dockerfile'), false)
  assert.equal(model.codeFoldLanguageSupportsFolding('nginx'), true)
  assert.equal(model.codeFoldLanguageSupportsFolding('sql'), true)
})

test('Git config paths are recognised without matching plain config files', () => {
  for (const path of [
    '.git/config', '/repo/.git/config', 'repo/.git/config.worktree', 'repo/.git/worktrees/wt/config',
    'repo/.git/modules/lib/config', 'C:\\repo\\.git\\config', '.gitmodules', 'sub/.gitmodules',
    '.gitconfig', 'home/gitconfig', '/home/u/.gitconfig', 'C:\\repo\\.git\\CONFIG',
  ]) {
    assert.equal(model.gitconfigPreviewIsPath(path), true, path)
  }
  for (const path of [
    'config', 'app/config', 'config/app.json', '.git/config.txt', 'config.worktree',
    '.git/HEAD', 'myconfig', '.gitignore', 'configs/config', '',
  ]) {
    assert.equal(model.gitconfigPreviewIsPath(path), false, path)
  }
  assert.equal(model.GITCONFIG_PREVIEW_ID, 'dsh-files-workbench/gitconfig-fold')
  assert.equal(model.GITCONFIG_PREVIEW_KIND, 'files-workbench-gitconfig-preview')
})

test('host plain-body highlighting dispatches only exact Dockerfile / Git config paths', () => {
  for (const path of [
    '.git/config', '/repo/.git/config', 'repo/.git/config.worktree', 'repo/.git/worktrees/wt/config',
    'repo/.git/modules/lib/config', 'C:\\repo\\.git\\config', '.gitmodules', 'sub/.gitmodules',
    '.gitconfig', 'home/gitconfig', '/home/u/.gitconfig',
  ]) {
    assert.equal(model.plainBodyHighlightLanguage(path), 'gitconfig', path)
  }
  for (const path of ['Dockerfile', '/app/Dockerfile.dev', 'Containerfile', 'sub/Containerfile.prod']) {
    assert.equal(model.plainBodyHighlightLanguage(path), 'dockerfile', path)
  }
  for (const path of [
    'config', 'app/config', 'config/app.json', '.git/config.txt', 'config.worktree',
    '.git/HEAD', 'myconfig', '.gitignore', 'app.ini', 'app.conf', 'nginx.conf',
    'docker-compose.yml', '', 'README.md',
  ]) {
    assert.equal(model.plainBodyHighlightLanguage(path), '', path)
  }
})

test('DOC-31 composer.lock uses the plain-body JSON path without claiming other lock files', () => {
  for (const path of ['composer.lock', '/repo/server/composer.lock', 'x.composer.lock', 'C:\\repo\\COMPOSER.LOCK']) {
    assert.equal(model.plainBodyHighlightLanguage(path), 'composerlock', path)
  }
  for (const path of ['Cargo.lock', 'poetry.lock', 'yarn.lock', 'Gemfile.lock', 'foo.lock', 'composer.lock.bak', 'mycomposer.lock', 'composer-lock', '']) {
    assert.notEqual(model.plainBodyHighlightLanguage(path), 'composerlock', path)
  }
})

test('DOC-32 v0.4 extensionless LICENSE/README and similar names use the line-number plain-body path', () => {
  for (const path of ['LICENSE', '/repo/LICENSE', 'server/LICENSE.txt'.replace('.txt',''), 'README', 'CHANGELOG', 'NOTICE', 'AUTHORS', 'LICENCE']) {
    assert.equal(model.plainBodyHighlightLanguage(path), 'plaintext', path)
  }
  for (const path of ['LICENSE.md', 'README.rst', 'LICENSEX', 'myLICENSE', 'Makefile', 'package.json', '']) {
    assert.notEqual(model.plainBodyHighlightLanguage(path), 'plaintext', path)
  }
})

test('host plain-body shebang dispatch recognises shell candidates from the first line', () => {
  assert.equal(model.plainBodyContentLanguage('.githooks/post-commit', '#!/bin/sh\nset -eu\nif true; then\n  echo ok\nfi\n'), 'shell')
  assert.equal(model.plainBodyContentLanguage('.git/hooks/applypatch-msg.sample', '#!/usr/bin/env bash\n'), 'shell')
  assert.equal(model.plainBodyContentLanguage('bin/deploy', '#!/usr/bin/env -S zsh -e\n'), 'shell')
  assert.equal(model.plainBodyContentLanguage('bin/deploy', '#!/usr/bin/env python3\n'), '')
  assert.equal(model.plainBodyContentLanguage('bin/deploy', 'echo hi\n'), '')
  assert.equal(model.plainBodyContentLanguage('README.md', '#!/bin/sh\n'), '')
  assert.equal(model.plainBodyContentLanguage('Dockerfile', '#!/bin/sh\n'), 'dockerfile')
  assert.equal(model.plainBodyContentLanguage('.git/config', '#!/bin/sh\n'), 'gitconfig')
})

test('host plain-body content sniff recognises PHP opening tags for .php_cs and unknown suffixes', () => {
  for (const text of [
    '<?php\nreturn true;\n',
    '  \n\t<?php echo 1;\n',
    '\uFEFF<?php\necho 1;\n',
    '#!/usr/bin/env php\n<?php\necho 1;\n',
    '<?php',
  ]) {
    assert.equal(model.phpPlainBodyLanguageFromText(text), 'php', JSON.stringify(text.slice(0, 30)))
  }
  for (const text of [
    'A PHP example follows: <?php echo 1; ?>',
    '# PHP example\n\n```php\n<?php echo 1;\n```',
    '<?phpx echo 1;',
    '<?xml version="1.0"?>',
    '',
  ]) {
    assert.equal(model.phpPlainBodyLanguageFromText(text), '', JSON.stringify(text.slice(0, 30)))
  }
  assert.equal(model.plainBodyContentLanguage('.php_cs', '<?php\nreturn [];\n'), 'php')
  assert.equal(model.plainBodyContentLanguage('/vendor/pkg/.php_cs.dist', '\uFEFF<?php\nreturn [];\n'), 'php')
  assert.equal(model.plainBodyContentLanguage('scripts/php-config', '<?php\nreturn [];\n'), 'php')
  assert.equal(model.plainBodyContentLanguage('notes.txt', 'PHP example: <?php echo 1;'), '')
  assert.equal(model.plainBodyContentLanguage('.githooks/post-commit', '#!/bin/sh\nif true; then\n  echo ok\nfi\n'), 'shell')
  assert.equal(model.plainBodyContentLanguage('Dockerfile', '<?php\n'), 'dockerfile')
  assert.equal(model.plainBodyContentLanguage('.git/config', '<?php\n'), 'gitconfig')
})

test('shebang sniff candidates are extensionless or .sample files only', () => {
  for (const path of [
    '.githooks/post-commit', '/repo/.git/hooks/applypatch-msg.sample', 'bin/script',
    'a/b.SAMPLE', 'scripts/deploy',
  ]) {
    assert.equal(model.shellShebangCandidatePath(path), true, path)
  }
  for (const path of [
    '.git/config', 'README.md', 'a.sh', 'a.txt', '.env', '.gitignore', 'index.js', '',
  ]) {
    assert.equal(model.shellShebangCandidatePath(path), false, path)
  }
  assert.equal(model.SHELL_PREVIEW_ID, 'dsh-files-workbench/shell-fold')
  assert.equal(model.SHELL_PREVIEW_KIND, 'files-workbench-shell-preview')
})

test('the shebang parser maps sh/bash/zsh (direct and env forms) to shell', () => {
  const positives = [
    '#!/bin/sh', '#!/bin/bash -e', '#!/usr/bin/zsh', '#!/usr/bin/env bash',
    '#!/usr/bin/env -S bash -e', '#!/usr/bin/env sh', '#!/usr/bin/env -i FOO=1 zsh',
    '#!/bin/env bash', '\uFEFF#!/bin/sh', '#!/bin/sh\r',
  ]
  for (const line of positives) assert.equal(model.shellShebangLanguage(line), 'shell', JSON.stringify(line))
  const negatives = [
    '#!/usr/bin/env python3', '#!/usr/bin/env php', '#!/usr/bin/env node', '#!/bin/node',
    '# not a shebang', '', '#!/', '#!/usr/bin/env -S node -e x', '#!/bin/python',
  ]
  for (const line of negatives) assert.equal(model.shellShebangLanguage(line), '', JSON.stringify(line))
  assert.equal(model.shellShebangLanguageFromText('#!/usr/bin/env bash\nset -eu\n'), 'shell')
  assert.equal(model.shellShebangLanguageFromText('set -eu\n#!/bin/sh\n'), '')
  assert.equal(model.shellShebangLanguageFromText('#!/usr/bin/env php\nif ($x) {}\n'), '')
})

test('switch gating and the shell pending-open marker gate claims', () => {
  features = { codeFolding: true }
  assert.equal(model.dockerfilePreviewCanOpen('a', 'Dockerfile'), true)
  assert.equal(model.gitconfigPreviewCanOpen('a', '.git/config'), true)
  assert.equal(model.shellPreviewCanOpen('dsh-resource://file/session/s/hooks/post-commit', 'hooks/post-commit'), false)
  model.shellPendingOpen.add('dsh-resource://file/session/s/hooks/post-commit')
  assert.equal(model.shellPreviewCanOpen('dsh-resource://file/session/s/hooks/post-commit', 'hooks/post-commit'), true)
  assert.equal(model.shellPreviewCanOpen('dsh-resource://file/session/s/hooks/post-commit', 'hooks/post-commit.sh'), false)
  model.shellPendingOpen.clear()
  features = { codeFolding: false }
  assert.equal(model.dockerfilePreviewCanOpen('a', 'Dockerfile'), false)
  assert.equal(model.gitconfigPreviewCanOpen('a', '.git/config'), false)
  model.shellPendingOpen.add('dsh-resource://file/session/s/hooks/post-commit')
  assert.equal(model.shellPreviewCanOpen('dsh-resource://file/session/s/hooks/post-commit', 'hooks/post-commit'), false)
  model.shellPendingOpen.clear()
})
