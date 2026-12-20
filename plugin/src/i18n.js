// Host-side bilingual support: resolves the DSH locale preference (settings ->
// environment -> Intl) and localizes user-visible host output. Chinese locales
// map to zh; every other locale falls back to en.

export const HOST_EN = {
  '经典 Git Flow：用长期分支与多类临时分支，支撑「定期版本发布」的中大型项目。': 'Classic Git Flow: long-lived branches plus several temporary branch types for medium-to-large projects with scheduled releases.',
  'GitHub Flow：只有一条长期 main 和短期的 feature 分支，合并即发布，适合持续部署。': 'GitHub Flow: one long-lived main plus short-lived feature branches; merging ships it, ideal for continuous deployment.',
  'GitLab Flow：以 main 为基线，叠加环境分支（staging/production）或发布分支，环境驱动交付。': 'GitLab Flow: main as the baseline, with environment branches (staging/production) or release branches driving delivery.',
  'Trunk-Based：只保留 main（唯一主干），用短期分支或直接提交，高频集成。': 'Trunk-Based: only main (the single trunk); short-lived branches or direct commits with frequent integration.',
  '影响：当前目录还不是 Git 仓库，插件无法管理分支。': 'Impact: the current directory is not a Git repository; the plugin cannot manage branches.',
  '下一步：在面板点「创建 git 仓库」，或换到 Git 仓库目录后再试。': 'Next: click "Create git repository" in the panel, or switch to a Git repository directory and retry.',
  '影响：没有找到系统 Git，插件无法管理分支。': 'Impact: system Git was not found; the plugin cannot manage branches.',
  '下一步：安装 Git（git --version 能运行）后重试。': 'Next: install Git (so git --version works) and retry.',
  '功能：这个仓库还没有选过分支模型，要不要用「Git 分支规范」由用户决定。': 'Function: no branch model chosen for this repo yet; whether to use Git Branching Spec is the user\'s call.',
  '下一步：用提问工具按 modelChoices 的 label + intro 列出四种模型，并给「这次先不用」「以后都不用」两个选项。': 'Next: use the question tool to list the four models with modelChoices label + intro, and add two options: "Not this time" and "Never again".',
  '下一步：用户选了某个模型 → git_branch_model action=select，成功后再调用 action=task-plan。': 'Next: a chosen model → git_branch_model action=select, then action=task-plan again.',
  '下一步：选「这次先不用」→ action=model-choice choice=not-now，然后照常做当前任务（改动留在当前分支，用普通 git 提交，不建分支、不装提交保护）；这次不要再问。': 'Next: "Not this time" → action=model-choice choice=not-now, then carry on with the task in plain git (changes stay on the current branch, ordinary git commit, no new branch, no submission protection); do not ask again this time.',
  '下一步：选「以后都不用」→ action=model-choice choice=disabled，此后不再问、插件不再介入。': 'Next: "Never again" → action=model-choice choice=disabled; never ask again and the plugin stays out.',
  '边界：用户没选之前不要替用户选模型，也不要为此停下任务。': 'Boundary: do not pick a model for the user before they choose, and do not stop the task over it.',
  '提醒：上次用户选了「暂不使用」。这一步不要机械重问；可以按当前会话/任务自行判断要不要再邀请，想邀请就先说清理由。': 'Reminder: last time the user chose "Not this time". Do not mechanically re-ask; you may judge from the current session/task whether to invite again, and say why if you do.',
  '临时分支 = 前缀 + kebab-case': 'Temporary branch = prefix + kebab-case',
  '切换模型时按新模型重写本文件，并清理旧引擎配置；不删除旧分支。': 'Switching models rewrites this file for the new model and clears old engine config; old branches are not deleted.',
  'feature 从 develop 出；release/hotfix 分别回合 main 与 develop；不删除旧分支。': 'feature starts from develop; release/hotfix merge into main and develop respectively; old branches are not deleted.',
  '只有 main；feature 从 main 出、PR 合并回 main 即部署；不删除旧分支。': 'Only main; feature starts from main and deploys once the PR merges back to main; old branches are not deleted.',
  'main 为基线，按环境逐级 promote 到 staging → production；不删除旧分支。': 'main is the baseline; promote step by step through environments to staging → production; old branches are not deleted.',
  '只有 main；用短期分支或直接提交，高频合入；不删除旧分支。': 'Only main; use short-lived branches or direct commits and integrate frequently; old branches are not deleted.',
  '未跟踪': 'Untracked',
  '已忽略': 'Ignored',
  '冲突未解决': 'Unresolved conflict',
  '已重命名': 'Renamed',
  '已复制': 'Copied',
  '已删除': 'Deleted',
  '已暂存待提交（又有修改）': 'Staged (modified again)',
  '已暂存待提交': 'Staged for commit',
  '已修改未暂存': 'Modified, not staged',
  '未提交': 'Uncommitted',
  '缺少 path': 'Missing path',
  '未找到这个未提交项：': 'Uncommitted item not found: ',
  '长期分支上有 ': 'The long-lived branch has ',
  ' 个未推送提交。确认要连同提交一起迁移吗？迁移会把 ': ' unpushed commits. Move them together with the commits? This rewinds ',
  ' 回退到上游位置。': ' to its upstream.',
  '无法确定上游分支，无法安全回退 ': 'Cannot determine the upstream branch; cannot safely rewind ',
  '；请手工处理。': '; please handle it manually.',
  '改动已切到 ': 'Changes were switched to ',
  '，但恢复改动时有冲突；stash 仍保留，请手工处理冲突。': ', but restoring changes hit a conflict; the stash is kept. Please resolve the conflict manually.',
  '未找到系统 Git：请先安装 Git 后重试': 'System Git not found: install Git and retry',
  '切换会覆盖本地改动': 'Switching will overwrite local changes',
  '分支不存在': 'Branch does not exist',
  '未选择工作区': 'No workspace selected',
  '未指定分支名': 'No branch name specified',
  '本地没有分支：': 'No such local branch: ',
  '切换前提交未完成的改动': 'Commit unfinished changes before switching',
  '提交失败：': 'Commit failed: ',
  '暂存未提交改动失败：': 'Failed to stash uncommitted changes: ',
  '切换分支失败': 'Failed to switch branch',
  '已切换到 ': 'Switched to ',
  '；本地改动与目标分支冲突，未能自动恢复，已原样保存在 stash（可用 git stash pop 取出后手动解决）。': '; local changes conflict with the target branch and could not be restored automatically. They are kept in the stash (use git stash pop and resolve manually).',
  '切换会覆盖本地改动：': 'Switching will overwrite local changes: ',
  '合并前提交未完成的改动': 'Commit unfinished changes before merging',
  '切换到 ': 'Switching to ',
  ' 会覆盖本地改动：': ' will overwrite local changes: ',
  '切换到合并目标分支失败': 'Failed to switch to the merge target branch',
  '合并失败（可能有冲突）': 'Merge failed (possible conflicts)',
  '合并已完成；本地改动与目标分支冲突，未能自动恢复，已原样保存在 stash（可用 git stash pop 取出后手动解决）。': 'Merge completed; local changes conflict with the target branch and could not be restored automatically. They are kept in the stash (use git stash pop and resolve manually).',
  '未提交的改动将随切换带到该分支。': 'Uncommitted changes will be carried to that branch on switch.',
  '删除已合并的本地任务分支。': 'Delete merged local task branches.',
  '功能：清除旧引擎配置，写入新模型配置，按新模型补建必需的长期分支。': 'Function: clear old engine config, write the new model config, and create required long-lived branches for the new model.',
  '边界：不删除任何旧分支（如 develop 变为普通分支）。': 'Boundary: no old branches are deleted (e.g. develop becomes an ordinary branch).',
  '影响：只改配置与分支引用，不提交工作区改动。': 'Impact: only configuration and branch refs change; working-tree changes are not committed.',
  '功能：这是模型转换。': 'Function: this is a model conversion.',
  '下一步：先用提问工具向用户确认。': 'Next: confirm with the user using the question tool first.',
  '下一步：用户同意后带 confirm:true 重新调用。': 'Next: after the user agrees, call again with confirm:true.',
  '功能：执行收尾/合并。': 'Function: run finish/merge.',
  '影响：可能合并到上级分支、删除或改写分支引用。': 'Impact: may merge into a parent branch, delete or rewrite branch refs.',
  '风险：会改变分支结构且不易撤销。': 'Risk: changes branch structure and is hard to undo.',
  '下一步：确认后执行。': 'Next: execute after confirmation.',
  '功能：这是收尾/合并类高危命令。': 'Function: this is a high-risk finish/merge command.',
  '下一步：先用提问工具向用户确认。': 'Next: confirm with the user using the question tool first.',
  '下一步：同意后带 confirm:true 重新调用。': 'Next: after agreement, call again with confirm:true.',
  '重命名本地分支': 'Rename local branch',
  '风险：改名会改变分支引用名。': 'Risk: renaming changes the branch ref name.',
  '边界：不改变提交历史。': 'Boundary: commit history is not changed.',
  '确认后带 confirm:true 重新调用。': 'Call again with confirm:true after confirmation.',
  '删除本地分支': 'Delete local branch',
  '风险：不可逆。': 'Risk: irreversible.',
  '影响：未合并分支会丢失其提交。': 'Impact: an unmerged branch loses its commits.',
  '下一步：确认后带 confirm:true 重新调用。': 'Next: after confirmation, call again with confirm:true.',
  '下一步：若服务返回未合并提示，再带 force:true。': 'Next: if the service reports unmerged commits, call again with force:true.',
  '该分支有未合并提交，确认删除请带 force:true 重新调用。': 'This branch has unmerged commits; call again with force:true to confirm deletion.',
  '开启提交保护（长期分支直接提交会被拦下）': 'Install the main-branch protection hook in .git/hooks',
  '关闭提交保护': 'Remove the main-branch protection hook',
  '会改动仓库 .git/hooks 下的设置文件；原有设置会备份并继续生效': 'Writes or changes repository git hooks (existing hooks are backed up and chained afterwards)',
  '影响：有未提交项': 'Impact: there are uncommitted items',
  '，合并被拦住。': '; merging is blocked.',
  '下一步：在面板的未提交表格里「纳入暂不提交」，或先提交后再合并。': 'Next: mark them as "Decided not to commit yet" in the uncommitted table, or commit before merging.',
  '把该分支本地合并到 ': 'Merge this branch locally into ',
  '风险：会改变目标分支历史。': 'Risk: changes target branch history.',
  '边界：不推送，不删除分支。': 'Boundary: no pushing, no branch deletion.',
  '影响：有 ': 'Impact: there are ',
  ' 项用户决议暂不提交，不会进入合并。': ' items the user decided not to commit yet; they are not included in the merge.',
  '严格语义化版本': 'Strict semantic versioning',
  '语义化并始终升级': 'Semantic, always bump',
  '始终只升 patch': 'Always patch',
  '不自动建议': 'No automatic suggestion',
  '有不兼容变更升 major，有 feat 升 minor，有 fix/perf 升 patch；仅文档、杂务等不升级。': 'Breaking change -> major; feat -> minor; fix/perf -> patch; docs/chores alone -> no bump.',
  '有不兼容变更升 major，有 feat 升 minor；其余任何提交都升 patch。': 'Breaking change -> major; feat -> minor; any other commit -> patch.',
  '只要任务分支相对目标分支有新提交，就建议 patch 版本加一。': 'Suggest a patch bump whenever the task branch has new commits over the target branch.',
  '只报告当前版本，不自动建议升级；需要时由你手动决定版本号。': 'Only report the current version; no automatic bump suggestion; decide the version manually when needed.',
  '功能：这个仓库还没有版本升级规则。': 'Function: this repository has no version bump rule yet.',
  '下一步：用提问工具按 choices 的 label + intro 询问用户采用哪种版本规则，并给「暂不设置」选项。': 'Next: use the question tool to ask which version rule to adopt using choices label + intro, and include a "Not now" option.',
  '下一步：用户选择后调用 git_branch_model action=version-policy 带 versionRule=所选 id，然后重新调用 action=merge-status。': 'Next: after the user chooses, call git_branch_model action=version-policy with versionRule=<chosen id>, then call action=merge-status again.',
  '边界：用户未选择前不要建议或修改版本号。': 'Boundary: before the user chooses, do not suggest or change any version number.',
  '功能：版本升级建议（依据已批准的规则）。': 'Function: version bump advice (using the approved rule).',
  '下一步：在询问是否合并前，先用提问工具向用户说明当前版本、建议版本与依据，并询问是否按建议升级；用户确认后再修改版本文件并同步。': 'Next: before asking whether to merge, use the question tool to explain the current version, suggested version and reason, and ask whether to bump as suggested; change and sync the version files only after user confirmation.',
  '边界：插件只给建议，不要未经用户确认自动改版本号。': 'Boundary: the plugin only advises; do not change the version without user confirmation.',
  '相对目标分支没有新提交，无需升级版本。': 'No new commits over the target branch; no version bump needed.',
  '按已批准的规则，本任务没有不兼容变更、feat 或 fix/perf 提交，无需升级版本。': 'Under the approved rule this task has no breaking change, feat or fix/perf commit; no version bump needed.',
};

