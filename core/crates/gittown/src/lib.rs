//! Git Town model engine — ported from git-town (MIT).
//!
//! Ported from: https://github.com/git-town/git-town @ v24.2.0
//! commit dfc1fb6b8583cc4d0df7e1ef785ac1bc9540bd70
//! Copyright (c) 2014-2024 the Git Town creators.
//! Translated Go -> Rust for DSH; see plugin/THIRD-PARTY-NOTICES.md and
//! docs/port/PROVENANCE.md. Phase 3: crate skeleton; command modules land in Phase 5.

pub const ENGINE_ID: &str = "gittown";
pub const SPDX: &str = "MIT";

pub fn model_ids() -> &'static [&'static str] {
    &["github-flow", "gitlab-flow", "trunk-based"]
}
