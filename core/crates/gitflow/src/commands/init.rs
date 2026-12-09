//! `git flow init` — ported from git-flow-next `cmd/init.go` (BSD-2-Clause).

use std::path::Path;

use gf_core::git_runner;
use gf_core::outcome::Outcome;
use serde_json::json;

use crate::config_io;
use crate::model::ModelConfig;

pub fn run(cwd: &Path, shared: bool, create_branches: bool) -> Outcome {
    if !git_runner::is_repo(cwd) {
        return Outcome::err("not a git repository");
    }
    // Start from a clean gitflow section so re-init does not keep stale keys.
    gf_core::gitconfig::remove_section(cwd, "gitflow");

    let cfg = ModelConfig::classic();
    if shared {
        if let Err(e) = config_io::write_shared(cwd, &cfg) {
            return Outcome::err(e);
        }
    } else if let Err(e) = config_io::save(cwd, &cfg) {
        return Outcome::err(e);
    }

    let mut created: Vec<String> = Vec::new();
    if create_branches && git_runner::branch_or_commit_exists(cwd, "main") && !git_runner::branch_exists(cwd, "develop") {
        let _ = git_runner::run_git(&["branch", "develop", "main"], cwd);
        if git_runner::branch_exists(cwd, "develop") {
            created.push("develop".to_string());
        }
    }

    Outcome::ok(json!({
        "initialized": true,
        "shared": shared,
        "createdBranches": created,
        "branches": cfg.branch_names()
    }))
}
