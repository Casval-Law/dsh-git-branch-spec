<div align="center">
  <img src="https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/plugin/icon.svg" width="56" height="56" alt="dsh-git-branch-spec icon" />
  <h1>dsh-git-branch-spec</h1>
  <p><strong>Git branching model specification — manage repositories efficiently and elegantly</strong></p>
  <p>A task-driven Git branching model specification and automation plugin for DSH.</p>
  <p>Four mainstream branch models · Task-driven · Automated management</p>
  <p>
    <a href="https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/README.md"><img src="https://img.shields.io/badge/lang-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-B85645.svg" alt="简体中文" /></a>
    <a href="https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/README.en.md"><img src="https://img.shields.io/badge/lang-English-3771A4.svg" alt="English" /></a>
  </p>
  <p>
    <a href="https://www.npmjs.com/package/dsh-git-branch-spec"><img src="https://img.shields.io/npm/v/dsh-git-branch-spec.svg?label=version&amp;color=B56C43" alt="npm version" /></a>
    <a href="https://www.npmjs.com/package/dsh-git-branch-spec"><img src="https://img.shields.io/npm/dm/dsh-git-branch-spec.svg?label=downloads&amp;color=8A674F" alt="npm monthly downloads" /></a>
    <a href="https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml"><img src="https://github.com/Casval-Law/dsh-git-branch-spec/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <a href="https://github.com/Casval-Law/dsh-git-branch-spec/stargazers"><img src="https://img.shields.io/github/stars/Casval-Law/dsh-git-branch-spec.svg?label=stars&amp;color=3B77A1" alt="GitHub stars" /></a>
    <a href="https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-478164.svg" alt="MIT license" /></a>
    <a href="https://www.npmjs.com/package/@deepseek-ai/dsh?activeTab=versions"><img src="https://img.shields.io/badge/DSH-0.3.0--rc.2%2B-4d6bfe" alt="Supported DSH versions: &gt;=0.3.0-rc.2 &lt;0.4.0" /></a>
  </p>
</div>



---



**Git Branching Spec (dsh-git-branch-spec)** is a community plugin for DeepSeek Harness: choose one of git-flow / GitHub Flow / GitLab Flow / trunk-based for a repository, and the plugin maintains branches **task-driven** according to that model — self-healing configuration when opened, planning branches after the user states a task, and asking you to confirm when a merge is ready.

