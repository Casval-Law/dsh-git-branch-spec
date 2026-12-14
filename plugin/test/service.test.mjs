// Service-layer protocol tests for the no-model ask flow and confidence gate.

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createService } from '../src/service.js';
import { BRANCH_MODEL_SKILL, PROMPT_SECTION_TEXT } from '../src/assistant.js';

function makeRepo() {
  const dir = mkdtempSync(join(tmpdir(), 'gbs-service-test-'));
  execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: dir });
  writeFileSync(join(dir, 'README.md'), 'hello\n');
  execFileSync('git', ['add', '-A'], { cwd: dir });
  execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-q', '-m', 'init'], { cwd: dir });
  return dir;
}

function makeService() {
  return createService({
    client: { call: async () => ({ repo: true }) },
    adapter: { ensureWorkingDirectory: async () => undefined, listWorkspacePaths: () => [] },
    defaultCwd: '',
  });
}

function writeGitFlowRecord(dir) {
  const p = join(dir, '.dsh', 'config', 'dsh-git-branch-spec');
  mkdirSync(p, { recursive: true });
  writeFileSync(join(p, 'branch-model.json'), JSON.stringify({ schema: 1, model: 'git-flow' }));
}

test('no-model task-plan returns a self-describing ask-user protocol', async () => {
  const dir = makeRepo();
  try {
    const svc = makeService();
    const r = await svc.taskBranchPlan(dir, { intent: '改一下这里' });
    assert.equal(r.ok, true);
    assert.equal(r.data.needInput, true);
    assert.equal(r.data.reason, 'no-model');
    assert.equal(r.data.next.action, 'ask-user');
    assert.equal(r.data.next.afterSelect, 'action=task-plan');
    assert.equal(r.data.modelChoices.length, 4);
    assert.ok(r.data.modelChoices.every((m) => m.id && m.label && m.intro));
    assert.match(r.data.hint, /提问/);
    const e = await svc.ensureBranch(dir, { intent: '改一下这里' });
    assert.equal(e.data.reason, 'no-model');
    assert.equal(e.data.next.action, 'ask-user');
    assert.equal(e.data.modelChoices.length, 4);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('no-model guidance is present in the skill and prompt section', () => {
  assert.match(BRANCH_MODEL_SKILL.content, /no-model/);
  assert.match(BRANCH_MODEL_SKILL.content, /modelChoices/);
  assert.match(PROMPT_SECTION_TEXT, /no-model/);
  assert.match(PROMPT_SECTION_TEXT, /modelChoices/);
});

test('confidence is low for a vague intent and high only with a type and name', async () => {
  const dir = makeRepo();
  try {
    writeGitFlowRecord(dir);
    const svc = makeService();
    const vague = await svc.taskBranchPlan(dir, { intent: '改一下这里' });
    assert.equal(vague.data.suggestion.confidence, 'low');
    assert.equal(vague.data.recommendation.action, 'ask');
    const clear = await svc.taskBranchPlan(dir, { intent: '修复 login timeout' });
    assert.equal(clear.data.suggestion.confidence, 'high');
    assert.equal(clear.data.suggestion.name, 'login-timeout');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
