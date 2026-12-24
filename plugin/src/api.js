// HTTP routes for the settings panel: /api/dsh-git-branch-spec/*
// Registered as a fetch-style WebResourceRoute (GET/HEAD only, so all params
// travel in the query string).

import { createRevisionHub } from './watch.js';

function jsonResponse(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export function registerRoutes(adapter, service) {
  // Revision hub for the refresh channel (ADR 0017): created once per route
  // registration; the host half may also call notify on known mutations.
  const hub = createRevisionHub({ revOf: async (cwd) => { try { const r = await service.repoRev(cwd); return (r && r.data && r.data.rev) || ''; } catch { return ''; } } });
  const clients = new Set();
  function sseResponse(request, cwd) {
    const enc = new TextEncoder();
    let sub = null;
    let hb = null;
    const stream = new ReadableStream({
      start(controller) {
        let closed = false;
        const send = (text) => { if (closed) return; try { controller.enqueue(enc.encode(text)); } catch { closed = true; } };
        const cleanup = () => {
          if (closed) { /* still run cleanup once below */ }
          if (sub) { try { sub.close(); } catch {} sub = null; }
          if (hb) { clearInterval(hb); hb = null; }
          clients.delete(cleanup);
          closed = true;
          try { controller.close(); } catch {}
        };
        clients.add(cleanup);
        send('retry: 1500\n\n');
        sub = hub.subscribe(cwd, (ev) => {
          if (!ev || !ev.rev) return;
          if (!closed) send('event: state\ndata: ' + JSON.stringify({ cwd, rev: ev.rev }) + '\n\n');
        });
        hb = setInterval(() => { if (!closed) send(': hb\n\n'); }, 20000);
        if (hb.unref) hb.unref();
        if (request && request.signal) {
          try { request.signal.addEventListener('abort', cleanup, { once: true }); } catch {}
        }
      },
      cancel() {
        if (sub) { try { sub.close(); } catch {} sub = null; }
        if (hb) { clearInterval(hb); hb = null; }
        for (const c of [...clients]) c();
      },
    });
    return new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache, no-transform', 'connection': 'keep-alive' } });
  }
  service._hub = hub;

  const resource = async (request) => {
    const url = new URL(request.url, 'http://localhost');
    const q = url.searchParams;
    const sub = url.pathname.replace('/api/dsh-git-branch-spec', '');
    const cwd = q.get('cwd') || service.defaultCwd;
    try {
      if (sub === '/capabilities') return jsonResponse(await service.capabilities());
      if (sub === '/default') return jsonResponse(await service.defaultRepo());
      if (sub === '/overview') return jsonResponse(await service.overview(cwd));
      if (sub === '/watch') return jsonResponse(await service.repoRev(cwd));
      if (sub === '/events') return sseResponse(request, cwd);
      if (sub === '/detect') return jsonResponse(await service.detect(cwd));
      if (sub === '/model/status') return jsonResponse(await service.modelStatus(cwd));
      if (sub === '/model/apply')
        return jsonResponse(await service.applyModel(cwd, q.get('model'), q.get('convert') === '1'));
      if (sub === '/model/clear') return jsonResponse(await service.clearModel(cwd));
      if (sub === '/model/reconcile') return jsonResponse(await service.reconcile(cwd));
      if (sub === '/branch/create')
        return jsonResponse(await service.createBranch(cwd, q.get('model'), q.get('type'), q.get('name')));
      if (sub === '/branches') return jsonResponse(await service.listBranches(cwd));
      if (sub === '/branch/switch')
        return jsonResponse(await service.switchBranch(cwd, q.get('branch'), { mode: q.get('mode') || '' }));
      if (sub === '/branch/switch-plan') return jsonResponse(await service.switchPlan(cwd, q.get('branch')));
      if (sub === '/branch/rename')
        return jsonResponse(await service.renameBranch(cwd, q.get('from'), q.get('to')));
      if (sub === '/branch/delete')
        return jsonResponse(await service.deleteBranch(cwd, q.get('branch'), { force: q.get('force') === '1' }));
      if (sub === '/branch/cleanup') return jsonResponse(await service.cleanupMerged(cwd));
      if (sub === '/task/plan') return jsonResponse(await service.taskBranchPlan(cwd, { intent: q.get('intent') || '' }));
      if (sub === '/guard/status') return jsonResponse(await service.hookStatus(cwd));
      if (sub === '/guard/install') return jsonResponse(await service.installHooks(cwd));
      if (sub === '/guard/uninstall') return jsonResponse(await service.uninstallHooks(cwd));
      if (sub === '/branch/migrate')
        return jsonResponse(
          await service.migrateToTopic(cwd, {
            name: q.get('name') || '',
            type: q.get('type') || '',
            intent: q.get('intent') || '',
            includeCommits: q.get('includeCommits') === '1',
          })
        );
      if (sub === '/repo/init') return jsonResponse(await service.initRepo(cwd));
      if (sub === '/repo/commit')
        return jsonResponse(await service.commitAll(cwd, q.get('message')));
      if (sub === '/merge/status') return jsonResponse(await service.mergeStatus(cwd, q.get('branch'), q.get('into')));
      if (sub === '/merge/readiness') return jsonResponse(await service.mergeReadiness(cwd, q.get('branch'), q.get('into')));
      if (sub === '/worktree/keep') return jsonResponse(await service.setKeepUncommitted(cwd, q.get('path'), q.get('on') === '1'));
      if (sub === '/merge/run')
        return jsonResponse(await service.mergeBranch(cwd, q.get('branch'), q.get('into'), { mode: q.get('mode') || '' }));
      if (sub === '/audit') return jsonResponse(await service.audit(cwd));
      if (sub === '/select')
        return jsonResponse(await service.select(cwd, q.get('model'), { shared: q.get('shared') === '1' }));
      if (sub === '/run')
        return jsonResponse(
          await service.run(
            cwd,
            q.get('engine'),
            q.get('command'),
            {
              name: q.get('name') || undefined,
              base: q.get('base') || undefined,
              worktree: q.get('worktree') === '1',
              shared: q.get('shared') === '1',
            },
            undefined,
            q.get('type') || undefined
          )
        );
      return jsonResponse({ ok: false, error: 'not found: ' + sub }, 404);
    } catch (e) {
      return jsonResponse({ ok: false, error: String((e && e.message) || e) }, 500);
    }
  };

  return adapter.registerWebRoute({
    kind: 'prefix',
    path: '/api/dsh-git-branch-spec',
    resource,
  });
}
