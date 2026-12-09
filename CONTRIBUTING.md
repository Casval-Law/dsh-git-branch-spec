# Contributing

Thanks for your interest in improving **dsh-git-branch-spec**.

> Status: this project is under active development and is **not yet published** to
> npm or GitHub. The release configuration below is prepared for later use.

## Layout
- `core/` — Rust workspace (`gf-core`, `gitflow`, `gittown`, `cli`), the sidecar.
- `plugin/` — the DSH plugin bundle (Node/JS host bridge + hands-authored `client.js` panel). **This is the npm package.**
- `scripts/` — build/coverage helpers.
- `docs/` — domain docs, ADRs, port provenance, UX roadmap.

## Develop & verify
```bash
# Rust core: build + tests (command-matrix tests run in throwaway repos)
cargo test --manifest-path core/Cargo.toml

# Build the release sidecar and copy into plugin/bin
node scripts/build-core.mjs

# JS syntax + redundancy guard
node --check plugin/client.js
node scripts/check-port-coverage.mjs

# Inspect what the npm package would contain (does not publish)
pnpm --dir plugin pack --dry-run
```

Requires the Rust toolchain and a system `git`. Only win-x64 is supported for now.

## Commit messages — Conventional Commits
Commit headers use the form `type(scope): 中文摘要` (e.g. `feat(panel): 增加入口展示位置`).
Body may be written in Chinese, grouped by topic. Allowed types: `feat`, `fix`,
`docs`, `refactor`, `test`, `build`, `ci`, `chore`, `perf`.

## Releasing (prepared, not executed now)
Releases are intended to run through semantic-release on `main`:
1. Ensure a GitHub remote exists and `NPM_TOKEN` is set in repository secrets.
2. Push Conventional Commits to `main`.
3. CI (`.github/workflows/release.yml`) builds the sidecar, then `npx semantic-release`
   bumps `plugin/package.json`, updates `CHANGELOG.md`, publishes `dsh-git-branch-spec`
   to npm, and creates a GitHub Release.

Until those prerequisites exist, do **not** run `npm publish` manually — the
project is intentionally unpublished.
