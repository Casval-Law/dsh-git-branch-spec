#!/usr/bin/env node
// npm 源码提交与 provenance 校验：发布后确认 registry 的 gitHead、SLSA 证明
// 和工作流引用的提交一致，避免缺少 gitHead 或 provenance 指向错误提交。
// 发布后由 release.yml 调用；本地可指定 --version / --commit 校验已发布版本。
//
// 用法: node scripts/verify-npm-source.mjs [--version 0.1.1] [--commit <sha>]
//        [--retries 180] [--delay-ms 5000]（默认最多等待约 15 分钟）

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const PKG = join(root, 'plugin', 'package.json');
const REGISTRY = 'https://registry.npmjs.org';
const PROVENANCE = 'https://slsa.dev/provenance/v1';
// npm publish 后 registry 元数据经 CDN 传播可能延迟数分钟；默认给 180 次 × 5 秒的等待窗口（约 15 分钟）。
const DEFAULT_RETRIES = 180;
const DEFAULT_DELAY_MS = 5000;

function parseArgs(argv) {
  const out = { version: '', commit: '', retries: DEFAULT_RETRIES, delayMs: DEFAULT_DELAY_MS, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`${arg} 缺少参数值`);
      return argv[++i];
    };
    if (arg === '--version') out.version = next();
    else if (arg === '--commit') out.commit = next();
    else if (arg === '--retries') out.retries = Number(next());
    else if (arg === '--delay-ms') out.delayMs = Number(next());
    else if (arg === '--help' || arg === '-h') out.help = true;
    else throw new Error(`未知参数: ${arg}`);
  }
  if (!Number.isInteger(out.retries) || out.retries < 0) throw new Error('--retries 必须是非负整数');
  if (!Number.isFinite(out.delayMs) || out.delayMs < 0) throw new Error('--delay-ms 必须是非负数');
  return out;
}

function normalizeRepo(url) {
  return String(url || '').replace(/^git\+/, '').replace(/\.git$/, '').replace(/\/+$/, '').toLowerCase();
}

