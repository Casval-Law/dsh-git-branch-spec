# dsh-git-flow-manage

DSH 桌面端的 Git 分支模型选型与规范化管理插件（Rust 核心 + TypeScript 面板）。

- **后端**：Rust（`core/`，移植 git-flow-next 与 Git Town 的分支模型逻辑），编译为 sidecar 可执行文件。
- **前端**：TypeScript 面板（`plugin/client-src/` → `plugin/client.js`）。
- **桥**：Node（`plugin/src/`）以 JSON-RPC 调 sidecar，并联动 DSH 内置 `worktrees` 服务。
- **依赖来源与许可**：见 [plugin/THIRD-PARTY-NOTICES.md](./plugin/THIRD-PARTY-NOTICES.md) 与 [docs/port/PROVENANCE.md](./docs/port/PROVENANCE.md)。

## 开发

构建与安装步骤在后续阶段补充。占位：

- 构建 Rust 核心：`node scripts/build-core.mjs`
- 构建前端：`node scripts/build-client.mjs`
- 安装到 DSH：插件页「添加插件」选择本仓库 `plugin/` 目录。
