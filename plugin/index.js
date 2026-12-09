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
  ctx.effect(() => () => {
    try {
      client.close();
    } catch {
      /* ignore */
    }
  });
}
