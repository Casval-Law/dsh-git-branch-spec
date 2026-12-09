//! Hierarchy commands — ported from git-town (MIT): status / kill / rename.

use std::path::Path;

use gf_core::git_runner;
use gf_core::outcome::Outcome;
use serde_json::json;

use crate::{cur, lineage, main_branch};

fn walk(cwd: &Path, node: &str, depth: usize, current: &Option<String>, lines: &mut Vec<String>) {
    let indent = "  ".repeat(depth);
    let mark = if current.as_deref() == Some(node) { "  *" } else { "" };
    lines.push(format!("{indent}{node}{mark}"));
    let mut kids = lineage::children_of(cwd, node);
    kids.sort();
    for child in kids {
        walk(cwd, &child, depth + 1, current, lines);
    }
}

pub fn status(cwd: &Path, _args: &[String]) -> Outcome {
    let main = main_branch(cwd);
    let current = git_runner::current_branch(cwd);
    let mut lines = Vec::new();
    walk(cwd, &main, 0, &current, &mut lines);
    let text = lines.join("\n");
    Outcome::ok(json!({ "main": main, "current": current, "tree": lines, "text": text }))
}

pub fn kill(cwd: &Path, args: &[String]) -> Outcome {
    let name = args
        .get(0)
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .or_else(|| git_runner::current_branch(cwd));
    let name = match name {
        Some(n) => n,
        None => return Outcome::err("no branch specified"),
    };
    if !git_runner::branch_exists(cwd, &name) {
        return Outcome::err(format!("branch not found: {name}"));
    }
    let parent = lineage::get_parent(cwd, &name).unwrap_or_else(|| main_branch(cwd));
    if name == parent {
        return Outcome::err("cannot kill the main branch");
    }
    let children = lineage::children_of(cwd, &name);
    let _ = git_runner::run_git(&["checkout", parent.as_str()], cwd);
    let ok = git_runner::run_git(&["branch", "-D", name.as_str()], cwd)
        .map(|o| o.success)
        .unwrap_or(false);
    if !ok {
        return Outcome::err(format!("failed to delete '{name}'"));
    }
    for ch in &children {
        let _ = lineage::set_parent(cwd, ch, &parent);
    }
    lineage::clear_parent(cwd, &name);
    Outcome::ok(json!({ "killed": name, "reparentedTo": parent, "children": children }))
}

pub fn rename(cwd: &Path, args: &[String]) -> Outcome {
    let new_name = match args.get(0).map(|s| s.trim().to_string()).filter(|s| !s.is_empty()) {
        Some(n) => n,
        None => return Outcome::err("missing new branch name"),
    };
    let current = match cur(cwd) {
        Ok(c) => c,
        Err(o) => return o,
    };
    if git_runner::branch_exists(cwd, &new_name) {
        return Outcome::err(format!("branch already exists: {new_name}"));
    }
    let ok = git_runner::run_git(&["branch", "-m", new_name.as_str()], cwd)
        .map(|o| o.success)
        .unwrap_or(false);
    if !ok {
        return Outcome::err("failed to rename branch");
    }
    if let Some(parent) = lineage::get_parent(cwd, &current) {
        let _ = lineage::set_parent(cwd, &new_name, &parent);
    }
    lineage::clear_parent(cwd, &current);
    for ch in lineage::children_of(cwd, &current) {
        let _ = lineage::set_parent(cwd, &ch, &new_name);
    }
    Outcome::ok(json!({ "renamed": current, "to": new_name }))
}
