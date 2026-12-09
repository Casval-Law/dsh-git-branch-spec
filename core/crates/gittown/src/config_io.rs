//! `git-town.toml` read/write — ported in spirit from git-town `internal/config/` (MIT).

use std::path::Path;

use crate::model::TownModel;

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
    let p = cwd.join("git-town.toml");
    std::fs::read_to_string(p).ok()
}
