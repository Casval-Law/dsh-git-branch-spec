# Contributing

Thanks for your interest in improving **dsh-git-branch-spec**.

> Status: this project is under active development; the current version is
> **v0.1.5**, published to npm and GitHub.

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

# 插件详情由根 README 生成（根 README 是唯一事实源；CI 会校验不漂移）
npm run sync:detail
npm run check:detail
npm run sync:version
npm run check:version
npm run check:dsh-compat
npm run test:plugin

# Inspect what the npm package would contain (does not publish)
(cd plugin && npm pack --dry-run)
```

Requires the Rust toolchain, Node.js >= 24.22.3 and a system `git`. Only win-x64 is supported for now.

插件页的“详情”由 `plugin/scripts/sync-detail.mjs` 从根 `README.md` 生成到
`plugin/docs/DETAIL.md`；请改根 README，不要手改 DETAIL。`DETAIL` 顶部的 HTML hero 会在生成时换成纯 Markdown 头（DSH 详情用 omitHtml，原始 HTML 会整段隐藏）；README 的 HTML 头保持不动。`prepack` 与 CI 都会跑同步/校验。

## DSH 版本兼容

- 兼容范围写在 `plugin/package.json` 的 `engines.dsh`（当前 `>=0.3.0-rc.2 <0.4.0`）。
- DSH 宿主接口只在 **DSH 适配层**：host 是 `plugin/src/dsh-adapter.js` 的 `createDshAdapter`，client 是 `plugin/client.js` 的 `createClientDshAdapter`。升级 DSH 只改这两处。
- `node scripts/check-dsh-compat.mjs` 取 GitHub Releases 最新 `dsh-v*` 标签与 `engines.dsh` 比对，不覆盖则失败；CI 与 release（`npm publish` 前）都会跑。

## Commit messages — Conventional Commits
Commit headers use the form `type(scope): 中文摘要` (e.g. `feat(panel): 增加入口展示位置`).
Body may be written in Chinese, grouped by topic. Allowed types: `feat`, `fix`,
`docs`, `refactor`, `test`, `build`, `ci`, `chore`, `perf`.

## Versioning

本项目采用 **Semantic Versioning**，当前处于 `0.1.x` 阶段：

- 版本号格式 `MAJOR.MINOR.PATCH`，当前处于 `0.1.x`；**每次补丁发布以 npm 已发布最高版本 +1**（PATCH 加一），**与提交数无关**。
- 发布前先核对基准：`npm view dsh-git-branch-spec dist-tags --json` 取 `latest`，下一版即其 PATCH + 1（例如 `latest=0.1.0` → 下一版 `0.1.1`）。
- 若 npm 与 git tag 不一致，以 **npm 已发布最高版本** 为准（避免重复发布被拒）；预发布/异常版本（如 `0.0.0-stage`）不计入基准。
- 出现阶段性里程碑（例如一次较大的功能集合或接口定型）时才升 `MINOR`（`0.1.0`），全部稳定后发布 `1.0.0`。
- 版本号**单一来源**是 `plugin/package.json` 的 `version`：改它后 `npm run sync:version` 会同步根 `package.json` 的 `version`、`plugin/client.js` 的 `VERSION` 与 `CONTRIBUTING.md` 的状态行（`npm run check:version` 校验一致）。`git tag` 使用 `vX.Y.Z`（如 `v0.1.0`）。
- **GitHub 的 tag 与 npm 的版本号始终一致**：发布由推送 `vX.Y.Z` 标签触发，工作流在 `plugin` 目录执行 `npm publish`，npm 自动写入的 `gitHead` 与标签提交、SLSA provenance 指向的提交一致。

## Releasing

发布由 `.github/workflows/release.yml` 在推送 `vX.Y.Z` 标签时自动完成（Trusted Publishing，无需 `NPM_TOKEN`）：

1. 核对基准并改版本：`npm view dsh-git-branch-spec dist-tags --json` 取 `latest`，下一版 = PATCH + 1；改 `plugin/package.json` 的 `version`（单一来源），运行 `npm run sync:version` 同步其余位置。
2. 提交：`chore(release): 发布 0.1.x`。
3. 打标签并推送：`git tag v0.1.x && git push origin main && git push origin v0.1.x`（推送标签会触发自动发布与 GitHub Release）。
4. 工作流依次运行 Rust 测试、构建 win-x64 sidecar、校验标签与版本一致、DSH 兼容性检查、在 `plugin` 目录用 OIDC 执行 `npm publish --access public`，然后运行 `node scripts/verify-npm-source.mjs --commit ${{ github.sha }}` 校验 registry 的 `gitHead`、SLSA provenance 的 `gitCommit`、来源仓库与工作流引用；校验失败会让发布工作流失败。npm publish 后 registry 元数据可能有数分钟 CDN 传播延迟，`verify-npm-source.mjs` 默认最多重试 180 次 × 5 秒（约 15 分钟），不要把它当作发布失败。
5. 本地可运行 `npm run check:release` 检查工作流只由 `v*` 标签 push 触发且从 `plugin` 目录执行 `npm publish`；也可用 `node scripts/verify-npm-source.mjs --version 0.1.x --commit <标签提交>` 校验已发布版本。
6. 核对：`npm view dsh-git-branch-spec dist-tags --json` 应为 `{"latest":"0.1.x"}`。

> npm 包页面偶尔显示 `It is taking too long to fetch the source commit for this package` 或 `Unable to fetch the source commit for this package`：若 `verify-npm-source.mjs` 通过，说明 registry 元数据、标签提交与 provenance 都正确，这是 npm 页面查看时实时抓取 GitHub 提交的超时/瞬时失败，刷新页面或稍后再看即可，不需要重新发布。
>
> 发布工作流不使用 `workflow_run`，也不发布 `pnpm pack` 生成的 tarball：前者会让 provenance 指向默认分支而不是标签提交，后者会缺少 npm 自动写入的 `gitHead`，两者都会导致 npm 页面无法定位源码提交。

## 自动发布（trusted publishing，已就绪）

`.github/workflows/release.yml` 只由推送 `vX.Y.Z` 标签触发：构建 sidecar、校验标签与版本一致、用 OIDC 发布 npm、校验源码提交与 provenance，并创建 GitHub Release。无需 `NPM_TOKEN`。

只需一次性在 npmjs.com 完成配置：该包 → Settings → **Trusted Publisher** → GitHub Actions，填 `Organization/user = Casval-Law`、`Repository = dsh-git-branch-spec`、`Workflow filename = release.yml`；首次配置后 2 天内需完成一次成功发布以激活。配置完成后，发布流程简化为「改号 → 提交 → 打 tag 推送」。
