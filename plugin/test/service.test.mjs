// Service-layer protocol tests for the no-model ask flow and confidence gate.

import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createService } from '../src/service.js';
import { BRANCH_MODEL_SKILL, PROMPT_SECTION_TEXT } from '../src/assistant.js';
import { registerTool } from '../src/tool.js';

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

test('切换前预检列出会被覆盖的文件，并给出先提交/暂存两条出路', async () => {
  const dir = makeRepo();
  try {
    const g = (...a) => execFileSync('git', a, { cwd: dir, stdio: 'pipe' });
    // 目标分支：README.md 内容与 main 不同
    g('checkout', '-q', '-b', 'other');
    writeFileSync(join(dir, 'README.md'), 'other\n');
    g('add', '-A');
    g('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-q', '-m', 'other');
    g('checkout', '-q', 'main');
    const svc = makeService();
    // 本地只动没被目标分支改过的文件：不冲突
    const p0 = await svc.switchPlan(dir, 'other');
    assert.equal(p0.data.blocked, false);
    assert.deepEqual(p0.data.blockers, []);
    // 本地改了 README.md：会被覆盖
    writeFileSync(join(dir, 'README.md'), 'local\n');
    const p1 = await svc.switchPlan(dir, 'other');
    assert.equal(p1.data.blocked, true);
    assert.deepEqual(p1.data.blockers, ['README.md']);
    // 默认切换返回结构化错误而不是 git 原文
    const bad = await svc.switchBranch(dir, 'other');
    assert.equal(bad.ok, false);
    assert.equal(bad.code, 'would-overwrite');
    assert.match(bad.error, /切换会覆盖本地改动/);
    assert.doesNotMatch(bad.error, /overwritten by checkout/);
    // 暂存并切换：切过去；恢复冲突时退回干净状态并原样保留 stash
    const ok = await svc.switchBranch(dir, 'other', { mode: 'stash' });
    assert.equal(ok.ok, true);
    assert.equal(execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: dir }).toString().trim(), 'other');
    assert.equal(ok.data.stashRestored, false);
    assert.match(ok.data.warning, /stash/);
    assert.equal(readFileSync(join(dir, 'README.md'), 'utf8').replace(/\r\n/g, '\n'), 'other\n');
    assert.match(execFileSync('git', ['stash', 'list'], { cwd: dir }).toString(), /dsh-git-branch-spec/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('切换前选先提交，则改动落地后顺利切换', async () => {
  const dir = makeRepo();
  try {
    const g = (...a) => execFileSync('git', a, { cwd: dir, stdio: 'pipe' });
    g('checkout', '-q', '-b', 'other');
    writeFileSync(join(dir, 'README.md'), 'other\n');
    g('add', '-A');
    g('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-q', '-m', 'other');
    g('checkout', '-q', 'main');
    writeFileSync(join(dir, 'README.md'), 'local\n');
    const svc = makeService();
    const ok = await svc.switchBranch(dir, 'other', { mode: 'commit' });
    assert.equal(ok.ok, true);
    assert.equal(execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: dir }).toString().trim(), 'other');
    // 提交落在 main 上，工作区干净
    assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: dir }).toString().trim(), '');
    assert.match(execFileSync('git', ['log', '-1', 'main', '--pretty=%s'], { cwd: dir }).toString(), /切换前提交/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('capabilities 的 version 是插件版本，sidecar 版本单独放在 coreVersion', async () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const svc = createService({
    client: { call: async (method) => (method === 'capabilities' ? { name: 'dsh-git-branch-spec-core', version: '0.1.0', protocol: 1 } : {}) },
    adapter: { ensureWorkingDirectory: async () => undefined, listWorkspacePaths: () => [] },
    defaultCwd: '',
  });
  const caps = await svc.capabilities();
  assert.equal(caps.version, pkg.version);
  assert.equal(caps.coreVersion, '0.1.0');
  assert.equal(caps.protocol, 1);
  assert.equal(caps.name, 'dsh-git-branch-spec-core');
});

function addVersionManifest(dir) {
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'demo-pkg', version: '0.1.1' }, null, 2) + '\n');
  execFileSync('git', ['add', '-A'], { cwd: dir });
  execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-q', '-m', 'chore: add package manifest'], { cwd: dir });
}

