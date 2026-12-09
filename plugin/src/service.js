// Shared operation layer — the single implementation used by both the panel HTTP
// routes and the `git_branch_model` agent tool.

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

  function select(cwd, model, opts = {}) {
    return client.call('select', { model, shared: !!opts.shared, cwd });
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

  return { client, ctx, defaultCwd, cwdFor, detect, capabilities, defaultRepo, audit, select, run };
}
