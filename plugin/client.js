// Settings panel for dsh-git-flow-manage. Plain-JS React (no build step).
// Talks only to /api/dsh-git-flow-manage via GET + query params.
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

    const card = {
      border: '1px solid var(--dsw-alias-border-subtle, #d9d9d9)',
      borderRadius: 8,
      padding: 12,
      marginBottom: 12,
      background: 'var(--dsw-alias-bg-elevated, transparent)',
    };
    const row = { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 8 };
    const input = {
      padding: '6px 8px',
      borderRadius: 6,
      border: '1px solid var(--dsw-alias-border-subtle, #cfcfcf)',
      background: 'var(--dsw-alias-bg-input, transparent)',
      color: 'var(--dsw-alias-text-primary, inherit)',
      minWidth: 200,
    };
    const btn = {
      padding: '6px 12px',
      borderRadius: 6,
      border: '1px solid var(--dsw-alias-border-subtle, #cfcfcf)',
      background: 'var(--dsw-alias-bg-input, transparent)',
      color: 'var(--dsw-alias-text-primary, inherit)',
      cursor: 'pointer',
    };
    const h3 = { fontSize: 14, fontWeight: 600, margin: '0 0 8px' };
    const pre = {
      margin: '8px 0 0',
      padding: 8,
      borderRadius: 6,
      background: 'var(--dsw-alias-bg-code, rgba(127,127,127,0.1))',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      fontSize: 12,
      maxHeight: 260,
      overflow: 'auto',
    };

    function Panel() {
      const [cwd, setCwd] = React.useState('');
      const [status, setStatus] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [type, setType] = React.useState('feature');
      const [name, setName] = React.useState('');
      const [worktree, setWorktree] = React.useState(false);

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

      return h(
        'div',
        { style: { maxWidth: 720 } },
        h('h2', { style: { fontSize: 16, margin: '0 0 4px' } }, 'Git branch model'),
        h(
          'p',
          { style: { fontSize: 12, opacity: 0.7, margin: '0 0 12px' } },
          'Select and standardize a branch model for a repository. Backed by a ported Rust core.'
        ),
        h(
          'div',
          { style: card },
          h('div', { style: h3 }, 'Repository'),
          h(
            'div',
            { style: row },
            h('input', {
              style: { ...input, flex: 1 },
              placeholder: '仓库路径（默认使用会话工作目录）',
              value: cwd,
              onChange: (e) => setCwd(e.target.value),
            }),
            h(
              'button',
              { style: btn, disabled: busy, onClick: () => guarded(() => getJson('/detect', base())) },
              '检测'
            ),
            h(
              'button',
              { style: btn, disabled: busy, onClick: () => guarded(() => getJson('/audit', base())) },
              '分支体检'
            )
          )
        ),
        h(
          'div',
          { style: card },
          h('div', { style: h3 }, '选择分支模型'),
          h(
            'div',
            { style: row },
            MODELS.map((m) =>
              h(
                'button',
                {
                  key: m.id,
                  style: btn,
                  disabled: busy,
                  onClick: () => guarded(() => getJson('/select', { ...base(), model: m.id })),
                },
                '应用 ' + m.label
              )
            )
          )
        ),
        h(
          'div',
          { style: card },
          h('div', { style: h3 }, '开分支'),
          h(
            'div',
            { style: row },
            h(
              'select',
              { style: input, value: type, onChange: (e) => setType(e.target.value) },
              TYPES.map((t) => h('option', { key: t, value: t }, t))
            ),
            h('input', {
              style: input,
              placeholder: '分支名，如 login',
              value: name,
              onChange: (e) => setName(e.target.value),
            }),
            h(
              'label',
              { style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 } },
              h('input', {
                type: 'checkbox',
                checked: worktree,
                onChange: (e) => setWorktree(e.target.checked),
              }),
              '新工作树'
            ),
            h(
              'button',
              {
                style: btn,
                disabled: busy || !name,
                onClick: () =>
                  guarded(() =>
                    getJson('/run', {
                      ...base(),
                      engine: 'gitflow',
                      command: type + '.start',
                      type,
                      name,
                      worktree: worktree ? '1' : '',
                    })
                  ),
              },
              '开始'
            )
          )
        ),
        status
          ? h('pre', { style: pre }, JSON.stringify(status, null, 2))
          : h('p', { style: { fontSize: 12, opacity: 0.6 } }, '尚无操作结果。')
      );
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('settings.section', () =>
          ctx.slots.register(
            { name: 'settings.section', id: 'git-branch-model', order: 50, label: '分支模型 / Branch model' },
            Panel
          )
        );
      },
    };
  },
});
