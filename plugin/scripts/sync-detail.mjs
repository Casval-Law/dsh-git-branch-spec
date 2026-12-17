#!/usr/bin/env node
// Generate the plugin's shipped details from the repo README sources:
// README.md -> plugin/docs/DETAIL.md, README.en.md -> plugin/docs/DETAIL.en.md.
// Run with --check in CI to prevent drift; prepack runs it before npm publish/pack.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pluginRoot = dirname(here);
const repoRoot = dirname(pluginRoot);
const REPO_BLOB = 'https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/';
const RAW_BLOB = 'https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/';
const PAIRS = [
  { src: join(repoRoot, 'README.md'), dest: join(pluginRoot, 'docs', 'DETAIL.md'), label: 'README.md' },
  { src: join(repoRoot, 'README.en.md'), dest: join(pluginRoot, 'docs', 'DETAIL.en.md'), label: 'README.en.md' },
];

for (const p of PAIRS) {
  if (!existsSync(p.src)) {
    console.error('sync-detail: 找不到 ' + p.label + '：' + p.src);
    console.error('sync-detail: 请在完整仓库内运行（不要把 plugin/ 单独拷出后执行）。');
    process.exit(2);
  }
}

function render(srcPath) {
  const src = readFileSync(srcPath, 'utf8').replace(/\r\n/g, '\n');
  // Markdown images and HTML <img src> must use raw.githubusercontent.com;
  // ordinary links use the GitHub blob page. In-page #anchors are untouched.
  const withRawMdImages = src.replace(/!\[([^\]]*)\]\(\.\/([^)\s]+)\)/g, (_m, alt, p) => '![' + alt + '](' + RAW_BLOB + p + ')');
  const withRawHtmlImages = withRawMdImages.replace(/(<img\b[^>]*\bsrc=")\.\/([^"]+)(")/g, (_m, a, p, b) => a + RAW_BLOB + p + b);
  const withBlobMdLinks = withRawHtmlImages.replace(/\]\(\.\/([^)\s]+)\)/g, (_m, p) => '](' + REPO_BLOB + p + ')');
  const withBlobHtmlLinks = withBlobMdLinks.replace(/(<a\b[^>]*\bhref=")\.\/([^"]+)(")/g, (_m, a, p, b) => a + REPO_BLOB + p + b);
  return withBlobHtmlLinks.endsWith('\n') ? withBlobHtmlLinks : withBlobHtmlLinks + '\n';
}

const check = process.argv.includes('--check');
if (check) {
  let bad = false;
  for (const p of PAIRS) {
    const next = render(p.src);
    let cur = '';
    try { cur = readFileSync(p.dest, 'utf8').replace(/\r\n/g, '\n'); } catch {}
    if (cur === next) continue;
    bad = true;
    console.error('sync-detail: ' + p.label + ' 生成的 DETAIL 不一致，请运行 npm run sync:detail');
    const a = cur.split('\n');
    const b = next.split('\n');
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    console.error('  首个差异在第 ' + (i + 1) + ' 行：');
    console.error('  - 当前：' + String(a[i] || '').slice(0, 160));
    console.error('  + 期望：' + String(b[i] || '').slice(0, 160));
  }
  if (bad) process.exit(1);
  console.log('sync-detail: 已同步（--check OK，2 份 DETAIL）');
  process.exit(0);
}

for (const p of PAIRS) {
  const next = render(p.src);
  writeFileSync(p.dest, next, 'utf8');
  console.log('sync-detail: 已写入 ' + p.dest + '（' + next.length + ' 字符）');
}
