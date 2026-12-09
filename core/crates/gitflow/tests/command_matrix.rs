//! Command-matrix test for the ported git-flow core.
//! Creates a throwaway git repo and exercises init / start / list / finish.

use std::path::{Path, PathBuf};
use std::process::Command;

fn git(dir: &Path, args: &[&str]) {
    let st = Command::new("git")
        .args(args)
        .current_dir(dir)
        .status()
        .expect("run git");
    assert!(st.success(), "git {:?} failed", args);
}

fn fresh_repo(tag: &str) -> PathBuf {
    // Keep throwaway repos inside the workspace target dir (writable under the sandbox).
    let base = std::env::var("CARGO_TARGET_TMPDIR")
        .map(PathBuf::from)
        .unwrap_or_else(|_| {
            PathBuf::from(env!("CARGO_MANIFEST_DIR"))
                .join("..")
                .join("..")
                .join("target")
                .join("test-repos")
        });
    let dir = base.join(format!(
        "{}-{}-{}",
        tag,
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_nanos()
    ));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).expect("create test repo dir");
    git(&dir, &["init", "-b", "main"]);
    git(&dir, &["config", "user.email", "t@example.com"]);
    git(&dir, &["config", "user.name", "tester"]);
    std::fs::write(dir.join("a.txt"), "hello\n").unwrap();
    git(&dir, &["add", "."]);
    git(&dir, &["commit", "-m", "init"]);
    dir
}

#[test]
fn gitflow_init_start_finish_feature() {
    let dir = fresh_repo("feature");

    let o = gitflow::commands::init::run(&dir, false, true);
    assert!(o.ok, "init failed: {o:?}");

    // develop branch should have been created
    assert!(gf_core::git_runner::branch_exists(&dir, "develop"));

    let cfg = gitflow::config_io::load(&dir).expect("config loaded");
    assert!(cfg.branches.contains_key("feature"));
    assert_eq!(cfg.branches["feature"].prefix, "feature/");

    let o = gitflow::commands::start::run(&dir, "feature", "login", None, false);
    assert!(o.ok, "start failed: {o:?}");
    assert!(gf_core::git_runner::branch_exists(&dir, "feature/login"));

    let o = gitflow::commands::list::run(&dir, "feature");
    assert!(o.ok, "list failed: {o:?}");
    let s = format!("{o:?}");
    assert!(s.contains("login"), "list should contain login: {s}");

    let o = gitflow::commands::finish::run(&dir, "feature", "login");
    assert!(o.ok, "finish failed: {o:?}");
    assert!(!gf_core::git_runner::branch_exists(&dir, "feature/login"));

    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn gitflow_release_finish_tags_and_merges() {
    let dir = fresh_repo("release");
    let o = gitflow::commands::init::run(&dir, false, true);
    assert!(o.ok, "init failed: {o:?}");

    // add a commit on develop so release has content, then start a release
    git(&dir, &["checkout", "develop"]);
    std::fs::write(dir.join("b.txt"), "x\n").unwrap();
    git(&dir, &["add", "."]);
    git(&dir, &["commit", "-m", "work"]);

    let o = gitflow::commands::start::run(&dir, "release", "1.0.0", None, false);
    assert!(o.ok, "release start failed: {o:?}");

    let o = gitflow::commands::finish::run(&dir, "release", "1.0.0");
    assert!(o.ok, "release finish failed: {o:?}");
    // tag created
    let tags = Command::new("git")
        .args(["tag"])
        .current_dir(&dir)
        .output()
        .unwrap();
    let tagout = String::from_utf8_lossy(&tags.stdout);
    assert!(tagout.contains("1.0.0"), "expected tag 1.0.0, got {tagout}");

    let _ = std::fs::remove_dir_all(&dir);
}
