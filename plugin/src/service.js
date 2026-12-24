// Shared operation layer — the single implementation used by both the panel HTTP
// routes and the `git_branch_model` agent tool.
//
// Model-state additions: the plugin keeps an authoritative, human-readable model
// record at `<repo>/.dsh/config/dsh-git-branch-spec/branch-model.json` (local
// only, excluded via `.git/info/exclude`). `modelStatus` reads it (with a detect
// fallback), `applyModel` applies or converts a model (config-level swap +
// required long-lived branches), and `reconcile` repairs drift on panel open.

import { promises as fsp, readFileSync } from 'node:fs';
import { join, dirname, isAbsolute } from 'node:path';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { canCommit as policyCanCommit, classify as policyClassify } from '../scripts/branch-policy.mjs';
import { wrapService } from './i18n.js';

const MODELS = ['git-flow', 'github-flow', 'gitlab-flow', 'trunk-based'];
const PLUGIN_VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;

// Human-readable choices for the no-model question (same labels / intros as
// the panel's MODELS). A no-model response must be self-describing so the
// assistant can ask the user in plain words instead of guessing a model id.
const MODEL_CHOICES = [
  { id: 'git-flow', label: 'Git Flow', recommended: true, intro: '经典 Git Flow：用长期分支与多类临时分支，支撑「定期版本发布」的中大型项目。' },
  { id: 'github-flow', label: 'GitHub Flow', recommended: false, intro: 'GitHub Flow：只有一条长期 main 和短期的 feature 分支，合并即发布，适合持续部署。' },
  { id: 'gitlab-flow', label: 'GitLab Flow', recommended: false, intro: 'GitLab Flow：以 main 为基线，叠加环境分支（staging/production）或发布分支，环境驱动交付。' },
  { id: 'trunk-based', label: 'Trunk-Based', recommended: false, intro: 'Trunk-Based：只保留 main（唯一主干），用短期分支或直接提交，高频集成。' },
];

// 版本升级规则由用户首次在任务完成时选择并持久化到仓库本地配置；插件不预设默认规则。
const VERSION_RULES = ['semver', 'semver-always', 'always-patch', 'manual'];
const VERSION_RULE_CHOICES = [
  { id: 'semver', label: '严格语义化版本', intro: '有不兼容变更升 major，有 feat 升 minor，有 fix/perf 升 patch；仅文档、杂务等不升级。' },
  { id: 'semver-always', label: '语义化并始终升级', intro: '有不兼容变更升 major，有 feat 升 minor；其余任何提交都升 patch。' },
  { id: 'always-patch', label: '始终只升 patch', intro: '只要任务分支相对目标分支有新提交，就建议 patch 版本加一。' },
  { id: 'manual', label: '不自动建议', intro: '只报告当前版本，不自动建议升级；需要时由你手动决定版本号。' },
];

function notRepoNeedInput() {
  return {
    ok: true,
    data: { needInput: true, reason: 'not-repo', hint: '影响：当前目录还不是 Git 仓库，插件无法管理分支。\n下一步：在面板点「创建 git 仓库」，或换到 Git 仓库目录后再试。' },
  };
}

function noGitNeedInput() {
  return {
    ok: true,
    data: { needInput: true, reason: 'no-git', hint: '影响：没有找到系统 Git，插件无法管理分支。\n下一步：安装 Git（git --version 能运行）后重试。' },
  };
}

function noModelNeedInput(previouslyDeclined = false) {
  const reminder = previouslyDeclined
    ? '\n提醒：上次用户选了「暂不使用」。这一步不要机械重问；可以按当前会话/任务自行判断要不要再邀请，想邀请就先说清理由。'
    : '';
  return {
    ok: true,
    data: {
      needInput: true,
      reason: 'no-model',
      models: MODELS,
      modelChoices: MODEL_CHOICES,
      previouslyDeclined: !!previouslyDeclined,
      next: { action: 'ask-user', afterSelect: 'action=task-plan', afterDecline: 'action=model-choice' },
      hint: '功能：这个仓库还没有选过分支模型，要不要用「Git 分支规范」由用户决定。\n下一步：用提问工具按 modelChoices 的 label + intro 列出四种模型，并给「这次先不用」「以后都不用」两个选项。\n下一步：用户选了某个模型 → git_branch_model action=select，成功后再调用 action=task-plan。\n下一步：选「这次先不用」→ action=model-choice choice=not-now，然后照常做当前任务（改动留在当前分支，用普通 git 提交，不建分支、不装提交保护）；这次不要再问。\n下一步：选「以后都不用」→ action=model-choice choice=disabled，此后不再问、插件不再介入。\n边界：用户没选之前不要替用户选模型，也不要为此停下任务。' + reminder,
    },
  };
}

let gitSpawnCount = 0;
function git(cwd, args) {
  return new Promise((resolve) => {
    gitSpawnCount += 1;
    execFile('git', args, { cwd }, (err, stdout, stderr) => {
      resolve({ ok: !err, stdout: String(stdout || ''), stderr: String(stderr || ''), error: err ? String(err.message || err) : '' });
    });
  });
}

// Probe the system git binary without depending on a repository: a missing
// binary must be surfaced as its own state, not folded into "no repo".
function hasGit() {
  return new Promise((resolve) => {
    execFile('git', ['--version'], (err) => resolve(!err));
  });
}

function recordPath(root) {
  return join(root, '.dsh', 'config', 'dsh-git-branch-spec', 'branch-model.json');
}

// ---- git hook guard -------------------------------------------------------
// A git hook is the only layer that actually blocks a direct commit on a
// long-lived branch; the assistant-side advice alone can be skipped.
const GUARD_BEGIN = '# >>> dsh-git-branch-spec guard';
const GUARD_END = '# <<< dsh-git-branch-spec guard';
const GUARD_HOOKS = ['pre-commit', 'commit-msg'];

function guardScriptPath() {
  return fileURLToPath(new URL('../scripts/guard.mjs', import.meta.url));
}

function guardBlock(hookName, scriptPath) {
  const q = scriptPath.replace(/"/g, '\\"');
  return [
    GUARD_BEGIN,
    '# Managed by dsh-git-branch-spec. Toggle it from the plugin panel.',
    'if command -v node >/dev/null 2>&1; then',
    '  node "' + q + '" ' + hookName + ' || exit $?',
    'else',
    '  echo "dsh-git-branch-spec: node 不在 PATH，无法校验主分支保护；本次按放行处理。" >&2',
    'fi',
    'if [ -x "$(dirname "$0")/' + hookName + '.dsh-backup" ]; then',
    '  "$(dirname "$0")/' + hookName + '.dsh-backup" "$@" || exit $?',
    'fi',
    GUARD_END,
  ].join('\n');
}

// The repository that actually governs `cwd`. A workspace may be a subdirectory
// of a repo; the record must live at the repo root so it never disagrees with
// git (git config always writes to the enclosing repo, not the subdirectory).
async function gitRoot(cwd) {
  const r = await git(cwd, ['rev-parse', '--show-toplevel']);
  return (r.ok && r.stdout.trim()) || cwd;
}

// Current branch name that also works on an unborn branch (a repo with no
// commits yet), where `rev-parse --abbrev-ref HEAD` fails. symbolic-ref knows the
// checked-out name even before the first commit; branch --show-current is a
// second fallback. Detached HEAD yields ''.
async function headBranch(cwd) {
  let r = await git(cwd, ['symbolic-ref', '--quiet', '--short', 'HEAD']);
  if (r.ok && r.stdout.trim()) return r.stdout.trim();
  r = await git(cwd, ['branch', '--show-current']);
  if (r.ok && r.stdout.trim()) return r.stdout.trim();
  r = await git(cwd, ['rev-parse', '--abbrev-ref', 'HEAD']);
  const s = r.ok ? r.stdout.trim() : '';
  return s === 'HEAD' ? '' : s;
}

async function hasCommits(cwd) {
  const r = await git(cwd, ['rev-parse', '--verify', '--quiet', 'HEAD']);
  return r.ok;
}
// Locate the governing repo without spawning git: walk up until a .git dir or
// file (worktree / submodule) is found. Returns null outside a repo.
async function resolveRepo(cwd) {
  let dir = cwd;
  for (let i = 0; i < 64; i += 1) {
    const dot = join(dir, '.git');
    try {
      const st = await fsp.stat(dot);
      if (st.isDirectory()) return { root: dir, gitDir: dot };
      if (st.isFile()) {
        const txt = await fsp.readFile(dot, 'utf8');
        const m = /^gitdir:\s*(.+)$/m.exec(txt);
        if (m) {
          let gd = m[1].trim();
          if (!isAbsolute(gd)) gd = join(dir, gd);
          return { root: dir, gitDir: gd };
        }
      }
    } catch {}
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

// Checked-out branch straight from .git/HEAD (works on an unborn branch and
// costs no process spawn). Detached HEAD yields ''.
async function readHeadName(gitDir) {
  try {
    const txt = await fsp.readFile(join(gitDir, 'HEAD'), 'utf8');
    const m = /^ref:\s*refs\/heads\/(.+)$/m.exec(txt.trim());
    return m ? m[1] : '';
  } catch {
    return '';
  }
}

async function readRecord(cwd, rootOverride) {
  const root = rootOverride || (await gitRoot(cwd));
  try {
    return JSON.parse(await fsp.readFile(recordPath(root), 'utf8'));
  } catch {}
  // Legacy location (.dsh/config/branch-model.json): migrate once into the
  // plugin's private subfolder, then remove the old file.
  try {
    const legacy = join(root, '.dsh', 'config', 'branch-model.json');
    const rec = JSON.parse(await fsp.readFile(legacy, 'utf8'));
    await writeRecord(cwd, rec);
    try {
      await fsp.rm(legacy, { force: true });
    } catch {}
    return rec;
  } catch {
    return null;
  }
}

async function writeRecord(cwd, data) {
  const root = await gitRoot(cwd);
  const p = recordPath(root);
  await fsp.mkdir(dirname(p), { recursive: true });
  await fsp.writeFile(p, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

// 用户批准的版本升级规则单独存放，避免切换分支模型重写 branch-model.json 时丢失。
function versionPolicyPath(root) {
  return join(root, '.dsh', 'config', 'dsh-git-branch-spec', 'version-policy.json');
}

async function readVersionPolicy(cwd, rootOverride) {
  const root = rootOverride || (await gitRoot(cwd));
  try {
    const rec = JSON.parse(await fsp.readFile(versionPolicyPath(root), 'utf8'));
    if (rec && rec.approved === true && VERSION_RULES.includes(rec.rule)) return { rule: rec.rule };
  } catch {}
  return null;
}

async function writeVersionPolicy(cwd, rule) {
  const root = await gitRoot(cwd);
  const p = versionPolicyPath(root);
  await fsp.mkdir(dirname(p), { recursive: true });
  await fsp.writeFile(p, JSON.stringify({ schema: 1, rule, approved: true }, null, 2) + '\n', 'utf8');
}

// User answers to "use a branch model?" are kept in a repo-local preferences
// file: modelChoice is "not-now" (this time only) or "disabled" (never again);
// hooksOptOut remembers a user who turned 提交保护 off (do not auto-reinstall);
// versionPolicyDeferred remembers "暂不设置" for the version rule.
function preferencesPath(root) {
  return join(root, '.dsh', 'config', 'dsh-git-branch-spec', 'preferences.json');
}

async function readPreferences(cwd, rootOverride) {
  const root = rootOverride || (await gitRoot(cwd));
  try {
    const rec = JSON.parse(await fsp.readFile(preferencesPath(root), 'utf8'));
    return rec && typeof rec === 'object' ? rec : {};
  } catch {
    return {};
  }
}

async function writePreferences(cwd, patch) {
  const root = await gitRoot(cwd);
  const cur = await readPreferences(cwd, root);
  const next = { ...cur, ...patch };
  const p = preferencesPath(root);
  await fsp.mkdir(dirname(p), { recursive: true });
  await fsp.writeFile(p, JSON.stringify(next, null, 2) + '\n', 'utf8');
  return next;
}

function parseVersion(v) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(v || '').trim());
  if (!m) return null;
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]), pre: m[4] || '' };
}

