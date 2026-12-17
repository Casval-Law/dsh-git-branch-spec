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

// DSH 插件详情以 omitHtml 渲染（原始 HTML 整段隐藏）：README 的居中 HTML hero
// 只在 DETAIL 中换成等价的纯 Markdown 头，README 本身保持不变。
const DETAIL_HEADERS = {
  'README.md': [
    "# dsh-git-branch-spec",
    "",
    "![dsh-git-branch-spec icon](./plugin/icon.svg)",
    "",
    "**Git 分支规范化 —— 高效优雅地管理仓库**",
    "",
    "面向 DSH 的任务驱动型 Git 分支模型规范与自动化插件。",
    "",
    "四种主流分支模型 · 任务驱动 · 自动化管理",
    "",
    "[![简体中文](https://img.shields.io/badge/lang-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-B85645.svg)](./README.md) [![English](https://img.shields.io/badge/lang-English-3771A4.svg)](./README.en.md)",
    "",
    "[![npm 版本](https://img.shields.io/npm/v/dsh-git-branch-spec.svg?label=version&color=B56C43)](https://www.npmjs.com/package/dsh-git-branch-spec) [![npm 月下载量](https://img.shields.io/npm/dm/dsh-git-branch-spec.svg?label=downloads&color=8A674F)](https://www.npmjs.com/package/dsh-git-branch-spec) [![CI](https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml/badge.svg)](https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml) [![GitHub 星标数](https://img.shields.io/github/stars/Casval-Law/dsh-git-branch-spec.svg?label=stars&color=3B77A1)](https://github.com/Casval-Law/dsh-git-branch-spec/stargazers) [![MIT 许可证](https://img.shields.io/badge/license-MIT-478164.svg)](./LICENSE) [![支持的 DSH 版本：>=0.3.0-rc.2 <0.4.0](https://img.shields.io/badge/DSH-0.3.0--rc.2%2B-4d6bfe)](https://www.npmjs.com/package/@deepseek-ai/dsh?activeTab=versions)",
  ].join('\n'),
  'README.en.md': [
    "# dsh-git-branch-spec",
    "",
    "![dsh-git-branch-spec icon](./plugin/icon.svg)",
    "",
    "**Git branching model specification — manage repositories efficiently and elegantly**",
    "",
    "A task-driven Git branching model specification and automation plugin for DSH.",
    "",
    "Four mainstream branch models · Task-driven · Automated management",
    "",
    "[![简体中文](https://img.shields.io/badge/lang-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-B85645.svg)](./README.md) [![English](https://img.shields.io/badge/lang-English-3771A4.svg)](./README.en.md)",
    "",
    "[![npm version](https://img.shields.io/npm/v/dsh-git-branch-spec.svg?label=version&color=B56C43)](https://www.npmjs.com/package/dsh-git-branch-spec) [![npm monthly downloads](https://img.shields.io/npm/dm/dsh-git-branch-spec.svg?label=downloads&color=8A674F)](https://www.npmjs.com/package/dsh-git-branch-spec) [![CI](https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml/badge.svg)](https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml) [![GitHub stars](https://img.shields.io/github/stars/Casval-Law/dsh-git-branch-spec.svg?label=stars&color=3B77A1)](https://github.com/Casval-Law/dsh-git-branch-spec/stargazers) [![MIT license](https://img.shields.io/badge/license-MIT-478164.svg)](./LICENSE) [![Supported DSH versions: >=0.3.0-rc.2 <0.4.0](https://img.shields.io/badge/DSH-0.3.0--rc.2%2B-4d6bfe)](https://www.npmjs.com/package/@deepseek-ai/dsh?activeTab=versions)",
  ].join('\n'),
};

function render(srcPath, label) {
  const raw = readFileSync(srcPath, 'utf8').replace(/\r\n/g, '\n');
  const hero = /^<div align="center">\n[\s\S]*?\n<\/div>\n+/.exec(raw);
  if (!hero) throw new Error('sync-detail: ' + label + ' 开头缺少 HTML hero 块');
  const src = DETAIL_HEADERS[label] + '\n\n' + raw.slice(hero[0].length);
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
    const next = render(p.src, p.label);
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
  const next = render(p.src, p.label);
  writeFileSync(p.dest, next, 'utf8');
  console.log('sync-detail: 已写入 ' + p.dest + '（' + next.length + ' 字符）');
}
