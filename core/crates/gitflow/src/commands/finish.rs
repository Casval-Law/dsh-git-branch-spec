//! `git flow <type> finish` — core of git-flow-next `cmd/finish.go` (BSD-2-Clause),
//! reduced to the merge/tag/delete semantics used by the four shipped topic types.

use std::path::Path;

use gf_core::git_runner::{self, run_git};
use gf_core::outcome::Outcome;
use serde_json::json;

use crate::config_io;

fn merge_into(cwd: &Path, target: &str, branch: &str, strategy: &str) -> bool {
    let _ = run_git(&["checkout", target], cwd);
    match strategy {
        "squash" => {
            let ok = run_git(&["merge", "--squash", branch], cwd)
                .map(|o| o.success)
                .unwrap_or(false);
            if !ok {
                return false;
            }
            let msg = format!("Squash merge branch '{branch}'");
            run_git(&["commit", "-m", msg.as_str()], cwd)
                .map(|o| o.success)
                .unwrap_or(false)
        }
        _ => {
            let msg = format!("Merge branch '{branch}'");
            run_git(&["merge", "--no-ff", branch, "-m", msg.as_str()], cwd)
                .map(|o| o.success)
                .unwrap_or(false)
        }
    }
}

pub fn run(cwd: &Path, branch_type: &str, name: &str) -> Outcome {
    let cfg = match config_io::load(cwd) {
        Some(c) => c,
        None => return Outcome::err("git-flow is not initialized; run 'init' first"),
    };
    let b = match cfg.branches.get(branch_type) {
        Some(b) => b.clone(),
        None => return Outcome::err(format!("invalid branch type: {branch_type}")),
    };
    let full = format!("{}{}", b.prefix, name);
    if !git_runner::branch_exists(cwd, &full) {
        return Outcome::err(format!("branch not found: {full}"));
    }
    if git_runner::is_dirty(cwd) {
        return Outcome::err("working tree is not clean; commit or stash first");
    }

    // support branches are long-lived and not merged on finish
    if branch_type == "support" {
        let _ = run_git(&["checkout", b.parent.as_str()], cwd);
        let _ = run_git(&["branch", "-D", full.as_str()], cwd);
        return Outcome::ok(json!({ "finished": full, "deleted": true, "mergedInto": null }));
    }

    let parent = b.parent.clone();
    if !merge_into(cwd, &parent, &full, &b.upstream_strategy) {
        return Outcome::err(format!(
            "failed to merge '{full}' into '{parent}' (conflict?); resolve manually and retry"
        ));
    }

    let mut tag: Option<String> = None;
    if b.tag {
        let t = format!("{}{}", b.tag_prefix, name);
        if run_git(&["tag", t.as_str()], cwd).map(|o| o.success).unwrap_or(false) {
            tag = Some(t);
        }
    }

    // after merging a release/hotfix into main, keep develop in sync
    if parent == "main" {
        if let Some(dev) = cfg.develop_branch() {
            if dev != "main" && git_runner::branch_exists(cwd, &dev) {
                let _ = run_git(&["checkout", dev.as_str()], cwd);
                let msg = format!("Merge main into {dev}");
                let _ = run_git(&["merge", "--no-ff", "main", "-m", msg.as_str()], cwd);
            }
        }
    }

    // back to the parent, then delete the finished topic branch
    let _ = run_git(&["checkout", parent.as_str()], cwd);
    let deleted = if run_git(&["branch", "-d", full.as_str()], cwd)
        .map(|o| o.success)
        .unwrap_or(false)
    {
        true
    } else {
        run_git(&["branch", "-D", full.as_str()], cwd)
            .map(|o| o.success)
            .unwrap_or(false)
    };

    Outcome::ok(json!({
        "finished": full,
        "mergedInto": parent,
        "tag": tag,
        "deleted": deleted
    }))
}