function compareVersions(a, b) {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  if (!pa || !pb) return 0;
  for (const k of ['major', 'minor', 'patch']) {
    if (pa[k] !== pb[k]) return pa[k] > pb[k] ? 1 : -1;
  }
  if (pa.pre === pb.pre) return 0;
  if (!pa.pre) return 1;
  if (!pb.pre) return -1;
  return pa.pre > pb.pre ? 1 : -1;
}

function bumpVersion(version, kind) {
  const v = parseVersion(version);
  if (!v) return null;
  if (kind === 'major') return (v.major + 1) + '.0.0';
  if (kind === 'minor') return v.major + '.' + (v.minor + 1) + '.0';
  if (kind === 'patch') return v.major + '.' + v.minor + '.' + (v.patch + 1);
  return null;
}

async function readVersionManifest(root, rel, ref) {
  let pkg;
  if (ref) {
    const r = await git(root, ['show', ref + ':' + rel]);
    if (!r.ok) return null;
    try { pkg = JSON.parse(r.stdout); } catch { return null; }
  } else {
    try { pkg = JSON.parse(await fsp.readFile(join(root, ...rel.split('/')), 'utf8')); } catch { return null; }
  }
  if (!pkg || typeof pkg.version !== 'string' || !parseVersion(pkg.version)) return null;
  return { rel, name: typeof pkg.name === 'string' ? pkg.name : '', version: pkg.version.trim() };
}

async function findVersionManifest(root) {
  for (const rel of ['package.json', 'plugin/package.json']) {
    const m = await readVersionManifest(root, rel);
    if (m) return m;
  }
  return null;
}

async function commitsBetween(cwd, target, branch) {
  if (!target || !branch) return [];
  const r = await git(cwd, ['log', '--format=%s%x1f%b%x1e', target + '..' + branch]);
  if (!r.ok) return [];
  return r.stdout
    .split('\x1e')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((rec) => {
      const i = rec.indexOf('\x1f');
      return i >= 0 ? { subject: rec.slice(0, i).trim(), body: rec.slice(i + 1).trim() } : { subject: rec.trim(), body: '' };
    });
}

function analyzeCommits(commits) {
  const out = { total: commits.length, breaking: 0, feat: 0, fix: 0, other: 0, subjects: commits.slice(0, 20).map((c) => c.subject) };
  for (const c of commits) {
    const subject = c.subject;
    const breaking = /^[A-Za-z]+(?:\([^)]*\))?!:/i.test(subject) || /(^|\n)BREAKING[ -]CHANGE:/i.test(c.body);
    if (breaking) out.breaking += 1;
    else if (/^feat(?:\([^)]*\))?!?:/i.test(subject)) out.feat += 1;
    else if (/^(?:fix|perf)(?:\([^)]*\))?!?:/i.test(subject)) out.fix += 1;
    else out.other += 1;
  }
  return out;
}

async function ensureExclude(cwd) {
  const r = await git(cwd, ['rev-parse', '--git-path', 'info/exclude']);
  if (!r.ok) return;
  const rel = r.stdout.trim();
  const p = rel ? join(cwd, rel) : join(cwd, '.git', 'info', 'exclude');
  try {
    let cur = '';
    try {
      cur = await fsp.readFile(p, 'utf8');
    } catch {}
    if (!cur.split(/\r?\n/).includes('.dsh/config/')) {
      await fsp.mkdir(dirname(p), { recursive: true });
      await fsp.appendFile(p, (cur && !cur.endsWith('\n') ? '\n' : '') + '.dsh/config/\n');
    }
  } catch {}
}

// Human- and machine-readable rule sets for the four models.
function rulesFor(model) {
  const base = {
    schema: 1,
    model,
    naming: '临时分支 = 前缀 + kebab-case',
    notes: '切换模型时按新模型重写本文件，并清理旧引擎配置；不删除旧分支。',
    // 改动许可按「分支所属类型」判定，而不是写死某个分支名。
    // longLived/topic/unknown 三类的直接提交许可；promotions 是长期分支之间
    // 允许的晋级合流（例如 git-flow 的 develop → main）。
    commitPolicy: { longLived: 'deny', topic: 'allow', unknown: 'allow' },
    promotions: [],
  };
  switch (model) {
    case 'git-flow':
      return {
        ...base,
        label: 'Git Flow',
        mainBranch: 'main',
        developBranch: 'develop',
        longLived: ['main', 'develop'],
        topicBranches: [
          { type: 'feature', prefix: 'feature/', startPoint: 'develop', mergeTo: ['develop'] },
          { type: 'release', prefix: 'release/', startPoint: 'develop', mergeTo: ['main', 'develop'] },
          { type: 'hotfix', prefix: 'hotfix/', startPoint: 'main', mergeTo: ['main', 'develop'] },
          { type: 'support', prefix: 'support/', startPoint: 'main', mergeTo: [] },
        ],
        promotions: [['develop', 'main']],
        notes: 'feature 从 develop 出；release/hotfix 分别回合 main 与 develop；不删除旧分支。',
      };
    case 'github-flow':
      return {
        ...base,
        label: 'GitHub Flow',
        mainBranch: 'main',
        longLived: ['main'],
        topicBranches: [{ type: 'feature', prefix: 'feature/', startPoint: 'main', mergeTo: ['main'] }],
        promotions: [],
        notes: '只有 main；feature 从 main 出、PR 合并回 main 即部署；不删除旧分支。',
      };
    case 'gitlab-flow':
      return {
        ...base,
        label: 'GitLab Flow',
        mainBranch: 'main',
        longLived: ['main', 'staging', 'production'],
        topicBranches: [
          { type: 'feature', prefix: 'feature/', startPoint: 'main', mergeTo: ['main'] },
          { type: 'hotfix', prefix: 'hotfix/', startPoint: 'main', mergeTo: ['main'] },
        ],
        promotions: [['main', 'staging'], ['staging', 'production']],
        notes: 'main 为基线，按环境逐级 promote 到 staging → production；不删除旧分支。',
      };
    case 'trunk-based':
      return {
        ...base,
        label: 'Trunk-Based',
        mainBranch: 'main',
        longLived: ['main'],
        topicBranches: [{ type: 'short', prefix: '', startPoint: 'main', mergeTo: ['main'] }],
        commitPolicy: { longLived: 'allow', topic: 'allow', unknown: 'allow' },
        promotions: [],
        notes: '只有 main；用短期分支或直接提交，高频合入；不删除旧分支。',
      };
    default:
      return { ...base, label: model };
  }
}

function heuristicModel(dd) {
  if (dd && dd.gitflow) return 'git-flow';
  if (dd && dd.gittown && dd.gittown.present) return dd.gittown.guessModel || 'github-flow';
  return null;
}

async function mainRef(cwd) {
  if ((await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/main'])).ok) return 'main';
  if ((await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/master'])).ok) return 'master';
  return 'main';
}

async function isDirty(cwd) {
  const r = await git(cwd, ['status', '--porcelain']);
  return r.ok && r.stdout.trim().length > 0;
}

function keepUncommittedPath(root) {
  return join(root, '.dsh', 'config', 'dsh-git-branch-spec', 'keep-uncommitted.json');
}
function normalizeStatusPath(p) {
  return String(p || '').trim().replace(/\\/g, '/').replace(/^\.\//, '');
}
function worktreeReason(code) {
  if (code === '??') return '未跟踪';
  if (code === '!!') return '已忽略';
  if (code.indexOf('U') >= 0) return '冲突未解决';
  if (code[0] === 'R') return '已重命名';
  if (code[0] === 'C') return '已复制';
  if (code.indexOf('D') >= 0) return '已删除';
  if (code[0] !== ' ' && code[1] !== ' ') return '已暂存待提交（又有修改）';
  if (code[0] !== ' ') return '已暂存待提交';
  if (code[1] === 'M') return '已修改未暂存';
  return '未提交';
}
function isKeptPath(paths, p) {
  for (const k of paths || []) {
    if (k.endsWith('/') ? (p === k.slice(0, -1) || p.startsWith(k)) : p === k) return true;
  }
  return false;
}
async function readKeepUncommitted(root) {
  try {
    const j = JSON.parse(await fsp.readFile(keepUncommittedPath(root), 'utf8'));
    const list = Array.isArray(j) ? j : Array.isArray(j && j.paths) ? j.paths : [];
    return list.map(normalizeStatusPath).filter(Boolean);
  } catch {
    return [];
  }
}
async function writeKeepUncommitted(root, paths) {
  const p = keepUncommittedPath(root);
  await fsp.mkdir(dirname(p), { recursive: true });
  await fsp.writeFile(p, JSON.stringify({ schema: 1, paths }, null, 2) + '\n', 'utf8');
}
async function worktreeState(cwd) {
  const root = await gitRoot(cwd);
  const r = await git(cwd, ['status', '--porcelain']);
  if (!r.ok) return { items: [], uncommittedCount: 0, deferredCount: 0, blockedByUncommitted: false };
  const keep = await readKeepUncommitted(root);
  const items = [];
  for (const line of r.stdout.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const code = line.slice(0, 2);
    let p = line.slice(3).trim();
    const arrow = p.lastIndexOf(' -> ');
    if (arrow >= 0) p = p.slice(arrow + 4);
    if (p.startsWith('"') && p.endsWith('"')) p = p.slice(1, -1);
    p = normalizeStatusPath(p);
    let isDir = p.endsWith('/');
    if (!isDir) { try { isDir = (await fsp.stat(join(root, p))).isDirectory(); } catch {} }
    items.push({ path: p, type: isDir ? 'directory' : 'file', reason: worktreeReason(code), category: isKeptPath(keep, p) ? 'userDeferred' : 'uncommitted' });
  }
  items.sort((a, b) => a.category === b.category ? a.path.localeCompare(b.path) : a.category === 'uncommitted' ? -1 : 1);
  const uncommittedCount = items.filter((x) => x.category === 'uncommitted').length;
  const deferredCount = items.length - uncommittedCount;
  return { items, uncommittedCount, deferredCount, blockedByUncommitted: uncommittedCount > 0 };
}
async function setKeepUncommitted(cwd, p, on) {
  const root = await gitRoot(cwd);
  await ensureExclude(cwd);
  const target = normalizeStatusPath(p);
  if (!target) return { ok: false, error: '缺少 path' };
  const w = await worktreeState(cwd);
  if (!w.items.some((x) => x.path === target)) return { ok: false, error: '未找到这个未提交项：' + target };
  let paths = await readKeepUncommitted(root);
  if (on) { if (!paths.includes(target)) paths.push(target); }
  else paths = paths.filter((x) => x !== target);
  paths = Array.from(new Set(paths)).sort();
  await writeKeepUncommitted(root, paths);
  return { ok: true, data: { paths } };
}

// Per-branch facts used by the task planner and the branch lists.
async function branchMeta(cwd, name, base) {
  const b = base || (await mainRef(cwd));
  const exists = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + name]);
  if (!exists.ok) return { base: b, ahead: 0, behind: 0, atBase: false, lastCommit: null, unmerged: false };
  let ahead = 0;
  const r = await git(cwd, ['rev-list', '--count', b + '..' + name]);
  if (r.ok) ahead = parseInt(r.stdout.trim(), 10) || 0;
  const anc = await git(cwd, ['merge-base', '--is-ancestor', name, b]);
  let behind = 0;
  const rb = await git(cwd, ['rev-list', '--count', name + '..' + b]);
  if (rb.ok) behind = parseInt(rb.stdout.trim(), 10) || 0;
  // A branch whose tip equals its base tip carries no work of its own (an
  // unused branch); it must not be reported as "merged".
  let atBase = false;
  const tip = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + name]);
  const baseTip = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + b]);
  if (tip.ok && baseTip.ok) atBase = tip.stdout.trim() === baseTip.stdout.trim();
  let lastCommit = null;
  const lg = await git(cwd, ['log', '-1', '--format=%s%x1f%cI', name]);
  if (lg.ok && lg.stdout.trim()) {
    const parts = lg.stdout.trim().split('\x1f');
    lastCommit = { subject: parts[0] || '', date: parts[1] || '' };
  }
  return { base: b, ahead, behind, atBase, lastCommit, unmerged: !anc.ok };
}