const HOST_PATTERNS = [
  [/^未找到这个未提交项：(.*)$/, (m) => 'Uncommitted item not found: ' + m[1]],
  [/^长期分支上有 (\d+) 个未推送提交。确认要连同提交一起迁移吗？迁移会把 (.*?) 回退到上游位置。$/, (m) => 'The long-lived branch has ' + m[1] + ' unpushed commits. Move them together with the commits? This rewinds ' + m[2] + ' to its upstream.'],
  [/^无法确定上游分支，无法安全回退 (.*?)；请手工处理。$/, (m) => 'Cannot determine the upstream branch; cannot safely rewind ' + m[1] + '; please handle it manually.'],
  [/^改动已切到 (.*?)，但恢复改动时有冲突；stash 仍保留，请手工处理冲突。$/, (m) => 'Changes were switched to ' + m[1] + ', but restoring changes hit a conflict; the stash is kept. Please resolve the conflict manually.'],
  [/^切换会覆盖本地改动(?:：(.*))?$/, (m) => 'Switching will overwrite local changes' + (m[1] ? ': ' + m[1].replace(/、/g, ', ') : '')],
  [/^本地没有分支：(.*)$/, (m) => 'No such local branch: ' + m[1]],
  [/^提交失败：(.*)$/, (m) => 'Commit failed: ' + m[1]],
  [/^暂存未提交改动失败：(.*)$/, (m) => 'Failed to stash uncommitted changes: ' + m[1]],
  [/^已切换到 (.*?)；本地改动与目标分支冲突，未能自动恢复，已原样保存在 stash（可用 git stash pop 取出后手动解决）。$/, (m) => 'Switched to ' + m[1] + '; local changes conflict with the target branch and could not be restored automatically. They are kept in the stash (use git stash pop and resolve manually).'],
  [/^切换到 (.*?) 会覆盖本地改动：(.*)$/, (m) => 'Switching to ' + m[1] + ' will overwrite local changes: ' + m[2].replace(/、/g, ', ')],
  [/^影响：有未提交项：(.*?)，合并被拦住。$/, (m) => 'Impact: there are uncommitted items: ' + m[1] + '; merging is blocked.'],
  [/^把该分支本地合并到 (.*)$/, (m) => 'Merge this branch locally into ' + m[1]],
  [/^影响：有 (\d+) 项用户决议暂不提交，不会进入合并。$/, (m) => 'Impact: there are ' + m[1] + ' items the user decided not to commit yet; they are not included in the merge.'],
  [/^已切换到 (.*)$/, (m) => 'Switched to ' + m[1]],
  [/^已删除 (.*)$/, (m) => 'Deleted ' + m[1]],
  [/^当前版本 (.*) 已高于目标分支的 (.*)，无需再次升级。$/, (m) => 'Current version ' + m[1] + ' is already ahead of the target branch version ' + m[2] + '; no further bump needed.'],
  [/^当前版本 (.*)；已批准的规则为「不自动建议」，不自动建议升级。$/, (m) => 'Current version ' + m[1] + '; the approved rule is "No automatic suggestion", so no bump is suggested.'],
  [/^建议将版本号从 (.*) 升级到 (.*)（(major|minor|patch)）。$/, (m) => 'Suggested version bump: ' + m[1] + ' -> ' + m[2] + ' (' + m[3] + ').'],
];

