//! Branch creation commands — ported from git-town (MIT): init/hack/append/
//! prepend/set-parent/switch. Local-only, runs on the system `git`.

use std::path::Path;

use gf_core::git_runner;
use gf_core::outcome::Outcome;
use serde_json::json;

use crate::{config_io, cur, lineage, main_branch};

fn arg(args: &[String], i: usize) -> Option<String> {
    args.get(i).map(|s| s.trim().to_string()).filter(|s| !s.is_empty())
}

pub fn init(cwd: &Path, args: &[String]) -> Outcome {
    let main = arg(args, 0)
        .or_else(|| git_runner::current_branch(cwd))
        .unwrap_or_else(|| "main".to_string());
    match config_io::write_main(cwd, &main) {
        Ok(()) => Outcome::ok(json!({ "initialized": true, "main": main, "configFile": "git-town.toml" })),
        Err(e) => Outcome::err(e),
    }
}

pub fn hack(cwd: &Path, args: &[String]) -> Outcome {
    let name = match arg(args, 0) {
        Some(n) => n,
        None => return Outcome::err("missing branch name"),
    };
    let main = main_branch(cwd);
    if git_runner::branch_exists(cwd, &name) {
        return Outcome::err(format!("branch already exists: {name}"));
    }
    if !git_runner::branch_or_commit_exists(cwd, &main) {
        return Outcome::err(format!("main branch not found: {main}"));
    }
    let ok = git_runner::run_git(&["checkout", "-b", name.as_str(), main.as_str()], cwd)
        .map(|o| o.success)
        .unwrap_or(false);
    if !ok {
        return Outcome::err(format!("failed to create branch '{name}' from '{main}'"));
    }
    let _ = lineage::set_parent(cwd, &name, &main);
    Outcome::ok(json!({ "branch": name, "parent": main }))
}

pub fn append(cwd: &Path, args: &[String]) -> Outcome {
    let name = match arg(args, 0) {
        Some(n) => n,
        None => return Outcome::err("missing branch name"),
    };
    let current = match cur(cwd) {
        Ok(c) => c,
        Err(o) => return o,
    };
    if git_runner::branch_exists(cwd, &name) {
        return Outcome::err(format!("branch already exists: {name}"));
    }
    let ok = git_runner::run_git(&["checkout", "-b", name.as_str(), current.as_str()], cwd)
        .map(|o| o.success)
        .unwrap_or(false);
    if !ok {
        return Outcome::err(format!("failed to create branch '{name}' from '{current}'"));
    }
    let _ = lineage::set_parent(cwd, &name, &current);
    Outcome::ok(json!({ "branch": name, "parent": current }))
}

pub fn prepend(cwd: &Path, args: &[String]) -> Outcome {
    let name = match arg(args, 0) {
        Some(n) => n,
        None => return Outcome::err("missing branch name"),
    };
    let current = match cur(cwd) {
        Ok(c) => c,
        Err(o) => return o,
    };
    let old_parent = lineage::get_parent(cwd, &current).unwrap_or_else(|| main_branch(cwd));
    let ok = git_runner::run_git(&["checkout", "-b", name.as_str(), old_parent.as_str()], cwd)
        .map(|o| o.success)
        .unwrap_or(false);
    if !ok {
        return Outcome::err(format!("failed to create branch '{name}' from '{old_parent}'"));
    }
    let _ = lineage::set_parent(cwd, &name, &old_parent);
    let _ = lineage::set_parent(cwd, &current, &name);
    let _ = git_runner::run_git(&["checkout", current.as_str()], cwd);
    Outcome::ok(json!({ "branch": name, "child": current, "parent": old_parent }))
}

pub fn set_parent(cwd: &Path, args: &[String]) -> Outcome {
    let parent = match arg(args, 0) {
        Some(p) => p,
        None => return Outcome::err("missing parent branch"),
    };
    let current = match cur(cwd) {
        Ok(c) => c,
        Err(o) => return o,
    };
    if !git_runner::branch_exists(cwd, &parent) {
        return Outcome::err(format!("parent branch not found: {parent}"));
    }
    if current == parent {
        return Outcome::err("a branch cannot be its own parent");
    }
    match lineage::set_parent(cwd, &current, &parent) {
        Ok(()) => Outcome::ok(json!({ "branch": current, "parent": parent })),
        Err(e) => Outcome::err(e),
    }
}

pub fn switch(cwd: &Path, args: &[String]) -> Outcome {
    let name = match arg(args, 0) {
        Some(n) => n,
        None => return Outcome::err("missing branch name"),
    };
    if !git_runner::branch_exists(cwd, &name) {
        return Outcome::err(format!("branch not found: {name}"));
    }
    let ok = git_runner::run_git(&["checkout", name.as_str()], cwd)
        .map(|o| o.success)
        .unwrap_or(false);
    if ok {
        Outcome::ok(json!({ "switchedTo": name }))
    } else {
        Outcome::err(format!("failed to switch to '{name}'"))
    }
}
