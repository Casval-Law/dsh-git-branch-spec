use serde::{Deserialize, Serialize};

use crate::model::ModelKind;

/// A repository's selected branch model, as committed config (`.gitflow` /
/// `git-town.toml`) or as the plugin's own record.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RepoModelConfig {
    pub model: ModelKind,
    pub main_branch: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub develop_branch: Option<String>,
}

impl Default for RepoModelConfig {
    fn default() -> Self {
        Self {
            model: ModelKind::GitFlow,
            main_branch: "main".to_string(),
            develop_branch: Some("develop".to_string()),
        }
    }
}
