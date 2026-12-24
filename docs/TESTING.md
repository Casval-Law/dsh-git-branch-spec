# 发布前测试说明（首版）

> 用途：在**新会话**中逐项验证本插件能力，重点是自动化管理流程。本文自包含，新会话里直接说「按 docs/TESTING.md 测试本插件」即可开始。
> 当前状态：代码已实现且语法检查通过；以下均为**待人工验证项**，不是已验证结论。

## 0. 先做准备

1. **测试仓库必须放在 DSH 可写工作区内**（这是实测限制）：sidecar 以插件目录下的 exe 运行，对**工作区外**目录写 `.git/config` 会报 `Permission denied`（`git config --remove-section`/`--local` 失败）。因此请在**当前工作区内**建独立子目录测试，例如本仓库下的 `.scratch/gbs-test-001`（`.scratch/` 已被 git 忽略，测后删除即可）；不要用 `D:\tmp` 之类工作区外路径。**也绝不要用插件仓库根目录本身**（会污染插件仓库）。
2. 在该目录启动 DSH 会话（确保会话 cwd 就是测试仓库）。
3. 确认插件已重载：输入框左侧有「分支」chip；左侧栏有「Git 分支规范」图标；设置页有同名条目。
4. 确认 sidecar 存在：`plugin/bin/dsh-git-branch-spec-core.exe`；可跑 `node plugin/scripts/setup.mjs` 自检。

后文凡写「调用 `git_branch_model`」，指让助手调用该工具；凡写「看小窗」，指点输入框 chip 弹出的浮层。

---

## 1. 基础能力

| 编号 | 操作 | 预期 |
|---|---|---|
| 1.1 | 调用 `git_branch_model` `action=detect` | 返回 `repo:true`、`currentBranch:"main"`、`gitflow:null`、`gittown.present:false`、`localBranches` 含 main |
| 1.2 | 调用 `action=audit` | 返回 `violations:[]`、`branchCount` 为当前分支数 |
| 1.3 | 打开完整面板 →「① 选择仓库」点「检测」 | 结果区显示仓库为是、当前分支 main |
| 1.4 | 面板点「分支体检」 | 结果区显示体检分支数与违规数（未应用 git-flow 时通常 0 处违规） |

---

## 2. 模型应用与转换（小窗路径）

| 编号 | 操作 | 预期 |
|---|---|---|
| 2.1 | 看小窗，未应用模型时 | 「当前模型：未应用」；四个模型按钮均非常规主按钮样式；底部「应用」**灰化不可点**；开分支区显示「先应用模型后可在小窗手动新建分支」 |
| 2.2 | 点「Git Flow」→ 点「应用」 | 首次应用单击即生效；本地出现 `develop` 分支；提示「已应用 Git Flow」；小窗不关闭；Git Flow 按钮变**白底黑字**；当前模型显示「Git Flow（已应用）」 |
| 2.3 | 查看记录文件 | `.dsh/config/dsh-git-branch-spec/branch-model.json` 存在，`model:"git-flow"`、`longLived:["main","develop"]`、含 `topicBranches`（feature/release/hotfix/support 的前缀、起点、合流目标） |
| 2.4 | 查看 git 忽略 | `.git/info/exclude` 含 `.dsh/config/`；`git status` 看不到该记录文件 |
| 2.5 | 再点「GitHub Flow」→ 点「应用」 | 出现**二次确认框**，列「预期：清除旧模型配置、写入新模型配置、补建必需的长期分支」与「风险：不删旧分支（develop 变普通分支）、不提交工作区改动」 |
| 2.6 | 点「确认转换」 | 提示「已转换到 GitHub Flow」；`git config --local --get-regexp '^gitflow\.'` 为空；仓库根 `git-town.toml` 存在；**develop 分支仍在**；记录文件 `model:"github-flow"` |
| 2.7 | 同模型再「应用」 | 幂等，不报错、不二次确认 |
| 2.8 | 转换框点「取消」 | 配置与记录均不变 |
| 2.9 | 选中某模型但未确认 → 关闭小窗 → 重开 | 选中状态**被清空**，只按已应用模型预选/或为空 |
| 2.10 | 小窗顶部 | 「打开完整面板」在标题行、`[×]` 左侧；底部只剩右对齐「应用」 |

---

## 3. 自动管理流程（重点）

先确认当前是 **git-flow**（若不是，按 2.2 应用一次）。

### 3.1 `task-plan` 返回内容

调用 `git_branch_model`，`action=task-plan`，`intent` 填不同任务描述：

| 编号 | 仓库状态 | intent | 预期 |
|---|---|---|---|
| 3.1.1 | 未应用模型 | 任意 | `needInput:true, reason:"no-model", next.action:"ask-user"`；`modelChoices` 含 4 个 label+intro；助手先用提问工具问是否选模型，不得直接 create |
| 3.1.2 | 已应用 git-flow，develop 上有一条 `feature/login` 未合并分支 | `修复 login timeout` | `candidates` 含 `feature/login`（带 `ahead>0`、`lastCommit`）；`suggestion.type` 为 `hotfix` 或 `feature`、`suggestion.name` 非空、`confidence:"high"` |
| 3.1.3 | 同上 | `改一下这里` | `suggestion.confidence:"low"`（无名称可提炼） |
| 3.1.4 | detached HEAD | 任意 | `needInput:true, reason:"detached"` |
| 3.1.5 | 空仓库（unborn） | 任意 | `needInput:true, reason:"unborn"` |

