# Git 分支模型插件

## 功能

在 DSH 的设置页提供「分支模型」面板，并注册 `git_branch_model` 智能体工具，用于对某个仓库：

- **检测**：识别当前分支、是否为 git 仓库、是否已有 git-flow 配置（`.gitflow`）或 Git Town 配置（`git-town.toml`）。
- **选型**：选择 git-flow / GitHub Flow / GitLab Flow / trunk-based 之一并落地配置。
- **体检**：按所选模型检查本地分支命名是否符合配置的前缀约定，列出违规。
- **开分支**：按类型（feature/release/hotfix/support）创建分支，可选在新工作树中创建。

## 引擎与实现

- 后端是一个随插件分发的 **Rust sidecar**（`bin/dsh-git-flow-manage-core.exe`），由 Node 桥以换行分隔 JSON-RPC 调用。
- git-flow 的核心命令（init/config/feature/release/hotfix/support 的 start/finish/list）为**移植实现**，源码来自 git-flow-next（BSD-2-Clause）。
- GitHub Flow / GitLab Flow / trunk-based 目前支持「选型 + 写 `git-town.toml`」；执行 Git Town 命令时委托外部 `git-town` CLI（未安装会给出明确提示）。更深命令移植见 `THIRD-PARTY-NOTICES.md` 与仓库 `docs/port/PROVENANCE.md`。

## 用法

1. 打开 设置 → 分支模型。
2. 在「仓库」填仓库路径（留空使用会话工作目录），点「检测」。
3. 选择模型点「应用」；或填分支名点「开始」开分支；点「分支体检」检查命名。

也可让智能体调用工具：`git_branch_model`，参数 `action`（detect/select/audit/run）等。

## 依赖与许可

本插件包含从以下项目移植的代码，保留其版权与许可：

- **git-flow-next**（BSD-2-Clause，© 2024 git-flow-next contributors），并保留其对 git-flow (AVH Edition) 与 nvie git-flow 的 BSD-2 归属声明。
- **Git Town**（MIT，© 2014-2024 the Git Town creators）。

完整许可证文本与逐文件来源见插件包内 `THIRD-PARTY-NOTICES.md` 及仓库 `docs/port/PROVENANCE.md`。仅移植分支模型所需逻辑，不整包直接包含第三方源码。

## 限制

- sidecar 为 win-x64 预编译产物；其它平台需重新编译。
- 工作树创建通过 DSH `worktrees` 服务，需在会话（智能体工具）中使用；面板中的「新工作树」在无会话时会被拒绝并提示。
