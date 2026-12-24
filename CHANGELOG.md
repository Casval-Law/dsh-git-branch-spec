# Changelog

All notable changes to **dsh-git-branch-spec** are documented here.

This file is intended to be generated automatically by
[semantic-release](https://github.com/semantic-release/semantic-release) from
[Conventional Commits](https://www.conventionalcommits.org/) once the project is
published. Until then it is maintained manually.

## [0.1.6] - 2026-12-20

- 修复合并/切换等操作后输入框 chip 未立即显示当前分支的问题：操作成功响应即定向更新 chip，并以真实重读对账。
- 三处界面（完整面板、小窗、chip）统一订阅仓库变化：新增同源 SSE 推送与指纹巡检，SSE 不可用时自动降级为可见性感知轮询；busy 期间排队刷新不再丢弃。
- `/overview` 提速：批量读取引用/配置与并发分支检查，git 子进程与延迟明显下降。

## [0.1.5] - 2026-12-20

- 英文 README 与中文版同步：`README.en.md` 里的 managed hooks / managed checks 等旧说法统一改为白话 commit protection，并补充提交保护的披露边界（确认框说明、自动采纳不自动开启、卸载后不装回、可重新开启）。

## [0.1.4] - 2026-12-20

- 分支模型改为可选：无模型时助手可邀请用户选型，提供「这次先不用」「以后都不用」两个选项；不再强制用户停手或阻止开始任务，偏好记在仓库本地 `.dsh/config/dsh-git-branch-spec/preferences.json`。
- 新增 `git_branch_model` 的 `model-choice` 动作（`not-now` / `disabled` / `reset`）与 `version-policy` 的 `defer: true`；版本规则「暂不设置」被记住，不再每轮追问。
- 「已停用」取代「取消应用」：已停用仓库不再询问、不自动采纳、不介入任务；「暂不使用」仍算未应用。
- 提交保护（原「钩子」）改为白话披露：应用模型时在确认框说明会安装的校验；自动采纳不自动开启，卸载后不装回并提示可重新开启，自动采纳处标注未开启并给「开启提交保护」按钮。
- 同步 GLOSSARY、ADR 0016、README/DETAIL、TESTING 及测试（61 项全过）。

## [0.1.3] - 2026-12-18

- 修复插件详情页的 Markdown 显示：`README.md` 的「** Agent 协同与受管钩子**」星号后多了空格，CommonMark 不识别为加粗、星号原样显示，改为 `**Agent 协同与受管钩子**`；`sync-detail.mjs` 为 `DETAIL.md` / `DETAIL.en.md` 生成纯 Markdown 头（标题、简介、徽章），避开 DSH 详情 `omitHtml` 隐藏 README HTML hero 的问题。
- 修复发布工作流「Verify npm source commit and provenance」误失败：npm publish 成功后 registry 的 0.1.2 元数据传播延迟超过原 24 秒重试窗口，校验脚本误判为失败；`verify-npm-source.mjs` 默认重试窗口改为 180 × 5 秒（约 15 分钟），并记录该等待原因。
- 修复完整面板分支表列错位：`BRANCH_GRID` 六列轨道改 `minmax(0, Xfr)`（原比例不变），文本列 `minWidth:0` + `overflowWrap:anywhere` 自动换行，分支名改 `title` 显示全名不再截断；「领先 / 落后 / 最近」移为每行下方 `gridColumn: 1` 的分支列内辅助行；BranchSpec、UncommittedTable、InfoTable 列轨一并加 `minmax(0)` 下限。

## [0.1.2] - 2026-12-18

- 分支面板说明归位与合并文案修复：清理按钮、二次确认与说明组整体下移到表格下方、「切换」说明之前，补「 清理已合并分支 」说明头并与切换等块对齐；合并区与上方说明组留出 30px 间距，内部状态行下方补「 合并分支 」说明组；合并按钮仅在可合并且有目标时显示「合并到 <目标>」，无目标或不可合并时显示「合并分支」并置灰，状态行不再出现 undefined 并标注「当前分支不可合并。」；小窗打开读到最新分支后同步刷新输入框按钮文案。
- 发布溯源加固：`release.yml` 只由 `v*` 标签 push 触发，在 `plugin` 目录用 OIDC 执行 `npm publish`，发布后运行 `verify-npm-source.mjs` 校验 registry 的 `gitHead`、SLSA provenance 的 `gitCommit`、来源仓库与工作流引用；新增 `check:release` 静态守卫并接入 CI；`plugin/package.json` 补充 `repository.directory`。已核查 npm 上 0.1.1 的 `gitHead`、provenance 与标签提交一致，页面提示属 npm 侧瞬时抓取超时，已发布版本不回写。
- 合并分支说明组标题排版统一：合并区「 合并分支 」说明组外层补用 `BTN_HELP`，标题与底部「 清理已合并分支 」「 切换 」「 重命名 」「 删除 」说明组同为 12px、secondary 颜色、1.7 行高、600 字重，不再继承默认正文字号与主色。

- 版本升级建议：任务完成准备合并时 `merge-status` 返回 `versionAdvice`；首次必须询问用户选择版本规则（严格语义化 / 语义化并始终升级 / 始终只升 patch / 不自动建议），用户批准后保存到仓库本地 `.dsh/config/dsh-git-branch-spec/version-policy.json`，之后按该规则对比目标分支与提交给出建议版本，已升版本不重复建议；新增 `git_branch_model` 的 `version-policy` 动作与双语 skill / prompt 规则。

## [0.1.1] - 2026-12-17

- 新增插件市场截图声明 `plugin/screenshots.json`，包含中英文各三张浅色截图（分支管理、模型选择、输入框小窗），并将截图资源与声明纳入 npm 包。

## [0.1.0] - 2026-12-17

- 0.1.0 里程碑：完成中英双语界面、双语 README 与 DETAIL 文档；英文「分支规范」按语境统一为短名 `Git Branching Spec` 与全称 `Git branching model specification`；同步更新中英文界面截图；版本号升级到 0.1.0。
- Round 5 界面说明文案：面板 / 小窗的说明与警示小字改为「功能 / 影响 / 边界 / 风险」固定分类逐行写（每行≤30 汉字）；确认框预期/风险、空状态、tool hint/risks 与 service needInput hint 同步；新增 GLOSSARY「界面说明文案」、docs/UX.md 规范小节与 TESTING §17。 排版复审补：块头按钮名用 `「 名称 」`（引号内两侧空格）并加粗、块间空行、同类分类词只出现一次并正文对齐。
- Round 5 字重复审：界面说明文案分类词统一 600 字重、正文 400；新增 `TipText` 统一 18 处散手写分类词（审计说明、合并状态、dirty 警示、确认框、小窗），修正截图框出的「功能/边界 600 而影响/风险 400」的字重不一。
- Round 5 字重复审 2（字段标签）：截图框出的「当前路径：」「分支模型：」「分支健康：」等 20 处行首字段标签用 `LeadLabel` 统一 600 字重、正文 400（含 `fmt()` 多行结果、`下一步：` / `接下来：` / `最近：`、动态状态）；字段列 caption 与双行小窗 `状态` / `分支模型` 标签也 600。
- Round 5 运行结果字体排版：`运行结果` 框内 `fmt(result)` 六行改为 `ResultLines` 两列 grid——沿用上方说明文案档位（12px / lineHeight 1.7 / secondary），标签 600、正文 400、gap 6、value 左沿对齐、续行对齐正文；此前 13px/1.6/主色纯文本且值列参差。
- Round 6 整体 UI 评审：详细规则四段改为 `SECTION` 分段小卡（段标题 13/600、段间 12px、表格行 10px/1.6、`BranchSpec` 列宽 13/13/18/40/16），卡片统一 `padding: 20px 22px` 与 16px 卡间距；面板与表格文案去口语化改书面语（模型概览/分支规则/场景选择/涉及分支、`场景：<名称>`、模型 intro 与 `BTN_TIPS`/`CONVERT_TIPS` 全面书面化）。
- Round 6.2 说明块机制修复：新增 `TipLines` 聚合器，条目按 功能/影响/边界/风险 固定顺序合并同类后渲染，同类标签只输出一次；合并摘要（未提交被阻止 / 用户决议暂不提交 / 工作区有改动 三种情形）、确认合并框、模型卡、手动新建分支与初始化确认块全部改由它组装，彻底消除「同一块内连续两行 影响」这类重复分类标签。
- Round 7 自动化有效性修复：`suggestionFromIntent` 支持中文任务提炼分支名（不再因无 ASCII 词而落空）、类型判定改为 hotfix > release > feature > chore > fix 优先级表（紧急修复不再被 feature 抢先）、类型确定但名称待定时给 `medium` 置信度并视为可执行；新增 `scripts/selfcheck.mjs` 一键实跑 detect → modelStatus → task-plan → merge-status；prompt 段与 skill 写入「每轮任务必先 task-plan、完成必 merge-status 并询问合并」的硬规则。
- Round 8 未建仓库空状态修复：当当前目录还不是 Git 仓库时，完整面板不再只显示一张小卡，而是照常渲染页头、插件按钮显示位置、选择仓库、选择分支模型、分支、手动新建分支与运行结果，各卡以空状态说明原因并禁用依赖仓库的操作；分支模型卡仍可浏览四种模型与介绍，「确认应用」置灰并提示需先创建 Git 仓库；初始化入口统一为「创建 git 仓库」按钮加二次确认块，确认块内显示当前路径，不再在小卡上直接暴露「仅初始化 / 初始化并提交」。
- Round 9 切换分支不再报内部错误：切换前先向服务层预检，会被目标分支覆盖的本地改动会在确认块里逐个列出；此时提供「先提交再切换」「暂存并切换」「取消」三条出路，暂存后自动恢复若冲突，会退回干净工作区并把改动原样留在 stash 并给出提示；完整面板、侧边栏快速面板、合并前的切换三处共用同一套预检与选项；git 的英文报错统一翻成中文说明，未提交项拦住合并时也改为可读引导。
- Round 5 合并门槛：未提交项分「未提交」与「用户决议暂不提交」（仓库本地 keep-uncommitted.json 白名单，逐项「纳入暂不提交 / 移出暂不提交」），仅未提交拦合并；未提交表格五列、三线表（标题上方一行空行）；所有「合并到 <目标分支>」先弹二次确认并显示「仓库中的提交情况」。
- Round 4 用户截图复审：模型卡「不选了」改名「取消选择」并在所选即已启用模型时置灰；三键下方新增功能小字；分级补齐模糊/高风险按钮的可见小字与 title 说明，不可逆确认按钮改用警示红；全仓「短命 / 超短」等口语化用词改为「短期 / 短期分支」。
- Round 3.1 回归修复：工作区有未提交改动（dirty）时「合并到 main」按钮仍保留并置灰（busy || dirty），dirty 原因提示不变。
- Round 3 用户截图复审：完整面板识别已启用分支模型（常驻「当前已启用分支模型」、已启用按钮白底＋徽标、默认展开介绍，与小窗对齐）；分支卡操作按钮（切换 / 合并到 main / 重命名 / 删除 / 清理）统一对齐「操作」列右沿；停用模型后刷新分支角色。
- 用户/开发者双视角评审 Round 2：未选模型首屏按选择仓库→选择分支模型→分支（折叠）重排；模型行话白话化并折叠详细规则；统一「分支模型 / 还没选分支模型 / 任务分支」称法；应用后刷新分支表、显示本次新建分支与「回到对话」下一步；新增分支健康摘要与一键清理已合并 topic 分支、分支名下方「领先/落后/最近提交」。
- Initial development: Rust core (ported git-flow; Git Town in progress), DSH web panel with entry-location choice, and newbie-friendly quick start.
- Repository renamed to `dsh-git-branch-spec`; first public release **v0.0.27** on npm and GitHub.
- DSH 0.3.0-rc.2 适配：新增 DSH 适配层（host `plugin/src/dsh-adapter.js`，client `plugin/client.js` 的 `createClientDshAdapter`）；`plugin/package.json` 声明 `engines.dsh` `>=0.3.0-rc.2 <0.4.0`，`engines.node` 升到 `>=24.22.3`；CI 与 release 增加 `scripts/check-dsh-compat.mjs` 版本检查。
- 版本号改为单一来源：`plugin/package.json` 的 `version` 由 `scripts/sync-version.mjs` 同步到根 `package.json`、`plugin/client.js` 的 `VERSION` 与 `CONTRIBUTING.md` 状态行（当前 0.1.0）。
- 极端开场（issue 17）：无 Git 仓库或无系统 git 时，service 在 no-model 之前先返回 `needInput` 的 `not-repo` / `no-git`，面板给出对应阻塞卡；`applyModel` / `initRepo` 加守卫；新增 service 测试。
- 用户友好型分支管理双视角评审首批落地：无模型 `task-plan` 的 `needInput` 增加 `modelChoices` / `next` / `hint` 的主动询问协议并写入 skill 与提示词；`suggestionFromIntent` 置信度按「类型 + 名称」判 high（模糊任务改回 ask）；「取消应用」改名「停用分支模型」；小窗补选中模型的 intro。
- 新增 ADR 0012《DSH 版本适配层与兼容声明》与 GLOSSARY 词条「DSH 适配层」；`JSON-RPC 桥` 释义的「适配层」改为「桥接层」。
