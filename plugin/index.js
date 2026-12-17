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
import { buildAssistantContent } from './src/assistant.js';
import { createDshAdapter } from './src/dsh-adapter.js';
import { createHostI18n } from './src/i18n.js';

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

  const i18n = createHostI18n(adapter);
  const client = createCoreClient(exePath);
  const service = createService({ client, adapter, defaultCwd, i18n });

  adapter.effect(() => registerTool(adapter, service, i18n));
  adapter.effect(() => registerRoutes(adapter, service));
  adapter.effect(() => registerCommand(adapter, service, i18n));

  // Branch handling is task-driven: the assistant plans with
  // `git_branch_model action=task-plan` after the user states a task. There is
  // deliberately no filesystem watcher and no automatic branch creation.

  // Assistant context: generic skills + a static prompt pointer. All content is
  // generic (no personal config); the adapter treats absent optional services
  // as no-ops so the plugin still loads where they are unavailable.
  const assistantContent = buildAssistantContent(i18n.lang());
  adapter.effect(() => adapter.registerSkills([assistantContent.branchModelSkill, assistantContent.setupSkill]));
  adapter.effect(() =>
    adapter.addPromptSection({ name: 'git-branch-spec', order: 500, text: assistantContent.promptSectionText })
  );
  adapter.effect(() => () => {
    try {
      client.close();
    } catch {
      /* ignore */
    }
  });
}
