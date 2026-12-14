// Host slash command `/git-branch-spec` — the transport the composer chip and
// the panel use to learn the CURRENT session's workspace repository. The handler
// reads the session's durable cwd (agent.session.header.cwd), so it always
// reflects the workspace the user is actually in (not a global guess).

export function registerCommand(adapter, service) {
  return adapter.registerCommand({
    name: 'git-branch-spec',
    description: 'Show the current workspace repository for Git branch conventions',
    recordInput: false,
    handler: async ({ agent }) => {
      const cwd = agent && agent.session && agent.session.header ? agent.session.header.cwd : undefined;
      if (!cwd) {
        return { kind: 'success', text: JSON.stringify({ cwd: '', repo: false }) };
      }
      try {
        const d = await service.detect(cwd);
        return { kind: 'success', text: JSON.stringify(d) };
      } catch (e) {
        return { kind: 'error', text: String((e && e.message) || e) };
      }
    },
  });
}