### 3.2 端到端：有把握自动、拿不准才问

1. **明确任务**：在 main 上对助手说「修复登录超时的问题」。
   - 预期：助手先 `action=task-plan`；若**没有**相关候选分支，且能从任务定出类型与名称，则**直接** `action=create` 建分支并切换，一句话告知，不弹提问。
2. **明确任务 + 已有候选**：仓库里已有一条明显对应的未合并分支。
   - 预期：助手 `task-plan` 后**直接** `action=switch` 切过去并告知，不弹提问。
3. **含糊任务**：对助手说「改一下这里」。
   - 预期：助手 `task-plan` 后**用提问工具**问你分支类型/名称，或让你在多个候选里选。
4. 反例（记为失败）：不问缘由就建分支；或明知含糊仍自己编一个名字不问；或完全不调 task-plan 就动手。

### 3.3 分支操作（重命名 / 删除 / 合并）

| 编号 | 操作 | 预期 |
|---|---|---|
| 3.3.1 | 面板分支卡选中 `feature/login` → 重命名 → 输入 `feature/login-v2` 确认 | 分支改名成功，列表与当前分支刷新 |
| 3.3.2 | 小窗切换列表选分支 → 重命名 | 同上（小窗也支持） |
| 3.3.3 | 删除**已合并**分支 | 确认后删除成功 |
| 3.3.4 | 删除**未合并**分支 | 第一次返回需确认并提示 ahead 数；再确认（force）后删除，提示不可逆 |
| 3.3.5 | 尝试删除当前分支 / 长期分支（main、develop） | 被拒绝并提示原因 |
| 3.3.6 | 尝试重命名长期分支 | 被拒绝 |
| 3.3.7 | 删除/合并/重命名通过工具调用且未带 `confirm:true` | 返回 `needConfirm`，不执行 |
| 3.3.8 | 调用 `git_branch_model` `action=merge-status`（工作区有未提交改动） | `ready:false, clean:false`；工作区干净且无冲突时 `ready:true` |
| 3.3.9 | 面板合并 `feature/x` 到 `develop` 成功后 | 面板、chip、重开小窗都显示 `develop`（合并后停在目标分支） |
| 3.3.10 | 面板/小窗任一分支切换、重命名、删除、新建后 | chip 立即显示新分支，无需切换会话 |
| 3.3.11 | 在外部终端 `git switch` 后切回窗口 | chip 自动刷新为新分支（window focus） |
| 3.3.17 | 面板/小窗/助手工具合并或切换成功后（最迟 300ms 内） | chip 立即显示目标/当前分支，三处一致；SSE 变更后不需窗口重聚焦 |
| 3.3.18 | 在外部终端 git switch 且窗口保持可见（插件外变化） | ≤2.5 秒内 chip、面板、小窗自动跟随；文档隐藏期间不轮询 |
| 3.3.12 | trunk-based 模型下直接在 main 改动 | 不强制新建分支（允许直接改 main） |
| 3.3.13 | 当前在 `feature/x`（干净），发「修复文档 typo」 | `recommendation.action:"continue"`（小杂活与 feature 同级，累积在当前分支） |
| 3.3.14 | 当前在 `feature/x`（干净），发「紧急修复崩溃」（hotfix） | `recommendation.action:"sub-branch"`、`base:"feature/x"`、`requiredType:"hotfix"` |
| 3.3.15 | 用 `action=create` 带 `base:"feature/x"` 建子分支 | 新分支起点为 `feature/x`，并已切换过去 |
| 3.3.16 | 用 `action=merge` 带 `into:"feature/x"` 合并子分支 | 合入 `feature/x`（不是 develop），当前在 `feature/x` |
| 3.3.17 | 已合并的分支 | 不出现在 `candidates`；`discardedMerged` 计数正确 |
| 3.3.18 | 让基线前进使某 topic `behind>0` | `freshness.stale:true` |
| 3.3.19 | 合并 `feature/x` 到 `develop` 后 | `git branch` 仍含 `feature/x`；分支列表该项标「已合并」；合并提示含「仍保留（已合并，可安全删除）」 |
| 3.3.20 | 对已合并的 `feature/x` 点「删除已合并」 | 分支被删除（`git branch -d`），`develop` 内容不变 |
| 3.3.21 | git-flow 下从 `feature/x` 分叉 `feature/x-polish` 后查合并目标 | `mergeStatus.target = feature/x`（父分支，非 develop） |
| 3.3.22 | github-flow 下从 `feature/y` 分叉 `feature/y-polish` 后查合并目标 | `target = feature/y`（父分支，非 main） |
| 3.3.23 | 工作区有未提交改动时点合并 | 被拒绝（`worktree-not-clean`），面板提示先提交；不切分支、不改历史 |
| 3.3.24 | 刚创建、尚无提交的 topic 分支 | `merged=false`，不显示「已合并」 |
| 3.3.25 | 子分支合回任务分支后删除该子分支 | 判定为已合并，无需 force |

### 3.4 打开即自愈（reconcile）

reconcile 在**打开完整面板/小窗**时触发，返回 `adopted / repaired / createdBranches / violations`。

