#!/usr/bin/env node
// 发布工作流静态守卫：确保 npm 发布只由 v* 标签 push 触发、从 plugin 目录
// 执行 npm publish（让 npm 自动写入 gitHead），并在发布后校验源码提交与
// provenance。CI 与本地 check:release 运行；不通过就退出 1。

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const workflow = readFileSync(join(root, '.github', 'workflows', 'release.yml'), 'utf8');
const pkg = JSON.parse(readFileSync(join(root, 'plugin', 'package.json'), 'utf8'));
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

const trigger = workflow.match(/^on:\s*\n([\s\S]*?)^permissions:/m)?.[1] || '';
check(/^\s+push:\s*$/m.test(trigger), 'release.yml 必须由 push 触发');
check(/tags:\s*\n\s*-\s*['"]?v\*['"]?/.test(trigger), 'release.yml 的 push 触发器必须匹配 v* 标签');
check(!/\bworkflow_dispatch\b/.test(workflow), 'release.yml 不得保留 workflow_dispatch（避免从非标签引用发布）');
check(!/\bworkflow_run\b/.test(workflow), 'release.yml 不得由 workflow_run 触发（provenance 会指向默认分支而不是标签提交）');
check(/^    if:\s*startsWith\(github\.ref,\s*'refs\/tags\/v'\)\s*$/m.test(workflow), 'release job 必须有标签引用守卫 startsWith(github.ref, \'refs/tags/v\')');
check(/uses:\s*actions\/checkout@v4/.test(workflow), 'release.yml 必须使用 actions/checkout@v4');
check(/ref:\s*\$\{\{\s*github\.ref\s*\}\}/.test(workflow), 'checkout 必须显式使用标签引用 github.ref');
check(/id-token:\s*write/.test(workflow), 'release.yml 必须授予 id-token: write 以使用 OIDC 发布');
check(/contents:\s*write/.test(workflow), 'release.yml 必须授予 contents: write 以创建 GitHub Release');

const publishIdx = workflow.indexOf('npm publish --access public');
check(publishIdx >= 0, 'release.yml 必须执行 npm publish --access public');
check(/working-directory:\s*plugin\s*\n\s*run:\s*npm publish --access public/.test(workflow), 'npm publish 必须在 plugin 目录执行（不要发布 pnpm pack 生成的 tarball）');
check(!/pnpm\s+pack/.test(workflow), 'release.yml 不得改用 pnpm pack 生成 tarball 再发布（会缺少 gitHead）');
check(!/npm publish[^\n]*\.tgz/.test(workflow), 'release.yml 不得直接发布 tarball（会缺少 gitHead）');
const verifyIdx = workflow.indexOf('node scripts/verify-npm-source.mjs');
check(verifyIdx > publishIdx && publishIdx >= 0, 'release.yml 必须在 npm publish 之后运行 verify-npm-source.mjs');
check(/node scripts\/verify-npm-source\.mjs[^\n]*--commit\s+\$\{\{\s*github\.sha\s*\}\}/.test(workflow), 'verify-npm-source.mjs 必须用 github.sha 校验 gitHead');

const repo = String(pkg.repository?.url || '').replace(/^git\+/, '').replace(/\.git$/, '').replace(/\/+$/, '').toLowerCase();
check(pkg.name === 'dsh-git-branch-spec', 'plugin/package.json 的 name 必须是 dsh-git-branch-spec');
check(repo === 'https://github.com/casval-law/dsh-git-branch-spec', 'plugin/package.json 的 repository.url 必须指向 Casval-Law/dsh-git-branch-spec');
check(pkg.repository?.directory === 'plugin', 'plugin/package.json 的 repository.directory 必须是 plugin');
check(pkg.publishConfig?.access === 'public', 'plugin/package.json 的 publishConfig.access 必须是 public');
check(pkg.private !== true, 'plugin/package.json 不能是 private 包');

if (failures.length > 0) {
  for (const failure of failures) console.error(`check-release-workflow: ${failure}`);
  process.exit(1);
}
console.log('check-release-workflow: OK（仅 v* 标签 push 触发，plugin 目录 npm publish，发布后校验 gitHead 与 provenance）');
