# dsh-git-branch-spec

DSH 桌面端插件：按 git-flow-next / Git Town 的分支模型做选型与规范化管理（「Git 分支规范」）。Rust 核心（sidecar）+ Node 桥 + 纯 JS 面板。详见 [README.md](./README.md) 与 [docs/adr/](./docs/adr/)。

## Agent skills

### Issue tracker

Issues and specs live as markdown files under `.scratch/<feature-slug>/`. See [docs/agents/issue-tracker.md](./docs/agents/issue-tracker.md).

### Domain docs

Single-context: one `GLOSSARY.md` at the repo root plus `docs/adr/`. See [docs/agents/domain.md](./docs/agents/domain.md).
