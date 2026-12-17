# ADR 0006：手动新建分支按已应用模型生成类型与前缀

## Context

- 手动新建分支的类型下拉此前固定为 feature/release/hotfix/support 四项，与已应用的模型无关；在 GitHub Flow / GitLab Flow / Trunk-Based 下会给出该模型并不存在的类型。
- `createBranch` 对非 git-flow 模型统一走 Git Town `hack`，按输入名原样创建、从 main 出、不加前缀；即便下拉给了 `hotfix` 也不会加 `hotfix/`，名不副实。
- 面板「③ 手动新建分支」无论何种模型都硬发 git-flow 的 `type.start`，在非 git-flow 仓库会直接报错。

## Decision

- 分支类型集合随模型（`MODELS.topicTypes`）：git-flow 4 类、GitHub Flow 仅 feature、GitLab Flow feature+hotfix、Trunk-Based 无命名类型。
- UI 仅当类型 ≥2 时才显示下拉；恰 1 种时隐藏下拉并自动套用该唯一类型（GitHub Flow 自动 `feature/`）；0 种时隐藏下拉、不加前缀，只给短提示。
- `service.createBranch`：git-flow 仍用 `type.start`；非 git-flow **仅在显式给出类型时**按模型规则补前缀（GitHub `feature/`、GitLab `feature/`/`hotfix/`），从 main 建；未给类型的调用（如 ensure-branch）行为不变。
- 面板「③」改用 `/branch/create`（模型感知），不再硬发 git-flow 命令；需先应用模型。
- 确认文案显示**最终分支全名（含前缀）**与起点。

## Consequences

- 手动创建的分支名符合所属模型的规范，避免裸名导致的体检违规。
- Trunk-Based 仍可创建临时短期分支；ensure-branch 的既有行为不受影响。
- 面板与小窗共用同一套类型/前缀推导（`branchTypesFor` / `branchPlan`）。

## Considered Options

- **只隐藏非 git-flow 的类型下拉、但不加前缀**：GitLab Flow 的 `hotfix/` 约定会落空，已否决。
- **所有模型都硬走 git-flow `type.start`**：非 git-flow 仓库直接报错，已否决。
