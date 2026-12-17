<div align="center">
  <img src="https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/plugin/icon.svg" width="56" height="56" alt="dsh-git-branch-spec icon" />
  <h1>dsh-git-branch-spec</h1>
  <p><strong>Git 分支规范化 —— 高效优雅地管理仓库</strong></p>
  <p>面向 DSH 的任务驱动型 Git 分支模型规范与自动化插件。</p>
  <p>四种主流分支模型 · 任务驱动 · 自动化管理</p>
  <p>
    <a href="https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/README.md"><img src="https://img.shields.io/badge/lang-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-B85645.svg" alt="简体中文" /></a>
    <a href="https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/README.en.md"><img src="https://img.shields.io/badge/lang-English-3771A4.svg" alt="English" /></a>
  </p>
  <p>
    <a href="https://www.npmjs.com/package/dsh-git-branch-spec"><img src="https://img.shields.io/npm/v/dsh-git-branch-spec.svg?label=version&amp;color=B56C43" alt="npm 版本" /></a>
    <a href="https://www.npmjs.com/package/dsh-git-branch-spec"><img src="https://img.shields.io/npm/dm/dsh-git-branch-spec.svg?label=downloads&amp;color=8A674F" alt="npm 月下载量" /></a>
    <a href="https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml"><img src="https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <a href="https://github.com/Casval-Law/dsh-git-branch-spec/stargazers"><img src="https://img.shields.io/github/stars/Casval-Law/dsh-git-branch-spec.svg?label=stars&amp;color=3B77A1" alt="GitHub 星标数" /></a>
    <a href="https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-478164.svg" alt="MIT 许可证" /></a>
    <a href="https://www.npmjs.com/package/@deepseek-ai/dsh?activeTab=versions"><img src="https://img.shields.io/badge/DSH-0.3.0--rc.2%2B-4d6bfe" alt="支持的 DSH 版本：&gt;=0.3.0-rc.2 &lt;0.4.0" /></a>
  </p>
</div>



---



**Git 分支规范（dsh-git-branch-spec）** 是适用于 DeepSeek Harness 的社区插件：为仓库选择 git-flow / GitHub Flow / GitLab Flow / trunk-based 之一，插件按该模型 **任务驱动式维护** 仓库分支——打开时自愈配置，用户发出任务后规划分支，可合并时提示你确认。

