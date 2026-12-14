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
import { createDshAdapter } from './src/dsh-adapter.js';

export const inject = ['tools', 'webServer', 'commands'];

export function apply(ctx) {
  const here = dirname(fileURLToPath(import.meta.url));
  const exeName =
    process.platform === 'win32'
      ? 'dsh-git-branch-spec-core.exe'
      : 'dsh-git-branch-spec-core';
  const exePath = join(here, 'bin', exeName);

  const adapter = createDshAdapter(ctx);
  let defaultCwd = process.cwd();
  const dd = adapter.defaultDirectory();
  if (dd) defaultCwd = dd;

  const client = createCoreClient(exePath);
  const service = createService({ client, adapter, defaultCwd });

  adapter.effect(() => registerTool(adapter, service));
  adapter.effect(() => registerRoutes(adapter, service));
  adapter.effect(() => registerCommand(adapter, service));

  // Branch handling is task-driven: the assistant plans with
  // `git_branch_model action=task-plan` after the user states a task. There is
  // deliberately no filesystem watcher and no automatic branch creation.

  // Assistant context: generic skills + a static prompt pointer. All content is
  // generic (no personal config); the adapter treats absent optional services
  // as no-ops so the plugin still loads where they are unavailable.
  adapter.effect(() => adapter.registerSkills([BRANCH_MODEL_SKILL, SETUP_SKILL]));
  adapter.effect(() =>
    adapter.addPromptSection({ name: 'git-branch-spec', order: 500, text: PROMPT_SECTION_TEXT })
  );
  adapter.effect(() => () => {
    try {
      client.close();
    } catch {
      /* ignore */
    }
  });
}
