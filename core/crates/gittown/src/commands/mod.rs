pub mod branching;
pub mod hierarchy;
pub mod maintenance;

use std::path::Path;

use gf_core::outcome::Outcome;

pub fn dispatch(cwd: &Path, command: &str, args: &[String]) -> Outcome {
    match command {
        "init" => branching::init(cwd, args),
        "hack" => branching::hack(cwd, args),
        "append" => branching::append(cwd, args),
        "prepend" => branching::prepend(cwd, args),
        "set-parent" | "set_parent" => branching::set_parent(cwd, args),
        "switch" => branching::switch(cwd, args),
        "status" => hierarchy::status(cwd, args),
        "kill" => hierarchy::kill(cwd, args),
        "rename" => hierarchy::rename(cwd, args),
        "prune" => maintenance::prune(cwd, args),
        "offline" => maintenance::offline(cwd, args),
        "sync" => maintenance::sync(cwd, args),
        "ship" => maintenance::ship(cwd, args),
        other => Outcome::err(format!(
            "unknown git-town command: {other} (supported: init, hack, append, prepend, set-parent, switch, status, kill, rename, prune, offline, sync, ship)"
        )),
    }
}
