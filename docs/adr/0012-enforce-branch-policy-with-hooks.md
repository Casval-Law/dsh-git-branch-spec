# 用 git 钩子把「分支改动许可」变成硬约束

## Context

插件一直有「任务驱动 + 模型策略」这套分支规则，但它只体现在提示词与工具返回值里：助手不调用 `task-plan` 就完全没有约束，`git commit` 在 main 上照样成功。实际发生过一次：用户在 main 上发起任务，助手没有拦，用户自己及时切到特征分支才没有污染主分支。这说明「只靠建议」不足以保证核心能力。

同时，规则不能被写死成「主分支不可改」：每种模型对**哪类分支允许直接提交、哪类分支允许合入哪里**都有不同规定（例如 git-flow 的 feature 只能合 develop，release/hotfix 可合 main 与 develop；GitLab Flow 只允许 main → staging → production 的晋级）。校验必须按「分支所属类型」的模型策略判定。

## Decision

- 应用模型时，插件在仓库 `.git/hooks` 安装**受管校验块**：
  - `pre-commit`：判定当前分支是否允许**直接提交**（按 `commitPolicy[role]`）；
  - `commit-msg`：判定**合并**是否允许（按源分支类型的 `mergeTo` 与长期分支间的 `promotions`）。之所以不用 `pre-merge-commit`，是因为该钩子执行时 `MERGE_HEAD`/`MERGE_MSG` 尚未写入（实测 git 2.56），拿不到合并来源。
- 策略来源是模型记录本身（`commitPolicy`、`topicBranches[].mergeTo`、`promotions`），评估器 `plugin/scripts/branch-policy.mjs` 不含任何分支名硬编码；新增模型只需补记录字段。
- 角色分三类：长期分支 / 临时分支 / **未纳入管理**（不符合任何前缀且非长期）。未纳入管理的分支按「放行但标记」处理，不阻断用户的临时用法。
- 保留用户既有钩子：改名 `*.dsh-backup`，受管块之后链式执行；卸载时恢复原名。
- 提供**一键迁移**（`migrate-to-topic`）：把长期分支上的未提交改动（可选连同未推送提交）迁到新临时分支，主分支恢复干净。
- 绕过通道：`DSH_GIT_BRANCH_SPEC_BYPASS=1` 或 `--no-verify`；被拦的合并会留下合并状态，提示里给出 `git merge --abort`。

## Consequences

- 核心规范变成可验证的硬约束，且与模型绑定的策略一致，不依赖助手是否记得调用工具，也不靠写死分支名。
- 装钩子是写仓库文件（`.git/hooks`），属于侵入性操作，因此：安装/卸载都要显式确认；原有钩子必须备份并继续执行；卸载必须能完整还原。
- 迁移涉及 `git stash` 与（可选）`reset --hard`，后者会移动长期分支指针，必须二次确认且要求存在 upstream。
- 钩子只覆盖 `commit`/合并提交，覆盖不到 fast-forward 合流、rebase、手动改文件后 `--no-verify` 等路径；这些列在文档边界里。

## Considered Options

- **只加强提示词**：仍是软约束，助手跳过就失效。否决。
- **在 DSH 层拦截 shell 命令**：依赖宿主钩子能力，且覆盖不到用户在终端里直接提交。否决。
- **把规则写死为「main/develop 不可改」**：无法表达各模型差异（如 trunk-based 允许直接改 main、GitLab Flow 的晋级路径）。否决。
- **用 pre-merge-commit 校验合并**：实测该钩子拿不到合并来源，改用 commit-msg。否决。
- **钩子拦截 + 自动静默迁移**：会让分支在用户不知情时被创建/移动，违背「未确认即不生效」的原则。改为显式一键迁移。