The backend is a Rust sidecar (ported from [git-flow-next](https://github.com/gittower/git-flow-next) and [Git Town](https://github.com/gittower/git-town)); the frontend is a JS panel for DSH.

**The installation includes a prebuilt core (win-x64): no Rust or git-town required, only system `git`.**

The plugin never commits changes or pushes by itself, and never deletes a branch without confirmation.

This is a community plugin for DSH Web and the desktop app with the same UI; the TUI does not display plugin UI. When the current directory is not a Git repository or system git is missing, the panel shows guidance and empty states instead of getting stuck at "Select branch model".

The **UI is bilingual in Simplified Chinese and English**: it follows the current DSH UI language (system language by default) — Chinese displays the Chinese UI, English or any other non-Chinese language displays the English UI, with no manual switch needed.



---



## Table of Contents

- [Quick Install](#quick-install)
- [Preview](#preview)
  - [Full Panel](#full-panel)
  - [Select Branch Model](#select-branch-model)
  - [Branch Management](#branch-management)
  - [Composer Popover](#composer-popover)
  - [Agent Automation](#agent-automation)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Settings](#settings)
- [Compatibility and Data](#compatibility-and-data)
- [Documentation](#documentation)
- [Uninstall](#uninstall)
- [Development and Verification](#development-and-verification)
- [License and Acknowledgements](#license-and-acknowledgements)



---



## Quick Install

```sh
dsh plugin --profile web add dsh-git-branch-spec@latest
```

Restart the corresponding DSH instance after installing; the desktop app can use its plugin management UI. Requires DSH `>=0.3.0-rc.2 <0.4.0` and Node.js `>=24.22.3`; see [Installation](#installation) for other install methods.



---



## Preview

The screenshots below come from the actual running English desktop UI, shown in dark / light theme pairs; click an image to view the full-size original.

### Full Panel

The full panel is organized as "Plugin entry → Select repository → Branches → Select branch model → Create branch manually → Result"; the currently enabled model, branch health summary and merge readiness all appear on one page.

| Dark mode | Light mode |
|:---:|:---:|
| [![Dark-mode full panel: plugin entry, repository selector, branches, branch model selector, manual branch creation and result](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/full-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/full-dark.png) | [![Light-mode full panel: the same cards and states](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/full-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/full-light.png) |

### Select Branch Model

Each of the four models has a plain-language introduction and a collapsible detailed rules table; the first apply takes effect with one click, while switching from another active model asks for conversion confirmation — only configuration is swapped and required long-lived branches are created; old branches are never deleted.

| Dark mode | Light mode |
|:---:|:---:|
| [![Dark-mode branch model selection: four model buttons, GitHub Flow introduction, disable/deselect and confirm apply](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/select-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/select-dark.png) | [![Light-mode branch model selection: the same models and descriptions](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/select-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/select-light.png) |

### Branch Management

The branch card lists local branches by "Branch / Type / Start point / Merge target / Current / Actions" and summarizes branch health and cleanup candidates; switching, renaming, deleting and merging each have preflight checks or confirmation.

| Dark mode | Light mode |
|:---:|:---:|
| [![Dark-mode branch card: branch health summary, branch table, switch/rename/delete guidance and merge into main](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/branch-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/branch-dark.png) | [![Light-mode branch card: the same branches and action guidance](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/branch-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/branch-light.png) |

### Composer Popover

The "Branches" chip on the left of the composer opens a popover: quickly view status and the current model, switch branches, choose a model, create a branch manually, or open the full panel.

| Dark mode | Light mode |
|:---:|:---:|
| [![Dark-mode composer popover: status, current branch, branch dropdown and model buttons](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/small-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/small-dark.png) | [![Light-mode composer popover: the same status and actions](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/small-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/small-light.png) |

### Agent Automation

Operations that follow the Git branching model specification are handled automatically by the Agent with a short result note; only uncertain decisions — such as whether to create a branch or whether to merge commits — prompt the user with a question.

#### Example 1: whether to create a branch

When the user's task lands on a long-lived branch (such as `main`) and the current model does not allow direct commits there, the Agent first asks whether to create a new task branch.

| Dark mode | Light mode |
|:---:|:---:|
| [![Dark-mode new-branch question: currently on long-lived main; whether to create a new branch for the change](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/ask-newbranch-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/ask-newbranch-dark.png) | [![Light-mode new-branch question: the same question and options](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/ask-newbranch-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/ask-newbranch-light.png) |

#### Example 2: whether to merge commits

When changes on the task branch are committed, the working tree is clean and a conflict-free merge is possible, the Agent offers the recommended option and waits for your confirmation; merging happens locally only, without pushing or automatically deleting the task branch.

| Dark mode | Light mode |
|:---:|:---:|
| [![Dark-mode merge question: task branch changes are committed and can merge cleanly into main; whether to merge](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/ask-merge-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/ask-merge-dark.png) | [![Light-mode merge question: the same question and options](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/ask-merge-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/ask-merge-light.png) |

#### Automatic result notes

Operations that follow the specification (for example, creating and switching to a task branch for the task and completing a commit) are handled automatically with a single result note, without interrupting the user; only uncertain operations ask a question.

| Dark mode | Light mode |
|:---:|:---:|
| [![Dark-mode automatic note: created and switched to the task branch and completed the commit (not pushed)](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/tip-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/tip-dark.png) | [![Light-mode automatic note: the same result note](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/tip-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/tip-light.png) |

---



## Features

- **Bilingual UI (Chinese / English)**: built-in Simplified Chinese and English, following the current DSH UI language (system language by default); Chinese shows the Chinese UI, English or any other non-Chinese language shows the English UI, with no manual language switch. Agent tool descriptions and results, skills, prompt section, ask options and error messages are bilingual too; switching language updates the panel immediately, while static Agent-side content updates after reloading the plugin or restarting.
- **Four selectable models**: git-flow, GitHub Flow, GitLab Flow, trunk-based; each model introduction includes a collapsible branch rules table (Branch type / Starts from / Merges into / Allowed changes / Lifetime).
- **Authoritative record of the current model**: stored in the local repository file `.dsh/config/dsh-git-branch-spec/branch-model.json` (readable JSON, not committed, excluded via `.git/info/exclude`); precisely distinguishes trunk-based from GitHub Flow.
- **Self-healing on open**: opening the panel / popover automatically detects or adopts existing config, repairs config drift, creates missing required long-lived branches (git-flow's `develop`, GitLab Flow's `staging` / `production`), and audits branch names.
- **Task-driven, never guesses intent**: after the user states a task, the Agent first calls `git_branch_model` `task-plan`; if exactly one candidate clearly matches, reuse it; if the task maps to one type and yields a valid name, create it. Create / switch directly when confident and tell the user; ask only when types are ambiguous, several candidates are equally relevant, or the task is unclear. The plugin does not watch file changes and never creates branches automatically.
- **Branch preview and switch preflight**: the full panel and composer popover list local branches with role, start point, merge target, ahead / behind and latest commit; before switching, preflight lists every local change that would be overwritten by the target branch and offers "Commit first and switch", "Stash and switch" and "Cancel"; if restoring the stash conflicts, changes stay intact in the stash and a note is shown.
- **Confirm when mergeable, complete locally**: when a topic branch can merge cleanly into its parent, the plugin offers "Merge into X" and a confirmation dialog lists the repository commit state; merging happens locally only, without pushing or deleting the merged branch (it is kept and marked "merged"); uncommitted items can be individually marked "Decided not to commit yet", and only uncommitted items block merging.
- **Branch health and one-click cleanup**: the branch card summarizes "N branches · M merged and ready to clean · K task branches with unmerged commits" and can clean up merged topic branches at once (shows the list first, deletes local branches only, never touches long-lived branches); rename and delete also require confirmation, and deleting an unmerged branch warns twice that it is irreversible.
- **Agent collaboration and managed hooks**: registers the `git_branch_model` tool, the `git-branch-spec` skill and a prompt section; after applying a model it installs managed checks in `.git/hooks` (`pre-commit` for direct commits, `commit-msg` for merges), blocks direct commits on long-lived branches and non-compliant merges according to model policy, and explains which branch to merge into or how to temporarily bypass (`DSH_GIT_BRANCH_SPEC_BYPASS=1` or `--no-verify`); trunk-based allows direct commits to `main`; existing hooks are backed up and chained afterwards, and disabling the model restores everything.
- **Version bump advice**: when the task is complete and preparing to merge, `git_branch_model` `merge-status` returns `versionAdvice` with the current version, suggested version and reason; the first time it asks the user to choose a version rule from `versionAdvice.choices` (Strict semantic versioning / Semantic, always bump / Always patch / No automatic suggestion) and saves the approved rule to the local repository file `.dsh/config/dsh-git-branch-spec/version-policy.json`, then advises by that rule; the plugin only advises and never changes versions without confirmation.
- **Reversible and safe boundaries**: both the panel and popover offer "Disable branch model", which clears only plugin config and the model record — no branch deletion, no commits; all repository operations happen locally, with no pushing and no remote creation.

The branch list, health summary, merge prompts and results in the UI all come from live reads of the local repository, not presets; the model record and deferred whitelist are written only to local repository config and are never committed. Branches outside management are allowed but marked.



---



## Installation

### Install in DeepSeek Harness (Web / Desktop) (Recommended)

Search for `dsh-git-branch-spec` in the **Add plugin** wizard and click **Install**. The installation includes the prebuilt Rust core (win-x64) — no build needed. The desktop app can also install through its plugin management UI.

| Dark mode | Light mode |
|:---:|:---:|
| [![Dark-mode desktop "Add plugin" dialog: entering dsh-git-branch-spec and choosing an install source](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/desktop-install-dark.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/desktop-install-dark.png) | [![Light-mode desktop "Add plugin" dialog: the same install screen](https://raw.githubusercontent.com/Casval-Law/dsh-git-branch-spec/main/docs/images/en/desktop-install-light.png)](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/images/en/desktop-install-light.png) |

In the desktop app's "Add plugin" dialog, enter `dsh-git-branch-spec`, choose an install source (such as "Mainland China mirror") and click **Install**.

### Install with the `dsh` CLI

```sh
# Install the latest version into the web profile
dsh plugin --profile web add dsh-git-branch-spec@latest

# Or install a fixed version (currently released: 0.1.2)
dsh plugin --profile web add dsh-git-branch-spec@0.1.2

# Update to the latest version
dsh plugin --profile web update dsh-git-branch-spec@latest
```

Restart the corresponding DSH instance after installing or updating.

### Install from a local directory (development / debugging)

Install this repository's `plugin/` directory as the plugin (choose that directory in the plugin page's "Add plugin", or use `plugin_manager`). Do not modify the desktop application's installation directory directly.

> Only the win-x64 sidecar ships with the package; other platforms need to rebuild following [Development and Verification](#development-and-verification).



---



## Usage

### Entry points

| Entry point | Purpose |
| --- | --- |
| **Branch icon** button on the left of the composer | Open the popover: view status / current model, select and apply or convert a model, preview and switch branches, create a branch manually, open the full panel |
| Sidebar **Git Branching Spec** icon | Open the full panel (entry location is configurable: both / sidebar only / settings only) |
| **Settings → Git Branching Spec** | Full panel |
| Agent tool `git_branch_model` | task-plan / create / switch / rename / delete / merge / merge-status / version-policy / detect / select / audit / run / ensure-branch |

### First use

1. Open the panel and make sure "Select repository" points to your repository (follows the current workspace by default).
2. In "Step 1 · Select branch model", pick one and read the plain-language introduction (click "View detailed rules" to see the branch rules table), then click "Confirm apply". The first apply takes effect with one click; if the repository already has another model applied, a **conversion confirmation** lists the expected effects and risks first, and only switches after confirmation (only swaps config and creates required long-lived branches; **old branches are never deleted**). After applying, it tells you what was created and what to do back in the conversation.
3. Afterwards the plugin maintains branches task-driven: opening the panel / popover self-heals config; after you state a task the Agent plans the branch (reuse or create), and offers to confirm merging when a branch can merge. To disable plugin configuration use "Disable branch model" — it clears only config and records, without deleting branches or committing changes.

### Branch models at a glance

| Model | Long-lived branches | New branch starts from | Integration |
| --- | --- | --- | --- |
| Git Flow | `main` + `develop` | feature from `develop`; release/hotfix from `develop` / `main` | feature→develop; release/hotfix→main and develop |
| GitHub Flow | `main` | `main` | merging back to `main` ships it |
| GitLab Flow | `main` + `staging` + `production` | `main` | after merging to `main`, promote step by step to staging → production |
| Trunk-Based | `main` | `main` (short-lived branches or direct commits) | frequent merges into `main` |

### Task-driven branch management

- Trigger: **after the user states a task**, the Agent first calls `git_branch_model` `action=task-plan` (with the task description) and gets the current branch, unmerged candidate branches, and suggested type and name. The plugin no longer watches file changes and never creates branches by itself.
- Act directly when confident and tell the user: if exactly one candidate clearly matches the task, switch to it; if the task maps to one type and yields a valid name, create and switch to it.
- Ask only when unsure: ambiguous types, no name derivable from the task, several equally relevant candidates, or no candidates and an unclear task — the Agent uses the question tool to let you choose.
- Merge: when a topic branch can merge cleanly into its parent, offer it; after confirmation merge locally (no push, **no branch deletion** — the merged branch is kept and marked "merged" and can be deleted explicitly when needed); deleting a branch requires confirmation, and unmerged branches warn twice that deletion is irreversible.
- Rules (model policy first): git-flow / GitHub Flow / GitLab Flow require working on topic branches and forbid direct edits on long-lived branches; trunk-based allows direct edits on main. Fork = new task with no matching candidate; working branch priority = unique matching candidate > current suitable topic > create > ask only when unsure; merge = task complete (committed + clean) and conflict-free, then ask for confirmation and stay on the target branch after merging.
- Task boundaries: consecutive changes for the same task (including small chores like docs / copy / styles) accumulate on the current task branch; cross-level tasks (such as release / hotfix) with a clean current branch fork a sub-branch from the current task branch, work there, and merge back to avoid polluting the task branch; if the branch is behind its baseline or the working tree is dirty, ask first.
- Refresh: after switching / creating / renaming / deleting / merging branches, the composer chip and popover sync immediately; the full panel's branch card has a "Refresh" button on the right of its title row to reload branches, model and merge state at any time; when the window regains focus or becomes visible, both the full panel and popover refresh automatically (covering external operations such as `git switch` in a terminal).
- Managed checks: after applying a model, the plugin installs managed checks in `.git/hooks` according to the branch type's policy (`pre-commit` for direct commits, `commit-msg` for merges). Direct commits on long-lived branches and merges outside the flow rules (e.g. feature directly into main in git-flow) are rejected, with guidance on which branch to merge into or how to temporarily bypass (`DSH_GIT_BRANCH_SPEC_BYPASS=1` or `--no-verify`). trunk-based allows direct commits to main; unmanaged branches are allowed but marked. Existing hooks are backed up and chained afterwards; disabling the model restores everything.
- One-click migration: when on a long-lived branch with uncommitted changes, both the panel and popover offer "Migrate to new branch" to move the changes (optionally with unpushed commits) to a new temporary branch, leaving the main branch clean.
- Record: the current model is recorded in `.dsh/config/dsh-git-branch-spec/branch-model.json` and is not committed with the repository.

### Non-Git directories

When the workspace is not a git repository, the full panel still renders every card with empty-state explanations and disables repository-dependent actions; the four model introductions remain browsable. Both the panel and popover offer "Create git repository" (shown only when no repository is detected): runs `git init` (default branch `main`), with "Initialize only" / "Initialize and commit" choices; choosing commit stages all existing files and makes the initial commit.

## Settings

Open **Settings → Git Branching Spec**, or enter the full panel from the sidebar / composer popover. The plugin provides no color, tree-style or other appearance settings; the actual options and defaults are:

| Item | Default | Description |
| --- | --- | --- |
| Plugin entry location | Show in both places | Choose "Show in both places / Sidebar only / Settings only"; keep at least one of the three |
| Branch model | Not selected | Select in "Select branch model" and "Confirm apply"; if another model is enabled, confirm conversion first |
| Auto-maintenance | Enabled after applying a model | Self-heal config, audit names and create missing required long-lived branches when opening the panel / popover |
| Managed Git hooks | Installed after applying a model | Writes repository `.git/hooks/pre-commit` and `commit-msg`; disabling the model removes the managed blocks and restores original hooks |

The entry location is saved in browser / desktop `localStorage` (key `dsh-git-branch-spec.entryLocation`); the branch model record and deferred whitelist live in the local repository `.dsh/config/dsh-git-branch-spec/`. The panel never pushes, never commits automatically, and never deletes a branch without confirmation.

No language setting is needed: the plugin follows the current DSH UI language (system language by default); Chinese shows the Chinese UI, English or any other non-Chinese language shows the English UI. Switching DSH language updates the panel immediately; static Agent-side content updates after reloading the plugin or restarting.



---



## Compatibility and Data

- **Compatibility range**: `plugin/package.json` `engines.dsh` declares `>=0.3.0-rc.2 <0.4.0` and `engines.node` declares `>=24.22.3`; currently adapted to DSH 0.3.0-rc.2. All DSH host interface calls are centralized in the **DSH adapter layer** (`plugin/src/dsh-adapter.js` and `createClientDshAdapter` in `plugin/client.js`), so DSH upgrades only touch that layer.
- **Prebuilt core**: the npm package includes the win-x64 Rust sidecar (`plugin/bin/dsh-git-branch-spec-core.exe`); other platforms need to rebuild following "Development and Verification". The npm package is the `plugin/` directory; `plugin/bin` is not committed to git but is included in the npm package.
- **Versioning**: the single source is `plugin/package.json` `version`, synced by `scripts/sync-version.mjs` to root `package.json`, `VERSION` in `plugin/client.js` and the status line in `CONTRIBUTING.md`; `npm run check:version` verifies there is no drift. The full panel shows the plugin version; the sidecar core version is only exposed as `coreVersion` on `/capabilities` for diagnostics.
- **Local data**: the model record is `<repo>/.dsh/config/dsh-git-branch-spec/branch-model.json`, and the deferred whitelist is `keep-uncommitted.json` in the same directory; both are written only locally and excluded via `.git/info/exclude`. Entry location is stored in `localStorage`.
- **Managed hooks**: after applying a model, managed blocks are installed in `<repo>/.git/hooks/pre-commit` and `commit-msg`; existing hooks are backed up and chained afterwards. Disabling the branch model (`clearModel`) removes the managed blocks and restores original hooks; disabling the model in the panel before uninstalling is recommended.
- **No network side effects**: the plugin needs no network at runtime, makes no network requests, does not push or create remotes; merging happens locally only. Uninstalling does not automatically clear `localStorage` preferences; clear them manually or reinstall to overwrite when needed.
- **UI language**: the client reads the current UI language through DSH `ctx.locale`; Chinese (`zh` / `zh-*`) shows Simplified Chinese, all other languages fall back to English. The host side (Agent tools, skills, prompts and returned messages) first reads the language preference from DSH settings, then `DSH_LANG` / `LC_ALL` / `LC_MESSAGES` / `LANG` and the system locale, likewise mapping only Chinese to `zh` and everything else to `en`.



---



## Documentation

| Document | Content |
| --- | --- |
| [README.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/README.md) | 简体中文 README (Chinese documentation with clickable TOC) |
| [docs/UX.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/UX.md) | UI interaction, help copy and state specifications |
| [docs/TESTING.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/TESTING.md) | Test scope, acceptance and limitations |
| [docs/adr/](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/adr/) | Architecture decision records (dual engines, Rust sidecar, task-driven flow, hook policy, etc.) |
| [docs/port/PROVENANCE.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/docs/port/PROVENANCE.md) | Provenance, versions and changes ported from git-flow-next / Git Town |
| [plugin/THIRD-PARTY-NOTICES.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/plugin/THIRD-PARTY-NOTICES.md) | Third-party components and full license texts |
| [CHANGELOG.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/CHANGELOG.md) | Release notes |
| [CONTRIBUTING.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/CONTRIBUTING.md) | Contributing, versioning and commit conventions |
| [GLOSSARY.md](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/GLOSSARY.md) | Domain glossary |

---

## Uninstall

To clean up managed hooks and the model record in repositories before uninstalling, click "Disable branch model" in the panel first; then run:

```sh
dsh plugin --profile web remove dsh-git-branch-spec
```

Restart the corresponding instance; the desktop app can use its plugin management UI. No need to delete the whole DSH profile.



---



## Development and Verification

Requires Node.js `>=24.22.3` and the Rust toolchain (only needed when rebuilding the core). Run from the repository root:

```sh
npm run test:plugin        # Node: DSH adapter, service protocol, client contract, i18n
npm run test:core          # Rust: command matrix tests
npm run check:coverage     # Port coverage / provenance guard
npm run check:ui-state     # UI transient-state contract
npm run check:async-stale  # Async request staleness guard
npm run check:version      # Version single-source consistency
node scripts/check-dsh-compat.mjs --latest dsh-v0.3.0-rc.2  # DSH compatibility check (omit --latest to use the newest dsh-v* GitHub Release tag)
node plugin/scripts/setup.mjs  # Install self-check (node/git/sidecar)
node scripts/build-core.mjs    # Build and copy the win-x64 sidecar into plugin/bin
```

Version rules: semantic versioning; the current stage is `0.1.x` (`0.1.0` is a milestone release, and subsequent patches increment the highest published npm version by +1); change only `plugin/package.json` `version`, then run `npm run sync:version` to sync root `package.json`, `VERSION` in `plugin/client.js` and the status line in `CONTRIBUTING.md`. Before release `node scripts/check-dsh-compat.mjs` compares `engines.dsh` with the latest `dsh-v*` GitHub Release tag and blocks if it is not covered (both CI and release run it). Root `README.md` and `README.en.md` are the single sources of truth for plugin details `plugin/docs/DETAIL.md` and `plugin/docs/DETAIL.en.md` respectively; run `npm run sync:detail` after editing them.



---



## License and Acknowledgements

This project is [MIT](https://github.com/Casval-Law/dsh-git-branch-spec/blob/main/LICENSE). It includes code ported from git-flow-next (BSD-2-Clause) and Git Town (MIT); see `plugin/THIRD-PARTY-NOTICES.md` and `docs/port/PROVENANCE.md` for full licenses.

The branch model logic is ported from two excellent open-source projects; thanks to them:

- **[git-flow-next](https://github.com/gittower/git-flow-next)** (BSD-2-Clause) — implementation reference for the git-flow branch model (feature / release / hotfix / support, init/config, etc.); this plugin ports the corresponding command semantics.
- **[Git Town](https://github.com/gittower/git-town)** (MIT) — implementation reference for GitHub Flow / GitLab Flow / trunk-based and stacked branches (hack / append / prepend / set-parent, etc.); this plugin ports the corresponding command semantics.

Thanks to the authors and communities of both projects for their long-term maintenance, making a self-contained Git branching model specification possible. See `plugin/THIRD-PARTY-NOTICES.md` and `docs/port/PROVENANCE.md` for port provenance, versions and changes.
