# ADR 0015：双语界面与双语 README

## 状态

已采纳（0.0.35 开发中）。

## 背景

插件需要面向中文与英文用户：界面语言跟随 DSH 当前界面语言（默认即系统语言），中文显示中文，英文或其它非中文回退英文；Agent 侧工具、技能、提示词与返回消息也要双语。README 同时提供中文与英文版，并新增桌面端安装截图与可点击 TOC。

## 决策

1. **客户端界面（`plugin/client.js`）**
   - `inject` 声明 `['slots', 'locale']`，`plugin/package.json` 的 `dsh.client.inject` 增加 `@deepseek-ai/dsh-client-locale`。
   - 在 `apply(ctx)` 通过 `ctx.locale.register('dsh-git-branch-spec', { zh, en })` 注册字典；所有 slot 声明 `locale: 'dsh-git-branch-spec'`，组件优先使用 DSH 注入的 `t`，否则回退绑定的 `ctx.locale.bind`；locale 服务不可用时按 `navigator.language` 判定。
   - 以中文原文为字典 key（`EN_MAP`），在 `h`（`React.createElement` 包装层）统一翻译字符串子节点与 `title` / `placeholder` / `alt` / `aria-*` 属性；动态模板用 `EN_PATTERNS` 正则捕获变量，分支名、提交信息、路径等技术数据原样保留。中文环境直接返回原文；英文环境查字典与模式，未命中保留原文。
   - 切换 DSH 界面语言时 DSH 重新渲染 slot，`t('__lang__')` 即时反映当前语言，面板无需重载。

2. **宿主侧（`plugin/src/i18n.js` 等）**
   - `resolveHostLanguage(adapter)`：`settings.describe({ redactSecrets: true })` 中 `ns === 'locale'` 的 `preference` → 环境变量 `DSH_LANG` / `LC_ALL` / `LC_MESSAGES` / `LANG` → `Intl.DateTimeFormat().resolvedOptions().locale`。`zh` / `zh-*` → `zh`，其余 → `en`；`system` / `auto` 视为未指定继续回退。
   - 适配层 `plugin/src/dsh-adapter.js` 新增 `describeSettings()` 作为唯一访问 DSH settings 的入口。
   - service 输出与抛出的错误在 `wrapService` 边界按当前宿主语言递归本地化（只翻译已知文案，技术字段、分支名、原始 git 输出保持不变）；`createService` 未传 `i18n` 时保持中文输出，保证单测确定性。
   - 工具描述/参数描述（英文原文 + 中文映射）、命令描述、技能（`git-branch-spec`、`git-branch-spec-setup`）与提示词段在插件加载时按宿主语言选择；技能名、工具名、action 枚举与 JSON 字段不变。
   - 动态返回每次调用按当前语言生成；静态 Agent 文案在重载插件或重启后生效（用户已确认）。

3. **README 与插件详情**
   - `README.md`（中文）与 `README.en.md`（英文）为两份镜像文档，均含：`plugin/icon.svg` 图标、语言徽标、可点击 TOC（GitHub 标题锚点）、效果预览截图（英文版复用中文界面截图并配英文图注）、双语界面说明、安装小节的桌面端深/浅色安装截图（标题标注「推荐」/ "(Recommended)"）。
   - `plugin/scripts/sync-detail.mjs` 同时生成 `plugin/docs/DETAIL.md` 与 `plugin/docs/DETAIL.en.md`；Markdown 图片与 HTML `<img src>` 改写为 raw.githubusercontent.com，普通相对链接改写为 GitHub blob，页内 `#anchor` 与 TOC 保持原样。`--check` 校验两份。
   - `plugin/locale/en.json` 的 `meta.detail` 指向 `docs/DETAIL.en.md`；`zh.json` 保持 `docs/DETAIL.md`。

## 后果

- 客户端无需 bundler 或相对 import 即可携带双语字典；字典与模式随源码静态测试。
- 宿主侧新增一层 i18n 与 service 包装；新增用户可见文案时需同步 `HOST_EN` / `HOST_PATTERNS`（宿主）或 `EN_MAP` / `EN_PATTERNS`（客户端）并在 `plugin/test/i18n.test.mjs` 覆盖。
- 繁体中文等 `zh-*` 语言环境显示简体中文；其余非中文统一回退英文。README 英文版暂时复用中文界面截图。
- 版本号不变（0.0.35）；已安装的 0.0.34 副本同步时保持其版本号，仅补齐 locale 注入与新文件。