test('版本升级规则首次询问并持久化，批准后才在 merge-status 给建议', async () => {
  const dir = makeRepo();
  try {
    addVersionManifest(dir);
    writeModelRecord(dir, 'github-flow');
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'chore: record'], { cwd: dir });
    execFileSync('git', ['checkout', '-q', '-b', 'feature/topic'], { cwd: dir });
    writeFileSync(join(dir, 'feature.txt'), 'x\n');
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'fix: popover refresh'], { cwd: dir });
    const svc = makeService();
    let rd = await svc.mergeReadiness(dir);
    assert.equal(rd.data.ready, true);
    assert.equal(rd.data.versionAdvice.status, 'needs-policy');
    assert.equal(rd.data.versionAdvice.rule, null);
    assert.equal(rd.data.versionAdvice.suggestedVersion, null);
    assert.equal(rd.data.versionAdvice.choices.length, 4);
    assert.match(rd.data.versionAdvice.hint, /提问/);
    const policyPath = join(dir, '.dsh', 'config', 'dsh-git-branch-spec', 'version-policy.json');
    assert.equal(existsSync(policyPath), false);
    const bad = await svc.versionPolicy(dir, 'auto');
    assert.equal(bad.ok, false);
    const set = await svc.versionPolicy(dir, 'semver');
    assert.equal(set.ok, true);
    assert.equal(set.data.rule, 'semver');
    assert.equal(JSON.parse(readFileSync(policyPath, 'utf8')).approved, true);
    rd = await svc.mergeReadiness(dir);
    assert.equal(rd.data.versionAdvice.status, 'suggest');
    assert.equal(rd.data.versionAdvice.rule, 'semver');
    assert.equal(rd.data.versionAdvice.bump, 'patch');
    assert.equal(rd.data.versionAdvice.suggestedVersion, '0.1.2');
    assert.equal(rd.data.versionAdvice.analysis.fix, 1);
    const got = await svc.versionPolicy(dir);
    assert.equal(got.data.rule, 'semver');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('版本建议按用户批准规则计算，已升版本的节点不重复建议', async () => {
  const dir = makeRepo();
  try {
    addVersionManifest(dir);
    writeModelRecord(dir, 'github-flow');
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'chore: record'], { cwd: dir });
    execFileSync('git', ['checkout', '-q', '-b', 'feature/topic'], { cwd: dir });
    writeFileSync(join(dir, 'feature.txt'), 'x\n');
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'feat: add version advice'], { cwd: dir });
    const svc = makeService();
    await svc.versionPolicy(dir, 'semver');
    let rd = await svc.mergeReadiness(dir);
    assert.equal(rd.data.versionAdvice.bump, 'minor');
    assert.equal(rd.data.versionAdvice.suggestedVersion, '0.2.0');
    await svc.versionPolicy(dir, 'always-patch');
    rd = await svc.mergeReadiness(dir);
    assert.equal(rd.data.versionAdvice.bump, 'patch');
    assert.equal(rd.data.versionAdvice.suggestedVersion, '0.1.2');
    await svc.versionPolicy(dir, 'manual');
    rd = await svc.mergeReadiness(dir);
    assert.equal(rd.data.versionAdvice.status, 'manual');
    assert.equal(rd.data.versionAdvice.suggestedVersion, null);
    await svc.versionPolicy(dir, 'semver');
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'demo-pkg', version: '0.1.2' }, null, 2) + '\n');
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'chore(release): 0.1.2'], { cwd: dir });
    rd = await svc.mergeReadiness(dir);
    assert.equal(rd.data.versionAdvice.status, 'already-bumped');
    assert.equal(rd.data.versionAdvice.suggestedVersion, null);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('git_branch_model 暴露 version-policy 动作，助手规则包含版本升级建议', async () => {
  let def;
  const adapter = { registerTool(d) { def = d; return () => {}; } };
  const calls = [];
  const fakeService = { cwdFor: async () => '/tmp/x', versionPolicy: async (cwd, rule) => { calls.push([cwd, rule]); return { ok: true, data: { rule } }; } };
  registerTool(adapter, fakeService, null);
  assert.ok(def.parameters.properties.action.enum.includes('version-policy'));
  assert.ok(def.parameters.properties.versionRule);
  const out = await def.execute({ action: 'version-policy', versionRule: 'semver', cwd: '/tmp/x' }, {});
  assert.equal(out.ok, true);
  assert.deepEqual(calls[0], ['/tmp/x', 'semver']);
  assert.match(BRANCH_MODEL_SKILL.content, /versionAdvice/);
  assert.match(BRANCH_MODEL_SKILL.content, /version-policy/);
  assert.match(PROMPT_SECTION_TEXT, /versionAdvice/);
});


