//! Git Town model engine facade — ported from git-town (MIT).
//!
//! Ported from: https://github.com/git-town/git-town @ v24.2.0
//! commit dfc1fb6b8583cc4d0df7e1ef785ac1bc9540bd70
//! Copyright (c) 2014-2024 the Git Town creators.
//!
//! Vertical slice: model selection writes a `git-town.toml`; running Git Town
//! commands delegates to the external `git-town` CLI when present, otherwise
//! returns an explicit "install the CLI" status. Deeper command porting is
//! tracked as `planned` in docs/port/PROVENANCE.md.

use std::path::Path;

use gf_core::outcome::Outcome;
use serde_json::json;

pub mod config_io;
pub mod model;

pub const ENGINE_ID: &str = "gittown";
pub const SPDX: &str = "MIT";

pub fn model_ids() -> &'static [&'static str] {
    &["github-flow", "gitlab-flow", "trunk-based"]
}

pub fn select(cwd: &Path, model: &str) -> Outcome {
    match config_io::write_model(cwd, model) {
        Ok(()) => Outcome::ok(json!({ "model": model, "configFile": "git-town.toml" })),
        Err(e) => Outcome::err(e),
    }
}

pub fn detect(cwd: &Path) -> serde_json::Value {
    match config_io::read_raw(cwd) {
        Some(raw) => {
            let guess = if raw.contains("production") {
                "gitlab-flow"
            } else {
                "github-flow"
            };
            json!({ "present": true, "guessModel": guess, "file": "git-town.toml" })
        }
        None => json!({ "present": false }),
    }
}

pub fn run_command(cwd: &Path, command: &str, args: &[String]) -> Outcome {
    let mut argv: Vec<&str> = Vec::with_capacity(args.len() + 1);
    argv.push(command);
    for a in args {
        argv.push(a.as_str());
    }
    match std::process::Command::new("git-town")
        .args(&argv)
        .current_dir(cwd)
        .output()
    {
        Ok(o) => {
            let stdout = String::from_utf8_lossy(&o.stdout).into_owned();
            let stderr = String::from_utf8_lossy(&o.stderr).into_owned();
            if o.status.success() {
                Outcome::ok(json!({ "stdout": stdout, "stderr": stderr }))
            } else {
                Outcome::err(format!("git-town {command} failed: {}", stderr.trim()))
            }
        }
        Err(_) => Outcome::err(
            "Git Town CLI (git-town) not found on PATH. Model selection and git-town.toml config are supported; running Git Town commands needs the CLI installed.",
        ),
    }
}
