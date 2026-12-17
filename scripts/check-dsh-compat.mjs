#!/usr/bin/env node
// DSH 版本检查：plugin/package.json 的 engines.dsh 必须覆盖 GitHub Releases
// 上最新的 dsh-v* 标签。CI 与 release（npm publish 之前）都会运行；不通过就
// 退出 1，提示先做适配。
//
// 用法: node scripts/check-dsh-compat.mjs [--latest dsh-v0.3.0-rc.2]
//   --latest 跳过网络检索，供离线判断 / 单测注入。

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const PKG = join(root, 'plugin', 'package.json');
const API = 'https://api.github.com/repos/deepseek-ai/deepseek-harness/releases?per_page=100';
const ATOM = 'https://github.com/deepseek-ai/deepseek-harness/releases.atom';

export function parseSemver(text) {
  const s = String(text).trim().replace(/^v/, '');
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(s);
  if (!m) return null;
  return { major: +m[1], minor: +m[2], patch: +m[3], pre: m[4] ? m[4].split('.') : [] };
}

export function compareSemver(a, b) {
  const pa = typeof a === 'string' ? parseSemver(a) : a;
  const pb = typeof b === 'string' ? parseSemver(b) : b;
  if (!pa || !pb) throw new Error('invalid semver');
  for (const k of ['major', 'minor', 'patch']) {
    if (pa[k] !== pb[k]) return pa[k] < pb[k] ? -1 : 1;
  }
  if (pa.pre.length === 0 && pb.pre.length === 0) return 0;
  if (pa.pre.length === 0) return 1;
  if (pb.pre.length === 0) return -1;
  const n = Math.max(pa.pre.length, pb.pre.length);
  for (let i = 0; i < n; i++) {
    const x = pa.pre[i];
    const y = pb.pre[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    if (x === y) continue;
    const xn = /^\d+$/.test(x), yn = /^\d+$/.test(y);
    if (xn && yn) return +x < +y ? -1 : 1;
    if (xn) return -1;
    if (yn) return 1;
    return x < y ? -1 : 1;
  }
  return 0;
}

function parseComparator(token) {
  const m = /^(>=|<=|>|<|=)?(.+)$/.exec(token);
  const op = m[1] || '=';
  const v = parseSemver(m[2]);
  return v ? { op, v } : null;
}

export function parseRange(range) {
  if (typeof range !== 'string' || !range.trim()) return null;
  const clauses = range.split('||').map((c) => c.trim()).filter(Boolean);
  if (clauses.length === 0) return null;
  const out = [];
  for (const clause of clauses) {
    const comps = [];
    for (const tok of clause.split(/\s+/).filter(Boolean)) {
      const c = parseComparator(tok);
      if (!c) return null;
      comps.push(c);
    }
    out.push(comps);
  }
  return out;
}

// 按 includePrerelease 的语义直接比较（预发布参与排序）。
export function satisfiesRange(version, range) {
  const v = parseSemver(version);
  const clauses = parseRange(range);
  if (!v || !clauses) return false;
  return clauses.some((comps) => comps.every((c) => {
    const d = compareSemver(v, c.v);
    if (c.op === '>=') return d >= 0;
    if (c.op === '<=') return d <= 0;
    if (c.op === '>') return d > 0;
    if (c.op === '<') return d < 0;
    return d === 0;
  }));
}

export function pickLatestDshTag(tags) {
  const versions = [];
  for (const t of tags) {
    if (typeof t !== 'string' || !t.startsWith('dsh-v')) continue;
    const v = parseSemver(t.slice(5));
    if (v) versions.push(t);
  }
  if (versions.length === 0) return null;
  let best = versions[0];
  for (const t of versions.slice(1)) {
    if (compareSemver(t.slice(5), best.slice(5)) > 0) best = t;
  }
  return best;
}

async function fetchLatestDshTag() {
  const errors = [];
  if (process.env.GITHUB_TOKEN) {
    try {
      const r = await fetch(API, {
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'dsh-git-branch-spec', Authorization: 'Bearer ' + process.env.GITHUB_TOKEN },
      });
      if (!r.ok) throw new Error('GitHub API HTTP ' + r.status);
      const list = await r.json();
      if (Array.isArray(list)) {
        const tag = pickLatestDshTag(list.filter((x) => !x.draft).map((x) => x.tag_name));
        if (tag) return tag;
      }
      errors.push('GitHub API 无 dsh-v* 标签');
    } catch (e) {
      errors.push('GitHub API: ' + String((e && e.message) || e));
    }
  }
  try {
    const r = await fetch(ATOM, { headers: { 'User-Agent': 'dsh-git-branch-spec' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const text = await r.text();
    const tags = [...text.matchAll(/releases\/tag\/(dsh-v[0-9A-Za-z.\-]+)/g)].map((m) => m[1]);
    const tag = pickLatestDshTag(tags);
    if (tag) return tag;
    errors.push('releases.atom 无 dsh-v* 标签');
  } catch (e) {
    errors.push('releases.atom: ' + String((e && e.message) || e));
  }
  throw new Error('无法获取最新 DSH 标签（' + errors.join('; ') + '）');
}

async function main() {
  const argv = process.argv.slice(2);
  let latest = '';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--latest') latest = argv[++i] || '';
    else if (argv[i].startsWith('--latest=')) latest = argv[i].slice(9);
  }
  if (!latest) latest = await fetchLatestDshTag();
  if (!/^dsh-v/.test(latest)) {
    console.error('check-dsh-compat: 最新标签格式不对: ' + JSON.stringify(latest));
    process.exit(1);
  }
  let pkg;
  try { pkg = JSON.parse(readFileSync(PKG, 'utf8')); } catch (e) {
    console.error('check-dsh-compat: 读不到 ' + PKG + ': ' + e.message);
    process.exit(1);
  }
  const range = pkg.engines && pkg.engines.dsh;
  if (!range) {
    console.error('check-dsh-compat: plugin/package.json 缺少 engines.dsh，无法核对兼容范围。');
    process.exit(1);
  }
  if (!parseRange(range)) {
    console.error('check-dsh-compat: engines.dsh 不是合法的版本范围: ' + JSON.stringify(range));
    process.exit(1);
  }
  const latestVersion = latest.slice(5);
  console.log('check-dsh-compat: engines.dsh = ' + range);
  console.log('check-dsh-compat: 最新 GitHub dsh 标签 = ' + latest);
  if (!satisfiesRange(latestVersion, range)) {
    console.error('check-dsh-compat: FAIL — 最新 DSH ' + latest + ' 不在 engines.dsh 范围内，请先适配再发布。');
    process.exit(1);
  }
  console.log('check-dsh-compat: OK — 最新 DSH ' + latest + ' 在兼容范围内');
}

const isMain = process.argv[1] && resolve(fileURLToPath(import.meta.url)) === resolve(process.argv[1]);
if (isMain) {
  main().catch((e) => {
    console.error('check-dsh-compat: ' + String((e && e.message) || e));
    process.exit(1);
  });
}
