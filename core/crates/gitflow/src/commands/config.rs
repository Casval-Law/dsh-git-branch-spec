//! `git flow config` — view resolved configuration.

use std::path::Path;

use gf_core::outcome::Outcome;
use serde_json::json;

use crate::config_io;

pub fn list(cwd: &Path) -> Outcome {
    match config_io::load(cwd) {
        Some(cfg) => Outcome::ok(json!({
            "initialized": true,
            "version": cfg.version,
            "remote": cfg.remote,
            "branches": cfg.branches
        })),
        None => Outcome::ok(json!({ "initialized": false })),
    }
}
