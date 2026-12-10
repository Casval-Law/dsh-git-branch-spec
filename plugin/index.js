// Host half of the dsh-git-flow-manage bundle.
// Spawns the Rust sidecar, registers the `git_branch_model` agent tool and the
// /api/dsh-git-flow-manage HTTP routes that the settings panel calls.

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { watch } from 'node:fs';

import { createCoreClient } from './src/core-client.js';
import { createService } from './src/service.js';
import { registerTool } from './src/tool.js';
import { registerRoutes } from './src/api.js';
import { registerCommand } from './src/command.js';
import { BRANCH_MODEL_SKILL, SETUP_SKILL, PROMPT_SECTION_TEXT } from './src/assistant.js';

export const inject = ['tools', 'webServer', 'commands'];

export function apply(ctx) {
  const here = dirname(fileURLToPath(import.meta.url));
  const exeName =
    process.platform === 'win32'
      ? 'dsh-git-branch-spec-core.exe'
      : 'dsh-git-branch-spec-core';
  const exePath = join(here, 'bin', exeName);

  let defaultCwd = process.cwd();
  try {
    const wd = ctx.get('workingDirectory');
    if (wd && wd.defaultDirectory) defaultCwd = wd.defaultDirectory;
  } catch {
    /* ignore */
  }

  const client = createCoreClient(exePath);
  const service = createService({ client, ctx, defaultCwd });

  ctx.effect(() => registerTool(ctx, service));
  ctx.effect(() => registerRoutes(ctx, service));
  ctx.effect(() => registerCommand(ctx, service));

  // Auto-management watcher: when a watched repo is on a long-lived branch and
  // has uncommitted changes, ask the service to auto-create/switch a topic
  // branch (changes carry over). Debounced; ignores .git/node_modules; disabled
  // by setting DSH_GIT_BRANCH_SPEC_NO_WATCH=1.
  ctx.effect(() => {
    if (process.env.DSH_GIT_BRANCH_SPEC_NO_WATCH === '1') return;
    const dirs = new Set();
    // Never watch the plugin's own checkout (the repo that contains plugin/),
    // so auto-management can't switch the plugin project's own branch.
    const checkoutRoot = dirname(dirname(fileURLToPath(import.meta.url)));
    if (defaultCwd) dirs.add(defaultCwd);
    try {
      const reg = ctx.get('workspaceRegistry');
      if (reg && typeof reg.list === 'function') {
        for (const w of reg.list() || []) {
          const p = w && (w.path || w.directory);
          if (p) dirs.add(p);
        }
      }
    } catch {}
    const watchers = [];
    const timers = new Map();
    const recentlyCreated = new Map();
    for (const dir of dirs) {
      if (!dir || join(dir) === join(checkoutRoot)) continue;
      let w;
      try {
        w = watch(dir, { persistent: false }, (_evt, filename) => {
          const f = String(filename || '');
          if (f && /(^|[\\/])(\.git|node_modules)([\\/]|$)/.test(f)) return;
          const prev = timers.get(dir);
          if (prev) clearTimeout(prev);
          timers.set(
            dir,
            setTimeout(async () => {
              timers.delete(dir);
              const last = recentlyCreated.get(dir) || 0;
              if (Date.now() - last < 8000) return; // avoid loops after a create
              try {
                const r = await service.autoManage(dir);
                const act = r && r.data && r.data.action;
                if (act === 'created') recentlyCreated.set(dir, Date.now());
              } catch {}
            }, 1500)
          );
        });
      } catch {
        continue;
      }
      watchers.push(w);
    }
    return () => {
      for (const t of timers.values()) clearTimeout(t);
      for (const w of watchers) {
        try {
          w.close();
        } catch {}
      }
    };
  });

  // Assistant context: generic skills + a static prompt pointer. All content is
  // generic (no personal config); optional services are read via ctx.get so the
  // plugin still loads where they are absent.
  ctx.effect(() => {
    const skills = ctx.get('skills');
    if (!skills || typeof skills.register !== 'function') return;
    const disposers = [];
    for (const skill of [BRANCH_MODEL_SKILL, SETUP_SKILL]) {
      try {
        disposers.push(skills.register(skill));
      } catch {
        /* ignore duplicate/reserved */
      }
    }
    return () => {
      for (const d of disposers) {
        try {
          if (typeof d === 'function') d();
        } catch {}
      }
    };
  });
  ctx.effect(() => {
    const sp = ctx.get('systemPrompt');
    if (!sp || typeof sp.section !== 'function') return;
    let d;
    try {
      d = sp.section({ name: 'git-branch-spec', order: 500, text: PROMPT_SECTION_TEXT });
    } catch {
      /* ignore */
    }
    return () => {
      try {
        if (typeof d === 'function') d();
      } catch {}
    };
  });
  ctx.effect(() => () => {
    try {
      client.close();
    } catch {
      /* ignore */
    }
  });
}
