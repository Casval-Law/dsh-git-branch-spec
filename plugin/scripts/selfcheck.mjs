// 一键检查插件自动化是否有效：detect -> modelStatus -> task-plan -> merge-status。
// 用途：用户怀疑「插件不管理分支」时，用本脚本给出每一步的真实返回，
// 而不是靠猜。任一步失败或返回异常，脚本以非零码退出。
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createCoreClient } from '../src/core-client.js';
import { createService } from '../src/service.js';

const here = dirname(fileURLToPath(import.meta.url));
const exeName = process.platform === 'win32' ? 'dsh-git-branch-spec-core.exe' : 'dsh-git-branch-spec-core';
const exePath = join(here, '..', 'bin', exeName);
const cwd = process.argv[2] || process.cwd();
const intent = process.argv[3] || '自检示例任务';

const client = createCoreClient(exePath);
const service = createService({ client, adapter: {}, defaultCwd: cwd });
let failed = 0;
function line(label, ok, detail) {
  if (!ok) failed += 1;
  console.log((ok ? 'OK   ' : 'FAIL ') + label + (detail ? '  ' + detail : ''));
}
try {
  const d = await service.detect(cwd);
  line('detect', !!d.repo, 'repo=' + d.repo + ' branch=' + d.currentBranch + ' git=' + d.gitAvailable);
  const st = await service.modelStatus(cwd);
  const model = st.data && st.data.effectiveModel;
  line('modelStatus', st.ok !== false, 'model=' + model + ' source=' + (st.data && st.data.source));
  const plan = await service.taskBranchPlan(cwd, { intent });
  const pd = plan.data || {};
  line('task-plan', plan.ok !== false, pd.needInput ? 'needInput reason=' + pd.reason : 'action=' + (pd.recommendation && pd.recommendation.action) + ' conf=' + (pd.suggestion && pd.suggestion.confidence) + ' name=' + (pd.suggestion && pd.suggestion.name));
  const ms = await service.mergeStatus(cwd);
  const md = ms.data || {};
  line('merge-status', ms.ok !== false, 'dirty=' + md.dirty + ' blocked=' + md.blockedByUncommitted + ' mergeable=' + md.mergeable + ' target=' + md.target);
  console.log('');
  console.log('结论：' + (failed ? failed + ' 步异常，见上。' : '四步全部正常，插件自动化链路有效。'));
} finally {
  try { client.close(); } catch {}
}
process.exit(failed ? 1 : 0);