export function normalizeLanguage(tag) {
  const s = String(tag == null ? '' : tag).trim().toLowerCase().replace(/_/g, '-');
  if (!s) return null;
  if (s === 'zh' || s.startsWith('zh-')) return 'zh';
  if (s === 'en' || s.startsWith('en-')) return 'en';
  return null;
}

function preferenceLanguage(tag) {
  const s = String(tag == null ? '' : tag).trim().toLowerCase();
  if (!s || s === 'system' || s === 'auto' || s === 'default') return null;
  return normalizeLanguage(s) || 'en';
}

function findLocalePreference(desc) {
  const list = Array.isArray(desc) ? desc : desc && (desc.items || desc.settings || desc.entries);
  if (!Array.isArray(list)) return null;
  for (const it of list) {
    if (it && (it.ns === 'locale' || it.namespace === 'locale' || it.name === 'locale')) {
      const v = it.value;
      const pref = typeof v === 'string' ? v : v && (v.preference || v.language || v.locale);
      if (pref) return pref;
    }
  }
  return null;
}

export function resolveHostLanguage(adapter, env, intlLocale) {
  const e = env || process.env;
  let desc = null;
  try {
    if (adapter && typeof adapter.describeSettings === 'function') desc = adapter.describeSettings();
    else if (adapter && typeof adapter.get === 'function') {
      const settings = adapter.get('settings');
      if (settings && typeof settings.describe === 'function') desc = settings.describe({ redactSecrets: true });
    }
  } catch {}
  const pref = preferenceLanguage(findLocalePreference(desc));
  if (pref) return pref;
  for (const key of ['DSH_LANG', 'LC_ALL', 'LC_MESSAGES', 'LANG']) {
    const raw = e && e[key];
    if (raw) return normalizeLanguage(raw) || 'en';
  }
  let loc = intlLocale;
  if (loc == null) {
    try { loc = Intl.DateTimeFormat().resolvedOptions().locale; } catch { loc = 'en'; }
  }
  return normalizeLanguage(loc) || 'en';
}

