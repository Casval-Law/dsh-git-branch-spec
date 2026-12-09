//! `git flow <type> list` — ported from git-flow-next `cmd/list.go` (BSD-2-Clause).

use std::path::Path;

use gf_core::git_runner;
use gf_core::outcome::Outcome;
use serde_json::json;

use crate::config_io;

pub fn run(cwd: &Path, branch_type: &str) -> Outcome {
    let cfg = match config_io::load(cwd) {
        Some(c) => c,
        None => return Outcome::err("git-flow is not initialized; run 'init' first"),
    };
    let b = match cfg.branches.get(branch_type) {
        Some(b) => b.clone(),
        None => return Outcome::err(format!("invalid branch type: {branch_type}")),
    };
    let prefix = b.prefix;
    let mut names: Vec<String> = Vec::new();
    for br in git_runner::list_local_branches(cwd) {
        if br.starts_with(&prefix) {
            names.push(br[prefix.len()..].to_string());
        }
    }
    names.sort();
    Outcome::ok(json!({ "branchType": branch_type, "branches": names }))
}
