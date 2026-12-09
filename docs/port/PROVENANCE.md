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

## 本次交付范围（用户选定的「可用竖切」）

本会话交付可安装可用的竖切：**git-flow 核心命令全量可用**（init/config/feature/release/hotfix/support 的 start/finish/list + detect/select/audit）。Git Town 三个模型目前支持**选型与 `git-town.toml` 配置**，命令执行委托外部 `git-town` CLI（未安装则明确报错）。Git Town 命令的深入移植仍为 `planned`。

状态：`planned` 计划 / `ported` 已移植 / `excluded` 排除。

### git-flow-next → `core/crates/gitflow`

| 模块 id | 上游 | 本地文件 | 状态 | 改动/说明 |
|---|---|---|---|---|
| config_io | internal/config/config.go,resolver.go,shared.go | src/config_io.rs | ported | gitflow.* 读写 + 共享 .gitflow |
| model | internal/config/config.go (BranchConfig/DefaultConfig) | src/model.rs | ported | 分支类型与 classic 预设 |
| cmd_init | cmd/init.go | src/commands/init.rs | ported | classic 初始化 + shared + 建 develop |
| cmd_config | cmd/config.go | src/commands/config.rs | ported | 配置查看 |
| cmd_start | cmd/start.go | src/commands/start.rs | ported | feature/release/hotfix/support start |
| cmd_finish | cmd/finish.go | src/commands/finish.rs | ported | 全 topic 类型的 merge/tag/delete |
| cmd_list | cmd/list.go | src/commands/list.rs | ported | 全 topic 类型 |
| mergestate | internal/mergestate/ | src/mergestate.rs | planned | 冲突态持久化 |
| hooks | internal/hooks/ | src/hooks.rs | planned | 生命周期钩子 |
| navigate | internal/navigate/ | src/navigate.rs | planned | 分支定位/cd |
| worktree | internal/worktree/ + worktree 命令 | src/worktree.rs | planned | 工作树（由 DSH worktrees 服务在 Node 侧承担） |

### Git Town → `core/crates/gittown`

| 模块 id | 上游 | 本地文件 | 状态 | 改动/说明 |
|---|---|---|---|---|
| config_io | internal/config/ | src/config_io.rs | ported | git-town.toml 最小写/读 |
| model | internal/... 分支模型 | src/model.rs | ported | 模型 slug |
| lineage | internal/... branches（parent 元数据） | src/lineage.rs | planned | 谱系 |
| cmd_hack/append/prepend/set_parent/switch/sync/ship/kill/prune/rename/offline/undo/status | internal/cli 各命令 | src/commands/*.rs | planned | 命令执行当前委托外部 git-town CLI |

## 排除清单（不移植，附理由）

| 内容 | 理由 |
|---|---|
| Git Town `vendor/`（约 1630 个第三方 Go 文件） | 第三方依赖，与分支模型无关，属无用的直接包含。 |
| forge 云端 API（GitHub/GitLab/Gitea/Bitbucket） | 需外部服务与鉴权，与本插件本地用途无关。 |
| TUI / 交互界面 | 本插件用 DSH 面板。 |
| telemetry / 自更新 / shell 补全 / man / 官网 | 与插件用途无关。 |

> 注：git-flow-next 共约 52 个 Go 文件 / 1.37 万行；Git Town `internal/` 约 929 个 Go 文件。完整字面移植是数周工程，本会话按用户选择交付竖切，其余按 planned 分批推进。
