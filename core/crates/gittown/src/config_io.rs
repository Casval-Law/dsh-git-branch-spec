//! `git-town.toml` read/write — ported in spirit from git-town `internal/config/` (MIT).

use std::path::Path;

use crate::model::TownModel;

#[derive(Debug, Clone, Default)]
pub struct TownConfig {
    pub main: Option<String>,
}

pub fn read(cwd: &Path) -> Option<TownConfig> {
    let raw = std::fs::read_to_string(cwd.join("git-town.toml")).ok()?;
    let mut main = None;
    let mut in_branches = false;
    for line in raw.lines() {
        let line = line.trim();
        if line.starts_with('[') {
            in_branches = line == "[branches]";
            continue;
        }
        if in_branches {
            if let Some((k, v)) = line.split_once('=') {
                let k = k.trim();
                let v = v.trim().trim_matches('"');
                if k == "main" {
                    main = Some(v.to_string());
                }
            }
        }
    }
    Some(TownConfig { main })
}

pub fn write_main(cwd: &Path, main: &str) -> Result<(), String> {
    std::fs::write(cwd.join("git-town.toml"), format!("[branches]\nmain = \"{main}\"\n"))
        .map_err(|e| e.to_string())
}

pub fn write_model(cwd: &Path, model: &str) -> Result<(), String> {
    let m = TownModel::parse(model).ok_or_else(|| format!("unsupported git-town model: {model}"))?;
    let content = match m {
        TownModel::GitHubFlow => "[branches]\nmain = \"main\"\n",
        TownModel::GitLabFlow => {
            "[branches]\nproduction = \"production\"\nstaging = \"staging\"\nmain = \"main\"\n"
        }
        TownModel::TrunkBased => "[branches]\nmain = \"main\"\n",
    };
    std::fs::write(cwd.join("git-town.toml"), content).map_err(|e| e.to_string())
}

pub fn read_raw(cwd: &Path) -> Option<String> {
    std::fs::read_to_string(cwd.join("git-town.toml")).ok()
}

pub fn offline(cwd: &Path) -> bool {
    gf_core::gitconfig::get(cwd, "git-town.offline").map(|v| v == "true").unwrap_or(false)
}

pub fn set_offline(cwd: &Path, on: bool) -> Result<(), String> {
    if on {
        gf_core::gitconfig::set(cwd, "git-town.offline", "true")
    } else {
        gf_core::gitconfig::unset(cwd, "git-town.offline")
    }
}