| 编号 | 操作 | 预期 |
|---|---|---|
| 3.3.1 | 新仓库只留引擎配置、无记录 → 打开面板 | `adopted:true`，记录文件被创建 |
| 3.3.2 | 记录为 github-flow，手动删除仓库根 `git-town.toml` → 打开面板 | `repaired:true`，`git-town.toml` 被重建 |
| 3.3.3 | 记录为 git-flow，手动删除 `develop` 分支 → 打开面板 | `develop` 被自动补建 |
| 3.3.4 | 记录为 gitlab-flow → 打开面板 | `staging`、`production` 被自动补建 |
| 3.3.5 | git-flow 模型下建一条不合前缀的分支（如 `random-branch`）→ 打开面板 | 状态行显示「体检 N 处违规」，`violations` 含该分支 |

---

## 4. 小窗与完整面板 UI

| 编号 | 操作 | 预期 |
|---|---|---|
| 4.1 | 看输入框 chip | 与「已计划」**齐平**（28px），内容为图标 + 当前分支名；无 git/无分支时只剩图标 |
| 4.2 | 未应用 / 已应用模型各看一次 chip | 未应用＝灰白药丸；已应用＝浅蓝底 + 蓝描边 + 蓝字 |
| 4.3 | 鼠标悬停面板各按钮、下拉、输入框、小窗按钮、chip | 有底色提亮反馈；按下有更深反馈；禁用按钮无反馈 |
| 4.4 | 用 Tab 键聚焦按钮/输入框 | 出现 2px 蓝色内描边环 |
| 4.5 | 开分支下拉/输入框悬停与聚焦 | 同 4.3/4.4（这是此前「开分支区无高亮」的修复点） |
| 4.6 | 面板「① 选择仓库」选目录 / 「跟随工作区」 | 手动指定生效，清除后回到当前工作区 |
| 4.7 | 面板「③ 手动新建分支」 | git-flow 有类型+名称；其它模型只名称；成功提示「已创建 <分支>」 |
| 4.8 | 面板头部「返回会话」 | 回到当前会话；左侧栏点会话也能回 |
| 4.9 | 设置页入口 + 入口位置三档（两边/仅侧边栏/仅设置） | 侧边图标与设置页按档位显示，**chip 始终在** |
| 4.10 | 小窗关闭方式 | 点 ×、Esc、点外部、点 chip 自身均可关闭 |

---

## 5. 文件落点与隔离

| 编号 | 操作 | 预期 |
|---|---|---|
| 5.1 | 找插件产生的文件 | 只有 `.dsh/config/dsh-git-branch-spec/branch-model.json` 在仓库本地；`git-town.toml` / `.gitflow` 是引擎标准配置，仍在仓库根 |
| 5.2 | `git status` | 记录文件不出现（被 `.git/info/exclude` 排除） |
| 5.3 | 旧路径迁移：手工造一个 `.dsh/config/branch-model.json` → 打开面板 | 自动迁到新子目录并删除旧文件，内容不丢 |
| 5.4 | `node plugin/scripts/branch-model.mjs status` | 打印记录与新/旧路径状态 |
| 5.5 | `node plugin/scripts/branch-model.mjs set gitlab-flow` | 生成/更新记录文件，`model:"gitlab-flow"` |
| 5.6 | `node plugin/scripts/setup.mjs` | 自检通过（node/git/sidecar/package） |

---

## 6. 助手上下文

| 编号 | 操作 | 预期 |
|---|---|---|
| 6.1 | 在新会话问助手「有哪些 skill」或看技能列表 | 出现 `git-branch-spec` 与 `git-branch-spec-setup` 两个运行时 skill |
| 6.2 | 观察助手系统提示/行为 | 有静态指引：改代码/提交前先读 `.dsh/config/dsh-git-branch-spec/branch-model.json`、先 `ensure-branch`、拿不准先问用户 |
| 6.3 | 让助手在测试仓库开分支但不给名字 | 先问用户分支名，而不是自己定（同 3.2） |

---

## 7. 已知边界与观察点（测试时记录现象，不预设为通过）

> 首轮测试后已修复下列 1、2、3；4、5、6 仍为现状。

1. ~~工具 `select` 与 UI「应用」路径不同~~（**已修复**）：`select` 现统一委托 `applyModel`，会做转换清旧配置，不再产生双配置残留。
2. ~~工具描述过时~~（**已修复**）：`git_branch_model` 的 description 已改为「所有引擎本地移植，无需外部 CLI」。
3. **git-flow 转换残留**（**已修复**）：`git config --remove-section gitflow` 只删主段、留下 `[gitflow "branch.x"]` 子段的问题，改为逐键 `--unset-all`，Node 桥与 Rust `remove_section` 均已修。验证：转换后 `git config --local --get-regexp '^gitflow\.'` 应为 0 行。
4. **trunk-based 与 github-flow 的引擎配置相同**（都是 `[branches] main="main"`）：只有本地记录能区分；换机器首次打开会把 trunk 暂识别为 github-flow，需显式应用一次以写入准确记录。
5. **非 git-flow 模型的分支体检是占位**：`audit` 的违规检查只覆盖 git-flow 前缀；其它模型下通常 `violations:[]`。
6. **chip 分支名刷新时机**：创建分支后 chip 的分支名可能要重开小窗或切换会话才更新（chip 按 cwd 变化刷新）。
7. **无后台常驻监视**：插件不监听文件改动、不会自动建分支；分支管理只发生在用户发出任务后（助手 `task-plan`）或你在面板/小窗显式操作时。
8. **沙箱限制**：sidecar 只能对**工作区内**的仓库写 `.git/config`；工作区外仓库的模型应用/转换会失败（见 §0）。

---

