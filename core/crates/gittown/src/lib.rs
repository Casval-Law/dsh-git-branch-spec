//! Git Town model engine — ported from git-town (MIT).
//!
//! Ported from: https://github.com/git-town/git-town @ v24.2.0
//! commit dfc1fb6b8583cc4d0df7e1ef785ac1bc9540bd70
//! Copyright (c) 2014-2024 the Git Town creators.
//!
//! Local-only port: branch-model commands run on the system `git` with no
//! external `git-town` CLI. Forge/PR operations are out of scope.

use std::path::Path;

use gf_core::git_runner::{current_branch, branch_exists};
use gf_core::outcome::Outcome;
use serde_json::json;

pub mod commands;
pub mod config_io;
pub mod lineage;
pub mod model;

pub const ENGINE_ID: &str = "gittown";
pub const SPDX: &str = "MIT";

pub fn model_ids() -> &'static [&'static str] {
    &["github-flow", "gitlab-flow", "trunk-based"]
}

pub fn main_branch(cwd: &Path) -> String {
    config_io::read(cwd)
        .and_then(|c| c.main)
        .filter(|s| !s.is_empty())
        .or_else(|| {
            if branch_exists(cwd, "main") {
                Some("main".to_string())
            } else if branch_exists(cwd, "master") {
                Some("master".to_string())
            } else {
                None
            }
        })
        .unwrap_or_else(|| "main".to_string())
}

pub fn select(cwd: &Path, model: &str) -> Outcome {
    match config_io::write_model(cwd, model) {
        Ok(()) => Outcome::ok(json!({ "model": model, "configFile": "git-town.toml" })),
        Err(e) => Outcome::err(e),
    }
}

pub fn detect(cwd: &Path) -> serde_json::Value {
    match config_io::read_raw(cwd) {
        Some(raw) => {
            let guess = if raw.contains("production") {
                "gitlab-flow"
            } else {
                "github-flow"
            };
            json!({ "present": true, "guessModel": guess, "main": main_branch(cwd), "offline": config_io::offline(cwd) })
        }
        None => json!({ "present": false }),
    }
}

/// Dispatch a `gittown` command to the ported implementation.
pub fn run_command(cwd: &Path, command: &str, args: &[String]) -> Outcome {
    commands::dispatch(cwd, command, args)
}

pub(crate) fn cur(cwd: &Path) -> Result<String, Outcome> {
    current_branch(cwd).ok_or_else(|| Outcome::err("detached HEAD: check out a branch first"))
}
