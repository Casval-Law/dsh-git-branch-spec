# Changelog

All notable changes to **dsh-git-branch-spec** are documented here.

This file is intended to be generated automatically by
[semantic-release](https://github.com/semantic-release/semantic-release) from
[Conventional Commits](https://www.conventionalcommits.org/) once the project is
published. Until then it is maintained manually.

## [Unreleased]

- Round 4 用户截图复审：模型卡「不选了」改名「取消选择」并在所选即已启用模型时置灰；三键下方新增功能小字；分级补齐模糊/高风险按钮的可见小字与 title 说明，不可逆确认按钮改用警示红；全仓「短命 / 超短」等口语化用词改为「短期 / 短期分支」。
- Round 3.1 回归修复：工作区有未提交改动（dirty）时「合并到 main」按钮仍保留并置灰（busy || dirty），dirty 原因提示不变。
- Round 3 用户截图复审：完整面板识别已启用分支模型（常驻「当前已启用分支模型」、已启用按钮白底＋徽标、默认展开介绍，与小窗对齐）；分支卡操作按钮（切换 / 合并到 main / 重命名 / 删除 / 清理）统一对齐「操作」列右沿；停用模型后刷新分支角色。
- 用户/开发者双视角评审 Round 2：未选模型首屏按选择仓库→选择分支模型→分支（折叠）重排；模型行话白话化并折叠详细规则；统一「分支模型 / 还没选分支模型 / 任务分支」称法；应用后刷新分支表、显示本次新建分支与「回到对话」下一步；新增分支健康摘要与一键清理已合并 topic 分支、分支名下方「领先/落后/最近提交」。
- Initial development: Rust core (ported git-flow; Git Town in progress), DSH web panel with entry-location choice, and newbie-friendly quick start.
- Repository renamed to `dsh-git-branch-spec`; first public release **v0.0.27** on npm and GitHub.
- DSH 0.3.0-rc.2 适配：新增 DSH 适配层（host `plugin/src/dsh-adapter.js`，client `plugin/client.js` 的 `createClientDshAdapter`）；`plugin/package.json` 声明 `engines.dsh` `>=0.3.0-rc.2 <0.4.0`，`engines.node` 升到 `>=24.22.3`；CI 与 release 增加 `scripts/check-dsh-compat.mjs` 版本检查。
- 版本号改为单一来源：`plugin/package.json` 的 `version` 由 `scripts/sync-version.mjs` 同步到根 `package.json`、`plugin/client.js` 的 `VERSION` 与 `CONTRIBUTING.md` 状态行（当前 0.0.35）。
- 极端开场（issue 17）：无 Git 仓库或无系统 git 时，service 在 no-model 之前先返回 `needInput` 的 `not-repo` / `no-git`，面板给出对应阻塞卡；`applyModel` / `initRepo` 加守卫；新增 service 测试。
- 用户友好型分支管理双视角评审首批落地：无模型 `task-plan` 的 `needInput` 增加 `modelChoices` / `next` / `hint` 的主动询问协议并写入 skill 与提示词；`suggestionFromIntent` 置信度按「类型 + 名称」判 high（模糊任务改回 ask）；「取消应用」改名「停用分支模型」；小窗补选中模型的 intro。
- 新增 ADR 0012《DSH 版本适配层与兼容声明》与 GLOSSARY 词条「DSH 适配层」；`JSON-RPC 桥` 释义的「适配层」改为「桥接层」。
