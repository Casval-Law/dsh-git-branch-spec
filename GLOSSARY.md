# dsh-git-branch-spec

DSH 桌面端的 Git 分支规范插件：一个面板加一个 agent 工具，按所选模型落地配置、体检分支、开分支，并可选地把分支开在独立工作树里。

## Language

**分支模型**:
一套关于长期分支、短期分支类型、命名与合流规则的约定（如 git-flow、GitHub Flow、GitLab Flow、trunk-based）。
_Avoid_: 工作流模板、分支策略模板、分支规范

**主线**:
模型里代表稳定/生产就绪的长期分支（git-flow 的 main、trunk-based 的 trunk）。
_Avoid_: 主分支、master、主干

**规范化配置**:
提交进仓库、随仓库分发的分支模型定义文件（git-flow-next 的 `.gitflow`、Git Town 的 `git-town.toml`）。
_Avoid_: 本地配置、全局配置

**引擎**:
实现某套分支模型命令语义的移植子系统（git-flow-next 或 Git Town）。
_Avoid_: 后端、CLI、工具

**Rust 核心**:
用 Rust 编写、承载引擎逻辑并编译为 sidecar 可执行文件的本插件后端。
_Avoid_: 服务端、引擎进程

**sidecar**:
随插件分发的独立可执行文件，由 Node 桥以 JSON-RPC 调用。
_Avoid_: 子进程插件、helper

**JSON-RPC 桥**:
Node 侧把面板与 agent 工具的请求转发给 sidecar、并回传结构化结果的适配层。
_Avoid_: 中间层、代理

**分支体检**:
按所选模型检查仓库现有分支的命名与结构，输出违规与建议。
_Avoid_: 校验、lint、检查

**谱系**:
栈式分支之间的父子关系记录（Git Town 的 `git-town-branch.<branch>.parent`）。
_Avoid_: 继承、依赖、父分支链

**工作树联动**:
开分支时用 DSH 内置 worktrees 把该分支放进独立工作目录，隔离任务。
_Avoid_: worktree 插件、旁路目录

**移植件**:
从上游引擎源码翻译进本插件、保留其版权与许可声明的代码单元。
_Avoid_: 拷贝、直接包含、vendor

**入口展示位置**:
「Git 分支规范」入口在界面中的呈现位置：两边显示（设置页 + 侧边栏）/ 仅侧边栏 / 仅设置；至少保留一处。
_Avoid_: 入口开关、显示模式、菜单位置

**分支预览**:
选中某分支模型后，展示该模型将创建/影响的长期与临时分支及其前缀、以及会写入的配置，供用户确认。
_Avoid_: 预览清单、分支清单、预览列表

**确认应用**:
用户在阅读模型介绍与分支预览后，显式点击「确认应用」才真正写入仓库配置；选中模型本身不改变仓库。
_Avoid_: 一键应用、立即生效、直接应用
