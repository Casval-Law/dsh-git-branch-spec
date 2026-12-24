// Settings / main panel for dsh-git-branch-spec. Plain-JS React (no build step).
// Education-first model selection: select -> read the model banner + branch
// preview -> confirm to apply. Styled with DSH theme tokens.
window.__ModuleLoader__.load({
  id: 'dsh-git-branch-spec',
  factory(require) {
    const React = require('react');
    const I18N_NS = 'dsh-git-branch-spec';
    const EN_MAP = {
  "两边显示": "Show in both places",
  "仅侧边栏": "Sidebar only",
  "仅设置": "Settings only",
  "Git Flow：适用于需要正式发版的团队。日常开发在 develop 分支进行，发版时合并至 main。": "Git Flow: for teams that ship formal releases. Daily work happens on develop; releases are merged into main.",
  "main（生产）、develop（集成）": "main (production), develop (integration)",
  "仓库初始化": "Repository setup",
  "（不主动合并出去）": "(not merged out automatically)",
  "仅接受来自 release/* 或 hotfix/* 的合并，每次合入对应一个发布版本": "Only accepts merges from release/* or hotfix/*; each merge corresponds to one release",
  "永久": "Permanent",
  "从 main 初始化": "Initialized from main",
  "作为 release/* 的创建来源；接收 release/* 与 hotfix/* 的合回并": "Source for release/*; receives release/* and hotfix/* merges",
  "日常功能集成、缺陷修复": "Daily feature integration and bug fixes",
  "新功能开发": "New feature development",
  "临时": "Temporary",
  "main 和 develop": "main and develop",
  "只做缺陷修复、版本号与发布说明准备，冻结新功能": "Bug fixes only; prepare version numbers and release notes; no new features",
  "临时，发布后删除": "Temporary; delete after release",
  "main 和 develop（若存在活跃 release 也需同步）": "main and develop (and any active release branch)",
  "仅处理线上紧急缺陷": "Hotfixes for production emergencies only",
  "临时，修复发布后删除": "Temporary; delete after the fix ships",
  "feature 从 develop 出 → 合回 develop；release/hotfix 从 develop/main 出 → 合回 main → 再合回 develop": "feature starts from develop → merges back to develop; release/hotfix starts from develop/main → merges to main → back to develop",
  "隔离并行开发、支撑版本冻结与线上紧急修复": "Isolates parallel work, supports release freeze and production hotfixes",
  "长期分支承担生产与集成职责，临时分支用于隔离开发、发版与紧急修复。": "Long-lived branches handle production and integration; temporary branches isolate development, releases and hotfixes.",
  "日常新功能": "Day-to-day features",
  "feature/* 从 develop 出，完成合回 develop": "feature/* starts from develop and merges back when done",
  "准备发版": "Prepare a release",
  "release/* 从 develop 出，稳定后合回 main 并合回 develop": "release/* starts from develop; when stable it merges to main and back to develop",
  "线上紧急修复": "Production hotfix",
  "hotfix/* 从 main 出，修好合回 main 与 develop": "hotfix/* starts from main; once fixed it merges to main and develop",
  "会自动保存这个模型的设置，并新建 develop 分支。": "The model settings are saved automatically and the develop branch is created.",
  "GitHub Flow：适用于持续上线的网站或服务。仅保留 main 一条主分支，改动在短期 feature 分支完成，合并后立即发布。": "GitHub Flow: for websites or services that ship continuously. Only main is kept; changes are made on short-lived feature branches and released immediately after merging.",
  "feature/*（目标存续时间 ≤ 2 天）": "feature/* (target lifetime ≤ 2 days)",
  "持续部署（不主动合并出去）": "Continuous deployment (not merged out automatically)",
  "只接受 feature/* 的合并请求，随时可发布": "Accepts merge requests from feature/* only; always releasable",
  "main（合并后马上发布）": "main (deploy immediately after merge)",
  "小改动 / 新功能，短期使用": "Small changes / new features, short-lived",
  "临时（目标 ≤ 2 天）": "Temporary (target ≤ 2 days)",
  "feature 从 main 出 → 合并回 main → 立即发布": "feature starts from main → merges back to main → deploy immediately",
  "轻量、快速迭代，适合小团队与 SaaS/Web": "Lightweight and fast; good for small teams and SaaS/Web",
  "main 随时可发布，feature 短期分支隔离小改动": "main is always releasable; short-lived feature branches isolate small changes",
  "小改动 / 新功能": "Small changes / new features",
  "feature/* 从 main 出，合并回 main 即发布": "feature/* starts from main; merging back to main ships it",
  "会自动保存这个模型的设置。": "The model settings are saved automatically.",
  "GitLab Flow：适用于按环境分阶段上线的项目。在 main 之外增设预发、生产等环境分支，逐级发布。": "GitLab Flow: for projects deployed in stages by environment. Adds staging and production branches beyond main and promotes changes step by step.",
  "main + staging / production（或 release/*）": "main + staging / production (or release/*)",
  "推进到 staging → production": "Promote to staging → production",
  "接收 feature/*、hotfix/* 合并": "Receives merges from feature/* and hotfix/*",
  "从 main 推进": "Promoted from main",
  "预发环境验证": "Verify in staging",
  "永久（环境分支）": "Permanent (environment branch)",
  "从 staging / main 推进": "Promoted from staging / main",
  "（部署终点，不主动合并出去）": "(deployment endpoint; not merged out automatically)",
  "仅接受经 staging 验证的变更": "Accepts only changes verified in staging",
  "main 并同步环境分支": "main and sync environment branches",
  "紧急修复": "Hotfix",
  "feature 从 main 出 → 合并 main → 按环境推进 staging → production": "feature starts from main → merges to main → promotes through staging → production",
  "多环境部署，兼顾灵活性与控制力": "Multi-environment deployment with flexibility and control",
  "main 为基线，环境分支承载不同部署环境": "main is the baseline; environment branches represent deployment environments",
  "需要分环境上线": "Needs staged environment rollouts",
  "主干合并后依次推进 staging → production": "After merging to main, promote staging → production in order",
  "hotfix/* 修复后进 main 并同步环境分支": "hotfix/* fixes go into main and sync environment branches",
  "会自动保存这个模型的设置，并建立 staging、production 环境分支。": "The model settings are saved automatically and staging and production environment branches are created.",
  "Trunk-Based：适用于工程成熟、可每日上线的团队。仅保留 main 一条主干，改动尽快合回主干。": "Trunk-Based: for mature teams that can ship daily. Keeps only the main trunk; changes merge back as soon as possible.",
  "main（唯一主干）": "main (the only trunk)",
  "保留数小时的短期分支；也可无分支直接提交": "Short-lived branches lasting hours; direct commits are also allowed",
  "持续集成 / 发布（不主动合并出去）": "Continuous integration / delivery (not merged out automatically)",
  "直接提交或短期分支高频合入，始终可发布": "Direct commits or frequent short-branch merges; always releasable",
  "永久（唯一主干）": "Permanent (the only trunk)",
  "短期分支（随用随删）": "Short-lived branches (create and delete as needed)",
  "main（当天或数小时内合入）": "main (merge within hours or the same day)",
  "小步改动": "Small changes",
  "临时（数小时）": "Temporary (hours)",
  "短期分支从 main 出 → 尽快合并回 main（每天多次）": "Short-lived branches start from main → merge back to main ASAP (several times a day)",
  "工程成熟度高、DevOps 完善、追求快速可靠流水线": "High engineering maturity, solid DevOps, fast and reliable pipelines",
  "唯一主干保持可发布，短期分支高频合入": "The single trunk stays releasable; short-lived branches merge frequently",
  "小步快跑": "Small, frequent steps",
  "短期分支 / 直接提交 main，随时可发布": "Short-lived branches or direct commits to main; always releasable",
  "（短期分支，随用随删）": "(short-lived branches, delete after use)",
  "功能": "Function",
  "影响": "Impact",
  "边界": "Boundary",
  "风险": "Risk",
  "标签：正文": "Label: body",
  "只读检查当前分支命名是否符合已启用模型。": "Read-only check of whether branch names follow the enabled model.",
  "不修改任何分支。": "Does not modify any branch.",
  "删除已合并的本地任务分支。": "Delete merged local task branches.",
  "先展示待删名单，确认后再执行删除。": "Shows the list to delete first and deletes after confirmation.",
  "仅删除本地分支，不丢失提交。": "Deletes local branches only; commits are not lost.",
  "切换到该分支。": "Switch to this branch.",
  "未提交的改动将随切换带到该分支。": "Uncommitted changes are carried to that branch on switch.",
  "原分支保留。": "The original branch is kept.",
  "仅修改本地分支名称。": "Renames the local branch only.",
  "仅本地改名，不影响提交历史。": "Local rename only; commit history is unaffected.",
  "不改远端分支。": "Remote branches are not changed.",
  "仅删除本地分支。": "Deletes the local branch only.",
  "未合并分支将再次确认，并显示未合并提交数。": "Unmerged branches require another confirmation and show the unmerged commit count.",
  "删除未合并分支不可恢复。": "Deleting an unmerged branch is irreversible.",
  "切换到目标分支并合入改动。": "Switches to the target branch and merges changes into it.",
  "先预览将新建的分支及其起点。": "Previews the branch to be created and its start point first.",
  "确认后再创建并切换。": "Creates and switches after confirmation.",
  "仅初始化时只执行 git init。": "With initialization only, runs git init only.",
  "选择初始化并提交时，将暂存全部文件并完成首次提交。": "With init and commit, stages all files and makes the first commit.",
  "清除旧模型配置并写入新模型配置。": "Clears old model config and writes the new model config.",
  "不删除旧分支，不提交工作区改动。": "Does not delete old branches or commit working-tree changes.",
  "清除本插件写入的分支规则设置与模型记录。": "Clears the branch rules and model record written by this plugin.",
  "如需再次使用，可重新选择模型。": "Select a model again to use it later.",
  "不删除分支，不提交工作区改动。": "Does not delete branches or commit working-tree changes.",
  "删除本地分支。": "Deletes the local branch.",
  "收起该模型的介绍。": "Collapse this model's introduction.",
  "不修改任何设置，返回当前已启用的模型。": "Changes no settings; returns to the currently enabled model.",
  "将选中的模型设为分支规则并写入配置。": "Sets the selected model as the branch rules and writes the config.",
  "更换模型前会先请求确认转换。": "Asks for conversion confirmation before changing models.",
  "将该项记入「用户决议暂不提交」清单。": "Marks this item as \"decided not to commit yet\".",
  "不影响合并判定。": "Does not affect the merge decision.",
  "不提交、不删除文件。": "Does not commit or delete files.",
  "可随时移出。": "Removed from the list at any time.",
  "移出后重新计为未提交。": "It counts as uncommitted again after removal.",
  "从「用户决议暂不提交」清单中移除。": "Removes the item from \"decided not to commit yet\".",
  "该项重新计为未提交，将再次阻止合并。": "The item counts as uncommitted again and blocks merging again.",
  "按新模型补建长期分支。": "Creates missing long-lived branches for the new model.",
  "仅修改配置与分支引用。": "Only changes configuration and branch refs.",
  "旧分支（如 develop）将变为普通分支。": "Old branches (such as develop) become ordinary branches.",
  "分支类型": "Branch type",
  "从哪来": "Starts from",
  "合到哪": "Merges into",
  "能改什么": "Allowed changes",
  "保留多久": "Lifetime",
  "（该模型无分支规范）": "(This model defines no branch rules)",
  "位置/现象/含义": "Location / symptom / meaning",
  "未提交表格": "Uncommitted items table",
  "类型": "Type",
  "路径": "Path",
  "未提交原因": "Reason uncommitted",
  "归类": "Category",
  "操作": "Action",
  "目录": "Directory",
  "文件": "File",
  "用户决议暂不提交": "Decided not to commit yet",
  "未提交": "Uncommitted",
  "移出暂不提交": "Remove from deferred",
  "纳入暂不提交": "Mark as deferred",
  "操作失败": "Operation failed",
  "还没选分支模型": "No branch model selected yet",
  "已启用（应用模型后自动管理分支）": "Enabled (branches are managed automatically after applying a model)",
  "未启用（还没选分支模型）": "Disabled (no branch model selected yet)",
  "Git 仓库：未识别": "Git repository: not detected",
  "（无）": "(none)",
  "（未知）": "(unknown)",
  "已停用分支模型": "Branch model disabled",
  "（原模型：": "(previous model: ",
  "；保留分支不变。": "; branches are kept unchanged.",
  "已清理已合并分支：": "Cleaned up merged branches: ",
  "无": "None",
  "失败：": "Failed: ",
  "失败": "Failed",
  "已启用分支模型：": "Branch model enabled: ",
  "（从旧模型转换）": "(converted from the previous model)",
  "已清理旧设置：": "Old settings cleared: ",
  " 项": " items",
  "本次新建：": "Created this time: ",
  "没有新建分支": "No new branches",
  "下一步：回到对话，直接告诉助手你要做什么。": "Next: go back to the conversation and tell the assistant what you want to do.",
  "助手会替你规划分支。": "The assistant will plan the branch for you.",
  "保持当前分支：": "Keeping current branch: ",
  "已新建分支：": "Created new branch: ",
  "已创建分支：": "Created branch: ",
  "（起点：": "(start point: ",
  "默认": "Default",
  "已启用分支模型；分支类型：": "Branch model enabled; branch types: ",
  "分支模型：": "Branch model: ",
  "已采纳现有配置": "Adopted existing configuration",
  "已按记录修复配置": "Repaired configuration from the record",
  "体检 ": "Audit: ",
  " 处违规": " violations",
  "创建仓库失败": "Failed to create repository",
  "已创建 git 仓库": "Created git repository",
  "（提交失败：": "(commit failed: ",
  "并完成首次提交": " and made the initial commit",
  "（无可提交内容）": "(nothing to commit)",
  "切换会覆盖本地改动：": "Switching will overwrite local changes: ",
  "见确认块": "see confirmation block",
  "；可改选先提交或先暂存。": "; you can instead commit first or stash first.",
  "切换失败": "Switch failed",
  "（改动已随暂存一并恢复）": "(changes were restored from stash)",
  "（未提交改动已随迁移）": "(uncommitted changes were carried over)",
  "提示：": "Note: ",
  "已切换到 ": "Switched to ",
  "切换到 ": "Switching to ",
  " 会覆盖本地改动：": " will overwrite local changes: ",
  "；可改选先提交或先暂存再合并。": "; you can instead commit first or stash before merging.",
  "存在未提交项，合并已被阻止；可在下方未提交表格里「纳入暂不提交」，或先提交再合并。": "Uncommitted items exist, so merging is blocked. Mark them as \"Decided not to commit yet\" in the table below, or commit first.",
  "合并失败": "Merge failed",
  "已合并 ": "Merged ",
  " 到 ": " into ",
  "，当前在 ": ", now on ",
  " 仍保留（已合并，可安全删除）": " is kept (merged, safe to delete)",
  "设置未提交项失败": "Failed to update uncommitted item",
  "重命名失败": "Rename failed",
  "已重命名为 ": "Renamed to ",
  "该分支有 ": "This branch has ",
  " 个未合并提交，确认删除将不可逆。": " unmerged commits; confirming deletion is irreversible.",
  "删除失败": "Delete failed",
  "已删除 ": "Deleted ",
  "清理失败": "Cleanup failed",
  "已清理 ": "Cleaned up ",
  " 个已合并分支": " merged branches",
  "；失败 ": "; failed ",
  " 个": " items",
  "分支健康：": "Branch health: ",
  " 个分支 · ": " branches · ",
  " 条已合并可清理 · ": " merged and ready to clean · ",
  " 条任务分支有未合并提交": " task branches with unmerged commits",
  "分支名，如 login（将加 ": "Branch name, e.g. login (will add ",
  " 前缀）": " prefix)",
  "分支名，如 login（直接建短期分支）": "Branch name, e.g. login (creates a short-lived branch directly)",
  "分支名，如 login": "Branch name, e.g. login",
  "当前分支模型固定此分支类型": "The current branch model fixes this branch type",
  "短期分支（无前缀）": "Short-lived branch (no prefix)",
  "问题反馈": "Report an issue",
  "Git 分支规范": "Git Branching Spec",
  "影响：未检测到系统 Git，插件无法管理分支。": "Impact: system Git was not found; the plugin cannot manage branches.",
  "下一步：安装 Git（命令行可运行 git --version）后点击「重新检测」。": "Next: install Git (so git --version works) and click Recheck.",
  "当前目录：": "Current directory: ",
  "（未选择）": "(not selected)",
  "重新检测": "Recheck",
  "Git 分支规范化 —— 高效优雅地管理仓库": "Git branching model specification — manage repositories efficiently and elegantly",
  "当前目录还不是 Git 仓库，需先创建后才能应用分支模型。": "The current directory is not a Git repository yet. Create one before applying a branch model.",
  "回到当前会话": "Back to current conversation",
  "返回会话": "Back to conversation",
  "插件入口": "Plugin entry points",
  "插件入口显示在哪里（三个位置至少留一个）。": "Where to show the plugin entry (keep at least one of the three).",
  "选择仓库": "Select repository",
  "仓库路径": "Repository path",
  "选择目录": "Choose directory",
  "检测": "Detect",
  "分支体检": "Branch audit",
  "创建 git 仓库": "Create git repository",
  "清除手动指定，跟随当前工作区": "Clear the manual choice and follow the current workspace",
  "跟随工作区": "Follow workspace",
  "当前路径：": "Current path: ",
  " · 已跟随当前工作区": " · following current workspace",
  " · 手动指定（当前工作区）": " · manually selected (current workspace)",
  "当前状态：还不是 Git 仓库": "Current status: not a Git repository yet",
  "将在当前路径执行 git init（默认分支为 main）。": "Will run git init at the current path (default branch main).",
  "若目录中已有文件，可选择是否一并暂存全部文件并完成首次提交。": "If the directory already has files, you can stage everything and make the initial commit.",
  "取消": "Cancel",
  "仅初始化": "Initialize only",
  "初始化并提交": "Initialize and commit",
  "分支": "Branches",
  "重新读取当前仓库的分支、模型与合并状态": "Reload the current repository's branches, model and merge state",
  "刷新中…": "Refreshing…",
  "刷新": "Refresh",
  "还没有 Git 仓库，暂无分支可展示。": "No Git repository yet; there are no branches to show.",
  "在上方「选择仓库」里点「创建 git 仓库」。": "Use \"Create git repository\" in \"Select repository\" above.",
  "清理已合并分支": "Clean up merged branches",
  "清理已合并分支（": "Clean up merged branches (",
  "将删除以下已合并分支：": "The following merged branches will be deleted: ",
  "确认清理": "Confirm cleanup",
  "展开查看当前分支（可选）": "Expand to view the current branch (optional)",
  "起点": "Start point",
  "合并目标": "Merge target",
  "当前": "Current",
  "领先 ": "ahead ",
  " · 落后 ": " · behind ",
  "最近：": "latest: ",
  "长期": "Long-lived",
  "任务分支": "Task branch",
  "其他分支": "Other branch",
  " · 已合并": " · merged",
  "● 当前分支": "● current branch",
  "新分支名": "New branch name",
  "确认": "Confirm",
  "未合并 ": "unmerged ",
  " 个提交，": " commits, ",
  "确认删除？": "delete?",
  "确认删除（不可恢复）": "Confirm delete (irreversible)",
  "确认删除": "Confirm delete",
  "已在当前分支": "Already on this branch",
  "切换": "Switch",
  "重命名": "Rename",
  "不能删除当前分支": "Cannot delete the current branch",
  "删除": "Delete",
  "无分支": "No branches",
  "当前仓库尚无提交，": "This repository has no commits yet; ",
  " 尚无实际分支引用。": " has no actual branch refs yet.",
  "切换到分支 ": "Switch to branch ",
  "以下文件的本地改动会被目标分支覆盖：": "Local changes in these files would be overwritten by the target branch: ",
  "先提交这些改动再切换，或先暂存、切换后自动恢复。": "Commit these changes before switching, or stash them and restore automatically after switching.",
  "风险：当前存在未提交改动时，改动将随切换带到该分支。": "Risk: uncommitted changes will be carried to that branch on switch.",
  "先提交再切换": "Commit first, then switch",
  "暂存并切换": "Stash and switch",
  "确认切换": "Confirm switch",
  "仓库中的提交情况：未提交 ": "Commit state in repository: uncommitted ",
  " 项 · 用户决议暂不提交 ": " items · deferred by user ",
  " 项 · 本分支领先 ": " items · this branch is ahead of ",
  " 个提交。": " by this many commits.",
  "存在未提交项，合并已被阻止。": "Uncommitted items exist; merging is blocked.",
  "用户决议暂不提交项不影响合并判定。": "Items marked as deferred do not affect the merge decision.",
  "未提交项不会计入合并提交。": "Uncommitted items are not included in the merge.",
  "切换分支时，改动可能随工作区带到 ": "When switching branches, changes may be carried to ",
  "下一步：在下方未提交表格中「纳入暂不提交」，或提交后再合并。": "Next: mark them as \"Decided not to commit yet\" in the uncommitted table below, or commit before merging.",
  "工作区干净，可以合并。": "Working tree is clean; ready to merge.",
  "影响：有未提交项，合并被拦住。": "Impact: there are uncommitted items; merge is blocked.",
  "下一步：在下方未提交表格里「纳入暂不提交」，或提交后再合并。": "Next: mark them as \"Decided not to commit yet\" in the uncommitted table below, or commit before merging.",
  "合并分支": "Merge branch",
  "当前分支不可合并。": "This branch cannot be merged.",
  "合并到 ": "Merge into ",
  "确认合并到 ": "Confirm merge into ",
  "将把 ": "Will merge ",
  " 的 ": " ",
  " 个提交合并到 ": " commits into ",
  "并切换到 ": "and switch to ",
  "（原分支保留）。": " (original branch is kept).",
  "以下文件的本地改动会被 ": "Local changes in these files would be overwritten by ",
  " 覆盖：": " :",
  "先提交这些改动再合并，或先暂存、合并后自动恢复。": "Commit these changes before merging, or stash them and restore automatically after merging.",
  "先提交再合并": "Commit first, then merge",
  "暂存并合并": "Stash and merge",
  "第 1 步 · ": "Step 1 · ",
  "选择分支模型": "Select branch model",
  "需先创建 Git 仓库，才能应用分支模型。": "Create a Git repository before applying a branch model.",
  "当前已启用分支模型：": "Currently enabled branch model: ",
  "当前已启用分支模型": "Currently enabled branch model",
  "已启用": "Enabled",
  "推荐": "Recommended",
  "当前已启用": "Currently enabled",
  "查看详细规则（": "View detailed rules (",
  "模型概览": "Model overview",
  "适用场景": "Use cases",
  "长期分支": "Long-lived branches",
  "临时分支": "Temporary branches",
  "分支流向": "Branch flow",
  "职责说明": "Responsibilities",
  "分支规则": "Branch rules",
  "场景选择": "Scenario choices",
  "场景：": "Scenario: ",
  "涉及分支": "Branches involved",
  "停用分支模型": "Disable branch model",
  "当前已启用此模型，无需取消选择": "This model is already enabled; no need to deselect",
  "取消选择": "Deselect",
  "需先创建 Git 仓库": "Create a Git repository first",
  "确认应用": "Confirm apply",
  "确认转换：": "Confirm conversion: ",
  "确认转换": "Confirm conversion",
  "停用分支模型？": "Disable branch model?",
  "确认停用": "Confirm disable",
  "选择其它模型可查看介绍与分支预览。": "Select another model to view its introduction and branch preview.",
  "请先选择一个分支模型，以查看介绍与分支预览。": "Select a branch model to view its introduction and branch preview.",
  "点击后不会立即生效。": "Clicking does not apply immediately.",
  "仅在本地管理分支，不联网、不推送。": "Manages branches locally only; no network access, no pushing.",
  "手动新建分支": "Create branch manually",
  "边界：需先创建 Git 仓库并应用分支模型，再手动新建分支。": "Boundary: create a Git repository and apply a branch model before creating a branch manually.",
  "边界：请先应用分支模型，再手动新建分支。": "Boundary: apply a branch model before creating a branch manually.",
  "分支名": "Branch name",
  "处理中…": "Working…",
  "开始": "Start",
  "确认新建分支": "Confirm new branch",
  "创建并切换到分支 ": "Create and switch to branch ",
  "自 ": "from ",
  " 分支分出。": ".",
  "确认创建": "Confirm create",
  "插件将自动建立相关分支。": "The plugin will create the required branches automatically.",
  "如需自行创建，请依次选择分支类型、填写分支名称并点击开始。": "To create one yourself, select a branch type, enter a branch name, and click Start.",
  "运行结果": "Result",
  "尚无操作结果。创建 Git 仓库后可在此查看结果。": "No result yet. Create a Git repository to see results here.",
  "尚无操作结果。": "No result yet.",
  "接下来：返回对话，直接说明你的需求。": "Next: return to the conversation and describe what you need.",
  "回到对话": "Back to conversation",
  "收起原始数据": "Hide raw data",
  "查看原始数据": "Show raw data",
  "Git 分支规范（": "Git Branching Spec (",
  "当前分支": "Current branch",
  "短期分支": "Short-lived branch",
  "应用失败": "Apply failed",
  "已转换到 ": "Converted to ",
  "已启用分支模型 ": "Enabled branch model ",
  "创建失败": "Create failed",
  "已创建 ": "Created ",
  "无可用工作区": "No workspace available",
  "没有找到系统 Git": "System Git not found",
  "当前分支：": "Current branch: ",
  "非 git 仓库": "Not a Git repository",
  "（已启用）": " (enabled)",
  "仓库已创建，但提交失败：": "Repository created, but commit failed: ",
  "已创建 git 仓库并完成初始提交": "Created git repository and made the initial commit",
  "（改动已随暂存恢复）": "(changes restored from stash)",
  "（改动随迁移）": "(changes carried over)",
  "；提示：": "; note: ",
  "清除失败": "Clear failed",
  "打开完整面板": "Open full panel",
  "关闭": "Close",
  " · 仓库 ": " · repository ",
  "（无工作区）": "(no workspace)",
  "状态": "Status",
  "分支模型": "Branch model",
  "下一步：安装 Git（git --version 可运行）后重试。": "Next: install Git (so git --version works) and retry.",
  "在当前目录初始化 Git 仓库？": "Initialize a Git repository in the current directory?",
  "（当前）": " (current)",
  " · 长期": " · long-lived",
  " · 任务分支": " · task branch",
  "（当前仓库尚无提交，尚无实际分支引用）": "(This repository has no commits or actual branch refs yet)",
  "以下文件的本地改动会被覆盖：": "Local changes in these files would be overwritten: ",
  "确认切换到 ": "Confirm switch to ",
  "（未合并 ": " (unmerged ",
  " 个提交，不可逆）": " commits, irreversible)",
  "看完整介绍": "View full introduction",
  "应用": "Apply",
  "需先应用分支模型，方可在此手动新建。": "Apply a branch model before creating a branch manually here."
};
    const EN_PATTERNS = [
      [/^功能：(.*)$/, (m) => `Function: ${translateOnce(m[1])}`],
      [/^影响：(.*)$/, (m) => `Impact: ${translateOnce(m[1])}`],
      [/^边界：(.*)$/, (m) => `Boundary: ${translateOnce(m[1])}`],
      [/^风险：(.*)$/, (m) => `Risk: ${translateOnce(m[1])}`],
      [/^Git 仓库：已识别(?:（(.+)）)?$/, (m) => `Git repository: detected${m[1] ? ` (${m[1]})` : ''}`],
      [/^当前分支：(.*)$/, (m) => `Current branch: ${lookupEn(m[1])}`],
      [/^仓库：(.*)$/, (m) => `Repository: ${m[1]}`],
      [/^已启用分支模型：(.*)（从旧模型转换）$/, (m) => `Branch model enabled: ${m[1]} (converted from the previous model)`],
      [/^已启用分支模型：(.*)$/, (m) => `Branch model enabled: ${m[1]}`],
      [/^自动维护：(.*)$/, (m) => `Auto-maintenance: ${lookupEn(m[1])}`],
      [/^本地分支：(.*)$/, (m) => `Local branches: ${lookupEn(m[1])}`],
      [/^体检：(\d+|\?) 个分支，(\d+) 处违规$/, (m) => `Audit: ${m[1]} branches, ${m[2]} violations`],
      [/^• (.*?)：(.*)$/, (m) => `• ${m[1]}: ${m[2]}`],
      [/^已停用分支模型(?:（原模型：(.+)）)?；保留分支不变。$/, (m) => `Branch model disabled${m[1] ? ` (previous model: ${m[1]})` : ''}; branches are kept unchanged.`],
      [/^已清理已合并分支：(.*)$/, (m) => `Cleaned up merged branches: ${lookupEn(m[1])}`],
      [/^失败：(.*)$/, (m) => `Failed: ${m[1]}`],
      [/^已清理旧设置：(\d+) 项$/, (m) => `Old settings cleared: ${m[1]} items`],
      [/^本次新建：(.*)$/, (m) => `Created this time: ${lookupEn(m[1])}`],
      [/^保持当前分支：(.*)$/, (m) => `Keeping current branch: ${m[1]}`],
      [/^已新建分支：(.*)$/, (m) => `Created new branch: ${m[1]}`],
      [/^已创建分支：(.*)（起点：(.*)）$/, (m) => `Created branch: ${m[1]} (start point: ${lookupEn(m[2])})`],
      [/^已启用分支模型；分支类型：(.*)$/, (m) => `Branch model enabled; branch types: ${m[1]}`],
      [/^分支模型：(.*)$/, (m) => `Branch model: ${m[1]}`],
      [/^体检 (\d+) 处违规$/, (m) => `Audit: ${m[1]} violations`],
      [/^（提交失败：(.*)）$/, (m) => `(commit failed: ${m[1]})`],
      [/^切换会覆盖本地改动：(.*)；可改选先提交或先暂存。$/, (m) => `Switching will overwrite local changes: ${m[1]}; you can instead commit first or stash first.`],
      [/^切换到 (.*?) 会覆盖本地改动：(.*)；可改选先提交或先暂存再合并。$/, (m) => `Switching to ${m[1]} will overwrite local changes: ${m[2]}; you can instead commit first or stash before merging.`],
      [/^已切换到 (.*?)(?:；提示：(.*))?$/, (m) => `Switched to ${m[1]}${m[2] ? `; note: ${m[2]}` : ''}`],
      [/^已合并 (.*?) 到 (.*?)，当前在 (.*?)；(.*?) 仍保留（已合并，可安全删除）(?:；提示：(.*))?$/, (m) => `Merged ${m[1]} into ${m[2]}; now on ${m[3]}. ${m[4]} is kept (merged, safe to delete)${m[5] ? `; note: ${m[5]}` : ''}`],
      [/^已重命名为 (.*)$/, (m) => `Renamed to ${m[1]}`],
      [/^该分支有 (\d+) 个未合并提交，确认删除将不可逆。$/, (m) => `This branch has ${m[1]} unmerged commits; confirming deletion is irreversible.`],
      [/^已删除 (.*)$/, (m) => `Deleted ${m[1]}`],
      [/^已清理 (\d+) 个已合并分支(?:：(.*?))?(?:；失败 (\d+) 个)?$/, (m) => `Cleaned up ${m[1]} merged branches${m[2] ? `: ${m[2].replace(/、/g, ', ')}` : ''}${m[3] ? `; failed ${m[3]}` : ''}`],
      [/^分支健康：(\d+) 个分支 · (\d+) 条已合并可清理 · (\d+) 条任务分支有未合并提交$/, (m) => `Branch health: ${m[1]} branches · ${m[2]} merged and ready to clean · ${m[3]} task branches with unmerged commits`],
      [/^分支名，如 login（将加 (.*) 前缀）$/, (m) => `Branch name, e.g. login (will add ${m[1]} prefix)`],
      [/^当前目录：(.*)$/, (m) => `Current directory: ${lookupEn(m[1])}`],
      [/^当前路径：(.*?)( · 已跟随当前工作区| · 手动指定（当前工作区）)?$/, (m) => `Current path: ${lookupEn(m[1])}${m[2] ? lookupEn(m[2]) : ''}`],
      [/^清理已合并分支（(\d+)）$/, (m) => `Clean up merged branches (${m[1]})`],
      [/^将删除以下已合并分支：(.*)。$/, (m) => `The following merged branches will be deleted: ${m[1].replace(/、/g, ', ')}.`],
      [/^领先 (\d+) · 落后 (\d+)$/, (m) => `ahead ${m[1]} · behind ${m[2]}`],
      [/^(.+?)（当前）( · 长期| · 任务分支)?( · 已合并)?$/, (m) => `${m[1]} (current)${m[2] ? lookupEn(m[2]) : ''}${m[3] ? lookupEn(m[3]) : ''}`],
      [/^(长期|任务分支|其他分支)( · 已合并)?$/, (m) => `${lookupEn(m[1])}${m[2] ? ' · merged' : ''}`],
      [/^未合并 (\d+) 个提交，确认删除？$/, (m) => `Unmerged ${m[1]} commits, delete?`],
      [/^当前仓库尚无提交，(.*?) 尚无实际分支引用。$/, (m) => `This repository has no commits yet; ${m[1]} has no actual branch refs yet.`],
      [/^切换到分支 (.*?)？$/, (m) => `Switch to branch ${m[1]}?`],
      [/^仓库中的提交情况：未提交 (\d+) 项 · 用户决议暂不提交 (\d+) 项 · 本分支领先 (.*?) (\d+) 个提交。当前分支不可合并。$/, (m) => `Commit state in repository: uncommitted ${m[1]} items · deferred by user ${m[2]} items · this branch is ahead of ${m[3]} by ${m[4]} commits. This branch cannot be merged.`],
      [/^仓库中的提交情况：未提交 (\d+) 项 · 用户决议暂不提交 (\d+) 项。当前分支不可合并。$/, (m) => `Commit state in repository: uncommitted ${m[1]} items · deferred by user ${m[2]} items. This branch cannot be merged.`],
      [/^仓库中的提交情况：未提交 (\d+) 项 · 用户决议暂不提交 (\d+) 项 · 本分支领先 (.*?) (\d+) 个提交。$/, (m) => `Commit state in repository: uncommitted ${m[1]} items · deferred by user ${m[2]} items · this branch is ahead of ${m[3]} by ${m[4]} commits.`],
      [/^切换分支时，改动可能随工作区带到 (.*)。$/, (m) => `When switching branches, changes may be carried to ${m[1]}.`],
      [/^合并到 (.*)$/, (m) => `Merge into ${m[1]}`],
      [/^确认合并到 (.*)$/, (m) => `Confirm merge into ${m[1]}`],
      [/^将把 (.*?) 的 (\d+) 个提交合并到 (.*)。$/, (m) => `Will merge ${m[2]} commits from ${m[1]} into ${m[3]}.`],
      [/^并切换到 (.*?)（原分支保留）。$/, (m) => `and switch to ${m[1]} (original branch is kept).`],
      [/^以下文件的本地改动会被 (.*?) 覆盖：(.*)$/, (m) => `Local changes in these files would be overwritten by ${m[1]}: ${m[2]}`],
      [/^第 1 步 · 选择分支模型$/, () => 'Step 1 · Select branch model'],
      [/^当前已启用分支模型：(.*)$/, (m) => `Currently enabled branch model: ${m[1]}`],
      [/^查看详细规则（(.*)）$/, (m) => `View detailed rules (${m[1]})`],
      [/^场景：(.*)$/, (m) => `Scenario: ${m[1]}`],
      [/^确认转换：(.*)$/, (m) => `Confirm conversion: ${m[1]}`],
      [/^创建并切换到分支 (.*)。$/, (m) => `Create and switch to branch ${m[1]}.`],
      [/^自 (.*?) 分支分出。$/, (m) => `from ${m[1]}.`],
      [/^Git 分支规范（(.*?) · (.*)）$/, (m) => `Git Branching Spec (${m[1]} · ${m[2]})`],
      [/^已转换到 (.*)$/, (m) => `Converted to ${m[1]}`],
      [/^已启用分支模型 (.*)$/, (m) => `Enabled branch model ${m[1]}`],
      [/^已创建 (.*)$/, (m) => `Created ${m[1]}`],
      [/^仓库已创建，但提交失败：(.*)$/, (m) => `Repository created, but commit failed: ${m[1]}`],
      [/^删除（未合并 (\d+) 个提交，不可逆）？$/, (m) => `Delete (unmerged ${m[1]} commits, irreversible)?`],
      [/^删除？$/, () => 'Delete?'],
      [/^以下文件的本地改动会被覆盖：(.*)$/, (m) => `Local changes in these files would be overwritten: ${m[1]}`],
      [/^确认切换到 (.*)$/, (m) => `Confirm switch to ${m[1]}`],
      [/^(.+?) · 仓库 (.*)$/, (m) => `${m[1]} · repository ${m[2]}`],
      [/^(.+?)(（已启用）)?$/, (m) => m[2] ? `${m[1]} (enabled)` : m[1]],
    ];
    const ZH_MAP = { __lang__: 'zh' };
    for (const k of Object.keys(EN_MAP)) ZH_MAP[k] = k;
    const EN_DICT = Object.assign({ __lang__: 'en' }, EN_MAP);
    let localeT = null;
    function detectBrowserLang() {
      try { const l = (typeof navigator !== 'undefined' && navigator.language) || 'en'; return /^zh(?:[-_]|$)/i.test(l) ? 'zh' : 'en'; } catch { return 'en'; }
    }
    let fallbackLang = detectBrowserLang();
    function activeLang() {
      if (localeT) { try { const l = localeT('__lang__'); if (l === 'zh' || l === 'en') return l; } catch {} }
      return fallbackLang;
    }
    function lookupEn(s) { return Object.prototype.hasOwnProperty.call(EN_MAP, s) ? EN_MAP[s] : s; }
    function translateOnce(s) {
      if (Object.prototype.hasOwnProperty.call(EN_MAP, s)) return EN_MAP[s];
      for (const [re, fn] of EN_PATTERNS) { const m = re.exec(s); if (m) return fn(m); }
      return s;
    }
    function tr(s) {
      if (typeof s !== 'string' || !/[\u4e00-\u9fff]/.test(s)) return s;
      if (activeLang() !== 'en') return s;
      const whole = translateOnce(s);
      if (whole !== s) return whole;
      if (s.includes('\n')) {
        const parts = s.split('\n'); const out = parts.map(translateOnce);
        if (out.some((x, i) => x !== parts[i])) return out.join('\n');
      }
      return s;
    }
    function trNode(x) { return typeof x === 'string' ? tr(x) : Array.isArray(x) ? x.map(trNode) : x; }
    const rawH = React.createElement;
    const h = (type, props, ...children) => {
      let p = props;
      if (p && typeof p === 'object') {
        if (typeof p.t === 'function') localeT = p.t;
        let changed = false; const np = {};
        for (const k of Object.keys(p)) {
          const v = p[k];
          if ((k === 'title' || k === 'placeholder' || k === 'alt' || k === 'aria-label' || k === 'aria-description') && typeof v === 'string') {
            const tv = tr(v); if (tv !== v) { changed = true; np[k] = tv; } else np[k] = v;
          } else np[k] = v;
        }
        if (changed) p = np;
      }
      if (children.length) return rawH(type, p, ...children.map(trNode));
      if (p && typeof p === 'object' && 'children' in p) { const c = trNode(p.children); if (c !== p.children) p = { ...p, children: c }; }
      return rawH(type, p);
    };
    const API = '/api/dsh-git-branch-spec';
    const LS_LOC = 'dsh-git-branch-spec.entryLocation';
    const LS_PATH = 'dsh-git-branch-spec.repoPath';
    const VERSION = '0.1.5';
    const REPO_URL = 'https://github.com/Casval-Law/dsh-git-branch-spec';

    // Hover / focus affordances for the plugin's own buttons (DSH conventions).
    // Scoped to `.gbs-root` containers and the `.gbs-btn` / `.gbs-primary` classes.
    const HOVER_CSS = [
      '.gbs-root button, .gbs-btn { transition: background-color .12s ease, color .12s ease, box-shadow .12s ease, filter .12s ease, opacity .12s ease; }',
      '.gbs-root button:hover:not(:disabled), .gbs-btn:hover:not(:disabled) { background-image: linear-gradient(var(--dsw-alias-interactive-bg-hover), var(--dsw-alias-interactive-bg-hover)) !important; }',
      '.gbs-root button:active:not(:disabled), .gbs-btn:active:not(:disabled) { background-image: linear-gradient(var(--dsw-alias-interactive-bg-active), var(--dsw-alias-interactive-bg-active)) !important; }',
      '.gbs-root button:focus-visible, .gbs-btn:focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); background-image: linear-gradient(var(--dsw-alias-interactive-bg-hover), var(--dsw-alias-interactive-bg-hover)) !important; }',
      '.gbs-primary:hover:not(:disabled) { opacity: 0.85; }',
      '.gbs-root button:disabled, .gbs-btn:disabled { opacity: .5; cursor: not-allowed; }',
      '.gbs-root input:not(:disabled):hover, .gbs-root select:not(:disabled):hover, .gbs-root textarea:not(:disabled):hover { background-image: linear-gradient(var(--dsw-alias-interactive-bg-hover), var(--dsw-alias-interactive-bg-hover)) !important; }',
      '.gbs-root input:focus, .gbs-root select:focus, .gbs-root textarea:focus { outline: none; box-shadow: inset 0 0 0 2px var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); }',
    ].join('\n');

    const LOCATIONS = [
      { id: 'both', label: '两边显示' },
      { id: 'sidebar', label: '仅侧边栏' },
      { id: 'settings', label: '仅设置' },
    ];

    const MODELS = [
      {
        id: 'git-flow',
        label: 'Git Flow',
        recommended: true,
        intro: 'Git Flow：适用于需要正式发版的团队。日常开发在 develop 分支进行，发版时合并至 main。',
        longTerm: 'main（生产）、develop（集成）',
        temp: 'feature/*、release/*、hotfix/*、support/*',
        topicTypes: ['feature', 'release', 'hotfix', 'support'],
        branchRules: [
          { name: 'main', source: '仓库初始化', mergeTo: '（不主动合并出去）', changes: '仅接受来自 release/* 或 hotfix/* 的合并，每次合入对应一个发布版本', lifecycle: '永久' },
          { name: 'develop', source: '从 main 初始化', mergeTo: '作为 release/* 的创建来源；接收 release/* 与 hotfix/* 的合回并', changes: '日常功能集成、缺陷修复', lifecycle: '永久' },
          { name: 'feature/*', source: 'develop', mergeTo: 'develop', changes: '新功能开发', lifecycle: '临时' },
          { name: 'release/*', source: 'develop', mergeTo: 'main 和 develop', changes: '只做缺陷修复、版本号与发布说明准备，冻结新功能', lifecycle: '临时，发布后删除' },
          { name: 'hotfix/*', source: 'main', mergeTo: 'main 和 develop（若存在活跃 release 也需同步）', changes: '仅处理线上紧急缺陷', lifecycle: '临时，修复发布后删除' },
        ],
        flow: 'feature 从 develop 出 → 合回 develop；release/hotfix 从 develop/main 出 → 合回 main → 再合回 develop',
        purpose: '隔离并行开发、支撑版本冻结与线上紧急修复',
        role: '长期分支承担生产与集成职责，临时分支用于隔离开发、发版与紧急修复。',
        scenarios: [
          { when: '日常新功能', use: 'feature/* 从 develop 出，完成合回 develop' },
          { when: '准备发版', use: 'release/* 从 develop 出，稳定后合回 main 并合回 develop' },
          { when: '线上紧急修复', use: 'hotfix/* 从 main 出，修好合回 main 与 develop' },
        ],
        preview: {
          branches: ['main', 'develop', 'feature/*', 'release/*', 'hotfix/*', 'support/*'],
          note: '会自动保存这个模型的设置，并新建 develop 分支。',
        },
      },
      {
        id: 'github-flow',
        label: 'GitHub Flow',
        recommended: false,
        intro: 'GitHub Flow：适用于持续上线的网站或服务。仅保留 main 一条主分支，改动在短期 feature 分支完成，合并后立即发布。',
        longTerm: 'main',
        temp: 'feature/*（目标存续时间 ≤ 2 天）',
        topicTypes: ['feature'],
        branchRules: [
          { name: 'main', source: '仓库初始化', mergeTo: '持续部署（不主动合并出去）', changes: '只接受 feature/* 的合并请求，随时可发布', lifecycle: '永久' },
          { name: 'feature/*', source: 'main', mergeTo: 'main（合并后马上发布）', changes: '小改动 / 新功能，短期使用', lifecycle: '临时（目标 ≤ 2 天）' },
        ],
        flow: 'feature 从 main 出 → 合并回 main → 立即发布',
        purpose: '轻量、快速迭代，适合小团队与 SaaS/Web',
        role: 'main 随时可发布，feature 短期分支隔离小改动',
        scenarios: [
          { when: '小改动 / 新功能', use: 'feature/* 从 main 出，合并回 main 即发布' },
        ],
        preview: {
          branches: ['main', 'feature/*'],
          note: '会自动保存这个模型的设置。',
        },
      },
      {
        id: 'gitlab-flow',
        label: 'GitLab Flow',
        recommended: false,
        intro: 'GitLab Flow：适用于按环境分阶段上线的项目。在 main 之外增设预发、生产等环境分支，逐级发布。',
        longTerm: 'main + staging / production（或 release/*）',
        temp: 'feature/*、hotfix/*',
        topicTypes: ['feature', 'hotfix'],
        branchRules: [
          { name: 'main', source: '仓库初始化', mergeTo: '推进到 staging → production', changes: '接收 feature/*、hotfix/* 合并', lifecycle: '永久' },
          { name: 'staging', source: '从 main 推进', mergeTo: 'production', changes: '预发环境验证', lifecycle: '永久（环境分支）' },
          { name: 'production', source: '从 staging / main 推进', mergeTo: '（部署终点，不主动合并出去）', changes: '仅接受经 staging 验证的变更', lifecycle: '永久（环境分支）' },
          { name: 'feature/*', source: 'main', mergeTo: 'main', changes: '新功能开发', lifecycle: '临时' },
          { name: 'hotfix/*', source: 'main', mergeTo: 'main 并同步环境分支', changes: '紧急修复', lifecycle: '临时' },
        ],
        flow: 'feature 从 main 出 → 合并 main → 按环境推进 staging → production',
        purpose: '多环境部署，兼顾灵活性与控制力',
        role: 'main 为基线，环境分支承载不同部署环境',
        scenarios: [
          { when: '需要分环境上线', use: '主干合并后依次推进 staging → production' },
          { when: '紧急修复', use: 'hotfix/* 修复后进 main 并同步环境分支' },
        ],
        preview: {
          branches: ['production', 'staging', 'main', 'feature/*', 'hotfix/*'],
          note: '会自动保存这个模型的设置，并建立 staging、production 环境分支。',
        },
      },
      {
        id: 'trunk-based',
        label: 'Trunk-Based',
        recommended: false,
        intro: 'Trunk-Based：适用于工程成熟、可每日上线的团队。仅保留 main 一条主干，改动尽快合回主干。',
        longTerm: 'main（唯一主干）',
        temp: '保留数小时的短期分支；也可无分支直接提交',
        topicTypes: [],
        branchRules: [
          { name: 'main', source: '仓库初始化', mergeTo: '持续集成 / 发布（不主动合并出去）', changes: '直接提交或短期分支高频合入，始终可发布', lifecycle: '永久（唯一主干）' },
          { name: '短期分支（随用随删）', source: 'main', mergeTo: 'main（当天或数小时内合入）', changes: '小步改动', lifecycle: '临时（数小时）' },
        ],
        flow: '短期分支从 main 出 → 尽快合并回 main（每天多次）',
        purpose: '工程成熟度高、DevOps 完善、追求快速可靠流水线',
        role: '唯一主干保持可发布，短期分支高频合入',
        scenarios: [
          { when: '小步快跑', use: '短期分支 / 直接提交 main，随时可发布' },
        ],
        preview: {
          branches: ['main', '（短期分支，随用随删）'],
          note: '会自动保存这个模型的设置。',
        },
      },
    ];

    // Which topic types a model offers for a manual branch create (display order).
    const TYPE_PREFIX = { feature: 'feature/', release: 'release/', hotfix: 'hotfix/', support: 'support/', short: '' };
    function branchTypesFor(model) {
      const m = MODELS.find((x) => x.id === model);
      return (m && m.topicTypes) || [];
    }
    // Shared by the full panel and the quick popover: an applied model is the
    // same white primary button in both, so the full page can never look less
    // informed than the tiny window.
    function modelButtonStyle(m, selectedModel, appliedModel) {
      const isApplied = appliedModel === m.id;
      const isSelected = selectedModel === m.id;
      if (isApplied) {
        return { ...BTN_PRIMARY, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 4 };
      }
      return {
        ...BTN,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        border: '1px solid ' + (isSelected ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-border-l2)'),
        background: isSelected ? 'var(--dsw-alias-bg-layer-2)' : 'transparent',
        fontWeight: isSelected ? 600 : 400,
      };
    }
    // The branch a manual create will actually produce, and its start point.
    function branchPlan(model, type, name) {
      const n = (name || '').trim();
      if (model === 'git-flow') {
        const t = ['feature', 'release', 'hotfix', 'support'].includes(type) ? type : 'feature';
        const start = t === 'hotfix' || t === 'support' ? 'main' : 'develop';
        return { full: t + '/' + n, start };
      }
      if (type) return { full: (TYPE_PREFIX[type] || '') + n, start: 'main' };
      return { full: n, start: 'main' };
    }
    // A labelled column: small caption above the control (a table-like header).
    function fieldCol(label, control, style) {
      return h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: 4, ...(style || {}) } },
        h('span', { style: { fontSize: 11, color: 'var(--dsw-alias-label-secondary)', fontWeight: 600 } }, label),
        control
      );
    }

    // shared state for entry-location choice
    const store = { location: loadLoc(), listeners: new Set() };
    function loadLoc() {
      try {
        const v = localStorage.getItem(LS_LOC);
        return LOCATIONS.some((l) => l.id === v) ? v : 'both';
      } catch {
        return 'both';
      }
    }
    function saveLoc(v) {
      try {
        localStorage.setItem(LS_LOC, v);
      } catch {}
    }
    function setStore(patch) {
      Object.assign(store, patch);
      for (const fn of store.listeners) fn();
    }
    function useStore() {
      const [, force] = React.useReducer((x) => x + 1, 0);
      React.useEffect(() => {
        const fn = () => force();
        store.listeners.add(fn);
        return () => store.listeners.delete(fn);
      }, []);
      return store;
    }
    let applyLocationFn = null;
    let pickDirectoryFn = null;

    // ---- small window (popover) state ----
    // The composer chip toggles it and the shell.overlay entry renders it. Kept
    // at module scope so conversation.input.left (chip) and shell.overlay
    // (popover) — separate slot registrations — coordinate.
    const popover = { open: false, sessionId: null, anchor: null, anchorEl: null, listeners: new Set() };
    function emitPopover() {
      for (const fn of popover.listeners) fn();
    }
    function setPopover(open, sessionId) {
      popover.open = !!open;
      if (sessionId !== undefined) popover.sessionId = sessionId;
      emitPopover();
    }
    function togglePopover(sessionId) {
      if (popover.open && popover.sessionId === sessionId) setPopover(false, sessionId);
      else setPopover(true, sessionId || null);
    }
    function usePopover() {
      const [, force] = React.useReducer((x) => x + 1, 0);
      React.useEffect(() => {
        const fn = () => force();
        popover.listeners.add(fn);
        return () => popover.listeners.delete(fn);
      }, []);
      return popover;
    }

    // ---- cross-component refresh signal ----
    // The composer chip lives in a different slot from the popover/panel, so a
    // model change over there must broadcast before the chip re-reads status.
    const refresh = { version: 0, branchVersion: 0, repoVersion: 0, listeners: new Set(), listenersRepo: new Set(), optimistic: null };
    function bumpModelRefresh() {
      refresh.version++;
      refresh.branchVersion++;
      for (const fn of refresh.listeners) fn();
      for (const fn of refresh.listenersRepo) fn();
    }
    function bumpBranchRefresh() {
      refresh.branchVersion++;
      for (const fn of refresh.listeners) fn();
    }
    // Known repository mutations (merge/switch/rename/delete) call this so
    // the panel and popover re-read too, not only the chip. While a surface is
    // busy the re-read is deferred to the end of the operation (see busy queue).
    function bumpRepoRefresh() {
      refresh.repoVersion++;
      for (const fn of refresh.listenersRepo) fn();
    }
    // ADR 0017 optimistic update: after a mutation returns its authoritative
    // result (e.g. merge -> { current }), the chip shows that branch at once;
    // the next real /overview read reconciles it. This is NOT a cache of old
    // state (rejected by ADR 0008), it is the response of the action just run.
    function optimisticBranch(cwd, branch) {
      if (!cwd || !branch) return;
      refresh.optimistic = { cwd: String(cwd), branch: String(branch) };
      bumpBranchRefresh();
    }
    function useRepoRefresh() {
      const [, force] = React.useReducer((x) => x + 1, 0);
      React.useEffect(() => {
        const fn = () => force();
        refresh.listenersRepo.add(fn);
        return () => refresh.listenersRepo.delete(fn);
      }, []);
      return refresh.repoVersion;
    }
    function useModelRefresh() {
      const [, force] = React.useReducer((x) => x + 1, 0);
      React.useEffect(() => {
        const fn = () => force();
        refresh.listeners.add(fn);
        return () => refresh.listeners.delete(fn);
      }, []);
      return refresh.version;
    }
    function useBranchRefresh() {
      const [, force] = React.useReducer((x) => x + 1, 0);
      React.useEffect(() => {
        const fn = () => force();
        refresh.listeners.add(fn);
        return () => refresh.listeners.delete(fn);
      }, []);
      return refresh.branchVersion;
    }

    // ---- cross-component "cancel pending selection" signal ----
    // Called when navigation leaves the panel. An action that needs explicit
    // confirmation must be treated as cancelled if the user navigates away
    // without confirming, so reopening never shows a stale confirmation.
    const panelReset = { version: 0, listeners: new Set() };
    function bumpPanelReset() {
      panelReset.version++;
      for (const fn of panelReset.listeners) fn();
    }
    function usePanelReset() {
      const [, force] = React.useReducer((x) => x + 1, 0);
      React.useEffect(() => {
        const fn = () => force();
        panelReset.listeners.add(fn);
        return () => panelReset.listeners.delete(fn);
      }, []);
      return panelReset.version;
    }

    // ---- reactive "active workspace" ----
    // The panel cannot rely on session retention while it is the active main
    // view (retainedBy.mainView becomes 0), and `lastKnownCwd` is a plain
    // variable that does not re-render anything. So the mounted composer chip
    // publishes its workspace here and the panel follows it.
    const activeWs = { sessionId: '', cwd: '', version: 0, listeners: new Set() };
    function emitActiveWs() {
      for (const fn of activeWs.listeners) fn();
    }
    function publishActiveWorkspace(sessionId, cwd) {
      const sid = sessionId || '';
      const dir = cwd || '';
      if (activeWs.sessionId === sid && activeWs.cwd === dir) return;
      activeWs.sessionId = sid;
      activeWs.cwd = dir;
      activeWs.version++;
      emitActiveWs();
    }
    function clearActiveWorkspace(sessionId) {
      if ((sessionId || '') !== activeWs.sessionId) return;
      // Keep the last known directory on purpose: the panel may open right after
      // the composer unmounts (conversation replaced by the panel), and it must
      // still follow the workspace the user was just in.
      activeWs.sessionId = '';
      activeWs.version++;
      emitActiveWs();
    }
    function useActiveWorkspace() {
      const [, force] = React.useReducer((x) => x + 1, 0);
      React.useEffect(() => {
        const fn = () => force();
        activeWs.listeners.add(fn);
        return () => activeWs.listeners.delete(fn);
      }, []);
      return activeWs;
    }

    // ---- stale-response token ----
    // Any async fetch that writes state must prove its response is still the
    // latest one; otherwise a slow response from a previous workspace wins.
    function useRequestSeq() {
      const seq = React.useRef(0);
      const next = React.useCallback(() => {
        seq.current += 1;
        return seq.current;
      }, []);
      const isStale = React.useCallback((tok) => tok !== seq.current, []);
      return { next, isStale };
    }

    // ---- repository watch (ADR 0017) ----
    // One watcher per cwd shared by every mounted surface. Prefers the SSE
    // channel (/events); if it cannot open or errors, falls back to polling
    // the lightweight fingerprint endpoint (/watch). Only polls while the
    // document is visible; hidden -> stop, visible -> immediate re-check.
    const repoWatch = { entries: new Map(), pollMs: 1500, sseRetryMs: 5000 };
    function repoWatchSubscribe(cwd, onChange) {
      if (!cwd) return () => {};
      let entry = repoWatch.entries.get(cwd);
      if (!entry) {
        entry = { cwd, listeners: new Set(), es: null, timer: null, pollTimer: null, lastRev: null, mode: 'idle', closed: false, sseFailures: 0 };
        repoWatch.entries.set(cwd, entry);
      }
      entry.listeners.add(onChange);
      if (entry.listeners.size === 1) startRepoWatch(entry);
      return () => {
        const e = repoWatch.entries.get(cwd);
        if (!e) return;
        e.listeners.delete(onChange);
        if (e.listeners.size === 0) {
          stopRepoWatch(e);
          repoWatch.entries.delete(cwd);
        }
      };
    }
    function repoWatchEmit(entry, rev) {
      if (!rev || entry.mode === 'hidden' || entry.closed) return;
      if (entry.lastRev === rev) return;
      entry.lastRev = rev;
      for (const fn of [...entry.listeners]) {
        try { fn(rev); } catch {}
      }
    }
    function startRepoWatch(entry) {
      entry.closed = false;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        entry.mode = 'hidden';
        return;
      }
      if (typeof EventSource === 'function') {
        try {
          const es = new EventSource(API + '/events?cwd=' + encodeURIComponent(entry.cwd));
          entry.es = es;
          entry.mode = 'sse';
          es.addEventListener('state', (ev) => {
            try {
              const d = JSON.parse((ev && ev.data) || '{}');
              entry.sseFailures = 0;
              repoWatchEmit(entry, d.rev);
            } catch {}
          });
          es.onerror = () => {
            entry.sseFailures++;
            try { es.close(); } catch {}
            if (entry.es === es) entry.es = null;
            if (entry.closed || entry.mode === 'hidden') return;
            // SSE unavailable (host does not stream / connection lost): poll.
            entry.mode = 'poll';
            pollRepoWatch(entry);
          };
          return;
        } catch {
          entry.es = null;
        }
      }
      entry.mode = 'poll';
      pollRepoWatch(entry);
    }
    function stopRepoWatch(entry) {
      entry.closed = true;
      if (entry.es) { try { entry.es.close(); } catch {} entry.es = null; }
      if (entry.pollTimer) { clearInterval(entry.pollTimer); entry.pollTimer = null; }
      entry.mode = 'idle';
    }
    function pollRepoWatch(entry) {
      if (entry.closed) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        entry.mode = 'hidden';
        if (entry.pollTimer) { clearInterval(entry.pollTimer); entry.pollTimer = null; }
        return;
      }
      entry.mode = 'poll';
      const check = async () => {
        if (entry.closed || entry.mode !== 'poll') return;
        try {
          const r = await getJson('/watch', { cwd: entry.cwd });
          const dd = (r && (r.data || r)) || {};
          if (dd.rev) repoWatchEmit(entry, dd.rev);
        } catch {}
      };
      if (!entry.pollTimer) {
        check();
        entry.pollTimer = setInterval(check, repoWatch.pollMs);
        if (entry.pollTimer.unref) entry.pollTimer.unref();
      }
    }
    if (typeof document !== 'undefined') {
      try {
        document.addEventListener('visibilitychange', () => {
          for (const e of repoWatch.entries.values()) {
            if (document.visibilityState === 'visible') {
              if (e.mode === 'hidden') {
                e.closed = false;
                startRepoWatch(e);
              }
            } else if (document.visibilityState === 'hidden') {
              // Save work while hidden: stop the channel/poller entirely and
              // re-evaluate the next time the document becomes visible.
              e.mode = 'hidden';
              if (e.es) { try { e.es.close(); } catch {} e.es = null; }
              if (e.pollTimer) { clearInterval(e.pollTimer); e.pollTimer = null; }
            }
          }
        });
      } catch {}
    }

    // ---- last-known workspace cwd ----
    // Written by the session-scoped chip; used by the root-scoped main panel as
    // a fallback when the conversation is no longer retained by the main view
    // (retainedBy.mainView === 0 while a non-conversation main panel is active).
    // Persisted so a reload still follows the last workspace.
    const LS_LASTCWD = 'dsh-git-branch-spec.lastCwd';
    let lastKnownCwd = (() => {
      try {
        return localStorage.getItem(LS_LASTCWD) || '';
      } catch {
        return '';
      }
    })();
    function rememberCwd(cwd) {
      if (!cwd || cwd === lastKnownCwd) return;
      lastKnownCwd = cwd;
      try {
        localStorage.setItem(LS_LASTCWD, cwd);
      } catch {}
    }

    // Navigation hooks set from apply() (need ctx). Panel / popover call these.
    let returnToConversationFn = null;
    let openFullPanelFn = null;

    // Per-workspace manual override map: { [workspaceCwd]: chosenPath }.
    // A single global "last path" is deliberately NOT used, so switching
    // workspaces follows the new workspace instead of a stale path.
    const LS_OVR = 'dsh-git-branch-spec.overrides';
    function loadOverrides() {
      try {
        return JSON.parse(localStorage.getItem(LS_OVR) || '{}') || {};
      } catch {
        return {};
      }
    }
    function saveOverrides(m) {
      try {
        localStorage.setItem(LS_OVR, JSON.stringify(m || {}));
      } catch {}
    }

    async function getJson(sub, params) {
      const qs = new URLSearchParams();
      Object.entries(params || {}).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
      });
      const r = await fetch(API + sub + (qs.toString() ? '?' + qs.toString() : ''));
      return r.json();
    }

    // ---- styles (DSH theme tokens) ----
    const CARD = {
      border: '1px solid var(--dsw-alias-border-l1)',
      borderRadius: 10,
      padding: '20px 22px',
      marginBottom: 16,
      background: 'var(--dsw-alias-bg-layer-1)',
      fontFamily: 'inherit',
    };
    // Section rhythm for long explanatory blocks: one small card per section,
    // a 13/600 section title, and a fixed 12px gap between sections.
    const SECTION = { border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, padding: '12px 14px', background: 'var(--dsw-alias-bg-layer-2)' };
    const SECTION_TITLE = { fontSize: 13, fontWeight: 600, margin: '0 0 8px', color: 'var(--dsw-alias-label-primary)' };
    const SECTION_GAP = 12;
    const H_TITLE = { fontSize: 15, fontWeight: 700, margin: '0 0 12px', color: 'var(--dsw-alias-label-primary)' };
    const SUBTITLE = { fontSize: 15, fontWeight: 700, color: 'var(--dsw-alias-label-primary)', margin: '24px 0 10px' };
    const SUB = { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', margin: '0 0 0' };
    const INPUT = {
      padding: '5px 8px',
      borderRadius: 6,
      border: '1px solid var(--dsw-alias-border-l2)',
      background: 'var(--dsw-alias-bg-layer-2)',
      color: 'var(--dsw-alias-label-primary)',
      font: 'inherit',
      fontSize: 13,
      minWidth: 0,
    };
    const BTN = {
      padding: '5px 12px',
      borderRadius: 6,
      border: '1px solid var(--dsw-alias-border-l2)',
      background: 'var(--dsw-alias-bg-layer-2)',
      color: 'var(--dsw-alias-label-primary)',
      font: 'inherit',
      fontSize: 13,
      cursor: 'pointer',
    };
    const BTN_PRIMARY = {
      padding: '6px 14px',
      borderRadius: 6,
      border: '1px solid var(--dsw-alias-brand-primary)',
      background: 'var(--dsw-alias-brand-primary)',
      color: 'var(--dsw-alias-bg-base)',
      font: 'inherit',
      fontSize: 13,
      fontWeight: 600,
      cursor: 'pointer',
    };
    const BTN_DANGER = {
      ...BTN,
      border: '1px solid var(--dsw-alias-state-error-primary)',
      color: 'var(--dsw-alias-state-error-primary)',
    };
    const BTN_DANGER_PRIMARY = {
      ...BTN_PRIMARY,
      border: '1px solid var(--dsw-alias-state-error-primary)',
      background: 'var(--dsw-alias-state-error-primary)',
    };
    const BTN_HELP = { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', lineHeight: 1.7, marginTop: 8 };
    const TIP_LABELS = ['功能', '影响', '边界', '风险'];
    function tipText(tip) {
      if (!tip) return '';
      if (typeof tip === 'string') return tip;
      return TIP_LABELS.filter((k) => tip[k]).map((k) => k + '：' + tip[k]).join('\n');
    }
    function TipText(props) {
      const raw = String(props.text || '');
      const ci = raw.indexOf('：');
      const isCat = ci > 0 && TIP_LABELS.indexOf(raw.slice(0, ci)) >= 0;
      const text = tr(raw);
      if (!isCat) return text;
      let i = text.indexOf('：');
      let sep = 1;
      if (i < 0) { i = text.indexOf(': '); sep = 2; }
      if (i < 0) return text;
      return h('span', null,
        h('span', { style: { fontWeight: 600 } }, text.slice(0, i + sep)),
        text.slice(i + sep)
      );
    }
    function LeadLabel(props) {
      const text = tr(String(props.text == null ? '' : props.text));
      const out = [];
      text.split('\n').forEach((line, n) => {
        if (n) out.push('\n');
        let i = line.indexOf('：');
        let sep = 1;
        if (i <= 0) { i = line.indexOf(': '); sep = 2; }
        if (i <= 0 || line.slice(0, i).length > 20) { out.push(line); return; }
        out.push(h('span', { key: 'l' + n },
          h('span', { style: { fontWeight: 600 } }, line.slice(0, i + sep)),
          line.slice(i + sep)
        ));
      });
      return h('span', { style: { whiteSpace: 'pre-line' } }, out);
    }
    function ResultLines(props) {
      const text = tr(String(props.text == null ? '' : props.text));
      const rows = [];
      text.split('\n').forEach((line, n) => {
        let i = line.indexOf('：');
        let sep = 1;
        if (i <= 0) { i = line.indexOf(': '); sep = 2; }
        const label = i > 0 ? line.slice(0, i) : '';
        if (i <= 0 || label.length > 20 || line.trimStart().startsWith('•')) {
          rows.push(h('div', { key: 'r' + n, style: { gridColumn: '1 / -1', whiteSpace: 'pre-line' } }, line));
          return;
        }
        rows.push(
          h('span', { key: 'k' + n, style: { fontWeight: 600 } }, line.slice(0, i + sep)),
          h('span', { key: 'v' + n, style: { whiteSpace: 'pre-line', minWidth: 0 } }, line.slice(i + sep))
        );
      });
      return h('div', { style: { display: 'grid', gridTemplateColumns: 'max-content minmax(0, 1fr)', columnGap: 6, alignItems: 'baseline' } }, rows);
    }
    function TipBlock(props) {
      const tip = props.tip || {};
      return h('div', { style: { ...BTN_HELP, ...(props.style || {}) } },
        TIP_LABELS.filter((k) => tip[k]).map((k) =>
          h('div', { key: k, style: { display: 'flex', gap: 6, alignItems: 'baseline' } },
            h('span', { style: { flex: '0 0 auto', fontWeight: 600 } }, tr(k + '：')),
            h('span', { style: { whiteSpace: 'pre-line' } }, tip[k])
          )
        )
      );
    }
    // One explanatory block: every entry is merged by category first, so a
    // category label can only ever be printed once per block no matter how
    // many conditional branches contribute to it (规范：同一块内同一分类只写一次标签).
    function TipLines(props) {
      const merged = {};
      (props.items || []).forEach((item) => {
        if (!item) return;
        const obj = typeof item === 'string' ? tipParse(item) : item;
        TIP_LABELS.forEach((k) => {
          const v = obj && obj[k];
          if (v == null || v === '') return;
          merged[k] = merged[k] ? merged[k] + '\n' + v : v;
        });
      });
      if (!TIP_LABELS.some((k) => merged[k])) return null;
      return h(TipBlock, { tip: merged, style: props.style });
    }
    // Parse one '标签：正文' line (multi-line allowed) into a category object.
    function tipParse(text) {
      const out = {};
      String(text || '').split('\n').forEach((line) => {
        const i = line.indexOf('：');
        if (i <= 0) return;
        const k = line.slice(0, i);
        if (TIP_LABELS.indexOf(k) < 0) return;
        const v = line.slice(i + 1);
        out[k] = out[k] ? out[k] + '\n' + v : v;
      });
      return out;
    }
    function TipGroup(props) {
      return h('div', { style: { marginTop: props.first ? 0 : 10 } },
        h('div', { style: { fontWeight: 600 } }, '「 ' + tr(props.label) + ' 」'),
        h(TipBlock, { tip: props.tip, style: { marginTop: 0 } })
      );
    }
    const BTN_TIPS = {
      audit: { 功能: '只读检查当前分支命名是否符合已启用模型。', 边界: '不修改任何分支。' },
      cleanup: { 功能: '删除已合并的本地任务分支。', 影响: '先展示待删名单，确认后再执行删除。', 边界: '仅删除本地分支，不丢失提交。' },
      switch: { 功能: '切换到该分支。', 风险: '未提交的改动将随切换带到该分支。', 边界: '原分支保留。' },
      rename: { 功能: '仅修改本地分支名称。', 影响: '仅本地改名，不影响提交历史。', 边界: '不改远端分支。' },
      delete: { 功能: '仅删除本地分支。', 影响: '未合并分支将再次确认，并显示未合并提交数。', 边界: '不改远端分支。', 风险: '删除未合并分支不可恢复。' },
      merge: { 功能: '切换到目标分支并合入改动。', 边界: '原分支保留。' },
      start: { 功能: '先预览将新建的分支及其起点。', 影响: '确认后再创建并切换。' },
      init: { 功能: '仅初始化时只执行 git init。', 影响: '选择初始化并提交时，将暂存全部文件并完成首次提交。' },
      convert: { 功能: '清除旧模型配置并写入新模型配置。', 边界: '不删除旧分支，不提交工作区改动。' },
      clear: { 功能: '清除本插件写入的分支规则设置与模型记录，并关闭提交保护。', 影响: '停用后不再追问，如需再次使用，可重新选择模型。', 边界: '不删除分支，不提交工作区改动。' },
      deleteConfirm: { 功能: '删除本地分支。', 风险: '删除未合并分支不可恢复。' },
      cancel: { 功能: '收起该模型的介绍。', 边界: '不修改任何设置，返回当前已启用的模型。' },
      apply: { 功能: '将选中的模型设为分支规则并写入配置。', 影响: '更换模型前会先请求确认转换。', 边界: '同时开启提交保护：在长期分支上直接提交、或把分支合到不允许的地方，提交会被拦下并告诉你怎么做才对。' },
      keepUncommitted: { 功能: '将该项记入「用户决议暂不提交」清单。', 影响: '不影响合并判定。', 边界: '不提交、不删除文件。', 风险: '可随时移出。\n移出后重新计为未提交。' },
      moveOutUncommitted: { 功能: '从「用户决议暂不提交」清单中移除。', 影响: '该项重新计为未提交，将再次阻止合并。' },
    };
    const CONVERT_TIPS = {
      功能: '清除旧模型配置并写入新模型配置。',
      影响: '按新模型补建长期分支。\n仅修改配置与分支引用。',
      边界: '不删除旧分支，不提交工作区改动。',
      风险: '旧分支（如 develop）将变为普通分支。',
      边界: '同时开启提交保护：在长期分支上直接提交、或把分支合到不允许的地方，提交会被拦下并告诉你怎么做才对。',
    };
    const ROW = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', margin: '0 0 8px' };
    const BRANCH_GRID = 'minmax(0, 1.5fr) minmax(0, 0.7fr) minmax(0, 0.8fr) minmax(0, 1.1fr) minmax(0, 0.6fr) minmax(0, 1.3fr)';
    const BRANCH_CELL = { minWidth: 0, overflowWrap: 'anywhere' };
    const CODE = {
      fontFamily: 'var(--dsw-font-mono, ui-monospace, monospace)',
      fontSize: 12,
      padding: '1px 6px',
      borderRadius: 4,
      background: 'var(--dsw-alias-bg-layer-2)',
      color: 'var(--dsw-alias-label-primary)',
      whiteSpace: 'nowrap',
    };

    function Badge(props) {
      const tone = props.tone || 'muted';
      const s = {
        display: 'inline-block',
        fontSize: 11,
        lineHeight: '16px',
        padding: '0 8px',
        borderRadius: 999,
        border: '1px solid var(--dsw-alias-border-l1)',
        color: 'var(--dsw-alias-label-secondary)',
        background: 'transparent',
        marginLeft: 8,
        verticalAlign: 'middle',
      };
      if (tone === 'brand') {
        s.border = '1px solid var(--dsw-alias-brand-primary)';
        s.color = 'var(--dsw-alias-brand-primary)';
      }
      return h('span', { style: s }, props.children);
    }

    function field(label, value) {
      return h(
        'div',
        { style: { display: 'flex', gap: 10, margin: '5px 0', fontSize: 13 } },
        h('span', { style: { color: 'var(--dsw-alias-label-secondary)', minWidth: 72 } }, label),
        h('span', { style: { color: 'var(--dsw-alias-label-primary)' } }, value)
      );
    }

    // Per-branch spec as an academic three-line table: a top rule, a rule
    // under the header, and a bottom rule; no vertical or inner row lines.
    // Columns size proportionally so the whole table fits without sideways
    // scrolling.
    function BranchSpec(rules) {
      const cols = 'minmax(0, 13%) minmax(0, 13%) minmax(0, 18%) minmax(0, 40%) minmax(0, 16%)';
      const head = { padding: '10px 10px', fontSize: 12, fontWeight: 600, color: 'var(--dsw-alias-label-secondary)' };
      const cell = { padding: '10px 10px', fontSize: 12, lineHeight: 1.6, verticalAlign: 'top', color: 'var(--dsw-alias-label-primary)', overflowWrap: 'anywhere', minWidth: 0 };
      return h(
        'div',
        { style: { borderTop: '2px solid var(--dsw-alias-label-secondary)', borderBottom: '2px solid var(--dsw-alias-label-secondary)', margin: 0 } },
        (rules || []).length
          ? h(
              'div',
              null,
              h(
                'div',
                { style: { display: 'grid', gridTemplateColumns: cols, borderBottom: '1px solid var(--dsw-alias-label-secondary)' } },
                h('div', { style: head }, '分支类型'), h('div', { style: head }, '从哪来'), h('div', { style: head }, '合到哪'), h('div', { style: head }, '能改什么'), h('div', { style: head }, '保留多久')
              ),
              (rules || []).map((r) =>
                h(
                  'div',
                  { key: r.name, style: { display: 'grid', gridTemplateColumns: cols } },
                  h('div', { style: { ...cell, fontWeight: 600 } }, r.name),
                  h('div', { style: cell }, r.source),
                  h('div', { style: cell }, r.mergeTo),
                  h('div', { style: cell }, r.changes),
                  h('div', { style: cell }, r.lifecycle)
                )
              )
            )
          : h('div', { style: { padding: '8px 10px', fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, '（该模型无分支规范）')
      );
    }

    // Two-column label/value table (referenced "位置/现象/含义" table style).
    // Academic two-line table: only a top and a bottom rule, no column header
    // and no inner row separators.
    function InfoTable(rows) {
      return h(
        'div',
        { style: { borderTop: '2px solid var(--dsw-alias-label-secondary)', borderBottom: '2px solid var(--dsw-alias-label-secondary)', margin: 0 } },
        rows.map(([label, value], i) =>
          h(
            'div',
            {
              key: i,
              style: {
                display: 'grid',
                gridTemplateColumns: '180px minmax(0, 1fr)',
                gap: 16,
                alignItems: 'start',
                padding: '10px 2px',
                fontSize: 13,
                lineHeight: 1.6,
              },
            },
            h('span', { style: { color: 'var(--dsw-alias-label-primary)', fontWeight: 600, whiteSpace: 'nowrap' } }, label),
            h('span', { style: { color: 'var(--dsw-alias-label-primary)', minWidth: 0, overflowWrap: 'anywhere' } }, value)
          )
        )
      );
    }

    function UncommittedTable(props) {
      const items = (props.items || []).slice().sort((a, b) => a.category === b.category ? 0 : a.category === 'uncommitted' ? -1 : 1);
      if (!items.length) return null;
      const cols = '56px minmax(0, 1.35fr) minmax(0, 1.15fr) minmax(0, 1.25fr) 104px';
      const head = { padding: '8px 10px', fontSize: 12, fontWeight: 600, color: 'var(--dsw-alias-label-secondary)' };
      const cell = { padding: '8px 10px', fontSize: 12, lineHeight: 1.5, verticalAlign: 'top', color: 'var(--dsw-alias-label-primary)', overflowWrap: 'anywhere', minWidth: 0 };
      return h('div', { style: { marginTop: 8 } },
        h('div', { 'aria-hidden': true, style: { height: 16 } }),
        h('div', { style: { fontSize: 12, fontWeight: 600, marginBottom: 3 } }, '未提交表格'),
        h('div', { style: { borderTop: '2px solid var(--dsw-alias-label-secondary)', borderBottom: '2px solid var(--dsw-alias-label-secondary)' } },
          h('div', { style: { display: 'grid', gridTemplateColumns: cols, borderBottom: '1px solid var(--dsw-alias-label-secondary)' } },
            h('div', { style: head }, '类型'),
            h('div', { style: head }, '路径'),
            h('div', { style: head }, '未提交原因'),
            h('div', { style: head }, '归类'),
            h('div', { style: head }, '操作')),
          items.map((it) => h('div', { key: it.path, style: { display: 'grid', gridTemplateColumns: cols } },
            h('div', { style: cell }, it.type === 'directory' ? '目录' : '文件'),
            h('div', { style: cell }, it.path),
            h('div', { style: cell }, it.reason),
            h('div', { style: cell }, it.category === 'userDeferred' ? '用户决议暂不提交' : '未提交'),
            h('button', { style: { ...BTN, padding: '3px 8px', fontSize: 12 }, disabled: !!props.busy, title: tipText(it.category === 'userDeferred' ? BTN_TIPS.moveOutUncommitted : BTN_TIPS.keepUncommitted), onClick: () => props.onToggle(it) }, it.category === 'userDeferred' ? '移出暂不提交' : '纳入暂不提交')
          ))
        ),
        h('div', { style: { ...BTN_HELP, marginTop: 4 } },
          h(TipGroup, { label: '纳入暂不提交', tip: BTN_TIPS.keepUncommitted, first: true }),
          h(TipGroup, { label: '移出暂不提交', tip: BTN_TIPS.moveOutUncommitted })
        )
      );
    }

    function Seg(props) {
      return h(
        'div',
        { style: { display: 'inline-flex', border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 8, overflow: 'hidden' } },
        props.options.map((o) =>
          h(
            'button',
            {
              key: o.id,
              disabled: props.disabled,
              onClick: () => props.onChange(o.id),
              style: {
                padding: '5px 12px',
                border: 'none',
                background: props.value === o.id ? 'var(--dsw-alias-brand-primary)' : 'var(--dsw-alias-bg-layer-2)',
                color: props.value === o.id ? 'var(--dsw-alias-bg-base)' : 'var(--dsw-alias-label-primary)',
                font: 'inherit',
                fontSize: 13,
                cursor: 'pointer',
              },
            },
            o.label
          )
        )
      );
    }

    function fmt(result) {
      if (!result) return null;
      if (result.ok === false) return result.message || result.error || '操作失败';
      const d = result.data || result;
      if (d && typeof d === 'object') {
        if ('repo' in d) {
          // User-facing summary: hide engine internals (gitflow.* / git-town.toml)
          // and show the applied model plus whether auto-management is active.
          const modelId =
            d.effectiveModel ||
            (d.gitflow ? 'git-flow' : d.gittown && d.gittown.present ? d.gittown.guessModel || 'github-flow' : null);
          const modelLabel = modelId ? (MODELS.find((x) => x.id === modelId) || {}).label || modelId : '还没选分支模型';
          const autoMaint = modelId ? '已启用（应用模型后自动管理分支）' : '未启用（还没选分支模型）';
          const repoLine = d.repo ? `Git 仓库：已识别${d.repoName ? '（' + d.repoName + '）' : ''}` : 'Git 仓库：未识别';
          const lines = [repoLine, `当前分支：${d.currentBranch ?? '（无）'}`];
          if (d.repo) lines.push(`仓库：${d.repoRoot || '（未知）'}`);
          if (d.repo) lines.push(`已启用分支模型：${modelLabel}`, `自动维护：${autoMaint}`);
          lines.push(`本地分支：${(d.localBranches || []).join(', ') || '（无）'}`);
          return lines.join('\n');
        }
        if ('violations' in d) {
          const v = d.violations || [];
          return [`体检：${d.branchCount ?? '?'} 个分支，${v.length} 处违规`, ...v.map((x) => `• ${x.branch}：${x.reason}`)].join('\n');
        }
        if ('cleared' in d) return '已停用分支模型' + (d.cleared ? '（原模型：' + d.cleared + '）' : '') + '；保留分支不变。';
        if ('cleaned' in d) {
          const cc = d.cleaned || [];
          const ff = d.failed || [];
          const ls = ['已清理已合并分支：' + (cc.length ? cc.join('、') : '无')];
          if (ff.length) ls.push('失败：' + ff.map((x) => (x.name || '?') + '（' + (x.error || '失败') + '）').join('；'));
          return ls.join('\n');
        }
        if ('createdBranches' in d && 'model' in d) {
          const cm = MODELS.find((x) => x.id === d.model);
          const clabel = (cm && cm.label) || d.model || '—';
          const ccreated = d.createdBranches || [];
          const lines2 = ['已启用分支模型：' + clabel + (d.converted ? '（从旧模型转换）' : '')];
          if (d.converted && Array.isArray(d.removedConfigs) && d.removedConfigs.length) lines2.push('已清理旧设置：' + d.removedConfigs.length + ' 项');
          lines2.push('本次新建：' + (ccreated.length ? ccreated.join('、') : '没有新建分支'));
          lines2.push('下一步：回到对话，直接告诉助手你要做什么。');
          lines2.push('助手会替你规划分支。');
          return lines2.join('\n');
        }
        if (d.action === 'keep') return '保持当前分支：' + (d.branch || '—');
        if (d.action === 'create') return '已新建分支：' + (d.branch || '—');
        if ('created' in d) return '已创建分支：' + d.created + '（起点：' + (d.startPoint || '默认') + '）';
        if ('branch' in d && 'parent' in d) return '已创建分支：' + d.branch + '（起点：' + d.parent + '）';
        if ('initialized' in d) return '已启用分支模型；分支类型：' + ((d.branches || []).join('、') || '—');

      }
      return JSON.stringify(d, null, 2);
    }

    function Panel(props) {
      // Resolve the workspace the user is actually in. Preferred source is the
      // CURRENT session: (a) an explicitly bound sessionId (when a caller binds
      // one), else (b) the session retained by the main view — the same signal
      // the shell uses to mark the current session (`retainedBy.mainView`).
      // A root-scoped `main` panel gets NO session binding, so we read it off
      // useSessions. When the plugin panel is active the conversation may no
      // longer be retained (`mainView === 0`); fall back to the last cwd a
      // session-scoped slot (the composer chip) remembered.
      const useSessions = props && props.useSessions;
      const boundSessionId = props && props.sessionId;
      const currentCwd =
        typeof useSessions === 'function'
          ? useSessions((s) => {
              if (!s || !s.byId) return undefined;
              if (boundSessionId && s.byId[boundSessionId]) return s.byId[boundSessionId].cwd;
              const current = Object.values(s.byId).find(
                (x) => x && (((x.retainedBy && x.retainedBy.mainView) || 0) > 0)
              );
              return current ? current.cwd : undefined;
            })
          : undefined;
      const aws = useActiveWorkspace();
      const req = useRequestSeq();
      const repoVersion = useRepoRefresh();
      const pendingPanelRefresh = React.useRef(null);
      const lastRepoVersionRef = React.useRef(0);
      const userPickedModelRef = React.useRef(false);
      const workspaceCwd = aws.cwd || currentCwd || (props && props.cwd) || lastKnownCwd || null;
      const [overrides, setOverrides] = React.useState(loadOverrides);

      const state = useStore();
      const [cwd, setCwd] = React.useState('');
      const [selected, setSelected] = React.useState(null);
      const [result, setResult] = React.useState(null);
      const [showRaw, setShowRaw] = React.useState(false);
      const [repoDetected, setRepoDetected] = React.useState(false);
      const [gitAvailable, setGitAvailable] = React.useState(true);
      const [busy, setBusy] = React.useState(false);
      const refreshState = React.useRef({ cwd: '', busy: false });
      const refreshLatestRef = React.useRef(null);
      refreshState.current.cwd = cwd;
      refreshState.current.busy = busy;
      const [type, setType] = React.useState('feature');
      const [name, setName] = React.useState('');
      const [version, setVersion] = React.useState(VERSION);
      const [modelNote, setModelNote] = React.useState('');
      const [appliedModel, setAppliedModel] = React.useState(null);
      const [confirming, setConfirming] = React.useState(false);
      const [clearConfirm, setClearConfirm] = React.useState(false);
      const [createConfirm, setCreateConfirm] = React.useState(false);
      const [branchList, setBranchList] = React.useState([]);
      const [branchUnborn, setBranchUnborn] = React.useState(false);
      // 行内操作：{ name, kind }，kind = switch-confirm | rename | delete。
      // 不再有全局「选中分支」，取消只清这一个状态即可回到初始。
      const [rowAction, setRowAction] = React.useState(null);
      const [branchShowAll, setBranchShowAll] = React.useState(false);
      const [branchMsgP, setBranchMsgP] = React.useState('');
      // 切换前预检结果：blocked 时列出会被覆盖的文件，并给出先提交/暂存/取消三条出路。
      const [switchPlan, setSwitchPlan] = React.useState(null);
      const [branchRenameVal, setBranchRenameVal] = React.useState('');
      const [branchDelAhead, setBranchDelAhead] = React.useState(0);
      const [cleanupConfirm, setCleanupConfirm] = React.useState(false);
      // 换到另一行的操作时，不继承上一行残留的输入/预检结果。
      React.useEffect(() => {
        setBranchRenameVal('');
        setBranchDelAhead(0);
        setCleanupConfirm(false);
        setMergeConfirm(false);
        setSwitchPlan(null);
      }, [rowAction && rowAction.name, rowAction && rowAction.kind]);
      const [mergeInfo, setMergeInfo] = React.useState(null);
      const [mergeConfirm, setMergeConfirm] = React.useState(false);
      // 合并要切到目标分支，同样先预检会不会覆盖本地改动。
      const [mergeSwitchPlan, setMergeSwitchPlan] = React.useState(null);
      const [repoConfirm, setRepoConfirm] = React.useState(false);

      // 瞬时状态契约：新状态必须登记到下面两个清单之一，并写进 resetTransient()。
      // 守卫脚本 plugin/scripts/check-ui-state.mjs 会在 CI 里强制这一点。
      const TRANSIENT_STATES = [
        'selected', 'busy', 'type', 'name', 'modelNote',
        'confirming', 'clearConfirm', 'createConfirm',
        'rowAction', 'branchMsgP', 'switchPlan',
        'branchRenameVal', 'branchDelAhead', 'cleanupConfirm',
        'mergeInfo', 'mergeConfirm', 'mergeSwitchPlan', 'repoConfirm',
      ];
      const NON_TRANSIENT_STATES = [
        'overrides', 'cwd', 'result', 'showRaw', 'repoDetected', 'gitAvailable', 'version',
        'appliedModel', 'branchList', 'branchUnborn', 'branchShowAll',
      ];

      // 未确认即离开（关闭面板/切走/换工作区）时，待确认的选择与临时提示一律作废。
      const panelResetVersion = usePanelReset();
      const activeProp = props && typeof props.active === 'boolean' ? props.active : null;
      function resetTransient() {
        setSelected(null);
        userPickedModelRef.current = false;
        setBusy(false); flushPendingPanelRefresh();
        setType('feature');
        setName('');
        setModelNote('');
        setConfirming(false);
        setClearConfirm(false);
        setCreateConfirm(false);
        setRepoConfirm(false);
        setRowAction(null);
        setBranchMsgP('');
        setBranchRenameVal('');
        setBranchDelAhead(0);
        setCleanupConfirm(false);
        setMergeConfirm(false);
        setSwitchPlan(null);
        setMergeSwitchPlan(null);
        setMergeInfo(null);
      }
      React.useEffect(() => {
        return () => {
          resetTransient();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);
      React.useEffect(() => {
        resetTransient();
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [workspaceCwd, cwd, panelResetVersion, activeProp]);

      async function guarded(fn) {
        setBusy(true);
        try {
          setResult(await fn());
        } catch (e) {
          setResult({ ok: false, message: String((e && e.message) || e) });
        } finally {
          setBusy(false); flushPendingPanelRefresh();
        }
      }

      async function detectAt(path) {
        const q = path ? { cwd: path } : {};
        const tok = req.next();
        const out = await getJson('/overview', q);
        if (req.isStale(tok)) return;
        const dd = (out && (out.data || out)) || {};
        const SEP = String.fromCharCode(92);
        const base = dd.repoRoot || path || '';
        let b = base;
        while (b.endsWith('/') || b.endsWith(SEP)) b = b.slice(0, -1);
        const sepi = Math.max(b.lastIndexOf('/'), b.lastIndexOf(SEP));
        const repoName = sepi >= 0 ? b.slice(sepi + 1) : b;
        const merged = { ...dd, repoName };
        setResult(merged);
        setAppliedModel(dd.effectiveModel || null);
        // 用户正在手选模型时不被后台刷新冲掉；未手选时跟随当前已应用模型。
        if (!userPickedModelRef.current) setSelected(dd.effectiveModel || null);
        setRepoDetected(!!dd.repo);
        setGitAvailable(dd.gitAvailable !== false);
        setBranchList(dd.branches || []);
        setBranchUnborn(!!dd.unborn);
        // Merge availability only drives the optional "merge" button; load it in
        // the background so it never delays the branch list.
        loadMerge(path);
        bumpBranchRefresh();
        return merged;
      }

      async function loadMerge(path) {
        const q = path ? { cwd: path } : {};
        const tok = req.next();
        try {
          const m = await getJson('/merge/status', q);
          if (req.isStale(tok)) return;
          const md = m && (m.data || m);
          const next = md && (md.mergeable || md.dirty || md.blockedByUncommitted) ? md : null;
          setMergeInfo(next);
          if (!next || !next.mergeable || !next.target || next.blockedByUncommitted) setMergeConfirm(false);
        } catch {
          setMergeInfo(null);
        }
      }

      async function refreshNow() {
        const st = refreshState.current;
        if (st.busy) { pendingPanelRefresh.current = st.cwd || cwd; return; }
        st.busy = true;
        setBusy(true);
        setBranchMsgP('');
        try {
          await detectAt(st.cwd);
        } catch (e) {
          setBranchMsgP(String((e && e.message) || e));
        } finally {
          st.busy = false;
          setBusy(false); flushPendingPanelRefresh();
          flushPendingPanelRefresh();
        }
      }
      refreshLatestRef.current = refreshNow;

      React.useEffect(() => {
        let cancelled = false;
        (async () => {
          try {
            const caps = await getJson('/capabilities');
            if (!cancelled && caps && caps.version === VERSION) setVersion(caps.version);
          } catch {}
          const ov = loadOverrides();
          // Follow the current workspace; a manual override for THIS workspace
          // wins. Prefer an explicit current/bound cwd, then the remembered one.
          // Only fall back to the plugin default when we truly know nothing —
          // never let `/default` overwrite a known workspace (old jump-back bug).
          let target = (workspaceCwd && ov[workspaceCwd]) || workspaceCwd || lastKnownCwd || '';
          if (!target) {
            try {
              const d = await getJson('/default');
              const dd = d && (d.data || d);
              if (dd && dd.cwd) target = dd.cwd;
            } catch {}
          }
          if (cancelled) return;
          if (workspaceCwd) rememberCwd(workspaceCwd);
          setCwd(target);
          await detectAt(target);
          if (target) {
            try {
              const rc = await getJson('/model/reconcile', { cwd: target });
              const rd = rc && (rc.data || rc);
              if (!cancelled && rd && rd.ok !== false) {
                const parts = [];
                if (rd.model) parts.push('分支模型：' + ((MODELS.find((x) => x.id === rd.model) || {}).label || rd.model));
                if (rd.adopted) parts.push('已采纳现有配置（提交保护未开启）');
                if (rd.repaired) parts.push('已按记录修复配置');
                if (rd.violations && rd.violations.length) parts.push('体检 ' + rd.violations.length + ' 处违规');
                setModelNote(parts.join(' · '));
              }
            } catch {}
          }
        })();
        return () => {
          cancelled = true;
        };
        // Re-resolve whenever the current workspace (active session cwd) changes.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [workspaceCwd]);

      // Re-read when the window regains focus / becomes visible, so an external
      // `git switch` in a terminal or IDE is reflected in the full panel too.
      React.useEffect(() => {
        const refetch = () => {
          const st = refreshState.current;
          if (st.busy || !st.cwd) return;
          const fn = refreshLatestRef.current;
          if (fn) fn();
        };
        const onVis = () => {
          if (document.visibilityState === 'visible') refetch();
        };
        window.addEventListener('focus', refetch);
        document.addEventListener('visibilitychange', onVis);
        return () => {
          window.removeEventListener('focus', refetch);
          document.removeEventListener('visibilitychange', onVis);
        };
      }, []);

      // ADR 0017: the panel follows repository changes from any surface.
      // Busy operations never drop the event: it is queued and applied in
      // the operation's finally block (flushPendingPanelRefresh).
      function flushPendingPanelRefresh() {
        const p = pendingPanelRefresh.current;
        if (!p) return;
        pendingPanelRefresh.current = null;
        detectAt(p);
      }
      React.useEffect(() => {
        if (repoVersion === lastRepoVersionRef.current) return;
        lastRepoVersionRef.current = repoVersion;
        if (busy) { pendingPanelRefresh.current = pendingPanelRefresh.current || cwd; return; }
        detectAt(cwd);
      }, [repoVersion, busy]);
      React.useEffect(() => {
        if (!cwd) return;
        const un = repoWatchSubscribe(cwd, () => {
          if (busy) { pendingPanelRefresh.current = cwd; return; }
          detectAt(cwd);
        });
        return un;
      }, [cwd, busy]);

      async function chooseDirectory() {
        try {
          const p = pickDirectoryFn ? await pickDirectoryFn() : null;
          if (p) {
            const key = workspaceCwd || '*';
            const m = { ...loadOverrides(), [key]: p };
            saveOverrides(m);
            setOverrides(m);
            setCwd(p);
            await detectAt(p);
          }
        } catch (e) {
          setResult({ ok: false, message: String((e && e.message) || e) });
        }
      }

      async function followWorkspace() {
        const ws = workspaceCwd || lastKnownCwd || '';
        const m = { ...loadOverrides() };
        if (ws) delete m[ws];
        delete m['*'];
        saveOverrides(m);
        setOverrides(m);
        setCwd(ws);
        await detectAt(ws);
      }

      const overridePath = workspaceCwd ? overrides[workspaceCwd] : overrides['*'];
      const followingWorkspace = !overridePath;

      async function doInitRepo(withCommit) {

      const tok = req.next();
                setBusy(true);
        setRepoConfirm(false);
        try {
          const r = await getJson('/repo/init', base());
          if (req.isStale(tok)) return;

                  const rd = r && (r.data || r);
          if (r && r.ok === false) { setBranchMsgP(rd && rd.error ? rd.error : '创建仓库失败'); }
          else {
            let txt = '已创建 git 仓库';
            if (withCommit) {
              const c = await getJson('/repo/commit', { ...base(), message: 'Initial commit' });
              if (req.isStale(tok)) return;

                      const cd = c && (c.data || c);
              txt += c && c.ok === false ? '（提交失败：' + (cd && cd.error) + '）' : cd && cd.committed ? '并完成首次提交' : '（无可提交内容）';
            }
            setBranchMsgP(txt);
          }
          await detectAt(cwd);
        } catch (e) {
          setBranchMsgP(String((e && e.message) || e));
        } finally {
          setBusy(false); flushPendingPanelRefresh();
        }
      }

      // 点「切换」时先问服务层：能不能切、会覆盖哪些文件。结果驱动确认块里的选项。
        async function loadSwitchPlan(name) {
          const tok = req.next();
          setSwitchPlan(null);
          if (!name || !cwd) return;
          try {
            const r = await getJson('/branch/switch-plan', { ...base(), branch: name });
            if (req.isStale(tok)) return;
            const rd = r && (r.data || r);
            if (r && r.ok !== false) setSwitchPlan(rd && rd.branch ? rd : null);
          } catch (e) {
            setSwitchPlan(null);
          }
        }

        async function doSwitchBranch(name, mode) {
          const target = name || (rowAction && rowAction.name);
          if (!target) return;
          const tok = req.next();
          setBusy(true);
          setBranchMsgP('');
          try {
            const r = await getJson('/branch/switch', { ...base(), branch: target, mode: mode || '' });
            if (req.isStale(tok)) return;
            const rd = r && (r.data || r);
            if (r && r.ok === false) {
              if (rd && rd.code === 'would-overwrite') {
                setBranchMsgP('切换会覆盖本地改动：' + ((rd.blockers || []).join('、') || '见确认块') + '；可改选先提交或先暂存。');
                setSwitchPlan({ branch: target, blocked: true, blockers: rd.blockers || [], dirty: true });
              } else setBranchMsgP((rd && rd.error) || '切换失败');
              return;
            }
            const tail = rd && rd.stashRestored ? '（改动已随暂存一并恢复）' : rd && rd.carriedChanges ? '（未提交改动已随迁移）' : '';
            const warn = rd && rd.warning ? '提示：' + rd.warning : '';
            setBranchMsgP('已切换到 ' + target + tail + (warn ? '；' + warn : ''));
            setRowAction(null);
            setSwitchPlan(null);
            await detectAt(cwd);
            bumpRepoRefresh();
          } catch (e) {
            setBranchMsgP(String((e && e.message) || e));
          } finally {
            setBusy(false); flushPendingPanelRefresh();
          }
        }

      // 合并前同样预检：切到目标分支会不会覆盖本地改动。
      async function loadMergeSwitchPlan(target) {

      const tok = req.next();
                setMergeSwitchPlan(null);
        if (!target || !cwd) return;
        try {
          const r = await getJson('/branch/switch-plan', { ...base(), branch: target });
          if (req.isStale(tok)) return;

                  const rd = r && (r.data || r);
          if (r && r.ok !== false) setMergeSwitchPlan(rd && rd.branch ? rd : null);
        } catch (e) {
          setMergeSwitchPlan(null);
        }
      }

      async function doMerge(mode) {

      const tok = req.next();
                if (!mergeInfo) return;
        setMergeConfirm(false);
        setBusy(true);
        setBranchMsgP('');
        try {
          const r = await getJson('/merge/run', { ...base(), branch: mergeInfo.branch, into: mergeInfo.target, mode: mode || '' });
          if (req.isStale(tok)) return;

                  const rd = r && (r.data || r);
          if (r && r.ok === false) {
            if (rd && rd.code === 'would-overwrite') {
              setBranchMsgP('切换到 ' + mergeInfo.target + ' 会覆盖本地改动：' + ((rd.blockers || []).join('、') || '') + '；可改选先提交或先暂存再合并。');
              setMergeSwitchPlan({ branch: mergeInfo.target, blocked: true, blockers: rd.blockers || [], dirty: true });
              setMergeConfirm(true);
            } else if (rd && rd.code === 'uncommitted') setBranchMsgP('存在未提交项，合并已被阻止；可在下方未提交表格里「纳入暂不提交」，或先提交再合并。');
            else setBranchMsgP((rd && rd.error) || '合并失败');
            return;
          }
          const warn = rd && rd.warning ? '提示：' + rd.warning : '';
          setBranchMsgP('已合并 ' + (rd && rd.merged) + ' 到 ' + (rd && rd.into) + '，当前在 ' + ((rd && rd.current) || (rd && rd.into)) + '；' + (rd && rd.merged) + ' 仍保留（已合并，可安全删除）' + (warn ? '；' + warn : ''));
          await detectAt(cwd);
            bumpRepoRefresh();
        } catch (e) {
          setBranchMsgP(String((e && e.message) || e));
        } finally {
          setBusy(false); flushPendingPanelRefresh();
        }
      }

      async function toggleKeepUncommitted(it) {

      const tok = req.next();
                setBusy(true);
        try {
          const on = it.category === 'userDeferred' ? '0' : '1';
          const out = await getJson('/worktree/keep', { ...base(), path: it.path, on });
          if (req.isStale(tok)) return;

                  if (out && out.ok === false) setBranchMsgP((out && (out.error || out.message)) || '设置未提交项失败');
          await loadMerge(cwd);
        } catch (e) {
          setBranchMsgP(String((e && e.message) || e));
        } finally {
          setBusy(false); flushPendingPanelRefresh();
        }
      }

        async function doRenameBranch(name) {
          const from = name || (rowAction && rowAction.name);
          const to = (branchRenameVal || '').trim();
          if (!from || !to) return;
          const tok = req.next();
          setBusy(true);
          setBranchMsgP('');
          try {
            const r = await getJson('/branch/rename', { ...base(), from, to });
            if (req.isStale(tok)) return;
            const rd = r && (r.data || r);
            if (r && r.ok === false) setBranchMsgP(rd && rd.error ? rd.error : '重命名失败');
            else {
              setBranchMsgP('已重命名为 ' + to);
              setBranchRenameVal('');
              setRowAction(null);
            }
            await detectAt(cwd);
            bumpRepoRefresh();
          } catch (e) {
            setBranchMsgP(String((e && e.message) || e));
          } finally {
            setBusy(false); flushPendingPanelRefresh();
          }
        }

        async function doDeleteBranch(name, force) {
          const target = name || (rowAction && rowAction.name);
          if (!target) return;
          const tok = req.next();
          setBusy(true);
          setBranchMsgP('');
          try {
            const r = await getJson('/branch/delete', { ...base(), branch: target, force: force ? '1' : '' });
            if (req.isStale(tok)) return;
            const rd = r && (r.data || r);
            if (r && r.ok === false) {
              if (rd && rd.needConfirm) {
                setBranchDelAhead(rd.ahead || 0);
                setRowAction({ name: target, kind: 'delete' });
                setBranchMsgP('该分支有 ' + (rd.ahead || 0) + ' 个未合并提交，确认删除将不可逆。');
              } else {
                setBranchMsgP(rd && rd.error ? rd.error : '删除失败');
              }
            } else {
              setBranchMsgP('已删除 ' + target);
              setRowAction(null);
              await detectAt(cwd);
            bumpRepoRefresh();
            }
          } catch (e) {
            setBranchMsgP(String((e && e.message) || e));
          } finally {
            setBusy(false); flushPendingPanelRefresh();
          }
        }

      async function doCleanupMerged() {

      const tok = req.next();
                setBusy(true);
        setBranchMsgP('');
        try {
          const r = await getJson('/branch/cleanup', base());
          if (req.isStale(tok)) return;

                  const rd = r && (r.data || r);
          if (r && r.ok === false) setBranchMsgP(rd && rd.error ? rd.error : '清理失败');
          else {
            const done = (rd && rd.cleaned) || [];
            const failed = (rd && rd.failed) || [];
            setBranchMsgP('已清理 ' + done.length + ' 个已合并分支' + (done.length ? '：' + done.join('、') : '') + (failed.length ? '；失败 ' + failed.length + ' 个' : ''));
            setCleanupConfirm(false);
            await detectAt(cwd);
            bumpRepoRefresh();
          }
        } catch (e) { setBranchMsgP(String((e && e.message) || e)); }
        finally { setBusy(false); flushPendingPanelRefresh(); }
      }

      const base = () => (cwd ? { cwd } : {});
      const rawVisible = !!(result && typeof (result.data || result) === 'object' && fmt(result) !== JSON.stringify(result.data || result, null, 2));
      const showNextStep = !!(result && result.ok !== false && result.data && 'createdBranches' in result.data && 'model' in result.data);
      const firstScreen = !appliedModel;
      // 未建仓库：完整面板照常渲染，各卡以空状态呈现并禁用依赖仓库的操作。
      const repoMissing = !!(result && !repoDetected);
      const cleanupCandidates = branchList.filter((b) => b.role === 'topic' && b.merged && !b.current).map((b) => b.name);
      const cleanupVisible = !repoMissing && cleanupCandidates.length > 0 && !cleanupConfirm;
      const mergeTargetKnown = !!(mergeInfo && mergeInfo.target);
      const mergeActionable = !!(mergeInfo && mergeInfo.mergeable && mergeInfo.target);
      const topicUnmerged = branchList.filter((b) => b.role === 'topic' && b.unmerged && b.ahead > 0).length;
      const healthSummary = branchList.length
        ? '分支健康：' + branchList.length + ' 个分支 · ' + cleanupCandidates.length + ' 条已合并可清理 · ' + topicUnmerged + ' 条任务分支有未合并提交'
        : '';
      const panelTypes = appliedModel ? branchTypesFor(appliedModel) : [];
      const panelType = panelTypes.length === 1 ? panelTypes[0] : (panelTypes.includes(type) ? type : (panelTypes[0] || null));
      const panelPlaceholder = panelTypes.length === 1 ? '分支名，如 login（将加 ' + (TYPE_PREFIX[panelTypes[0]] || '') + ' 前缀）' : panelTypes.length === 0 ? '分支名，如 login（直接建短期分支）' : '分支名，如 login';
      const panelTypeControl = panelTypes.length >= 2
        ? h('select', { style: INPUT, value: panelType, onChange: (e) => { setType(e.target.value); setCreateConfirm(false); } }, panelTypes.map((t) => h('option', { key: t, value: t }, t)))
        : panelTypes.length === 1
          ? h('button', { type: 'button', title: '当前分支模型固定此分支类型', style: { ...INPUT, textAlign: 'left', cursor: 'default' }, onClick: () => {} }, panelTypes[0])
          : h('div', { style: { ...INPUT, display: 'flex', alignItems: 'center', color: 'var(--dsw-alias-label-secondary)' } }, '短期分支（无前缀）');
      const sel = MODELS.find((m) => m.id === selected) || null;
      const appliedLabel = appliedModel ? ((MODELS.find((x) => x.id === appliedModel) || {}).label || appliedModel) : '';
      const modelChoice = result && result.modelChoice ? result.modelChoice : null;
      const headerButtons = [
        { key: 'github', label: 'GitHub', href: REPO_URL, icon: 'github' },
        { key: 'issue', label: '问题反馈', href: REPO_URL + '/issues/new', icon: 'chat' },
        { key: 'star', label: 'Star', href: REPO_URL, icon: 'star' },
      ];
      const hdrIcon = (kind) => {
        const p = {
          github:
            'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z',
          chat: 'M2 2h12v9H6l-4 3V2Z',
          star: 'M8 1l2.1 4.3 4.7.7-3.4 3.3.8 4.7L8 11.9 3.8 14l.8-4.7L1.2 6l4.7-.7L8 1Z',
        }[kind];
        return h(
          'svg',
          { viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': true, style: { display: 'block', flex: '0 0 auto' } },
          h('path', { d: p, fill: 'currentColor' })
        );
      };

      if (gitAvailable === false) {
        return h(
          'div',
          { className: 'gbs-root', style: { maxWidth: 860, width: '100%', margin: '0 auto', padding: '16px 24px 48px', fontFamily: 'inherit', color: 'var(--dsw-alias-label-primary)', lineHeight: 1.5, boxSizing: 'border-box' } },
          h(
            'div',
            { style: { ...CARD, padding: '22px 20px' } },
            h('div', { style: { fontSize: 24, fontWeight: 700 } }, 'Git 分支规范'),
            h('p', { style: { ...SUB, fontSize: 14, marginTop: 8 } },
              h('div', null, h(TipText, { text: '影响：未检测到系统 Git，插件无法管理分支。' })),
              h('div', null, h(LeadLabel, { text: '下一步：安装 Git（命令行可运行 git --version）后点击「重新检测」。' }))
            ),
            h('p', { style: { ...SUB, fontSize: 12 } }, h(LeadLabel, { text: '当前目录：' + (cwd || '（未选择）') })),
            h('button', { type: 'button', style: BTN, disabled: busy, onClick: () => guarded(() => detectAt(cwd)) }, '重新检测')
          )
        );
      }

      return h(
        'div',
        { className: 'gbs-root', style: { maxWidth: 860, width: '100%', margin: '0 auto', padding: '16px 24px 48px', display: 'flex', flexDirection: 'column', gap: 20, fontFamily: 'inherit', color: 'var(--dsw-alias-label-primary)', lineHeight: 1.5, boxSizing: 'border-box' } },

        // ---- header card ----
        h(
          'div',
          { style: { ...CARD, padding: '22px 20px', background: 'var(--dsw-alias-bg-layer-2)' } },
          h(
            'div',
            { style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' } },
            h(
              'div',
              null,
              h(
                'div',
                { style: { display: 'flex', alignItems: 'center', flexWrap: 'wrap' } },
                h('span', { style: { fontSize: 24, fontWeight: 700 } }, 'Git 分支规范'),
                h(Badge, null, 'v' + version)
              ),
              h('p', { style: { ...SUB, fontSize: 13, marginTop: 8 } }, 'Git 分支规范化 —— 高效优雅地管理仓库'),
              repoMissing
                ? h('div', { style: { ...SUB, fontSize: 13, marginTop: 6 } }, h(TipLines, { items: [{ 影响: '当前目录还不是 Git 仓库，需先创建后才能应用分支模型。' }] }))
                : null
            ),
            h(
              'div',
              { style: { display: 'flex', gap: 8, flexWrap: 'wrap' } },
              props.showBack
                ? h(
                    'button',
                    {
                      key: 'back',
                      className: 'gbs-primary',
                      style: BTN_PRIMARY,
                      disabled: busy,
                      title: '回到当前会话',
                      onClick: () => {
                        if (returnToConversationFn) returnToConversationFn();
                      },
                    },
                    '返回会话'
                  )
                : null,
              headerButtons.map((b) =>
                h(
                  'a',
                  {
                    key: b.key,
                    href: b.href,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    title: b.label,
                    style: { ...BTN, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 },
                  },
                  hdrIcon(b.icon),
                  b.label
                )
              )
            )
          )
        ),

        // ---- entry location card (above ①仓库) ----
        h(
          'div',
          { style: { ...CARD, ...(firstScreen ? { order: 90 } : {}) } },
          h('div', { style: H_TITLE }, '插件入口'),
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' } },
            h('span', { style: SUB }, '插件入口显示在哪里（三个位置至少留一个）。'),
            h(Seg, {
              value: state.location,
              options: LOCATIONS,
              disabled: busy,
              onChange: (v) => {
                saveLoc(v);
                setStore({ location: v });
                if (applyLocationFn) applyLocationFn(v);
              },
            })
          )
        ),

        // ---- repository ----
        h(
          'div',
          { style: { ...CARD, ...(firstScreen ? { order: 10 } : {}) } },
          h('div', { style: H_TITLE }, '选择仓库'),
          h(
            'div',
            { style: ROW },
            h('input', {
              style: { ...INPUT, flex: 1, minWidth: 220 },
              placeholder: '仓库路径',
              value: cwd,
              onChange: (e) => setCwd(e.target.value),
            }),
            h('button', { style: BTN, disabled: busy, onClick: chooseDirectory }, '选择目录'),
            h('button', { style: BTN, disabled: busy, onClick: () => guarded(() => { rememberCwd(cwd); return detectAt(cwd); }) }, '检测'),
            repoDetected
              ? h('button', { style: BTN, disabled: busy, title: tipText(BTN_TIPS.audit), onClick: () => guarded(() => getJson('/audit', base())) }, '分支体检')
              : h('button', { style: BTN, disabled: busy || !cwd, onClick: () => setRepoConfirm(true) }, '创建 git 仓库'),
            overridePath
              ? h('button', { style: BTN, disabled: busy, onClick: followWorkspace, title: '清除手动指定，跟随当前工作区' }, '跟随工作区')
              : null
          ),
          h(
            'div',
            { style: { ...SUB, marginTop: 4, wordBreak: 'break-all' } },
            h(LeadLabel, { text: '当前路径：' + (cwd || '（未选择）') + (workspaceCwd ? (followingWorkspace ? ' · 已跟随当前工作区' : ' · 手动指定（当前工作区）') : '') })
          ),
          repoMissing
            ? h('div', { style: { ...SUB, marginTop: 4 } }, h(LeadLabel, { text: '当前状态：还不是 Git 仓库' }))
            : null,
          repoDetected ? h(TipBlock, { tip: BTN_TIPS.audit, style: { marginTop: 4 } }) : null,
          repoConfirm
            ? h(
                'div',
                { style: { marginTop: 8, border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, padding: 10, background: 'var(--dsw-alias-bg-layer-2)' } },
                h('div', { style: { fontSize: 13, marginBottom: 4 } }, '将在当前路径执行 git init（默认分支为 main）。'),
                h('div', { style: { ...SUB, marginBottom: 4 } }, h(LeadLabel, { text: '当前路径：' + (cwd || '（未选择）') })),
                h('div', { style: { ...SUB, marginBottom: 8 } },
                  h(TipLines, { items: [
                    { 影响: '若目录中已有文件，可选择是否一并暂存全部文件并完成首次提交。' },
                    BTN_TIPS.init,
                  ] })
                ),
                h(
                  'div',
                  { style: { display: 'flex', gap: 8, justifyContent: 'flex-end' } },
                  h('button', { style: BTN, disabled: busy, onClick: () => setRepoConfirm(false) }, '取消'),
                  h('button', { style: BTN, disabled: busy, title: tipText(BTN_TIPS.init), onClick: () => doInitRepo(false) }, '仅初始化'),
                  h('button', { style: { ...BTN, className: 'gbs-primary' }, disabled: busy, title: tipText(BTN_TIPS.init), onClick: () => doInitRepo(true) }, '初始化并提交')
                )
              )
            : null,
          modelNote ? h('div', { style: { ...SUB, marginTop: 4 } }, h(LeadLabel, { text: modelNote })) : null,
          modelNote && modelNote.includes('提交保护未开启')
            ? h('button', { type: 'button', style: { ...BTN, marginTop: 4 }, disabled: busy, onClick: () => guarded(async () => { const out = await getJson('/guard/install', base()); return out; }) }, '开启提交保护')
            : null,
          branchMsgP ? h('div', { style: { ...SUB, marginTop: 4 } }, h(LeadLabel, { text: branchMsgP })) : null
        ),

        // ---- branch preview / selector ----
        h(
          'div',
          { style: { ...CARD, ...(firstScreen ? { order: 30 } : {}) } },
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, margin: '0 0 12px' } },
            h('div', { style: { ...H_TITLE, margin: 0 } }, '分支'),
            h(
              'button',
              { type: 'button', style: BTN, disabled: busy, title: '重新读取当前仓库的分支、模型与合并状态', onClick: refreshNow },
              busy ? '刷新中…' : '刷新'
            )
          ),
          repoMissing
            ? h('div', { style: { ...SUB, marginTop: 4 } },
                h(TipLines, { items: [
                  { 影响: '还没有 Git 仓库，暂无分支可展示。' },
                  { 下一步: '在上方「选择仓库」里点「创建 git 仓库」。' },
                ] })
              )
            : healthSummary ? h('div', { style: { ...SUB, marginTop: 4, marginBottom: 6 } }, h(LeadLabel, { text: healthSummary })) : null,
          !repoMissing && firstScreen && !branchShowAll
            ? h('button', { type: 'button', style: BTN, onClick: () => setBranchShowAll(true) }, '展开查看当前分支（可选）')
            : null,
          repoMissing
            ? null
            : h(
            'div',
            { style: { display: firstScreen && !branchShowAll ? 'none' : undefined, borderTop: '2px solid var(--dsw-alias-label-secondary)', borderBottom: '2px solid var(--dsw-alias-label-secondary)' } },
            h(
              'div',
              { style: { display: 'grid', gridTemplateColumns: BRANCH_GRID, gap: 8, padding: '8px 10px', borderBottom: '1px solid var(--dsw-alias-label-secondary)', fontSize: 12, color: 'var(--dsw-alias-label-secondary)', fontWeight: 600 } },
              h('span', { style: { minWidth: 0 } }, '分支'), h('span', { style: { minWidth: 0 } }, '类型'), h('span', { style: { minWidth: 0 } }, '起点'), h('span', { style: { minWidth: 0 } }, '合并目标'), h('span', { style: { minWidth: 0 } }, '当前'), h('span', { style: { minWidth: 0 } }, '操作')
            ),
            branchList.length
              ? branchList.map((b) =>
                  h(
                    'div',
                    { key: b.name, style: { display: 'grid', gridTemplateColumns: BRANCH_GRID, columnGap: 8, rowGap: 2, padding: '8px 10px', alignItems: 'center', fontSize: 13 } },
                    h('div', { title: b.name, style: { ...BRANCH_CELL, color: b.current ? 'var(--dsw-alias-state-business-primary)' : 'inherit', fontWeight: b.current ? 600 : 400 } }, b.name),
                    h('span', { style: { ...BRANCH_CELL, color: 'var(--dsw-alias-label-secondary)' } }, (b.role === 'longlived' ? '长期' : b.role === 'topic' ? '任务分支' : '其他分支') + (b.merged ? ' · 已合并' : '')),
                    h('span', { style: { ...BRANCH_CELL, color: 'var(--dsw-alias-label-secondary)' } }, b.startPoint || '—'),
                    h('span', { style: { ...BRANCH_CELL, color: 'var(--dsw-alias-label-secondary)' } }, (b.mergeTo && b.mergeTo.length ? b.mergeTo.join('、') : '—')),
                    h('span', { style: { ...BRANCH_CELL, color: 'var(--dsw-alias-state-business-primary)' } }, b.current ? '● 当前分支' : ''),
                    h('div', { style: { ...BRANCH_CELL, display: 'flex', gap: 4, justifyContent: 'flex-end', flexWrap: 'wrap' } },
                      rowAction && rowAction.name === b.name && rowAction.kind === 'rename'
                        ? h('div', { style: { display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' } },
                            h('input', { style: { ...INPUT, minWidth: 140, padding: '2px 6px' }, placeholder: '新分支名', value: branchRenameVal, onChange: (e) => setBranchRenameVal(e.target.value) }),
                            h('button', { className: 'gbs-primary', style: { ...BTN_PRIMARY, padding: '2px 8px' }, disabled: busy || !branchRenameVal.trim(), onClick: () => doRenameBranch(b.name) }, '确认'),
                            h('button', { style: { ...BTN, padding: '2px 8px' }, disabled: busy, onClick: () => { setRowAction(null); setBranchRenameVal(''); } }, '取消')
                          )
                        : rowAction && rowAction.name === b.name && rowAction.kind === 'delete'
                          ? h('div', { style: { display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' } },
                              h('span', { style: { ...SUB, textAlign: 'right' } }, (branchDelAhead ? '未合并 ' + branchDelAhead + ' 个提交，' : '') + '确认删除？'),
                              h('button', { style: { ...BTN, padding: '2px 8px' }, disabled: busy, onClick: () => { setRowAction(null); setBranchDelAhead(0); setBranchMsgP(''); } }, '取消'),
                              h('button', { className: 'gbs-primary', style: { ...BTN_DANGER_PRIMARY, padding: '2px 8px' }, disabled: busy, title: tipText(BTN_TIPS.deleteConfirm), onClick: () => doDeleteBranch(b.name, !!branchDelAhead) }, branchDelAhead ? '确认删除（不可恢复）' : '确认删除')
                            )
                          : h('div', { style: { ...BRANCH_CELL, display: 'flex', gap: 4, justifyContent: 'flex-end', flexWrap: 'wrap' } },
                              h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: busy || b.current, title: b.current ? '已在当前分支' : tipText(BTN_TIPS.switch), onClick: () => { setRowAction({ name: b.name, kind: 'switch-confirm' }); loadSwitchPlan(b.name); } }, '切换'),
                              h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: busy, title: tipText(BTN_TIPS.rename), onClick: () => { setRowAction({ name: b.name, kind: 'rename' }); setBranchRenameVal(b.name); } }, '重命名'),
                              h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: busy || b.current, title: b.current ? '不能删除当前分支' : tipText(BTN_TIPS.delete), onClick: () => { setRowAction({ name: b.name, kind: 'delete' }); setBranchDelAhead(0); setBranchMsgP(''); } }, '删除')
                            )
                    ),
                    h(
                      'div',
                      { style: { gridColumn: '1', ...BRANCH_CELL, fontSize: 11, color: 'var(--dsw-alias-label-secondary)' } },
                      ['领先 ' + (b.ahead || 0) + ' · 落后 ' + (b.behind || 0), b.lastCommit ? h('span', { key: 'recent' }, ' · ', h('span', { style: { fontWeight: 600 } }, '最近：'), b.lastCommit.subject) : null]
                    )
                  )
                )
              : h('div', { style: { padding: '8px 10px', fontSize: 13, color: 'var(--dsw-alias-label-secondary)' } }, '无分支')
          ),
          branchUnborn
            ? h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', marginTop: 6 } }, '当前仓库尚无提交，' + ((branchList[0] && branchList[0].name) || 'main') + ' 尚无实际分支引用。')
            : null,
          rowAction && rowAction.kind === 'switch-confirm' && rowAction.name !== (result && result.currentBranch)
            ? h(
                'div',
                { style: { marginTop: 8, border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, padding: 10, background: 'var(--dsw-alias-bg-layer-2)' } },
                h('div', { style: { fontSize: 13, marginBottom: 4 } }, '切换到分支 ' + rowAction.name + '？'),
                switchPlan && switchPlan.branch === rowAction.name && switchPlan.blocked
                  ? h('div', { style: { ...SUB, marginBottom: 8 } },
                      h(TipLines, { items: [
                        { 影响: '以下文件的本地改动会被目标分支覆盖：' + (switchPlan.blockers || []).join('、') },
                        { 下一步: '先提交这些改动再切换，或先暂存、切换后自动恢复。' },
                      ] }),
                      h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 } },
                        (switchPlan.blockers || []).map((f) => h('span', { key: f, style: CODE }, f))
                      )
                    )
                  : h('div', { style: { ...SUB, marginBottom: 8 } }, h(TipText, { text: '风险：当前存在未提交改动时，改动将随切换带到该分支。' })),
                h(
                  'div',
                  { style: { display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' } },
                  h('button', { style: BTN, disabled: busy, onClick: () => { setRowAction(null); setSwitchPlan(null); } }, '取消'),
                  switchPlan && switchPlan.branch === rowAction.name && switchPlan.blocked
                    ? h('button', { style: BTN, disabled: busy, onClick: () => doSwitchBranch(rowAction.name, 'commit') }, '先提交再切换')
                    : null,
                  switchPlan && switchPlan.branch === rowAction.name && switchPlan.blocked
                    ? h('button', { style: { ...BTN, className: 'gbs-primary' }, disabled: busy, onClick: () => doSwitchBranch(rowAction.name, 'stash') }, '暂存并切换')
                    : h('button', { style: { ...BTN, className: 'gbs-primary' }, disabled: busy, onClick: () => doSwitchBranch(rowAction.name, '') }, '确认切换')
                )
              )
            : null,
          cleanupVisible
            ? h(
                'div',
                { style: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: '0 10px', marginTop: 10 } },
                h('button', { type: 'button', style: BTN, disabled: busy, title: tipText(BTN_TIPS.cleanup), onClick: () => setCleanupConfirm(true) }, '清理已合并分支（' + cleanupCandidates.length + '）')
              )
            : null,
          cleanupConfirm
            ? h(
                'div',
                { style: { marginTop: 8, border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, padding: 10, background: 'var(--dsw-alias-bg-layer-2)' } },
                h('div', { style: { fontSize: 13, marginBottom: 4 } }, h(LeadLabel, { text: '将删除以下已合并分支：' + cleanupCandidates.join('、') + '。' })),
                h(TipBlock, { tip: BTN_TIPS.cleanup, style: { marginBottom: 8 } }),
                h(
                  'div',
                  { style: { display: 'flex', gap: 8, justifyContent: 'flex-end' } },
                  h('button', { type: 'button', style: BTN, disabled: busy, onClick: () => setCleanupConfirm(false) }, '取消'),
                  h('button', { type: 'button', className: 'gbs-primary', style: BTN_PRIMARY, disabled: busy, onClick: doCleanupMerged }, '确认清理')
                )
              )
            : null,
          h('div', { style: { ...BTN_HELP, padding: '0 10px', marginTop: cleanupVisible ? 10 : 8 } },
            cleanupVisible ? h(TipGroup, { label: '清理已合并分支', tip: BTN_TIPS.cleanup, first: true }) : null,
            h(TipGroup, { label: '切换', tip: BTN_TIPS.switch, first: !cleanupVisible }),
            h(TipGroup, { label: '重命名', tip: BTN_TIPS.rename }),
            h(TipGroup, { label: '删除', tip: BTN_TIPS.delete })
          ),
          mergeInfo
            ? h(
                'div',
                { style: { marginTop: 30, padding: '0 10px' } },
                h(
                  'div',
                  { style: { display: 'grid', gridTemplateColumns: BRANCH_GRID, gap: 8, alignItems: 'center' } },
                  h(
                    'div',
                    { style: { ...SUB, minWidth: 0, overflowWrap: 'anywhere', gridColumn: '1 / span 5' } },
                    h(LeadLabel, { text: '仓库中的提交情况：未提交 ' + (mergeInfo.uncommittedCount || 0) + ' 项 · 用户决议暂不提交 ' + (mergeInfo.deferredCount || 0) + ' 项' + (mergeTargetKnown
                      ? ' · 本分支领先 ' + mergeInfo.target + ' ' + (mergeInfo.ahead || 0) + ' 个提交。' + (!mergeActionable ? '当前分支不可合并。' : '')
                      : '。' + (!mergeActionable ? '当前分支不可合并。' : '')) }),
                    mergeActionable
                      ? h('div', { style: { marginTop: 2 } },
                          h(TipLines, { items: [
                            mergeInfo.blockedByUncommitted
                              ? { 影响: '存在未提交项，合并已被阻止。' }
                              : mergeInfo.deferredCount
                                ? { 影响: '用户决议暂不提交项不影响合并判定。' }
                                : null,
                            mergeInfo.dirty ? { 影响: '未提交项不会计入合并提交。' } : null,
                            mergeInfo.dirty ? { 风险: '切换分支时，改动可能随工作区带到 ' + mergeInfo.target + '。' } : null,
                          ] }),
                          mergeInfo.blockedByUncommitted
                            ? h(LeadLabel, { text: '下一步：在下方未提交表格中「纳入暂不提交」，或提交后再合并。' })
                            : (!mergeInfo.dirty && !mergeInfo.deferredCount ? '工作区干净，可以合并。' : null)
                        )
                      : null
                  ),
                  h(
                    'button',
                    {
                      style: { ...BTN, className: 'gbs-primary', gridColumn: 6, justifySelf: 'end' },
                      disabled: busy || !mergeActionable || !!mergeInfo.blockedByUncommitted,
                      title: mergeActionable && mergeInfo.blockedByUncommitted ? '影响：有未提交项，合并被拦住。\n下一步：在下方未提交表格里「纳入暂不提交」，或提交后再合并。' : tipText(BTN_TIPS.merge),
                      onClick: () => { if (!mergeActionable || mergeInfo.blockedByUncommitted) return; setMergeConfirm(true); loadMergeSwitchPlan(mergeInfo.target); },
                    },
                    mergeActionable ? '合并到 ' + mergeInfo.target : '合并分支'
                  )
                ),
                h('div', { style: { ...BTN_HELP, marginTop: 10 } },
                  h(TipGroup, { label: '合并分支', tip: BTN_TIPS.merge, first: true })
                ),
                h(UncommittedTable, { items: mergeInfo.uncommittedItems, busy, onToggle: toggleKeepUncommitted }),
                mergeConfirm && mergeActionable && !mergeInfo.blockedByUncommitted
                  ? h(
                      'div',
                      { style: { marginTop: 8, border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, padding: 10, background: 'var(--dsw-alias-bg-layer-2)' } },
                      h('div', { style: { fontSize: 13, fontWeight: 600, marginBottom: 6 } }, '确认合并到 ' + mergeInfo.target),
                      h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', lineHeight: 1.5 } },
                        h('div', null, '将把 ' + mergeInfo.branch + ' 的 ' + (mergeInfo.ahead || 0) + ' 个提交合并到 ' + mergeInfo.target + '。'),
                        h('div', null, '并切换到 ' + mergeInfo.target + '（原分支保留）。'),
                        h(TipBlock, { tip: BTN_TIPS.merge, style: { marginTop: 2 } })
                      ),
                      mergeInfo.dirty
                        ? h('div', { style: { ...SUB, marginTop: 4 } },
                            h(TipLines, { items: [
                              { 影响: '未提交项不会计入合并提交。' },
                              { 风险: '切换分支时，改动可能随工作区带到 ' + mergeInfo.target + '。' },
                            ] })
                          )
                        : null,
                      h(UncommittedTable, { items: mergeInfo.uncommittedItems, busy, onToggle: toggleKeepUncommitted }),
                      mergeSwitchPlan && mergeSwitchPlan.branch === mergeInfo.target && mergeSwitchPlan.blocked
                        ? h('div', { style: { ...SUB, marginTop: 6 } },
                            h(TipLines, { items: [
                              { 影响: '以下文件的本地改动会被 ' + mergeInfo.target + ' 覆盖：' + (mergeSwitchPlan.blockers || []).join('、') },
                              { 下一步: '先提交这些改动再合并，或先暂存、合并后自动恢复。' },
                            ] }),
                            h('div', { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 } },
                              (mergeSwitchPlan.blockers || []).map((f) => h('span', { key: f, style: CODE }, f))
                            )
                          )
                        : null,
                      h('div', { style: { display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end', flexWrap: 'wrap' } },
                        h('button', { type: 'button', style: BTN, disabled: busy, onClick: () => { setMergeConfirm(false); setMergeSwitchPlan(null); } }, '取消'),
                        mergeSwitchPlan && mergeSwitchPlan.branch === mergeInfo.target && mergeSwitchPlan.blocked
                          ? h('button', { type: 'button', style: BTN, disabled: busy, onClick: () => doMerge('commit') }, '先提交再合并')
                          : null,
                        mergeSwitchPlan && mergeSwitchPlan.branch === mergeInfo.target && mergeSwitchPlan.blocked
                          ? h('button', { type: 'button', className: 'gbs-primary', style: BTN_PRIMARY, disabled: busy, onClick: () => doMerge('stash') }, '暂存并合并')
                          : h('button', { type: 'button', className: 'gbs-primary', style: BTN_PRIMARY, disabled: busy || !!mergeInfo.blockedByUncommitted, onClick: () => doMerge('') }, '确认合并到 ' + mergeInfo.target)
                      )
                    )
                  : null
              )
            : null
        ),

        // ---- model selection (education-first) ----
        h(
          'div',
          { style: { ...CARD, ...(firstScreen ? { order: 20 } : {}) } },
          h('div', { style: H_TITLE }, (firstScreen ? '第 1 步 · ' : '') + '选择分支模型'),
          repoMissing
            ? h('div', { style: { ...SUB, marginTop: -6, marginBottom: 10 } }, h(TipLines, { items: [{ 边界: '需先创建 Git 仓库，才能应用分支模型。' }] }))
            : null,
          appliedModel
            ? h('div', { style: { ...SUB, marginTop: -6, marginBottom: 10 } }, h(LeadLabel, { text: '当前已启用分支模型：' + appliedLabel }))
            : modelChoice === 'disabled'
              ? h('div', { style: { ...SUB, marginTop: -6, marginBottom: 10 } }, h(LeadLabel, { text: '分支模型已停用：插件不介入，重新选择模型可再次启用。' }))
              : null,
          h(
            'div',
            { style: { ...ROW, marginBottom: 10 } },
            MODELS.map((m) => {
              const isApplied = appliedModel === m.id;
              return h(
                'button',
                {
                  key: m.id,
                  disabled: busy,
                  onClick: () => { userPickedModelRef.current = true; setSelected(m.id); setConfirming(false); },
                  style: modelButtonStyle(m, selected, appliedModel),
                  title: isApplied ? '当前已启用分支模型' : undefined,
                },
                m.label,
                isApplied
                  ? h('span', { style: { fontSize: 11, fontWeight: 400, opacity: 0.75 } }, '已启用')
                  : m.recommended ? h(Badge, { tone: 'brand' }, '推荐') : null
              );
            })
          ),
          sel
            ? h(
                'div',
                { style: { border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, background: 'var(--dsw-alias-bg-layer-2)', padding: 12 } },
                h('div', { style: { fontSize: 15, fontWeight: 700, margin: '2px 0 18px' } }, sel.label, sel.id === appliedModel ? h(Badge, { tone: 'brand' }, '当前已启用') : sel.recommended ? h(Badge, { tone: 'brand' }, '推荐') : null),
                h('p', { style: { fontSize: 13, margin: '0 0 16px', color: 'var(--dsw-alias-label-primary)' } }, h(LeadLabel, { text: sel.intro })),
                h(
                  'details',
                  { style: { marginTop: 12 } },
                  h('summary', { style: { cursor: 'pointer', fontSize: 13, color: 'var(--dsw-alias-brand-primary)' } }, '查看详细规则（' + sel.label + '）'),
                  h(
                    'div',
                    { style: { marginTop: 10 } },
                    h('div', { style: SECTION },
                      h('div', { style: SECTION_TITLE }, '模型概览'),
                      InfoTable([
                        ['适用场景', sel.purpose],
                        ['长期分支', sel.longTerm],
                        ['临时分支', sel.temp],
                        ['分支流向', sel.flow],
                        ['职责说明', sel.role || '—'],
                      ])
                    ),
                    h('div', { style: { ...SECTION, marginTop: SECTION_GAP } },
                      h('div', { style: SECTION_TITLE }, '分支规则'),
                      BranchSpec(sel.branchRules || [])
                    ),
                    h('div', { style: { ...SECTION, marginTop: SECTION_GAP } },
                      h('div', { style: SECTION_TITLE }, '场景选择'),
                      InfoTable(sel.scenarios.map((s) => ['场景：' + s.when, s.use]))
                    ),
                    h('div', { style: { ...SECTION, marginTop: SECTION_GAP } },
                      h('div', { style: SECTION_TITLE }, '涉及分支'),
                      h(
                        'div',
                        { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 } },
                        sel.preview.branches.map((b) => h('span', { key: b, style: CODE }, b))
                      ),
                      h('div', { style: SUB }, sel.preview.note)
                    )
                ),
                ),
                h(
                  'div',
                  { style: { display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--dsw-alias-border-l1)' } },
                  appliedModel ? h('button', { style: BTN, disabled: busy, title: tipText(BTN_TIPS.clear), onClick: () => setClearConfirm(true) }, '停用分支模型') : null,
                  h('button', { style: BTN, disabled: busy || sel.id === appliedModel, title: sel.id === appliedModel ? '当前已启用此模型，无需取消选择' : tipText(BTN_TIPS.cancel), onClick: () => { userPickedModelRef.current = false; setSelected(appliedModel || null); } }, '取消选择'),
                  h('button', {
                    className: 'gbs-primary',
                    style: BTN_PRIMARY,
                    disabled: busy || !repoDetected,
                    title: repoMissing ? '需先创建 Git 仓库' : tipText(BTN_TIPS.apply),
                    onClick: () => {
                      if (busy || !sel || !repoDetected) return;
                      // First apply (or same model) writes immediately; switching to a
                      // different model is a conversion and needs a second confirm.
                      if (appliedModel && sel.id !== appliedModel) { setConfirming(true); return; }
                      guarded(async () => {
                        const out = await getJson('/select', { ...base(), model: sel.id });
                        if (out && out.ok !== false) { setAppliedModel(sel.id); setConfirming(false); bumpModelRefresh(); await detectAt(cwd); }
                        return out;
                      });
                    },
                  }, '确认应用')
                ),
                h(
                  'div',
                  { style: BTN_HELP },
                  appliedModel ? h(TipGroup, { label: '停用分支模型', tip: BTN_TIPS.clear, first: true }) : null,
                  h(TipGroup, { label: '取消选择', tip: BTN_TIPS.cancel, first: !appliedModel }),
                  h(TipGroup, { label: '确认应用', tip: BTN_TIPS.apply })
                ),
                confirming
                  ? h(
                      'div',
                      { style: { marginTop: 8, border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, padding: 10, background: 'var(--dsw-alias-bg-layer-2)' } },
                      h('div', { style: { fontSize: 13, fontWeight: 600, marginBottom: 6 } },
                        '确认转换：' + ((MODELS.find((x) => x.id === appliedModel) || {}).label || appliedModel) + ' → ' + ((MODELS.find((x) => x.id === sel.id) || {}).label || sel.id)),
                      h(TipBlock, { tip: CONVERT_TIPS, style: { lineHeight: 1.5, marginTop: 0 } }),
                      h('div', { style: { display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end' } },
                        h('button', { type: 'button', style: BTN, disabled: busy, onClick: () => setConfirming(false) }, '取消'),
                        h('button', { type: 'button', className: 'gbs-primary', style: BTN_PRIMARY, disabled: busy, title: tipText(BTN_TIPS.convert), onClick: () => guarded(async () => {
                          const out = await getJson('/model/apply', { ...base(), model: sel.id, convert: '1' });
                          if (out && out.ok !== false) { setAppliedModel(sel.id); setConfirming(false); bumpModelRefresh(); await detectAt(cwd); }
                          return out;
                        }) }, '确认转换'))
                    )
                  : null,
                clearConfirm
                  ? h(
                      'div',
                      { style: { marginTop: 8, border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, padding: 10, background: 'var(--dsw-alias-bg-layer-2)' } },
                      h('div', { style: { fontSize: 13, fontWeight: 600, marginBottom: 6 } }, '停用分支模型？'),
                      h(TipBlock, { tip: BTN_TIPS.clear }),
                      h('div', { style: { display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end' } },
                        h('button', { type: 'button', style: BTN, disabled: busy, onClick: () => setClearConfirm(false) }, '取消'),
                        h('button', { type: 'button', className: 'gbs-primary', style: BTN_DANGER_PRIMARY, disabled: busy, title: tipText(BTN_TIPS.clear), onClick: () => guarded(async () => {
                          const out = await getJson('/model/clear', { ...base() });
                          if (out && out.ok !== false) { setAppliedModel(null); userPickedModelRef.current = false; setSelected(null); setClearConfirm(false); bumpModelRefresh(); await detectAt(cwd); }
                          return out;
                        }) }, '确认停用'))
                    )
                  : null
              )
            : null,
          h('div', { style: { marginTop: 10 } },
            h(TipLines, { items: [
              appliedModel
                ? { 功能: '选择其它模型可查看介绍与分支预览。' }
                : { 功能: '请先选择一个分支模型，以查看介绍与分支预览。' },
              { 边界: '点击后不会立即生效。\n仅在本地管理分支，不联网、不推送。' },
            ] })
          )
        ),

        // ---- ③ branch ----
        h(
          'div',
          { style: { ...CARD, ...(firstScreen ? { order: 40 } : {}) } },
          h('div', { style: H_TITLE }, '手动新建分支'),
          repoMissing
            ? h('p', { style: { ...SUB, marginTop: 4 } }, h(TipText, { text: '边界：需先创建 Git 仓库并应用分支模型，再手动新建分支。' }))
            : !appliedModel
            ? h('p', { style: { ...SUB, marginTop: 4 } }, h(TipText, { text: '边界：请先应用分支模型，再手动新建分支。' }))
            : h(
                'div',
                null,
                h(
                  'div',
                  { style: { display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' } },
                  fieldCol('分支类型', panelTypeControl, { flex: '0 0 auto' }),
                  fieldCol('分支名', h('input', { style: { ...INPUT, minWidth: 200 }, placeholder: panelPlaceholder, value: name, onChange: (e) => { setName(e.target.value); setCreateConfirm(false); } }), { flex: '1 1 auto', minWidth: 0 }),
                  fieldCol('操作', h('button', { style: BTN, disabled: busy || !name, title: tipText(BTN_TIPS.start), onClick: () => setCreateConfirm(true) }, busy ? '处理中…' : '开始'), { flex: '0 0 auto' })
                ),
                createConfirm
                  ? h(
                      'div',
                      { style: { marginTop: 8, border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, padding: 10, background: 'var(--dsw-alias-bg-layer-2)' } },
                      h('div', { style: { fontSize: 13, fontWeight: 600, marginBottom: 6 } }, '确认新建分支'),
                      h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', lineHeight: 1.5 } },
                        h(TipLines, { items: [
                          { 功能: '创建并切换到分支 ' + branchPlan(appliedModel, panelType, name).full + '。' },
                          { 影响: '自 ' + branchPlan(appliedModel, panelType, name).start + ' 分支分出。' },
                        ] })
                      ),
                      h('div', { style: { display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end' } },
                        h('button', { type: 'button', style: BTN, disabled: busy, onClick: () => setCreateConfirm(false) }, '取消'),
                        h('button', { type: 'button', className: 'gbs-primary', style: BTN_PRIMARY, disabled: busy, onClick: () => guarded(async () => {
                          const out = await getJson('/branch/create', { ...base(), model: appliedModel, type: panelType, name: name.trim() });
                          if (out && out.ok !== false) { setCreateConfirm(false); bumpModelRefresh(); }
                          return out;
                        }) }, '确认创建'))
                    )
                  : null,
                h(TipBlock, { tip: { 功能: '插件将自动建立相关分支。\n如需自行创建，请依次选择分支类型、填写分支名称并点击开始。' }, style: { marginTop: 4 } })
              )
        ),

        // ---- results ----
        h(
          'div',
          { style: { ...CARD, ...(firstScreen ? { order: 50 } : {}) } },
          h('div', { style: H_TITLE }, '运行结果'),
          h(
            'div',
            {
              style: {
                margin: 0,
                minHeight: 48,
                maxHeight: 240,
                overflow: 'auto',
                padding: 10,
                borderRadius: 6,
                background: 'var(--dsw-alias-bg-layer-2)',
                color: result && result.ok === false ? 'var(--dsw-alias-state-error-primary)' : 'var(--dsw-alias-label-secondary)',
                fontFamily: 'inherit',
                fontSize: 12,
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              },
            },
            busy ? '处理中…' : h(ResultLines, { text: fmt(result) || (repoMissing ? '尚无操作结果。创建 Git 仓库后可在此查看结果。' : '尚无操作结果。') })
          ),
          showNextStep
            ? h(
                'div',
                { style: { marginTop: 10, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } },
                h('span', { style: SUB }, h(LeadLabel, { text: '接下来：返回对话，直接说明你的需求。' })),
                returnToConversationFn
                  ? h('button', { type: 'button', style: BTN, onClick: () => returnToConversationFn() }, '回到对话')
                  : null
              )
            : null,
          rawVisible
            ? h(
                'div',
                { style: { marginTop: 8 } },
                h('button', {
                  type: 'button',
                  style: { border: 'none', background: 'transparent', color: 'var(--dsw-alias-brand-primary)', cursor: 'pointer', padding: 0, font: 'inherit', fontSize: 12 },
                  onClick: () => setShowRaw((v) => !v),
                }, showRaw ? '收起原始数据' : '查看原始数据'),
                showRaw
                  ? h('pre', { style: { margin: '6px 0 0', maxHeight: 200, overflow: 'auto', padding: 8, borderRadius: 6, background: 'var(--dsw-alias-bg-base)', fontSize: 12, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: 'var(--dsw-alias-label-secondary)' } }, JSON.stringify(result.data || result, null, 2))
                  : null
              )
            : null
        )
      );
    }

    // Finalized git-branch glyph: three solid nodes + an S-curve branch.
    // Inline SVG so it inherits `currentColor` and scales cleanly.
    function BranchIcon(props) {
      const size = (props && props.size) || 18;
      const c = 'currentColor';
      return h(
        'svg',
        { viewBox: '0 0 24 24', width: size, height: size, 'aria-hidden': true, style: { display: 'block' } },
        h('line', { x1: 7, y1: 4.2, x2: 7, y2: 19.8, stroke: c, strokeWidth: 1.25, strokeLinecap: 'round' }),
        h('path', {
          d: 'M17 4.2 C17 14.5 7.2 9 7.15 16.3',
          fill: 'none',
          stroke: c,
          strokeWidth: 1.25,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
        h('circle', { cx: 7, cy: 4.2, r: 2.45, fill: c }),
        h('circle', { cx: 17, cy: 4.2, r: 2.45, fill: c }),
        h('circle', { cx: 7, cy: 19.8, r: 2.45, fill: c })
      );
    }

    // Composer chip: a pill in the composer tool row that shows the current
    // branch and toggles the lightweight popover. Locked to 28px tall to match
    // the plan control; color reflects whether a model is already applied
    // (neutral when none, business-tinted C2 when applied).
    function ComposerChip(props) {
      const sessionId = props && props.sessionId;
      const useSessions = props && props.useSessions;
      const cwd = typeof useSessions === 'function' && sessionId
        ? useSessions((s) => (s && s.byId && s.byId[sessionId] ? s.byId[sessionId].cwd : undefined))
        : undefined;
      const [branch, setBranch] = React.useState('');
      const [applied, setApplied] = React.useState(false);
      const rv = useModelRefresh();
      const rb = useBranchRefresh();
      // Repository watch: any rev change of this workspace wakes the chip
      // (SSE push, or the /watch fingerprint poller when SSE is unavailable).
      const [watchTick, setWatchTick] = React.useState(0);
      React.useEffect(() => {
        if (!cwd) return undefined;
        let alive = true;
        const un = repoWatchSubscribe(cwd, () => { if (alive) setWatchTick((n) => n + 1); });
        return () => { alive = false; un(); };
      }, [cwd]);
      React.useEffect(() => {
        let alive = true;
        if (!cwd) {
          setBranch('');
          setApplied(false);
          return undefined;
        }
        rememberCwd(cwd);
        // Optimistic target from a just-completed action on this workspace;
        // rendered at once, then reconciled by the real read below.
        const opt = refresh.optimistic;
        if (opt && opt.cwd === cwd && opt.branch) setBranch(opt.branch);
        (async () => {
          try {
            const r = await getJson('/overview', { cwd });
            const dd = (r && (r.data || r)) || {};
            if (!alive) return;
            const real = dd.repo && dd.currentBranch ? dd.currentBranch : '';
            setBranch(real);
            setApplied(!!dd.effectiveModel);
            if (refresh.optimistic && refresh.optimistic.cwd === cwd && refresh.optimistic.branch === real) refresh.optimistic = null;
          } catch {
            if (alive) { setBranch(''); setApplied(false); }
          }
        })();
        return () => {
          alive = false;
        };
      }, [cwd, rv, rb, watchTick]);
      // Publish this (active) conversation's workspace so the panel can follow
      // the real workspace instead of a non-reactive last-known value.
      React.useEffect(() => {
        publishActiveWorkspace(sessionId, cwd);
        return () => clearActiveWorkspace(sessionId);
      }, [sessionId, cwd]);
      // A different session must not keep showing this session's repo in the
      // small window.
      React.useEffect(() => {
        if (popover.open && (popover.sessionId || null) !== (sessionId || null)) {
          setPopover(false, sessionId || null);
        }
      }, [sessionId]);
      // Re-read when the window regains focus / becomes visible, so an external
      // `git switch` (terminal, IDE, another tool) is reflected.
      React.useEffect(() => {
        const refetch = () => bumpBranchRefresh();
        const onVis = () => {
          if (document.visibilityState === 'visible') refetch();
        };
        window.addEventListener('focus', refetch);
        document.addEventListener('visibilitychange', onVis);
        return () => {
          window.removeEventListener('focus', refetch);
          document.removeEventListener('visibilitychange', onVis);
        };
      }, []);
      const palette = applied
        ? {
            background: 'var(--dsw-alias-state-business-tertiary)',
            border: '1px solid var(--dsw-alias-state-business-primary)',
            color: 'var(--dsw-alias-state-business-primary)',
          }
        : {
            background: 'var(--dsw-alias-bg-layer-2)',
            border: '1px solid var(--dsw-alias-border-l2)',
            color: 'var(--dsw-alias-label-secondary)',
          };
      return h(
        'button',
        {
          type: 'button',
          className: 'gbs-btn gbs-chip',
          title: cwd ? 'Git 分支规范（' + (branch || '当前分支') + ' · ' + cwd + '）' : 'Git 分支规范',
          onClick: (ev) => {
            const el = ev && ev.currentTarget ? ev.currentTarget : null;
            popover.anchorEl = el;
            const rect = el ? el.getBoundingClientRect() : null;
            popover.anchor = rect
              ? { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom }
              : null;
            togglePopover(sessionId);
          },
          style: {
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            height: 28,
            minHeight: 28,
            maxHeight: 28,
            boxSizing: 'border-box',
            minWidth: 34,
            maxWidth: 200,
            padding: '0 8px',
            borderRadius: 'var(--dsw-radius-sm)',
            fontSize: 13,
            fontWeight: 500,
            lineHeight: '1',
            whiteSpace: 'nowrap',
            cursor: 'pointer',
            alignSelf: 'center',
            ...palette,
          },
        },
        h(BranchIcon, { size: 14 }),
        branch ? h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis' } }, branch) : null
      );
    }

    // Derive the applied model from a status record, else a detect heuristic.
    function appliedFrom(dd, st) {
      if (st && st.data && st.data.effectiveModel) return st.data.effectiveModel;
      if (st && st.record && st.record.model) return st.record.model;
      if (dd && dd.effectiveModel) return dd.effectiveModel;
      if (dd && dd.gitflow) return 'git-flow';
      if (dd && dd.gittown && dd.gittown.present) return dd.gittown.guessModel || 'github-flow';
      return null;
    }

    // Small window: the composer chip's popover (registered in shell.overlay).
    // Lists the four models, reflects the applied model, and applies / converts
    // (conversion requires a two-step confirm that lists expected results/risks).
    function QuickPopover(props) {
      const useSessions = props && props.useSessions;
      const state = usePopover();
      const sessionId = state.sessionId;
      const cwd = typeof useSessions === 'function'
        ? useSessions((s) => {
            if (!sessionId) return undefined;
            return s && s.byId && s.byId[sessionId] ? s.byId[sessionId].cwd : undefined;
          })
        : undefined;
      const [info, setInfo] = React.useState(null);
      const [status, setStatus] = React.useState(null);
      const [selectedModel, setSelectedModel] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [confirming, setConfirming] = React.useState(false);
      const [msg, setMsg] = React.useState('');
      const [popClearConfirm, setPopClearConfirm] = React.useState(false);
      const [branchType, setBranchType] = React.useState('feature');
      const [branchName, setBranchName] = React.useState('');
      const [branchBusy, setBranchBusy] = React.useState(false);
      const [branchMsg, setBranchMsg] = React.useState('');
      const [branchConfirm, setBranchConfirm] = React.useState(false);
      const [popBranches, setPopBranches] = React.useState([]);
      const [popUnborn, setPopUnborn] = React.useState(false);
      const [popBranchOpen, setPopBranchOpen] = React.useState(false);
      const [popBranchSel, setPopBranchSel] = React.useState(null);
      const [popRepoConfirm, setPopRepoConfirm] = React.useState(false);
      const [popBranchBusy, setPopBranchBusy] = React.useState(false);
      const [popBranchMsg, setPopBranchMsg] = React.useState('');
      // popover 切换也走同一套预检与三条出路。
      const [popSwitchPlan, setPopSwitchPlan] = React.useState(null);
      const [popSwitchConfirm, setPopSwitchConfirm] = React.useState(false);
      const [popRenaming, setPopRenaming] = React.useState(false);
      const [popRenameVal, setPopRenameVal] = React.useState('');
      const [popDeleting, setPopDeleting] = React.useState(0);
      const [popDelAhead, setPopDelAhead] = React.useState(0);
      const reqPop = useRequestSeq();
      const popRepoVersion = useRepoRefresh();
      const popPendingRefresh = React.useRef(false);

      // 瞬时状态契约（同 Panel，见 check-ui-state.mjs）。
      const TRANSIENT_STATES = [
        'selectedModel', 'busy', 'confirming', 'msg',
        'popClearConfirm', 'branchType', 'branchName', 'branchBusy', 'branchMsg', 'branchConfirm',
        'popBranchOpen', 'popBranchSel', 'popRepoConfirm', 'popBranchBusy', 'popBranchMsg',
        'popSwitchPlan', 'popSwitchConfirm', 'popRenaming', 'popRenameVal', 'popDeleting', 'popDelAhead',
      ];
      const NON_TRANSIENT_STATES = ['info', 'status', 'popBranches', 'popUnborn'];
      function resetTransient() {
        setSelectedModel(null);
        setBusy(false);
        setConfirming(false);
        setMsg('');
        setPopClearConfirm(false);
        setBranchType('feature');
        setBranchName('');
        setBranchBusy(false);
        setBranchMsg('');
        setBranchConfirm(false);
        setPopBranchOpen(false);
        setPopBranchSel(null);
        setPopRepoConfirm(false);
        setPopBranchBusy(false);
        setPopBranchMsg('');
        setPopSwitchPlan(null);
        setPopSwitchConfirm(false);
        setPopRenaming(false);
        setPopRenameVal('');
        setPopDeleting(0);
        setPopDelAhead(0);
      }
      React.useEffect(() => {
        setPopRenaming(false);
        setPopRenameVal('');
        setPopDeleting(0);
        setPopDelAhead(0);
      }, [popBranchSel]);
      const boxRef = React.useRef(null);
      const open = !!state.open;
      const appliedModel = appliedFrom(info, status);
      const popTypes = appliedModel ? branchTypesFor(appliedModel) : [];
      const popType = popTypes.length === 1 ? popTypes[0] : (popTypes.includes(branchType) ? branchType : (popTypes[0] || null));
      const popPlaceholder = popTypes.length === 1 ? '分支名，如 login（将加 ' + (TYPE_PREFIX[popTypes[0]] || '') + ' 前缀）' : popTypes.length === 0 ? '分支名，如 login（直接建短期分支）' : '分支名，如 login';
      const popTypeControl = popTypes.length >= 2
        ? h('select', { style: { ...INPUT, flex: '0 0 auto' }, value: popType, disabled: branchBusy, onChange: (e) => { setBranchType(e.target.value); setBranchConfirm(false); } }, popTypes.map((t) => h('option', { key: t, value: t }, t)))
        : popTypes.length === 1
          ? h('button', { type: 'button', title: '当前分支模型固定此分支类型', style: { ...INPUT, flex: '0 0 auto', textAlign: 'left', cursor: 'default' }, onClick: () => {} }, popTypes[0])
          : h('div', { style: { ...INPUT, flex: '0 0 auto', display: 'flex', alignItems: 'center', color: 'var(--dsw-alias-label-secondary)' } }, '短期分支');

      React.useEffect(() => {
        if (!open) return undefined;
        let alive = true;
        // 打开或切换工作区：先把上一工作区的临时提示/待确认清空，再用新数据填充。
        resetTransient();
        (async () => {
          try {
            const r = await getJson('/overview', cwd ? { cwd } : {});
            const dd = (r && (r.data || r)) || {};
            if (!alive) return;
            const st = { ok: true, data: { effectiveModel: dd.effectiveModel || null, repo: !!dd.repo, repoRoot: dd.repoRoot, currentBranch: dd.currentBranch } };
            setInfo(dd);
            setStatus(st);
            setSelectedModel(appliedFrom(dd, st));
            setPopBranches(dd.branches || []);
            setPopUnborn(!!dd.unborn);
            // 小窗打开时已读到最新分支，通知输入框按钮同步刷新，
            // 避免外部 git switch 后小窗已是新分支、按钮仍显示旧分支名。
            bumpBranchRefresh();
          } catch {
            if (alive) { setInfo(null); setStatus(null); setPopBranches([]); setPopUnborn(false); }
          }
        })();
        return () => {
          alive = false;
        };
      }, [open, cwd]);

      // ADR 0017: while open, follow repository changes (SSE/poll wake and
      // cross-surface refresh events) so the popover never stays stale.
      React.useEffect(() => {
        if (!open || !cwd) return undefined;
        let alive = true;
        const un = repoWatchSubscribe(cwd, () => {
          if (!alive) return;
          if (branchBusy || popBranchBusy || busy) { popPendingRefresh.current = true; return; }
          refreshPop();
        });
        return () => { alive = false; un(); };
      }, [open, cwd, busy, branchBusy, popBranchBusy]);
      React.useEffect(() => {
        if (!open || !cwd) return undefined;
        if (branchBusy || popBranchBusy || busy) { popPendingRefresh.current = true; return undefined; }
        popPendingRefresh.current = false;
        refreshPop();
        return undefined;
      }, [popRepoVersion]);

      // Deferred refresh: an event that arrived while a popover operation was
      // running is applied once the operation settles (never dropped).
      React.useEffect(() => {
        if (!open || !cwd) return;
        if (branchBusy || popBranchBusy || busy) return;
        if (popPendingRefresh.current) { popPendingRefresh.current = false; refreshPop(); }
      }, [open, cwd, busy, branchBusy, popBranchBusy]);

      // Clear transient selection/confirm state whenever the window closes, so
      // reopening never shows a stale selection. Anything that needed an explicit
      // confirmation is treated as cancelled when the window goes away.
      React.useEffect(() => {
        if (!open) resetTransient();
      }, [open]);

      React.useEffect(() => {
        if (!open) return undefined;
        const onDown = (ev) => {
          if (popover.anchorEl && popover.anchorEl.contains(ev.target)) return;
          if (boxRef.current && !boxRef.current.contains(ev.target)) setPopover(false);
        };
        const onKey = (ev) => {
          if (ev.key === 'Escape') setPopover(false);
        };
        document.addEventListener('mousedown', onDown, true);
        document.addEventListener('keydown', onKey);
        return () => {
          document.removeEventListener('mousedown', onDown, true);
          document.removeEventListener('keydown', onKey);
        };
      }, [open]);

      if (!open) return null;

      function labelOf(id) {
        const m = MODELS.find((x) => x.id === id);
        return m ? m.label : id;
      }

      async function refreshPop() {
        try {
        const tok = reqPop.next();
          const r = await getJson('/overview', cwd ? { cwd } : {});
          if (reqPop.isStale(tok)) return;
          const dd = (r && (r.data || r)) || {};
          setInfo(dd);
          setStatus({ ok: true, data: { effectiveModel: dd.effectiveModel || null, repo: !!dd.repo, repoRoot: dd.repoRoot, currentBranch: dd.currentBranch } });
          setPopBranches(dd.branches || []);
          setPopUnborn(!!dd.unborn);
          bumpBranchRefresh();
        } catch {}
      }

      async function doApply(convert) {
        if (!cwd || !selectedModel) return;
        const tok = reqPop.next();
        setBusy(true);
        setMsg('');
        try {
          let d = await getJson('/model/apply', { cwd, model: selectedModel, convert: convert ? '1' : '' });
          if (reqPop.isStale(tok)) return;
          if (d && d.ok === false && /not found/i.test(String(d.error || d.message || ''))) {
            d = await getJson('/select', { cwd, model: selectedModel });
            if (reqPop.isStale(tok)) return;
          }
          if (d && d.ok === false) {
            setMsg(d.message || d.error || '应用失败');
          } else {
            setMsg((convert ? '已转换到 ' : '已启用分支模型 ') + labelOf(selectedModel));
            setConfirming(false);
            bumpModelRefresh();
          }
          await refreshPop();
        } catch (e) {
          setMsg(String((e && e.message) || e));
        } finally {
          setBusy(false);
        }
      }

      async function doCreateBranch() {
        if (!cwd || !branchName.trim() || !appliedModel) return;
        const tok = reqPop.next();
        setBranchBusy(true);
        setBranchMsg('');
        try {
          const d = await getJson('/branch/create', {
            cwd,
            model: appliedModel,
            type: popType,
            name: branchName.trim(),
          });
          if (reqPop.isStale(tok)) return;
          const dd = d && (d.data || d);
          if (d && d.ok === false) {
            setBranchMsg(d.message || d.error || '创建失败');
          } else {
            const created = (dd && (dd.created || dd.branch)) || branchName.trim();
            setBranchMsg('已创建 ' + created);
            setBranchName('');
            bumpModelRefresh();
            await refreshPop();
          }
        } catch (e) {
          setBranchMsg(String((e && e.message) || e));
        } finally {
          setBranchBusy(false);
        }
      }

      function onApplyClick() {
        if (!cwd || !selectedModel) return;
        if (appliedModel && selectedModel !== appliedModel) {
          setConfirming(true);
          return;
        }
        doApply(false);
      }

      const repo = info && info.repo;
      const branch = info && info.currentBranch;
      const gitOk = !(info && info.gitAvailable === false);
      const statusText = !cwd
        ? '无可用工作区'
        : !gitOk
          ? '没有找到系统 Git'
          : repo
            ? '当前分支：' + (branch || '（无）')
            : '非 git 仓库';
      const modelText = appliedModel ? labelOf(appliedModel) + '（已启用）' : (info && info.modelChoice === 'disabled' ? '已停用' : (info && info.modelChoice === 'not-now' ? '未应用（上次选了暂不使用）' : '还没选分支模型'));

      const anchor = state.anchor;
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
      const width = 320;
      let left = anchor ? anchor.left : 16;
      left = Math.max(8, Math.min(left, vw - width - 8));
      const posStyle = {
        position: 'fixed',
        left,
        width,
        maxWidth: 'calc(100vw - 16px)',
        bottom: anchor ? Math.max(8, vh - anchor.top + 8) : 120,
        zIndex: 1000,
        pointerEvents: 'auto',
        padding: 12,
        borderRadius: 10,
        border: '1px solid var(--dsw-alias-border-l1)',
        background: 'var(--dsw-alias-bg-layer-2)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
        color: 'var(--dsw-alias-label-primary)',
        fontFamily: 'inherit',
      };
      const row = { display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 12, margin: '4px 0' };
      const lab = { color: 'var(--dsw-alias-label-secondary)', fontWeight: 600 };
      const val = { color: 'var(--dsw-alias-label-primary)', textAlign: 'right', wordBreak: 'break-all' };
      const grid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, margin: '8px 0' };
      const modelBtn = (m) => {
        const applied = appliedModel === m.id;
        return h(
          'button',
          {
            key: m.id,
            type: 'button',
            disabled: busy,
            onClick: () => {
              setSelectedModel(m.id);
              setConfirming(false);
              setMsg('');
            },
            style: modelButtonStyle(m, selectedModel, appliedModel),
          },
          m.label,
          !applied && m.recommended ? h(Badge, { tone: 'brand' }, '推荐') : null
        );
      };

      const confirmBox = confirming
        ? h(
            'div',
            { style: { marginTop: 8, border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, padding: 10, background: 'var(--dsw-alias-bg-layer-2)' } },
            h('div', { style: { fontSize: 13, fontWeight: 600, marginBottom: 6 } }, '确认转换：' + labelOf(appliedModel) + ' → ' + labelOf(selectedModel)),
            h(TipBlock, { tip: CONVERT_TIPS, style: { lineHeight: 1.5, marginTop: 0 } }),
            h(
              'div',
              { style: { display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end' } },
              h('button', { type: 'button', style: BTN, disabled: busy, onClick: () => setConfirming(false) }, '取消'),
              h('button', { type: 'button', className: 'gbs-primary', style: BTN_PRIMARY, disabled: busy, title: tipText(BTN_TIPS.convert), onClick: () => doApply(true) }, '确认转换')
            )
          )
        : null;

      async function doInitRepoPop(withCommit) {
        setBusy(true);
        const tok = reqPop.next();
        setMsg('');
        try {
          const r = await getJson('/repo/init', cwd ? { cwd } : {});
          if (reqPop.isStale(tok)) return;
          const rd = r && (r.data || r);
          if (r && r.ok === false) {
            setMsg(rd && rd.error ? rd.error : '创建失败');
          } else {
            let txt = '已创建 git 仓库';
            if (withCommit) {
              const c = await getJson('/repo/commit', { cwd, message: 'Initial commit' });
              if (reqPop.isStale(tok)) return;
              const cd = c && (c.data || c);
              txt = c && c.ok === false ? '仓库已创建，但提交失败：' + (cd && cd.error ? cd.error : '') : '已创建 git 仓库并完成初始提交';
            }
            setMsg(txt);
            setPopRepoConfirm(false);
            bumpModelRefresh();
            await refreshPop();
          }
        } catch (e) {
          setMsg(String((e && e.message) || e));
        } finally {
          setBusy(false);
        }
      }

      const applyDisabled = busy || !repo || !selectedModel;
      const applyStyle = applyDisabled ? { ...BTN, opacity: 0.5, cursor: 'not-allowed' } : BTN_PRIMARY;

      async function loadPopSwitchPlan(name) {
        setPopSwitchPlan(null);
        const tok = reqPop.next();
        if (!name || !cwd) return;
        try {
          const r = await getJson('/branch/switch-plan', { cwd, branch: name });
          if (reqPop.isStale(tok)) return;
          const rd = r && (r.data || r);
          if (r && r.ok !== false) setPopSwitchPlan(rd && rd.branch ? rd : null);
        } catch (e) {
          setPopSwitchPlan(null);
        }
      }

      async function doPopSwitch(mode) {
        if (!popBranchSel) return;
        const tok = reqPop.next();
        setPopBranchBusy(true);
        setPopBranchMsg('');
        try {
          const r = await getJson('/branch/switch', { cwd, branch: popBranchSel, mode: mode || '' });
          if (reqPop.isStale(tok)) return;
          const rd = r && (r.data || r);
          if (r && r.ok === false) {
            if (rd && rd.code === 'would-overwrite') {
              setPopBranchMsg('切换会覆盖本地改动：' + ((rd.blockers || []).join('、') || '') + '；可改选先提交或先暂存。');
              setPopSwitchPlan({ branch: popBranchSel, blocked: true, blockers: rd.blockers || [] });
              return;
            }
            setPopBranchMsg((rd && rd.error) || '切换失败');
            setPopBranchSel(null);
            return;
          }
          const tail = rd && rd.stashRestored ? '（改动已随暂存恢复）' : rd && rd.carriedChanges ? '（改动随迁移）' : '';
          setPopBranchMsg('已切换到 ' + popBranchSel + tail + (rd && rd.warning ? '；提示：' + rd.warning : ''));
          await refreshPop();
          setPopBranchSel(null);
          setPopSwitchConfirm(false);
          setPopSwitchPlan(null);
        } catch (e) {
          setPopBranchMsg(String((e && e.message) || e));
        } finally {
          setPopBranchBusy(false);
        }
      }

      async function doPopRename() {
        const to = (popRenameVal || '').trim();
        const tok = reqPop.next();
        if (!popBranchSel || !to) return;
        setPopBranchBusy(true);
        setPopBranchMsg('');
        try {
          const r = await getJson('/branch/rename', { cwd, from: popBranchSel, to });
          if (reqPop.isStale(tok)) return;
          const rd = r && (r.data || r);
          if (r && r.ok === false) setPopBranchMsg(rd && rd.error ? rd.error : '重命名失败');
          else {
            setPopBranchMsg('已重命名为 ' + to);
            setPopRenaming(false);
            setPopRenameVal('');
            setPopBranchSel(to);
            await refreshPop();
          }
        } catch (e) {
          setPopBranchMsg(String((e && e.message) || e));
        } finally {
          setPopBranchBusy(false);
        }
      }

      async function doPopDelete(force) {
        if (!popBranchSel) return;
        const tok = reqPop.next();
        setPopBranchBusy(true);
        setPopBranchMsg('');
        try {
          const r = await getJson('/branch/delete', { cwd, branch: popBranchSel, force: force ? '1' : '' });
          if (reqPop.isStale(tok)) return;
          const rd = r && (r.data || r);
          if (r && r.ok === false) {
            if (rd && rd.needConfirm) {
              setPopDelAhead(rd.ahead || 0);
              setPopDeleting(1);
              setPopBranchMsg('该分支有 ' + (rd.ahead || 0) + ' 个未合并提交，确认删除将不可逆。');
            } else setPopBranchMsg(rd && rd.error ? rd.error : '删除失败');
          } else {
            setPopBranchMsg('已删除 ' + popBranchSel);
            setPopDeleting(0);
            setPopDelAhead(0);
            setPopSwitchConfirm(false);
            setPopBranchSel(null);
            await refreshPop();
          }
        } catch (e) {
          setPopBranchMsg(String((e && e.message) || e));
        } finally {
          setPopBranchBusy(false);
        }
      }

      async function doClearModel() {        setBusy(true);
        setMsg('');
        const tok = reqPop.next();
        try {
          const r = await getJson('/model/clear', cwd ? { cwd } : {});
          if (reqPop.isStale(tok)) return;
          const rd = r && (r.data || r);
          if (r && r.ok === false) { setMsg(rd && rd.error ? rd.error : '清除失败'); }
          else {
            setPopClearConfirm(false);
            setSelectedModel(null);
            bumpModelRefresh();
            await refreshPop();
          }
        } catch (e) { setMsg(String((e && e.message) || e)); }
        finally { setBusy(false); }
      }

      return h(
        'div',
        { className: 'gbs-root gbs-popover', ref: boxRef, style: posStyle },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 8 } },
          h('span', { style: { fontSize: 13, fontWeight: 700 } }, 'Git 分支规范'),
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: 6 } },
            h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: busy, onClick: () => { setPopover(false); if (openFullPanelFn) openFullPanelFn(); } }, '打开完整面板'),
            h('button', { type: 'button', onClick: () => setPopover(false), style: { ...BTN, padding: '2px 8px' }, title: '关闭' }, '\u00d7')
          )
        ),
        h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', marginBottom: 8, wordBreak: 'break-all' } }, cwd ? cwd + (info && info.repoRoot && info.repoRoot !== cwd ? ' · 仓库 ' + info.repoRoot : '') : '（无工作区）'),
        h('div', { style: row }, h('span', { style: lab }, '状态'), h('span', { style: val }, busy && !confirming ? '处理中…' : h(LeadLabel, { text: statusText }))),
        h('div', { style: row }, h('span', { style: lab }, '分支模型'), h('span', { style: val }, modelText)),
        !gitOk
          ? h('div', { style: { margin: '4px 0', fontSize: 12, color: 'var(--dsw-alias-state-error-primary)' } },
              h('div', null, h(TipText, { text: '影响：未检测到系统 Git，插件无法管理分支。' })),
              h('div', null, h(LeadLabel, { text: '下一步：安装 Git（git --version 可运行）后重试。' }))
            )
          : null,
        !repo && gitOk
          ? h(
              'div',
              { style: { display: 'flex', justifyContent: 'flex-end', margin: '4px 0' } },
              h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: busy || !cwd, onClick: () => setPopRepoConfirm(true) }, '创建 git 仓库')
            )
          : null,
        popRepoConfirm
          ? h(
              'div',
              { style: { marginTop: 4, padding: 8, border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, background: 'var(--dsw-alias-bg-layer-2)' } },
              h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', marginBottom: 6 } }, '在当前目录初始化 Git 仓库？'),
              h(
                'div',
                { style: { display: 'flex', gap: 6, justifyContent: 'flex-end' } },
                h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: busy, onClick: () => setPopRepoConfirm(false) }, '取消'),
                h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: busy, title: tipText(BTN_TIPS.init), onClick: () => doInitRepoPop(false) }, '仅初始化'),
                h('button', { type: 'button', className: 'gbs-primary', style: { ...BTN_PRIMARY, padding: '3px 10px' }, disabled: busy, title: tipText(BTN_TIPS.init), onClick: () => doInitRepoPop(true) }, '初始化并提交')
              )
            )
          : null,
        fieldCol('分支', h('select', {
          style: { ...INPUT, width: '100%' },
          value: popBranchSel || ((info && info.currentBranch) || ''),
          disabled: popBranchBusy || !repo,
          onChange: (e) => { setPopBranchSel(e.target.value); setPopBranchMsg(''); loadPopSwitchPlan(e.target.value); },
        }, (popBranches.length ? popBranches : (info && info.currentBranch ? [{ name: info.currentBranch, current: true }] : [])).map((b) =>
          h('option', { key: b.name, value: b.name }, b.name + (b.current ? '（当前）' : '') + (b.role === 'longlived' ? ' · 长期' : b.role === 'topic' ? ' · 任务分支' : '') + (b.merged ? ' · 已合并' : ''))
        ))),
        popUnborn ? h('div', { style: { fontSize: 11, color: 'var(--dsw-alias-label-secondary)', margin: '2px 0 0' } }, '（当前仓库尚无提交，尚无实际分支引用）') : null,
        popBranchSel && popBranchSel !== ((info && info.currentBranch) || '')
          ? popSwitchConfirm
            ? h('div', { style: { display: 'flex', gap: 6, justifyContent: 'flex-end', margin: '4px 0', flexWrap: 'wrap' } },
                popSwitchPlan && popSwitchPlan.branch === popBranchSel && popSwitchPlan.blocked
                  ? h('div', { style: { fontSize: 11, color: 'var(--dsw-alias-label-secondary)', width: '100%' } }, '以下文件的本地改动会被覆盖：' + (popSwitchPlan.blockers || []).join('、'))
                  : null,
                h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: popBranchBusy, onClick: () => { setPopSwitchConfirm(false); setPopSwitchPlan(null); } }, '取消'),
                popSwitchPlan && popSwitchPlan.branch === popBranchSel && popSwitchPlan.blocked
                  ? h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: popBranchBusy, onClick: () => doPopSwitch('commit') }, '先提交再切换')
                  : null,
                popSwitchPlan && popSwitchPlan.branch === popBranchSel && popSwitchPlan.blocked
                  ? h('button', { type: 'button', className: 'gbs-primary', style: { ...BTN_PRIMARY, padding: '3px 10px' }, disabled: popBranchBusy, onClick: () => doPopSwitch('stash') }, '暂存并切换')
                  : h('button', { type: 'button', className: 'gbs-primary', style: { ...BTN_PRIMARY, padding: '3px 10px' }, disabled: popBranchBusy, onClick: () => doPopSwitch('') }, '确认切换到 ' + popBranchSel)
              )
            : popRenaming
              ? h('div', { style: { display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end', margin: '2px 0' } },
                  h('input', {
                    style: { ...INPUT, minWidth: 130, padding: '2px 6px' },
                    placeholder: '新分支名',
                    value: popRenameVal,
                    onChange: (e) => setPopRenameVal(e.target.value),
                  }),
                  h('button', { type: 'button', className: 'gbs-primary', style: { ...BTN_PRIMARY, padding: '2px 8px' }, disabled: popBranchBusy || !popRenameVal.trim(), onClick: doPopRename }, '确认'),
                  h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: popBranchBusy, onClick: () => { setPopRenaming(false); setPopRenameVal(''); } }, '取消')
                )
              : popDeleting
                ? h('div', { style: { display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end', margin: '2px 0' } },
                    h('span', { style: { fontSize: 11, color: 'var(--dsw-alias-label-secondary)' } }, '删除' + (popDelAhead ? '（未合并 ' + popDelAhead + ' 个提交，不可逆）' : '') + '？'),
                    h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: popBranchBusy, onClick: () => { setPopDeleting(0); setPopDelAhead(0); setPopBranchMsg(''); } }, '取消'),
                    h('button', { type: 'button', className: 'gbs-primary', style: { ...BTN_DANGER_PRIMARY, padding: '2px 8px' }, disabled: popBranchBusy, title: tipText(BTN_TIPS.deleteConfirm), onClick: () => doPopDelete(!!popDelAhead) }, '确认删除')
                  )
                : h('div', { style: { display: 'flex', gap: 6, justifyContent: 'flex-end', margin: '2px 0', flexWrap: 'wrap' } },
                    h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: popBranchBusy, title: tipText(BTN_TIPS.switch), onClick: () => { setPopSwitchConfirm(true); loadPopSwitchPlan(popBranchSel); } }, '切换'),
                    h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: popBranchBusy, title: tipText(BTN_TIPS.rename), onClick: () => { setPopRenaming(true); setPopRenameVal(popBranchSel); } }, '重命名'),
                    h('button', { type: 'button', style: { ...BTN, padding: '2px 8px' }, disabled: popBranchBusy || popBranchSel === ((info && info.currentBranch) || ''), title: tipText(BTN_TIPS.delete), onClick: () => { setPopDeleting(1); setPopDelAhead(0); setPopBranchMsg(''); } }, '删除')
                  )
          : null,
        popBranchMsg ? h('div', { style: { fontSize: 11, color: 'var(--dsw-alias-label-secondary)', textAlign: 'right' } }, popBranchMsg) : null,
        confirming
          ? confirmBox
          : h(
              'div',
              null,
              h('div', { style: grid }, MODELS.map(modelBtn)),
              selectedModel
                ? h(
                    'div',
                    { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', margin: '2px 0 6px', lineHeight: 1.5 } },
                    h(LeadLabel, { text: (MODELS.find((m) => m.id === selectedModel) || {}).intro || '' }),
                    ' ',
                    h('button', { type: 'button', style: { ...BTN, padding: '0 4px', fontSize: 12 }, onClick: () => { setPopover(false); if (openFullPanelFn) openFullPanelFn(); } }, '看完整介绍')
                  )
                : null,
              h(
                'div',
                { style: { display: 'flex', gap: 8, marginTop: 8, justifyContent: 'flex-end' } },
                appliedModel ? h('button', { type: 'button', style: BTN, disabled: busy, title: tipText(BTN_TIPS.clear), onClick: () => setPopClearConfirm(true) }, '停用分支模型') : null,
                h('button', { type: 'button', className: 'gbs-primary', style: applyStyle, disabled: applyDisabled, title: tipText(BTN_TIPS.apply), onClick: onApplyClick }, '应用')
              ),
              popClearConfirm
                ? h(
                    'div',
                    { style: { marginTop: 8, padding: 8, border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, background: 'var(--dsw-alias-bg-layer-2)' } },
                    h(TipBlock, { tip: BTN_TIPS.clear }),
                    h('div', { style: { display: 'flex', gap: 8, marginTop: 6, justifyContent: 'flex-end' } },
                      h('button', { type: 'button', style: BTN, disabled: busy, onClick: () => setPopClearConfirm(false) }, '取消'),
                      h('button', { type: 'button', className: 'gbs-primary', style: BTN_DANGER_PRIMARY, disabled: busy, title: tipText(BTN_TIPS.clear), onClick: doClearModel }, '确认停用'))
                  )
                : null,
              h(
                'div',
                { style: { marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--dsw-alias-border-l1)' } },
                h('div', { style: { fontSize: 12, fontWeight: 600, marginBottom: 6 } }, '手动新建分支'),
                appliedModel
                  ? h(
                      'div',
                      null,
                      h(
                        'div',
                        { style: { display: 'flex', gap: 6, alignItems: 'flex-end', flexWrap: 'wrap' } },
                        fieldCol('分支类型', popTypeControl, { flex: '0 0 auto' }),
                        fieldCol('分支名', h('input', { style: { ...INPUT, flex: '1 1 auto', minWidth: 0 }, placeholder: popPlaceholder, value: branchName, disabled: branchBusy, onChange: (e) => { setBranchName(e.target.value); setBranchConfirm(false); } }), { flex: '1 1 auto', minWidth: 0 }),
                        fieldCol('操作', h('button', { type: 'button', style: BTN, disabled: branchBusy || !repo || !branchName || !appliedModel, title: tipText(BTN_TIPS.start), onClick: () => setBranchConfirm(true) }, branchBusy ? '处理中…' : '开始'), { flex: '0 0 auto' })
                      ),
                      branchConfirm
                        ? h(
                            'div',
                            { style: { marginTop: 6, padding: 8, border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, background: 'var(--dsw-alias-bg-layer-2)' } },
                            h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } },
                              h(TipLines, { items: [
                                { 功能: '创建并切换到分支 ' + branchPlan(appliedModel, popType, branchName).full + '。' },
                                { 影响: '自 ' + branchPlan(appliedModel, popType, branchName).start + ' 分支分出。' },
                              ] })),
                            h('div', { style: { display: 'flex', gap: 8, marginTop: 6, justifyContent: 'flex-end' } },
                              h('button', { type: 'button', style: BTN, disabled: branchBusy, onClick: () => setBranchConfirm(false) }, '取消'),
                              h('button', { type: 'button', className: 'gbs-primary', style: BTN_PRIMARY, disabled: branchBusy, title: tipText(BTN_TIPS.start), onClick: doCreateBranch }, '确认创建'))
                          )
                        : null
                    )
                  : h('div', { style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } },
                      h(TipLines, { items: [
                        { 功能: '插件将自动建立相关分支。' },
                        { 边界: '需先应用分支模型，方可在此手动新建。' },
                      ] })
                    ),
                branchMsg
                  ? h('div', { style: { marginTop: 6, fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, h(LeadLabel, { text: branchMsg }))
                  : null
              )
            ),
        msg ? h('div', { style: { marginTop: 8, fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, h(LeadLabel, { text: msg })) : null
      );
    }

    // Main-panel page: full-height scroll; Settings section: inline.
    function PanelPage(props) {
      return h(
        'div',
        { style: { height: '100%', overflowY: 'auto', display: 'flex', justifyContent: 'center' } },
        h('div', { style: { width: '100%' } }, h(Panel, { ...props, showBack: true }))
      );
    }
    function PanelSection(props) {
      return h('div', null, h(Panel, { ...props, showBack: false }));
    }

    // Sidebar icon (ownerProps: { size, active }) — the finalized glyph (4B).
    function SidebarIcon(props) {
      const s = props && props.size ? props.size : 18;
      const active = !!(props && props.active);
      return h(
        'span',
        { style: { display: 'block', opacity: active ? 1 : 0.85, lineHeight: 0 } },
        h(BranchIcon, { size: s })
      );
    }

    // DSH adapter layer (client half): the only place that talks to the DSH
    // web runtime interfaces (slots, uiWorkspace, layout, effect).
    function createClientDshAdapter(ctx) {
      return {
        effect(fn) {
          return ctx.effect(fn);
        },
        pickDirectory() {
          const ui = ctx.get('uiWorkspace');
          return ui && typeof ui.pickDirectory === 'function' ? ui.pickDirectory() : Promise.resolve(null);
        },
        selectPanel(id) {
          const layout = ctx.get('layout');
          if (layout && typeof layout.selectPanel === 'function') layout.selectPanel(id);
        },
        slots: {
          inject(name, factory) {
            return ctx.slots.inject(name, factory);
          },
          register(spec, component) {
            return ctx.slots.register(spec, component);
          },
        },
      };
    }

    return {
      inject: ['slots', 'locale'],
      __i18n: { tr, translateOnce, EN_MAP, EN_PATTERNS, activeLang },
      apply(ctx) {
        const dsh = createClientDshAdapter(ctx);
        if (ctx.locale && typeof ctx.locale.register === 'function') {
          dsh.effect(() => ctx.locale.register(I18N_NS, { zh: ZH_MAP, en: EN_DICT }));
        }
        if (ctx.locale && typeof ctx.locale.bind === 'function') localeT = ctx.locale.bind(I18N_NS);
        pickDirectoryFn = () => dsh.pickDirectory();
        // Inject hover / focus styles for the plugin's own buttons.
        dsh.effect(() => {
          if (typeof document === 'undefined') return;
          const el = document.createElement('style');
          el.setAttribute('data-dsh-git-branch-spec', 'hover-focus');
          el.textContent = HOVER_CSS;
          document.head.appendChild(el);
          return () => {
            try {
              el.remove();
            } catch {}
          };
        });
        // Navigation hooks (go through the adapter). Leaving the panel cancels
        // any unconfirmed selection; entering starts from a clean state too.
        returnToConversationFn = () => {
          bumpPanelReset();
          return dsh.selectPanel(null);
        };
        openFullPanelFn = () => {
          bumpPanelReset();
          return dsh.selectPanel('git-branch-spec');
        };

        // Always-on composer entries: the chip (small button) and its popover
        // (small window). These are NOT gated by the entry-location setting —
        // the chip is the in-composer quick entry.
        dsh.slots.inject('conversation.input.left', () =>
          dsh.slots.register(
            {
              name: 'conversation.input.left',
              id: 'git-branch-spec',
              order: 10,
              inject: (sessionId) => ({ sessionId }),
              locale: I18N_NS,
            },
            ComposerChip
          )
        );
        dsh.slots.inject('shell.overlay', () =>
          dsh.slots.register({ name: 'shell.overlay', id: 'git-branch-spec-popover', order: 60, locale: I18N_NS }, QuickPopover)
        );
        // The full management panel is ALWAYS registered so the chip's
        // "打开完整面板" reaches it even when the sidebar icon is hidden
        // (entryLocation = settings).
        dsh.slots.inject('main', () =>
          dsh.slots.register({ name: 'main', key: 'git-branch-spec', locale: I18N_NS }, PanelPage)
        );

        const locDisposers = [];
        function clearLoc() {
          while (locDisposers.length) {
            const d = locDisposers.pop();
            try {
              if (typeof d === 'function') d();
            } catch {}
          }
        }
        function applyLocation(loc) {
          clearLoc();
          // Native side entry: a left-rail icon whose id selects the main panel.
          if (loc === 'both' || loc === 'sidebar') {
            locDisposers.push(
              dsh.slots.inject('sidebar.panellist', () =>
                dsh.slots.register(
                  { name: 'sidebar.panellist', id: 'git-branch-spec', order: 6, locale: I18N_NS, label: () => tr('Git 分支规范') },
                  SidebarIcon
                )
              )
            );
          }
          // Settings page entry.
          if (loc === 'both' || loc === 'settings') {
            locDisposers.push(
              dsh.slots.inject('settings.section', () =>
                dsh.slots.register({ name: 'settings.section', id: 'git-branch-spec', order: 50, locale: I18N_NS, label: () => tr('Git 分支规范') }, PanelSection)
              )
            );
          }
        }
        applyLocationFn = applyLocation;
        applyLocation(store.location);
      },
    };
  },
});
