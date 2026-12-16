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
    '   - 无模型（task-plan 返回 `needInput:true, reason:"no-model"`）时先询问：用提问工具按 `modelChoices` 的 `label` + `intro` 问用户要不要选一个分支模型（给「先不选」选项）。同意后 `action=select` 选型，成功后再 `action=task-plan`；拒绝就停手，不得 `action=create`。',
    '   - 有把握时直接执行并一句话告知，不打断用户：恰好一个候选明显对应任务 → `action=switch` 切过去；任务能明确映射到唯一类型且能提炼出合法名称 → `action=create`（带 type/name）新建并切到该分支。',
    '   - 拿不准时才用提问工具问用户：类型有多个合理可能、无法从任务提炼名称、有多个同等相关的候选、或没有候选且任务不明确。',
    '   - 破坏性操作（删除、合并、重命名）无论多确定都先确认；删除未合并分支需二次确认并提示不可逆。',
    '   - 绝不再有「文件一改就自动建分支」的行为（该监听已移除）。',
    '   - 硬规则（可验证）：每轮任务开始时必须先调一次 `action=task-plan`（带 `intent`），不得跳过；任务完成且 `action=merge-status` 返回 `ready:true` 时必须用提问工具询问是否合并，不得静默结束。',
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
    '- 任务完成：改动已提交 + 工作区干净 + 助手判断该任务已完成；有未提交改动时不提示合并。',
    '- 改动许可是按「分支所属类型的策略」校验的硬保障：应用模型后插件在仓库 `.git/hooks` 装受管校验；长期分支直接提交、以及不合规的合流都会被拒绝（trunk-based、无模型、未纳入管理的分支、`--no-verify`、`DSH_GIT_BRANCH_SPEC_BYPASS=1` 除外）。',
    '- 若当前已在长期分支且有改动：优先 `action=migrate-to-topic`（带 name/type）把改动迁到新分支；`includeCommits:true` 用于连同未推送提交一起迁移（需确认，会把长期分支回退到上游）。`action=guard` 可查/装/卸该保护。',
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
  '【Git 分支规范】用户发出任务后先调用 `git_branch_model` action=task-plan（带 intent）获取候选分支与建议；若返回 needInput:true 且 reason:"no-model"，先用提问工具问用户要不要选分支模型（按 modelChoices 的 label + intro 列出，给「先不选」），同意后 action=select 选型并重新 task-plan，拒绝则停手、不得 action=create；按模型策略与优先级决定在工作分支：有把握直接建/切并告知，拿不准才用提问工具问用户。任务完成且工作区干净时用 action=merge-status 判断，可无冲突合并再询问是否合并。删除/合并/重命名一律先确认。改动许可按分支类型的策略校验：插件已装 git 钩子，长期分支直接提交与不合规合流都会被拦；若当前在长期分支，先 migrate-to-topic 把改动迁到新分支。硬规则：每轮任务开始必须先 task-plan，任务完成必须 merge-status 并询问合并，不得静默结束；怀疑失效时运行 `node scripts/selfcheck.mjs` 自检。详细流程见 `git-branch-spec` skill。';
