# Git 分支规范插件

> 状态：以插件页显示的版本号为准。也可继续以本地目录方式安装 `plugin/`。

> 依赖来源与许可（摘要）：包含从 **git-flow-next**（BSD-2-Clause，© 2024 git-flow-next contributors，含 git-flow AVH / nvie 归属）与 **Git Town**（MIT，© 2014-2024 the Git Town creators）移植的代码。完整许可全文与逐文件来源见插件包内 `THIRD-PARTY-NOTICES.md` 及仓库 `docs/port/PROVENANCE.md`。仅移植分支模型所需逻辑，不整包直接包含第三方源码。

## 快速开始（30 秒）
1. 安装：把本仓库 `plugin/` 目录作为 DSH 插件安装（插件页「添加插件」选择该目录）。**安装即含预编译核心**（win-x64），无需 Rust / git-town；只需系统 `git`。
2. 打开入口：输入框左侧 **带当前分支名的小按键**（如 `main`）→ 小窗（概览、选模型、应用/转换、切换分支、手动新建分支，不遮挡会话）；或侧边栏 **Git 分支规范** 图标 → 完整面板；或 **设置 → Git 分支规范**。入口展示位置只管「侧边图标」与「设置页」两处（两边显示 / 仅侧边栏 / 仅设置，至少保留一处），输入框快捷入口常驻、不受其影响。
3. 「选择分支模型」：点选模型（仅高亮）→ 阅读模型介绍（含 **分支规范** 三线表）与「将创建/影响的分支」预览 → 点「确认应用」才真正生效；git-flow 标『推荐』。**转换模型**与**手动新建分支**会先展示影响预览并二次确认。手动新建的分支类型随已应用模型变化：Git Flow 四类（feature / release / hotfix / support）、GitHub Flow 仅 feature、GitLab Flow feature / hotfix、Trunk-Based 无命名类型。之后可「分支体检」。

也可让助手调用工具 `git_branch_model`（action: detect / select / audit / run / ensure-branch）。

## 功能
- **检测**：当前分支（空仓库尚未提交时也能取到 `main`）、是否 git 仓库、本地分支、是否已有 git-flow 配置（`git config gitflow.*`）或 Git Town 配置（`git-town.toml`）。
- **选型**：git-flow / GitHub Flow / GitLab Flow / trunk-based 之一并落地配置；模型介绍内含 **分支规范** 三线表（分支类型 / 来源 / 合并去向 / 允许的变更 / 生命周期），便于横向对比各分支。
- **分支预览与切换**：面板与小窗都按「分支 / 类型 / 起点 / 合并目标 / 当前 / 操作」列出本地分支；当前分支用彩色字与「● 当前分支」标记（不做整行底纹），行末「切换」二次确认；空仓库也会显示 `main` 并提示「尚无提交」。
- **手动新建分支**：分支类型随已应用模型变化（见上）；git-flow 走 `start`，Git Town 模型按类型自动补前缀（GitHub `feature/`、GitLab `feature/` / `hotfix/`）。
- **取消应用**：清除本插件写入的 `gitflow.*` / `git-town.toml` / `.gitflow` 与模型记录，**不删除任何分支、不提交工作区改动**。
- **非 git 目录**：提供「创建 git 仓库」（`git init -b main`），可选「仅初始化 / 初始化并提交」；主面板与小窗都有，且只在未识别到仓库时显示。
- **分支体检**：对 git-flow 配置检查命名是否符合前缀约定。
- **入口**：输入框左侧小按键点开小窗（概览 + 四个分支模型的选择、应用/转换、切换分支、打开完整面板）；侧边栏图标或设置页打开完整面板，面板头部可「返回会话」。`入口展示位置` 只管侧边图标与设置页，客户端 `localStorage` 记忆。
- **模型状态与自动维护**：当前模型以仓库本地 `.dsh/config/dsh-git-branch-spec/branch-model.json`（可读 JSON，不入库、被 `.git/info/exclude` 排除）为准。无记录时不预选，已应用某模型时默认选中并提示「已应用该模型」；首次应用单击生效，**转换**（切到另一模型）需二次确认并展示预期结果与风险。打开面板/小窗时自动 reconcile：采纳现有配置、按记录修复漂移、补建必需的长期分支（git-flow 的 develop、GitLab 的 production/staging；不删除旧分支）、审计分支命名。应用后进入自动管理：助手在改代码/提交前可用 `git_branch_model` 的 `action=ensure-branch` 判断改动应落哪条分支，拿不准时先向用户确认。
- **加载性能**：打开面板/小窗只发一次 `/overview`（文件系统读 `HEAD` + 一次 `for-each-ref` + 模型记录），仓库、当前分支、分支列表一次返回；`merge/status` 后台另载，不阻塞分支显示。
- **助手上下文**：插件注册运行时 skill（`git-branch-spec`、`git-branch-spec-setup`）并注入静态系统提示指引；`plugin/scripts/branch-model.mjs`（模型记录维护）与 `setup.mjs`（安装自检）随包分发，均为通用内容、不含个人配置。

## 引擎与实现
- 后端是随包分发的 **Rust sidecar**（`bin/dsh-git-branch-spec-core.exe`，win-x64），由 Node 桥以换行分隔 JSON-RPC 调用，按请求 `cwd` 在指定仓库执行。
- git-flow 核心命令（init/config、feature/release/hotfix/support 的 start/finish/list）为**移植实现**（git-flow-next, BSD-2-Clause）。
- GitHub/GitLab/trunk-based：**本地命令已移植到 Rust（无需外部 git-town CLI）**，包括 init/hack/append/prepend/set-parent/switch/status/kill/rename/prune/offline/sync(本地)/ship(本地)；forge/PR 相关不在范围内。「手动新建分支」按当前模型自适应，git-town 命令也可用助手工具 `git_branch_model`（engine=gittown，args 传参）执行。

## 限制（如实）
- 仅支持 win-x64（其它平台需重编 sidecar）。
- 体检目前只覆盖 git-flow 前缀；GitHub/GitLab/trunk-based 体检为占位。
- 工作树创建仅智能体工具路径支持（需会话 agent）；面板不提供工作树开关。
- 面板与工具经**本地** HTTP 路由（GET + 查询参数）调用后端，面向本机单用户，请只指向可信仓库、仅在可信本机使用。
- Git Town 的 forge/PR 相关命令不在范围；需要远程协作请用 `git` 本身。离线/同步仅本地语义。
