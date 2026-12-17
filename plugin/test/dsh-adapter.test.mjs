// DSH adapter layer + version-check self-tests (node:test, no dependencies).

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createDshAdapter } from '../src/dsh-adapter.js';
import { compareSemver, parseSemver, satisfiesRange, pickLatestDshTag } from '../../scripts/check-dsh-compat.mjs';

function fakeCtx() {
  const log = [];
  const ctx = {
    log,
    effect(fn) {
      log.push('effect');
      return fn();
    },
    get(name) {
      if (name === 'workingDirectory') return { defaultDirectory: '/wd', ensure: async () => '/ensured' };
      if (name === 'workspaceRegistry') return { list: () => [{ path: '/a' }, { directory: '/b' }, {}] };
      if (name === 'worktrees') return { create: async (agent, req) => ({ agent, ...req }) };
      if (name === 'skills') return { register: (s) => { log.push(['skill', s.name]); return () => {}; } };
      if (name === 'systemPrompt') return { section: (s) => { log.push(['prompt', s.name]); return () => {}; } };
      return undefined;
    },
    tools: { register: (def) => { log.push(['tool', def.name]); return () => {}; } },
    webServer: { register: (route) => { log.push(['route', route]); return () => {}; } },
    commands: { register: (def) => { log.push(['command', def.name]); return () => {}; } },
  };
  return ctx;
}

test('dsh adapter routes every host service through one object', async () => {
  const ctx = fakeCtx();
  const a = createDshAdapter(ctx);
  assert.equal(a.defaultDirectory(), '/wd');
  assert.equal(await a.ensureWorkingDirectory({}), '/ensured');
  assert.deepEqual(a.listWorkspacePaths(), ['/a', '/b']);
  assert.equal(a.worktreesAvailable(), true);
  assert.deepEqual(await a.createWorktree('ag', { name: 'x', from: 'main' }), { agent: 'ag', name: 'x', from: 'main' });
  a.registerTool({ name: 'git_branch_model' });
  a.registerCommand({ name: 'git-branch-spec' });
  const r = a.registerWebRoute({ kind: 'prefix', path: '/api/dsh-git-branch-spec' });
  assert.equal(typeof r, 'function');
  const route = ctx.log.find((x) => Array.isArray(x) && x[0] === 'route')[1];
  assert.equal(route.auth, 'anonymous');
  a.registerSkills([{ name: 's1' }, { name: 's2' }]);
  a.addPromptSection({ name: 'git-branch-spec', order: 500, text: 'x' });
  assert.ok(ctx.log.some((x) => Array.isArray(x) && x[0] === 'skill' && x[1] === 's1'));
  assert.ok(ctx.log.some((x) => Array.isArray(x) && x[0] === 'prompt'));
});

test('dsh adapter is a no-op when optional services are absent', async () => {
  const a = createDshAdapter({ effect: () => {}, get: () => undefined });
  assert.equal(a.defaultDirectory(), undefined);
  assert.equal(await a.ensureWorkingDirectory({}), undefined);
  assert.deepEqual(a.listWorkspacePaths(), []);
  assert.equal(a.worktreesAvailable(), false);
  assert.equal(await a.createWorktree({}, {}), undefined);
  assert.equal(typeof a.registerSkills([]), 'function');
  assert.equal(typeof a.addPromptSection({}), 'function');
});

test('semver range: engines.dsh covers 0.3.0-rc.2 but not 0.4.0 or older rc', () => {
  const range = '>=0.3.0-rc.2 <0.4.0';
  assert.equal(satisfiesRange('0.3.0-rc.2', range), true);
  assert.equal(satisfiesRange('0.3.0', range), true);
  assert.equal(satisfiesRange('0.4.0-alpha.1', range), true);
  assert.equal(satisfiesRange('0.3.0-rc.1', range), false);
  assert.equal(satisfiesRange('0.4.0', range), false);
  assert.equal(parseSemver('nope'), null);
  assert.equal(compareSemver('0.3.0-rc.2', '0.3.0'), -1);
  assert.equal(pickLatestDshTag(['dsh-v0.3.0-rc.1', 'dsh-v0.3.0-rc.2', 'v9.0.0']), 'dsh-v0.3.0-rc.2');
  assert.equal(pickLatestDshTag(['x']), null);
});

test('check-dsh-compat CLI exits 0 for the covered tag and 1 for a newer one', () => {
  const cli = fileURLToPath(new URL('../../scripts/check-dsh-compat.mjs', import.meta.url));
  const ok = spawnSync(process.execPath, [cli, '--latest', 'dsh-v0.3.0-rc.2'], { encoding: 'utf8' });
  assert.equal(ok.status, 0);
  assert.match(ok.stdout, /OK/);
  const bad = spawnSync(process.execPath, [cli, '--latest', 'dsh-v0.4.0'], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /FAIL/);
});

test('sync-version --check passes for the committed tree', () => {
  const cli = fileURLToPath(new URL('../../scripts/sync-version.mjs', import.meta.url));
  const r = spawnSync(process.execPath, [cli, '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
});
