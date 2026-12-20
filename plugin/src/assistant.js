// Assistant-context contributions for the dsh-git-branch-spec plugin:
// a generic model-maintenance skill, an install/ops skill, and a static prompt
// section that points the agent at the repo's local model record. All content
// is generic — no personal configuration is embedded in the distributed package.

export const BRANCH_MODEL_SKILL = {
  name: 'git-branch-spec',
  description:
    'Follow and maintain the repository branch model recorded at .dsh/config/dsh-git-branch-spec/branch-model.json (git-flow / GitHub Flow / GitLab Flow / trunk-based). After the user states a task, plan the branch with git_branch_model action=task-plan.',
  whenToUse:
    'When the user starts a task in this repository, before editing code or creating/merging/finishing branches, or when maintaining the branch-model configuration.',
  source: 'runtime',
  content: [
    '# Git 分支规范（git-branch-spec）',
    '',
    '本仓库若存在 `.dsh/config/dsh-git-branch-spec/branch-model.json`，即声明了该仓库采用的分支模型。**开分支、合并、维护配置前先读取它，并遵循其中的 `model`、`longLived`、`topicBranches`（前缀/起点/合流目标）与 `naming` 规则。**',
    '',
    '## 四种模型的基础分支',
    '- git-flow：长期 `main` + `develop`；`feature` 从 `develop` 出、回合 `develop`；`release`/`hotfix` 从 `develop`/`main` 出，回合 `main` 与 `develop`。',
    '- github-flow：只有 `main`；`feature` 从 `main` 出、PR 合并回 `main`。',
    '- gitlab-flow：`main` + `staging` + `production`；`main` 合并后逐级 promote 到 `staging` → `production`。',
    '- trunk-based：只有 `main`；短期分支或直接提交主干。',
    '',
    '## 维护流程',
    '1. 打开面板/小窗时插件自动 reconcile：缺记录则按现有引擎配置采纳；配置漂移则按记录修复；补建缺失的必需长期分支；并审计分支命名。',
    '2. 通过插件入口（面板「手动新建分支」或 `git_branch_model` 工具）开/收分支时，按上述模型的起点与合流目标执行。',
    '3. 记录文件只存本地（被 `.git/info/exclude` 排除），不入库；换机器首次打开会依现有配置采纳。`trunk-based` 与 `github-flow` 的引擎配置相同，需依赖本记录区分。',
    '4. 任务驱动（核心）：用户发出任务后，先调用 `git_branch_model` 的 `action=task-plan`（带上 `intent` 描述任务）。它会返回当前分支、未合并的候选分支、以及建议的类型/名称。随后：',
    '   - 无模型（task-plan 返回 `needInput:true, reason:"no-model"`）时先询问：用提问工具按 `modelChoices` 的 `label` + `intro` 列出四种模型，并给「这次先不用」「以后都不用」两个选项。用户选了某个模型 → `action=select`，成功后再 `action=task-plan`。选「这次先不用」→ `action=model-choice` `choice=not-now`，然后照常做当前任务：改动留在当前分支，用普通 git 提交，不建分支、不装提交保护；这次不要再问，之后可自行按会话/任务判断要不要再邀请并说明理由。选「以后都不用」→ `action=model-choice` `choice=disabled`，此后不再问。',
    '   - 有把握时直接执行并一句话告知，不打断用户：恰好一个候选明显对应任务 → `action=switch` 切过去；任务能明确映射到唯一类型且能提炼出合法名称 → `action=create`（带 type/name）新建并切到该分支。',
    '   - 拿不准时才用提问工具问用户：类型有多个合理可能、无法从任务提炼名称、有多个同等相关的候选、或没有候选且任务不明确。',
    '   - 破坏性操作（删除、合并、重命名）无论多确定都先确认；删除未合并分支需二次确认并提示不可逆。',
    '   - 绝不再有「文件一改就自动建分支」的行为（该监听已移除）。',
    '   - 硬规则（可验证）：已应用模型或还没选过模型的仓库，每轮任务开始时必须先调一次 `action=task-plan`（带 `intent`），不得跳过；已停用的仓库不调 task-plan、插件不介入。任务完成且 `action=merge-status` 返回 `ready:true` 时必须用提问工具询问是否合并，不得静默结束。',
    '   - 自检：怀疑插件失效时运行 `node scripts/selfcheck.mjs`，它会实跑 detect → modelStatus → task-plan → merge-status 并逐步打印结果。',
    '',
    '## 分支策略决策矩阵',
    '- 模型策略为主：git-flow / GitHub Flow / GitLab Flow 不允许直接在长期分支（main/develop/staging/production）上改；trunk-based 允许直接改 main、不新建分支。',
    '- 分叉（新建）：新任务且没有匹配候选 → 新建（类型/名称按 task-plan 的 suggestion，有把握直接建）；要在长期分支上改 → 必须新建（trunk-based 除外）。',
    '- 工作分支优先级：唯一匹配候选 > 当前已是合适 topic 且与任务不冲突 → 继续 > 新建 > 仍不确定才问用户。',
    '- 子分支策略（跨等级任务）：当前在任务分支上、新任务属另一等级（如功能分支上来了 release/hotfix 这类独立发布单元）且当前分支干净 → 用 `action=create` 带 `base=当前任务分支` 分叉一条子分支去做，做完用 `action=merge` 带 `into=当前任务分支` 合回；这样高频改动不污染任务分支。当前分支已可无冲突合并时，也可先合并再分叉（备选）。',
    '- 小杂活（文档、文案、样式、排版、重构）不单独开分支，默认在当前任务分支上累积完成（与 feature 同级）。',
    '- 分支落后（`freshness.stale`）或工作区脏时不要硬塞：用提问工具让用户选（rebase / 子分支 / 新建）。',
    '- 合并：任务完成（改动已提交、工作区干净）且 `action=merge-status` 返回 `ready:true` → 用提问工具提示「可合并到 X」，确认后合并；不自动合并；合并后停在目标分支。',
    '   - 版本升级建议（任务完成、准备合并时）：调用 `action=merge-status` 后检查 `versionAdvice`。若 `status:"needs-policy"`，可以按 `versionAdvice.choices` 的 `label` + `intro` 询问用户采用哪种版本规则（给「暂不设置」选项）：用户选择后调用 `git_branch_model` `action=version-policy`、`versionRule=<所选 id>`，再重新调用 `action=merge-status`；用户选「暂不设置」→ 调用 `action=version-policy` 带 `defer:true`（本仓库记下），之后不再每轮必问，由你按会话/任务择时，想再问就先说理由。用户未批准规则前不得建议或修改版本号，也不要自行假定规则。若 `status:"suggest"`，在询问是否合并前先用提问工具说明当前版本、建议版本与依据并询问是否按建议升级；插件只给建议，未经用户确认不得自动改版本号。`status` 为 `already-bumped`、`no-bump`、`manual`、`no-change`、`deferred` 或 `unavailable` 时按 `message` 如实说明，不重复建议升级。',
    '- 任务完成：改动已提交 + 工作区干净 + 助手判断该任务已完成；有未提交改动时不提示合并。',
    '- 改动许可（界面里叫「提交保护」）按「分支所属类型的策略」校验：应用模型后插件在仓库 `.git/hooks` 装提交保护；长期分支直接提交、以及不合规的合流都会被拒绝（trunk-based、无模型、未纳入管理的分支、`--no-verify`、`DSH_GIT_BRANCH_SPEC_BYPASS=1` 除外）。',
    '- 用户明确说「这次就在 main 上提交」时：先说明会被提交保护拦下，并给出临时绕过方式（DSH_GIT_BRANCH_SPEC_BYPASS=1 或 git commit --no-verify），由用户拍板后执行，不得悄悄绕过。',
    '- 若当前已在长期分支且有改动：优先 `action=migrate-to-topic`（带 name/type）把改动迁到新分支；`includeCommits:true` 用于连同未推送提交一起迁移（需确认，会把长期分支回退到上游）。`action=guard` 可查/装/卸提交保护。',
    '',
    '## 自动化脚本（插件 `scripts/`）',
    '- `node scripts/branch-model.mjs status`：查看当前仓库模型记录与生效模型。',
    '- `node scripts/branch-model.mjs set <model>`：按模型生成/更新 `.dsh/config/dsh-git-branch-spec/branch-model.json`（补全字段）。',
    '- 需要修复配置漂移时，打开面板触发 reconcile，或按记录重新应用模型。',
  ].join('\n'),
};