## 8. 测试后清理

- 删除临时测试仓库目录即可；记录文件随仓库一起删除。
- 如果误在插件仓库测试产生了 `git-town.toml` 或 `.dsh/config/`，删除它们（`git status` 应恢复干净）。
- 若提交了测试分支，切回 main 后删除测试分支：`git branch -D <测试分支>`。

## 9. 问题记录格式

发现问题时按此格式记录，便于快速定位：

```
编号：T2.6
步骤：在已应用 git-flow 的仓库点 GitHub Flow → 应用 → 确认转换
预期：gitflow.* 清空、git-town.toml 生成、develop 保留
实际：？（贴具体现象 / 报错原文 / 截图）
环境：测试仓库路径、会话 cwd、模型记录内容
```

---

## 10. DSH 0.3.0-rc.2 适配验证

前置：本机 Desktop 的 DSH 为 0.3.0-rc.2（`app.asar/dsh/package.json` → `@deepseek-ai/dsh-desktop-runtime 0.3.0-rc.2`）。

| 编号 | 操作 | 预期 |
|---|---|---|
| 10.1 | 在 Desktop 0.3.0-rc.2 装载本插件 | 加载成功；输入框 chip、左侧栏图标、设置页入口都在 |
| 10.2 | 调 `git_branch_model action=detect` | 正常返回，无报错 |
| 10.3 | 调 `/api/dsh-git-branch-spec/capabilities` | 匿名可达（不 401）——`auth: 'anonymous'` 已生效 |
| 10.4 | `node scripts/check-dsh-compat.mjs --latest dsh-v0.3.0-rc.2` | 打印 OK，exit 0 |
| 10.5 | `node scripts/check-dsh-compat.mjs --latest dsh-v0.4.0` | 打印 FAIL「不在 engines.dsh 范围内」，exit 1 |
| 10.6 | `node --test plugin/test/dsh-adapter.test.mjs plugin/test/service.test.mjs` | 全部通过 |
| 10.7 | 用 < 0.3.0-rc.2 的 DSH 装载插件 | DSH 按 `engines.dsh` 判不满足，拒绝加载 |
| 10.8 | `node scripts/sync-version.mjs --check` | 输出「已同步（--check OK）」 |

## 11. 极端开场（无仓库 / 无 git）

| 用例 | 操作 | 预期 |
|---|---|---|
| 11.1 | 在未初始化 git 的目录打开面板 | 显示「当前目录还不是 Git 仓库」引导与创建仓库按钮，不出现模型选择 / 确认应用；`task-plan` / `ensure-branch` 返回 `needInput` 且 `reason=not-repo`（不是 `no-model`）；`applyModel` 拒绝 |
| 11.2 | PATH 中没有 git（未安装 / 卸载后） | 显示「没有找到系统 Git」提示；`task-plan` / `ensure-branch` 返回 `needInput` 且 `reason=no-git`；`initRepo` 返回安装 Git 的中文提示 |
| 11.3 | 正常 git 仓库回归 | `overview.gitAvailable=true`、`repo=true`，既有 1-10 流程不变 |

## 12. Round 2 用户/开发者双视角复审

| 编号 | 操作 | 预期 |
|---|---|---|
| 12.1 | 未选模型时打开完整面板 | 首屏顺序：选择仓库 → 第 1 步 · 选择分支模型 → 折叠的分支 → 手动新建分支 → 运行结果；「插件按钮显示在哪」在页尾；已应用模型用户布局不变 |
| 12.2 | 选一个模型 | 首层只有白话简介；点「展开看详细规则」才展开分支规则表，行话/开发者句子消失 |
| 12.3 | 首次「确认应用」git-flow | 结果「已启用分支模型：Git Flow」「本次新建：develop」「下一步：回到对话…」+「回到对话」按钮；分支表已含 develop（无需再点检测） |
| 12.4 | 分支卡健康摘要 / 清理 | 有已合并 topic 分支时显示「清理已合并分支（N）」；先列名单确认，确认后只删这些已合并分支，不碰长期/当前/未合并分支 |
| 12.5 | 分支列表 | 分支名下方小字「领先 N · 落后 M · 最近：<提交主题>」 |
| 12.6 | 称法 | 当前模型→分支模型；未应用→还没选分支模型；已应用→已启用；topic→任务分支；其它→其他分支 |
| 12.7 | `node --test plugin/test/dsh-adapter.test.mjs plugin/test/service.test.mjs` | 全过（含 cleanupMerged 与 select createdBranches） |

## 13. Round 3 用户截图复审：已启用模型识别与按钮对齐

| 编号 | 操作 | 预期 |
|---|---|---|
| 13.1 | 已有模型记录（如 github-flow）时打开完整面板 | 标题下常驻「当前已启用分支模型：GitHub Flow」；GitHub Flow 按钮白底黑字＋「已启用」；它的介绍默认展开，可见「停用分支模型」；不再出现「请选择一个分支模型…」 |
| 13.2 | 接着看四个模型按钮 | 已启用按钮为白底主按钮（与小窗一致）、不再带「推荐」；其余按钮不抢选中态；点其它模型才进预览态，仍需确认才切换 |
| 13.3 | 未启用模型的新仓库 | 仍显示「第 1 步 · 选择分支模型」和原提示；不回退首屏布局 |
| 13.4 | 有「合并到 <目标分支>」提示的已启用仓库 | 「切换」「合并到 <目标分支>」「切换到 <branch>」「重命名 / 删除」的右边缘同「操作」列右沿重合（同 10px 内缩） |
| 13.5 | 应用 / 转换 / 停用模型之后 | 选择状态与 appliedModel 同步：成功后默认展开新模型；停用后 selected 清空、分支角色/健康摘要经 detectAt 刷新；切换仓库后不沿用旧候选项 |
| 13.6 | 对照小窗 | 小窗能显示的已启用模型反馈（预选、白底按钮、隐藏推荐、已启用文字）完整页面都能显示（完整页面是超集） |
| 13.7 | `node --test plugin/test/dsh-adapter.test.mjs plugin/test/service.test.mjs plugin/test/client-contract.test.mjs` | 全过 |

