// HTTP routes for the settings panel: /api/dsh-git-flow-manage/*
// Registered as a fetch-style WebResourceRoute.

function jsonResponse(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

export function registerRoutes(ctx, service) {
  const resource = async (request) => {
    const url = new URL(request.url, 'http://localhost');
    const sub = url.pathname.replace('/api/dsh-git-flow-manage', '');
    try {
      if (request.method === 'GET' && sub === '/detect') {
        const cwd = url.searchParams.get('cwd') || service.defaultCwd;
        return jsonResponse(await service.detect(cwd));
      }
      if (request.method === 'POST') {
        let body = {};
        try {
          body = await request.json();
        } catch {
          body = {};
        }
        const cwd = body.cwd || service.defaultCwd;
        if (sub === '/select') return jsonResponse(await service.select(cwd, body.model, { shared: body.shared }));
        if (sub === '/audit') return jsonResponse(await service.audit(cwd));
        if (sub === '/run')
          return jsonResponse(
            await service.run(cwd, body.engine, body.command, body, undefined, body.type)
          );
      }
      return jsonResponse({ ok: false, error: 'not found: ' + sub }, 404);
    } catch (e) {
      return jsonResponse({ ok: false, error: String((e && e.message) || e) }, 500);
    }
  };

  return ctx.webServer.register({
    kind: 'prefix',
    path: '/api/dsh-git-flow-manage',
    resource,
  });
}
