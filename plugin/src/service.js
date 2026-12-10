// Shared operation layer — the single implementation used by both the panel HTTP
// routes and the `git_branch_model` agent tool.
//
// Model-state additions: the plugin keeps an authoritative, human-readable model
// record at `<repo>/.dsh/config/dsh-git-branch-spec/branch-model.json` (local
// only, excluded via `.git/info/exclude`). `modelStatus` reads it (with a detect
// fallback), `applyModel` applies or converts a model (config-level swap +
// required long-lived branches), and `reconcile` repairs drift on panel open.

import { promises as fsp } from 'node:fs';
import { join, dirname } from 'node:path';
import { execFile } from 'node:child_process';

const MODELS = ['git-flow', 'github-flow', 'gitlab-flow', 'trunk-based'];

function git(cwd, args) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd }, (err, stdout, stderr) => {
      resolve({ ok: !err, stdout: String(stdout || ''), stderr: String(stderr || '') });
    });
  });
}

function recordPath(cwd) {
  return join(cwd, '.dsh', 'config', 'dsh-git-branch-spec', 'branch-model.json');
}

async function readRecord(cwd) {
  try {
    return JSON.parse(await fsp.readFile(recordPath(cwd), 'utf8'));
  } catch {}
  // Legacy location (.dsh/config/branch-model.json): migrate once into the
  // plugin's private subfolder, then remove the old file.
  try {
    const legacy = join(cwd, '.dsh', 'config', 'branch-model.json');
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
  const p = recordPath(cwd);
  await fsp.mkdir(dirname(p), { recursive: true });
  await fsp.writeFile(p, JSON.stringify(data, null, 2) + '\n', 'utf8');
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
        notes: 'feature 从 develop 出；release/hotfix 分别回合 main 与 develop；不删除旧分支。',
      };
    case 'github-flow':
      return {
        ...base,
        label: 'GitHub Flow',
        mainBranch: 'main',
        longLived: ['main'],
        topicBranches: [{ type: 'feature', prefix: 'feature/', startPoint: 'main', mergeTo: ['main'] }],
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
        notes: 'main 为基线，按环境逐级 promote 到 staging → production；不删除旧分支。',
      };
    case 'trunk-based':
      return {
        ...base,
        label: 'Trunk-Based',
        mainBranch: 'main',
        longLived: ['main'],
        topicBranches: [{ type: 'short', prefix: '', startPoint: 'main', mergeTo: ['main'] }],
        notes: '只有 main；用极短命分支或直接提交，高频合入；不删除旧分支。',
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

export function createService({ client, ctx, defaultCwd }) {
  async function cwdFor(agent) {
    try {
      const wd = ctx.get('workingDirectory');
      if (agent && wd && typeof wd.ensure === 'function') {
        return await wd.ensure(agent);
      }
    } catch {
      /* ignore */
    }
    return defaultCwd;
  }

  function detect(cwd) {
    return client.call('detect', { cwd });
  }

  function capabilities() {
    return client.call('capabilities', {});
  }

  // Best-guess current repository path: probe registered workspaces (and the
  // default directory) and return the first that is a git repo.
  async function defaultRepo() {
    const candidates = [];
    try {
      const reg = ctx.get('workspaceRegistry');
      if (reg && typeof reg.list === 'function') {
        for (const w of reg.list() || []) {
          const p = w && (w.path || w.directory);
          if (p) candidates.push(p);
        }
      }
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
    const r = await applyModel(cwd, model, true, { shared: !!opts.shared });
    if (r && r.ok) {
      return { ok: true, message: null, data: { model, configFile: model === 'git-flow' ? '.gitflow' : 'git-town.toml' } };
    }
    return { ok: false, error: (r && r.error) || 'select failed' };
  }

  // Create a branch honoring the effective model: git-flow uses typed start
  // (feature/release/hotfix/support); the git-town models use hack (from main).
  async function createBranch(cwd, model, type, name) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const n = (name || '').trim();
    if (!n) return { ok: false, error: 'missing branch name' };
    if (model === 'git-flow') {
      const t = ['feature', 'release', 'hotfix', 'support'].includes(type) ? type : 'feature';
      return client.call('run', { engine: 'gitflow', command: t + '.start', name: n, cwd });
    }
    return client.call('run', { engine: 'gittown', command: 'hack', args: [n], cwd });
  }

  // Decide which branch the pending changes should live on. Returns a keep /
  // create decision, or needInput so the agent can ask the user before acting.
  async function ensureBranch(cwd, opts = {}) {
    if (!cwd) return { ok: false, error: 'no workspace' };
    const st = await modelStatus(cwd);
    const model = st.data && st.data.effectiveModel;
    if (!model) return { ok: true, data: { needInput: true, reason: 'no-model', models: MODELS } };
    const dd = await detect(cwd);
    if (!dd || !dd.repo) return { ok: true, data: { needInput: true, reason: 'not-repo' } };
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
    const detectedModel = heuristicModel(dd);
    const detected = detectedModel
      ? { engine: detectedModel === 'git-flow' ? 'gitflow' : 'gittown', model: detectedModel }
      : null;
    const effectiveModel = (rec && rec.model) || detectedModel || null;
    return {
      ok: true,
      data: {
        record: rec || null,
        detected,
        effectiveModel,
        source: rec ? 'record' : detected ? 'detected' : 'none',
        repo: !!(dd && dd.repo),
        currentBranch: dd && dd.currentBranch,
      },
    };
  }

  // Apply or convert to a model. Conversion (a different model already applied)
  // is refused unless `convert` is set — the UI gates that behind a confirm.
  async function applyModel(cwd, model, convert, opts = {}) {
    if (!MODELS.includes(model)) return { ok: false, error: 'unknown model: ' + model };
    const dd = await detect(cwd);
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
    return { ok: true, data: { model, converted: !!(prev && prev !== model), createdBranches: created, removedConfigs: removed } };
  }

  // Open-time self-heal: adopt the detect result when there is no record,
  // repair the engine config when it drifts from the record, ensure required
  // long-lived branches, then report branch-naming violations.
  async function reconcile(cwd) {
    const dd = await detect(cwd);
    const rec = await readRecord(cwd);
    const detectedModel = heuristicModel(dd);
    let adopted = false;
    let repaired = false;
    const removed = [];
    if (!rec && detectedModel) {
      await writeRecord(cwd, rulesFor(detectedModel));
      adopted = true;
    }
    const model = (rec && rec.model) || detectedModel || null;
    if (model) {
      const need = model === 'git-flow' ? !(dd && dd.gitflow) : !(dd && dd.gittown && dd.gittown.present);
      if (need) {
        if (model === 'git-flow') {
          if (await dropGittownConfig(cwd)) removed.push('git-town.toml');
        } else {
          if (await dropGitflowConfig(cwd)) removed.push('gitflow config');
        }
        const sel = await select(cwd, model);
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
      data: { model, adopted, repaired, removedConfigs: removed, violations, branchCount, status: await modelStatus(cwd) },
    };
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
    const wt = ctx.get('worktrees');
    if (!wt) throw new Error('worktrees service is unavailable in this profile');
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
    const created = await wt.create(agent, { name: full, from });
    return { ok: true, message: null, data: { worktree: created } };
  }

  return {
    client,
    ctx,
    defaultCwd,
    cwdFor,
    detect,
    capabilities,
    defaultRepo,
    audit,
    select,
    run,
    modelStatus,
    applyModel,
    reconcile,
    createBranch,
    ensureBranch,
  };
}
