//! Maintenance commands — ported from git-town (MIT): prune / offline /
//! sync (local) / ship (local). Forge/PR steps are out of scope.

use std::path::Path;

use gf_core::git_runner;
use gf_core::outcome::Outcome;
use serde_json::json;

use crate::{config_io, cur, lineage, main_branch};

fn truthy(v: &str) -> bool {
    matches!(v.trim().to_ascii_lowercase().as_str(), "on" | "true" | "1" | "yes")
}

pub fn prune(cwd: &Path, _args: &[String]) -> Outcome {
    let main = main_branch(cwd);
    let merged = match git_runner::run_git(&["branch", "--merged", main.as_str(), "--format=%(refname:short)"], cwd) {
        Ok(o) if o.success => o.stdout,
        _ => return Outcome::err("failed to list merged branches"),
    };
    let mut removed = Vec::new();
    for name in merged.lines().map(|s| s.trim().to_string()).filter(|s| !s.is_empty()) {
        if name == main || name == "develop" || name == "production" || name == "staging" {
            continue;
        }
        if git_runner::run_git(&["branch", "-d", name.as_str()], cwd)
            .map(|o| o.success)
            .unwrap_or(false)
        {
            removed.push(name);
        }
    }
    Outcome::ok(json!({ "pruned": removed, "main": main }))
}

pub fn offline(cwd: &Path, args: &[String]) -> Outcome {
    let on = args
        .get(0)
        .map(|s| truthy(s))
        .unwrap_or(true);
    match config_io::set_offline(cwd, on) {
        Ok(()) => Outcome::ok(json!({ "offline": on })),
        Err(e) => Outcome::err(e),
    }
}

pub fn sync(cwd: &Path, _args: &[String]) -> Outcome {
    // Best-effort fetch (non-fatal if no remote).
    let _ = git_runner::run_git(&["fetch", "--all", "--prune"], cwd);
    let current = match cur(cwd) {
        Ok(c) => c,
        Err(o) => return o,
    };
    let parent = match lineage::get_parent(cwd, &current) {
        Some(p) => p,
        None => return Outcome::ok(json!({ "branch": current, "skipped": "no parent to sync from" })),
    };
    if !git_runner::branch_or_commit_exists(cwd, &parent) {
        return Outcome::err(format!("parent branch not found: {parent}"));
    }
    let ok = git_runner::run_git(&["merge", "--no-edit", parent.as_str()], cwd)
        .map(|o| o.success)
        .unwrap_or(false);
    if !ok {
        return Outcome::err(format!("merge of '{parent}' into '{current}' failed (conflict?)"));
    }
    Outcome::ok(json!({ "branch": current, "mergedFrom": parent }))
}

pub fn ship(cwd: &Path, _args: &[String]) -> Outcome {
    let current = match cur(cwd) {
        Ok(c) => c,
        Err(o) => return o,
    };
    let parent = lineage::get_parent(cwd, &current).unwrap_or_else(|| main_branch(cwd));
    if current == parent {
        return Outcome::err("cannot ship the main branch");
    }
    if git_runner::is_dirty(cwd) {
        return Outcome::err("working tree is not clean; commit or stash first");
    }
    let children = lineage::children_of(cwd, &current);
    let _ = git_runner::run_git(&["checkout", parent.as_str()], cwd);
    let msg = format!("Ship branch '{current}'");
    let ok = git_runner::run_git(&["merge", "--no-ff", current.as_str(), "-m", msg.as_str()], cwd)
        .map(|o| o.success)
        .unwrap_or(false);
    if !ok {
        return Outcome::err(format!("failed to merge '{current}' into '{parent}' (conflict?)"));
    }
    let _ = git_runner::run_git(&["branch", "-d", current.as_str()], cwd);
    for ch in &children {
        let _ = lineage::set_parent(cwd, ch, &parent);
    }
    lineage::clear_parent(cwd, &current);
    Outcome::ok(json!({ "shipped": current, "into": parent, "children": children }))
}
