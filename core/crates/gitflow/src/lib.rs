//! git-flow model engine — ported from git-flow-next (BSD-2-Clause).
//!
//! Ported from: https://github.com/gittower/git-flow-next @ v2.1.0
//! commit c84f076ac284be94a37504fd0c706d46b6f17e5f
//! Copyright (c) 2024, git-flow-next contributors.
//! Translated Go -> Rust for DSH; see plugin/THIRD-PARTY-NOTICES.md and
//! docs/port/PROVENANCE.md.

pub mod commands;
pub mod config_io;
pub mod model;

pub const ENGINE_ID: &str = "gitflow";
pub const SPDX: &str = "BSD-2-Clause";

pub fn model_ids() -> &'static [&'static str] {
    &["git-flow"]
}
