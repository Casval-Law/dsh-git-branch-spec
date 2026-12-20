// Round 3 full-panel contract checks: applied-model parity with the quick popover
// and the shared branch-card action column. Static source assertions only —
// client.js is a DSH ModuleLoader bundle with no DOM test harness here.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const src = readFileSync(fileURLToPath(new URL('../client.js', import.meta.url)), 'utf8');

test('detectAt seeds selected from the effective model (full panel parity)', () => {
  const i = src.indexOf('async function detectAt(path)');
  const j = src.indexOf('async function loadMerge', i);
  assert.ok(i >= 0 && j > i);
  const block = src.slice(i, j);
  assert.match(block, /setAppliedModel\(dd\.effectiveModel \|\| null\)/);
  // 用户手选模型时不得被后台刷新冲掉，因此同步 selected 是有条件的。
  assert.match(block, /if \(!userPickedModelRef\.current\) setSelected\(dd\.effectiveModel \|\| null\)/);
  assert.match(block, /if \(req\.isStale\(tok\)\) return;/);
});

test('工作区切换契约：瞬时状态清单 + 统一重置 + 活动工作区发布', () => {
  // 面板与小窗都必须声明清单并提供单一重置入口
  assert.ok((src.match(/const TRANSIENT_STATES = \[/g) || []).length >= 2);
  assert.ok((src.match(/const NON_TRANSIENT_STATES = \[/g) || []).length >= 2);
  assert.ok((src.match(/function resetTransient\(\) \{/g) || []).length >= 2);
  // 曾遗漏的提示状态必须在重置清单里
  for (const k of ['branchMsgP', 'modelNote', 'popBranchMsg', 'popBranchSel', 'popSwitchConfirm']) {
    assert.ok(src.includes("'" + k + "'"), k + ' 应登记到瞬时状态清单');
  }
  // 活动工作区由 composer chip 发布/清理，面板订阅
  assert.match(src, /function publishActiveWorkspace\(sessionId, cwd\)/);
  assert.match(src, /function clearActiveWorkspace\(sessionId\)/);
  assert.match(src, /const workspaceCwd = aws\.cwd \|\| currentCwd/);
  // 会话切换不得让小窗继续显示旧仓库
  assert.match(src, /popover\.sessionId \|\| null\) !== \(sessionId \|\| null\)/);
});

test('applied model uses the same white primary treatment in both surfaces', () => {
  assert.match(src, /function modelButtonStyle\(m, selectedModel, appliedModel\)/);
  assert.match(src, /if \(isApplied\) \{\s*return \{ \.\.\.BTN_PRIMARY/);
  assert.ok((src.match(/modelButtonStyle\(/g) || []).length >= 3);
  assert.match(src, /当前已启用分支模型：/);
  assert.match(src, /已启用/);
});

test('branch card shares one six-column grid so action buttons right-align', () => {
  assert.ok(src.includes("const BRANCH_GRID = 'minmax(0, 1.5fr) minmax(0, 0.7fr) minmax(0, 0.8fr) minmax(0, 1.1fr) minmax(0, 0.6fr) minmax(0, 1.3fr)';"));
  assert.ok((src.match(/gridTemplateColumns: BRANCH_GRID/g) || []).length >= 3);
  assert.match(src, /gridColumn: 6, justifySelf: 'end'/);
  assert.match(src, /justifySelf: 'end'/);
});

test('Round 5: merge opens a confirmation and reports 仓库中的提交情况', () => {
  assert.match(src, /'仓库中的提交情况：未提交 ' \+ \(mergeInfo\.uncommittedCount \|\| 0\)/);
  assert.match(src, /disabled: busy \|\| !mergeActionable \|\| !!mergeInfo\.blockedByUncommitted/);
  assert.match(src, /if \(!mergeActionable \|\| mergeInfo\.blockedByUncommitted\) return;/);
  assert.match(src, /setMergeConfirm\(true\); loadMergeSwitchPlan\(mergeInfo\.target\)/);
  assert.match(src, /'确认合并到 ' \+ mergeInfo\.target/);
  assert.match(src, /setMergeConfirm\(false\)/);
  assert.match(src, /mergeActionable \? '合并到 ' \+ mergeInfo\.target : '合并分支'/);
  assert.match(src, /本分支领先 ' \+ mergeInfo\.target \+ ' ' \+ \(mergeInfo\.ahead \|\| 0\) \+ ' 个提交/);
  assert.match(src, /工作区干净，可以合并。/);
  assert.doesNotMatch(src, /'合并到 main'/);
  assert.doesNotMatch(src, /disabled: busy \|\| mergeInfo\.dirty/);
  assert.doesNotMatch(src, /工作区有未提交改动，提交或暂存后才能合并/);
});

test('Round 5: uncommitted table has five columns, 用户决议暂不提交 and keep toggle routes', () => {
  assert.match(src, /未提交表格/);
  assert.match(src, /'类型'/);
  assert.match(src, /'路径'/);
  assert.match(src, /'未提交原因'/);
  assert.match(src, /'归类'/);
  assert.match(src, /'用户决议暂不提交'/);
  assert.match(src, /'纳入暂不提交'/);
  assert.match(src, /'移出暂不提交'/);
  assert.match(src, /'\/worktree\/keep'/);
  assert.match(src, /it\.type === 'directory' \? '目录' : '文件'/);
  assert.match(src, /影响: '未提交项不会计入合并提交。'/);
  assert.match(src, /风险: '切换分支时，改动可能随工作区带到 ' \+ mergeInfo\.target/);
  assert.match(src, /blockedByUncommitted/);
});

test('Round 5.1: 未提交表格 uses the shared three-line table style and a blank line above its title', () => {
  const i = src.indexOf('function UncommittedTable(props)');
  const j = src.indexOf('function Seg(props)', i);
  assert.ok(i >= 0 && j > i);
  const block = src.slice(i, j);
  assert.match(block, /borderTop: '2px solid var\(--dsw-alias-label-secondary\)'/);
  assert.match(block, /borderBottom: '2px solid var\(--dsw-alias-label-secondary\)'/);
  assert.match(block, /borderBottom: '1px solid var\(--dsw-alias-label-secondary\)'/);
  assert.doesNotMatch(block, /--dsw-alias-border-l1/);
  const blank = block.indexOf("'aria-hidden': true, style: { height: 16 }");
  const title = block.indexOf("'未提交表格'");
  assert.ok(blank >= 0 && title > blank);
});

test('Round 4: 取消选择 is disabled while the selected model is the applied model', () => {
  assert.doesNotMatch(src, /'不选了'/);
  assert.match(src, /'取消选择'/);
  assert.match(src, /disabled: busy \|\| sel\.id === appliedModel/);
  assert.match(src, /当前已启用此模型，无需取消选择/);
});

test('Round 4: model-card three-button help copy is visible', () => {
  assert.match(src, /h\(TipGroup, \{ label: '停用分支模型', tip: BTN_TIPS\.clear, first: true \}\)/);
  assert.match(src, /h\(TipGroup, \{ label: '取消选择', tip: BTN_TIPS\.cancel, first: !appliedModel \}\)/);
  assert.match(src, /h\(TipGroup, \{ label: '确认应用', tip: BTN_TIPS\.apply \}\)/);
  assert.match(src, /style: BTN_HELP/);
});

test('Round 4: tiered button tips and danger confirm styles exist', () => {
  assert.match(src, /const BTN_DANGER_PRIMARY = \{/);
  assert.match(src, /const BTN_TIPS = \{/);
  assert.match(src, /title: tipText\(BTN_TIPS\.audit\)/);
  // 行内删除确认现在用展开写法（带 padding），面板与小窗各一处
  assert.match(src, /style: \{ \.\.\.BTN_DANGER_PRIMARY, padding: '2px 8px' \}, disabled: (?:busy|popBranchBusy), title: tipText\(BTN_TIPS\.deleteConfirm\)/);
  assert.match(src, /style: BTN_DANGER_PRIMARY, disabled: busy, title: tipText\(BTN_TIPS\.clear\)/);
});

test('Round 4: colloquial 短命 wording is gone from the client', () => {
  assert.doesNotMatch(src, /短命|超短|极短/);
});

test('Round 5: 界面说明文案 is classified into 功能/影响/边界/风险 lines', () => {
  assert.match(src, /const TIP_LABELS = \['功能', '影响', '边界', '风险'\];/);
  assert.match(src, /function tipText\(tip\)/);
  assert.match(src, /function TipBlock\(props\)/);
  const i = src.indexOf('const BTN_TIPS = {');
  const j = src.indexOf('const ROW =', i);
  assert.ok(i >= 0 && j > i);
  const block = src.slice(i, j);
  assert.match(block, /audit: \{ 功能: /);
  assert.doesNotMatch(block, /；/);
  assert.match(src, /title: tipText\(BTN_TIPS\.audit\)/);
});

test('Round 5: help blocks use 「 」 button headings, blank-line gaps, and no repeated category labels', () => {
  assert.match(src, /function TipGroup\(props\)/);
  assert.match(src, /'「 ' \+ tr\(props\.label\) \+ ' 」'/);
  assert.match(src, /marginTop: props\.first \? 0 : 10/);
  assert.match(src, /h\(TipGroup, \{ label: '清理已合并分支', tip: BTN_TIPS\.cleanup, first: true \}\)/);
  assert.match(src, /h\(TipGroup, \{ label: '切换', tip: BTN_TIPS\.switch, first: !cleanupVisible \}\)/);
  assert.match(src, /h\(TipGroup, \{ label: '纳入暂不提交', tip: BTN_TIPS\.keepUncommitted, first: true \}\)/);
  assert.match(src, /const CONVERT_TIPS = \{/);
  assert.ok(src.includes("影响: '按新模型补建长期分支。\\n仅修改配置与分支引用。'"));
  assert.ok(src.includes("功能: '插件将自动建立相关分支。\\n如需自行创建，请依次选择分支类型、填写分支名称并点击开始。'"));
  assert.doesNotMatch(src, /h\('div', null, '影响：按新模型补建长期分支。'\)/);
  assert.doesNotMatch(src, /h\('div', null, '功能：需自建时/);
  assert.doesNotMatch(src, /h\('div', null, '边界：点击不会立即生效。'\)\)/);
  assert.equal((src.match(/tip: CONVERT_TIPS/g) || []).length, 2);
});

test('Round 5: 说明文案分类词统一 600 字重（TipText）', () => {
  assert.match(src, /function TipText\(props\)/);
  assert.match(src, /TIP_LABELS\.indexOf\(raw\.slice\(0, ci\)\) >= 0/);
  assert.match(src, /h\('span', \{ style: \{ fontWeight: 600 \} \}, text\.slice\(0, i \+ sep\)\)/);
  assert.equal((src.match(/h\(TipText, \{ text: /g) || []).length, 5);
  assert.doesNotMatch(src, /h\('div', null, '(功能|影响|边界|风险)：/);
  assert.match(src, /h\('div', null, h\(TipText, \{ text: '影响：未检测到系统 Git，插件无法管理分支。' \}\)\)/);
  assert.match(src, /\{ 风险: '切换分支时，改动可能随工作区带到 ' \+ mergeInfo\.target \+ '。' \}/);
  assert.match(src, /h\('span', \{ style: \{ flex: '0 0 auto', fontWeight: 600 \} \}, tr\(k \+ '：'\)\)/);
});

test('Round 5: 字段标签（当前路径/分支模型/分支健康等）统一 600 字重（LeadLabel）', () => {
  assert.match(src, /function LeadLabel\(props\)/);
  assert.match(src, /h\('span', \{ style: \{ fontWeight: 600 \} \}, line\.slice\(0, i \+ sep\)\)/);
  assert.equal((src.match(/h\(LeadLabel, \{ text: /g) || []).length, 20);
  assert.ok(src.includes("h(LeadLabel, { text: '当前路径：' + (cwd || '（未选择）')"));
  assert.match(src, /h\(LeadLabel, \{ text: modelNote \}\)/);
  assert.match(src, /h\(LeadLabel, \{ text: healthSummary \}\)/);
  assert.match(src, /h\(LeadLabel, \{ text: '当前已启用分支模型：' \+ appliedLabel \}\)/);
  assert.match(src, /h\(LeadLabel, \{ text: '仓库中的提交情况：未提交 ' \+ /);
  assert.match(src, /fontWeight: 600 \} \}, '最近：'\)/);
  assert.match(src, /fontSize: 11, color: 'var\(--dsw-alias-label-secondary\)', fontWeight: 600 \} \}, label\)/);
  assert.match(src, /const lab = \{ color: 'var\(--dsw-alias-label-secondary\)', fontWeight: 600 \};/);
});

test('Round 5: 运行结果 与说明文案同一字排（ResultLines）', () => {
  assert.match(src, /function ResultLines\(props\)/);
  assert.match(src, /gridTemplateColumns: 'max-content minmax\(0, 1fr\)'/);
  assert.match(src, /columnGap: 6, alignItems: 'baseline'/);
  assert.match(src, /h\('span', \{ key: 'k' \+ n, style: \{ fontWeight: 600 \} \}, line\.slice\(0, i \+ sep\)\)/);
  assert.match(src, /style: \{ whiteSpace: 'pre-line', minWidth: 0 \}/);
  assert.match(src, /h\(ResultLines, \{ text: fmt\(result\) \|\| \(repoMissing \? '尚无操作结果。创建 Git 仓库后可在此查看结果。' : '尚无操作结果。'\) \}\)/);
  assert.match(src, /fontSize: 12,\s+lineHeight: 1\.7,\s+whiteSpace: 'pre-wrap',/);
  assert.match(src, /'var\(--dsw-alias-state-error-primary\)' : 'var\(--dsw-alias-label-secondary\)'/);
  assert.match(src, /line\.trimStart\(\)\.startsWith\('•'\)/);
  assert.doesNotMatch(src, /h\(LeadLabel, \{ text: fmt\(result\)/);
});

test('Round 6: 详细规则 分段卡片与版式令牌', () => {
  assert.match(src, /const SECTION = \{ border: '1px solid var\(--dsw-alias-border-l1\)', borderRadius: 8, padding: '12px 14px'/);
  assert.match(src, /const SECTION_TITLE = \{ fontSize: 13, fontWeight: 600, margin: '0 0 8px'/);
  assert.match(src, /const SECTION_GAP = 12;/);
  assert.match(src, /padding: '20px 22px',\n      marginBottom: 16,/);
  assert.match(src, /const cols = 'minmax\(0, 13%\) minmax\(0, 13%\) minmax\(0, 18%\) minmax\(0, 40%\) minmax\(0, 16%\)';/);
  assert.match(src, /lineHeight: 1\.6, verticalAlign: 'top'/);
  assert.match(src, /h\('div', \{ style: SECTION_TITLE \}, '模型概览'\)/);
  assert.match(src, /h\('div', \{ style: SECTION_TITLE \}, '分支规则'\)/);
  assert.match(src, /h\('div', \{ style: SECTION_TITLE \}, '场景选择'\)/);
  assert.match(src, /h\('div', \{ style: SECTION_TITLE \}, '涉及分支'\)/);
  assert.match(src, /marginTop: SECTION_GAP/);
  assert.match(src, /'查看详细规则（' \+ sel\.label \+ '）'/);
});

test('Round 6: UI 文案书面化', () => {
  assert.doesNotMatch(src, /一句话看懂|按场景怎么选|会用到 \/ 新建的分支|它们是干什么的|适合什么场景|临时用的分支|一直保留的分支/);
  assert.doesNotMatch(src, /展开看详细规则|当「/);
  assert.doesNotMatch(src, /换模型会先让你确认转换|以后想用可以重新选|只删本地分支，不丢提交|未合并的删除不可逆|先应用模型后才可在此手动新建|点选其它模型可查看介绍/);
  assert.match(src, /'适用场景'/);
  assert.match(src, /'场景：' \+ s\.when/);
  assert.match(src, /适用于需要正式发版的团队/);
  assert.match(src, /长期分支承担生产与集成职责/);
  assert.match(src, /更换模型前会先请求确认转换/);
  assert.match(src, /如需再次使用，可重新选择模型/);
});

test('Round 6.1: 分支行摘要不再把元素拼进字符串（[object Object] 修复）', () => {
  assert.doesNotMatch(src, /' · 落后 ' \+ \(b\.behind \|\| 0\) \+ \(b\.lastCommit \? h\(/);
  assert.match(src, /\['领先 ' \+ \(b\.ahead \|\| 0\) \+ ' · 落后 ' \+ \(b\.behind \|\| 0\)/);
  assert.match(src, /b\.lastCommit \? h\('span', \{ key: 'recent' \}/);
});

test('Round 6.2: 说明块按分类合并，同一分类标签只出现一次（TipLines 机制）', () => {
  assert.match(src, /function TipLines\(props\)/);
  assert.match(src, /merged\[k\] = merged\[k\] \? merged\[k\] \+ '\\n' \+ v : v;/);
  assert.match(src, /TIP_LABELS\.forEach\(\(k\) => \{/);
  assert.match(src, /function tipParse\(text\)/);
  assert.match(src, /return h\(TipBlock, \{ tip: merged, style: props\.style \}\);/);
  // 合并摘要：影响只由 TipLines 组装，不再有并列的 deferred/dirty 影响行
  assert.doesNotMatch(src, /h\(TipText, \{ text: '影响：用户决议暂不提交项不影响合并判定。' \}\)/);
  assert.doesNotMatch(src, /h\('div', null, h\(TipText, \{ text: '影响：未提交项不会计入合并提交。' \}\)\)/);
  assert.match(src, /mergeInfo\.dirty \? \{ 影响: '未提交项不会计入合并提交。' \} : null/);
  // 模型卡与手动新建分支块也走 TipLines
  assert.match(src, /\{ 功能: '选择其它模型可查看介绍与分支预览。' \}/);
  assert.match(src, /\{ 边界: '点击后不会立即生效。\\n仅在本地管理分支，不联网、不推送。' \}/);
  assert.match(src, /\{ 影响: '自 ' \+ branchPlan\(appliedModel, panelType, name\)\.start \+ ' 分支分出。' \}/);
  assert.match(src, /BTN_TIPS\.init,/);
});

test('Round 8: 未建仓库时完整面板照常渲染，各卡为空状态', () => {
  // 不再有「还不是 Git 仓库」的整页提前 return
  assert.doesNotMatch(src, /if \(result && !repoDetected\) \{\s*return h\(/);
  // 统一的派生状态量
  assert.match(src, /const repoMissing = !!\(result && !repoDetected\)/);
  // 各卡空状态文案
  assert.match(src, /当前目录还不是 Git 仓库，需先创建后才能应用分支模型。/);
  assert.match(src, /当前状态：还不是 Git 仓库/);
  assert.match(src, /需先创建 Git 仓库，才能应用分支模型。/);
  assert.match(src, /还没有 Git 仓库，暂无分支可展示。/);
  assert.match(src, /需先创建 Git 仓库并应用分支模型，再手动新建分支。/);
  assert.match(src, /尚无操作结果。创建 Git 仓库后可在此查看结果。/);
  // 模型卡「确认应用」仍按仓库状态禁用，并给出原因
  assert.match(src, /disabled: busy \|\| !repoDetected,/);
  assert.match(src, /title: repoMissing \? '需先创建 Git 仓库' : tipText\(BTN_TIPS\.apply\)/);
  // 初始化统一走「创建 git 仓库」+ 二次确认块，确认块里带当前路径
  assert.match(src, /onClick: \(\) => setRepoConfirm\(true\)\s*\}, '创建 git 仓库'\)/);
  assert.match(src, /h\(LeadLabel, \{ text: '当前路径：' \+ \(cwd \|\| '（未选择）'\) \}\)/);
});

test('Round 9: 切换/合并前预检，并给出先提交、暂存、取消三条出路', () => {
  // 客户端：切换与合并都先问 switch-plan，不再直接裸切
  assert.match(src, /getJson\('\/branch\/switch-plan', \{ \.\.\.base\(\), branch: name \}\)/);
  assert.match(src, /getJson\('\/branch\/switch-plan', \{ cwd, branch: name \}\)/);
  assert.match(src, /branch: target, mode: mode \|\| ''/);
  assert.match(src, /branch: mergeInfo\.branch, into: mergeInfo\.target, mode: mode \|\| ''/);
  // 三条出路
  assert.match(src, /'先提交再切换'/);
  assert.match(src, /'暂存并切换'/);
  assert.match(src, /'先提交再合并'/);
  assert.match(src, /'暂存并合并'/);
  // 预检结果里列出会被覆盖的文件
  assert.match(src, /'以下文件的本地改动会被目标分支覆盖：'/);
  assert.match(src, /'以下文件的本地改动会被 ' \+ mergeInfo\.target \+ ' 覆盖：'/);
  // 未提交项被拦住时给的是可读引导，不是内部错误代号
  assert.match(src, /存在未提交项，合并已被阻止；可在下方未提交表格里「纳入暂不提交」，或先提交再合并。/);
});

test('Round 9: 服务层提供切换预检与可读错误翻译', async () => {
  const svc = await import('../src/service.js');
  assert.equal(typeof svc.createService, 'function');
  const source = readFileSync(new URL('../src/service.js', import.meta.url), 'utf8');
  assert.match(source, /async function switchBlockers\(cwd, target\)/);
  assert.match(source, /async function switchPlan\(cwd, name\)/);
  assert.match(source, /function humanizeGitError\(raw\)/);
  assert.match(source, /code: 'would-overwrite'/);
  assert.match(source, /'stash', 'push', '-u'/);
  assert.match(source, /reset', '--hard', 'HEAD'/);
  assert.match(source, /\n  switchPlan,\n/);
});

test('Round 10: 分支行改成行内三按钮，取消只关确认、说明块左对齐常驻', () => {
  // 每行操作列：切换 / 重命名 / 删除 三个按钮同处一格
  assert.match(src, /\}, '切换'\),\s*\n\s*h\('button', \{ type: 'button', style: \{ \.\.\.BTN, padding: '2px 8px' \}, disabled: busy, title: tipText\(BTN_TIPS\.rename\)/);
  assert.match(src, /onClick: \(\) => \{ setRowAction\(\{ name: b\.name, kind: 'delete' \}\); setBranchDelAhead\(0\); setBranchMsgP\(''\); \} \}, '删除'\)/);
  // 当前分支行：切换与删除置灰
  assert.match(src, /disabled: busy \|\| b\.current, title: b\.current \? '已在当前分支'/);
  assert.match(src, /disabled: busy \|\| b\.current, title: b\.current \? '不能删除当前分支'/);
  // 取消只清 rowAction，不再残留“切换到 X”按钮
  assert.match(src, /onClick: \(\) => \{ setRowAction\(null\); setSwitchPlan\(null\); \} \}, '取消'\)/);
  assert.doesNotMatch(src, /setBranchConfirm\(true\);\s*loadSwitchPlan\(branchSel\)/);
  // 说明块常驻、左对齐（不得再出现右对齐版本）
  assert.match(src, /h\(TipGroup, \{ label: '清理已合并分支', tip: BTN_TIPS\.cleanup, first: true \}\)/);
  assert.match(src, /h\(TipGroup, \{ label: '切换', tip: BTN_TIPS\.switch, first: !cleanupVisible \}\)/);
  assert.doesNotMatch(src, /textAlign: 'right' \},\s*\n\s*h\('div', \{ style: \{ fontWeight: 600 \} \}, '操作说明'\)/);
  // 小窗：确认切换是独立状态，取消只关确认
  assert.match(src, /const \[popSwitchConfirm, setPopSwitchConfirm\] = React\.useState\(false\)/);
  assert.match(src, /setPopSwitchConfirm\(false\); setPopSwitchPlan\(null\); \} \}, '取消'\)/);
  assert.match(src, /setPopSwitchConfirm\(true\); loadPopSwitchPlan\(popBranchSel\)/);
});

test('Round 11: 清理按钮、确认面板与说明组移到表格下方、切换说明之前', () => {
  const i = src.indexOf("// ---- branch preview / selector ----");
  const j = src.indexOf("// ---- model selection (education-first) ----", i);
  const card = src.slice(i, j);
  assert.ok(i >= 0 && j > i);
  // 顶部旧清理按钮行与右对齐说明块已移除
  assert.doesNotMatch(card, /marginRight: 8, textAlign: 'right', marginTop: 0/);
  const tableEnd = card.indexOf("'无分支'");
  const cleanupBtn = card.indexOf("'清理已合并分支（' + cleanupCandidates.length + '）'");
  const cleanupConfirm = card.indexOf("'将删除以下已合并分支：'");
  const cleanupGroup = card.indexOf("h(TipGroup, { label: '清理已合并分支', tip: BTN_TIPS.cleanup, first: true })");
  const switchGroup = card.indexOf("h(TipGroup, { label: '切换', tip: BTN_TIPS.switch, first: !cleanupVisible })");
  assert.ok(tableEnd > 0 && cleanupBtn > tableEnd && cleanupConfirm > cleanupBtn && cleanupGroup > cleanupConfirm && switchGroup > cleanupGroup);
  assert.match(src, /const cleanupVisible = !repoMissing && cleanupCandidates\.length > 0 && !cleanupConfirm;/);
  assert.match(card, /cleanupVisible \? h\(TipGroup, \{ label: '清理已合并分支', tip: BTN_TIPS\.cleanup, first: true \}\) : null/);
  assert.match(card, /h\('div', \{ style: \{ \.\.\.BTN_HELP, padding: '0 10px', marginTop: cleanupVisible \? 10 : 8 \} \},/);
});

test('Round 11: 合并区说明组、按钮文案与无目标状态', () => {
  const i = src.indexOf("          mergeInfo\n            ? h(");
  const j = src.indexOf("// ---- model selection (education-first) ----", i);
  const block = src.slice(i, j);
  assert.ok(i >= 0 && j > i);
  assert.match(block, /\{ style: \{ marginTop: 30, padding: '0 10px' \} \},/);
  // 「合并分支」说明组与底部说明组共用 BTN_HELP 排版（12px / secondary / 1.7）
  assert.match(block, /h\('div', \{ style: \{ \.\.\.BTN_HELP, marginTop: 10 \} \},\s*\n\s*h\(TipGroup, \{ label: '合并分支', tip: BTN_TIPS\.merge, first: true \}\)/);
  const status = block.indexOf("仓库中的提交情况：未提交 ");
  const group = block.indexOf("h(TipGroup, { label: '合并分支', tip: BTN_TIPS.merge, first: true })");
  const table = block.indexOf("h(UncommittedTable, { items: mergeInfo.uncommittedItems, busy, onToggle: toggleKeepUncommitted }),");
  assert.ok(status > 0 && group > status && table > group);
  assert.match(block, /mergeActionable \? '合并到 ' \+ mergeInfo\.target : '合并分支'/);
  assert.match(block, /disabled: busy \|\| !mergeActionable \|\| !!mergeInfo\.blockedByUncommitted/);
  assert.match(block, /mergeConfirm && mergeActionable && !mergeInfo\.blockedByUncommitted/);
  assert.match(block, /!mergeActionable \? '当前分支不可合并。' : ''/);
  assert.match(src, /const mergeActionable = !!\(mergeInfo && mergeInfo\.mergeable && mergeInfo\.target\);/);
  assert.match(src, /if \(!next \|\| !next\.mergeable \|\| !next\.target \|\| next\.blockedByUncommitted\) setMergeConfirm\(false\);/);
  // 不可合并时只保留未提交统计，不渲染“可以合并”等仅适用于合并动作的提示
  assert.match(block, /mergeActionable\s*\? h\('div', \{ style: \{ marginTop: 2 \} \},/);
});

test('Round 11: 小窗打开读到最新分支后通知输入框按钮刷新', () => {
  assert.match(src, /setPopUnborn\(!!dd\.unborn\);\s*\n\s*\/\/ 小窗打开时已读到最新分支[\s\S]{0,220}?bumpBranchRefresh\(\);/);
  assert.match(src, /function ComposerChip\(props\)[\s\S]*?const rb = useBranchRefresh\(\);/);
});


test('Round 12: 完整面板表格列轨零下限，长文本自动换行，辅助信息在分支列', () => {
  // BRANCH_GRID 的每个 fr 轨道都有 minmax(0, …) 下限，每行独立 grid 不再被长内容撑宽
  assert.equal(src.split("const BRANCH_GRID = 'minmax(0, 1.5fr) minmax(0, 0.7fr) minmax(0, 0.8fr) minmax(0, 1.1fr) minmax(0, 0.6fr) minmax(0, 1.3fr)';").length - 1, 1);
  assert.equal(src.split('const BRANCH_CELL = { minWidth: 0, overflowWrap: \'anywhere\' };').length - 1, 1);
  // 同类完整面板表也加 minmax(0) 下限
  assert.ok(src.includes("const cols = 'minmax(0, 13%) minmax(0, 13%) minmax(0, 18%) minmax(0, 40%) minmax(0, 16%)';"));
  assert.ok(src.includes("const cols = '56px minmax(0, 1.35fr) minmax(0, 1.15fr) minmax(0, 1.25fr) 104px';"));
  assert.ok(src.includes("gridTemplateColumns: '180px minmax(0, 1fr)',"));
  // 分支名不再 nowrap/ellipsis，改 title + anywhere；辅助信息为第 7 个子项只在分支列（gridColumn 1）
  const i = src.indexOf('branchList.length');
  const j = src.indexOf(": h('div', { style: { padding: '8px 10px', fontSize: 13, color: 'var(--dsw-alias-label-secondary)' } }, '无分支')", i);
  assert.ok(i >= 0 && j > i);
  const block = src.slice(i, j);
  assert.match(block, /h\('div', \{ title: b\.name, style: \{ \.\.\.BRANCH_CELL,/);
  assert.doesNotMatch(block, /textOverflow: 'ellipsis'|whiteSpace: 'nowrap'/);
  assert.match(block, /columnGap: 8, rowGap: 2/);
  assert.match(block, /gridColumn: '1', \.\.\.BRANCH_CELL/);
  assert.doesNotMatch(block, /gridColumn: '1 \/ -1'/);
  assert.match(block, /\['领先 ' \+ \(b\.ahead \|\| 0\) \+ ' · 落后 ' \+ \(b\.behind \|\| 0\)/);
  // 合并摘要区的跨列摘要格也不得被长内容撑开
  assert.match(src, /style: \{ \.\.\.SUB, minWidth: 0, overflowWrap: 'anywhere', gridColumn: '1 \/ span 5' \}/);
});


test('Round 12.1: 辅助信息 h 位于分支行 grid 的直接子项层（不落进操作列 flex）', () => {
  const i = src.indexOf('branchList.length');
  const j = src.indexOf(": h('div', { style: { padding: '8px 10px', fontSize: 13, color: 'var(--dsw-alias-label-secondary)' } }, '无分支')", i);
  const block = src.slice(i, j);
  const depthAt = (at) => {
    let d = 0, q = null, esc = false;
    for (let k = 0; k < at; k++) {
      const c = block[k];
      if (q) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === q) q = null; }
      else if (c === "'" || c === '"') q = c;
      else if (c === '(') d++;
      else if (c === ')') d--;
    }
    return d;
  };
  const nameAt = block.indexOf("h('div', { title: b.name");
  const metaAt = block.lastIndexOf('h(', block.indexOf("gridColumn: '1'"));
  assert.ok(nameAt >= 0 && metaAt > 0);
  assert.equal(depthAt(metaAt), depthAt(nameAt));
});
