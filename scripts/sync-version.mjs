#!/usr/bin/env node
// Single-source version sync: plugin/package.json's "version" is the source
// of truth. This script writes (or --check verifies) the other copies:
//   - root package.json "version"
//   - plugin/client.js const VERSION
//   - CONTRIBUTING.md status line
// Run `node scripts/sync-version.mjs` after editing plugin/package.json;
// CI runs `node scripts/sync-version.mjs --check` to prevent drift.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const SOURCE = join(root, 'plugin', 'package.json');

export function versionTargets(version) {
  return [
    {
      file: join(root, 'package.json'),
      re: /"version":\s*"[^"]+"/,
      want: '"version": "' + version + '"',
      label: 'package.json',
    },
    {
      file: join(root, 'plugin', 'client.js'),
      re: /^[ \t]*const VERSION = '[^']*';$/m,
      want: "    const VERSION = '" + version + "';",
      label: 'plugin/client.js',
    },
    {
      file: join(root, 'CONTRIBUTING.md'),
      re: /^> \*\*v[^*\n]+\*\*, published to npm and GitHub\.$/m,
      want: '> **v' + version + '**, published to npm and GitHub.',
      label: 'CONTRIBUTING.md',
    },
  ];
}

function main() {
  const check = process.argv.includes('--check');
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(SOURCE, 'utf8'));
  } catch (e) {
    console.error('sync-version: 读不到 ' + SOURCE + ': ' + e.message);
    process.exit(2);
  }
  const version = String(pkg.version || '');
  if (!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(version)) {
    console.error('sync-version: plugin/package.json 的 version 不是合法版本号: ' + JSON.stringify(version));
    process.exit(1);
  }
  let bad = 0;
  for (const t of versionTargets(version)) {
    const src = readFileSync(t.file, 'utf8');
    const cur = (src.match(t.re) || [null])[0];
    if (cur === t.want) {
      if (!check) console.log('sync-version: 已一致 ' + t.label);
      continue;
    }
    if (check) {
      bad++;
      console.error('sync-version: 不一致 ' + t.label + ': 当前 ' + JSON.stringify(cur) + ' → 期望 ' + JSON.stringify(t.want));
    } else {
      const next = cur ? src.replace(t.re, t.want) : src + '';
      writeFileSync(t.file, next, 'utf8');
      console.log('sync-version: 已更新 ' + t.label + ' → ' + version);
    }
  }
  if (check) {
    if (bad) { console.error('sync-version: 共 ' + bad + ' 处不一致，请运行 npm run sync:version'); process.exit(1); }
    console.log('sync-version: 已同步（--check OK）');
  }
}

const isMain = process.argv[1] && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isMain) main();