export const SETUP_SKILL = {
  name: 'git-branch-spec-setup',
  description:
    'Verify and prepare dsh-git-branch-spec after installation: build the Rust sidecar, confirm git, and understand the local model-record fields.',
  whenToUse:
    'After installing or updating the dsh-git-branch-spec plugin, or when its panel/tool cannot run.',
  source: 'runtime',
  content: [
    '# Git 分支规范插件安装与自检（git-branch-spec-setup）',
    '',
    '安装本插件后，按以下项确认产物/字段已就绪：',
    '1. 预编译 sidecar：`bin/dsh-git-branch-spec-core.exe`（win-x64）。缺失时运行 `node scripts/build-core.mjs`（需 Rust 工具链），或改用对应平台的预编译产物。',
    '2. 系统 `git` 可用（`git --version`）。',
    '3. 插件在 DSH 中已启用；入口：设置页、左侧栏图标、输入框 chip。',
    '4. 每仓库的模型记录由插件在打开时自动创建/维护（`.dsh/config/dsh-git-branch-spec/branch-model.json`），无需手动填字段；需要手工补字段时用 `node scripts/branch-model.mjs set <model>`。',
    '',
    '自检脚本：`node scripts/setup.mjs` 逐项检查并给出修复建议；`node scripts/setup.mjs --build` 会在 sidecar 缺失时尝试构建。',
  ].join('\n'),
};

