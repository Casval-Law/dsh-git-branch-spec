//! Command-matrix test for the ported Git Town local engine.
//! Runs against throwaway repos under CARGO_TARGET_TMPDIR (writable in tests).

use std::path::{Path, PathBuf};
use std::process::Command;

fn git(dir: &Path, args: &[&str]) {
    let st = Command::new("git").args(args).current_dir(dir).status().expect("git");
    assert!(st.success(), "git {:?} failed", args);
}

fn fresh_repo(tag: &str) -> PathBuf {
    let base = std::env::var("CARGO_TARGET_TMPDIR")
        .map(PathBuf::from)
        .unwrap_or_else(|_| {
            PathBuf::from(env!("CARGO_MANIFEST_DIR"))
                .join("..")
                .join("..")
                .join("target")
                .join("test-repos")
        });
    let dir = base.join(format!("gtown-{}-{}-{}", tag, std::process::id(), std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_nanos()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    git(&dir, &["init", "-b", "main"]);
    git(&dir, &["config", "user.email", "t@example.com"]);
    git(&dir, &["config", "user.name", "tester"]);
    std::fs::write(dir.join("a.txt"), "hello\n").unwrap();
    git(&dir, &["add", "."]);
    git(&dir, &["commit", "-m", "init"]);
    dir
}

#[test]
fn town_init_hack_append_status_kill_rename() {
    let dir = fresh_repo("flow");

    let o = gittown::commands::dispatch(&dir, "init", &["main".to_string()]);
    assert!(o.ok, "init failed: {o:?}");
    assert!(dir.join("git-town.toml").exists());
    git(&dir, &["add", "git-town.toml"]);
    git(&dir, &["commit", "-m", "config"]);

    let o = gittown::commands::dispatch(&dir, "hack", &["feat".to_string()]);
    assert!(o.ok, "hack failed: {o:?}");
    assert!(gf_core::git_runner::branch_exists(&dir, "feat"));

    let o = gittown::commands::dispatch(&dir, "append", &["sub".to_string()]);
    assert!(o.ok, "append failed: {o:?}");
    assert!(gf_core::git_runner::branch_exists(&dir, "sub"));

    let o = gittown::commands::dispatch(&dir, "status", &[]);
    assert!(o.ok, "status failed: {o:?}");
    let s = format!("{o:?}");
    assert!(s.contains("feat") && s.contains("sub"), "status tree should show stack: {s}");

    // ship sub into feat
    let o = gittown::commands::dispatch(&dir, "ship", &[]);
    assert!(o.ok, "ship failed: {o:?}");
    assert!(!gf_core::git_runner::branch_exists(&dir, "sub"));

    // now on feat; rename it
    let o = gittown::commands::dispatch(&dir, "rename", &["feature-x".to_string()]);
    assert!(o.ok, "rename failed: {o:?}");
    assert!(gf_core::git_runner::branch_exists(&dir, "feature-x"));

    let _ = std::fs::remove_dir_all(&dir);
}
