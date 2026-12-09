#!/usr/bin/env node
// Build the Rust sidecar (release) and copy the executable into plugin/bin,
// so the bundle ships a ready-to-run core.

import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const core = join(root, 'core');

console.log('[build-core] cargo build --release …');
execFileSync('cargo', ['build', '--release'], { cwd: core, stdio: 'inherit' });

const exeName = process.platform === 'win32' ? 'dsh-git-branch-spec-core.exe' : 'dsh-git-branch-spec-core';
const src = join(core, 'target', 'release', exeName);
const destDir = join(root, 'plugin', 'bin');
mkdirSync(destDir, { recursive: true });
cpSync(src, join(destDir, exeName));
console.log('[build-core] copied →', join(destDir, exeName));