export const PROMPT_SECTION_TEXT =
  '【Git 分支规范】用户发出任务后先调用 `git_branch_model` action=task-plan（带 intent）获取候选分支与建议。若返回 needInput:true 且 reason:"no-model"，用提问工具按 modelChoices 的 label + intro 列四种模型并加「这次先不用」「以后都不用」两个选项：选了模型 → action=select 后重新 task-plan；选「这次先不用」→ action=model-choice choice=not-now，然后照常做任务（改动留当前分支、普通 git 提交，不建分支、不装提交保护），这次不要再问，之后可自行按会话/任务择时再邀请并说明理由；选「以后都不用」→ action=model-choice choice=disabled，此后不再问；reason:"model-disabled" 表示已停用，不调 task-plan、插件不介入。按模型策略与优先级决定工作分支：有把握直接建/切并告知，拿不准才用提问工具问用户。任务完成且工作区干净时用 action=merge-status：先看 versionAdvice；若 status:"needs-policy"，可按 choices 的 label + intro 问版本规则（给「暂不设置」）：选后 action=version-policy 带 versionRule=所选 id 并重新 merge-status；选「暂不设置」→ action=version-policy 带 defer:true，之后由你按会话/任务择时再问并说理由，不每轮必问；用户未批准规则前不得建议或改版本号。若 status:"suggest"，询问合并前先说明当前版本、建议版本与依据并问是否升级（插件只建议、不自动改版本号）；然后可无冲突合并再询问是否合并。删除/合并/重命名一律先确认。改动许可（界面叫「提交保护」）按分支类型策略校验：插件已装提交保护，长期分支直接提交与不合规合流都会被拦；若当前在长期分支，先 migrate-to-topic 把改动迁到新分支。用户明确说「这次就在 main 上提交」时，先说明会被提交保护拦下并给出临时绕过方式（DSH_GIT_BRANCH_SPEC_BYPASS=1 或 git commit --no-verify），由用户拍板后执行。硬规则：已应用模型或还没选过模型的仓库每轮任务开始必须先 task-plan（已停用的仓库不调）；任务完成必须 merge-status 并询问合并，不得静默结束。怀疑失效时运行 `node scripts/selfcheck.mjs` 自检。详细流程见 `git-branch-spec` skill。';

// ---------------------------------------------------------------------------
// Bilingual assistant content. Chinese is the source language; English mirrors
// every rule and command. Static registration happens at plugin load time.

