# Rust 核心以 sidecar 可执行文件 + JSON-RPC 接入 DSH

## Context

用户要求后端用 Rust（追求最佳性能），而 DSH 插件宿主是 Node/Electron，无法直接在进程内加载 Rust 代码。

## Decision

Rust 编译为独立可执行文件（sidecar），Node 桥用 DSH `subprocess` 以换行分隔 JSON-RPC(stdio) 调用并常驻复用；前端用 TypeScript 打成单个 `client.js`。

## Considered Options

- **napi-rs 原生扩展**：进程内调用延迟最低，但每个 Node/Electron ABI 与平台都要重编，DSH 升级易失效。已否决。
- **WebAssembly**：单产物可移植，但不便于 spawn 系统 git、文件系统与工作树操作。已否决。

## Consequences

- 需随包提供 win-x64 预编译产物；换平台需重编（在 `docs/DETAIL` 说明）。
- 常驻进程需处理请求多路复用、超时与崩溃恢复。
