# 插件自有本地模型记录 + 打开即自愈的自动维护

## Context

要让「插件自动维护仓库使用所选分支模型」，必须先可靠地知道「当前模型」，并能切换、能自愈、能让助手遵照执行。现状有四个硬约束：

- `detect` 无法区分 trunk-based 与 github-flow——两者写的 `git-town.toml` 完全相同（`[branches] main="main"`），`gittown::detect` 只能按是否含 `production` 猜出 gitlab/github。
- 现有 `select` 只写目标引擎配置，**不清除另一套引擎配置**；直接切换会出现 `.gitflow` 与 `git-town.toml` 并存。
- 插件纯请求驱动，没有后台监视，「自动维护」并不存在。
- 第三方插件不能 `require('@deepseek-ai/dsh-client-ui-primitives')`，图标须自带；`ctx.systemPrompt` 的组装上下文没有 cwd，无法按仓库动态拼提示。

## Decision

- **权威记录**：仓库本地 `.dsh/config/dsh-git-branch-spec/branch-model.json`（可读 JSON，含 model/长期分支/临时分支规则），不入库（`.git/info/exclude` 排除），作为「期望态」。
- **应用到 / 转换**：首次应用单击即写入；从已应用模型切到另一个 = **转换**，二次确认并显式展示预期结果与风险。转换为**配置级互换**（清旧引擎配置 + 写新配置）+ **补建新模型必需的长期分支**（git-flow 的 develop、GitLab 的 production/staging），**不删除任何旧分支**。
- **自动维护**：打开面板/小窗时 reconcile——缺记录按现有配置采纳、配置漂移按记录修复、补建必需长期分支、审计命名；无常驻后台。
- **助手上下文**：插件用 `ctx.skills.register` 注册通用 skill，用 `ctx.systemPrompt.section` 注入静态指引（读本地记录），并提供 `scripts/` 自动化脚本；个人配置不入库、不进分发物。

## Consequences

- 解决了 trunk/github 无法区分的问题（记录可精确表达四模型）。
- 转换是「最安全且可用」的取舍：只动配置与分支引用，不丢数据；代价是旧模型专属分支（如 develop）会遗留为普通分支，需使用者自行决定去留。
- reconcile 依赖记录为期望态；记录缺失时退化为检测（trunk 首次可能显示为 github），用户显式应用一次后即精确。
- skill/systemPrompt 均为通用内容；不同机器/新 clone 首次打开按现有配置采纳。

## Considered Options

- **仅靠 detect 猜**：无法区分 trunk-based，且切换不清旧配置，会留下双配置。否决。
- **改 `git-town.toml` 写法让 trunk 可辨**：偏离上游 git-town 语义，可能破坏兼容。否决。
- **后台常驻监听自动修复**：更「自动」，但太重、可能与其它操作冲突、易打扰。暂不采用。
