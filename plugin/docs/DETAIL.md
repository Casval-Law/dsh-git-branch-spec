# Git 分支规范插件

> 状态：**尚未发布**（npm/GitHub 发布规范与配置已就绪，但未启用）。当前请以本地目录方式安装 `plugin/`。

> 依赖来源与许可（摘要）：包含从 **git-flow-next**（BSD-2-Clause，© 2024 git-flow-next contributors，含 git-flow AVH / nvie 归属）与 **Git Town**（MIT，© 2014-2024 the Git Town creators）移植的代码。完整许可全文与逐文件来源见插件包内 `THIRD-PARTY-NOTICES.md` 及仓库 `docs/port/PROVENANCE.md`。仅移植分支模型所需逻辑，不整包直接包含第三方源码。

## 快速开始（30 秒）
1. 安装：把本仓库 `plugin/` 目录作为 DSH 插件安装（插件页「添加插件」选择该目录）。**安装即含预编译核心**（win-x64），无需 Rust / git-town；只需系统 `git`。
2. 打开入口：输入框左侧 **分支规范** 小按键 → 小窗（选择四个分支模型、应用/转换，不遮挡会话）；或侧边栏导航中的 **Git 分支规范** 图标 → 完整面板；或 **设置 → Git 分支规范**。入口展示位置只管「侧边图标」与「设置页」两处（两边显示 / 仅侧边栏 / 仅设置，至少保留一处），输入框快捷入口常驻、不受其影响。
3. 「选择分支模型」：点选模型（仅高亮）→ 阅读该模型介绍与「将创建/影响的分支」预览 → 点「确认应用」才真正生效；git-flow 标『推荐』。之后可「开始」手动新建分支 / 「分支体检」。

也可让助手调用工具 `git_branch_model`（action: detect / select / audit / run）。

## 功能
- **检测**：当前分支、是否 git 仓库、本地分支、是否已有 git-flow 配置（存于本地 `git config gitflow.*`）或 Git Town 配置（`git-town.toml`）。
- **选型**：git-flow / GitHub Flow / GitLab Flow / trunk-based 之一并落地配置。
- **手动新建分支**：feature/release/hotfix/support 的 git-flow `start`。
- **分支体检**：对 git-flow 配置检查命名是否符合前缀约定。
- **入口**：输入框左侧小按键点开小窗（概览 + 四个分支模型的选择、应用/转换、打开完整面板）；侧边栏图标或设置页打开完整面板，面板头部可「返回会话」。`入口展示位置` 只管侧边图标与设置页，客户端 `localStorage` 记忆。
- **模型状态与自动维护**：当前模型以仓库本地 `.dsh/config/dsh-git-branch-spec/branch-model.json`（可读 JSON，不入库、被 `.git/info/exclude` 排除）为准。无记录时不预选，已应用某模型时默认选中并提示「已应用该模型」；首次应用单击生效，**转换**（切到另一模型）需二次确认并展示预期结果与风险。打开面板/小窗时自动 reconcile：采纳现有配置、按记录修复漂移、补建必需的长期分支（git-flow 的 develop、GitLab 的 production/staging；不删除旧分支）、审计分支命名。应用后进入自动管理：助手在改代码/提交前可用 `git_branch_model` 的 `action=ensure-branch` 判断改动应落哪条分支，拿不准时先向用户确认。
- **助手上下文**：插件注册运行时 skill（`git-branch-spec`、`git-branch-spec-setup`）并注入静态系统提示指引；`plugin/scripts/branch-model.mjs`（模型记录维护）与 `setup.mjs`（安装自检）随包分发，均为通用内容、不含个人配置。

## 引擎与实现
- 后端是随包分发的 **Rust sidecar**（`bin/dsh-git-branch-spec-core.exe`，win-x64），由 Node 桥以换行分隔 JSON-RPC 调用，按请求 `cwd` 在指定仓库执行。
- git-flow 核心命令（init/config、feature/release/hotfix/support 的 start/finish/list）为**移植实现**（git-flow-next, BSD-2-Clause）。
- GitHub/GitLab/trunk-based：**本地命令已移植到 Rust（无需外部 git-town CLI）**，包括 init/hack/append/prepend/set-parent/switch/status/kill/rename/prune/offline/sync(本地)/ship(本地)；forge/PR 相关不在范围内。面板「手动新建分支」按当前模型自适应，git-town 命令也可用助手工具 `git_branch_model`（engine=gittown，args 传参）执行。

## 限制（如实）
- 仅支持 win-x64（其它平台需重编 sidecar）。
- 体检目前只覆盖 git-flow 前缀；GitHub/GitLab/trunk-based 体检为占位。
- 工作树创建仅智能体工具路径支持（需会话 agent）；面板不提供工作树开关。
- 面板与工具经**本地** HTTP 路由（GET + 查询参数）调用后端，面向本机单用户，请只指向可信仓库、仅在可信本机使用。
- Git Town 全量移植完成前，其三模型命令需 `git-town` CLI。
