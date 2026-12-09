//! Load/save the gitflow.* configuration — ported in spirit from git-flow-next
//! `internal/config/config.go` / `resolver.go` (BSD-2-Clause).

use std::collections::BTreeMap;
use std::path::Path;

use gf_core::gitconfig;

use crate::model::{BranchConfig, ModelConfig};

fn parse_bool(v: &str) -> bool {
    matches!(
        v.trim().to_ascii_lowercase().as_str(),
        "true" | "yes" | "on" | "1"
    )
}

pub fn is_initialized(cwd: &Path) -> bool {
    gitconfig::get(cwd, "gitflow.initialized").as_deref() == Some("true")
        || gitconfig::get(cwd, "gitflow.version").is_some()
}

pub fn load(cwd: &Path) -> Option<ModelConfig> {
    if !is_initialized(cwd) {
        return None;
    }
    let entries = gitconfig::get_regexp(cwd, "^gitflow\\.");
    let mut branches: BTreeMap<String, BranchConfig> = BTreeMap::new();
    let mut version = "1.0".to_string();
    let mut remote = "origin".to_string();

    for e in entries {
        match e.key.as_str() {
            "gitflow.version" => {
                version = e.value.clone();
                continue;
            }
            "gitflow.origin" | "gitflow.remote" => {
                if !e.value.is_empty() {
                    remote = e.value.clone();
                }
                continue;
            }
            _ => {}
        }
        if let Some(rest) = e.key.strip_prefix("gitflow.branch.") {
            if let Some(idx) = rest.rfind('.') {
                let name = &rest[..idx];
                let prop = &rest[idx + 1..];
                let b = branches
                    .entry(name.to_string())
                    .or_insert_with(BranchConfig::default);
                match prop {
                    "type" => b.type_ = e.value.clone(),
                    "parent" => b.parent = e.value.clone(),
                    "startPoint" => b.start_point = e.value.clone(),
                    "prefix" => b.prefix = e.value.clone(),
                    "upstreamStrategy" => b.upstream_strategy = e.value.clone(),
                    "downstreamStrategy" => b.downstream_strategy = e.value.clone(),
                    "tag" => b.tag = parse_bool(&e.value),
                    "tagprefix" => b.tag_prefix = e.value.clone(),
                    "worktree" => b.worktree = parse_bool(&e.value),
                    "autoUpdate" => b.auto_update = parse_bool(&e.value),
                    _ => {}
                }
            }
        }
    }

    if branches.is_empty() {
        return None;
    }
    Some(ModelConfig {
        version,
        remote,
        branches,
    })
}

pub fn save(cwd: &Path, cfg: &ModelConfig) -> Result<(), String> {
    gitconfig::set(cwd, "gitflow.version", &cfg.version)?;
    gitconfig::set(cwd, "gitflow.initialized", "true")?;
    gitconfig::set(cwd, "gitflow.origin", &cfg.remote)?;
    for (name, b) in &cfg.branches {
        let p = format!("gitflow.branch.{name}.");
        gitconfig::set(cwd, &format!("{p}type"), &b.type_)?;
        gitconfig::set(cwd, &format!("{p}parent"), &b.parent)?;
        if !b.start_point.is_empty() {
            gitconfig::set(cwd, &format!("{p}startPoint"), &b.start_point)?;
        }
        if !b.prefix.is_empty() {
            gitconfig::set(cwd, &format!("{p}prefix"), &b.prefix)?;
        }
        gitconfig::set(cwd, &format!("{p}upstreamStrategy"), &b.upstream_strategy)?;
        gitconfig::set(cwd, &format!("{p}downstreamStrategy"), &b.downstream_strategy)?;
        gitconfig::set(cwd, &format!("{p}tag"), if b.tag { "true" } else { "false" })?;
        if !b.tag_prefix.is_empty() {
            gitconfig::set(cwd, &format!("{p}tagprefix"), &b.tag_prefix)?;
        }
        if b.type_ == "topic" {
            gitconfig::set(cwd, &format!("{p}worktree"), if b.worktree { "true" } else { "false" })?;
        }
    }
    Ok(())
}

/// Write a committable `.gitflow` file mirroring the current local gitflow.* keys.
pub fn write_shared(cwd: &Path, cfg: &ModelConfig) -> Result<(), String> {
    let file = cwd.join(".gitflow");
    let _ = std::fs::remove_file(&file);
    // materialise local keys first, then copy each into the file
    save(cwd, cfg)?;
    for e in gitconfig::get_regexp(cwd, "^gitflow\\.") {
        gitconfig::set_file(&file, &e.key, &e.value)?;
    }
    Ok(())
}
