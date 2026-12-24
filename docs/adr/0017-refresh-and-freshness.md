# ADR 0017：刷新与新鲜度（轮询巡检 + SSE 推送 + 操作响应定向更新）

## Context

- 2026-12 发现合并后输入框 chip 不主动显示目标分支，且完整面板、小窗、chip 三处刷新明显滞后。
- 实测本机该仓库（5 分支）：`GET /overview` 2.2s；6 路并发 6–8s；单次 `git` 进程 110–135ms。`overview` 每分支要 spawn 约 9 次 git（config 2 次 + branchMeta 7 次），并发时进程争抢。
- 前端只依赖 `window focus` / `visibilitychange`、小窗打开、面板自身 `detectAt`；无任何轮询或推送。助手工具与外部终端绕过前端总线，所以合并/切换后 UI 不主动刷新；`refreshNow` 在 `busy` 时直接 return，focus 事件也会被丢弃。

## Decision

1. **后端提速**：`overview` 用一次 `git for-each-ref` 批量取分支名、tip、subject、committerdate；一次 `git config --get-regexp` 批量取父子关系；ahead/behind 用 `git rev-list --count --left-right base...branch`、unmerged 用 `git merge-base --is-ancestor`，同层分支并发，跳过 base 相同/同 tip 的平凡情况。`hasGit` 结果进程内缓存。
2. **状态指纹（repoRev）**：`HEAD` 文本 + `for-each-ref refs/heads` 的 name/objectname + 仓库根路径的 SHA-1 前 20 位。`GET /watch?cwd=` 返回 `{ ok, data: { rev, repo, repoRoot } }`。
3. **SSE 推送**：`GET /events?cwd=` 返回 `text/event-stream`；`plugin/src/watch.js` 的 revision hub 每 1s（仅当有订阅时）对比指纹，变化时推 `event: state\ndata: {cwd, rev}`。工具写操作成功后调用 `hub.notify(cwd)` 立即检查。断开/不支持流时前端自动降级到 `/watch` 轮询（1.5s，仅可见时；隐藏即停止通道/轮询，回到可见立即重建）。
4. **前端三处联动**：`repoWatchSubscribe(cwd, onChange)` 以 cwd 共享一个 watcher；chip 的 effect 依赖新增 `watchTick`；小窗（打开且 cwd 相同）与完整面板（cwd 相同）订阅同一 watcher 后重读。面板`busy` 期间收到变更不再丢弃：记入 `pendingPanelRefresh` / `popPendingRefresh`，操作结束的 finally 里 flush。
5. **操作响应定向更新（乐观更新）**：合并/切换成功响应携带 `current`/`branch`，立即 `optimisticBranch(cwd, branch)` 让 chip 先显示该分支，随后照常 `/overview` 重读对账（真实值覆盖；`optimistic` 与真实值一致后清空）。这不是 ADR 0008 否决的「显示上一次缓存结果」，只使用本次操作返回的权威结果。

## Consequences

- 三处界面在插件内动作后即时反映目标分支；插件外（工具/外部终端/多窗口）变化在 SSE 连通时约 ≤1.1s 内、降级轮询时 ≤2.5s 内自动跟随（可见时）。
- 新增 `plugin/src/watch.js`；`service.repoRev`；`api.js` 路由 `/watch`、`/events`；`client.js` 的 `repoWatch`、`useRepoRefresh/bumpRepoRefresh`、`optimisticBranch`；`tool.js` 写操作后 notify。
- 复杂度代价：前端多一个 watcher 生命周期与 busy 排队；服务端 hub 仅在有订阅时每秒跑 1 次 git（`repoRev`），无常驻守护进程去改仓库。
- 依赖宿主支持 fetch 式路由返回 ReadableStream（DSH 0.3 的 webServer 已验证可在单测中返回 Response）；若不支持，轮询兜底覆盖。

## Considered Options

- 仅加 focus 监听或手动刷新：外部终端在同一窗口不失焦时无法发现，否决。
- 轮询整份 `/overview`：每次 2s 且扩大进程风暴，否决；只轮询指纹并仅在变化时重读。
- 新开 WebSocket 或宿主私有事件：改动面大且依赖宿主版本，先用同源 SSE + 降级。
