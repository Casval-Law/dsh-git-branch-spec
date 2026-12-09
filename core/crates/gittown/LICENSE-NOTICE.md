# License notice — gittown crate

本 crate 的代码是从 **Git Town**（MIT）移植而来的 Go→Rust 翻译件，用于本插件的 GitHub Flow / GitLab Flow / trunk-based 及栈式分支实现。

- 上游：https://github.com/git-town/git-town
- 版本：v24.2.0（commit `dfc1fb6b8583cc4d0df7e1ef785ac1bc9540bd70`）
- SPDX：MIT
- 版权：Copyright (c) 2014-2024 the Git Town creators

MIT 要求在所有副本或实质部分中保留版权声明与许可声明；完整许可证文本见仓库根 `plugin/THIRD-PARTY-NOTICES.md`。每个移植源文件头部亦标注了具体上游文件、commit 与用途。

移植遵循仓库 `docs/port/PROVENANCE.md`：功能等价翻译、只移植分支模型所需模块、不整包直接包含（不移植 `vendor/` 下第三方 Go 依赖、forge 云端 API、TUI、telemetry 等）。
