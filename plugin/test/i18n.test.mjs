import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import {
  normalizeLanguage,
  resolveHostLanguage,
  translateHostString,
  localizeDeep,
  wrapService,
  createHostI18n,
  localizeToolDefinition,
  COMMAND_DESCRIPTION,
} from '../src/i18n.js';
import { buildAssistantContent } from '../src/assistant.js';

test('normalizeLanguage maps Chinese variants to zh and others to null', () => {
  assert.equal(normalizeLanguage('zh'), 'zh');
  assert.equal(normalizeLanguage('zh-CN'), 'zh');
  assert.equal(normalizeLanguage('zh_TW'), 'zh');
  assert.equal(normalizeLanguage('zh-Hans'), 'zh');
  assert.equal(normalizeLanguage('en-US'), 'en');
  assert.equal(normalizeLanguage('ja-JP'), null);
  assert.equal(normalizeLanguage(''), null);
});

test('resolveHostLanguage follows settings preference, env, then Intl with en fallback', () => {
  const withPref = (pref) => ({ describeSettings: () => ({ items: [{ ns: 'locale', value: { preference: pref } }] }) });
  assert.equal(resolveHostLanguage(withPref('zh-CN'), { LANG: 'en_US' }, 'en-US'), 'zh');
  assert.equal(resolveHostLanguage(withPref('en'), { LANG: 'zh_CN' }, 'zh-CN'), 'en');
  assert.equal(resolveHostLanguage(withPref('ja'), {}, 'ja-JP'), 'en');
  assert.equal(resolveHostLanguage(withPref('system'), { DSH_LANG: 'zh-CN' }, 'en-US'), 'zh');
  assert.equal(resolveHostLanguage({ describeSettings: () => null }, { LC_ALL: 'ja_JP.UTF-8' }, 'zh-CN'), 'en');
  assert.equal(resolveHostLanguage({ describeSettings: () => null }, { LANG: 'zh_CN.UTF-8' }, 'en-US'), 'zh');
  assert.equal(resolveHostLanguage({ describeSettings: () => null }, {}, 'zh-TW'), 'zh');
  assert.equal(resolveHostLanguage({ describeSettings: () => null }, {}, 'fr-FR'), 'en');
  assert.equal(resolveHostLanguage(null, {}, 'ja-JP'), 'en');
});

test('translateHostString translates static and dynamic messages; English has no CJK', () => {
  const samples = [
    '未找到系统 Git：请先安装 Git 后重试',
    '切换会覆盖本地改动：README.md、old.txt',
    '已切换到 feat/login；本地改动与目标分支冲突，未能自动恢复，已原样保存在 stash（可用 git stash pop 取出后手动解决）。',
    '长期分支上有 2 个未推送提交。确认要连同提交一起迁移吗？迁移会把 main 回退到上游位置。',
    '影响：当前目录还不是 Git 仓库，插件无法管理分支。\n下一步：在面板点「创建 git 仓库」，或换到 Git 仓库目录后再试。',
    '功能：这个仓库还没有版本升级规则。\n下一步：用提问工具按 choices 的 label + intro 询问用户采用哪种版本规则，并给「暂不设置」选项。\n下一步：用户选择后调用 git_branch_model action=version-policy 带 versionRule=所选 id，然后重新调用 action=merge-status。\n边界：用户未选择前不要建议或修改版本号。',
    '建议将版本号从 0.1.1 升级到 0.1.2（patch）。',
  ];
  for (const s of samples) {
    const en = translateHostString(s, 'en');
    assert.notEqual(en, s);
    assert.doesNotMatch(en, /[\u4e00-\u9fff]/);
    assert.equal(translateHostString(s, 'zh'), s);
  }
  assert.equal(translateHostString('已切换到 main', 'en'), 'Switched to main');
  assert.equal(translateHostString('严格语义化版本', 'en'), 'Strict semantic versioning');
  assert.equal(translateHostString('建议将版本号从 0.1.1 升级到 0.1.2（patch）。', 'en'), 'Suggested version bump: 0.1.1 -> 0.1.2 (patch).');
  assert.equal(translateHostString('未提交', 'zh'), '未提交');
});

