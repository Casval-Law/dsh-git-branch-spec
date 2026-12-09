// Settings panel for dsh-git-flow-manage. Plain-JS React (no build step).
// Talks only to /api/dsh-git-flow-manage via GET + query params. Styling uses
// DSH theme tokens so light/dark both work.
window.__ModuleLoader__.load({
  id: '@local/dsh-git-flow-manage',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const API = '/api/dsh-git-flow-manage';

    const MODELS = [
      { id: 'git-flow', label: 'git-flow' },
      { id: 'github-flow', label: 'GitHub Flow' },
      { id: 'gitlab-flow', label: 'GitLab Flow' },
      { id: 'trunk-based', label: 'Trunk-based' },
    ];
    const TYPES = ['feature', 'release', 'hotfix', 'support'];

    async function getJson(sub, params) {
      const qs = new URLSearchParams();
      Object.entries(params || {}).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
      });
      const r = await fetch(API + sub + (qs.toString() ? '?' + qs.toString() : ''));
      return r.json();
    }

    const S = {
      card: {
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: 8,
        padding: 12,
        marginBottom: 12,
        background: 'var(--dsw-alias-bg-layer-1)',
      },
      row: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 },
      input: {
        padding: '6px 8px',
        borderRadius: 6,
        border: '1px solid var(--dsw-alias-border-l2)',
        background: 'var(--dsw-alias-bg-layer-2)',
        color: 'var(--dsw-alias-label-primary)',
        minWidth: 200,
      },
      btn: {
        padding: '6px 12px',
        borderRadius: 6,
        border: '1px solid var(--dsw-alias-border-l2)',
        background: 'var(--dsw-alias-bg-layer-2)',
        color: 'var(--dsw-alias-label-primary)',
        cursor: 'pointer',
      },
      h3: { fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--dsw-alias-label-primary)' },
      muted: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' },
      pre: {
        margin: '8px 0 0',
        padding: 8,
        borderRadius: 6,
        background: 'var(--dsw-alias-bg-layer-2)',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        fontSize: 12,
        maxHeight: 280,
        overflow: 'auto',
      },
    };

    function Panel() {
      const [cwd, setCwd] = React.useState('');
      const [status, setStatus] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [type, setType] = React.useState('feature');
      const [name, setName] = React.useState('');

      async function guarded(fn) {
        setBusy(true);
        try {
          setStatus(await fn());
        } catch (e) {
          setStatus({ ok: false, error: String((e && e.message) || e) });
        } finally {
          setBusy(false);
        }
      }

      const base = () => (cwd ? { cwd } : {});
      const statusColor =
        status && status.ok === false
          ? 'var(--dsw-alias-state-error-primary)'
          : 'var(--dsw-alias-label-primary)';

      return h(
        'div',
        { style: { maxWidth: 720, color: 'var(--dsw-alias-label-primary)' } },
        h('h2', { style: { fontSize: 16, margin: '0 0 4px' } }, 'Git 分支模型'),
        h(
          'p',
          { style: { ...S.muted, margin: '0 0 12px' } },
          '为某个仓库选择并规范化 Git 分支模型；后端为移植自 git-flow-next 与 Git Town 的 Rust 核心。'
        ),
        h(
          'div',
          { style: S.card },
          h('div', { style: S.h3 }, '仓库'),
          h(
            'div',
            { style: S.row },
            h('input', {
              style: { ...S.input, flex: 1 },
              placeholder: '仓库路径（默认使用应用默认工作目录）',
              value: cwd,
              onChange: (e) => setCwd(e.target.value),
            }),
            h(
              'button',
              { style: S.btn, disabled: busy, onClick: () => guarded(() => getJson('/detect', base())) },
              '检测'
            ),
            h(
              'button',
              { style: S.btn, disabled: busy, onClick: () => guarded(() => getJson('/audit', base())) },
              '分支体检'
            )
          )
        ),
        h(
          'div',
          { style: S.card },
          h('div', { style: S.h3 }, '选择分支模型'),
          h(
            'div',
            { style: S.row },
            MODELS.map((m) =>
              h(
                'button',
                {
                  key: m.id,
                  style: S.btn,
                  disabled: busy,
                  onClick: () => guarded(() => getJson('/select', { ...base(), model: m.id })),
                },
                '应用 ' + m.label
              )
            )
          ),
          h(
            'p',
            { style: { ...S.muted, margin: '8px 0 0' } },
            '提示：git-flow 会创建 develop 分支；GitHub/GitLab/trunk-based 仅写 git-town.toml，执行命令需安装 git-town CLI。'
          )
        ),
        h(
          'div',
          { style: S.card },
          h('div', { style: S.h3 }, '开分支'),
          h(
            'div',
            { style: S.row },
            h(
              'select',
              { style: S.input, value: type, onChange: (e) => setType(e.target.value) },
              TYPES.map((t) => h('option', { key: t, value: t }, t))
            ),
            h('input', {
              style: S.input,
              placeholder: '分支名，如 login',
              value: name,
              onChange: (e) => setName(e.target.value),
            }),
            h(
              'button',
              {
                style: S.btn,
                disabled: busy || !name,
                onClick: () =>
                  guarded(() =>
                    getJson('/run', {
                      ...base(),
                      engine: 'gitflow',
                      command: type + '.start',
                      type,
                      name,
                    })
                  ),
              },
              busy ? '处理中…' : '开始'
            )
          ),
          h('p', { style: { ...S.muted, margin: '8px 0 0' } }, '如需在独立工作树中创建分支，请让助手调用 git_branch_model 工具。')
        ),
        status
          ? h('pre', { style: { ...S.pre, color: statusColor } }, JSON.stringify(status, null, 2))
          : h('p', { style: { ...S.muted } }, '尚无操作结果。')
      );
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('settings.section', () =>
          ctx.slots.register(
            { name: 'settings.section', id: 'git-branch-model', order: 50, label: '分支模型' },
            Panel
          )
        );
      },
    };
  },
});