后端使用 Rust sidecar（移植自 [git-flow-next](https://github.com/gittower/git-flow-next) 与 [Git Town](https://github.com/gittower/git-town)），前端使用 JS 编写 DSH 面板；

**安装即含预编译核心（win-x64），无需 Rust / git-town，只需系统 `git`**。

插件不会自行提交改动或推送远端，也不会删除未经确认的分支。

这是社区插件，适用于 DSH Web 和使用同一界面的桌面版；TUI 不显示插件界面。当前目录还不是 Git 仓库或没有安装系统 git 时，面板会给出对应引导与空状态，不会卡在「选模型」这一步。

目前支持**中英双语界面**：界面内置简体中文与英文，跟随 DSH 当前界面语言（默认即系统语言）——中文显示中文界面，英文或其它非中文显示英文界面，无需手动切换。



---



## 目录

- [快速安装](#快速安装)
- [效果预览](#效果预览)
  - [完整面板](#完整面板)
  - [选择分支模型](#选择分支模型)
  - [分支管理](#分支管理)
  - [输入框小窗](#输入框小窗)
  - [Agent 自动化管理](#agent-自动化管理)
- [功能](#功能)
- [安装](#安装)
- [使用](#使用)
- [设置](#设置)
- [兼容性与数据](#兼容性与数据)
- [文档](#文档)
- [卸载](#卸载)
- [开发与验证](#开发与验证)
- [许可与致谢](#许可与致谢)



---



## 快速安装

```sh
dsh plugin --profile web add dsh-git-branch-spec@latest
```

安装后重启对应 DSH 实例；桌面版可使用插件管理界面。需要 DSH `>=0.3.0-rc.2 <0.4.0` 与 Node.js `>=24.22.3`；其他安装方式见[安装](#安装)。



---



## 效果预览

以下截图来自实际运行的中文桌面端界面，按深色 / 浅色主题成对展示；点击图片可查看原图。

### 完整面板

完整面板按「插件入口 → 选择仓库 → 分支 → 选择分支模型 → 手动新建分支 → 运行结果」组织；当前已启用的模型、分支健康摘要与可合并状态都显示在同一页。

| 深色模式 | 浅色模式 |
|:---:|:---:|
| [![深色模式完整面板：插件入口、选择仓库、分支、选择分支模型、手动新建分支与运行结果](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/full-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/full-dark.png) | [![浅色模式完整面板：同一组卡片与状态](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/full-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/full-light.png) |

### 选择分支模型

四种模型各有白话介绍与可折叠的详细规则表；首次应用单击生效，仓库已有其他模型时需要二次确认转换——只换配置并补建必需长期分支，不删除旧分支。

| 深色模式 | 浅色模式 |
|:---:|:---:|
| [![深色模式选择分支模型：四种模型按钮、GitHub Flow 介绍、停用/取消选择与确认应用](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/select-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/select-dark.png) | [![浅色模式选择分支模型：同一组模型与说明](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/select-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/select-light.png) |

### 分支管理

分支卡按「分支 / 类型 / 起点 / 合并目标 / 当前 / 操作」列出本地分支，并汇总分支健康与可清理项；切换、重命名、删除、合并前都有相应预检或确认。

| 深色模式 | 浅色模式 |
|:---:|:---:|
| [![深色模式分支卡：分支健康摘要、分支表、切换/重命名/删除说明与合并到 main](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/branch-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/branch-dark.png) | [![浅色模式分支卡：同一组分支与操作说明](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/branch-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/branch-light.png) |

### 输入框小窗

输入框左侧的「分支」chip 打开小窗：快速查看状态与当前模型、切换分支、选择模型、手动新建分支，或进入完整面板。

| 深色模式 | 浅色模式 |
|:---:|:---:|
| [![深色模式输入框小窗：状态、当前分支、分支下拉与模型按钮](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/small-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/small-dark.png) | [![浅色模式输入框小窗：同一组状态与操作](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/small-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/small-light.png) |

### Agent 自动化管理

符合分支规范的操作由 Agent 自动完成并给出结果提示；只有遇到拿不准的决策——例如是否新建分支、是否合并提交——才会弹出提问询问用户意见。

#### 例 1：是否新建分支

当用户任务落在长期分支（如 `main`），而当前模型不允许在长期分支直接提交时， Agent 会先问清是否切出新任务分支。

| 深色模式 | 浅色模式 |
|:---:|:---:|
| [![深色模式新建分支提问：当前在 main 长期分支，是否建立新分支用于管理修改](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/ask-newbranch-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/ask-newbranch-dark.png) | [![浅色模式新建分支提问：同一组问题与选项](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/ask-newbranch-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/ask-newbranch-light.png) |

#### 例 2：是否合并提交

任务分支的改动已提交、工作区干净且可无冲突合并时， Agent 会给出推荐选项并等待你确认；合并只在本地进行，不推送，也不自动删除任务分支。

| 深色模式 | 浅色模式 |
|:---:|:---:|
| [![深色模式合并提交提问：任务分支改动已提交、可无冲突合并到 main，是否合并提交](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/ask-merge-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/ask-merge-dark.png) | [![浅色模式合并提交提问：同一组问题与选项](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/ask-merge-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/ask-merge-light.png) |

#### 自动处理时的文字提示

符合分支规范的操作（例如按任务创建并切换到任务分支、完成提交）会自动处理，只给出一条结果提示，不打扰用户；只有拿不准的操作才会提问。

| 深色模式 | 浅色模式 |
|:---:|:---:|
| [![深色模式自动处理提示：已自动创建并切换到任务分支并完成本次提交（未推送）](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/tip-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/tip-dark.png) | [![浅色模式自动处理提示：同一句结果提示](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/tip-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/tip-light.png) |

---



## 功能

- **中英双语界面**：内置简体中文与英文，跟随 DSH 当前界面语言（默认即系统语言）；中文显示中文界面，英文或其它非中文显示英文界面，不提供手动语言开关。Agent 工具描述与返回、技能、提示词段、ask 选项与错误消息也提供中英双语；面板切换语言即时更新，Agent 侧静态文案在重载插件或重启后生效。
- **四种模型可选**：git-flow、GitHub Flow、GitLab Flow、trunk-based；模型介绍内含可折叠分支规则表（分支类型 / 从哪来 / 合到哪 / 能改什么 / 保留多久）。
- **当前模型有权威记录**：写在仓库本地 `.dsh/config/dsh-git-branch-spec/branch-model.json`（可读 JSON，不入库、被 `.git/info/exclude` 排除），能精确区分 trunk-based 与 GitHub Flow。
- **打开即自愈**：打开面板 / 小窗时自动识别或采纳现有配置、修复配置漂移、补建模型必需的长期分支（git-flow 的 `develop`、GitLab Flow 的 `staging` / `production`），并审计分支命名。
- **任务驱动，不猜用户意图**：用户发出任务后， Agent 先调用 `git_branch_model` 的 `task-plan` 规划分支；恰好一条候选明显对应就复用，任务能明确映射到唯一类型且能提炼名称就新建；有把握自动建 / 切并告知，类型有歧义、存在多个同等候选或任务不明确时才提问。插件不监听文件改动，不会因文件变化自行建分支。
- **分支预览与切换预检**：完整面板与输入框小窗列出本地分支及角色、起点、合并目标、领先 / 落后与最近提交；切换前先预检，会被目标分支覆盖的本地改动会逐个列出，并给出「先提交再切换」「暂存并切换」「取消」三条出路；暂存后若恢复冲突，改动原样留在 stash 并提示。
- **可合并时确认，本地完成**：topic 分支与父分支可无冲突合并时提示「合并到 X」，二次确认框列出仓库提交情况；确认后只在本地合并，不推送、不删除已合并分支（被合并分支保留并标注「已合并」）；未提交项可逐项「纳入暂不提交」白名单，仅未提交项会拦住合并。
- **分支健康与一键清理**：分支卡顶部汇总「N 个分支 · M 条已合并可清理 · K 条任务分支有未合并提交」，可一次清理已合并的 topic 分支（先列名单确认，只删本地分支，不碰长期分支）；重命名、删除等操作同样先确认，删除未合并分支会二次提示不可逆。
- ** Agent 协同与受管钩子**：注册 `git_branch_model` 工具、`git-branch-spec` 技能与提示词；应用模型后在仓库 `.git/hooks` 安装受管校验（`pre-commit` 管直接提交、`commit-msg` 管合并），按模型策略拦截长期分支直接提交与不合规合并，并提示应合到哪条分支或如何临时绕过（`DSH_GIT_BRANCH_SPEC_BYPASS=1` 或 `--no-verify`）；trunk-based 允许直接提交 `main`；原有钩子会备份并在之后继续执行，停用模型可完整还原。
- **版本升级建议**：任务完成、准备合并时，`git_branch_model` 的 `merge-status` 在 `versionAdvice` 中给出当前版本、建议版本与依据；首次先按 `versionAdvice.choices` 询问用户选择版本规则（严格语义化 / 语义化并始终升级 / 始终只升 patch / 不自动建议），用户批准后保存到仓库本地 `.dsh/config/dsh-git-branch-spec/version-policy.json`，之后按该规则提示；插件只给建议，不会未经确认自动改版本号。
- **可逆与安全边界**：面板与小窗都提供「停用分支模型」，只清除插件配置与模型记录，不删分支、不提交改动；所有仓库操作只在本机完成，不推送、不建远端。

界面上的分支列表、健康摘要、合并提示与运行结果都来自本地仓库的实时读取，不是预设示意；模型记录与暂不提交白名单只写入仓库本地配置，不会随仓库提交。未纳入管理的分支放行但会标记。



---



## 安装

### 在 DeepSeek Harness 中安装（网页版 / 桌面版）（推荐）：

在 **Add plugin** 向导中搜索 `dsh-git-branch-spec`，点击 **Install**。安装即含预编译 Rust 核心（win-x64），无需构建。桌面版也可以使用插件管理界面安装。

| 深色模式 | 浅色模式 |
|:---:|:---:|
| [![深色模式桌面端「添加插件」弹窗：输入 dsh-git-branch-spec 并选择安装源](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/desktop-install-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/desktop-install-dark.png) | [![浅色模式桌面端「添加插件」弹窗：同一安装界面](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/zh/desktop-install-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/zh/desktop-install-light.png) |

桌面端在「添加插件」弹窗输入 `dsh-git-branch-spec`，选择安装源（如「中国大陆镜像源」）后点击 **安装**。

### 使用 `dsh` CLI 安装：

```sh
# 安装最新版到 Web profile
dsh plugin --profile web add dsh-git-branch-spec@latest

# 或安装固定版本（当前已发布 0.1.2）
dsh plugin --profile web add dsh-git-branch-spec@0.1.2

# 更新到最新版
dsh plugin --profile web update dsh-git-branch-spec@latest
```

安装或更新后重启对应 DSH 实例。

### 本地目录安装（开发调试）：

把本仓库的 `plugin/` 目录作为插件安装（插件页「添加插件」选择该目录，或 `plugin_manager` 安装）。不要直接修改桌面应用的安装目录。

> 仅随包提供 win-x64 sidecar；其它平台需按[开发与验证](#开发与验证)重新编译。



---



## 使用

### 入口

| 入口 | 用途 |
| --- | --- |
| 输入框左侧 **分支图标** 按钮 | 打开小窗：查看状态 / 当前模型、选择并应用或转换模型、预览并切换分支、手动新建分支、打开完整面板 |
| 侧边栏 **Git 分支规范** 图标 | 打开完整面板（入口展示位置可切换：两边显示 / 仅侧边栏 / 仅设置） |
| **设置 → Git 分支规范** | 完整面板 |
| Agent 工具 `git_branch_model` | task-plan / create / switch / rename / delete / merge / merge-status / version-policy / detect / select / audit / run / ensure-branch |

### 第一次使用

1. 打开面板，确认「选择仓库」指向你的仓库（默认跟随当前工作区）。
2. 在「第 1 步 · 选择分支模型」里挑一个，看一句白话介绍（点「展开看详细规则」能看分支规则表），确认后「确认应用」。首次应用单击即生效；若仓库已应用了别的模型，会先弹出**转换确认**，列出预期结果与风险，确认后才切换（只换配置、补建必需长期分支，**不删除旧分支**）。应用成功后会告诉你本次新建了什么，以及下一步回对话做什么。
3. 之后插件按任务驱动维护：打开面板 / 小窗即自愈配置；你发出任务后 Agent 规划分支（复用或新建），分支可合并时提示你确认合并。要停用插件配置，用「停用分支模型」——只清配置与记录，不删分支、不提交改动。

### 分支模型一览

| 模型 | 长期分支 | 新分支从哪出 | 合流 |
| --- | --- | --- | --- |
| Git Flow | `main` + `develop` | feature 从 `develop`；release/hotfix 从 `develop` / `main` | feature→develop；release/hotfix→main 与 develop |
| GitHub Flow | `main` | `main` | 合并回 `main` 即发布 |
| GitLab Flow | `main` + `staging` + `production` | `main` | 合并 `main` 后逐级 promote 到 staging → production |
| Trunk-Based | `main` | `main`（短期分支或直接提交） | 高频合入 `main` |

### 任务驱动的分支管理

- 触发：**用户发出任务后**， Agent 先调用 `git_branch_model` 的 `action=task-plan`（带任务描述），拿到当前分支、未合并的候选分支、以及建议的类型与名称。插件不再监听文件改动、不会自行建分支。
- 有把握就直接做并告知：恰好一条候选明显对应任务就切过去；任务能明确映射到唯一类型且能提炼出名称就新建并切过去。
- 拿不准才问：类型有歧义、无法从任务提炼名称、存在多个同等候选、或没有候选且任务不明确时， Agent 用提问工具让你选。
- 合并：topic 分支可无冲突合并到父分支时提示，确认后本地合并（不 push、**不删分支**——被合并的分支保留并标注「已合并」，需要时可显式删除）；删除分支需确认，未合并的会二次提示不可逆。
- 规则（以模型策略为主）：git-flow / GitHub Flow / GitLab Flow 必须在 topic 分支工作、不得直接改长期分支；trunk-based 允许直接改 main。分叉＝新任务且无匹配候选；工作分支优先级＝唯一匹配候选 > 当前合适 topic > 新建 > 不确定才问；合并＝任务完成（已提交 + 干净）且可无冲突时提示确认，合并后停在目标分支。
- 任务边界：同一任务的连续改动（含文档 / 文案 / 样式等小杂活）累积在当前任务分支；跨等级任务（如 release / hotfix）且当前分支干净时，从当前任务分支分叉子分支去做、做完合回，避免污染任务分支；分支落后基线或工作区脏时先询问。
- 刷新：分支切换 / 新建 / 重命名 / 删除 / 合并后，输入框 chip 与小窗会立即同步；完整面板的分支卡标题行右侧有「刷新」按钮，可随时重读当前仓库的分支、模型与合并状态；窗口重新获得焦点或变为可见时，完整面板与小窗都会自动刷新（覆盖终端里 `git switch` 等外部操作）。
- 受管校验：应用模型后，插件按「该分支所属类型的策略」在仓库 `.git/hooks` 安装受管校验（`pre-commit` 管直接提交、`commit-msg` 管合并）。长期分支直接提交、以及不在合流规则内的合并（如 git-flow 里 feature 直接合 main）都会被拒绝，并提示应合到哪条分支或如何临时绕过（`DSH_GIT_BRANCH_SPEC_BYPASS=1` 或 `--no-verify`）。trunk-based 允许直接提交 main；未纳入管理的分支放行但会标记。原有钩子会备份并在之后继续执行，停用模型可完整还原。
- 一键迁移：当前在长期分支且有未提交改动时，面板与小窗都提供「迁移到新分支」，把改动（可选连同未推送提交）带到新临时分支，主分支恢复干净。
- 记录：当前模型记录在 `.dsh/config/dsh-git-branch-spec/branch-model.json`，不随仓库提交。

### 非 git 目录

工作区不是 git 仓库时，完整面板照常渲染各卡片并显示空状态说明，依赖仓库的操作置灰；仍可浏览四种模型介绍。面板与小窗都会提供「创建 git 仓库」（且只在未识别到仓库时显示）：执行 `git init`（默认分支 `main`），可选「仅初始化 / 初始化并提交」；选提交时会把现有文件 `add` 全部并做首次提交。

## 设置

打开 **设置 → Git 分支规范**，或从侧边栏 / 输入框小窗进入完整面板。本插件不提供配色、树形风格等外观设置，实际可调项与默认值如下：

| 项目 | 默认值 | 说明 |
| --- | --- | --- |
| 插件入口显示位置 | 两边显示 | 可选「两边显示 / 仅侧边栏 / 仅设置」；三个位置至少保留一个 |
| 分支模型 | 未选择 | 在「选择分支模型」里选择并「确认应用」；已启用其他模型时先二次确认转换 |
| 自动维护 | 应用模型后启用 | 打开面板 / 小窗时自愈配置、审计命名并补建模型必需的长期分支 |
| 受管 Git 钩子 | 应用模型后安装 | 写入仓库 `.git/hooks/pre-commit` 与 `commit-msg`；停用模型会移除受管块并还原原有钩子 |

入口位置保存在浏览器 / 桌面端 `localStorage`（键 `dsh-git-branch-spec.entryLocation`）；分支模型记录、暂不提交白名单保存在仓库本地 `.dsh/config/dsh-git-branch-spec/`。面板不会推送、不会自动提交，也不会删除未经确认的分支。

界面语言无需设置：插件跟随 DSH 当前界面语言（默认系统语言），中文显示中文界面，英文或其它非中文显示英文界面；切换 DSH 语言后面板即时更新，Agent 侧静态文案在重载插件或重启后生效。



---



## 兼容性与数据

- **兼容范围**：`plugin/package.json` 的 `engines.dsh` 声明 `>=0.3.0-rc.2 <0.4.0`，`engines.node` 声明 `>=24.22.3`；当前已适配 DSH 0.3.0-rc.2。所有 DSH 宿主接口调用集中在 **DSH 适配层**（`plugin/src/dsh-adapter.js` 与 `plugin/client.js` 的 `createClientDshAdapter`），DSH 升级时只改这一层。
- **预编译核心**：npm 包内含 win-x64 的 Rust sidecar（`plugin/bin/dsh-git-branch-spec-core.exe`）；其它平台需按「开发与验证」重新编译。发布到 npm 的包是 `plugin/` 目录，`plugin/bin` 不随 git 提交但会打进 npm 包。
- **版本号**：单一来源是 `plugin/package.json` 的 `version`，由 `scripts/sync-version.mjs` 同步到根 `package.json`、`plugin/client.js` 的 `VERSION` 与 `CONTRIBUTING.md` 状态行；`npm run check:version` 校验不漂移。完整面板显示的是插件版本，sidecar 核心版本仅作为 `/capabilities` 的 `coreVersion` 供诊断。
- **本地数据**：模型记录在 `<repo>/.dsh/config/dsh-git-branch-spec/branch-model.json`，暂不提交白名单在同目录 `keep-uncommitted.json`；二者均只写入仓库本地并被 `.git/info/exclude` 排除。入口位置存 `localStorage`。
- **受管钩子**：应用模型后在 `<repo>/.git/hooks/pre-commit` 与 `commit-msg` 安装受管块；原有钩子会备份并在之后继续执行。停用分支模型（`clearModel`）会移除受管块并还原原有钩子；卸载插件前建议先在面板停用模型。
- **无网络副作用**：插件运行时不需要联网，不发起网络请求、不推送、不创建远端；合并只在本地进行。卸载插件不会自动清除 `localStorage` 偏好，需要时可手动清理或重新安装覆盖。
- **界面语言**：客户端通过 DSH `ctx.locale` 读取当前界面语言，中文（`zh` / `zh-*`）显示简体中文，其余语言回退英文；宿主侧（Agent 工具、技能、提示词与返回消息）优先读取 DSH 设置中的语言偏好，其次 `DSH_LANG` / `LC_ALL` / `LC_MESSAGES` / `LANG` 与系统区域设置，同样仅中文映射 `zh`，其余映射 `en`。



---



## 文档

| 文档 | 内容 |
| --- | --- |
| [README.en.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/README.en.md) | English README（英文版说明，含可点击目录） |
| [docs/UX.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/UX.md) | 界面交互、说明文案与状态规范 |
| [docs/TESTING.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/TESTING.md) | 测试范围、验收与限制说明 |
| [docs/adr/](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/adr/) | 架构决策记录（双引擎、Rust sidecar、任务驱动、钩子策略等） |
| [docs/port/PROVENANCE.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/port/PROVENANCE.md) | 从 git-flow-next / Git Town 移植的来源、版本与改动 |
| [plugin/THIRD-PARTY-NOTICES.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/plugin/THIRD-PARTY-NOTICES.md) | 第三方组件与许可证全文 |
| [CHANGELOG.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/CHANGELOG.md) | 版本变更记录 |
| [CONTRIBUTING.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/CONTRIBUTING.md) | 参与开发、版本号与提交约定 |
| [GLOSSARY.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/GLOSSARY.md) | 领域术语表 |

---



## 卸载

卸载前如需清理仓库里的受管钩子与模型记录，先在面板点「停用分支模型」；然后执行：

```sh
dsh plugin --profile web remove dsh-git-branch-spec
```

重启对应实例；桌面版可使用插件管理界面。无需删除整个 DSH profile。



---



## 开发与验证

需要 Node.js `>=24.22.3` 与 Rust 工具链（仅重新编译核心时需要）。在仓库根目录运行：

```sh
npm run test:plugin        # Node：DSH 适配层、服务协议、客户端契约
npm run test:core          # Rust：命令矩阵测试
npm run check:coverage     # 移植覆盖/溯源守卫
npm run check:ui-state     # UI 瞬态状态契约
npm run check:async-stale  # 异步请求过期守卫
npm run check:version      # 版本号单一来源一致
node scripts/check-dsh-compat.mjs --latest dsh-v0.3.0-rc.2  # DSH 兼容检查（可省略 --latest 使用 GitHub Releases 最新 dsh-v* 标签）
node plugin/scripts/setup.mjs  # 安装自检（node/git/sidecar）
node scripts/build-core.mjs    # 编译并复制 win-x64 sidecar 到 plugin/bin
```

版本规则：版本号采用语义化版本，当前处于 `0.1.x` 阶段（`0.1.0` 为阶段性里程碑，后续补丁以 npm 已发布最高版本 +1 递增）；改版本只改 `plugin/package.json` 的 `version`，再运行 `npm run sync:version` 同步根 `package.json`、`plugin/client.js` 的 `VERSION` 与 `CONTRIBUTING.md` 状态行。发布前 `node scripts/check-dsh-compat.mjs` 会用 GitHub Releases 最新 `dsh-v*` 标签比对 `engines.dsh`，不覆盖就阻断（CI 与 release 都会跑）。根 `README.md` 与 `README.en.md` 分别是插件详情 `plugin/docs/DETAIL.md` 与 `plugin/docs/DETAIL.en.md` 的单一事实源，改写后运行 `npm run sync:detail`。



---



## 许可与致谢

本项目自身 [MIT](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/LICENSE)。包含从 git-flow-next（BSD-2-Clause）与 Git Town（MIT）移植的代码，完整许可见 [`plugin/THIRD-PARTY-NOTICES.md`](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/plugin/THIRD-PARTY-NOTICES.md) 与 [`docs/port/PROVENANCE.md`](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/port/PROVENANCE.md)。

本插件的分支模型逻辑来自两个优秀开源项目的移植，特此致谢：

- **[git-flow-next](https://github.com/gittower/git-flow-next)**（BSD-2-Clause）—— 提供了 git-flow 分支模型（feature / release / hotfix / support、init/config 等）的实现参考，本插件据此移植了对应命令语义。
- **[Git Town](https://github.com/gittower/git-town)**（MIT）—— 提供了 GitHub Flow / GitLab Flow / trunk-based 以及栈式分支（hack / append / prepend / set-parent 等）的实现参考，本插件据此移植了对应命令语义。

感谢两个项目作者与社区的长期维护，让分支规范化可以自包含地实现。移植件的来源、版本与改动详见 [`plugin/THIRD-PARTY-NOTICES.md`](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/plugin/THIRD-PARTY-NOTICES.md) 与 [`docs/port/PROVENANCE.md`](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/port/PROVENANCE.md)。
