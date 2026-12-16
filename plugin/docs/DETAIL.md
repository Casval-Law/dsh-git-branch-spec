# dsh-git-branch-spec

[![CI](https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml/badge.svg)](https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/dsh-git-branch-spec.svg)](https://www.npmjs.com/package/dsh-git-branch-spec)
[![license](https://img.shields.io/npm/l/dsh-git-branch-spec.svg)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/LICENSE)

**适用于 [DeepSeek Harness](https://www.deepseek.com/harness/) 的 Git 分支规范插件。** 选择 git-flow / GitHub Flow / GitLab Flow / trunk-based 之一，插件会按该模型**任务驱动地维护**仓库分支：打开时自愈配置；用户发出任务后规划分支（复用未合并分支或按任务新建，有把握自动执行、拿不准才问）；可合并时提示你确认。

后端是 Rust sidecar（移植自 [git-flow-next](https://github.com/gittower/git-flow-next) 与 [Git Town](https://github.com/git-town/git-town)），前端是手写 JS 的 DSH 面板；**安装即含预编译核心，无需 Rust / git-town，只需系统 `git`**。没有 git 仓库或未安装 git 时，面板会给出对应引导与提示，不会让流程卡在「选模型」这一步。

## 特性

- **四种模型可选**：git-flow、GitHub Flow、GitLab Flow、trunk-based，选型后按模型落地配置。
- **当前模型有权威记录**：写在仓库本地 `.dsh/config/dsh-git-branch-spec/branch-model.json`（可读 JSON，不入库、被 `.git/info/exclude` 排除），能精确区分 trunk-based 与 GitHub Flow。
- **打开即自愈**：打开面板/小窗时自动识别/采纳现有配置，修复配置漂移，补建模型必需的长期分支（git-flow 的 `develop`、GitLab Flow 的 `staging`/`production`），并审计分支命名。
- **任务驱动**：用户发出任务后，助手先用 `task-plan` 规划分支；有把握自动建/切并告知，拿不准才询问（不再因文件改动自动建分支）。
- **可合并时提示**：topic 分支与父分支可无冲突合并时提示「可合并到 X」，确认后本地合并（不推送、不删分支）。
- **分支预览与切换**：面板与输入框小窗按「分支 / 类型 / 起点 / 合并目标 / 当前 / 操作」列出本地分支，当前分支用彩色字与「● 当前分支」标记（不整行着色），选中后确认切换；空仓库也能显示 `main`。
- **分支规范表**：模型介绍内含可折叠三线表（分支类型 / 从哪来 / 合到哪 / 能改什么 / 保留多久）；分支表按「分支 / 类型 / 起点 / 合并目标 / 当前 / 操作」展示，分支名下方小字显示「领先 N · 落后 M · 最近：提交」；空仓库也会显示 `main` 并提示「尚无提交」。
- **分支健康与一键清理**：分支卡顶部汇总「N 个分支 · M 条已合并可清理 · K 条任务分支有未合并提交」，可一次清理已合并的 topic 分支（先列名单确认，只删本地分支，不碰长期分支）。
- **可逆**：面板与小窗都提供「停用分支模型」，清除插件配置与模型记录，**不删分支、不提交改动**。
- **助手协同**：内置 `git-branch-spec` 技能与 `git_branch_model` 工具；助手在改代码/提交前会先判断改动落点，拿不准先问你。
- **DSH 适配层**：DSH 宿主接口（工具/命令/路由/插槽/工作目录/工作树等）都收口在 `plugin/src/dsh-adapter.js` 与 `plugin/client.js` 的 `createClientDshAdapter`，DSH 升级只改这一层。

## 安装

### 在 DeepSeek Harness 中安装（网页版 / 桌面版）

在 **Add plugin** 向导中搜索 `dsh-git-branch-spec`，点击 **Install**。安装即含预编译 Rust 核心（win-x64），无需构建。

### 使用 `dsh` CLI 安装

```sh
dsh plugin --profile web add dsh-git-branch-spec
# 更新：
dsh plugin --profile web update dsh-git-branch-spec@latest
```

### 本地目录安装（开发调试）

把本仓库的 `plugin/` 目录作为插件安装（插件页「添加插件」选择该目录，或 `plugin_manager` 安装）。

> 仅随包提供 win-x64 sidecar；其它平台需在对应平台重新编译（见「构建」）。

## 使用

### 入口

| 入口 | 用途 |
| --- | --- |
| 输入框左侧 **分支** chip | 打开小窗：查看状态/当前模型、选择并应用或转换模型、预览并切换分支、手动新建分支、打开完整面板 |
| 侧边栏 **Git 分支规范** 图标 | 打开完整面板（入口展示位置可切换：两边显示 / 仅侧边栏 / 仅设置） |
| **设置 → Git 分支规范** | 完整面板 |
| 助手工具 `git_branch_model` | task-plan / create / switch / rename / delete / merge / merge-status / detect / select / audit / run / ensure-branch |

### 第一次使用

1. 打开面板，确认「选择仓库」指向你的仓库（默认跟随当前工作区）。
2. 在「第 1 步 · 选择分支模型」里挑一个，看一句白话介绍（点「展开看详细规则」能看分支规则表），确认后「确认应用」。首次应用单击即生效；若仓库已应用了别的模型，会先弹出**转换确认**，列出预期结果与风险，确认后才切换（只换配置、补建必需长期分支，**不删除旧分支**）。应用成功后会告诉你本次新建了什么，以及下一步回对话做什么。
3. 之后插件按任务驱动维护：打开面板/小窗即自愈配置；你发出任务后助手规划分支（复用或新建），分支可合并时提示你确认合并。要停用插件配置，用「停用分支模型」——只清配置与记录，不删分支、不提交改动。

### 分支模型一览

| 模型 | 长期分支 | 新分支从哪出 | 合流 |
| --- | --- | --- | --- |
| Git Flow | `main` + `develop` | feature 从 `develop`；release/hotfix 从 `develop`/`main` | feature→develop；release/hotfix→main 与 develop |
| GitHub Flow | `main` | `main` | 合并回 `main` 即发布 |
| GitLab Flow | `main` + `staging` + `production` | `main` | 合并 `main` 后逐级 promote 到 staging → production |
| Trunk-Based | `main` | `main`（短期分支或直接提交） | 高频合入 `main` |

### 任务驱动的分支管理（重点）

- 触发：**用户发出任务后**，助手先调用 `git_branch_model` 的 `action=task-plan`（带任务描述），拿到当前分支、未合并的候选分支、以及建议的类型与名称。插件不再监听文件改动、不会自行建分支。
- 有把握就直接做并告知：恰好一条候选明显对应任务就切过去；任务能明确映射到唯一类型且能提炼出名称就新建并切过去。
- 拿不准才问：类型有歧义、无法从任务提炼名称、存在多个同等候选、或没有候选且任务不明确时，助手用提问工具让你选。
- 合并：topic 分支可无冲突合并到父分支时提示，确认后本地合并（不 push、**不删分支**——被合并的分支保留并标注「已合并」，需要时可显式删除）；删除分支需确认，未合并的会二次提示不可逆。
- 规则（以模型策略为主）：git-flow / GitHub Flow / GitLab Flow 必须在 topic 分支工作、不得直接改长期分支；trunk-based 允许直接改 main。分叉＝新任务且无匹配候选；工作分支优先级＝唯一匹配候选 > 当前合适 topic > 新建 > 不确定才问；合并＝任务完成（已提交+干净）且可无冲突时提示确认，合并后停在目标分支。
- 任务边界：同一任务的连续改动（含文档/文案/样式等小杂活）累积在当前任务分支；跨等级任务（如 release/hotfix）且当前分支干净时，从当前任务分支分叉子分支去做、做完合回，避免污染任务分支；分支落后基线或工作区脏时先询问。
- 刷新：分支切换/新建/重命名/删除/合并后，输入框 chip 与小窗会立即同步；窗口重新获得焦点时也会刷新（覆盖终端里 `git switch`）。
- 改动许可校验：应用模型后，插件按「该分支所属类型的策略」在仓库 `.git/hooks` 安装受管校验（pre-commit 管直接提交、commit-msg 管合并）。长期分支直接提交、以及不在合流规则内的合并（如 git-flow 里 feature 直接合 main）都会被拒绝，并提示应合到哪条分支或如何临时绕过（`DSH_GIT_BRANCH_SPEC_BYPASS=1` 或 `--no-verify`）。trunk-based 允许直接提交 main；未纳入管理的分支放行但会标记。原有钩子会备份并在之后继续执行，停用/卸载可完整还原。
- 一键迁移：当前在长期分支且有未提交改动时，面板与小窗都提供「迁移到新分支」，把改动（可选连同未推送提交）带到新临时分支，主分支恢复干净。
- 记录：当前模型记录在 `.dsh/config/dsh-git-branch-spec/branch-model.json`，不随仓库提交。

### 非 git 目录

工作区不是 git 仓库时，面板与小窗都会提供「创建 git 仓库」（且只在未识别到仓库时显示）：执行 `git init`（默认分支 `main`），可选「仅初始化 / 初始化并提交」；选提交时会把现有文件 `add` 全部并做首次提交。

## 构建（开发者）

```bash
cargo test --manifest-path core/Cargo.toml   # Rust 命令矩阵测试
node scripts/build-core.mjs                   # 编译并复制 win-x64 sidecar 到 plugin/bin
node scripts/check-port-coverage.mjs          # 移植冗余/溯源守卫
pnpm --dir plugin pack --dry-run              # 查看 npm 包内容（不发布）
node plugin/scripts/setup.mjs                 # 安装自检（node/git/sidecar）
node scripts/sync-version.mjs --check        # 版本号单一来源一致
node scripts/check-dsh-compat.mjs            # engines.dsh 是否覆盖最新 dsh-v* 标签（--latest 可注入）
node --test plugin/test/dsh-adapter.test.mjs plugin/test/service.test.mjs # DSH 适配层 + 服务协议自测
```

## 结构

- `core/` — Rust 工作区（`gf-core` / `gitflow` / `gittown` / `cli`），编译为 sidecar。
- `plugin/` — DSH 插件包（Node 宿主桥 + 手写 `client.js` 面板 + 预编译 `bin/`）。**这是 npm 包。**
- `docs/` — 领域文档、ADR、测试说明、移植溯源。
- `.scratch/` — 本地临时件（不入库）。

## 版本与发布

版本号采用语义化版本 `0.0.x`，**以 npm 已发布最高版本 +1** 递增（与提交数无关）。发布前先核对基准：`npm view dsh-git-branch-spec dist-tags --json` 取 `latest`，下一版即其 PATCH + 1。发布到 npm 的包是 `plugin/` 目录，包内含预编译 sidecar（`plugin/bin` 不随 git 提交，但会打进 npm 包）。

版本号的单一来源是 `plugin/package.json` 的 `version`：改完运行 `npm run sync:version`，会同步根 `package.json`、`plugin/client.js` 的 `VERSION` 与 `CONTRIBUTING.md` 的状态行；`npm run check:version` 校验不漂移。

**DSH 版本兼容**：`plugin/package.json` 的 `engines.dsh` 声明 `>=0.3.0-rc.2 <0.4.0`（DSH 0.3.0-rc.2 及以上）。所有 DSH 宿主接口调用集中在 **DSH 适配层**（`plugin/src/dsh-adapter.js` + `plugin/client.js` 的 `createClientDshAdapter`）；DSH 升级时只改这一层。发布前 `node scripts/check-dsh-compat.mjs` 会用 GitHub Releases 最新 `dsh-v*` 标签比对 `engines.dsh`，不覆盖就阻断（CI 与 release 都会跑）。

## 致谢

本插件的分支模型逻辑来自两个优秀开源项目的移植，特此致谢：

- **[git-flow-next](https://github.com/gittower/git-flow-next)**（BSD-2-Clause）—— 提供了 git-flow 分支模型（feature / release / hotfix / support、init/config 等）的实现参考，本插件据此移植了对应命令语义。
- **[Git Town](https://github.com/git-town/git-town)**（MIT）—— 提供了 GitHub Flow / GitLab Flow / trunk-based 以及栈式分支（hack / append / prepend / set-parent 等）的实现参考，本插件据此移植了对应命令语义。

感谢两个项目作者与社区的长期维护，让分支规范化可以自包含地实现。移植件的来源、版本与改动详见 [`plugin/THIRD-PARTY-NOTICES.md`](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/plugin/THIRD-PARTY-NOTICES.md) 与 [`docs/port/PROVENANCE.md`](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/port/PROVENANCE.md)。

## 许可

本项目自身 [MIT](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/LICENSE)。包含从 git-flow-next（BSD-2-Clause）与 Git Town（MIT）移植的代码，完整许可见 [`plugin/THIRD-PARTY-NOTICES.md`](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/plugin/THIRD-PARTY-NOTICES.md) 与 [`docs/port/PROVENANCE.md`](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/port/PROVENANCE.md)。
