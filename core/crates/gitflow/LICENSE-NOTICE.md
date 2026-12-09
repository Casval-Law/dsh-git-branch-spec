# License notice — gitflow crate

本 crate 的代码是从 **git-flow-next**（BSD 2-Clause）移植而来的 Go→Rust 翻译件，用于本插件的 git-flow 分支模型实现。

- 上游：https://github.com/gittower/git-flow-next
- 版本：v2.1.0（commit `c84f076ac284be94a37504fd0c706d46b6f17e5f`）
- SPDX：BSD-2-Clause
- 版权：Copyright (c) 2024, git-flow-next contributors

BSD 2-Clause 要求保留版权声明与许可证全文；完整许可证文本与上游基于 git-flow (AVH Edition) 与 nvie git-flow 的 BSD-2 归属声明，见仓库根 `plugin/THIRD-PARTY-NOTICES.md`。每个移植源文件头部亦标注了具体上游文件、commit 与用途。

移植遵循仓库 `docs/port/PROVENANCE.md`：功能等价翻译、只移植分支模型所需模块、不整包直接包含。
