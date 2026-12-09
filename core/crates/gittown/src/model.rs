//! Git Town model metadata — ported from git-town (MIT).
//! Ported from https://github.com/git-town/git-town @ v24.2.0
//! commit dfc1fb6b8583cc4d0df7e1ef785ac1bc9540bd70. Copyright (c) 2014-2024 the Git Town creators.

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum TownModel {
    GitHubFlow,
    GitLabFlow,
    TrunkBased,
}

impl TownModel {
    pub fn parse(slug: &str) -> Option<TownModel> {
        match slug {
            "github-flow" => Some(TownModel::GitHubFlow),
            "gitlab-flow" => Some(TownModel::GitLabFlow),
            "trunk-based" => Some(TownModel::TrunkBased),
            _ => None,
        }
    }

    pub fn slug(self) -> &'static str {
        match self {
            TownModel::GitHubFlow => "github-flow",
            TownModel::GitLabFlow => "gitlab-flow",
            TownModel::TrunkBased => "trunk-based",
        }
    }
}
