//! `git flow <type> start` — ported from git-flow-next `cmd/start.go` (BSD-2-Clause).

use std::path::Path;

use gf_core::git_runner;
use gf_core::outcome::Outcome;
use serde_json::json;

use crate::config_io;

pub fn run(cwd: &Path, branch_type: &str, name: &str, base: Option<&str>, worktree: bool) -> Outcome {
    let cfg = match config_io::load(cwd) {
        Some(c) => c,
        None => return Outcome::err("git-flow is not initialized; run 'init' first"),
    };
    let b = match cfg.branches.get(branch_type) {
        Some(b) => b.clone(),
        None => return Outcome::err(format!("invalid branch type: {branch_type}")),
    };
    if name.trim().is_empty() {
        return Outcome::err("empty branch name");
    }
    let full = format!("{}{}", b.prefix, name);
    if git_runner::branch_exists(cwd, &full) {
        return Outcome::err(format!("branch already exists: {full}"));
    }
    let start_point = base
        .filter(|s| !s.is_empty())
        .map(|s| s.to_string())
        .or_else(|| {
            if !b.start_point.is_empty() {
                Some(b.start_point.clone())
            } else {
                Some(b.parent.clone())
            }
        })
        .unwrap_or_default();
    if start_point.is_empty() || !git_runner::branch_or_commit_exists(cwd, &start_point) {
        return Outcome::err(format!("start point not found: {start_point}"));
    }

    let created = if worktree {
        // create the branch without checking it out so a worktree can attach later
        git_runner::run_git(&["branch", full.as_str(), start_point.as_str()], cwd)
            .map(|o| o.success)
            .unwrap_or(false)
    } else {
        git_runner::run_git(&["checkout", "-b", full.as_str(), start_point.as_str()], cwd)
            .map(|o| o.success)
            .unwrap_or(false)
    };
    if !created {
        return Outcome::err(format!("failed to create branch '{full}' from '{start_point}'"));
    }
    // record the start point (gitflow.branch.<full>.base)
    let _ = gf_core::gitconfig::set(cwd, &format!("gitflow.branch.{full}.base"), &start_point);

    Outcome::ok(json!({
        "created": full,
        "startPoint": start_point,
        "worktree": worktree
    }))
}
