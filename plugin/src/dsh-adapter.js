// DSH adapter layer (DSH 适配层).
//
// The single place that talks to DSH host interfaces: tool / command / web
// route / skill / prompt registration, the working-directory, worktree and
// workspace services, and ctx.effect. Business modules take an adapter
// instead of the raw cordis context. When DSH changes an API, change this
// file (and the client-side adapter block in client.js) only.

export function createDshAdapter(ctx) {
  function service(name) {
    try {
      return ctx.get(name);
    } catch {
      return undefined;
    }
  }

  function disposerOf(d) {
    return () => {
      try {
        if (typeof d === 'function') d();
      } catch {}
    };
  }

  return {
    effect(fn) {
      return ctx.effect(fn);
    },

    defaultDirectory() {
      const wd = service('workingDirectory');
      return wd && wd.defaultDirectory ? wd.defaultDirectory : undefined;
    },

    describeSettings() {
      const settings = service('settings');
      if (!settings || typeof settings.describe !== 'function') return null;
      try {
        return settings.describe({ redactSecrets: true });
      } catch {
        return null;
      }
    },

    async ensureWorkingDirectory(agent) {
      const wd = service('workingDirectory');
      if (agent && wd && typeof wd.ensure === 'function') return await wd.ensure(agent);
      return undefined;
    },

    listWorkspacePaths() {
      const reg = service('workspaceRegistry');
      if (!reg || typeof reg.list !== 'function') return [];
      const out = [];
      for (const w of reg.list() || []) {
        const p = w && (w.path || w.directory);
        if (p) out.push(p);
      }
      return out;
    },

    worktreesAvailable() {
      const wt = service('worktrees');
      return !!(wt && typeof wt.create === 'function');
    },

    async createWorktree(agent, request) {
      const wt = service('worktrees');
      if (!wt || typeof wt.create !== 'function') return undefined;
      return await wt.create(agent, request);
    },

    registerTool(definition) {
      return ctx.tools.register(definition);
    },

    registerWebRoute(route) {
      // DSH 0.3.0: webServer.register requires an explicit auth when the route
      // is meant to be reachable without credentials (0.2.2 had no auth).
      return ctx.webServer.register({ auth: 'anonymous', ...route });
    },

    registerCommand(definition) {
      return ctx.commands.register(definition);
    },

    registerSkills(skills) {
      const svc = service('skills');
      if (!svc || typeof svc.register !== 'function') return () => {};
      const disposers = [];
      for (const skill of skills) {
        try {
          disposers.push(svc.register(skill));
        } catch {
          /* ignore duplicate/reserved */
        }
      }
      return () => {
        for (const d of disposers) disposerOf(d)();
      };
    },

    addPromptSection(section) {
      const sp = service('systemPrompt');
      if (!sp || typeof sp.section !== 'function') return () => {};
      let d;
      try {
        d = sp.section(section);
      } catch {
        /* ignore */
      }
      return disposerOf(d);
    },
  };
}
