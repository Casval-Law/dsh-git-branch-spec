// Settings panel for dsh-git-branch-spec. Plain-JS React (no build step).
// Entry can show in settings and/or sidebar (choice persisted in localStorage).
// Talks only to /api/dsh-git-branch-spec via GET + query params.
window.__ModuleLoader__.load({
  id: 'dsh-git-branch-spec',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const API = '/api/dsh-git-branch-spec';
    const LS_KEY = 'dsh-git-branch-spec.entryLocation';
    const LOCATIONS = [
      { id: 'both', label: '两边显示' },
      { id: 'sidebar', label: '仅侧边栏' },
      { id: 'settings', label: '仅设置' },
    ];
    const MODELS = [
      { id: 'git-flow', label: 'git-flow', note: '推荐 · 本地可用' },
      { id: 'github-flow', label: 'GitHub Flow', note: '本地可用' },
      { id: 'gitlab-flow', label: 'GitLab Flow', note: '本地可用' },
      { id: 'trunk-based', label: 'Trunk-based', note: '本地可用' },
    ];
    const TYPES = ['feature', 'release', 'hotfix', 'support'];

    function loadLocation() {
      try {
        const v = localStorage.getItem(LS_KEY);
        return LOCATIONS.some((l) => l.id === v) ? v : 'both';
      } catch {
        return 'both';
      }
    }
    function saveLocation(v) {
      try {
        localStorage.setItem(LS_KEY, v);
      } catch {
        /* ignore */
      }
    }

    // Shared UI state across the settings page, the sidebar button and the overlay.
    const store = { location: loadLocation(), overlayOpen: false, listeners: new Set() };
    function setStore(patch) {
      Object.assign(store, patch);
      for (const fn of store.listeners) fn();
    }
    function useStore() {
      const [, force] = React.useReducer((x) => x + 1, 0);
      React.useEffect(() => {
        const fn = () => force();
        store.listeners.add(fn);
        return () => store.listeners.delete(fn);
      }, []);
      return store;
    }
    // Set by apply() so the radio group can re-register slots immediately.
    let applyLocationFn = null;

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
      primary: {
        padding: '8px 14px',
        borderRadius: 6,
        border: '1px solid var(--dsw-alias-brand-primary)',
        background: 'var(--dsw-alias-brand-primary)',
        color: 'var(--dsw-alias-bg-base)',
        cursor: 'pointer',
        fontWeight: 600,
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

    function summarize(status) {
      if (!status) return null;
      if (status.ok === false) return [status.error || status.message || '操作失败'];
      const d = status.data || status;
      if (d && typeof d === 'object' && 'repo' in d) {
        return [
          `仓库：${d.repo ? '是' : '否'}`,
          `当前分支：${d.currentBranch ?? '（无）'}`,
          `git-flow 已初始化：${d.gitflow ? '是' : '否'}`,
          `本地分支：${(d.localBranches || []).join(', ') || '（无）'}`,
        ];
      }
      if (d && d.created) return [`已创建分支：${d.created}`, `起点：${d.startPoint || '（默认）'}`];
      if (d && d.initialized) return [`已应用分支模型，分支类型：${(d.branches || []).length} 个`, (d.branches || []).join(', ')];
      if (d && 'violations' in d) return [`体检完成：${d.branchCount ?? '?'} 个分支，${(d.violations || []).length} 处违规`, ...(d.violations || []).map((v) => `• ${v.branch}：${v.reason}`)];
      return [JSON.stringify(d, null, 2)];
    }

    function Panel({ inOverlay }) {
      const state = useStore();
      const [cwd, setCwd] = React.useState('');
      const [status, setStatus] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [type, setType] = React.useState('feature');
      const [name, setName] = React.useState('');
      const [capabilities, setCapabilities] = React.useState(null);

      async function guarded(fn) {
        setBusy(true);
        try {
          const out = await fn();
          setStatus(out && out.ok === false ? out : out);
          return out;
        } catch (e) {
          setStatus({ ok: false, error: String((e && e.message) || e) });
          return { ok: false, error: String((e && e.message) || e) };
        } finally {
          setBusy(false);
        }
      }

      React.useEffect(() => {
        let cancelled = false;
        (async () => {
          try {
            const caps = await getJson('/capabilities');
            if (!cancelled) setCapabilities(caps && (caps.data || caps));
          } catch {
            /* ignore */
          }
          if (!cancelled) await guarded(() => getJson('/detect', {}));
        })();
        return () => {
          cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);

      const base = () => (cwd ? { cwd } : {});
      const lines = summarize(status);
      const statusColor =
        status && status.ok === false
          ? 'var(--dsw-alias-state-error-primary)'
          : 'var(--dsw-alias-label-primary)';

      return h(
        'div',
        { style: { maxWidth: 720, color: 'var(--dsw-alias-label-primary)' } },
        h('h2', { style: { fontSize: 16, margin: '0 0 4px' } }, 'Git 分支规范'),
        h('p', { style: { ...S.muted, margin: '0 0 10px' } }, '三步：① 选仓库 → ② 选模型或一键推荐 → ③ 开分支 / 体检。'),
        h(
          'div',
          { style: S.card },
          h('div', { style: S.h3 }, '① 仓库'),
          h(
            'div',
            { style: S.row },
            h('input', {
              style: { ...S.input, flex: 1 },
              placeholder: '仓库路径（默认使用应用默认工作目录）',
              value: cwd,
              onChange: (e) => setCwd(e.target.value),
            }),
            h('button', { style: S.btn, disabled: busy, onClick: () => guarded(() => getJson('/detect', base())) }, '检测'),
            h('button', { style: S.btn, disabled: busy, onClick: () => guarded(() => getJson('/audit', base())) }, '分支体检')
          )
        ),
        h(
          'div',
          { style: S.card },
          h('div', { style: S.h3 }, '② 选择分支模型'),
          h(
            'div',
            { style: S.row, marginBottom: 4 },
            h(
              'button',
              {
                style: S.primary,
                disabled: busy,
                onClick: () =>
                  guarded(async () => {
                    const out = await getJson('/select', { ...base(), model: 'git-flow' });
                    await getJson('/detect', base());
                    return out;
                  }),
              },
              '一键初始化推荐模型（git-flow）'
            )
          ),
          h(
            'div',
            { style: S.row },
            MODELS.map((m) =>
              h(
                'button',
                { key: m.id, style: S.btn, disabled: busy, title: m.note, onClick: () => guarded(() => getJson('/select', { ...base(), model: m.id })) },
                '应用 ' + m.label
              )
            )
          ),
          h('p', { style: { ...S.muted, margin: '6px 0 0' } }, 'GitHub/GitLab/trunk-based 的本地命令已移植（无需外部 CLI）；forge/PR 相关不在范围内。面板「开分支」目前走 git-flow，git-town 命令可用助手工具执行。')
        ),
        h(
          'div',
          { style: S.card },
          h('div', { style: S.h3 }, '③ 开分支'),
          h(
            'div',
            { style: S.row },
            h('select', { style: S.input, value: type, onChange: (e) => setType(e.target.value) }, TYPES.map((t) => h('option', { key: t, value: t }, t))),
            h('input', { style: S.input, placeholder: '分支名，如 login', value: name, onChange: (e) => setName(e.target.value) }),
            h(
              'button',
              { style: S.btn, disabled: busy || !name, onClick: () => guarded(() => getJson('/run', { ...base(), engine: 'gitflow', command: type + '.start', type, name })) },
              busy ? '处理中…' : '开始'
            )
          ),
          h('p', { style: { ...S.muted, margin: '6px 0 0' } }, '需要独立工作树时，让助手调用 git_branch_model 工具。')
        ),
        h(
          'div',
          { style: S.card },
          h('div', { style: S.h3 }, '入口展示位置'),
          h(
            'div',
            { style: S.row, marginBottom: 0 },
            LOCATIONS.map((l) =>
              h(
                'label',
                { key: l.id, style: { display: 'flex', gap: 6, alignItems: 'center', fontSize: 13, marginRight: 12 } },
                h('input', {
                  type: 'radio',
                  name: 'entry-location',
                  checked: state.location === l.id,
                  onChange: () => {
                    saveLocation(l.id);
                    setStore({ location: l.id });
                    if (applyLocationFn) applyLocationFn(l.id);
                  },
                }),
                l.label
              )
            )
          ),
          h('p', { style: { ...S.muted, margin: '6px 0 0' } }, '至少保留一处入口（单选）。')
        ),
        lines
          ? h('pre', { style: { ...S.pre, color: statusColor } }, lines.join('\n'))
          : h('p', { style: S.muted }, busy ? '检测中…' : '尚无操作结果。')
      );
    }

    function SidebarButton() {
      const state = useStore();
      return h(
        'button',
        {
          style: S.btn,
          title: 'Git 分支规范',
          onClick: () => setStore({ overlayOpen: !state.overlayOpen }),
        },
        'Git 分支规范'
      );
    }

    function OverlayModal() {
      const state = useStore();
      React.useEffect(() => {
        if (!state.overlayOpen) return undefined;
        const onKey = (e) => {
          if (e.key === 'Escape') setStore({ overlayOpen: false });
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [state.overlayOpen]);
      if (!state.overlayOpen) return null;
      return h(
        'div',
        {
          role: 'dialog',
          'aria-modal': 'true',
          'aria-label': 'Git 分支规范',
          style: {
            position: 'fixed',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.35)',
            pointerEvents: 'auto',
            zIndex: 1000,
          },
          onClick: (e) => {
            if (e.target === e.currentTarget) setStore({ overlayOpen: false });
          },
        },
        h(
          'div',
          {
            style: {
              maxWidth: 760,
              width: '92%',
              maxHeight: '88vh',
              overflow: 'auto',
              padding: 16,
              borderRadius: 10,
              background: 'var(--dsw-alias-bg-overlay)',
              border: '1px solid var(--dsw-alias-border-l2)',
            },
          },
          h(
            'div',
            { style: { display: 'flex', justifyContent: 'flex-end', marginBottom: 4 } },
            h('button', { style: S.btn, onClick: () => setStore({ overlayOpen: false }) }, '关闭')
          ),
          h(Panel, { inOverlay: true })
        )
      );
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        const locDisposers = [];
        function clearLoc() {
          while (locDisposers.length) {
            const d = locDisposers.pop();
            try {
              if (typeof d === 'function') d();
            } catch {
              /* ignore */
            }
          }
        }
        function applyLocation(loc) {
          clearLoc();
          if (loc === 'both' || loc === 'settings') {
            locDisposers.push(
              ctx.slots.inject('settings.section', () =>
                ctx.slots.register({ name: 'settings.section', id: 'git-branch-spec', order: 50, label: 'Git 分支规范' }, Panel)
              )
            );
          }
          if (loc === 'both' || loc === 'sidebar') {
            locDisposers.push(
              ctx.slots.inject('sidebar.footer.action', () =>
                ctx.slots.register({ name: 'sidebar.footer.action', id: 'git-branch-spec', order: 10, label: 'Git 分支规范' }, SidebarButton)
              )
            );
          }
        }
        applyLocationFn = applyLocation;
        applyLocation(store.location);
        // Overlay modal is always registered; it renders only while open.
        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register({ name: 'shell.overlay', id: 'dsh-git-branch-spec.overlay', order: 60, label: 'Git 分支规范' }, OverlayModal)
        );
      },
    };
  },
});