const ZH_BRANCH_MODEL_SKILL = {
  ...BRANCH_MODEL_SKILL,
  description: '遵循并维护记录在 .dsh/config/dsh-git-branch-spec/branch-model.json 的仓库分支模型（git-flow / GitHub Flow / GitLab Flow / trunk-based）。用户发出任务后，先用 git_branch_model action=task-plan 规划分支。',
  whenToUse: '用户在本仓库开始任务时、修改代码或创建/合并/收尾分支前，或维护分支模型配置时。',
};

const ZH_SETUP_SKILL = {
  ...SETUP_SKILL,
  description: '安装或更新 dsh-git-branch-spec 后验证并准备环境：构建 Rust sidecar、确认 git 可用，并了解本地模型记录字段。',
  whenToUse: '安装或更新 dsh-git-branch-spec 插件后，或面板/工具无法运行时。',
};

const EN_BRANCH_MODEL_SKILL = {
  name: 'git-branch-spec',
  description: BRANCH_MODEL_SKILL.description,
  whenToUse: BRANCH_MODEL_SKILL.whenToUse,
  source: 'runtime',
  content: [
    '# Git Branching Spec (git-branch-spec)',
    '',
    'If this repository contains \`.dsh/config/dsh-git-branch-spec/branch-model.json\`, it declares the branch model used by the repository. **Read it before creating branches, merging, or maintaining configuration, and follow its \`model\`, \`longLived\`, \`topicBranches\` (prefix/start point/merge target) and \`naming\` rules.**',
    '',
    '## Base branches of the four models',
    '- git-flow: long-lived \`main\` + \`develop\`; \`feature\` starts from \`develop\` and merges back to \`develop\`; \`release\`/\`hotfix\` start from \`develop\`/\`main\` and merge into \`main\` and \`develop\`.',
    '- github-flow: only \`main\`; \`feature\` starts from \`main\` and merges back via PR.',
    '- gitlab-flow: \`main\` + \`staging\` + \`production\`; after merging to \`main\`, promote step by step to \`staging\` → \`production\`.',
    '- trunk-based: only \`main\`; short-lived branches or direct commits to the trunk.',
    '',
    '## Maintenance flow',
    '1. When the panel/popover opens, the plugin reconciles automatically: adopts existing engine config if no record exists; repairs config drift from the record; creates missing required long-lived branches; and audits branch names.',
    '2. When creating/finishing branches through plugin entry points (panel "Create branch manually" or the \`git_branch_model\` tool), follow the model start points and merge targets above.',
    '3. The record file is local only (excluded via \`.git/info/exclude\`) and is not committed. On a new machine the first open adopts the existing config. \`trunk-based\` and \`github-flow\` share the same engine config, so this record distinguishes them.',
    '4. Task-driven (core): after the user states a task, first call \`git_branch_model\` with \`action=task-plan\` (pass \`intent\` describing the task). It returns the current branch, unmerged candidate branches, and a suggested type/name. Then:',
    '   - When there is no model (task-plan returns `needInput:true, reason:"no-model"`), ask first: use the question tool with `modelChoices` `label` + `intro` to list the four models and add two options: "Not this time" and "Never again". A chosen model → `action=select`, then `action=task-plan`. "Not this time" → `action=model-choice` `choice=not-now`, then carry on with the task in plain git (changes stay on the current branch, ordinary git commit, no new branch, no submission protection); do not ask again this time; later you may re-invite at your own judgement and say why. "Never again" → `action=model-choice` `choice=disabled`; never ask again.',
    '   - When confident, act directly and tell the user in one sentence without interrupting: exactly one candidate clearly matches the task → \`action=switch\` to it; the task maps clearly to one type and a valid name can be derived → \`action=create\` (with type/name) and switch to it.',
    '   - Ask the user with the question tool only when unsure: multiple plausible types, no name can be derived from the task, several equally relevant candidates, or no candidates and an unclear task.',
    '   - Destructive operations (delete, merge, rename) always require confirmation no matter how certain; deleting an unmerged branch needs a second confirmation warning that it is irreversible.',
    '   - Never create branches automatically on file changes again (that watcher was removed).',
    '   - Hard rules (verifiable): in a repository with an applied model, or one with no model chosen yet, every task round must start with `action=task-plan` (with `intent`) and must not skip it; a disabled repository does not call task-plan and the plugin stays out. When the task is done and `action=merge-status` returns `ready:true`, ask with the question tool whether to merge; never end silently.',
    '   - Self-check: if you suspect the plugin is not working, run \`node scripts/selfcheck.mjs\`; it runs detect → modelStatus → task-plan → merge-status and prints each step.',
    '',
    '## Branch strategy decision matrix',
    '- Model policy first: git-flow / GitHub Flow / GitLab Flow do not allow direct edits on long-lived branches (main/develop/staging/production); trunk-based allows direct edits on main without a new branch.',
    '- Fork (create): new task with no matching candidate → create (type/name from task-plan suggestion; create directly when confident); editing on a long-lived branch → must create (except trunk-based).',
    '- Working branch priority: unique matching candidate > current branch is a suitable topic and does not conflict with the task → continue > create > ask the user only if still uncertain.',
    '- Sub-branch strategy (cross-level tasks): when on a task branch and the new task belongs to another level (e.g. an independent release/hotfix arrives on a feature branch) and the current branch is clean → use \`action=create\` with \`base=current task branch\` to fork a sub-branch, then \`action=merge\` with \`into=current task branch\` to merge back; this keeps frequent changes out of the task branch. If the current branch can merge without conflicts, merging first and then forking is also an option.',
    '- Small chores (docs, copy, styles, layout, refactoring) do not get their own branch; accumulate them on the current task branch by default (same level as feature).',
    '- Do not force work when the branch is behind (\`freshness.stale\`) or the working tree is dirty: ask the user with the question tool (rebase / sub-branch / new branch).',
    '- Merge: when the task is complete (changes committed, working tree clean) and \`action=merge-status\` returns \`ready:true\` → use the question tool to offer "can merge into X"; merge after confirmation; never auto-merge; stay on the target branch after merging.',
    '   - Version bump advice (when the task is complete and preparing to merge): after calling `action=merge-status`, inspect `versionAdvice`. If `status:"needs-policy"`, you may use the question tool with `versionAdvice.choices` `label` + `intro` to ask the user which version rule to adopt (include a "Not now" option); after the user chooses, call `git_branch_model` `action=version-policy` with `versionRule=<chosen id>`, then call `action=merge-status` again. If the user picks "Not now", call `action=version-policy` with `defer:true` (recorded for this repo); afterwards do not ask every time — re-ask at your own judgement and say why. Never suggest or change a version before the user approves a rule, and never assume a rule. If `status:"suggest"`, before asking whether to merge, use the question tool to explain the current version, suggested version and reason, and ask whether to bump as suggested; the plugin only advises and must not change versions without user confirmation. For `already-bumped`, `no-bump`, `manual`, `no-change`, `deferred` or `unavailable`, report `message` as-is and do not suggest another bump.',
    '- Task completion: changes committed + working tree clean + the assistant judges the task complete; do not offer merging with uncommitted changes.',
    '- Change permission (called submission protection in the UI) is enforced against the policy of the branch type: after applying a model the plugin installs submission protection in the repository `.git/hooks`; direct commits on long-lived branches and non-compliant merges are rejected (except trunk-based, no model, unmanaged branches, `--no-verify`, `DSH_GIT_BRANCH_SPEC_BYPASS=1`).',
    '- If the user explicitly says "commit directly on main this time": first say that submission protection will block it, give the temporary bypass (DSH_GIT_BRANCH_SPEC_BYPASS=1 or git commit --no-verify), and let the user decide; never bypass quietly.',
    '- If already on a long-lived branch with changes: prefer \`action=migrate-to-topic\` (with name/type) to move changes to a new branch; \`includeCommits:true\` moves unpushed commits too (requires confirmation; rewinds the long-lived branch to upstream). \`action=guard\` checks/installs/removes submission protection.',
    '',
    '## Automation scripts (plugin \`scripts/\`)',
    '- \`node scripts/branch-model.mjs status\`: view the repository model record and effective model.',
    '- \`node scripts/branch-model.mjs set <model>\`: generate/update \`.dsh/config/dsh-git-branch-spec/branch-model.json\` for a model (fills all fields).',
    '- To repair config drift, open the panel to trigger reconcile, or re-apply the model from the record.',
  ].join('\n'),
};

