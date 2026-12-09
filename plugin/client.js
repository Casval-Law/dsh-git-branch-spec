// dsh-git-branch-spec client entry.
// Sidebar entry = `sidebar.panellist` icon + a `main` panel (DSH-native navigation),
// NOT a footer button. Settings entry = `settings.section`. Styling follows the DSH
// settings row language (see @michengai/dsh-archive-manager as reference); only
// --dsw-alias-* tokens are used, no client packages are imported.
window.__ModuleLoader__.load({
  id: 'dsh-git-branch-spec',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const API = '/api/dsh-git-branch-spec';
    const PANEL_ID = 'git-branch-spec';
    const LS_LOC = 'dsh-git-branch-spec.entryLocation';
    const LS_REPO = 'dsh-git-branch-spec.repo';
    const LOCATIONS = [
      { value: 'both', label: '两边显示' },
      { value: 'sidebar', label: '仅侧边栏' },
      { value: 'settings', label: '仅设置' },
    ];
    const MODELS = [
      { id: 'git-flow', label: 'git-flow' },
      { id: 'github-flow', label: 'GitHub Flow' },
      { id: 'gitlab-flow', label: 'GitLab Flow' },
      { id: 'trunk-based', label: 'Trunk-based' },
    ];
    const TYPES = ['feature', 'release', 'hotfix', 'support'];

    const STYLE_ID = 'dgbm-style';
    const CSS = `
.dgbm_page{box-sizing:border-box;height:100%;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:18px;padding:24px clamp(20px,4vw,44px) 40px;font:inherit;color:var(--dsw-alias-label-primary)}
.dgbm_page>*{width:100%;max-width:820px;margin-left:auto;margin-right:auto}
.dgbm_h2{font-size:15px;font-weight:600;line-height:22px;margin:0}
.dgbm_sub{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);margin:2px 0 0}
.dgbm_section{display:flex;flex-direction:column;gap:8px;padding-top:14px;border-top:0.5px solid var(--dsw-alias-border-l1)}
.dgbm_section:first-of-type{border-top:none;padding-top:0}
.dgbm_title{font-size:13px;font-weight:600;line-height:20px;color:var(--dsw-alias-label-primary)}
.dgbm_desc{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dgbm_row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dgbm_label_box{display:flex;flex-direction:column;gap:2px;min-width:0}
.dgbm_input,.dgbm_select{box-sizing:border-box;height:28px;padding:0 8px;border-radius:6px;border:0.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;outline:none;min-width:180px}
.dgbm_input:focus,.dgbm_select:focus{border-color:var(--dsw-alias-brand-primary)}
.dgbm_btn{box-sizing:border-box;height:28px;padding:0 12px;border-radius:6px;border:0.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;cursor:pointer}
.dgbm_btn:hover{background:var(--dsw-alias-bg-layer-1)}
.dgbm_btn:disabled{opacity:.5;cursor:default}
.dgbm_btn_primary{box-sizing:border-box;height:28px;padding:0 14px;border-radius:6px;border:0.5px solid var(--dsw-alias-brand-primary);background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);font:inherit;font-size:13px;font-weight:500;cursor:pointer}
.dgbm_btn_primary:disabled{opacity:.5;cursor:default}
.dgbm_seg{display:inline-flex;border:0.5px solid var(--dsw-alias-border-l2);border-radius:7px;overflow:hidden}
.dgbm_seg_btn{height:26px;padding:0 12px;border:none;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer}
.dgbm_seg_btn+.dgbm_seg_btn{border-left:0.5px solid var(--dsw-alias-border-l2)}
.dgbm_seg_on{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-weight:500}
.dgbm_result{white-space:pre-wrap;word-break:break-word;font:inherit;font-size:12px;line-height:18px;padding:10px 12px;border-radius:6px;background:var(--dsw-alias-bg-layer-1);border:0.5px solid var(--dsw-alias-border-l1);max-height:260px;overflow:auto}
.dgbm_ok{color:var(--dsw-alias-state-success-primary)}
.dgbm_err{color:var(--dsw-alias-state-error-primary)}
`;
    function ensureStyle() {
      if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return;
      if (document.getElementById(STYLE_ID) !== null) return;
      if (typeof document.createElement !== 'function') return;
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = CSS;
      (document.head ?? document.documentElement)?.appendChild?.(style);
    }

    function loadLocation() {
      try {
        const v = localStorage.getItem(LS_LOC);
        return LOCATIONS.some((l) => l.value === v) ? v : 'both';
      } catch {
        return 'both';
      }
    }
    function saveLocation(v) {
      try {
        localStorage.setItem(LS_LOC, v);
      } catch {}
    }
    function loadRepo() {
      try {
        return localStorage.getItem(LS_REPO) || '';
      } catch {
        return '';
      }
    }
    function saveRepo(v) {
      try {
        if (v) localStorage.setItem(LS_REPO, v);
      } catch {}
    }

    async function getJson(sub, params) {
      const qs = new URLSearchParams();
      Object.entries(params || {}).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
      });
      const r = await fetch(API + sub + (qs.toString() ? '?' + qs.toString() : ''));
      return r.json();
    }

    // Client context (set in apply) for native directory picker.
    let uiCtx = null;
    async function pickDirectory() {
      try {
        const ui = uiCtx && typeof uiCtx.get === 'function' ? uiCtx.get('uiWorkspace') : null;
        if (ui && typeof ui.pickDirectory === 'function') return await ui.pickDirectory();
      } catch {}
      return null;
    }

    // Shared location state across main panel + settings page.
    const store = { location: loadLocation(), listeners: new Set() };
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
    let applyLocationFn = null;

    function BranchIcon(props) {
      const size = props && typeof props.size === 'number' ? props.size : 16;
      const active = !!(props && props.active);
      const color = active ? 'var(--dsw-alias-brand-primary)' : 'currentColor';
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 16 16', 'aria-hidden': true, style: { display: 'block', color } },
        h('circle', { cx: 4, cy: 3.5, r: 1.9, fill: 'currentColor' }),
        h('circle', { cx: 4, cy: 12.5, r: 1.9, fill: 'currentColor' }),
        h('circle', { cx: 12, cy: 8, r: 1.9, fill: 'currentColor' }),
        h('path', { d: 'M4 5.4V10.6', stroke: 'currentColor', strokeWidth: 1.6, fill: 'none', strokeLinecap: 'round' }),
        h('path', { d: 'M4 6C4 8.4 12 6.4 12 8', stroke: 'currentColor', strokeWidth: 1.5, fill: 'none', strokeLinecap: 'round' })
      );
    }

    function Segmented(props) {
      const { value, onChange, options, disabled } = props;
      return h(
        'div',
        { className: 'dgbm_seg', role: 'group', 'aria-label': '入口展示位置' },
        options.map((o) =>
          h(
            'button',
            { key: o.value, type: 'button', disabled, className: 'dgbm_seg_btn' + (value === o.value ? ' dgbm_seg_on' : ''), onClick: () => onChange(o.value) },
            o.label
          )
        )
      );
    }

    function summarize(status) {
      if (!status) return null;
      if (status.ok === false) return status.error || status.message || '操作失败';
      const d = status.data || status;
      if (d && typeof d === 'object' && 'repo' in d) {
        return [
          `仓库：${d.repo ? '是' : '否'}`,
          `当前分支：${d.currentBranch ?? '（无）'}`,
          `git-flow 已初始化：${d.gitflow ? '是' : '否'}`,
          `本地分支：${(d.localBranches || []).join(', ') || '（无）'}`,
        ].join('\n');
      }
      if (d && d.created) return `已创建分支：${d.created}\n起点：${d.startPoint || '（默认）'}`;
      if (d && d.initialized) return `已应用分支模型（${(d.branches || []).length} 个分支类型）\n${(d.branches || []).join(', ')}`;
      if (d && 'violations' in d) return `体检完成：${d.branchCount ?? '?'} 个分支，${(d.violations || []).length} 处违规\n${(d.violations || []).map((v) => `• ${v.branch}：${v.reason}`).join('\n')}`;
      return JSON.stringify(d, null, 2);
    }

    function Panel() {
      const state = useStore();
      const [cwd, setCwd] = React.useState(loadRepo());
      const [status, setStatus] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [type, setType] = React.useState('feature');
      const [name, setName] = React.useState('');

      async function guarded(fn) {
        setBusy(true);
        try {
          const out = await fn();
          setStatus(out);
          return out;
        } catch (e) {
          const err = { ok: false, error: String((e && e.message) || e) };
          setStatus(err);
          return err;
        } finally {
          setBusy(false);
        }
      }
      function applyPath(p) {
        if (!p) return;
        setCwd(p);
        saveRepo(p);
        guarded(() => getJson('/detect', { cwd: p }));
      }
      async function chooseDir() {
        const p = await pickDirectory();
        if (p) applyPath(p);
      }
      React.useEffect(() => {
        let cancelled = false;
        (async () => {
          let path = loadRepo();
          if (!path) {
            try {
              const def = await getJson('/default');
              const d = def && (def.data || def);
              if (d && d.cwd) path = d.cwd;
            } catch {}
          }
          if (cancelled) return;
          if (path) {
            setCwd(path);
            saveRepo(path);
            await guarded(() => getJson('/detect', { cwd: path }));
          }
        })();
        return () => {
          cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);

      const base = () => (cwd ? { cwd } : {});
      const text = summarize(status);
      const cls = status && status.ok === false ? 'dgbm_result dgbm_err' : 'dgbm_result' + (status ? ' dgbm_ok' : '');

      return h(
        'div',
        { className: 'dgbm_page' },
        h('div', null, h('h2', { className: 'dgbm_h2' }, 'Git 分支规范'), h('div', { className: 'dgbm_sub' }, '三步：① 选仓库 → ② 选模型或一键推荐 → ③ 开分支 / 体检。')),
        h(
          'section',
          { className: 'dgbm_section' },
          h('div', { className: 'dgbm_title' }, '① 仓库'),
          h(
            'div',
            { className: 'dgbm_row' },
            h('input', { className: 'dgbm_input', style: { flex: 1 }, placeholder: '仓库路径', value: cwd, onChange: (e) => setCwd(e.target.value) }),
            h('button', { className: 'dgbm_btn', onClick: chooseDir }, '选择目录'),
            h('button', { className: 'dgbm_btn', disabled: busy, onClick: () => guarded(() => getJson('/detect', base())) }, '检测'),
            h('button', { className: 'dgbm_btn', disabled: busy, onClick: () => guarded(() => getJson('/audit', base())) }, '分支体检')
          ),
          cwd ? h('div', { className: 'dgbm_desc' }, '当前路径：' + cwd) : h('div', { className: 'dgbm_desc' }, '未选择仓库，可点「选择目录」。')
        ),
        h(
          'section',
          { className: 'dgbm_section' },
          h('div', { className: 'dgbm_title' }, '② 选择分支模型'),
          h(
            'div',
            { className: 'dgbm_row' },
            h('button', { className: 'dgbm_btn_primary', disabled: busy, onClick: () => guarded(async () => { const o = await getJson('/select', { ...base(), model: 'git-flow' }); await getJson('/detect', base()); return o; }) }, '一键初始化推荐模型（git-flow）')
          ),
          h(
            'div',
            { className: 'dgbm_row' },
            MODELS.map((m) => h('button', { key: m.id, className: 'dgbm_btn', disabled: busy, onClick: () => guarded(() => getJson('/select', { ...base(), model: m.id })) }, '应用 ' + m.label))
          ),
          h('div', { className: 'dgbm_desc' }, 'GitHub/GitLab/trunk-based 本地命令已移植（无需外部 CLI）；forge/PR 不在范围。git-town 命令经助手工具执行。')
        ),
        h(
          'section',
          { className: 'dgbm_section' },
          h('div', { className: 'dgbm_title' }, '③ 开分支'),
          h(
            'div',
            { className: 'dgbm_row' },
            h('select', { className: 'dgbm_select', style: { minWidth: 120 }, value: type, onChange: (e) => setType(e.target.value) }, TYPES.map((t) => h('option', { key: t, value: t }, t))),
            h('input', { className: 'dgbm_input', placeholder: '分支名，如 login', value: name, onChange: (e) => setName(e.target.value) }),
            h('button', { className: 'dgbm_btn', disabled: busy || !name, onClick: () => guarded(() => getJson('/run', { ...base(), engine: 'gitflow', command: type + '.start', type, name })) }, busy ? '处理中…' : '开始')
          ),
          h('div', { className: 'dgbm_desc' }, '需要独立工作树时，让助手调用 git_branch_model 工具。')
        ),
        h(
          'section',
          { className: 'dgbm_section' },
          h(
            'div',
            { className: 'dgbm_row', style: { justifyContent: 'space-between' } },
            h('div', { className: 'dgbm_label_box' }, h('span', { className: 'dgbm_title' }, '入口展示位置'), h('span', { className: 'dgbm_desc' }, '至少保留一处入口（单选）。')),
            h(Segmented, {
              value: state.location,
              options: LOCATIONS,
              onChange: (v) => {
                saveLocation(v);
                setStore({ location: v });
                if (applyLocationFn) applyLocationFn(v);
              },
            })
          )
        ),
        text ? h('div', { className: cls }, text) : h('div', { className: 'dgbm_desc' }, busy ? '检测中…' : '尚无操作结果。')
      );
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        uiCtx = ctx;
        ensureStyle();
        const disposers = [];
        function clearAll() {
          while (disposers.length) {
            const d = disposers.pop();
            try {
              if (typeof d === 'function') d();
            } catch {}
          }
        }
        function mountFor(loc) {
          clearAll();
          const sidebar = loc === 'both' || loc === 'sidebar';
          const settings = loc === 'both' || loc === 'settings';
          if (sidebar) {
            disposers.push(
              ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL_ID }, Panel))
            );
            disposers.push(
              ctx.slots.inject('sidebar.panellist', () =>
                ctx.slots.register({ name: 'sidebar.panellist', id: PANEL_ID, order: 6, label: () => 'Git 分支规范' }, (op) => h(BranchIcon, op))
              )
            );
          } else {
            try {
              const layout = typeof ctx.get === 'function' ? ctx.get('layout') : null;
              if (layout && layout.panelInfo && typeof layout.selectPanel === 'function' && typeof layout.panelInfo.getSnapshot === 'function' && layout.panelInfo.getSnapshot().activePanelId === PANEL_ID) {
                layout.selectPanel(null);
              }
            } catch {}
          }
          if (settings) {
            disposers.push(
              ctx.slots.inject('settings.section', () =>
                ctx.slots.register({ name: 'settings.section', id: PANEL_ID, order: 50, label: 'Git 分支规范' }, Panel)
              )
            );
          }
        }
        applyLocationFn = mountFor;
        mountFor(store.location);
      },
    };
  },
});
