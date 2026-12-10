// Host half of the dsh-git-flow-manage bundle.
// Spawns the Rust sidecar, registers the `git_branch_model` agent tool and the
// /api/dsh-git-flow-manage HTTP routes that the settings panel calls.

import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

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

  // Branch handling is task-driven: the assistant plans with
  // `git_branch_model action=task-plan` after the user states a task. There is
  // deliberately no filesystem watcher and no automatic branch creation.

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
