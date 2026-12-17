# UI 状态生命周期与工作区契约

## Context

出现过一类问题：在 A 工作区切换分支后产生的提示，切到 B 工作区（甚至不是 git 仓库）仍然显示；面板/小窗还能继续展示上一个工作区的数据。根因不是某一句文案，而是三个结构性缺口：

1. **工作区来源不是响应式的**：`workspaceCwd` 依赖 `lastKnownCwd`（普通变量，改它不触发重渲染）；而面板作为 main 视图激活时，会话的 `retainedBy.mainView` 为 0，`currentCwd` 恒为 `undefined`，等于长期靠兜底值。
2. **瞬时状态没有统一重置**：40 个面板状态 + 29 个小窗状态靠手工逐处清理，必然遗漏（已证实漏掉 `branchMsgP`、`modelNote`、`popBranchMsg`、`popBranchSel`、`popGuard` 等）。
3. **异步响应没有序列校验**：`detectAt / load* / refreshPop / 各 doXxx` 在 `await` 后直接写状态，慢的旧请求会覆盖新工作区的数据。

## Decision

- **活动工作区单一来源**：由当前挂载的 composer chip 发布 `activeWorkspace {sessionId, cwd}`（卸载时保留 cwd 作为「上次已知」，以便面板紧接着打开时仍跟随正确目录）；面板订阅它，取值顺序 `activeWorkspace.cwd → 绑定会话 cwd → props.cwd → lastKnownCwd`。面板不再依赖会话保留位。
- **瞬时状态清单 + 单一重置入口**：每个组件声明 `TRANSIENT_STATES` / `NON_TRANSIENT_STATES`，只由一个 `resetTransient()` 重置；在「工作区变化 / 卸载 / panelReset 信号 / 小窗关闭」四处调用。视图偏好（`branchShowAll`、`showRaw`）与已生效数据（`result`、`branchList`、`appliedModel`、`overrides`）明确不重置。
- **异步序列令牌**：`useRequestSeq()` 提供 `next()/isStale(tok)`；所有 `await getJson(...)` 之后写状态的函数必须先校验令牌，过期响应直接丢弃。`detectAt` 另外不覆盖用户手选的模型（`userPickedModelRef`）。
- **小窗绑定会话**：composer chip 的 `sessionId` 变化时，若小窗仍绑定旧会话则关闭，避免跨会话显示旧仓库。

## Consequences

- 新状态若忘记登记/重置、新异步函数若忘记加令牌，CI 会失败（`check-ui-state` / `check-async-stale`），不再依赖人肉记忆。
- 「关闭即取消」的语义扩展到「切工作区即取消」：未确认的选择不会跨工作区存活。
- 代价是组件内多了一份状态清单需要维护；这是用显式契约换可验证性。

## Considered Options

- **逐处打补丁**：已证明会漏，且每加一个状态就新增一个坑。否决。
- **只在渲染处加条件隐藏**（如非 git 仓库时不显示提示）：遮盖症状、状态仍然脏，用户明确指出不可接受。否决。
- **引入全局状态管理库**：为单文件无依赖的插件引入运行时依赖，成本过高；用两个 store + 清单足够。否决。
