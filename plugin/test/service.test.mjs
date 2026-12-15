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

function makeService(detectResult = { repo: true }) {
  return createService({
    client: { call: async (method) => (method === 'detect' ? detectResult : {}) },
    adapter: { ensureWorkingDirectory: async () => undefined, listWorkspacePaths: () => [] },
    defaultCwd: '',
  });
}

function writeModelRecord(dir, model) {
  const p = join(dir, '.dsh', 'config', 'dsh-git-branch-spec');
  mkdirSync(p, { recursive: true });
  writeFileSync(join(p, 'branch-model.json'), JSON.stringify({ schema: 1, model }));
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
test('a non-repo workspace reports not-repo before no-model', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'gbs-norepo-test-'));
  try {
    const svc = makeService({ repo: false, currentBranch: null, gitflow: null, gittown: { present: false }, localBranches: [] });
    const ov = await svc.overview(dir);
    assert.equal(ov.data.repo, false);
    assert.equal(ov.data.gitAvailable, true);
    const r = await svc.taskBranchPlan(dir, { intent: '改一下这里' });
    assert.equal(r.data.needInput, true);
    assert.equal(r.data.reason, 'not-repo');
    assert.notEqual(r.data.reason, 'no-model');
    const e = await svc.ensureBranch(dir, { intent: '改一下这里' });
    assert.equal(e.data.reason, 'not-repo');
    const a = await svc.applyModel(dir, 'git-flow', false);
    assert.equal(a.ok, false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('missing system git is its own state, not no-model or not-repo', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'gbs-nogit-test-'));
  const oldPath = process.env.PATH;
  try {
    process.env.PATH = join(dir, '__no_git_here__');
    const svc = makeService();
    const ov = await svc.overview(dir);
    assert.equal(ov.data.gitAvailable, false);
    assert.equal(ov.data.repo, false);
    const r = await svc.taskBranchPlan(dir, { intent: '改一下这里' });
    assert.equal(r.data.needInput, true);
    assert.equal(r.data.reason, 'no-git');
    const ir = await svc.initRepo(dir);
    assert.equal(ir.ok, false);
    assert.match(ir.error, /Git/);
  } finally {
    if (oldPath === undefined) delete process.env.PATH; else process.env.PATH = oldPath;
    rmSync(dir, { recursive: true, force: true });
  }
});