test('model-choice not-now 被记住，task-plan 带 previouslyDeclined，且不再说停手', async () => {
  const dir = makeRepo();
  try {
    const svc = makeService();
    const set = await svc.setModelChoice(dir, 'not-now');
    assert.equal(set.ok, true);
    assert.equal(set.data.modelChoice, 'not-now');
    const p = await svc.taskBranchPlan(dir, { intent: '改一下这里' });
    assert.equal(p.data.reason, 'no-model');
    assert.equal(p.data.previouslyDeclined, true);
    assert.match(p.data.hint, /暂不使用/);
    assert.ok(!p.data.hint.includes('停手'));
    const st = await svc.modelStatus(dir);
    assert.equal(st.data.modelChoice, 'not-now');
    assert.equal(st.data.effectiveModel, null);
    assert.equal(st.data.source, 'not-now');
    assert.equal(existsSync(join(dir, '.dsh', 'config', 'dsh-git-branch-spec', 'preferences.json')), true);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('model-choice disabled：task-plan 不再提问，reconcile 不自动采纳', async () => {
  const dir = makeRepo();
  try {
    const svc = makeService({ repo: true, gitflow: true });
    const set = await svc.setModelChoice(dir, 'disabled');
    assert.equal(set.data.modelChoice, 'disabled');
    const p = await svc.taskBranchPlan(dir, { intent: 'x' });
    assert.equal(p.data.reason, 'model-disabled');
    assert.equal(p.data.disabled, true);
    assert.notEqual(p.data.needInput, true);
    const reco = await svc.reconcile(dir);
    assert.equal(reco.data.model, null);
    assert.equal(reco.data.modelChoice, 'disabled');
    assert.equal(existsSync(join(dir, '.dsh', 'config', 'dsh-git-branch-spec', 'branch-model.json')), false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('clearModel 后是已停用，reconcile 不会再自动采纳', async () => {
  const dir = makeRepo();
  try {
    const svc = makeService({ repo: true, gitflow: true });
    const r = await svc.clearModel(dir);
    assert.equal(r.data.modelChoice, 'disabled');
    const reco = await svc.reconcile(dir);
    assert.equal(reco.data.model, null);
    assert.equal(existsSync(join(dir, '.dsh', 'config', 'dsh-git-branch-spec', 'branch-model.json')), false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('uninstallHooks 记下 hooksOptOut，reconcile 不装回，hookStatus 有白话提示', async () => {
  const dir = makeRepo();
  try {
    const svc = makeService();
    const i = await svc.installHooks(dir);
    assert.equal(i.ok, true);
    const hookPath = join(dir, '.git', 'hooks', 'pre-commit');
    assert.equal(existsSync(hookPath), true);
    const u = await svc.uninstallHooks(dir);
    assert.equal(u.data.optedOut, true);
    const hs = await svc.hookStatus(dir);
    assert.equal(hs.data.optedOut, true);
    assert.match(hs.data.hint, /重新开启/);
    await svc.reconcile(dir);
    assert.equal(existsSync(hookPath), false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('版本规则选暂不设置(defer)后记下，merge-status 不再 needs-policy', async () => {
  const dir = makeRepo();
  try {
    addVersionManifest(dir);
    writeModelRecord(dir, 'github-flow');
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'chore: record'], { cwd: dir });
    execFileSync('git', ['checkout', '-q', '-b', 'feature/topic'], { cwd: dir });
    writeFileSync(join(dir, 'feature.txt'), 'x\n');
    execFileSync('git', ['add', '-A'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'fix: popover refresh'], { cwd: dir });
    const svc = makeService();
    let rd = await svc.mergeReadiness(dir);
    assert.equal(rd.data.versionAdvice.status, 'needs-policy');
    const d = await svc.versionPolicy(dir, undefined, { defer: true });
    assert.equal(d.data.deferred, true);
    rd = await svc.mergeReadiness(dir);
    assert.equal(rd.data.versionAdvice.status, 'deferred');
    assert.equal(rd.data.versionAdvice.suggestedVersion, null);
    await svc.versionPolicy(dir, 'semver');
    rd = await svc.mergeReadiness(dir);
    assert.equal(rd.data.versionAdvice.status, 'suggest');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
