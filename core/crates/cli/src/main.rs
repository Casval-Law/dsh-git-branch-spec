//! dsh-git-flow-manage-core — the Rust sidecar.
//!
//! Two modes:
//!   * `dsh-git-flow-manage-core --version` prints the version and exits.
//!   * default: a newline-delimited JSON-RPC 2.0 server on stdin/stdout,
//!     one request/response per line (kept alive by the Node bridge).
//!
//! Phase 3 wires `version` / `capabilities` / `detect`. `select` / `audit` /
//! `run` are filled by the engine ports in Phases 4-5.

use std::io::{self, BufRead, Write};
use std::path::{Path, PathBuf};

use serde_json::{json, Value};

use gf_core::git_runner;
use gf_core::model::ModelKind;
use gf_core::rpc::{Request, Response};

fn capabilities() -> Value {
    let models: Vec<Value> = ModelKind::all()
        .iter()
        .map(|m| json!({ "id": m.slug(), "engine": m.engine() }))
        .collect();
    json!({
        "protocol": 1,
        "version": env!("CARGO_PKG_VERSION"),
        "engines": [
            { "id": gitflow::ENGINE_ID, "spdx": gitflow::SPDX, "models": gitflow::model_ids() },
            { "id": gittown::ENGINE_ID,  "spdx": gittown::SPDX,  "models": gittown::model_ids() }
        ],
        "models": models,
        "status": "phase3-skeleton"
    })
}

fn detect(cwd: &Path) -> Value {
    json!({
        "repo": git_runner::is_repo(cwd),
        "currentBranch": git_runner::current_branch(cwd),
        "configs": {
            "gitflow": cwd.join(".gitflow").exists(),
            "gittown": cwd.join("git-town.toml").exists()
        }
    })
}

fn handle(req: Request, cwd: &Path) -> Response {
    let id = req.id.clone();
    match req.method.as_str() {
        "version" => Response::result(
            id,
            json!({
                "name": "dsh-git-flow-manage-core",
                "version": env!("CARGO_PKG_VERSION"),
                "protocol": 1
            }),
        ),
        "capabilities" => Response::result(id, capabilities()),
        "detect" => Response::result(id, detect(cwd)),
        other => Response::error(id, -32601, format!("method not found: {other}")),
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if args.iter().skip(1).any(|a| a == "--version" || a == "version") {
        println!("dsh-git-flow-manage-core {}", env!("CARGO_PKG_VERSION"));
        return;
    }

    let cwd = std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."));
    let stdin = io::stdin();
    let stdout = io::stdout();
    let mut out = stdout.lock();

    for line in stdin.lock().lines() {
        let line = match line {
            Ok(l) => l,
            Err(_) => break,
        };
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        let resp = match serde_json::from_str::<Request>(trimmed) {
            Ok(req) => handle(req, &cwd),
            Err(e) => Response::error(Value::Null, -32700, format!("parse error: {e}")),
        };
        if writeln!(out, "{}", serde_json::to_string(&resp).unwrap()).is_err() {
            break;
        }
        let _ = out.flush();
    }
}