const EN_SETUP_SKILL = {
  name: 'git-branch-spec-setup',
  description: SETUP_SKILL.description,
  whenToUse: SETUP_SKILL.whenToUse,
  source: 'runtime',
  content: [
    '# Git Branching Spec plugin installation and self-check (git-branch-spec-setup)',
    '',
    'After installing the plugin, verify that these artifacts and fields are ready:',
    '1. Prebuilt sidecar: \`bin/dsh-git-branch-spec-core.exe\` (win-x64). If missing, run \`node scripts/build-core.mjs\` (requires the Rust toolchain) or use the prebuilt artifact for your platform.',
    '2. System \`git\` is available (\`git --version\`).',
    '3. The plugin is enabled in DSH; entry points: settings page, left sidebar icon, composer chip.',
    '4. The per-repository model record is created/maintained automatically when the plugin opens it (\`.dsh/config/dsh-git-branch-spec/branch-model.json\`); no manual fields needed. To fill fields manually use \`node scripts/branch-model.mjs set <model>\`.',
    '',
    'Self-check script: \`node scripts/setup.mjs\` checks each item and gives repair advice; \`node scripts/setup.mjs --build\` tries to build when the sidecar is missing.',
  ].join('\n'),
};

const EN_PROMPT_SECTION_TEXT =
  '[Git Branching Spec] After the user states a task, first call `git_branch_model` action=task-plan (with intent) to get candidate branches and suggestions. If it returns needInput:true and reason:"no-model", use the question tool with modelChoices label + intro to list the four models plus two options: "Not this time" and "Never again". A chosen model → action=select then task-plan again; "Not this time" → action=model-choice choice=not-now, then carry on with the task (changes stay on the current branch, ordinary git commit, no new branch, no submission protection); do not ask again this time, and later you may re-invite at your own judgement and say why; "Never again" → action=model-choice choice=disabled, never ask again; reason:"model-disabled" means disabled — do not call task-plan, the plugin stays out. Choose the working branch by model policy and priority: create/switch directly when confident and tell the user; ask only when unsure. When the task is complete and the working tree is clean, use action=merge-status and first inspect versionAdvice: if status:"needs-policy", you may ask with the question tool using choices label + intro which version rule to adopt (include "Not now"); after a choice call action=version-policy with versionRule=<chosen id> and re-run merge-status; if the user picks "Not now", call action=version-policy with defer:true — later re-ask at your own judgement with a reason, not every time; never suggest or change a version before the user approves a rule. If status:"suggest", before asking about merging explain the current version, suggested version and reason and ask whether to bump (the plugin only advises and never changes versions automatically). Then ask whether to merge if it can merge without conflicts. Always confirm delete/merge/rename first. Change permission (called submission protection in the UI) is checked against branch-type policy: the plugin installs submission protection; direct commits on long-lived branches and non-compliant merges are blocked. If already on a long-lived branch, first use migrate-to-topic to move changes to a new branch. If the user explicitly says "commit directly on main this time", first say submission protection will block it, give the temporary bypass (DSH_GIT_BRANCH_SPEC_BYPASS=1 or git commit --no-verify), and let the user decide. Hard rules: in a repo with an applied model or none chosen yet, every task round starts with task-plan (a disabled repo does not call it); when complete use merge-status and ask about merging; never end silently. If you suspect a failure, run `node scripts/selfcheck.mjs`. See the `git-branch-spec` skill for the full flow.';

export function buildAssistantContent(lang) {
  const en = String(lang || '').toLowerCase().startsWith('en');
  return {
    branchModelSkill: en ? EN_BRANCH_MODEL_SKILL : ZH_BRANCH_MODEL_SKILL,
    setupSkill: en ? EN_SETUP_SKILL : ZH_SETUP_SKILL,
    promptSectionText: en ? EN_PROMPT_SECTION_TEXT : PROMPT_SECTION_TEXT,
  };
}
