//! `git config` read/write helpers (local scope + `--file` for shared files).

use std::path::Path;
use std::process::Command;

#[derive(Debug, Clone)]
pub struct ConfigEntry {
    pub key: String,
    pub value: String,
}

fn parse_entries(out: &[u8]) -> Vec<ConfigEntry> {
    String::from_utf8_lossy(out)
        .lines()
        .filter_map(|line| {
            let mut it = line.splitn(2, ' ');
            let key = it.next()?.trim().to_string();
            if key.is_empty() {
                return None;
            }
            let value = it.next().unwrap_or("").to_string();
            Some(ConfigEntry { key, value })
        })
        .collect()
}

pub fn get(cwd: &Path, key: &str) -> Option<String> {
    let out = Command::new("git")
        .args(["config", "--local", "--get", key])
        .current_dir(cwd)
        .output()
        .ok()?;
    if !out.status.success() {
        return None;
    }
    let s = String::from_utf8_lossy(&out.stdout).trim().to_string();
    if s.is_empty() {
        None
    } else {
        Some(s)
    }
}

pub fn set(cwd: &Path, key: &str, value: &str) -> Result<(), String> {
    let st = Command::new("git")
        .args(["config", "--local", key, value])
        .current_dir(cwd)
        .status()
        .map_err(|e| e.to_string())?;
    if st.success() {
        Ok(())
    } else {
        Err(format!("git config set {key} failed"))
    }
}

pub fn unset(cwd: &Path, key: &str) -> Result<(), String> {
    let _ = Command::new("git")
        .args(["config", "--local", "--unset", key])
        .current_dir(cwd)
        .status()
        .map_err(|e| e.to_string())?;
    Ok(())
}

pub fn get_regexp(cwd: &Path, regex: &str) -> Vec<ConfigEntry> {
    match Command::new("git")
        .args(["config", "--local", "--get-regexp", regex])
        .current_dir(cwd)
        .output()
    {
        Ok(o) if o.status.success() => parse_entries(&o.stdout),
        _ => Vec::new(),
    }
}

pub fn remove_section(cwd: &Path, section: &str) {
    let _ = Command::new("git")
        .args(["config", "--local", "--remove-section", section])
        .current_dir(cwd)
        .status();
}

pub fn set_file(file: &Path, key: &str, value: &str) -> Result<(), String> {
    let path_str = file.to_string_lossy().into_owned();
    let st = Command::new("git")
        .args(["config", "--file", path_str.as_str(), key, value])
        .status()
        .map_err(|e| e.to_string())?;
    if st.success() {
        Ok(())
    } else {
        Err(format!("git config --file set {key} failed"))
    }
}