export function translateHostString(s, lang) {
  if (typeof s !== 'string' || lang !== 'en' || !/[\u4e00-\u9fff]/.test(s)) return s;
  if (Object.prototype.hasOwnProperty.call(HOST_EN, s)) return HOST_EN[s];
  for (const [re, fn] of HOST_PATTERNS) {
    const m = re.exec(s);
    if (m) return fn(m);
  }
  if (s.includes('\n')) {
    const parts = s.split('\n');
    const out = parts.map((line) => translateHostString(line, lang));
    if (out.some((x, i) => x !== parts[i])) return out.join('\n');
  }
  return s;
}

export function localizeDeep(value, lang) {
  if (typeof value === 'string') return translateHostString(value, lang);
  if (Array.isArray(value)) return value.map((v) => localizeDeep(v, lang));
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    const out = {};
    for (const k of Object.keys(value)) out[k] = localizeDeep(value[k], lang);
    return out;
  }
  return value;
}

export function createHostI18n(adapter) {
  const lang = () => resolveHostLanguage(adapter);
  return {
    lang,
    t(key, vars) {
      const l = lang();
      let s = l === 'en' ? (HOST_EN[key] || key) : key;
      if (vars) for (const k of Object.keys(vars)) s = s.replaceAll('{' + k + '}', String(vars[k]));
      return s;
    },
    tr(s) { return translateHostString(s, lang()); },
  };
}