// The branch a topic branch was created from. The engines record this locally:
// Git Town writes `git-town-branch.<name>.parent`, Git Flow writes
// `gitflow.branch.<name>.base`. Falls back to '' when unknown.
async function branchParent(cwd, branch) {
  const n = (branch || '').trim();
  if (!n) return '';
  const gt = await git(cwd, ['config', '--get', 'git-town-branch.' + n + '.parent']);
  if (gt.ok && gt.stdout.trim()) return gt.stdout.trim();
  const gf = await git(cwd, ['config', '--get', 'gitflow.branch.' + n + '.base']);
  if (gf.ok && gf.stdout.trim()) return gf.stdout.trim();
  return '';
}

async function ensureLongLived(cwd, model) {
  const want = model === 'git-flow' ? ['develop'] : model === 'gitlab-flow' ? ['staging', 'production'] : [];
  const created = [];
  if (!want.length) return created;
  const base = await mainRef(cwd);
  for (const b of want) {
    const ex = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + b]);
    if (!ex.ok) {
      const c = await git(cwd, ['branch', b, base]);
      if (c.ok) created.push(b);
    }
  }
  return created;
}

async function dropGitflowConfig(cwd) {
  const g = await git(cwd, ['config', '--local', '--get-regexp', '^gitflow\\.']);
  const hadSection = g.ok && g.stdout.trim().length > 0;
  // `--remove-section gitflow` only drops the bare [gitflow] section; the
  // [gitflow "branch.<name>"] subsections survive it. Unset each key instead.
  if (hadSection) {
    const keys = g.stdout
      .split(/\r?\n/)
      .map((l) => l.trim().split(/\s+/)[0])
      .filter(Boolean);
    for (const key of keys) {
      await git(cwd, ['config', '--local', '--unset-all', key]);
    }
  }
  // Belt-and-braces: try the section removal too (harmless if already gone).
  await git(cwd, ['config', '--local', '--remove-section', 'gitflow']);
  let hadFile = false;
  try {
    await fsp.access(join(cwd, '.gitflow'));
    hadFile = true;
  } catch {}
  if (hadFile) {
    try {
      await fsp.rm(join(cwd, '.gitflow'), { force: true });
    } catch {}
  }
  return hadSection || hadFile;
}

async function dropGittownConfig(cwd) {
  const p = join(cwd, 'git-town.toml');
  let had = false;
  try {
    await fsp.access(p);
    had = true;
  } catch {}
  try {
    await fsp.rm(p, { force: true });
  } catch {}
  return had;
}

