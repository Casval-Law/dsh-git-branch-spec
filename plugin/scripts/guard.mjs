#!/usr/bin/env node
// Git hook guard: validate a change against the branch model's policy for the
// branch the change touches — not against a hard-coded "main".
//
//   guard.mjs pre-commit        -> may this branch take a direct commit?
//   guard.mjs pre-merge-commit  -> may the merge source land on this branch?
//
// Exit 0 = allow, exit 1 = block. Bypass: DSH_GIT_BRANCH_SPEC_BYPASS=1 or
// `git commit --no-verify` / `git merge --no-verify`.

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { canCommit, canMerge, classify } from './branch-policy.mjs';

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
if (!record || !record.model) process.exit(0);

const branch = git(['symbolic-ref', '--quiet', '--short', 'HEAD']);
if (!branch) process.exit(0);
const model = record.label || record.model;

function block(lines) {
  process.stderr.write('\n' + lines.join('\n') + '\n\n');
  process.exit(1);
}

// A merge commit is validated through the commit-msg hook: at that point
// MERGE_HEAD exists (git does not expose it in pre-merge-commit). A plain
// commit has no MERGE_HEAD and is validated by pre-commit.
const mergeHead = git(['rev-parse', '--verify', '--quiet', 'MERGE_HEAD']);
if (mergeHead) {
  const refs = git(['for-each-ref', '--format=%(refname:short)%09%(objectname)', 'refs/heads'])
    .split('\n')
    .map((l) => l.split('\t'))
    .filter((p) => p.length === 2);
  const hit = refs.find((p) => p[1] === mergeHead);
  let from = hit ? hit[0] : '';
  if (!from) {
    // Fallback: parse the prepared merge message ("Merge branch 'x' ...").
    const msgFile = git(['rev-parse', '--git-path', 'MERGE_MSG']);
    try {
      const first = readFileSync(join(root, msgFile), 'utf8').split('\n')[0] || '';
      const m = first.match(/Merge (?:remote-tracking )?branch '([^']+)'/);
      if (m) from = m[1];
    } catch {}
  }
  if (!from) process.exit(0); // source branch not resolvable -> do not block
  const r = canMerge(record, from, branch);
  if (r.allow) process.exit(0);
  const src = classify(record, from);
  block([
    '【改动许可校验】已拦截这次合并（模型：' + model + '）',
    '功能：把 ' + from + ' 合入 ' + branch + ' 不在该模型的合流规则内。',
    '影响：合并提交没有生成；' + branch + ' 与 ' + from + ' 都保持原样。',
    '下一步：' + (src.role === 'topic'
      ? '按模型规则，' + from + ' 应合入 ' + ((r.mergeTo && r.mergeTo.length) ? r.mergeTo.join('、') : '其声明的目标分支') + '。'
      : '长期分支之间只能按声明的晋级路径合流（如 develop → main）。'),
    '下一步：执行 git merge --abort 回到合并前状态，再按上面的规则重新合并。',
    '边界：确认确需这样合并时，可用 DSH_GIT_BRANCH_SPEC_BYPASS=1 或 git merge --no-verify 临时绕过。',
  ]);
}

const r = canCommit(record, branch);
if (r.allow) process.exit(0);
block([
  '【改动许可校验】已拦截这次提交（模型：' + model + '）',
  '功能：' + branch + ' 属于长期分支，' + model + ' 要求改动通过临时分支合入，不能直接提交。',
  '影响：这次提交没有生成，工作区改动保持原样，未丢失。',
  '下一步：新建一条临时分支并把改动带过去，例如 git switch -c feature/xxx。',
  '下一步：或切换到你已有的临时分支，再提交。',
  '边界：确认确需直接提交时，可用 DSH_GIT_BRANCH_SPEC_BYPASS=1 或 git commit --no-verify 临时绕过。',
]);
