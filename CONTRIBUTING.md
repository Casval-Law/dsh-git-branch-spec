# Contributing

Thanks for your interest in improving **dsh-git-branch-spec**.

> Status: this project is under active development; the current version is
> **v0.0.28**, published to npm and GitHub.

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
npm pack --dry-run --prefix plugin
```

Requires the Rust toolchain and a system `git`. Only win-x64 is supported for now.

## Commit messages — Conventional Commits
Commit headers use the form `type(scope): 中文摘要` (e.g. `feat(panel): 增加入口展示位置`).
Body may be written in Chinese, grouped by topic. Allowed types: `feat`, `fix`,
`docs`, `refactor`, `test`, `build`, `ci`, `chore`, `perf`.

## Versioning

本项目采用 **Semantic Versioning**，发布阶段固定为 `0.0.x`：

- 版本号格式 `MAJOR.MINOR.PATCH`，当前处于 `0.0.x`，每次发布把 `PATCH` 加一（`0.0.28` → `0.0.29`）。
- 出现阶段性里程碑（例如一次较大的功能集合或接口定型）时才升 `MINOR`（`0.1.0`），全部稳定后发布 `1.0.0`。
- 版本号只写在两处 `package.json` 与 `plugin/client.js` 的 `VERSION`，三处必须一致；`git tag` 使用 `vX.Y.Z`（如 `v0.0.28`）。
- **GitHub 的 tag 与 npm 的版本号始终一致**：发布时先打 tag 并推送，再执行 `npm publish`，两者不会出现差异。

## Releasing

发布是**手动**流程（仓库 `.github/workflows/release.yml` 目前只保留手动触发，不随 push 自动发）：

1. 改版本：把 `plugin/package.json`、根 `package.json`、`plugin/client.js` 的 `VERSION` 三处同时更新为新的 `0.0.x`。
2. 提交：`chore(release): 发布 0.0.x`。
3. 打标签并推送：`git tag v0.0.x && git push origin main && git push origin v0.0.x`。
4. 重建并发布：`node scripts/build-core.mjs`，然后 `cd plugin && npm publish --access public`（npm 会在终端提示 2FA，输入 6 位验证码）。
5. 核对：`npm view dsh-git-branch-spec dist-tags --json` 应为 `{"latest":"0.0.x"}`。

> 如需让 npm 自动跟随 GitHub 发布，见下节「自动发布（可选）」。

## 自动发布（可选，trusted publishing）

可由 GitHub Actions 在**推送 tag 时**自动构建并发布 npm，无需长期令牌：

1. 在 npmjs.com → 该包 → Settings → **Trusted Publisher** 选择 GitHub Actions，填：
   `Organization/user = Casval-Law`、`Repository = dsh-git-branch-spec`、`Workflow filename = release.yml`。
2. 工作流改为在 `push: tags: ['v*']` 时触发，用 OIDC 登录发布（`permissions: id-token: write`、`npm publish`，无需 `NPM_TOKEN`）。
3. 首次配置后需在 2 天内完成一次成功发布以激活；随后可在包设置里限制传统令牌、只允许可信发布。

（当前采用手动发布，未启用该项；启用前请先在 npmjs 完成上面的 Trusted Publisher 配置。）