export function createService({ client, adapter, defaultCwd, i18n }) {
  async function cwdFor(agent) {
    try {
      const ensured = await adapter.ensureWorkingDirectory(agent);
      if (ensured !== undefined) return ensured;
    } catch {
      /* ignore */
    }
    return defaultCwd;
  }

  // One place that turns the stored preference into the no-model answer.
  // disabled is NOT a question: the plugin stays out of the way.
  async function noModelPayload(cwd) {
    const pref = await readPreferences(cwd);
    if (pref.modelChoice === 'disabled') return { ok: true, data: { disabled: true, reason: 'model-disabled' } };
    return noModelNeedInput(pref.modelChoice === 'not-now');
  }

  async function detect(cwd) {
    const d = await client.call('detect', { cwd });
    const gitAvailable = await hasGit();
    let root = '';
    if (d && d.repo) {
      root = await gitRoot(cwd);
      // The Rust detector relies on rev-parse, which fails on an unborn branch
      // (no commits yet); fill in the real name here.
      const hb = await headBranch(cwd);
      if (hb) d.currentBranch = hb;
      else if (d.currentBranch === 'HEAD' || !d.currentBranch) d.currentBranch = '';
    }
    return { ...(d || {}), repo: !!(d && d.repo) && gitAvailable, repoRoot: root, gitAvailable };
  }

  // Fast summary for the settings UI: derive repo / current branch / branches
  // from the filesystem plus one `for-each-ref`, instead of invoking the Rust
  // detector (which costs ~500ms and was being repeated 2-3x per page load).
  // The Rust detector is still used once for heuristic model detection when no
  // record exists.
  // Batched overview collector (ADR 0017): one for-each-ref for names/tips/
  // committer dates, one git config for recorded parents, then per-branch
  // ahead/behind/ancestor checks on those cached tips. Constant number of
  // git spawns for the common case; per-branch rev-list only where a model
  // rule ties a topic branch to a base.
  async function collectBranchMetaBatch(root, names, tips, subjects, bases) {
    const out = {};
    for (const name of names) out[name] = { base: bases[name] || 'main', ahead: 0, behind: 0, atBase: false, lastCommit: null, unmerged: false };
    const baseTips = new Map();
    async function baseTip(base) {
      if (baseTips.has(base)) return baseTips.get(base);
      let tip = tips[base] || '';
      if (!tip) {
        const r = await git(root, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + base]);
        tip = r.ok ? r.stdout.trim() : '';
      }
      baseTips.set(base, tip);
      return tip;
    }
    // Resolve every distinct base tip up front (usually just main), then run
    // the per-branch checks concurrently: wall time stays ~2 git spawns
    // instead of 2*N sequential waits.
    const distinctBases = [...new Set(Object.values(bases))];
    await Promise.all(distinctBases.map((b) => baseTip(b)));
    await Promise.all(names.map(async (name) => {
      const meta = out[name];
      const lt = tips[name] || '';
      if (subjects[name]) meta.lastCommit = { subject: subjects[name].subject || '', date: subjects[name].date || '' };
      if (!lt) return; // unborn branch or a name with no ref: keep the empty defaults
      const base = meta.base;
      const bt = baseTips.get(base) || '';
      meta.atBase = !!(bt && lt === bt);
      if (base === name || meta.atBase) {
        // Same ref or identical tip: ahead=behind=0, trivially an ancestor.
        meta.ahead = 0; meta.behind = 0; meta.unmerged = false;
        return;
      }
      if (!bt) { meta.unmerged = true; return; }
      const [counts, anc] = await Promise.all([
        git(root, ['rev-list', '--count', '--left-right', base + '...' + name]),
        git(root, ['merge-base', '--is-ancestor', name, base]),
      ]);
      if (counts.ok) {
        const parts = counts.stdout.trim().split(/\s+/);
        meta.behind = parseInt(parts[0], 10) || 0;
        meta.ahead = parseInt(parts[1], 10) || 0;
      }
      meta.unmerged = !anc.ok;
    }));
    return out;
  }

  function parseConfigParents(stdout) {
    const map = {};
    for (const line of String(stdout || '').split(/\r?\n/)) {
      if (!line) continue;
      let key = '';
      let value = '';
      if (line.includes('\x00')) {
        const i = line.indexOf('\x00');
        key = line.slice(0, i);
        value = line.slice(i + 1);
      } else {
        const m = /^(\S+)\s+(.*)$/.exec(line);
        if (!m) continue;
        key = m[1];
        value = m[2];
      }
      let mm = /^git-town-branch\.(.+)\.parent$/.exec(key);
      if (mm && value) map[mm[1]] = value;
      mm = /^gitflow\.branch\.(.+)\.base$/.exec(key);
      if (mm && value && !map[mm[1]]) map[mm[1]] = value;
    }
    return map;
  }

  async function overview(cwd) {
    const gitAvailable = await hasGit();
    if (!gitAvailable) {
      return { ok: true, data: { repo: false, gitAvailable: false, repoRoot: '', currentBranch: '', branches: [], unborn: false, effectiveModel: null, detected: null, source: 'none', record: null } };
    }
    const rr = await resolveRepo(cwd);
    if (!rr) {
      return { ok: true, data: { repo: false, gitAvailable: true, repoRoot: '', currentBranch: '', branches: [], unborn: false, effectiveModel: null, detected: null, source: 'none', record: null } };
    }
    const root = rr.root;
    const rec = await readRecord(cwd, root);
    const pref = await readPreferences(cwd, root);
    const heldChoice = pref.modelChoice === 'not-now' || pref.modelChoice === 'disabled';
    const current = await readHeadName(rr.gitDir);
    // One for-each-ref yields name, tip, subject and committer date for every
    // local branch; per-ref git processes are gone.
    const r = await git(root, ['for-each-ref', '--format=%(refname:short)%00%(objectname)%00%(subject)%00%(committerdate:iso8601)', 'refs/heads']);
    const tips = {};
    const subjects = {};
    const names = [];
    if (r.ok) {
      for (const line of r.stdout.split(/\r?\n/)) {
        if (!line) continue;
        const parts = line.split('\x00');
        const name = parts[0] || '';
        if (!name) continue;
        names.push(name);
        tips[name] = parts[1] || '';
        subjects[name] = { subject: parts[2] || '', date: parts[3] || '' };
      }
    }
    const unborn = !!(current && !names.includes(current));
    if (current && !names.includes(current)) names.unshift(current);
    let detectedModel = null;
    let det = null;
    if (!rec && !heldChoice) {
      try {
        const d = await client.call('detect', { cwd: root });
        detectedModel = heuristicModel(d);
        if (detectedModel) det = { engine: detectedModel === 'git-flow' ? 'gitflow' : 'gittown', model: detectedModel };
      } catch {}
    }
    const model = heldChoice ? null : (rec && rec.model) || detectedModel || null;
    const rules = model ? rulesFor(model) : null;
    const longLived = (rules && rules.longLived) || [];
    const topics = (rules && rules.topicBranches) || [];
    // One git config call replaces two spawns per branch for parents.
    const cfg = await git(root, ['config', '--get-regexp', '^(git-town-branch\\..*\\.parent|gitflow\\.branch\\..*\\.base)$']);
    const parents = cfg.ok ? parseConfigParents(cfg.stdout) : {};
    const plans = names.map((name) => {
      let role = 'other';
      let startPoint = '';
      let mergeTo = [];
      if (longLived.includes(name)) {
        role = 'longlived';
      } else {
        const t = topics.find((x) => x.prefix && name.startsWith(x.prefix));
        if (t) {
          role = 'topic';
          startPoint = t.startPoint || '';
          mergeTo = t.mergeTo || [];
        }
      }
      const base = parents[name] || mergeTo[0] || (rules && rules.mainBranch) || 'main';
      return { name, role, startPoint, mergeTo, base };
    });
    const bases = {};
    for (const p of plans) bases[p.name] = p.base;
    const metaByName = await collectBranchMetaBatch(root, names, tips, subjects, bases);
    const branches = plans.map((p) => {
      const meta = metaByName[p.name];
      return { name: p.name, role: p.role, startPoint: p.startPoint, mergeTo: p.mergeTo, current: p.name === current, ...meta, merged: p.role === 'topic' && !meta.unmerged && !meta.atBase };
    });
    const currentRole = (branches.find((b) => b.current) || {}).role || 'other';
    const st = await git(root, ['status', '--porcelain']);
    return {
      ok: true,
      data: {
        repo: true,
        gitAvailable: true,
        repoRoot: root,
        currentBranch: current,
        currentRole,
        dirty: st.ok && st.stdout.trim().length > 0,
        branches,
        unborn,
        effectiveModel: model,
        record: rec || null,
        detected: det,
        modelChoice: pref.modelChoice || null,
        source: pref.modelChoice === 'disabled' ? 'disabled' : pref.modelChoice === 'not-now' ? 'not-now' : rec ? 'record' : det ? 'detected' : 'none',
      },
    };
  }

  // Lightweight refresh fingerprint: repository root + HEAD name/content +
  // every local ref's name and tip, hashed. No per-branch processes.
  async function repoRev(cwd) {
    try {
      const gitAvailable = await hasGit();
      if (!gitAvailable) return { ok: true, data: { rev: 'nogit', repo: false } };
      const rr = await resolveRepo(cwd);
      if (!rr) return { ok: true, data: { rev: 'norepo', repo: false } };
      let head = '';
      try { head = await fsp.readFile(join(rr.gitDir, 'HEAD'), 'utf8'); } catch { head = ''; }
      const r = await git(rr.root, ['for-each-ref', '--format=%(refname)%00%(objectname)', 'refs/heads']);
      const h = createHash('sha1');
      h.update(rr.root); h.update('\x00'); h.update(head.trim()); h.update('\x00'); h.update(r.ok ? r.stdout : '');
      return { ok: true, data: { rev: h.digest('hex').slice(0, 20), repo: true, repoRoot: rr.root } };
    } catch {
      return { ok: true, data: { rev: 'error', repo: false } };
    }
  }

  async function capabilities() {
    const core = (await client.call('capabilities', {})) || {};
    return { ...core, version: PLUGIN_VERSION, coreVersion: core.version };
  }

  // Best-guess current repository path: probe registered workspaces (and the
  // default directory) and return the first that is a git repo.
  async function defaultRepo() {
    const candidates = [];
    try {
      for (const p of adapter.listWorkspacePaths()) candidates.push(p);
    } catch {}
    if (defaultCwd) candidates.push(defaultCwd);
    const seen = new Set();
    for (const c of candidates) {
      if (seen.has(c)) continue;
      seen.add(c);
      try {
        const d = await client.call('detect', { cwd: c });
        if (d && d.repo) return { cwd: c, repo: true, currentBranch: d.currentBranch };
      } catch {}
    }
    return { cwd: candidates[0] || defaultCwd || '', repo: false };
  }

  function audit(cwd) {
    return client.call('audit', { cwd });
  }

  // Apply a model through the same path as the UI: when a different model is
  // already applied this becomes a conversion (clear the old engine config,
  // write the new one, ensure required long-lived branches). `shared` still
  // requests a committable .gitflow for git-flow.
  async function select(cwd, model, opts = {}) {
    const r = await applyModel(cwd, model, true, { shared: !!opts.shared, fromReconcile: !!opts.fromReconcile });
    if (r && r.ok) {
      const d = r.data || {};
      return {
        ok: true,
        message: null,
        data: {
          model,
          configFile: model === 'git-flow' ? '.gitflow' : 'git-town.toml',
          createdBranches: d.createdBranches || [],
          removedConfigs: d.removedConfigs || [],
          converted: !!d.converted,
        },
      };
    }
    return { ok: false, error: (r && r.error) || 'select failed' };
  }

  // Create a branch honoring the effective model: git-flow uses typed start
  // (feature/release/hotfix/support); the git-town models use hack (from main).
  async function createBranch(cwd, model, type, name, base) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const n = (name || '').trim();
    if (!n) return { ok: false, error: 'missing branch name' };
    const b = (base || '').trim();
    if (model === 'git-flow') {
      const t = ['feature', 'release', 'hotfix', 'support'].includes(type) ? type : 'feature';
      const params = { engine: 'gitflow', command: t + '.start', name: n, cwd };
      if (b) params.base = b;
      return client.call('run', params);
    }
    // Git-town models: apply the model's topic prefix only when the caller names a
    // type (GitHub Flow: feature/; GitLab Flow: feature/ or hotfix/). Without a
    // type the branch keeps its literal name (e.g. ensure-branch, trunk-based).
    const rules = rulesFor(model);
    const topics = (rules && rules.topicBranches) || [];
    let prefix = '';
    if (type) {
      const t = topics.find((x) => x.type === type);
      if (t && t.prefix) prefix = t.prefix;
    }
    const full = prefix + n;
    if (b) {
      // Sub-branch: start from an explicit base (e.g. the current task branch)
      // instead of main, then check it out.
      const exists = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + full]);
      if (exists.ok) return { ok: false, error: 'branch already exists: ' + full };
      const hasBase = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + b]);
      if (!hasBase.ok) return { ok: false, error: 'base branch not found: ' + b };
      const mk = await git(cwd, ['branch', full, b]);
      if (!mk.ok) return { ok: false, error: mk.stderr.trim() || 'create failed' };
      const co = await git(cwd, ['checkout', full]);
      if (!co.ok) return { ok: false, error: co.stderr.trim() || 'checkout failed' };
      // Record the parent so merge/delete know the sub-branch returns to the
      // task branch rather than the model's default parent.
      await git(cwd, ['config', 'git-town-branch.' + full + '.parent', b]);
      return { ok: true, data: { branch: full, base: b } };
    }
    return client.call('run', { engine: 'gittown', command: 'hack', args: [full], cwd });
  }

  // Decide which branch the pending changes should live on. Returns a keep /
  // create decision, or needInput so the agent can ask the user before acting.
  async function ensureBranch(cwd, opts = {}) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const dd = await detect(cwd);
    if (dd && dd.gitAvailable === false) return noGitNeedInput();
    if (!dd || !dd.repo) return notRepoNeedInput();
    const st = await modelStatus(cwd);
    const model = st.data && st.data.effectiveModel;
    if (!model) return noModelPayload(cwd);
    const current = dd.currentBranch || '';
    // `git rev-parse --abbrev-ref HEAD` returns "HEAD" (not empty) when detached.
    if (!current || current === 'HEAD') return { ok: true, data: { needInput: true, reason: 'detached', model } };
    const rules = rulesFor(model);
    const longLived = rules.longLived || [];
    const onLong = longLived.includes(current);
    let onTopic;
    if (model === 'git-flow') {
      const prefixes = (rules.topicBranches || []).map((b) => b.prefix).filter(Boolean);
      onTopic = prefixes.some((p) => current.startsWith(p));
    } else {
      onTopic = !onLong;
    }
    if (onTopic) return { ok: true, data: { action: 'keep', branch: current, model } };
    const dirty = await isDirty(cwd);
    if (!dirty && !opts.intent) {
      return { ok: true, data: { action: 'keep', branch: current, model, reason: 'clean' } };
    }
    const name = (opts.name || '').trim();
    if (!name) {
      return {
        ok: true,
        data: {
          needInput: true,
          reason: 'need-branch-name',
          model,
          current,
          suggestedType: model === 'git-flow' ? opts.type || 'feature' : null,
        },
      };
    }
    const type = model === 'git-flow' ? opts.type || 'feature' : null;
    const created = await createBranch(cwd, model, type, name);
    if (created && created.ok === false) return created;
    const branch = (created && created.data && (created.data.created || created.data.branch)) || name;
    return { ok: true, data: { action: 'create', branch, model } };
  }

  // Current model state: the plugin record is authoritative; a detect heuristic
  // fills in when there is no record yet (git-flow / gittown; trunk looks like
  // github-flow until applied once and recorded).
  async function modelStatus(cwd) {
    const dd = await detect(cwd);
    const rec = await readRecord(cwd);
    const pref = await readPreferences(cwd);
    const detectedModel = heuristicModel(dd);
    const detected = detectedModel
      ? { engine: detectedModel === 'git-flow' ? 'gitflow' : 'gittown', model: detectedModel }
      : null;
    const choice = pref.modelChoice || null;
    const held = choice === 'not-now' || choice === 'disabled';
    const effectiveModel = held ? null : (rec && rec.model) || detectedModel || null;
    return {
      ok: true,
      data: {
        record: rec || null,
        detected,
        effectiveModel,
        source: choice === 'disabled' ? 'disabled' : choice === 'not-now' ? 'not-now' : rec ? 'record' : detected ? 'detected' : 'none',
        modelChoice: choice,
        repo: !!(dd && dd.repo),
        gitAvailable: !!(dd && dd.gitAvailable),
        repoRoot: dd && dd.repoRoot,
        currentBranch: dd && dd.currentBranch,
      },
    };
  }

  // ---- main-branch protection (git hooks) --------------------------------
  async function hooksDir(cwd) {
    const r = await git(cwd, ['rev-parse', '--git-path', 'hooks']);
    if (!r.ok || !r.stdout.trim()) return '';
    const p = r.stdout.trim();
    if (isAbsolute(p)) return p;
    return join(await gitRoot(cwd), p);
  }

  function hasGuardBlock(text) {
    return String(text || '').includes(GUARD_BEGIN);
  }

  // Install (or refresh) the managed guard block into pre-commit /
  // pre-merge-commit. An existing third-party hook is preserved as
  // `<hook>.dsh-backup` and chained after the guard.
  async function installHooks(cwd) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const dd = await detect(cwd);
    if (!dd || !dd.repo) return { ok: false, error: 'not a git repository' };
    const dir = await hooksDir(cwd);
    if (!dir) return { ok: false, error: 'hooks directory not found' };
    const scriptPath = guardScriptPath();
    const installed = [];
    for (const hook of GUARD_HOOKS) {
      const file = join(dir, hook);
      const backup = file + '.dsh-backup';
      let existing = '';
      try {
        existing = await fsp.readFile(file, 'utf8');
      } catch {}
      if (existing && !hasGuardBlock(existing)) {
        // Preserve a hook someone else owns; do not clobber an existing backup.
        try {
          await fsp.access(backup);
        } catch {
          await fsp.rename(file, backup);
          try { await fsp.chmod(backup, 0o755); } catch {}
        }
      }
      const body = '#!/bin/sh\n' + guardBlock(hook, scriptPath) + '\n';
      await fsp.writeFile(file, body, 'utf8');
      try { await fsp.chmod(file, 0o755); } catch {}
      installed.push(hook);
    }
    // Clean up a legacy managed hook from earlier versions (pre-merge-commit is
    // no longer used: it cannot see MERGE_HEAD, so merges are validated in
    // commit-msg instead).
    for (const legacy of ['pre-merge-commit']) {
      const file = join(dir, legacy);
      let text = '';
      try {
        text = await fsp.readFile(file, 'utf8');
      } catch {
        continue;
      }
      if (!hasGuardBlock(text)) continue;
      const backup = file + '.dsh-backup';
      try {
        await fsp.access(backup);
        await fsp.rename(backup, file);
        try { await fsp.chmod(file, 0o755); } catch {}
      } catch {
        try { await fsp.rm(file, { force: true }); } catch {}
      }
    }
    await writePreferences(cwd, { hooksOptOut: false });
    return { ok: true, data: { installed, dir, guardScript: scriptPath } };
  }

  // Remove the managed block; restore a preserved third-party hook when present.
  async function uninstallHooks(cwd) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const dir = await hooksDir(cwd);
    if (!dir) return { ok: false, error: 'hooks directory not found' };
    const removed = [];
    const restored = [];
    for (const hook of GUARD_HOOKS) {
      const file = join(dir, hook);
      const backup = file + '.dsh-backup';
      let text = '';
      try {
        text = await fsp.readFile(file, 'utf8');
      } catch {
        continue;
      }
      if (!hasGuardBlock(text)) continue;
      let hasBackup = true;
      try {
        await fsp.access(backup);
      } catch {
        hasBackup = false;
      }
      if (hasBackup) {
        await fsp.rename(backup, file);
        try { await fsp.chmod(file, 0o755); } catch {}
        restored.push(hook);
      } else {
        try { await fsp.rm(file, { force: true }); } catch {}
        removed.push(hook);
      }
    }
    await writePreferences(cwd, { hooksOptOut: true });
    return { ok: true, data: { removed, restored, optedOut: true, hint: '提交保护已关闭；之后不会自动装回，需要时可在面板重新开启。' } };
  }

  async function hookStatus(cwd) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const dir = await hooksDir(cwd);
    const out = { dir: dir || '', enabled: false, hooks: [], guardScript: guardScriptPath(), guardScriptExists: true, optedOut: false };
    try { out.optedOut = !!(await readPreferences(cwd)).hooksOptOut; } catch {}
    try { await fsp.access(out.guardScript); } catch { out.guardScriptExists = false; }
    for (const hook of GUARD_HOOKS) {
      let text = '';
      try {
        text = await fsp.readFile(join(dir || '.', hook), 'utf8');
      } catch {}
      const managed = hasGuardBlock(text);
      let backup = false;
      try { await fsp.access(join(dir || '.', hook + '.dsh-backup')); backup = true; } catch {}
      out.hooks.push({ hook, managed, backup });
    }
    out.enabled = out.hooks.some((h) => h.managed);
    if (!out.enabled) out.hint = out.optedOut ? '提交保护当前未开启（你之前关闭过），需要时可手动重新开启。' : '提交保护当前未开启。';
    try {
      const rec = await readRecord(cwd);
      const cur = await headBranch(cwd);
      out.policy = rec
        ? {
            model: rec.label || rec.model,
            longLived: rec.longLived || [],
            commitPolicy: rec.commitPolicy || { longLived: 'deny', topic: 'allow', unknown: 'allow' },
            promotions: rec.promotions || [],
            current: cur ? { branch: cur, ...policyClassify(rec, cur), ...policyCanCommit(rec, cur) } : null,
          }
        : null;
    } catch {
      out.policy = null;
    }
    return { ok: true, data: out };
  }

  // Move work off a long-lived branch onto a fresh topic branch. By default only
  // uncommitted changes move (via stash). `includeCommits` additionally moves
  // local unpushed commits, which rewinds the long-lived branch to its upstream
  // and therefore requires an explicit confirmation.
  function topicFullName(model, type, name) {
    const rules = rulesFor(model);
    const topics = (rules && rules.topicBranches) || [];
    const t = topics.find((x) => x.type === type) || topics.find((x) => x.type === 'feature');
    return ((t && t.prefix) || '') + name;
  }

  async function migrateToTopic(cwd, opts = {}) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const st = await modelStatus(cwd);
    const model = st.data && st.data.effectiveModel;
    if (!model) return noModelPayload(cwd);
    if (model === 'trunk-based') return { ok: true, data: { action: 'noop', reason: 'trunk-based' } };
    const dd = await detect(cwd);
    if (!dd || !dd.repo) return { ok: false, error: 'not a git repository' };
    const rules = rulesFor(model);
    const longLived = rules.longLived || [];
    const current = await headBranch(cwd);
    if (!current || current === 'HEAD') return { ok: true, data: { needInput: true, reason: 'detached' } };
    if (!longLived.includes(current)) return { ok: true, data: { action: 'noop', reason: 'already-topic', branch: current } };
    const dirty = await isDirty(cwd);
    // Unpushed commits on the long-lived branch.
    let aheadCommits = 0;
    const up = await git(cwd, ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']);
    if (up.ok && up.stdout.trim()) {
      const cnt = await git(cwd, ['rev-list', '--count', '@{u}..HEAD']);
      if (cnt.ok) aheadCommits = parseInt(cnt.stdout.trim(), 10) || 0;
    }
    if (!dirty && aheadCommits === 0) return { ok: true, data: { action: 'noop', reason: 'clean', branch: current } };
    if (aheadCommits > 0 && !opts.includeCommits) {
      return {
        ok: false,
        needConfirm: true,
        reason: 'unpushed-commits',
        branch: current,
        ahead: aheadCommits,
        hasUpstream: !!up.stdout.trim(),
        hint: '长期分支上有 ' + aheadCommits + ' 个未推送提交。确认要连同提交一起迁移吗？迁移会把 ' + current + ' 回退到上游位置。',
      };
    }
    if (aheadCommits > 0 && !up.ok) {
      return { ok: false, error: 'no-upstream', hint: '无法确定上游分支，无法安全回退 ' + current + '；请手工处理。' };
    }
    const name = (opts.name || '').trim();
    if (!name) {
      const sug = suggestionFromIntent(opts.intent || opts.type || 'migrate', model, rules);
      return { ok: true, data: { needInput: true, reason: 'need-branch-name', model, suggestedType: sug.type, suggestedName: sug.name } };
    }
    const type = opts.type || 'feature';
    const full = topicFullName(model, type, name);
    // 1) Park uncommitted work.
    let stashed = false;
    if (dirty) {
      const s = await git(cwd, ['stash', 'push', '-u', '-m', 'dsh-git-branch-spec migrate']);
      if (!s.ok) return { ok: false, error: s.stderr.trim() || 'git stash failed' };
      stashed = true;
    }
    // 2) Move unpushed commits (optional): create branch at HEAD, rewind base.
    let movedCommits = 0;
    if (aheadCommits > 0 && opts.includeCommits) {
      const upstream = up.stdout.trim();
      const mk = await git(cwd, ['branch', '-f', full, 'HEAD']);
      if (!mk.ok) return { ok: false, error: mk.stderr.trim() || 'branch create failed' };
      const rs = await git(cwd, ['reset', '--hard', upstream]);
      if (!rs.ok) return { ok: false, error: rs.stderr.trim() || 'reset failed' };
      movedCommits = aheadCommits;
      const co = await git(cwd, ['checkout', full]);
      if (!co.ok) return { ok: false, error: co.stderr.trim() || 'checkout failed' };
    } else {
      // 3) Normal path: let the model create the topic branch (it switches).
      const created = await createBranch(cwd, model, type, name);
      if (created && created.ok === false) {
        if (stashed) await git(cwd, ['stash', 'pop']);
        return created;
      }
    }
    // 4) Bring parked changes back.
    let conflict = false;
    if (stashed) {
      const pop = await git(cwd, ['stash', 'pop']);
      if (!pop.ok) {
        conflict = true;
      }
    }
    const branch = (await headBranch(cwd)) || full;
    if (conflict) {
      return {
        ok: true,
        data: {
          action: 'migrated-with-conflict',
          from: current,
          branch,
          movedCommits,
          stashKept: true,
          hint: '改动已切到 ' + branch + '，但恢复改动时有冲突；stash 仍保留，请手工处理冲突。',
        },
      };
    }
    return { ok: true, data: { action: 'migrated', from: current, branch, movedCommits, carriedChanges: stashed } };
  }

  // Apply or convert to a model. Conversion (a different model already applied)
  // is refused unless `convert` is set — the UI gates that behind a confirm.
  async function applyModel(cwd, model, convert, opts = {}) {
    if (!MODELS.includes(model)) return { ok: false, error: 'unknown model: ' + model };
    const dd = await detect(cwd);
    if (dd && dd.gitAvailable === false) return { ok: false, error: '未找到系统 Git：请先安装 Git 后重试' };
    if (!dd || !dd.repo) return { ok: false, error: 'not a git repository' };
    const rec = await readRecord(cwd);
    const prev = (rec && rec.model) || heuristicModel(dd);
    if (prev && prev !== model && !convert) {
      return { ok: false, error: 'conversion requires confirmation' };
    }
    const removed = [];
    if (model === 'git-flow') {
      if (prev !== 'git-flow' && (await dropGittownConfig(cwd))) {
        removed.push('git-town.toml');
      }
    } else if (prev === 'git-flow' && (await dropGitflowConfig(cwd))) {
      removed.push('gitflow config');
    }
    // Low-level write (never call `select` here — select delegates to applyModel).
    const sel = await client.call('select', { model, shared: !!opts.shared, cwd });
    if (sel && sel.ok === false) return { ok: false, error: sel.message || sel.error || 'apply failed' };
    const created = await ensureLongLived(cwd, model);
    await writeRecord(cwd, rulesFor(model));
    await ensureExclude(cwd);
    await writePreferences(cwd, { modelChoice: null, modelChoiceAt: null, hooksOptOut: false });
    const guard = opts.fromReconcile ? null : await installHooks(cwd);
    return {
      ok: true,
      data: {
        model,
        converted: !!(prev && prev !== model),
        createdBranches: created,
        removedConfigs: removed,
        guard: guard && guard.data ? guard.data.installed : [],
      },
    };
  }

  // Clear the applied model: remove the plugin-written engine config and the
  // model record, returning to "no model". Never deletes branches.
  async function clearModel(cwd) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const dd = await detect(cwd);
    if (!dd || !dd.repo) return { ok: false, error: 'not a git repository' };
    const rec = await readRecord(cwd);
    const model = (rec && rec.model) || heuristicModel(dd);
    const removed = [];
    if (await dropGitflowConfig(cwd)) removed.push('gitflow config');
    if (await dropGittownConfig(cwd)) removed.push('git-town.toml');
    const root = await gitRoot(cwd);
    try { await fsp.rm(recordPath(root), { force: true }); } catch {}
    try { await fsp.rm(join(root, '.dsh', 'config', 'branch-model.json'), { force: true }); } catch {}
    await uninstallHooks(cwd);
    await writePreferences(cwd, { modelChoice: 'disabled', modelChoiceAt: new Date().toISOString() });
    return { ok: true, data: { model: null, cleared: model || null, removedConfigs: removed, modelChoice: 'disabled' } };
  }

  // Record the user's answer to the "select a branch model?" question.
  async function setModelChoice(cwd, choice) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const dd = await detect(cwd);
    if (!dd || !dd.repo) return { ok: false, error: 'not a git repository' };
    const v = String(choice || '').trim();
    if (!['not-now', 'disabled', 'reset'].includes(v)) return { ok: false, error: 'unknown model choice: ' + v };
    await ensureExclude(cwd);
    if (v === 'reset') {
      await writePreferences(cwd, { modelChoice: null, modelChoiceAt: null });
      return { ok: true, data: { modelChoice: null } };
    }
    if (v === 'disabled') {
      const rec = await readRecord(cwd);
      if (rec) await clearModel(cwd);
      else await writePreferences(cwd, { modelChoice: 'disabled', modelChoiceAt: new Date().toISOString() });
      return { ok: true, data: { modelChoice: 'disabled' } };
    }
    await writePreferences(cwd, { modelChoice: 'not-now', modelChoiceAt: new Date().toISOString() });
    return { ok: true, data: { modelChoice: 'not-now' } };
  }

  // Open-time self-heal: adopt the detect result when there is no record,
  // repair the engine config when it drifts from the record, ensure required
  // long-lived branches, then report branch-naming violations.
  async function reconcile(cwd) {
    const dd = await detect(cwd);
    const rec = await readRecord(cwd);
    const pref = await readPreferences(cwd);
    const choice = pref.modelChoice || null;
    if (choice === 'disabled') {
      return { ok: true, data: { model: null, adopted: false, repaired: false, removedConfigs: [], violations: [], branchCount: 0, modelChoice: 'disabled', status: await modelStatus(cwd) } };
    }
    const detectedModel = heuristicModel(dd);
    let adopted = false;
    let repaired = false;
    const removed = [];
    if (!rec && detectedModel && choice !== 'not-now') {
      await writeRecord(cwd, rulesFor(detectedModel));
      adopted = true;
    }
    const model = choice === 'not-now' ? null : (rec && rec.model) || detectedModel || null;
    if (model) {
      const need = model === 'git-flow' ? !(dd && dd.gitflow) : !(dd && dd.gittown && dd.gittown.present);
      if (need) {
        if (model === 'git-flow') {
          if (await dropGittownConfig(cwd)) removed.push('git-town.toml');
        } else {
          if (await dropGitflowConfig(cwd)) removed.push('gitflow config');
        }
        const sel = await select(cwd, model, { fromReconcile: true });
        if (sel && sel.ok === false) return { ok: false, error: sel.message || sel.error || 'reconcile failed' };
        repaired = true;
      }
      await ensureLongLived(cwd, model);
      await writeRecord(cwd, rulesFor(model));
      await ensureExclude(cwd);
    }
    let violations = [];
    let branchCount;
    try {
      const a = await audit(cwd);
      if (a && a.data) {
        violations = a.data.violations || [];
        branchCount = a.data.branchCount;
      }
    } catch {}
    return {
      ok: true,
      data: { model, adopted, repaired, removedConfigs: removed, violations, branchCount, modelChoice: choice, status: await modelStatus(cwd) },
    };
  }

  // ---- branch preview / selector -------------------------------------------
  // Local branches with a role (long-lived / topic / other) and a current flag,
  // for the panel and popover branch lists.
  async function listBranches(cwd) {
    const st = await modelStatus(cwd);
    const model = st.data && st.data.effectiveModel;
    const rules = model ? rulesFor(model) : null;
    const longLived = (rules && rules.longLived) || [];
    const topics = (rules && rules.topicBranches) || [];
    const prefixes = topics.map((b) => b.prefix).filter(Boolean);
    const r = await git(cwd, ['for-each-ref', '--format=%(refname:short)', 'refs/heads']);
    const names = r.ok ? r.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean) : [];
    const current = await headBranch(cwd);
    const unborn = !(await hasCommits(cwd));
    // On an unborn branch there is no refs/heads entry yet, but the checked-out
    // branch still exists conceptually; surface it so the list is not empty.
    if (current && !names.includes(current)) names.unshift(current);
    const branches = await Promise.all(names.map(async (name) => {
      let role = 'other';
      let startPoint = '';
      let mergeTo = [];
      if (longLived.includes(name)) {
        role = 'longlived';
      } else {
        const t = topics.find((x) => x.prefix && name.startsWith(x.prefix));
        if (t) {
          role = 'topic';
          startPoint = t.startPoint || '';
          mergeTo = t.mergeTo || [];
        }
      }
      const base = (await branchParent(cwd, name)) || mergeTo[0] || (rules && rules.mainBranch) || 'main';
      const meta = await branchMeta(cwd, name, base);
      return { name, role, startPoint, mergeTo, current: name === current, ...meta, merged: role === 'topic' && !meta.unmerged && !meta.atBase };
    }));
    return { ok: true, data: { model: model || null, currentBranch: current, branches, unborn } };
  }

  // 把 git 的英文报错翻成用户能懂的话；无法翻译时保留原文。
  function humanizeGitError(raw) {
    const t = String(raw || '').trim();
    if (!t) return '';
    if (/would be overwritten by (checkout|merge)/i.test(t)) {
      const files = t.split('\n').map((s) => s.trim()).filter((s) => s && !/^(error|Please|Aborting)/i.test(s));
      return '切换会覆盖本地改动' + (files.length ? '：' + files.join('、') : '');
    }
    if (/local changes/i.test(t) && /overwritten/i.test(t)) return '切换会覆盖本地改动';
    if (/did not match any file|unknown revision|not a valid object name/i.test(t)) return '分支不存在';
    return t;
  }

  // 切换前预检：哪些本地改动会被目标分支覆盖。算法对齐 git 自己的判断——
  // 一个文件若「相对 HEAD 被本地改过」且「HEAD 与目标分支内容不同」，切换就会被拒绝。
  async function switchBlockers(cwd, target) {
    const headOk = (await git(cwd, ['rev-parse', '--verify', '--quiet', 'HEAD'])).ok;
    const local = new Set();
    if (headOk) {
      const d = await git(cwd, ['diff', '--name-only', 'HEAD']);
      if (d.ok) d.stdout.split('\n').forEach((p) => { if (p.trim()) local.add(p.trim()); });
    }
    const un = await git(cwd, ['ls-files', '--others', '--exclude-standard']);
    const untracked = new Set();
    if (un.ok) un.stdout.split('\n').forEach((p) => { if (p.trim()) untracked.add(p.trim()); });
    if (!local.size && !untracked.size) return [];
    const tgt = await git(cwd, ['ls-tree', '-r', '--name-only', target]);
    const targetFiles = new Set((tgt.ok ? tgt.stdout : '').split('\n').map((p) => p.trim()).filter(Boolean));
    const changed = new Set();
    if (headOk) {
      const c = await git(cwd, ['diff', '--name-only', 'HEAD', target]);
      if (c.ok) c.stdout.split('\n').forEach((p) => { if (p.trim()) changed.add(p.trim()); });
    } else {
      targetFiles.forEach((p) => changed.add(p));
    }
    const out = [];
    local.forEach((p) => { if (changed.has(p)) out.push(p); });
    untracked.forEach((p) => { if (targetFiles.has(p)) out.push(p); });
    return Array.from(new Set(out)).sort();
  }

  // 只读预检：切换是否安全、会被覆盖哪些文件。界面据此在点击前就给出选项。
  async function switchPlan(cwd, name) {
    if (!cwd) return { ok: false, error: '未选择工作区' };
    const n = (name || '').trim();
    if (!n) return { ok: false, error: '未指定分支名' };
    const exists = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + n]);
    if (!exists.ok) return { ok: false, error: '本地没有分支：' + n };
    const dirty = await isDirty(cwd);
    const blockers = await switchBlockers(cwd, n);
    return { ok: true, data: { branch: n, dirty, blocked: blockers.length > 0, blockers } };
  }

  // 切换工作区到已有本地分支。
  // mode: ''（默认，冲突出结构化错误）| 'commit'（先提交再切）| 'stash'（暂存后切、切完自动恢复）。
  async function switchBranch(cwd, name, opts) {
    const mode = (opts && opts.mode) || '';
    if (!cwd) return { ok: false, error: '未选择工作区' };
    const n = (name || '').trim();
    if (!n) return { ok: false, error: '未指定分支名' };
    const exists = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + n]);
    if (!exists.ok) return { ok: false, error: '本地没有分支：' + n };
    const dirty = await isDirty(cwd);
    const blockers = await switchBlockers(cwd, n);
    if (blockers.length) {
      if (mode === 'commit') {
        const c = await commitAll(cwd, '切换前提交未完成的改动');
        if (!c.ok) return { ok: false, code: 'commit-failed', error: '提交失败：' + (c.error || '') };
      } else if (mode === 'stash') {
        const sp = await git(cwd, ['stash', 'push', '-u', '-m', 'dsh-git-branch-spec: 切换到 ' + n + ' 前暂存']);
        if (!sp.ok) return { ok: false, code: 'stash-failed', error: '暂存未提交改动失败：' + humanizeGitError(sp.stderr) };
        const co = await git(cwd, ['checkout', n]);
        if (!co.ok) return { ok: false, code: 'checkout-failed', error: humanizeGitError(co.stderr) || '切换分支失败' };
        const pop = await git(cwd, ['stash', 'pop']);
        if (!pop.ok) {
          // 自动恢复冲突：把工作区退回目标分支的干净状态，改动原样留在 stash 里，
          // 避免用户看到满屏冲突标记却不知所措。
          await git(cwd, ['reset', '--hard', 'HEAD']);
          return { ok: true, data: { branch: n, carriedChanges: false, stashRestored: false, warning: '已切换到 ' + n + '；本地改动与目标分支冲突，未能自动恢复，已原样保存在 stash（可用 git stash pop 取出后手动解决）。' } };
        }
        return { ok: true, data: { branch: n, carriedChanges: true, stashRestored: true } };
      } else {
        return { ok: false, code: 'would-overwrite', error: '切换会覆盖本地改动：' + blockers.join('、'), blockers, dirty: true };
      }
    }
    const r = await git(cwd, ['checkout', n]);
    if (!r.ok) {
      const again = await switchBlockers(cwd, n).catch(() => []);
      if (again.length) return { ok: false, code: 'would-overwrite', error: '切换会覆盖本地改动：' + again.join('、'), blockers: again, dirty };
      return { ok: false, code: 'checkout-failed', error: humanizeGitError(r.stderr) || '切换分支失败' };
    }
    return { ok: true, data: { branch: n, carriedChanges: dirty } };
  }

  // Create a git repository in the workspace (default branch main).
  async function initRepo(cwd) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    if (!(await hasGit())) return { ok: false, error: '未找到系统 Git：请先安装 Git 后重试' };
    const inside = await git(cwd, ['rev-parse', '--is-inside-work-tree']);
    if (inside.ok && inside.stdout.trim() === 'true') return { ok: false, error: 'already a git repository' };
    const r = await git(cwd, ['init', '-b', 'main']);
    if (!r.ok) return { ok: false, error: r.stderr.trim() || r.error || 'git init failed' };
    return { ok: true, data: { initialized: true, branch: 'main' } };
  }

  async function commitAll(cwd, message) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const add = await git(cwd, ['add', '-A']);
    if (!add.ok) return { ok: false, error: add.stderr.trim() || add.error || 'git add failed' };
    const msg = (message || 'Initial commit').trim();
    const c = await git(cwd, ['commit', '-m', msg]);
    if (!c.ok) {
      const err = (c.stderr || '').trim();
      // Empty repo / nothing to commit is not a hard failure for the flow.
      if (/nothing to commit|no changes added/i.test(err + c.stdout)) {
        return { ok: true, data: { committed: false, reason: 'nothing to commit' } };
      }
      return { ok: false, error: err || c.error || 'git commit failed' };
    }
    return { ok: true, data: { committed: true } };
  }

  // ---- merge helpers --------------------------------------------------------
  // Whether `branch` can be merged into its parent with no conflicts. Target is
  // the start point recorded in the model rules (git-flow: develop/main by
  // type; git-town: main), falling back to the main branch.
  // Where a topic branch merges to: its recorded parent first (so sub-branches
  // merge back into their task branch), otherwise the model's rule.
  async function resolveMergeTarget(cwd, model, branch, rules) {
    const parent = await branchParent(cwd, branch);
    if (parent && parent !== branch) return parent;
    let base = (rules && rules.mainBranch) || 'main';
    if (rules && Array.isArray(rules.topicBranches)) {
      const hit = rules.topicBranches.find((b) => b.prefix && branch.startsWith(b.prefix));
      if (hit && Array.isArray(hit.mergeTo) && hit.mergeTo.length) base = hit.mergeTo[0];
    }
    return base;
  }

  async function mergeStatus(cwd, branch, into) {
    const st = await modelStatus(cwd);
    const model = st.data && st.data.effectiveModel;
    const wt = await worktreeState(cwd);
    const dirty = wt.items.length > 0;
    const base = { dirty, uncommittedItems: wt.items, uncommittedCount: wt.uncommittedCount, deferredCount: wt.deferredCount, blockedByUncommitted: wt.blockedByUncommitted };
    if (!model) {
      const pref = await readPreferences(cwd);
      return { ok: true, data: { ...base, mergeable: false, reason: pref.modelChoice === 'disabled' ? 'model-disabled' : 'no-model' } };
    }
    const rules = rulesFor(model);
    const head = await git(cwd, ['rev-parse', '--abbrev-ref', 'HEAD']);
    const current = head.ok ? head.stdout.trim() : '';
    const b = (branch || current || '').trim();
    if (!b) return { ok: true, data: { ...base, mergeable: false, reason: 'no-branch' } };
    const longLived = rules.longLived || [];
    if (longLived.includes(b)) return { ok: true, data: { ...base, mergeable: false, reason: 'long-lived' } };
    const explicit = (into || '').trim();
    const target = explicit || (await resolveMergeTarget(cwd, model, b, rules));
    if (target === b) return { ok: true, data: { ...base, mergeable: false, reason: 'same-branch' } };
    const hasTarget = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + target]);
    if (!hasTarget.ok) return { ok: true, data: { ...base, mergeable: false, target, reason: 'no-target' } };
    const aheadR = await git(cwd, ['rev-list', '--count', target + '..' + b]);
    const ahead = aheadR.ok ? parseInt(aheadR.stdout.trim(), 10) || 0 : 0;
    const mt = await git(cwd, ['merge-tree', '--write-tree', target, b]);
    const clean = mt.ok && !/CONFLICT|<<<<<<<|>>>>>>>/.test(mt.stdout);
    return { ok: true, data: { ...base, mergeable: clean, target, branch: b, ahead, reason: clean ? 'clean' : 'conflict' } };
  }

  // 读取或设置用户批准的版本升级规则；不传 rule 只读取，不设默认值。
  async function versionPolicy(cwd, rule, opts = {}) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const dd = await detect(cwd);
    if (!dd || !dd.repo) return { ok: false, error: 'not a git repository' };
    if (opts && opts.defer === true) {
      await writePreferences(cwd, { versionPolicyDeferred: true });
      await ensureExclude(cwd);
      return { ok: true, data: { rule: null, approved: false, deferred: true, choices: VERSION_RULE_CHOICES } };
    }
    if (rule !== undefined && rule !== null && String(rule).trim() !== '') {
      const r = String(rule).trim();
      if (!VERSION_RULES.includes(r)) return { ok: false, error: 'unknown version rule: ' + r, choices: VERSION_RULE_CHOICES };
      await writeVersionPolicy(cwd, r);
      await writePreferences(cwd, { versionPolicyDeferred: false });
      await ensureExclude(cwd);
      const choice = VERSION_RULE_CHOICES.find((c) => c.id === r);
      return { ok: true, data: { rule: r, approved: true, label: choice.label, choices: VERSION_RULE_CHOICES } };
    }
    const policy = await readVersionPolicy(cwd);
    const pref = await readPreferences(cwd);
    return { ok: true, data: { rule: policy ? policy.rule : null, approved: !!policy, deferred: !policy && !!pref.versionPolicyDeferred, choices: VERSION_RULE_CHOICES } };
  }

  // 任务完成、准备合并时的版本升级建议：规则未获用户批准前只返回询问协议，不给建议版本。
  async function versionAdviceFor(cwd, target, branch) {
    const root = await gitRoot(cwd);
    const manifest = await findVersionManifest(root);
    if (!manifest) return { status: 'unavailable', reason: 'no-version-manifest' };
    const policy = await readVersionPolicy(cwd, root);
    const base = { manifest: manifest.rel, packageName: manifest.name || null, currentVersion: manifest.version };
    if (!policy) {
      const pref = await readPreferences(cwd, root);
      if (pref.versionPolicyDeferred) {
        return {
          ...base,
          status: 'deferred',
          reason: 'version-policy-deferred',
          rule: null,
          suggestedVersion: null,
          bump: null,
          choices: VERSION_RULE_CHOICES,
          message: '已选择「暂不设置」版本规则；之后不再自动提醒，需要时可再选。',
        };
      }
      return {
        ...base,
        status: 'needs-policy',
        reason: 'no-version-policy',
        rule: null,
        suggestedVersion: null,
        bump: null,
        choices: VERSION_RULE_CHOICES,
        next: { action: 'ask-user', afterSet: 'action=merge-status' },
        hint: '功能：这个仓库还没有版本升级规则。\n下一步：用提问工具按 choices 的 label + intro 询问用户采用哪种规则，并给「暂不设置」选项。\n下一步：用户选择后调用 git_branch_model action=version-policy 带 versionRule=所选 id，然后重新调用 action=merge-status。\n下一步：用户选「暂不设置」→ 调用 action=version-policy 带 defer:true，本仓库记下这个选择；之后由你按会话/任务择时，想再问就先说理由，不要每轮必问。\n边界：用户未选择前不要建议或修改版本号。',
      };
    }
    const rule = policy.rule;
    const ruleChoice = VERSION_RULE_CHOICES.find((c) => c.id === rule);
    const targetManifest = target ? await readVersionManifest(root, manifest.rel, target) : null;
    const targetVersion = targetManifest ? targetManifest.version : null;
    const info = { ...base, rule, ruleLabel: ruleChoice ? ruleChoice.label : rule, targetVersion };
    if (targetVersion && compareVersions(manifest.version, targetVersion) > 0) {
      return { ...info, status: 'already-bumped', reason: 'version-already-ahead', bump: null, suggestedVersion: null, message: '当前版本 ' + manifest.version + ' 已高于目标分支的 ' + targetVersion + '，无需再次升级。' };
    }
    if (rule === 'manual') {
      return { ...info, status: 'manual', reason: 'manual-rule', bump: null, suggestedVersion: null, message: '当前版本 ' + manifest.version + '；已批准的规则为「不自动建议」，不自动建议升级。' };
    }
    const commits = await commitsBetween(cwd, target, branch);
    const analysis = analyzeCommits(commits);
    if (!commits.length) {
      return { ...info, status: 'no-change', reason: 'no-commits', bump: null, suggestedVersion: null, analysis, message: '相对目标分支没有新提交，无需升级版本。' };
    }
    let bump = null;
    if (rule === 'always-patch') bump = 'patch';
    else if (rule === 'semver-always') bump = analysis.breaking ? 'major' : analysis.feat ? 'minor' : 'patch';
    else if (rule === 'semver') bump = analysis.breaking ? 'major' : analysis.feat ? 'minor' : analysis.fix ? 'patch' : null;
    if (!bump) {
      return { ...info, status: 'no-bump', reason: 'no-release-worthy-commits', bump: null, suggestedVersion: null, analysis, message: '按已批准的规则，本任务没有不兼容变更、feat 或 fix/perf 提交，无需升级版本。' };
    }
    const suggestedVersion = bumpVersion(manifest.version, bump);
    return {
      ...info,
      status: 'suggest',
      reason: 'commits-since-target',
      bump,
      suggestedVersion,
      analysis,
      message: '建议将版本号从 ' + manifest.version + ' 升级到 ' + suggestedVersion + '（' + bump + '）。',
      hint: '功能：版本升级建议（依据已批准的规则）。\n下一步：在询问是否合并前，先用提问工具向用户说明当前版本、建议版本与依据，并询问是否按建议升级；用户确认后再修改版本文件并同步。\n边界：插件只给建议，不要未经用户确认自动改版本号。',
    };
  }

  async function mergeReadiness(cwd, branch, into) {
    const st = await mergeStatus(cwd, branch, into);
    const d = (st && st.data) || {};
    const ready = !!d.mergeable && !d.blockedByUncommitted;
    let reason = d.reason;
    if (d.mergeable && d.blockedByUncommitted) reason = 'uncommitted';
    const data = { ready, clean: !d.dirty, dirty: !!d.dirty, mergeable: !!d.mergeable, target: d.target, branch: d.branch, ahead: d.ahead, blockedByUncommitted: !!d.blockedByUncommitted, uncommittedCount: d.uncommittedCount || 0, deferredCount: d.deferredCount || 0, uncommittedItems: d.uncommittedItems || [], reason };
    if (ready) data.versionAdvice = await versionAdviceFor(cwd, d.target, d.branch);
    return { ok: true, data };
  }

  // mode: ''（默认）| 'commit'（先提交再切）| 'stash'（暂存后切、合并完再恢复）。
  async function mergeBranch(cwd, branch, into, opts) {
    const mode = (opts && opts.mode) || '';
    // 未提交项默认拦住合并；用户决议暂不提交的项不影响判定。
    const wt = await worktreeState(cwd);
    if (wt.blockedByUncommitted && mode !== 'commit' && mode !== 'stash') return { ok: false, code: 'uncommitted', error: 'worktree-not-clean', dirty: true, blockedByUncommitted: true, uncommittedItems: wt.items.filter((x) => x.category === 'uncommitted'), uncommittedCount: wt.uncommittedCount, deferredCount: wt.deferredCount };
    const st = await mergeStatus(cwd, branch, into);
    if (!st.data || !st.data.mergeable) return { ok: false, error: 'not mergeable: ' + ((st.data && st.data.reason) || 'unknown') };
    const target = st.data.target;
    const b = st.data.branch;
    const head = await git(cwd, ['rev-parse', '--abbrev-ref', 'HEAD']);
    const start = head.ok ? head.stdout.trim() : '';
    // 切到目标分支前预检：有本地改动会被覆盖时，先按用户选择处置，再把选项摆出来。
    let stashed = false;
    const blockers = await switchBlockers(cwd, target);
    if (blockers.length) {
      if (mode === 'commit') {
        const c = await commitAll(cwd, '合并前提交未完成的改动');
        if (!c.ok) return { ok: false, code: 'commit-failed', error: '提交失败：' + (c.error || '') };
      } else if (mode === 'stash') {
        const sp = await git(cwd, ['stash', 'push', '-u', '-m', 'dsh-git-branch-spec: 合并到 ' + target + ' 前暂存']);
        if (!sp.ok) return { ok: false, code: 'stash-failed', error: '暂存未提交改动失败：' + humanizeGitError(sp.stderr) };
        stashed = true;
      } else {
        return { ok: false, code: 'would-overwrite', error: '切换到 ' + target + ' 会覆盖本地改动：' + blockers.join('、'), blockers };
      }
    }
    const co = await git(cwd, ['checkout', target]);
    if (!co.ok) {
      if (stashed) await git(cwd, ['stash', 'pop']);
      const again = await switchBlockers(cwd, target).catch(() => []);
      if (again.length) return { ok: false, code: 'would-overwrite', error: '切换到 ' + target + ' 会覆盖本地改动：' + again.join('、'), blockers: again };
      return { ok: false, code: 'checkout-failed', error: humanizeGitError(co.stderr) || '切换到合并目标分支失败' };
    }
    const m = await git(cwd, ['merge', '--no-ff', b, '-m', 'Merge branch ' + b + ' into ' + target]);
    if (!m.ok) {
      await git(cwd, ['merge', '--abort']);
      if (start && start !== target) await git(cwd, ['checkout', start]);
      if (stashed) await git(cwd, ['stash', 'pop']);
      return { ok: false, code: 'merge-failed', error: humanizeGitError(m.stderr) || '合并失败（可能有冲突）' };
    }
    let warning = '';
    if (stashed) {
      const pop = await git(cwd, ['stash', 'pop']);
      if (!pop.ok) {
        await git(cwd, ['reset', '--hard', 'HEAD']);
        warning = '合并已完成；本地改动与目标分支冲突，未能自动恢复，已原样保存在 stash（可用 git stash pop 取出后手动解决）。';
      }
    }
    return { ok: true, data: { merged: b, into: target, current: target, backTo: start && start !== target ? start : null, stashRestored: stashed, warning } };
  }

  // ---- task-driven branch planning -----------------------------------------
  const STOPWORDS = new Set(['the', 'a', 'an', 'to', 'for', 'of', 'and', 'or', 'in', 'on', 'fix', 'add', 'update', 'change']);
  // Chinese task verbs / filler that must not become part of a branch name.
  const CN_STOPWORDS = new Set(['修复', '新增', '实现', '添加', '修改', '调整', '更新', '优化', '重构', '完善', '支持', '一个', '一下', '这个', '那个', '功能', '问题', '需要', '请', '帮我', '的', '了', '把', '在', '和', '与', '及', '或']);
  // Latin slug when the intent has ASCII words; otherwise a Chinese slug built
  // from the meaningful CJK runs, so a Chinese task still yields a usable name.
  function slugFromIntent(intent) {
    const text = String(intent || '');
    const words = text.toLowerCase().match(/[a-z0-9]+/g) || [];
    const picked = words.filter((w) => w.length > 1 && !STOPWORDS.has(w)).slice(0, 3);
    if (picked.length) return picked.join('-');
    const runs = text.match(/[\u4e00-\u9fa5]+/g) || [];
    const kept = [];
    for (const run of runs) {
      if (CN_STOPWORDS.has(run)) continue;
      const trimmed = run.replace(/^(修复|新增|实现|添加|修改|调整|更新|优化|重构|完善|支持|请|帮我|把|在)/, '').replace(/(一下|一个|功能|问题|的|了)$/, '');
      if (trimmed.length >= 2 && !CN_STOPWORDS.has(trimmed) && !/^(这里|那里|一下|这个|那个|改一下|看一下|弄一下|搞一下)/.test(trimmed)) kept.push(trimmed);
      if (kept.length >= 2) break;
    }
    return kept.length ? kept.join('-') : '';
  }
  // Heuristic type/name suggestion from the task text. Only a suggestion: the
  // assistant decides, and must ask the user when confidence is low.
  function suggestionFromIntent(intent, model, rules) {
    const text = String(intent || '').trim();
    if (!text) return { type: null, name: null, confidence: 'low', reason: 'no-intent' };
    const lower = text.toLowerCase();
    const allowed = (rules.topicBranches || []).map((b) => b.type).filter(Boolean);
    const hasHotfix = allowed.includes('hotfix');
    const hasRelease = allowed.includes('release');
    // Priority order matters: an emergency fix must not be swallowed by the
    // generic feature rule just because the text also says 修复.
    const RE_HOTFIX = /(hotfix|紧急|线上|崩溃|crash|宕机|回滚|事故|\burgent\b)/;
    const RE_RELEASE = /(发版|release|版本发布|发布版本|上线版本|打版本|出包)/;
    const RE_FEATURE = /(新增|实现|开发|添加功能|feature|新功能|支持|做一个|加一个)/;
    const RE_CHORE = /(文档|docs?|注释|readme|文案|样式|排版|typo|polish|chore|重构|refactor)/;
    const RE_FIX = /(修复|bug|bugfix|缺陷|\bfix\b)/;
    let type = 'feature';
    let typeMatched = false;
    if (RE_HOTFIX.test(lower)) { type = hasHotfix ? 'hotfix' : 'feature'; typeMatched = true; }
    else if (RE_RELEASE.test(lower)) { type = hasRelease ? 'release' : 'feature'; typeMatched = true; }
    else if (RE_FEATURE.test(lower)) { type = 'feature'; typeMatched = true; }
    else if (RE_CHORE.test(lower)) { type = 'feature'; typeMatched = true; }
    else if (RE_FIX.test(lower)) { type = hasHotfix ? 'hotfix' : 'feature'; typeMatched = true; }
    // Chores (docs/refactor/文案) are not a separate branch class in this model;
    // they map to the default topic type so they accumulate on the current branch.
    const typeAllowed = allowed.length ? allowed.includes(type) : false;
    const name = slugFromIntent(text);
    const effectiveType = typeAllowed ? type : null;
    // High confidence needs both a recognised type and a usable kebab-case
    // name; a vague intent ("改一下这里") must fall through to the ask branch.
    const clearType = typeAllowed && typeMatched && !!name;
    if (clearType) return { type: effectiveType, name, confidence: 'high', reason: 'type-and-name' };
    // Type known but no usable name: still actionable — the assistant can create
    // the branch after only asking for a name, instead of falling back to ask.
    if (typeAllowed && typeMatched) return { type: effectiveType, name: name || null, confidence: 'medium', reason: 'type-only' };
    return { type: effectiveType, name: name || null, confidence: 'low', reason: typeMatched ? 'no-name' : 'unclear-type' };
  }

  // Map a task type to the branch type the model requires (null = trunk-based,
  // where work happens directly on main). Small chores (docs/refactor) are not a
  // separate branch class: they map to the model's default topic type so a chore
  // on a feature branch is "same class" and simply continues there.
  function requiredTypeFor(model, taskType) {
    const t = taskType || 'feature';
    if (model === 'trunk-based') return null;
    if (model === 'git-flow') {
      if (t === 'hotfix') return 'hotfix';
      if (t === 'release') return 'release';
      return 'feature';
    }
    if (model === 'gitlab-flow') return t === 'hotfix' ? 'hotfix' : 'feature';
    return 'feature'; // github-flow
  }
  // Branch class: only release/hotfix are distinct classes; feature and chores
  // (docs/refactor) share the default class so they can accumulate on one branch.
  function branchClass(type) {
    if (type === 'release' || type === 'hotfix') return type;
    return 'default';
  }
  // Reverse lookup: the branch type of a topic branch from its prefix.
  function topicTypeOf(rules, branch) {
    if (!rules || !Array.isArray(rules.topicBranches)) return null;
    const hit = rules.topicBranches.find((b) => b.prefix && branch && branch.startsWith(b.prefix));
    return hit ? hit.type : null;
  }

  // Read-only plan the assistant uses right after the user states a task: the
  // current branch, unmerged candidate branches, and a heuristic suggestion.
  async function taskBranchPlan(cwd, opts = {}) {
    const dd = await detect(cwd);
    if (dd && dd.gitAvailable === false) return noGitNeedInput();
    if (!dd || !dd.repo) return notRepoNeedInput();
    const st = await modelStatus(cwd);
    const model = st.data && st.data.effectiveModel;
    if (!model) return noModelPayload(cwd);
    const lb = await listBranches(cwd);
    const d = lb.data || {};
    if (d.unborn) return { ok: true, data: { needInput: true, reason: 'unborn', model } };
    if (!d.currentBranch || d.currentBranch === 'HEAD') return { ok: true, data: { needInput: true, reason: 'detached', model } };
    const rules = rulesFor(model);
    const branches = d.branches || [];
    const candidates = branches.filter((b) => b.role !== 'longlived' && b.unmerged && b.ahead > 0);
    const discardedMerged = branches.filter((b) => b.merged).length;
    const suggestion = suggestionFromIntent(opts.intent, model, rules);
    const cur = branches.find((b) => b.current) || null;
    const currentRole = cur ? cur.role : 'other';
    const trunk = model === 'trunk-based';
    // A type is actionable at high OR medium confidence (medium = type known,
    // name still to be decided); only low confidence falls through to ask.
    const taskType = suggestion.confidence === 'low' ? null : suggestion.type;
    const requiredType = requiredTypeFor(model, suggestion.type);
    const currentType = topicTypeOf(rules, d.currentBranch);
    const behind = cur ? cur.behind || 0 : 0;
    const stale = behind > 0;
    const sameClass = !!requiredType && branchClass(currentType) === branchClass(requiredType);
    const sameType = !!requiredType && currentType === requiredType;

    let action;
    let reason;
    const alternatives = [];
    if (trunk) {
      action = 'continue-on-main';
      reason = 'trunk-based';
    } else if (!taskType) {
      action = 'ask';
      reason = 'unknown-task-type';
    } else if (currentRole !== 'topic') {
      action = 'create';
      reason = 'not-on-topic';
    } else if (sameClass && !stale) {
      action = 'continue';
      reason = sameType ? 'same-class-fresh' : 'same-class-different-type';
    } else if (sameClass && stale) {
      action = 'ask';
      reason = 'stale-branch';
    } else {
      // Different class (e.g. a feature branch receiving a small chore task).
      // Preferred: fork a sub-branch from the current task branch so the busy
      // chore edits don't pollute it; merge back into the task branch when done.
      // Only when the current branch is clean (no uncommitted changes).
      const rs = await mergeStatus(cwd, d.currentBranch);
      const rd = (rs && rs.data) || {};
      if (!rd.dirty) {
        action = 'sub-branch';
        reason = 'different-class-clean';
        if (rd.mergeable) alternatives.push('merge-then-new');
      } else {
        action = 'ask';
        reason = 'different-class-dirty';
      }
    }

    const policy = {
      model,
      mustWorkOnTopic: !trunk,
      allowDirectOnLongLived: trunk,
      mergeOnTaskComplete: true,
      priority: ['model-strategy', 'matched-candidate', 'current-topic', 'create', 'ask'],
      candidateRule: 'exclude-merged',
    };
    return {
      ok: true,
      data: {
        model,
        current: d.currentBranch,
        currentRole,
        currentIsTopic: currentRole === 'topic',
        currentType,
        longLived: rules.longLived || [],
        policy,
        strategy: { taskType: suggestion.type, typeConfidence: suggestion.confidence, requiredType, mustWorkOnTopic: !trunk, currentCompliant: trunk ? true : currentRole === 'topic' },
        freshness: { behind, stale },
        recommendation: {
          action,
          reason,
          sameClass,
          stale,
          currentType,
          requiredType,
          base: action === 'sub-branch' ? d.currentBranch : null,
          alternatives,
        },
        candidates,
        discardedMerged,
        suggestion,
      },
    };
  }

  async function renameBranch(cwd, from, to) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const f = (from || '').trim();
    const t = (to || '').trim();
    if (!f || !t) return { ok: false, error: 'missing branch name' };
    if (f === t) return { ok: false, error: 'same name' };
    if (!/^[A-Za-z0-9._\/-]+$/.test(t)) return { ok: false, error: 'invalid branch name: ' + t };
    const st = await modelStatus(cwd);
    const rules = st.data && st.data.effectiveModel ? rulesFor(st.data.effectiveModel) : null;
    if (rules && (rules.longLived || []).includes(f)) return { ok: false, error: 'refuse to rename long-lived branch: ' + f };
    const src = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + f]);
    if (!src.ok) return { ok: false, error: 'branch not found: ' + f };
    const dst = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + t]);
    if (dst.ok) return { ok: false, error: 'target branch exists: ' + t };
    const r = await git(cwd, ['branch', '-m', f, t]);
    if (!r.ok) return { ok: false, error: r.stderr.trim() || 'rename failed' };
    return { ok: true, data: { from: f, to: t } };
  }

  async function deleteBranch(cwd, name, opts = {}) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const n = (name || '').trim();
    if (!n) return { ok: false, error: 'missing branch name' };
    const st = await modelStatus(cwd);
    const model = st.data && st.data.effectiveModel;
    const rules = model ? rulesFor(model) : null;
    if (rules && (rules.longLived || []).includes(n)) return { ok: false, error: 'refuse to delete long-lived branch: ' + n };
    const head = await headBranch(cwd);
    if (n === head) return { ok: false, error: 'refuse to delete the current branch: ' + n };
    const exists = await git(cwd, ['rev-parse', '--verify', '--quiet', 'refs/heads/' + n]);
    if (!exists.ok) return { ok: false, error: 'branch not found: ' + n };
    const base0 = (rules && rules.mainBranch) || (await mainRef(cwd));
    let base = await branchParent(cwd, n);
    if (!base && rules && Array.isArray(rules.topicBranches)) {
      const hit = rules.topicBranches.find((b) => b.prefix && n.startsWith(b.prefix));
      if (hit && Array.isArray(hit.mergeTo) && hit.mergeTo.length) base = hit.mergeTo[0];
    }
    if (!base) base = base0;
    const meta = await branchMeta(cwd, n, base);
    if (meta.unmerged && !opts.force) {
      return { ok: false, needConfirm: true, reason: 'unmerged', branch: n, ahead: meta.ahead, base };
    }
    const flag = meta.unmerged ? '-D' : '-d';
    const r = await git(cwd, ['branch', flag, n]);
    if (!r.ok) return { ok: false, error: r.stderr.trim() || 'delete failed' };
    return { ok: true, data: { deleted: n, forced: meta.unmerged, ahead: meta.ahead } };
  }

  // Clean up already-merged topic branches (the one-click version of the
  // per-row delete). Never touches long-lived branches or the current branch.
  async function cleanupMerged(cwd) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const ov = await overview(cwd);
    if (!ov || ov.ok === false) return { ok: false, error: (ov && ov.error) || 'overview failed' };
    if (!ov.data || !ov.data.repo) return { ok: false, error: 'not a git repository' };
    const names = (ov.data.branches || [])
      .filter((b) => b.role === 'topic' && b.merged && !b.current)
      .map((b) => b.name);
    const cleaned = [];
    const failed = [];
    for (const name of names) {
      const r = await deleteBranch(cwd, name);
      if (r && r.ok) cleaned.push(name);
      else failed.push({ name, error: (r && (r.error || r.message)) || 'delete failed' });
    }
    return { ok: true, data: { cleaned, failed } };
  }

  async function run(cwd, engine, command, opts = {}, agent, type) {
    if (opts.worktree) {
      return startInWorktree(cwd, engine, command, opts, agent, type);
    }
    return client.call('run', {
      engine,
      command,
      name: opts.name,
      base: opts.base,
      args: opts.args,
      shared: !!opts.shared,
      worktree: false,
      cwd,
    });
  }

  // Worktree-capable start uses the DSH `worktrees` service (needs a session/agent).
  async function startInWorktree(cwd, engine, command, opts, agent, type) {
    if (!adapter.worktreesAvailable()) throw new Error('worktrees service is unavailable in this profile');
    if (!agent) {
      throw new Error(
        'creating a worktree needs a chat session — use the git_branch_model tool, or start the branch without a worktree'
      );
    }
    const t = type || (command ? command.split('.')[0] : '');
    const cfgo = await client.call('run', { engine: 'gitflow', command: 'config', cwd });
    const branches = (cfgo && cfgo.data && cfgo.data.branches) || {};
    const b = branches[t];
    if (!b) throw new Error('invalid branch type: ' + t);
    const full = (b.prefix || '') + (opts.name || '');
    const from = opts.base || b.startPoint || b.parent;
    const created = await adapter.createWorktree(agent, { name: full, from });
    return { ok: true, message: null, data: { worktree: created } };
  }

  const raw = {
    client,
    adapter,
    defaultCwd,
    cwdFor,
    detect,
    overview,
    capabilities,
    defaultRepo,
    audit,
    select,
    run,
    modelStatus,
    applyModel,
    clearModel,
    reconcile,
    createBranch,
    ensureBranch,
    listBranches,
    switchBranch,
  switchPlan,
    initRepo,
    commitAll,
    mergeStatus,
    mergeBranch,
    mergeReadiness,
    versionPolicy,
    worktreeState,
    setKeepUncommitted,
    taskBranchPlan,
    renameBranch,
    deleteBranch,
    cleanupMerged,
    installHooks,
    uninstallHooks,
    hookStatus,
    migrateToTopic,
    setModelChoice,
    repoRev,
    _spawnStats: () => ({ gitSpawns: gitSpawnCount }),
  };
  return i18n ? wrapService(raw, i18n) : raw;
}
