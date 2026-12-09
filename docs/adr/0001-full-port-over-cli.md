# 完整移植两引擎源码，而非仅调用其 CLI

## Context

初版方案是在面板里选模型、后端 shell 调 git-flow-next / Git Town 的 CLI。用户要求改为「拉取所需依赖源码、遵循开源协议做源码移植」，以自包含、可控冗余的方式实现，不把用户预装 Go CLI 作为运行前提。

## Decision

将两引擎与分支模型相关的逻辑移植进本插件（用 Rust 实现），不作为运行前提依赖外部 CLI；CLI 仅保留为可选的 `external` 保真模式。

## Consequences

- 必须保留上游版权与许可证全文（git-flow-next 为 BSD-2-Clause；Git Town 为 MIT），并在文档与代码中声明来源、改动与用途。
- 移植件需维护与上游的对应关系（`docs/port/PROVENANCE.md`），上游升级时同步。
- 翻译保真度以命令矩阵测试对拍保证，而非逐字节照搬。

## Considered Options

- **仅调 CLI**：实现最省，但强依赖预装、无法满足「源码移植」要求、行为受外部版本漂移影响。已否决。