## 14. Round 3.1 回归：dirty 时合并按钮

> 本节记录 Round 3.1 的旧口径（dirty 就置灰），已被 §16 Round 5 取代；仅留作历史回归记录。

| 编号 | 操作 | 预期 |
|---|---|---|
| 14.1 | 工作区有未提交改动（如 `?? git-town.toml`）且可无冲突合并 | 「工作区有未提交改动，提交或暂存后才能合并到 <目标分支>。」仍在；同一行右侧「合并到 <目标分支>」按钮仍显示但置灰禁用（title 提示） |
| 14.2 | 工作区干净 | 维持 13.4：「可将 … 无冲突合并到 <目标分支>。」＋可点「合并到 <目标分支>」的 6 列 grid 行 |
| 14.3 | 本来就 mergeable=false 且不 dirty | 不出现 mergeInfo 行（维持原行为） |

## 15. Round 4：取消选择禁用态、按钮说明与危险警示

| 编号 | 操作 | 预期 |
|---|---|---|
| 15.1 | 已有已启用模型（如 GitHub Flow）时打开完整面板 | 模型卡操作行的「不选了」已改名「取消选择」；当前所选就是已启用模型，该按钮置灰不可点（title：当前已启用此模型，无需取消选择） |
| 15.2 | 点选另一个模型（如 Git Flow） | 「取消选择」恢复可点；点击后只收起该模型介绍、回到已启用的 GitHub Flow，不改变任何设置 |
| 15.3 | 看模型卡按钮下方小字 | 三条逐键说明：停用分支模型…、取消选择…、确认应用…；未启用模型时只显示后两条 |
| 15.4 | 看分支卡 / 仓库卡等其它按钮 | 分支体检、清理已合并分支、切换、重命名、删除、合并到 <目标分支>、开始、仅初始化 / 初始化并提交等有就近小字或 title；小窗同功能控件有 title |
| 15.5 | 未合并分支的「确认删除（不可逆）」/「确认停用」 | 确认按钮用红色（--dsw-alias-state-error-primary）；确认转换 / 合并到 <目标分支> 只用普通警告文字，不涂红 |
| 15.6 | 检查用户可见文案（plugin/client.js、plugin/src/service.js） | 不再出现「短命 / 超短 / 极短」；统一为「短期 / 短期分支」（测试的反向断言与本表除外） |
| 15.7 | `node --test plugin/test/dsh-adapter.test.mjs plugin/test/service.test.mjs plugin/test/client-contract.test.mjs` | 全过（含 Round 4 契约断言） |

## 16. Round 5：合并门槛、未提交表格与二次确认

| 编号 | 操作 | 预期 |
|---|---|---|
| 16.1 | 仓库里 `git-town.toml` 已纳入版本库（工作区干净）时打开面板 | 工作区干净；合并行固定显示「仓库中的提交情况：未提交 0 项，用户决议暂不提交 0 项；本分支领先 <目标分支> K 个提交。工作区干净，可以合并。」，「合并到 <目标分支>」可点 |
| 16.2 | 在可合并分支上新建未提交文件（未跟踪）再看合并行 | 显示「未提交 1 项」；按钮禁用；不再出现旧文案「工作区有未提交改动，提交或暂存后才能合并到 …」 |
| 16.3 | 看未提交表格 | 三线表（与分支规则表同形制：外层上下 2px 线、表头下 1px 线，无竖线、无行内分隔线）；「未提交表格」标题上方一行空行；列有「类型｜路径｜未提交原因｜归类｜操作」；类型是「文件」或「目录」，未提交原因（未跟踪 / 已修改未暂存 / 已暂存待提交 / 已删除 / 已重命名），归类是「未提交」或「用户决议暂不提交」；目录项只显示目录（`dir/`，不展开子文件） |
| 16.4 | 点某行「纳入暂不提交」 | 该项归类变成「用户决议暂不提交」（排在未提交之后）；「未提交 N 项」减 1、「用户决议暂不提交 M 项」加 1；按钮恢复可点。写入 `.dsh/config/dsh-git-branch-spec/keep-uncommitted.json`（不进 git），不提交或删除文件 |
| 16.5 | 点「移出暂不提交」 | 该项回到「未提交」，按钮重新禁用。按钮下方有「纳入暂不提交」「移出暂不提交」两组说明，按 功能 / 影响 / 边界 / 风险 分类分行为「…不会提交或删除文件」「…可随时移出」「…重新算未提交，会重新拦住合并」 |
| 16.6 | 点击可用的「合并到 <目标分支>」 | 不直接合并，先弹「确认合并到 <目标分支>」：源分支→目标、领先提交数、未提交表格（若有）、警示小字；按钮「取消」「确认合并到 <目标分支>」 |
| 16.7 | 看确认框警示小字 | 「影响：未提交项不会进入合并提交。」「风险：切换分支时可能随工作区带到 <目标分支>。」 |
| 16.8 | 有未提交项时调用合并 | 返回 `worktree-not-clean`，附未提交 path 提示；只能先「纳入暂不提交」或提交 |
| 16.9 | 未提交项与用户决议暂不提交并存时看表格 | 排序：未提交在前，用户决议暂不提交在后；「仓库中的提交情况」同时给出两个计数 |
| 16.10 | 工作区只有「用户决议暂不提交」项时 | 可合并；显示「仓库中的提交情况：未提交 0 项，用户决议暂不提交 M 项；…」 |
| 16.11 | `node --test plugin/test/dsh-adapter.test.mjs plugin/test/service.test.mjs plugin/test/client-contract.test.mjs` | 全过（含 Round 5 与 5.1 契约断言） |


