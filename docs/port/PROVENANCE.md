# Port Provenance

从上游引擎源码移植到本插件的对应关系、改动与用途记录。每次移植/升级上游后更新本表；`core/port-manifest.json` 是机器可读版本，`scripts/check-port-coverage.mjs` 用它做冗余守卫。

## 上游基线（pinned）

| 引擎 | 仓库 | 版本 | commit | SPDX | 本地 crate |
|---|---|---|---|---|---|
| git-flow-next | https://github.com/gittower/git-flow-next | v2.1.0 | `c84f076ac284be94a37504fd0c706d46b6f17e5f` | BSD-2-Clause | `core/crates/gitflow` |
| Git Town | https://github.com/git-town/git-town | v24.2.0 | `dfc1fb6b8583cc4d0df7e1ef785ac1bc9540bd70` | MIT | `core/crates/gittown` |

## 移植规则

1. 只移植「分支模型命令语义与配置」所需模块；不整包直接包含。
2. 功能等价翻译（Go → Rust），非逐字节；不改上游行为语义，除非在「改动」列注明。
3. 每个移植 `.rs` 文件头部标注：上游文件、commit、SPDX、版权、用途。
4. 上游原始源码只在开发期拉取到 `.scratch/vendor-src/`，移植后删除，不随插件分发（杜绝“无用的直接包含”）。
5. 明确排除、不移植的内容必须在下表「排除清单」写明理由。

## 移植对照表（逐模块）

> 状态：`planned` 计划 / `ported` 已移植 / `excluded` 排除。随移植进度填写。

### git-flow-next → `core/crates/gitflow`

| 模块 id | 上游路径 | 本地文件 | 状态 | 改动/说明 |
|---|---|---|---|---|
| config_io | internal/config/ | src/config.rs | planned | `.gitflow` 读写与校验 |
| model | internal/*/branch 相关 | src/model.rs | planned | 长期/短期分支类型与命名规则 |
| git_runner | internal/git/ | src/git_runner.rs | planned | 调系统 git（argv） |
| mergestate | internal/mergestate/ | src/mergestate.rs | planned | finish 期间合并状态 |
| hooks | internal/hooks/ | src/hooks.rs | planned | 生命周期钩子 |
| navigate | internal/navigate/ | src/navigate.rs | planned | 分支定位 |
| worktree | internal/worktree/ | src/worktree.rs | planned | 与 DSH worktrees 桥接 |
| cmd_init | cmd/init*.go | src/commands/init.rs | planned | `init` / `--shared` |
| cmd_config | cmd/config*.go | src/commands/config.rs | planned | 配置读写 |
| cmd_feature | cmd/feature*.go | src/commands/feature.rs | planned | start/finish/list/publish/track/diff/checkout |
| cmd_release | cmd/release*.go | src/commands/release.rs | planned | start/finish/list/publish/track |
| cmd_hotfix | cmd/hotfix*.go | src/commands/hotfix.rs | planned | start/finish/list/publish/track |
| cmd_support | cmd/support*.go | src/commands/support.rs | planned | start/list |

### Git Town → `core/crates/gittown`

| 模块 id | 上游路径 | 本地文件 | 状态 | 改动/说明 |
|---|---|---|---|---|
| config_io | internal/config/ | src/config.rs | planned | `git-town.toml` 读写与校验 |
| model | internal/*/branch 相关 | src/model.rs | planned | 模型/分支类型 |
| lineage | internal/*/branches 相关 | src/lineage.rs | planned | 谱系元数据 `git-town-branch.<b>.parent` |
| git_runner | internal/git/ | src/git_runner.rs | planned | 调系统 git |
| cmd_init | internal/cli/... init | src/commands/init.rs | planned | 写 `git-town.toml` |
| cmd_hack | internal/cli/... hack | src/commands/hack.rs | planned | 从主线开新分支 |
| cmd_append | internal/cli/... append | src/commands/append.rs | planned | 栈式追加子分支 |
| cmd_prepend | internal/cli/... prepend | src/commands/prepend.rs | planned | 栈式插入父分支 |
| cmd_set_parent | internal/cli/... set-parent | src/commands/set_parent.rs | planned | 设置父分支 |
| cmd_switch | internal/cli/... switch | src/commands/switch.rs | planned | 切换到某分支 |
| cmd_sync | internal/cli/... sync | src/commands/sync.rs | planned | 本地段同步（远端段标注需外部 CLI） |
| cmd_ship | internal/cli/... ship | src/commands/ship.rs | planned | 本地段收尾（远端 PR 段需外部） |
| cmd_kill | internal/cli/... kill | src/commands/kill.rs | planned | 删除分支 |
| cmd_prune | internal/cli/... prune | src/commands/prune.rs | planned | 清理已合并分支 |
| cmd_rename | internal/cli/... rename | src/commands/rename.rs | planned | 重命名分支 |
| cmd_offline | internal/cli/... offline | src/commands/offline.rs | planned | 离线开关 |
| cmd_undo | internal/cli/... undo | src/commands/undo.rs | planned | 撤销上一步 |
| cmd_status | internal/cli/... status | src/commands/status.rs | planned | 展示状态 |

## 排除清单（不移植，附理由）

| 内容 | 理由 |
|---|---|
| Git Town `vendor/`（1630 个第三方 Go 文件） | 第三方依赖，与分支模型无关，属无用的直接包含；本插件用少量 Rust crate 替代。 |
| forge 云端 API（GitHub/GitLab/Gitea/Bitbucket 的 PR/评论/合并） | 需外部服务与鉴权，与本插件「本地分支模型管理」目的无关；`sync/ship` 远端段标注需外部 CLI。 |
| TUI / 交互界面 | 本插件用 DSH 面板，无需移植上游交互层。 |
| telemetry / 自更新 / shell 补全 / man / 官网 | 与插件用途无关。 |
| 上游测试夹具中的平台不兼容文件 | 仅用于上游测试，不随本插件分发。 |

> 注：Git Town 主仓 `internal/` 有约 929 个 Go 文件，包含大量 CLI 框架、forge 适配与测试支撑。完整移植其「分支模型语义」需要逐模块甄别，见阶段门禁说明。
