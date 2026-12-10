# ADR 0008：面板/小窗用轻量汇总接口（/overview）替代重复检测

## Context

- 实测（本机，空仓库 gbs-test）：Rust `detect` 单次约 500ms，每条 Node `git` 命令约 100ms。
- 旧前端加载是串行的：小窗 `/detect`(≈0.66s) → `/model/status`(≈0.82s) → `/branches`(≈1.1s)，约 2.6s 才从「无分支」变成 main；主面板同样重复 `detect`，且 `/merge/status`(≈0.9s) 串在分支显示之后。
- 根因是同一个「检测」在一次页面加载里被重复做了 2–3 次（`modelStatus`、`listBranches` 内部各自又调 `detect`）。

## Decision

- 新增服务方法 `overview(cwd)` 与路由 `/overview`：用文件系统读取 `.git/HEAD`（支持 unborn 分支与 worktree 的 `.git` 文件）加一次 `git for-each-ref`，再读模型记录，一次性返回仓库 / 当前分支 / 分支列表 / unborn / 生效模型。
- 仅当**没有模型记录**时，才调用一次 Rust `detect` 做启发式模型识别（未配置过的仓库首屏可接受约 0.6s；已应用模型后走记录，约 0.1s）。
- 面板与小窗初次加载、以及应用/清除/切换/建仓/建分支后的刷新，都只调 `/overview` 一次；`/merge/status` 改为后台单独加载，不再阻挡分支显示。
- 工具 `git_branch_model` 与 `modelStatus` 继续使用 Rust `detect`，语义不变。

## Consequences

- 首屏分支显示从 1–3s 降到约 0.1s（本机实测 `overview` ≈ 90–105ms）。
- 不引入客户端缓存，不会出现短暂陈旧；数据来自当前文件系统与 git 引用。
- `overview` 需要覆盖 worktree（`.git` 文件 + commondir）与子目录工作区；如遇异常仓库仍可通过既有 `/detect` 回退排障。

## Considered Options

- **只做前端并行 + 服务端短时缓存**：仍受 0.5s Rust detect 下限约束（约 0.5–0.6s），已否决。
- **乐观显示上次结果再校正**：首屏更快，但极端情况下会短暂显示旧分支名，已否决。
- **改 Rust detect 降低耗时**：Rust 源码不在本仓、需重建 sidecar，成本高，暂不做。
