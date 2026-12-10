# ADR 0009：根 README 作为插件详情的单一事实源

## Context

- GitHub 仓库首页展示根 `README.md`；DSH 插件页的“详情”读取包内 `plugin/docs/DETAIL.md`（由 `plugin/locale/{zh,en}.json` 的 `meta.detail` 指定）。
- 两者长期是两套手写文案：README 是完整产品介绍（特性 / 安装 / 使用 / 构建 / 结构 / 致谢 / 许可），DETAIL 是简版，功能演进后容易不一致。用户要求“以 GitHub 页面 README 为准确认插件详情一致”。
- 已安装的 0.0.31 包内 DETAIL 与仓库 DETAIL 哈希一致，说明读取机制正常；问题只是 DETAIL 的内容不是 README。

## Decision

- 根 `README.md` 是**唯一事实源**；`plugin/docs/DETAIL.md` 改为生成产物，不再手改。
- 新增 `plugin/scripts/sync-detail.mjs`：读根 README，把所有 `](./…)` 相对链接改写为 GitHub `blob/main/…` 绝对链接后写入 DETAIL；支持 `--check`（CI 校验漂移）。
- 发布链路：`plugin/package.json` 增加 `prepack`（npm publish / pack 前自动生成）；CI 在打包前跑 `--check`。
- 版本 0.0.32 起生效；插件页详情与 GitHub README 一致（可见文字相同，仅链接目标改成绝对地址）。

## Consequences

- 只需维护根 README；发布物自动同步，CI 阻止漂移。
- DETAIL 是生成文件，PR 中修改它会被 `check:detail` 拦下。
- 插件详情保留 README 的 H1 与远程徽章；插件页已有插件标题，属轻微重复（换取与 GitHub 完全一致）。
- 单独拷出 `plugin/` 再执行 sync 会因找不到根 README 而明确报错。

## Considered Options

- **两处手写、靠人同步**：正是本次不一致的根因，已否决。
- **运行时让插件读仓库根 README（包外路径）**：安装后包内不存在仓库根，路径不可靠，已否决。
- **把 GitHub README 改成只链接 DETAIL**：GitHub 首页是主入口，内容不应被抽空，已否决。
