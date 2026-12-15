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
  assert.match(block, /setSelected\(dd\.effectiveModel \|\| null\)/);
});

test('applied model uses the same white primary treatment in both surfaces', () => {
  assert.match(src, /function modelButtonStyle\(m, selectedModel, appliedModel\)/);
  assert.match(src, /if \(isApplied\) \{\s*return \{ \.\.\.BTN_PRIMARY/);
  assert.ok((src.match(/modelButtonStyle\(/g) || []).length >= 3);
  assert.match(src, /当前已启用分支模型：/);
  assert.match(src, /已启用/);
});

test('branch card shares one six-column grid so action buttons right-align', () => {
  assert.match(src, /const BRANCH_GRID = '1\.6fr 0\.8fr 0\.9fr 1\.2fr 0\.7fr 0\.9fr';/);
  assert.ok((src.match(/gridTemplateColumns: BRANCH_GRID/g) || []).length >= 3);
  assert.match(src, /gridColumn: 6, justifySelf: 'end'/);
  assert.match(src, /justifySelf: 'end'/);
});

test('dirty worktree keeps a disabled 合并到 button', () => {
  assert.match(src, /mergeInfo\.dirty\s*\? '工作区有未提交改动/);
  assert.match(src, /disabled: busy \|\| mergeInfo\.dirty/);
  assert.match(src, /title: mergeInfo\.dirty \? '工作区有未提交改动/);
  assert.match(src, /'合并到 ' \+ mergeInfo\.target/);
  assert.doesNotMatch(src, /mergeInfo\s*\n\s*\? mergeInfo\.dirty\s*\n\s*\? h\(/);
});

test('Round 4: 取消选择 is disabled while the selected model is the applied model', () => {
  assert.doesNotMatch(src, /'不选了'/);
  assert.match(src, /'取消选择'/);
  assert.match(src, /disabled: busy \|\| sel\.id === appliedModel/);
  assert.match(src, /当前已启用此模型，无需取消选择/);
});

test('Round 4: model-card three-button help copy is visible', () => {
  assert.match(src, /停用分支模型：清除本插件写入的分支规则和模型记录/);
  assert.match(src, /取消选择：不改任何设置，只收起这个模型的介绍/);
  assert.match(src, /确认应用：把选中的模型设为分支规则并写入配置/);
  assert.match(src, /style: BTN_HELP/);
});

test('Round 4: tiered button tips and danger confirm styles exist', () => {
  assert.match(src, /const BTN_DANGER_PRIMARY = \{/);
  assert.match(src, /const BTN_TIPS = \{/);
  assert.match(src, /title: BTN_TIPS\.audit/);
  assert.match(src, /style: BTN_DANGER_PRIMARY, disabled: busy, title: BTN_TIPS\.deleteConfirm/);
  assert.match(src, /style: BTN_DANGER_PRIMARY, disabled: busy, title: BTN_TIPS\.clear/);
});

test('Round 4: colloquial 短命 wording is gone from the client', () => {
  assert.doesNotMatch(src, /短命|超短|极短/);
});
