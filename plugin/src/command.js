// Host slash command `/git-branch-spec` — the transport the composer chip and
// the panel use to learn the CURRENT session's workspace repository. The handler
// reads the session's durable cwd (agent.session.header.cwd), so it always
// reflects the workspace the user is actually in (not a global guess).

import { COMMAND_DESCRIPTION, translateHostString } from './i18n.js';

export function registerCommand(adapter, service, i18n) {
  const lang = i18n ? i18n.lang() : 'en';
  return adapter.registerCommand({
    name: 'git-branch-spec',
    description: COMMAND_DESCRIPTION[lang] || COMMAND_DESCRIPTION.en,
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
        const text = String((e && e.message) || e);
        return { kind: 'error', text: i18n ? translateHostString(text, i18n.lang()) : text };
      }
    },
  });
}
