// Assistant-context contributions for the dsh-git-branch-spec plugin:
// a generic model-maintenance skill, an install/ops skill, and a static prompt
// section that points the agent at the repo's local model record. All content
// is generic — no personal configuration is embedded in the distributed package.

export const BRANCH_MODEL_SKILL = {
  name: 'git-branch-spec',
  description:
    'Follow and maintain the repository branch model recorded at .dsh/config/dsh-git-branch-spec/branch-model.json (git-flow / GitHub Flow / GitLab Flow / trunk-based).',
  whenToUse:
    'Before creating, merging, or finishing branches in this repository, or when maintaining the branch-model configuration.',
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
    '- trunk-based：只有 `main`；极短分支或直接提交主干。',
    '',
    '## 维护流程',
    '1. 打开面板/小窗时插件自动 reconcile：缺记录则按现有引擎配置采纳；配置漂移则按记录修复；补建缺失的必需长期分支；并审计分支命名。',
    '2. 通过插件入口（面板「手动新建分支」或 `git_branch_model` 工具）开/收分支时，按上述模型的起点与合流目标执行。',
    '3. 记录文件只存本地（被 `.git/info/exclude` 排除），不入库；换机器首次打开会依现有配置采纳。`trunk-based` 与 `github-flow` 的引擎配置相同，需依赖本记录区分。',
    '4. 应用模型后自动管理：在改动代码或提交前，先调用 `git_branch_model` 的 `action=ensure-branch` 判断改动应落在哪条分支；若返回 `needInput`（无模型 / 缺分支名 / detached 等），先用提问工具向用户确认，再执行。手动新建分支只是覆盖手段。',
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
  '【Git 分支规范】若当前仓库存在 `.dsh/config/dsh-git-branch-spec/branch-model.json`，开分支/合并前先读取它，并按其 model、longLived、topicBranches（前缀/起点/合流目标）与 naming 规则执行；改代码/提交前先用 `git_branch_model` action=ensure-branch 判断落点，拿不准先问用户。详细流程见 `git-branch-spec` skill。';
