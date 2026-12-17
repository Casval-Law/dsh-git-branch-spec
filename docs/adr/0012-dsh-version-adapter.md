# DSH 版本适配层与兼容声明

## Context

插件按 DSH 0.2.2-rc.5 的宿主接口开发，`plugin/package.json` 没有 `engines.dsh`，任何 DSH 版本都会加载。DSH 0.3.0-rc.2 相对 0.2.2-rc.5 有大量破坏性变更：Node 最低 24.22.3、`ctx.webServer.register` 新增必需 `auth`、tool registry 重构、client 走 React 19 与 slot 标准 props 等。DSH 在存在 `engines.dsh` 时用它单独决定兼容性（`includePrerelease`）。若 DSH 宿主 API 散落在业务代码里，每次升级都要全仓搜。

## Decision

- **DSH 适配层**：host 侧 `plugin/src/dsh-adapter.js` 的 `createDshAdapter(ctx)` 是唯一接触 DSH 宿主接口的对象（tool/command/web route/skill/prompt 注册、workingDirectory、worktrees、workspaceRegistry、effect）；client 侧 `plugin/client.js` 的 `createClientDshAdapter(ctx)` 收口 `ctx.effect`、`uiWorkspace.pickDirectory`、`layout.selectPanel`、`ctx.slots.inject/register`（`window.__ModuleLoader__` 入口属边界）。业务代码不直接写 `ctx.*`。适配层纯透传，不做版本探测。
- **兼容声明**：`plugin/package.json` 的 `engines.dsh` 写 `>=0.3.0-rc.2 <0.4.0`；仅支持 0.3.0-rc.2 及以上，不保留 0.2.2-rc.5 双轨。`engines.node` 同步 `>=24.22.3`，ci.yml / release.yml 的 node-version 都是 `24.22.3`。
- **版本检查**：`scripts/check-dsh-compat.mjs` 读 `engines.dsh`，拿 GitHub Releases 最新的 `dsh-v*` 标签比对（含 prerelease）；不覆盖就 exit 1。CI 与 release（npm publish 前）都跑；有 GITHUB_TOKEN 走 GitHub API，否则回退 releases.atom。
- **版本号单一来源**：`plugin/package.json` 的 `version` 是唯一来源，`scripts/sync-version.mjs` 同步根 `package.json`、`plugin/client.js` 的 `VERSION` 与 `CONTRIBUTING.md` 状态行，`--check` 防漂移。

## Considered Options

- **不建适配层、直接改散落调用点**：下次升级仍要满仓找 DSH API。否决。
- **同时兼容 0.2.2-rc.5 与 0.3.0-rc.2（双轨）**：两套分支判断，维护与测试成本翻倍。否决。
- **只写文档、不声明 `engines.dsh`**：DSH 对任何版本都放行，装错版本才发现坏。否决。
- **只在 release 检查**：合并前就发现更早；选 CI 与 release 都跑。

## Consequences

- DSH 升级只改适配层；`engines.dsh` 阻止不兼容版本被加载。
- 0.3.0-rc.2 以下用户无法再装本插件（由 DSH 的版本判定给出拒绝）。
- 新增两个无第三方依赖的 Node 脚本 + 一份 node:test 自测；CI 与 release 各加一步。
- 版本号只改一处的约定取代原来三处手改的口头约定。
