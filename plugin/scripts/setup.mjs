#!/usr/bin/env node
// Install self-check for dsh-git-branch-spec. Verifies the sidecar, git, and the
// plugin package. `--build` tries to build the sidecar when it is missing.
// Usage: node scripts/setup.mjs [--build]

import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const pluginRoot = dirname(here);
const wantBuild = process.argv.includes('--build');

let problems = 0;

console.log('node: ' + process.version);

const g = spawnSync('git', ['--version'], { encoding: 'utf8' });
if (g.status === 0) {
  console.log('git: ' + g.stdout.trim());
} else {
  console.log('git: MISSING — install git');
  problems++;
}

const exeName = process.platform === 'win32' ? 'dsh-git-branch-spec-core.exe' : 'dsh-git-branch-spec-core';
const exePath = join(pluginRoot, 'bin', exeName);
let hasExe = existsSync(exePath);
if (hasExe) {
  console.log('sidecar: ' + exePath);
} else {
  console.log('sidecar: MISSING (' + exePath + ')');
  if (wantBuild) {
    console.log('building sidecar...');
    const b = spawnSync(process.execPath, [join(pluginRoot, 'scripts', 'build-core.mjs')], { stdio: 'inherit' });
    hasExe = existsSync(exePath);
    console.log('sidecar after build: ' + (hasExe ? 'OK' : 'STILL MISSING'));
  }
  if (!hasExe) problems++;
}

console.log('plugin package: ' + (existsSync(join(pluginRoot, 'package.json')) ? 'OK' : 'MISSING'));

if (problems > 0) {
  console.log('\n需要修复：' + (!hasExe ? '运行 node scripts/build-core.mjs 构建 sidecar（需 Rust 工具链）' : '请检查系统 git'));
  process.exit(1);
}
console.log('\n自检通过。');
