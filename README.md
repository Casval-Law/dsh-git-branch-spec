# dsh-git-branch-spec

[![CI](https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml/badge.svg)](https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/dsh-git-branch-spec.svg)](https://www.npmjs.com/package/dsh-git-branch-spec)

> **Status: v0.0.27.** Published to npm as [`dsh-git-branch-spec`](https://www.npmjs.com/package/dsh-git-branch-spec) and on GitHub. Install from npm or use the bundled local `plugin/` directory.

**dsh-git-branch-spec** is a DeepSeek Harness (DSH) plugin to **select and standardize a Git branch model** — git-flow, GitHub Flow, GitLab Flow, trunk-based — audit branch names, and create branches. The backend is a **Rust sidecar** ported from [git-flow-next](https://github.com/gittower/git-flow-next) and [Git Town](https://github.com/git-town/git-town); the front end is a plain-JS DSH settings panel.

## 快速开始（30 秒）
1. 安装插件（本地）：把本仓库的 `plugin/` 目录作为插件安装（DSH 插件页「添加插件」选择该目录，或 `plugin_manager` 安装）。安装即含预编译核心，**无需** Rust / git-town；只需系统 `git`。
2. 打开任一入口：输入框左侧 **分支规范** 小按键 → 小窗（选择四个分支模型、应用/转换）；或侧边栏导航中的 **Git 分支规范** 图标 → 完整面板；或 **设置 → Git 分支规范**（入口展示位置只管侧边图标与设置页：两边显示 / 仅侧边栏 / 仅设置）。
3. 点「检测」→ 选分支模型并「确认应用」→「开始」手动新建分支。插件会在打开面板/小窗时自动维护：识别/采纳当前模型、修复配置漂移、补建必需的长期分支；应用后助手可在改代码/提交前用 `git_branch_model` 的 `action=ensure-branch` 判断改动落点。模型记录在仓库本地 `.dsh/config/dsh-git-branch-spec/branch-model.json`（不入库）。

也可让助手调用工具 `git_branch_model`（action: detect / select / audit / run）。

## 构建（开发者）
```bash
cargo test --manifest-path core/Cargo.toml   # Rust 命令矩阵测试
node scripts/build-core.mjs                   # 生成 win-x64 sidecar 到 plugin/bin
node scripts/check-port-coverage.mjs          # 冗余/溯源守卫
pnpm --dir plugin pack --dry-run              # 查看 npm 包内容（不发布）
```
仅支持 win-x64；其它平台需在对应平台重编 sidecar。

## 结构
- `core/` — Rust 工作区（gf-core / gitflow / gittown / cli），编译为 sidecar。
- `plugin/` — DSH 插件包（Node 宿主桥 + 手写 `client.js` 面板 + 预编译 `bin/`）。**这是 npm 包。**
- `docs/` — 领域文档、ADR、移植溯源、UX 路线图。

## 许可
本项目自身 MIT。包含从 git-flow-next（BSD-2-Clause）与 Git Town（MIT）移植的代码，完整许可见 [`plugin/THIRD-PARTY-NOTICES.md`](plugin/THIRD-PARTY-NOTICES.md) 与 [`docs/port/PROVENANCE.md`](docs/port/PROVENANCE.md)。
