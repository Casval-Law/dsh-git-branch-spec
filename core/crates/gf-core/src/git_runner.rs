//! Thin wrapper over the system `git` binary. Argv arrays only (safe for paths
//! with spaces / unicode); never a shell string.

use std::path::Path;
use std::process::Command;

#[derive(Debug, Clone)]
pub struct GitOutput {
    pub success: bool,
    pub code: i32,
    pub stdout: String,
    pub stderr: String,
}

pub fn run_git(args: &[&str], cwd: &Path) -> std::io::Result<GitOutput> {
    let out = Command::new("git").args(args).current_dir(cwd).output()?;
    Ok(GitOutput {
        success: out.status.success(),
        code: out.status.code().unwrap_or(-1),
        stdout: String::from_utf8_lossy(&out.stdout).into_owned(),
        stderr: String::from_utf8_lossy(&out.stderr).into_owned(),
    })
}

pub fn is_repo(cwd: &Path) -> bool {
    run_git(&["rev-parse", "--is-inside-work-tree"], cwd)
        .map(|o| o.success)
        .unwrap_or(false)
}

pub fn current_branch(cwd: &Path) -> Option<String> {
    run_git(&["rev-parse", "--abbrev-ref", "HEAD"], cwd)
        .ok()
        .filter(|o| o.success)
        .map(|o| o.stdout.trim().to_string())
        .filter(|s| !s.is_empty())
}

pub fn branch_exists(cwd: &Path, name: &str) -> bool {
    run_git(
        &["rev-parse", "--verify", "--quiet", &format!("refs/heads/{name}")],
        cwd,
    )
    .map(|o| o.success)
    .unwrap_or(false)
}

pub fn branch_or_commit_exists(cwd: &Path, refname: &str) -> bool {
    run_git(
        &[
            "rev-parse",
            "--verify",
            "--quiet",
            &format!("{refname}^{{commit}}"),
        ],
        cwd,
    )
    .map(|o| o.success)
    .unwrap_or(false)
}

pub fn list_local_branches(cwd: &Path) -> Vec<String> {
    match run_git(&["branch", "--format=%(refname:short)"], cwd) {
        Ok(o) if o.success => o
            .stdout
            .lines()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect(),
        _ => Vec::new(),
    }
}

pub fn is_dirty(cwd: &Path) -> bool {
    run_git(&["status", "--porcelain"], cwd)
        .map(|o| o.success && !o.stdout.trim().is_empty())
        .unwrap_or(false)
}