test('select returns createdBranches and conversion flags in its data', async () => {
  const dir = makeRepo();
  try {
    const svc = makeService();
    const r = await svc.select(dir, 'git-flow');
    assert.equal(r.ok, true);
    assert.ok(Array.isArray(r.data.createdBranches));
    assert.ok(r.data.createdBranches.includes('develop'));
    assert.equal(r.data.converted, false);
    assert.ok(Array.isArray(r.data.removedConfigs));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('cleanupMerged deletes merged topic branches only and reports cleaned/failed', async () => {
  const dir = makeRepo();
  try {
    writeModelRecord(dir, 'github-flow');
    execFileSync('git', ['checkout', '-q', '-b', 'feature/old'], { cwd: dir });
    writeFileSync(join(dir, 'old.txt'), 'old\n');
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-q', '-m', 'old feature'], { cwd: dir });
    execFileSync('git', ['checkout', '-q', 'main'], { cwd: dir });
    execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'merge', '-q', '--no-ff', '-m', 'merge feature/old', 'feature/old'], { cwd: dir });
    execFileSync('git', ['branch', 'feature/unmerged'], { cwd: dir });
    const svc = makeService();
    const before = await svc.overview(dir);
    const old = before.data.branches.find((b) => b.name === 'feature/old');
    assert.equal(old.role, 'topic');
    assert.equal(old.merged, true);
    const r = await svc.cleanupMerged(dir);
    assert.equal(r.ok, true);
    assert.ok(r.data.cleaned.includes('feature/old'));
    assert.equal(r.data.failed.length, 0);
    const after = await svc.overview(dir);
    assert.ok(!after.data.branches.some((b) => b.name === 'feature/old'));
    assert.ok(after.data.branches.some((b) => b.name === 'feature/unmerged'));
    assert.ok(after.data.branches.some((b) => b.name === 'main'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('mergeStatus: 未提交 blocks, 用户决议暂不提交 releases the merge gate', async () => {
  const dir = makeRepo();
  try {
    writeModelRecord(dir, 'github-flow');
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'record'], { cwd: dir });
    execFileSync('git', ['checkout', '-q', '-b', 'feature/topic'], { cwd: dir });
    writeFileSync(join(dir, 'topic.txt'), 'topic\n');
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'topic work'], { cwd: dir });
    writeFileSync(join(dir, 'git-town.toml'), '[branches]\nmain = "main"\n');
    const svc = makeService();
    let st = await svc.mergeStatus(dir);
    assert.equal(st.data.blockedByUncommitted, true);
    assert.equal(st.data.uncommittedCount, 1);
    assert.equal(st.data.deferredCount, 0);
    const item = st.data.uncommittedItems.find((x) => x.path === 'git-town.toml');
    assert.ok(item);
    assert.equal(item.type, 'file');
    assert.equal(item.reason, '未跟踪');
    assert.equal(item.category, 'uncommitted');
    assert.equal(st.data.ahead, 1);
    const blocked = await svc.mergeBranch(dir);
    assert.equal(blocked.ok, false);
    assert.equal(blocked.error, 'worktree-not-clean');
    const set = await svc.setKeepUncommitted(dir, 'git-town.toml', true);
    assert.equal(set.ok, true);
    st = await svc.mergeStatus(dir);
    assert.equal(st.data.blockedByUncommitted, false);
    assert.equal(st.data.uncommittedCount, 0);
    assert.equal(st.data.deferredCount, 1);
    assert.equal(st.data.uncommittedItems[0].category, 'userDeferred');
    const rd = await svc.mergeReadiness(dir);
    assert.equal(rd.data.ready, true);
    assert.equal(rd.data.reason, 'clean');
    const merged = await svc.mergeBranch(dir);
    assert.equal(merged.ok, true);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('worktreeState shows a whole directory as directory and a directory keep entry covers it', async () => {
  const dir = makeRepo();
  try {
    mkdirSync(join(dir, 'scratchdir'));
    writeFileSync(join(dir, 'scratchdir', 'note.txt'), 'n\n');
    const svc = makeService();
    let w = await svc.worktreeState(dir);
    assert.equal(w.items.length, 1);
    assert.equal(w.items[0].path, 'scratchdir/');
    assert.equal(w.items[0].type, 'directory');
    assert.equal(w.items[0].reason, '未跟踪');
    assert.equal(w.blockedByUncommitted, true);
    await svc.setKeepUncommitted(dir, 'scratchdir/', true);
    w = await svc.worktreeState(dir);
    assert.equal(w.blockedByUncommitted, false);
    assert.equal(w.items[0].category, 'userDeferred');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('中文任务也能提炼分支名，且 hotfix/release 不被 feature 抢先', async () => {
  const dir = makeRepo();
  try {
    writeGitFlowRecord(dir);
    const svc = makeService();
    // 中文意图：不再因没有 ASCII 词而落空，类型与名称都可判定
    const cn = await svc.taskBranchPlan(dir, { intent: '修复界面说明文案的字重' });
    assert.equal(cn.data.suggestion.confidence, 'high');
    assert.ok(cn.data.suggestion.name && cn.data.suggestion.name.length > 0);
    assert.notEqual(cn.data.recommendation.action, 'ask');
    // 紧急修复优先于 feature：hotfix 能力存在时判为 hotfix
    const hf = await svc.taskBranchPlan(dir, { intent: 'hotfix 修复线上崩溃' });
    assert.equal(hf.data.suggestion.type, 'hotfix');
    // 发版优先于 feature
    const rel = await svc.taskBranchPlan(dir, { intent: 'release 准备 1.2 版本' });
    assert.equal(rel.data.suggestion.type, 'release');
    // 含糊意图仍然要问，不能硬猜
    const vague = await svc.taskBranchPlan(dir, { intent: '改一下这里' });
    assert.equal(vague.data.suggestion.confidence, 'low');
    assert.equal(vague.data.recommendation.action, 'ask');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