## 17. Round 5：界面说明文案分类与换行

| 编号 | 操作 | 预期 |
|---|---|---|
| 17.1 | 看面板 / 小窗的说明小字与 title | 按固定分类标签 `功能：` / `影响：` / `边界：` / `风险：` 分行；标签顺序固定、按需出现 2–4 类；每行一句、≤30 汉字；不再用「；」把多句串成一行 |
| 17.2 | 看确认框（模型转换 / 停用 / 新建分支 / 合并） | 预期与风险同样按四类分行（如「边界：不删除旧分支，不提交工作区改动。」「风险：旧分支（如 develop）会变为普通分支。」） |
| 17.3 | 看 tool.js 的 hint/risks 与 service.js 的 needInput hint | 同套分类换行（`\n`），无「；」串行；`node --test plugin/test/dsh-adapter.test.mjs plugin/test/service.test.mjs plugin/test/client-contract.test.mjs` 全过（含新的说明文案契约断言） |
| 17.4 | 看 `plugin/client.js` 的 `BTN_TIPS` | 每条是 `{ 功能, 影响, 边界, 风险 }` 对象（按需），由 `tipText()` / `TipBlock` 生成多行文本；无直接拼接对象产生的 `[object Object]` |
| 17.5 | 查 GLOSSARY.md 与 docs/UX.md | 有「界面说明文案」词条与「说明文案规范」小节，口径一致 |
| 17.6 | 看模型卡三键说明块 | 块头为 `「 停用分支模型 」` / `「 取消选择 」` / `「 确认应用 」`（全角引号内两侧各一空格）并加粗；三块之间各留一个空行；不再出现裸写块头 |
| 17.7 | 看同一块的重复分类词 | 同类分类词只在首行出现一次，后续同类句换行并与首行正文左对齐（如 `影响：按新模型补建长期分支。` 下一行 `只改配置与分支引用。`）；不出现连续两行 `功能：` / `影响：` |
| 17.8 | 看「操作说明」与未提交表格说明块 | `「 切换 」` `「 重命名 」` `「 删除 」`、`「 纳入暂不提交 」` `「 移出暂不提交 」` 同样引号包裹并块间空行 |
| 17.9 | 看所有说明文案的分类词字重（审计说明 / 合并状态 / dirty 警示 / 确认框 / 小窗） | 分类词统一 600 字重、正文 400（`TipBlock` 与 `TipText` 一致）；不再出现同一分类词一处 600 一处 400；`client-contract.test.mjs` 的 TipText 契约断言通过 |
| 17.10 | 看截图框出的行首字段标签：`当前路径：` / `分支模型：` / `分支健康：`，以及 `当前目录：` / `当前已启用分支模型：` / `仓库中的提交情况：` / `下一步：` / `接下来：` / `最近：` / `fmt()` 多行结果 | 所有行首标签前缀统一 600 字重、正文 400（`LeadLabel`，20 处调用）；字段列 caption 与双行小窗 `状态` / `分支模型` 标签也 600；不再只有四类分类词 600 而字段标签 400 |
| 17.11 | 看运行结果框内六行（Git 仓库 / 当前分支 / 仓库 / 已启用分支模型 / 自动维护 / 本地分支） | 与上方说明文案同一字体档位：12px、lineHeight 1.7、secondary 色；`ResultLines` 两列 grid，标签 600（max-content 列）、正文 400（minmax(0,1fr)），gap 6，六行 value 左沿一致，续行对齐正文列；无冒号/`•` 行跨两列；`client-contract.test.mjs` 的 ResultLines 断言通过 |

## 18. Round 6：整体 UI 评审（详细规则分段 + 版式节奏 + 文案语体）

| 编号 | 操作 | 预期 |
|---|---|---|
| 18.1 | 展开「查看详细规则」 | 四段各为一张 `SECTION` 小卡（1px 边框/圆角 8/12px 内边距），段间 12px；段标题 13px/600：模型概览 / 分支规则 / 场景选择 / 涉及分支 |
| 18.2 | 看卡片与表格间距 | 卡片 `padding: 20px 22px`、卡片间 16px；`InfoTable` 行 10px/1.6；`BranchSpec` 列宽 `13% 13% 18% 40% 16%`、行 10px/1.6；三线表不变 |
| 18.3 | 通读面板与表格文案 | 正式书面语：无「一句话看懂 / 按场景怎么选 / 它们是干什么的 / 当「…」/ 点选 / 换模型会先让你确认」等口语；行标签为名词短语 |
| 18.4 | `node --test plugin/test/dsh-adapter.test.mjs plugin/test/service.test.mjs plugin/test/client-contract.test.mjs` | 全过（含 Round 6 版式与文案契约断言） |
| 18.5 | 构造「未提交 0 项、用户决议暂不提交 1 项、工作区有改动」的合并摘要 | 只出现一行 `影响：`（同类合并），`风险：` 单独一行；任意条件组合下同一说明块内同一分类标签只出现一次（`TipLines` 机制） |

