//! git-flow branch model types — ported from git-flow-next `internal/config/config.go`
//! (BSD-2-Clause). See plugin/THIRD-PARTY-NOTICES.md and docs/port/PROVENANCE.md.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BranchConfig {
    #[serde(rename = "type")]
    pub type_: String,
    #[serde(default)]
    pub parent: String,
    #[serde(rename = "startPoint", default)]
    pub start_point: String,
    #[serde(default)]
    pub prefix: String,
    #[serde(rename = "upstreamStrategy", default)]
    pub upstream_strategy: String,
    #[serde(rename = "downstreamStrategy", default)]
    pub downstream_strategy: String,
    #[serde(default)]
    pub tag: bool,
    #[serde(rename = "tagPrefix", default)]
    pub tag_prefix: String,
    #[serde(default)]
    pub worktree: bool,
    #[serde(rename = "autoUpdate", default)]
    pub auto_update: bool,
}

impl Default for BranchConfig {
    fn default() -> Self {
        Self {
            type_: "topic".to_string(),
            parent: String::new(),
            start_point: String::new(),
            prefix: String::new(),
            upstream_strategy: "merge".to_string(),
            downstream_strategy: "merge".to_string(),
            tag: false,
            tag_prefix: String::new(),
            worktree: false,
            auto_update: false,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ModelConfig {
    pub version: String,
    pub remote: String,
    pub branches: BTreeMap<String, BranchConfig>,
}

fn topic(parent: &str, start: &str, prefix: &str, upstream: &str, downstream: &str, tag: bool) -> BranchConfig {
    BranchConfig {
        type_: "topic".to_string(),
        parent: parent.to_string(),
        start_point: start.to_string(),
        prefix: prefix.to_string(),
        upstream_strategy: upstream.to_string(),
        downstream_strategy: downstream.to_string(),
        tag,
        tag_prefix: String::new(),
        worktree: false,
        auto_update: false,
    }
}

fn base(parent: &str, start: &str, auto_update: bool) -> BranchConfig {
    BranchConfig {
        type_: "base".to_string(),
        parent: parent.to_string(),
        start_point: start.to_string(),
        prefix: String::new(),
        upstream_strategy: "none".to_string(),
        downstream_strategy: "none".to_string(),
        tag: false,
        tag_prefix: String::new(),
        worktree: false,
        auto_update,
    }
}

impl ModelConfig {
    /// The classic git-flow preset (matches git-flow-next `DefaultConfig`).
    pub fn classic() -> Self {
        let mut branches = BTreeMap::new();
        branches.insert("main".to_string(), base("", "", false));
        branches.insert("develop".to_string(), base("main", "main", true));
        branches.insert(
            "feature".to_string(),
            topic("develop", "develop", "feature/", "merge", "rebase", false),
        );
        branches.insert(
            "bugfix".to_string(),
            topic("develop", "develop", "bugfix/", "merge", "rebase", false),
        );
        branches.insert(
            "release".to_string(),
            topic("main", "develop", "release/", "merge", "merge", true),
        );
        branches.insert(
            "hotfix".to_string(),
            topic("main", "main", "hotfix/", "merge", "rebase", true),
        );
        branches.insert(
            "support".to_string(),
            topic("main", "main", "support/", "none", "none", false),
        );
        Self {
            version: "1.0".to_string(),
            remote: "origin".to_string(),
            branches,
        }
    }

    pub fn branch_names(&self) -> Vec<String> {
        self.branches.keys().cloned().collect()
    }

    /// The integration branch that base branches flow into (usually `develop`).
    pub fn develop_branch(&self) -> Option<String> {
        if self.branches.contains_key("develop") {
            return Some("develop".to_string());
        }
        for (n, b) in &self.branches {
            if b.type_ == "base" && b.parent == "main" {
                return Some(n.clone());
            }
        }
        None
    }
}