function resolveCommit(commit, version) {
  const given = String(commit || process.env.GITHUB_SHA || '').trim().toLowerCase();
  if (/^[0-9a-f]{40}$/.test(given)) return given;
  const ref = given || `v${version}^{commit}`;
  try {
    const full = execFileSync('git', ['rev-parse', '--verify', ref], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim().toLowerCase();
    if (/^[0-9a-f]{40}$/.test(full)) return full;
  } catch {}
  throw new Error(`无法确定期望提交（${given || `v${version}`}），请用 --commit 指定完整提交 SHA`);
}

async function fetchJson(url) {
  let res;
  try {
    res = await fetch(url, { headers: { 'User-Agent': 'dsh-git-branch-spec-release-check', Accept: 'application/json' } });
  } catch (err) {
    return { error: `请求失败: ${err.message}`, retryable: true };
  }
  if (res.status === 404) return { error: `HTTP 404: ${url}`, retryable: true };
  if (!res.ok) return { error: `HTTP ${res.status}: ${url}`, retryable: res.status >= 500 };
  try {
    return { data: await res.json() };
  } catch (err) {
    return { error: `响应不是合法 JSON: ${url}`, retryable: true };
  }
}

async function fetchWithRetry(label, url, retries, delayMs, log) {
  for (let attempt = 0; ; attempt++) {
    const result = await fetchJson(url);
    if (result.data) return result.data;
    if (!result.retryable || attempt >= retries) throw new Error(`${label}失败（已尝试 ${attempt + 1} 次）：${result.error}`);
    log(`等待${label}（${attempt + 1}/${retries} 次重试）：${result.error}`);
    await new Promise((resolveDelay) => setTimeout(resolveDelay, delayMs));
  }
}

function decodeProvenance(attestations, name, version) {
  const list = Array.isArray(attestations) ? attestations : [];
  const item = list.find((entry) => entry?.predicateType === PROVENANCE);
  if (!item) throw new Error('attestations 中没有 SLSA provenance v1');
  const payload = item.bundle?.dsseEnvelope?.payload;
  if (!payload) throw new Error('provenance 缺少 dsseEnvelope.payload');
  let statement;
  try {
    statement = JSON.parse(Buffer.from(payload, 'base64').toString('utf8'));
  } catch (err) {
    throw new Error(`无法解析 provenance payload: ${err.message}`);
  }
  if (statement.predicateType !== PROVENANCE) throw new Error(`provenance predicateType 异常: ${statement.predicateType}`);
  const subject = (statement.subject || []).find((entry) => entry?.name === `pkg:npm/${name}@${version}`);
  if (!subject) throw new Error(`provenance 的 subject 不包含 pkg:npm/${name}@${version}`);
  return statement.predicate || {};
}

export async function verifyNpmSource(options = {}) {
  const pkg = JSON.parse(readFileSync(PKG, 'utf8'));
  const version = String(options.version || pkg.version || '').trim();
  const retries = options.retries ?? 8;
  const delayMs = options.delayMs ?? 3000;
  const log = options.log || console.log;
  if (!version) throw new Error('plugin/package.json 缺少 version');
  if (!pkg.name) throw new Error('plugin/package.json 缺少 name');
  const expectedCommit = resolveCommit(options.commit, version);
  const repoUrl = normalizeRepo(pkg.repository?.url);
  if (!repoUrl) throw new Error('plugin/package.json 缺少 repository.url');

  const metaUrl = `${REGISTRY}/${encodeURIComponent(pkg.name)}/${encodeURIComponent(version)}`;
  const metadata = await fetchWithRetry('读取 npm 元数据', metaUrl, retries, delayMs, log);
  if (metadata.name !== pkg.name) throw new Error(`npm 包名不一致: ${metadata.name} != ${pkg.name}`);
  if (metadata.version !== version) throw new Error(`npm 版本不一致: ${metadata.version} != ${version}`);
  const gitHead = String(metadata.gitHead || '').toLowerCase();
  if (!/^[0-9a-f]{40}$/.test(gitHead)) throw new Error(`npm ${version} 的 registry 元数据缺少有效 gitHead（实际: ${metadata.gitHead || '空'}）`);
  if (gitHead !== expectedCommit) throw new Error(`gitHead ${gitHead} 与期望提交 ${expectedCommit} 不一致`);
  if (!metadata.dist?.attestations?.url) throw new Error(`npm ${version} 缺少 provenance attestation（dist.attestations）`);

  const attestation = await fetchWithRetry('读取 npm provenance', metadata.dist.attestations.url, retries, delayMs, log);
  const predicate = decodeProvenance(attestation.attestations, pkg.name, version);
  const build = predicate.buildDefinition || {};
  const workflow = build.externalParameters?.workflow || {};
  if (normalizeRepo(workflow.repository) !== repoUrl) {
    throw new Error(`provenance 来源仓库 ${workflow.repository || '空'} 与 package.json 的 ${pkg.repository.url} 不一致`);
  }
  if (workflow.ref !== `refs/tags/v${version}`) throw new Error(`provenance 工作流引用 ${workflow.ref || '空'} 不是 refs/tags/v${version}`);
  if (workflow.path !== '.github/workflows/release.yml') throw new Error(`provenance 工作流路径 ${workflow.path || '空'} 不是 .github/workflows/release.yml`);
  const eventName = build.internalParameters?.github?.event_name;
  if (eventName !== 'push') throw new Error(`provenance 发布事件 ${eventName || '空'} 不是 push`);
  const deps = Array.isArray(build.resolvedDependencies) ? build.resolvedDependencies : [];
  const commits = deps.map((dep) => String(dep?.digest?.gitCommit || '').toLowerCase()).filter(Boolean);
  if (commits.length === 0) throw new Error('provenance 的 resolvedDependencies 缺少 gitCommit');
  if (!commits.every((commit) => commit === gitHead)) throw new Error(`provenance 提交 ${commits.join(', ')} 与 gitHead ${gitHead} 不一致`);

  const summary = { name: pkg.name, version, gitHead, provenanceCommit: commits[0], workflowRef: workflow.ref, repository: workflow.repository };
  log(`npm 源码提交校验通过: ${pkg.name}@${version}`);
  log(`  gitHead: ${gitHead}`);
  log(`  provenance gitCommit: ${commits.join(', ')}`);
  log(`  workflow: ${workflow.repository} ${workflow.path} (${workflow.ref}, ${eventName})`);
  return summary;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(`用法: node scripts/verify-npm-source.mjs [--version 0.1.1] [--commit <sha>] [--retries ${DEFAULT_RETRIES}] [--delay-ms ${DEFAULT_DELAY_MS}]`);
    return;
  }
  await verifyNpmSource(args);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`verify-npm-source: ${err.message}`);
    process.exit(1);
  });
}