## 19. 自动化有效性自检（Round 7）

| 编号 | 操作 | 预期 |
|---|---|---|
| 19.1 | `node scripts/selfcheck.mjs` | 依次输出 detect / modelStatus / task-plan / merge-status 四步结果，全部 OK，退出码 0 |
| 19.2 | 中文任务 `修复界面说明文案的字重` | task-plan 给出可执行建议（confidence=high 或 medium，name 非空），不落到 `ask` |
| 19.3 | `hotfix 修复线上崩溃` / `release 准备 1.2 版本` | 类型分别判为 hotfix / release，不被 feature 规则抢先 |
| 19.4 | 含糊任务 `改一下这里` | 仍为 `confidence=low`、`action=ask`，不硬猜 |
| 19.5 | `node --test plugin/test/dsh-adapter.test.mjs plugin/test/service.test.mjs plugin/test/client-contract.test.mjs` | 全过（含 19.2–19.4 的判定层用例） |

## 20. 未建仓库空状态（Round 8）

| 编号 | 操作 | 预期 |
|---|---|---|
| 20.1 | 选择一个非 Git 目录后检测 | 页面照常显示页头、插件按钮显示位置、选择仓库、选择分支模型、分支、手动新建分支、运行结果七块，不再只剩一张小卡 |
| 20.2 | 查看各卡 | 页头与选择仓库卡显示「还不是 Git 仓库」状态；分支卡显示「还没有 Git 仓库，暂无分支可展示」；手动新建分支卡提示需先创建仓库并应用模型；运行结果卡提示创建后可查看结果 |
| 20.3 | 查看分支模型卡 | 四种模型与介绍可浏览，「确认应用」置灰，悬停提示「需先创建 Git 仓库」 |
| 20.4 | 点「创建 git 仓库」 | 弹出二次确认块，显示当前路径与影响说明，提供取消 / 仅初始化 / 初始化并提交；确认后创建成功并自动切到正常布局 |
| 20.5 | `node --test plugin/test/client-contract.test.mjs` | 含 Round 8 契约用例，全过 |

## 21. 切换分支的预检与出路（Round 9）

| 编号 | 操作 | 预期 |
|---|---|---|
| 21.1 | 本地改动与目标分支冲突时点「切换」 | 确认块列出会被覆盖的具体文件，并出现「取消 / 先提交再切换 / 暂存并切换」，不再弹出 git 英文报错 |
| 21.2 | 选「先提交再切换」 | 改动在当前分支提交，随后切换成功，工作区干净 |
| 21.3 | 选「暂存并切换」 | 切换成功；若恢复冲突，工作区退回目标分支的干净状态，改动原样留在 stash 并提示 |
| 21.4 | 本地改动与目标分支不冲突 | 直接切换，确认块只写风险提示，不多出选项 |
| 21.5 | 侧边栏快速面板切换 / 合并前切目标分支 | 与完整面板行为一致（同样预检、同样三条出路） |
| 21.6 | 有未提交项时点合并 | 提示「存在未提交项，合并已被阻止；可在下方未提交表格里「纳入暂不提交」，或先提交再合并」，不出现 worktree-not-clean 代号 |
| 21.7 | `node --test plugin/test/service.test.mjs plugin/test/client-contract.test.mjs` | 含 Round 9 预检与出路用例，全过 |

### 3.5 未确认即离开视为取消

凡需显式确认才生效的操作，未确认就关闭小窗/切走面板/换工作区，重开时不得残留待确认状态。

| 编号 | 操作 | 预期 |
|---|---|---|
| 3.5.1 | 小窗选一条分支（出现「确认切换到 X」）后点窗外关闭，再打开 | 显示当前分支，无「确认切换」，无重命名/删除行 |
| 3.5.2 | 小窗点「重命名」输入一半后关闭，再打开 | 无输入框残留 |
| 3.5.3 | 小窗点「删除」（含未合并二次确认）后关闭，再打开 | 无删除确认残留 |
| 3.5.4 | 小窗点「取消应用」/「创建仓库」确认框后关闭，再打开 | 确认框不残留 |
| 3.5.5 | 面板选模型出现转换确认后返回对话，再进面板 | 无确认条，高亮回到当前已应用模型 |
| 3.5.6 | 面板选分支/重命名/删除/清理/合并确认后返回对话，再进面板 | 均无残留 |
| 3.5.7 | 在小窗/面板做上述选择后切换工作区再切回 | 不继承上一仓库的待确认状态 |

### 3.6 主分支保护与一键迁移

