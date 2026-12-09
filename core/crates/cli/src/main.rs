//! dsh-git-flow-manage-core — the Rust sidecar.
//!
//! Modes:
//!   * `--version` prints the version and exits.
//!   * default: newline-delimited JSON-RPC 2.0 server on stdin/stdout.
//!
//! Methods: version / capabilities / detect / audit / select / run.

use std::io::{self, BufRead, Write};
use std::path::{Path, PathBuf};

use serde_json::{json, Value};

use gf_core::git_runner;
use gf_core::model::ModelKind;
use gf_core::outcome::Outcome;
use gf_core::rpc::{Request, Response};

fn out_resp(id: Value, o: Outcome) -> Response {
    match serde_json::to_value(&o) {
        Ok(v) => Response::result(id, v),
        Err(e) => Response::error(id, -32603, e.to_string()),
    }
}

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
        "gitflowCommands": [
            "init", "config",
            "feature.start", "feature.finish", "feature.list",
            "release.start", "release.finish", "release.list",
            "hotfix.start", "hotfix.finish", "hotfix.list",
            "support.start", "support.finish", "support.list"
        ],
        "gittownCommands": [
            "init", "hack", "append", "prepend", "set-parent", "switch",
            "status", "kill", "rename", "prune", "offline", "sync", "ship"
        ],
        "status": "local-port"
    })
}

fn detect(cwd: &Path) -> Value {
    let gf = gitflow::config_io::load(cwd).map(|c| {
        json!({
            "initialized": true,
            "version": c.version,
            "remote": c.remote,
            "branches": c.branch_names()
        })
    });
    json!({
        "repo": git_runner::is_repo(cwd),
        "currentBranch": git_runner::current_branch(cwd),
        "gitflow": gf,
        "gittown": gittown::detect(cwd),
        "localBranches": git_runner::list_local_branches(cwd)
    })
}

fn audit(cwd: &Path) -> Value {
    let branches = git_runner::list_local_branches(cwd);
    let mut violations: Vec<Value> = Vec::new();
    if let Some(cfg) = gitflow::config_io::load(cwd) {
        let mut prefixes: Vec<String> = Vec::new();
        let mut longlived: Vec<String> = Vec::new();
        for (n, b) in &cfg.branches {
            if b.type_ == "base" {
                longlived.push(n.clone());
            } else if !b.prefix.is_empty() {
                prefixes.push(b.prefix.clone());
            }
        }
        for br in &branches {
            if longlived.contains(br) {
                continue;
            }
            if !prefixes.iter().any(|p| br.starts_with(p.as_str())) {
                violations.push(json!({ "branch": br, "reason": "does not match any configured topic prefix" }));
            }
        }
    }
    json!({ "violations": violations, "branchCount": branches.len() })
}

fn dispatch_gitflow(cwd: &Path, command: &str, params: &Value) -> Outcome {
    let parts: Vec<&str> = command.split('.').collect();
    let name = params.get("name").and_then(|v| v.as_str());
    let base = params.get("base").and_then(|v| v.as_str());
    let worktree = params.get("worktree").and_then(|v| v.as_bool()).unwrap_or(false);
    let shared = params.get("shared").and_then(|v| v.as_bool()).unwrap_or(false);
    match parts.as_slice() {
        ["init"] => gitflow::commands::init::run(cwd, shared, true),
        ["config"] => gitflow::commands::config::list(cwd),
        [bt, "start"] => match name {
            Some(n) => gitflow::commands::start::run(cwd, bt, n, base, worktree),
            None => Outcome::err("missing 'name'"),
        },
        [bt, "finish"] => match name {
            Some(n) => gitflow::commands::finish::run(cwd, bt, n),
            None => Outcome::err("missing 'name'"),
        },
        [bt, "list"] => gitflow::commands::list::run(cwd, bt),
        _ => Outcome::err(format!("unknown gitflow command: {command}")),
    }
}

fn handle(req: Request, default_cwd: &Path) -> Response {
    let id = req.id.clone();
    let p = &req.params;
    let cwd_owned = p.get("cwd").and_then(|v| v.as_str()).map(PathBuf::from);
    let cwd = cwd_owned.as_deref().unwrap_or(default_cwd);
    match req.method.as_str() {
        "version" => Response::result(
            id,
            json!({ "name": "dsh-git-branch-spec-core", "version": env!("CARGO_PKG_VERSION"), "protocol": 1 }),
        ),
        "capabilities" => Response::result(id, capabilities()),
        "detect" => Response::result(id, detect(cwd)),
        "audit" => Response::result(id, audit(cwd)),
        "select" => {
            let model = p.get("model").and_then(|v| v.as_str()).unwrap_or("");
            let o = match model {
                "git-flow" => {
                    let shared = p.get("shared").and_then(|v| v.as_bool()).unwrap_or(false);
                    gitflow::commands::init::run(cwd, shared, true)
                }
                other if ModelKind::parse(other).is_some() => gittown::select(cwd, other),
                _ => Outcome::err(format!("unknown model: {model}")),
            };
            out_resp(id, o)
        }
        "run" => {
            let engine = p.get("engine").and_then(|v| v.as_str()).unwrap_or("");
            let command = p.get("command").and_then(|v| v.as_str()).unwrap_or("");
            let o = match engine {
                "gitflow" => dispatch_gitflow(cwd, command, p),
                "gittown" => {
                    let args: Vec<String> = p
                        .get("args")
                        .and_then(|v| v.as_array())
                        .map(|a| a.iter().filter_map(|x| x.as_str().map(|s| s.to_string())).collect())
                        .unwrap_or_default();
                    gittown::run_command(cwd, command, &args)
                }
                _ => Outcome::err(format!("unknown engine: {engine}")),
            };
            out_resp(id, o)
        }
        other => Response::error(id, -32601, format!("method not found: {other}")),
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if args.iter().skip(1).any(|a| a == "--version" || a == "version") {
        println!("dsh-git-branch-spec-core {}", env!("CARGO_PKG_VERSION"));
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
