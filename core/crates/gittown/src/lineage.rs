//! Branch-stack lineage metadata: `git config git-town-branch.<branch>.parent`.
//! Ported in spirit from git-town's parent-tracking (MIT).

use std::path::Path;

use gf_core::gitconfig;

fn key(branch: &str) -> String {
    format!("git-town-branch.{branch}.parent")
}

pub fn get_parent(cwd: &Path, branch: &str) -> Option<String> {
    gitconfig::get(cwd, &key(branch))
}

pub fn set_parent(cwd: &Path, branch: &str, parent: &str) -> Result<(), String> {
    gitconfig::set(cwd, &key(branch), parent)
}

pub fn clear_parent(cwd: &Path, branch: &str) {
    let _ = gitconfig::unset(cwd, &key(branch));
}

pub fn children_of(cwd: &Path, parent: &str) -> Vec<String> {
    gitconfig::get_regexp(cwd, "^git-town-branch\\.")
        .into_iter()
        .filter(|e| e.value == parent)
        .filter_map(|e| {
            e.key
                .strip_prefix("git-town-branch.")
                .and_then(|s| s.strip_suffix(".parent"))
                .map(|s| s.to_string())
        })
        .collect()
}
