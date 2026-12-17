#!/usr/bin/env node
// Generate the plugin's shipped detail (plugin/docs/DETAIL.md) from the repo's
// single source of truth, the root README.md. Run `--check` in CI to prevent
// drift; `prepack` runs it automatically before npm publish / pack.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pluginRoot = dirname(here);
const repoRoot = dirname(pluginRoot);
const README = join(repoRoot, 'README.md');
const DEST = join(pluginRoot, 'docs', 'DETAIL.md');
const REPO_BLOB = 'https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/';
const RAW_BLOB = 'https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/';

if (!existsSync(README)) {
  console.error('sync-detail: 找不到根 README：' + README);
  console.error('sync-detail: 请在完整仓库内运行（不要把 plugin/ 单独拷出后执行）。');
  process.exit(2);
}

// Normalize line endings, then make every relative README link absolute so it
// still works inside the plugin-detail view (which is not served from GitHub).
// Markdown images are loaded by the browser as media, so their src must point
// at raw.githubusercontent.com; ordinary links still open the GitHub blob page.
const src = readFileSync(README, 'utf8').replace(/\r\n/g, '\n');
const withRawImages = src.replace(/!\[([^\]]*)\]\(\.\/(docs\/images\/[^)\s]+)\)/g, (_m, alt, p) => '![' + alt + '](' + RAW_BLOB + p + ')');
const out = withRawImages.replace(/\]\(\.\/([^)\s]+)\)/g, (_m, p) => '](' + REPO_BLOB + p + ')');
const next = out.endsWith('\n') ? out : out + '\n';

const check = process.argv.includes('--check');
if (check) {
  let cur = '';
  try { cur = readFileSync(DEST, 'utf8').replace(/\r\n/g, '\n'); } catch {}
  if (cur === next) {
    console.log('sync-detail: 已同步（--check OK）');
    process.exit(0);
  }
  console.error('sync-detail: DETAIL 与 README 不一致，请运行 npm run sync:detail');
  const a = cur.split('\n');
  const b = next.split('\n');
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  console.error('  首个差异在第 ' + (i + 1) + ' 行：');
  console.error('  - 当前：' + String(a[i] || '').slice(0, 160));
  console.error('  + 期望：' + String(b[i] || '').slice(0, 160));
  process.exit(1);
}

writeFileSync(DEST, next, 'utf8');
console.log('sync-detail: 已写入 ' + DEST + '（' + next.length + ' 字符）');