| 编号 | 操作 | 预期 |
|---|---|---|
| 3.6.1 | 应用非 trunk 模型后查看 `.git/hooks/pre-commit` | 含受管标记块，`/guard/status` 返回 `enabled:true` |
| 3.6.2 | 在 main 上 `git commit` | 被拒绝，提示含「主分支保护」与三条出路；改动仍在工作区 |
| 3.6.3 | 切到 feature 分支后提交 | 成功 |
| 3.6.4 | trunk-based 模型下在 main 提交 | 成功（不拦） |
| 3.6.5 | `DSH_GIT_BRANCH_SPEC_BYPASS=1 git commit` 或 `--no-verify` | 成功（临时绕过） |
| 3.6.6 | 仓库原本有 pre-commit，再启用保护 | 原钩子改名为 `pre-commit.dsh-backup` 并被链式执行；停用后恢复原名 |
| 3.6.7 | 在 main 有未提交改动时点「迁移到新分支」 | 新建并切到该分支，改动随迁移保留，main 干净 |
| 3.6.8 | main 上有未推送提交时迁移 | 首次返回需确认；确认 `includeCommits` 后提交一起迁到新分支，main 回退到上游 |
| 3.6.9 | 已在 feature 分支时点迁移 | 提示无需迁移（noop） |

### 3.7 改动许可按模型策略校验（提交与合并）

| 编号 | 操作 | 预期 |
|---|---|---|
| 3.7.1 | git-flow：feature 分支直接合入 main | 被拒，提示「改动许可校验」并指出应合入 develop；`git merge --abort` 可复原 |
| 3.7.2 | git-flow：feature 合入 develop | 放行 |
| 3.7.3 | git-flow：develop 合入 main（晋级） | 放行 |
| 3.7.4 | github-flow：feature 合入 main | 放行（mergeTo 含 main） |
| 3.7.5 | 不符合任何前缀、也非长期的分支上提交 | 放行，且 `/guard/status` 标记 `unmanaged:true` |
| 3.7.6 | trunk-based：main 直接提交 | 放行 |
| 3.7.7 | 切换到其他模型后重复 3.7.1 | 拦截规则随模型变化（不写死分支名） |

### 3.8 跨工作区/会话的状态隔离

| 编号 | 操作 | 预期 |
|---|---|---|
| 3.8.1 | A 仓库切换分支产生提示后，**不关闭**小窗，切到非 git 的 DshTest | 提示消失，分支下拉为空，不显示 A 的任何信息 |
| 3.8.2 | 同样操作在完整面板上重复 | 面板内容与提示都切到新工作区 |
| 3.8.3 | 小窗打开时切换会话 | 小窗自动关闭（不显示上一个会话的仓库） |
| 3.8.4 | 快速连续切换两个工作区（制造慢响应） | 最终显示的是最后切换的工作区，旧响应不得覆盖 |
| 3.8.5 | 同一工作区内正常切换/重命名/删除/迁移 | 提示正常出现且**不会**被误清 |
| 3.8.6 | 面板中手选一个未应用的模型，同时触发后台刷新 | 手选高亮不被冲掉 |
| 3.8.7 | 关闭小窗/离开面板再回来 | 无待确认选择、无残留提示（同 §3.5） |

### 3.9 分支行内操作与取消一致性

| 编号 | 操作 | 预期 |
|---|---|---|
| 3.9.1 | 分支表任意非当前行点「切换」→ 点「取消」 | 界面回到与操作前完全一致（只剩每行三个按钮），不出现多余的「切换到 X」按钮或说明残留 |
| 3.9.2 | 点某行「重命名」展开 → 点「取消」 | 该行恢复三个按钮，输入框消失 |
| 3.9.3 | 点某行「删除」展开 → 点「取消」 | 同上；未合并分支二次确认后取消也不残留 |
| 3.9.4 | 当前分支行 | 切换与删除置灰并有 hover 说明，重命名可用 |
| 3.9.5 | 说明块 | 三组说明常驻、左对齐，块头「 名称 」加粗，正文按 功能/影响/边界/风险 分行，每行 ≤30 汉字 |
| 3.9.6 | 小窗：选中非当前分支 | 先出现 切换/重命名/删除；点「切换」出确认行；取消只关确认、保留选择 |

---

## 11. 可选分支模型与提交保护（2026-12 整改验收）

| 编号 | 操作 | 预期 |
|---|---|---|
| 11.1 | 无模型仓库首次 task-plan | needInput:true reason:"no-model"，hint 给「这次先不用」「以后都不用」且无「停手」字样 |
| 11.2 | 选「这次先不用」→ action=model-choice choice=not-now → 再 task-plan | previouslyDeclined:true；照常做任务（普通 git 提交、不建分支）；本会话不再问 |
| 11.3 | 选「以后都不用」→ model-choice choice=disabled → 再 task-plan | reason:"model-disabled" 且 needInput 不为 true；reconcile 不自动采纳、不装提交保护（无 .git/hooks 文件） |
| 11.4 | 已应用仓库「停用分支模型」→ 打开面板 | 仍显示已停用（不会变回未应用/自动采纳） |
| 11.5 | 显式应用模型 → 看确认文案 | 有白话「提交保护」说明（不提「钩子」）；应用后有提交保护 |
| 11.6 | 卸载提交保护 → 打开面板 | 不再自动装回；hookStatus.optedOut:true，并提示可手动重新开启 |
| 11.7 | 自动采纳已有配置 | 状态注「已采纳现有配置（提交保护未开启）」并有「开启提交保护」按钮 |
| 11.8 | 版本规则 needs-policy 选「暂不设置」→ merge-status | status 变 deferred，不再每轮 needs-policy；之后可按需重选 |
| 11.9 | 用户明确说「这次就在 main 上提交」 | 助手先说明会被提交保护拦下，给 DSH_GIT_BRANCH_SPEC_BYPASS=1 / --no-verify，由用户拍板 |