test('localizeDeep and wrapService localize nested values and thrown errors', async () => {
  const out = localizeDeep({ ok: true, data: { hint: '未提交', list: ['已删除'] } }, 'en');
  assert.deepEqual(out, { ok: true, data: { hint: 'Uncommitted', list: ['Deleted'] } });
  const fake = {
    async ok() { return { ok: true, data: { message: '已删除 main' } }; },
    async fail() { throw new Error('未选择工作区'); },
    cwdFor() { return '/tmp/中文路径'; },
  };
  const i18n = createHostI18n({ describeSettings: () => null, get: () => null });
  const wrapped = wrapService(fake, { lang: () => 'en', t: i18n.t, tr: i18n.tr });
  assert.equal((await wrapped.ok()).data.message, 'Deleted main');
  await assert.rejects(() => wrapped.fail(), /No workspace selected/);
  assert.equal(wrapped.cwdFor(), '/tmp/中文路径');
});

test('tool, command and assistant content are bilingual', () => {
  const base = { description: 'Select and manage', parameters: { properties: { action: { description: 'detect' }, model: { description: 'Model' } } } };
  const zh = localizeToolDefinition(base, 'zh');
  assert.match(zh.description, /为当前仓库选择并管理 Git 分支模型/);
  assert.match(zh.parameters.properties.action.description, /检查仓库/);
  assert.equal(localizeToolDefinition(base, 'en').description, 'Select and manage');
  assert.match(COMMAND_DESCRIPTION.zh, /当前工作区仓库/);
  assert.match(COMMAND_DESCRIPTION.en, /current workspace repository/);
  assert.equal(COMMAND_DESCRIPTION.en, 'Show the current workspace repository for Git Branching Spec');
  assert.equal(
    translateHostString('下一步：用提问工具按 modelChoices 的 label + intro 列出四种模型，并给「这次先不用」「以后都不用」两个选项。', 'en'),
    'Next: use the question tool to list the four models with modelChoices label + intro, and add two options: "Not this time" and "Never again".'
  );
  const z = buildAssistantContent('zh');
  const e = buildAssistantContent('en');
  assert.equal(z.branchModelSkill.name, 'git-branch-spec');
  assert.equal(e.branchModelSkill.name, 'git-branch-spec');
  assert.match(z.branchModelSkill.content, /Git 分支规范/);
  assert.match(e.branchModelSkill.content, /^# Git Branching Spec \(git-branch-spec\)/);
  assert.match(e.setupSkill.content, /^# Git Branching Spec plugin installation and self-check \(git-branch-spec-setup\)/);
  assert.match(e.promptSectionText, /^\[Git Branching Spec\]/);
  for (const text of [e.branchModelSkill.content, e.setupSkill.content, e.promptSectionText]) {
    assert.doesNotMatch(text, /branch conventions/i);
  }
  assert.doesNotMatch(e.branchModelSkill.content, /[\u4e00-\u9fff]/);
  assert.doesNotMatch(e.setupSkill.content, /[\u4e00-\u9fff]/);
  assert.doesNotMatch(e.promptSectionText, /[\u4e00-\u9fff]/);
  assert.match(e.promptSectionText, /task-plan/);
});

test('client dictionary covers Chinese strings and locale service drives live language', () => {
  const code = readFileSync(new URL('../client.js', import.meta.url), 'utf8');
  const enMeta = JSON.parse(readFileSync(new URL('../locale/en.json', import.meta.url), 'utf8'));
  assert.equal(enMeta.meta.title, 'Git Branching Spec');
  let mod = null;
  const sandbox = {
    window: { __ModuleLoader__: { load(m) { mod = m; } } },
    navigator: { language: 'en-US' },
    console,
  };
  vm.runInNewContext(code, sandbox);
  const fakeReact = { createElement: (type, props, ...children) => ({ type, props, children }) };
  const plugin = mod.factory((name) => fakeReact);
  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale']);
  const i18n = plugin.__i18n;
  const keys = Object.keys(i18n.EN_MAP);
  assert.ok(keys.length > 350);
  for (const k of keys) {
    assert.match(k, /[\u4e00-\u9fff]/);
    assert.equal(typeof i18n.EN_MAP[k], 'string');
    assert.ok(i18n.EN_MAP[k].length > 0);
    assert.doesNotMatch(i18n.EN_MAP[k], /[\u4e00-\u9fff]/);
  }
  // live locale simulation
  let current = 'zh';
  let dicts = null;
  const slots = [];
  const ctx = {
    effect(fn) { return fn(); },
    get() { return undefined; },
    locale: {
      register(ns, d) { dicts = { ns, d }; return () => {}; },
      bind() { return (key) => (dicts && dicts.d[key] && dicts.d[key][key] !== undefined ? dicts.d[key][key] : key); },
    },
    slots: {
      inject(name, factory) { return factory(); },
      register(spec, component) { slots.push({ spec, component }); return () => {}; },
    },
  };
  // bind translator needs dynamic language; override bind to read current
  ctx.locale.bind = () => (key) => (dicts.d[current] && dicts.d[current][key] !== undefined ? dicts.d[current][key] : key);
  plugin.apply(ctx);
  assert.ok(dicts && dicts.ns === 'dsh-git-branch-spec');
  assert.ok(slots.length >= 3);
  for (const s of slots) assert.equal(s.spec.locale, 'dsh-git-branch-spec');
  assert.equal(i18n.tr('刷新'), '刷新');
  current = 'en';
  assert.equal(i18n.tr('刷新'), 'Refresh');
  assert.equal(i18n.tr('已切换到 main'), 'Switched to main');
  assert.equal(i18n.tr('未合并 2 个提交，确认删除？'), 'Unmerged 2 commits, delete?');
  assert.equal(i18n.tr('功能：'), 'Function: ');
  assert.equal(i18n.tr('功能：只读检查当前分支命名是否符合已启用模型。'), 'Function: Read-only check of whether branch names follow the enabled model.');
  assert.equal(i18n.tr('体检：2 个分支，1 处违规'), 'Audit: 2 branches, 1 violations');
  assert.equal(i18n.tr('当前路径：/x · 已跟随当前工作区'), 'Current path: /x · following current workspace');
  assert.equal(i18n.tr('Git 仓库：已识别（origin）'), 'Git repository: detected (origin)');
  assert.equal(i18n.tr('Git 仓库：未识别'), 'Git repository: not detected');
  assert.equal(i18n.tr('仓库中的提交情况：未提交 1 项 · 用户决议暂不提交 2 项 · 本分支领先 main 3 个提交。'), 'Commit state in repository: uncommitted 1 items · deferred by user 2 items · this branch is ahead of main by 3 commits.');
  assert.equal(i18n.tr('清理已合并分支'), 'Clean up merged branches');
  assert.equal(i18n.tr('合并分支'), 'Merge branch');
  assert.equal(i18n.tr('当前分支不可合并。'), 'This branch cannot be merged.');
  assert.equal(i18n.tr('仓库中的提交情况：未提交 1 项 · 用户决议暂不提交 2 项。当前分支不可合并。'), 'Commit state in repository: uncommitted 1 items · deferred by user 2 items. This branch cannot be merged.');
  assert.equal(i18n.tr('仓库中的提交情况：未提交 1 项 · 用户决议暂不提交 2 项 · 本分支领先 main 3 个提交。当前分支不可合并。'), 'Commit state in repository: uncommitted 1 items · deferred by user 2 items · this branch is ahead of main by 3 commits. This branch cannot be merged.');
  assert.equal(i18n.tr('main（当前） · 长期'), 'main (current) · long-lived');
  assert.equal(i18n.tr('feature/demo（当前） · 任务分支'), 'feature/demo (current) · task branch');
  assert.equal(i18n.tr('old（当前） · 已合并'), 'old (current) · merged');
  assert.equal(i18n.tr('main（当前）'), 'main (current)');
  for (const s of ['main（当前） · 长期', 'feature/demo（当前） · 任务分支', 'old（当前） · 已合并', 'main（当前）']) {
    assert.doesNotMatch(i18n.tr(s), /[\u4e00-\u9fff]/);
  }
  const nav = slots.find((s) => s.spec.name === 'sidebar.panellist');
  assert.equal(nav.spec.label(), 'Git Branching Spec');
  assert.equal(i18n.tr('Git 分支规范化 —— 高效优雅地管理仓库'), 'Git branching model specification — manage repositories efficiently and elegantly');
  assert.equal(i18n.tr('（该模型无分支规范）'), '(This model defines no branch rules)');
  assert.equal(i18n.tr('Git 分支规范（main · /x）'), 'Git Branching Spec (main · /x)');
  current = 'zh';
  assert.equal(nav.spec.label(), 'Git 分支规范');
});
