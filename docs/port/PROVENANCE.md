# Port Provenance

从上游引擎源码移植到本插件的对应关系、改动与用途。每次移植/升级上游后更新；`core/port-manifest.json` 是机器可读版本，`scripts/check-port-coverage.mjs` 做冗余守卫。当前：**ported 13 / planned 5**。

## 上游基线（pinned）
| 引擎 | 仓库 | 版本 | commit | SPDX | crate |
|---|---|---|---|---|---|
| git-flow-next | https://github.com/gittower/git-flow-next | v2.1.0 | `c84f076ac284be94a37504fd0c706d46b6f17e5f` | BSD-2-Clause | `core/crates/gitflow` |
| Git Town | https://github.com/git-town/git-town | v24.2.0 | `dfc1fb6b8583cc4d0df7e1ef785ac1bc9540bd70` | MIT | `core/crates/gittown` |

## 移植规则
1. 只移植「分支模型命令语义与配置」所需模块；不整包直接包含。
2. 功能等价翻译（Go → Rust），非逐字节；不改上游行为语义，除非注明。
3. 每个移植 `.rs` 头部标注上游文件、commit、SPDX、版权、用途。
4. 上游原始源码仅开发期临时拉取，移植后删除，不随插件分发。
5. 排除项必须在「排除清单」写明理由。

## git-flow-next → `core/crates/gitflow`
| 模块 | 本地 | 状态 |
|---|---|---|
| config_io（gitflow.* + .gitflow 共享） | src/config_io.rs | ported |
| model（分支类型 + classic 预置） | src/model.rs | ported |
| cmd_init / cmd_config | src/commands/{init,config}.rs | ported |
| cmd_start / cmd_finish / cmd_list（覆盖 feature/release/hotfix/support） | src/commands/{start,finish,list}.rs | ported |
| mergestate / hooks / navigate / worktree | src/{mergestate,hooks,navigate,worktree}.rs | planned |

## Git Town → `core/crates/gittown`
| 模块 | 本地 | 状态 |
|---|---|---|
| config_io（git-town.toml + offline） | src/config_io.rs | ported |
| model | src/model.rs | ported |
| lineage（`git-town-branch.<b>.parent` 读写 + children） | src/lineage.rs | ported |
| 分支创建：init/hack/append/prepend/set-parent/switch | src/commands/branching.rs | ported |
| 层级：status/kill/rename | src/commands/hierarchy.rs | ported |
| 维护：prune/offline/sync(本地)/ship(本地) | src/commands/maintenance.rs | ported |
| undo（需命令日志） | src/commands/undo.rs | planned |

> Git Town 三模型的**本地命令现已零外部 CLI**（用系统 git 执行）；`sync`/`ship` 仅移植本地段，forge/PR 段不移植。

## 排除清单
| 内容 | 理由 |
|---|---|
| Git Town `vendor/`（约 1630 个第三方 Go 文件） | 第三方依赖，与分支模型无关，属无用的直接包含。 |
| forge 云端 API（GitHub/GitLab/Gitea/Bitbucket PR/API） | 需外部服务与鉴权，与本地用途无关。 |
| TUI / telemetry / 自更新 / shell 补全 / man / 官网 | 与插件用途无关。 |

> 备注：git-flow-next 约 52 个 Go 文件 / 1.37 万行；Git Town internal 约 929 个 Go 文件。以上为按「分支模型命令语义」甄别后的移植范围，非整包照搬。
