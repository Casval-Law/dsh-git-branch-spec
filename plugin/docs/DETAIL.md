# Git 分支模型插件

> 依赖来源与许可（摘要）：本插件包含从 **git-flow-next**（BSD-2-Clause，© 2024 git-flow-next contributors，含 git-flow AVH / nvie 归属）与 **Git Town**（MIT，© 2014-2024 the Git Town creators）移植的代码。完整许可全文与逐文件来源见插件包内 `THIRD-PARTY-NOTICES.md` 及仓库 `docs/port/PROVENANCE.md`。仅移植分支模型所需逻辑，不整包直接包含第三方源码。

## 功能

在 DSH 的设置页提供「分支模型」面板，并注册 `git_branch_model` 智能体工具，用于对某个仓库：

- **检测**：识别当前分支、是否为 git 仓库、本地分支，以及是否已有 git-flow 配置（存储于本地 `git config gitflow.*`）或 Git Town 配置（`git-town.toml`）。
- **选型**：选择 git-flow / GitHub Flow / GitLab Flow / trunk-based 之一并落地配置。
- **开分支**：按类型（feature/release/hotfix/support）创建 git-flow 分支。
- **分支体检**：对 git-flow 配置检查本地分支命名是否符合配置的前缀约定。

## 引擎与实现

- 后端是随插件分发的 **Rust sidecar**（`bin/dsh-git-flow-manage-core.exe`，win-x64），由 Node 桥以换行分隔 JSON-RPC 调用；sidecar 按请求的 `cwd` 在指定仓库内执行。
- git-flow 核心命令（init/config、feature/release/hotfix/support 的 start/finish/list）为**移植实现**，语义源自 git-flow-next（BSD-2-Clause）。
- GitHub Flow / GitLab Flow / trunk-based 目前支持「选型 + 写 `git-town.toml`」；执行 Git Town 命令时委托外部 `git-town` CLI（未安装会给出明确提示）。更深命令移植在溯源表标记为 planned。

## 用法

1. 打开 设置 → 分支模型。
2. 在「仓库」填仓库路径（留空使用应用默认工作目录），点「检测」。
3. 选择模型点「应用」；或选类型、填分支名点「开始」；点「分支体检」检查命名。

也可让助手调用工具 `git_branch_model`，参数 `action`（detect/select/audit/run）等；需要独立工作树时用工具的 `worktree: true`（经 DSH worktrees 服务，需在会话中执行）。

## 限制（如实说明）

- sidecar 为 win-x64 预编译产物；其它平台需用 `node scripts/build-core.mjs` 重新编译。
- **体检**当前只对 git-flow 前缀做检查；GitHub/GitLab/trunk-based 的体检为占位（返回空违规）。
- **工作树**仅智能体工具路径支持（需要会话 agent）；设置页面板不提供工作树开关。
- 面板与工具通过本地 HTTP 路由（GET + 查询参数）调用后端；这是面向本机单用户的桌面场景，请仅在可信本机使用，并只指向受信仓库路径。
- Git Town 三模型执行命令需另行安装 `git-town` CLI。
