# 同时覆盖 git-flow-next 与 Git Town 两套引擎

## Context

常见分支模型分散在两个工具里：git-flow-next 提供 git-flow（feature/release/hotfix/support 等），Git Town 提供 GitHub Flow / GitLab Flow / trunk-based 等高阶模型与栈式分支。没有单一工具覆盖全部四类模型。

## Decision

两引擎都纳入本插件，四类模型（git-flow / GitHub Flow / GitLab Flow / trunk-based）全部可选用，由统一注册表做「模型 → 引擎」路由。

## Consequences

- 移植与测试工作量翻倍；两引擎按 crate 隔离（`gitflow` / `gittown`），共用 `gf-core` 抽象。
- 体检与开分支需按所选模型的引擎分别落到正确的配置格式（`.gitflow` / `git-town.toml`）。
