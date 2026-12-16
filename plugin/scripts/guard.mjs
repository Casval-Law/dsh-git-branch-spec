#!/usr/bin/env node
// Git hook guard: refuse direct commits on a long-lived branch when a
// non-trunk model is applied. Installed by the plugin as a managed block in
// .git/hooks/pre-commit (and pre-merge-commit); removed by the plugin's toggle.
//
// Exit 0 = allow, exit 1 = block. Bypass with DSH_GIT_BRANCH_SPEC_BYPASS=1 or
// `git commit --no-verify`.

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

function git(args) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

const bypass = process.env.DSH_GIT_BRANCH_SPEC_BYPASS;
if (bypass === '1' || String(bypass || '').toLowerCase() === 'true') process.exit(0);

const root = git(['rev-parse', '--show-toplevel']);
if (!root) process.exit(0);

let record = null;
try {
  record = JSON.parse(readFileSync(join(root, '.dsh', 'config', 'dsh-git-branch-spec', 'branch-model.json'), 'utf8'));
} catch {
  process.exit(0);
}
if (!record || !record.model || record.model === 'trunk-based') process.exit(0);

const longLived = Array.isArray(record.longLived) && record.longLived.length ? record.longLived : ['main'];
const branch = git(['symbolic-ref', '--quiet', '--short', 'HEAD']);
if (!branch || !longLived.includes(branch)) process.exit(0);

const label = record.label || record.model;
const lines = [
  '',
  '【主分支保护】已拦截这次提交（模型：' + label + '）',
  '功能：' + branch + ' 属于长期分支，' + label + ' 要求改动通过临时分支合入，不能直接提交。',
  '影响：这次提交没有生成，工作区改动保持原样，未丢失。',
  '下一步：新建一条临时分支并把改动带过去，例如 git switch -c feature/xxx。',
  '下一步：或切换到你已有的临时分支，再提交。',
  '边界：确认确需直接提交时，可用 DSH_GIT_BRANCH_SPEC_BYPASS=1 或 git commit --no-verify 临时绕过。',
  '',
];
process.stderr.write(lines.join('\n') + '\n');
process.exit(1);
