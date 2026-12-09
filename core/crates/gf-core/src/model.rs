use serde::{Deserialize, Serialize};

/// The four branch models this plugin unifies.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum ModelKind {
    #[serde(rename = "git-flow")]
    GitFlow,
    #[serde(rename = "github-flow")]
    GitHubFlow,
    #[serde(rename = "gitlab-flow")]
    GitLabFlow,
    #[serde(rename = "trunk-based")]
    TrunkBased,
}

impl ModelKind {
    /// Which engine crate implements this model.
    pub fn engine(self) -> &'static str {
        match self {
            ModelKind::GitFlow => "gitflow",
            ModelKind::GitHubFlow | ModelKind::GitLabFlow | ModelKind::TrunkBased => "gittown",
        }
    }

    /// Stable wire slug used by the panel and the agent tool.
    pub fn slug(self) -> &'static str {
        match self {
            ModelKind::GitFlow => "git-flow",
            ModelKind::GitHubFlow => "github-flow",
            ModelKind::GitLabFlow => "gitlab-flow",
            ModelKind::TrunkBased => "trunk-based",
        }
    }

    pub fn parse(slug: &str) -> Option<ModelKind> {
        match slug {
            "git-flow" => Some(ModelKind::GitFlow),
            "github-flow" => Some(ModelKind::GitHubFlow),
            "gitlab-flow" => Some(ModelKind::GitLabFlow),
            "trunk-based" => Some(ModelKind::TrunkBased),
            _ => None,
        }
    }

    pub fn all() -> [ModelKind; 4] {
        [
            ModelKind::GitFlow,
            ModelKind::GitHubFlow,
            ModelKind::GitLabFlow,
            ModelKind::TrunkBased,
        ]
    }
}
