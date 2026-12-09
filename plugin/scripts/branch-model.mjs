#!/usr/bin/env node
// Model-record helper for dsh-git-branch-spec. Keeps the local, readable model
// record (.dsh/config/dsh-git-branch-spec/branch-model.json) in shape and
// excluded from git.
// Usage:
//   node scripts/branch-model.mjs list
//   node scripts/branch-model.mjs status
//   node scripts/branch-model.mjs set <git-flow|github-flow|gitlab-flow|trunk-based>

import { promises as fs } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const MODELS = ['git-flow', 'github-flow', 'gitlab-flow', 'trunk-based'];

function rulesFor(model) {
  const base = {
    schema: 1,
    model,
    naming: '临时分支 = 前缀 + kebab-case',
    notes: '切换模型时按新模型重写本文件，并清理旧引擎配置；不删除旧分支。',
  };
  if (model === 'git-flow') {
    return {
      ...base,
      label: 'Git Flow',
      mainBranch: 'main',
      developBranch: 'develop',
      longLived: ['main', 'develop'],
      topicBranches: [
        { type: 'feature', prefix: 'feature/', startPoint: 'develop', mergeTo: ['develop'] },
        { type: 'release', prefix: 'release/', startPoint: 'develop', mergeTo: ['main', 'develop'] },
        { type: 'hotfix', prefix: 'hotfix/', startPoint: 'main', mergeTo: ['main', 'develop'] },
        { type: 'support', prefix: 'support/', startPoint: 'main', mergeTo: [] },
      ],
    };
  }
  if (model === 'gitlab-flow') {
    return {
      ...base,
      label: 'GitLab Flow',
      mainBranch: 'main',
      longLived: ['main', 'staging', 'production'],
      topicBranches: [
        { type: 'feature', prefix: 'feature/', startPoint: 'main', mergeTo: ['main'] },
        { type: 'hotfix', prefix: 'hotfix/', startPoint: 'main', mergeTo: ['main'] },
      ],
    };
  }
  if (model === 'trunk-based') {
    return {
      ...base,
      label: 'Trunk-Based',
      mainBranch: 'main',
      longLived: ['main'],
      topicBranches: [{ type: 'short', prefix: '', startPoint: 'main', mergeTo: ['main'] }],
    };
  }
  return {
    ...base,
    label: 'GitHub Flow',
    mainBranch: 'main',
    longLived: ['main'],
    topicBranches: [{ type: 'feature', prefix: 'feature/', startPoint: 'main', mergeTo: ['main'] }],
  };
}

function repoRoot() {
  try {
    return execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  } catch {
    return process.cwd();
  }
}

async function ensureExclude(root) {
  try {
    const rel = execFileSync('git', ['rev-parse', '--git-path', 'info/exclude'], { cwd: root, encoding: 'utf8' }).trim();
    const p = join(root, rel);
    let cur = '';
    try {
      cur = await fs.readFile(p, 'utf8');
    } catch {}
    if (!cur.split(/\r?\n/).includes('.dsh/config/')) {
      await fs.mkdir(join(root, '.git', 'info'), { recursive: true });
      await fs.appendFile(p, (cur && !cur.endsWith('\n') ? '\n' : '') + '.dsh/config/\n');
    }
  } catch {}
}

async function main() {
  const [cmd, arg] = process.argv.slice(2);
  const root = repoRoot();
  const p = join(root, '.dsh', 'config', 'dsh-git-branch-spec', 'branch-model.json');
  const legacy = join(root, '.dsh', 'config', 'branch-model.json');
  if (cmd === 'list') {
    console.log(MODELS.join('\n'));
    return;
  }
  if (cmd === 'status') {
    let rec = null;
    try {
      rec = JSON.parse(await fs.readFile(p, 'utf8'));
    } catch {
      try {
        rec = JSON.parse(await fs.readFile(legacy, 'utf8'));
      } catch {}
    }
    if (rec) {
      console.log('record: ' + p);
      console.log(JSON.stringify(rec, null, 2));
    } else {
      console.log('no record at ' + p);
    }
    return;
  }
  if (cmd === 'set') {
    if (!MODELS.includes(arg)) {
      console.error('usage: branch-model.mjs set <' + MODELS.join('|') + '>');
      process.exit(2);
    }
    await fs.mkdir(join(root, '.dsh', 'config', 'dsh-git-branch-spec'), { recursive: true });
    await fs.writeFile(p, JSON.stringify(rulesFor(arg), null, 2) + '\n', 'utf8');
    await ensureExclude(root);
    console.log('wrote ' + p + ' (model=' + arg + ')');
    return;
  }
  console.error('usage: branch-model.mjs <status|list|set <model>>');
  process.exit(2);
}

main();