export function wrapService(service, i18n) {
  if (!service || !i18n) return service;
  const wrapped = {};
  for (const key of Object.keys(service)) {
    const raw = service[key];
    if (typeof raw !== 'function' || key === 'cwdFor') { wrapped[key] = raw; continue; }
    wrapped[key] = async function (...args) {
      try {
        const result = await raw.apply(service, args);
        return localizeDeep(result, i18n.lang());
      } catch (e) {
        if (e && typeof e === 'object' && typeof e.message === 'string') {
          try { e.message = translateHostString(e.message, i18n.lang()); } catch {}
        }
        throw e;
      }
    };
  }
  return wrapped;
}

export const TOOL_DESCRIPTION_ZH = '为当前仓库选择并管理 Git 分支模型：检测当前生效的模型/配置，选择模型（git-flow / GitHub Flow / GitLab Flow / trunk-based），按模型审计分支命名，执行分支命令，并为待处理改动决定工作分支。所有引擎均已本地移植（Rust），不需要外部 git-town/git-flow CLI。';
export const TOOL_PARAM_ZH = {
  action: 'detect：检查仓库/配置；select：应用分支模型；audit：检查分支命名；run：执行分支命令；ensure-branch：为待处理改动决定工作分支；task-plan：用户发出任务后的只读规划（当前分支、未合并候选、建议的类型/名称）；返回 needInput 且 reason 为 "no-model" 时，可邀请用户选分支模型（见 modelChoices）——用户不选就照常做任务，不停下当前任务；reason 为 "model-disabled" 时插件不介入；model-choice：记录用户的选择（not-now / disabled / reset）；merge-status：可合并性及 versionAdvice（status 为 "needs-policy" 时，可按 versionAdvice.choices 的 label + intro 用提问工具问用户采用哪种版本规则，选「暂不设置」→ action=version-policy defer:true；再调用 action=version-policy 带所选 id）；version-policy：读取或保存用户明确选择的版本升级规则（versionRule）；传 defer:true 记下「暂不设置」；用户未选择前不得假定默认规则；switch/rename/delete/merge：分支操作（rename/delete/merge 需要确认）。',
  model: 'action=select 时使用的模型。',
  engine: 'action=run 时使用的引擎。',
  command: "action=run 的命令，例如 'feature.start'、'release.finish'、'feature.list'，或 engine=gittown 的 git-town 命令。",
  type: '带 worktree 的 git-flow start 使用的分支类型（feature/release/hotfix/support）。',
  name: '简短分支名（start/finish，或 rename/delete/switch 的源分支）。',
  to: 'action=rename 的新分支名。',
  into: 'action=merge / merge-status 的目标分支覆盖（例如把子分支合回其任务分支）。',
  force: 'action=delete：用户确认后允许删除未合并分支。',
  guardAction: 'action=guard：查询、开启或关闭提交保护。',
  includeCommits: 'action=migrate-to-topic：同时把本地未推送提交迁离长期分支（会回退到上游；需要 confirm）。',
  intent: '待处理任务的简短描述，用于 action=task-plan / ensure-branch（帮助选择目标分支并建议类型/名称）。',
  versionRule: 'action=version-policy：用户在 versionAdvice.choices 中明确选择的版本升级规则 id；省略则读取当前规则。',
  defer: 'action=version-policy：传 true 记下用户选了「暂不设置」版本规则（之后不再每轮必问）。',
  choice: 'action=model-choice：not-now=这次先不用（继续任务）；disabled=以后都不用；reset=清除这条选择。',
  base: '可选的起点覆盖，用于 start / create（例如从当前任务分支分叉子分支）。',
  args: 'engine=gittown 命令的参数（例如分支名、父分支）。',
  worktree: '在隔离的 worktree 中启动新分支（git-flow start）。',
  shared: '选择 git-flow 时写入可提交的 .gitflow 文件。',
  confirm: '设为 true 才真正执行已标记的高危操作（select 的模型转换，或 run 的 *.finish 命令），需在用户确认预览后使用。否则这些操作返回 needConfirm 而不执行。',
  cwd: '仓库目录；默认使用会话目录。',
};
export const COMMAND_DESCRIPTION = {
  zh: '显示当前工作区仓库以用于 Git 分支规范',
  en: 'Show the current workspace repository for Git Branching Spec',
};

export function localizeToolDefinition(def, lang) {
  if (lang !== 'zh') return def;
  const params = def.parameters && def.parameters.properties ? def.parameters.properties : {};
  const props = {};
  for (const k of Object.keys(params)) {
    props[k] = Object.prototype.hasOwnProperty.call(TOOL_PARAM_ZH, k) ? { ...params[k], description: TOOL_PARAM_ZH[k] } : params[k];
  }
  return { ...def, description: TOOL_DESCRIPTION_ZH, parameters: { ...def.parameters, properties: props } };
}
