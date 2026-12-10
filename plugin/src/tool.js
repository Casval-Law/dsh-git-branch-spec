// The `git_branch_model` agent tool. One operation set, shared with the panel.

export function registerTool(ctx, service) {
  const definition = {
    name: 'git_branch_model',
    description:
      'Select and manage a Git branch model for the current repository: detect the active model/config, select a model (git-flow / GitHub Flow / GitLab Flow / trunk-based), audit branch names against the model, run branch commands, and decide the branch for pending changes. All engines are ported locally (Rust); no external git-town/git-flow CLI is required.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        action: {
          type: 'string',
          enum: ['detect', 'select', 'audit', 'run', 'ensure-branch'],
          description:
            'detect: inspect repo/config; select: apply a branch model; audit: check branch names; run: execute a branch command; ensure-branch: decide which branch the pending changes should live on (create/switch as needed, or ask the user when unsure).',
        },
        model: {
          type: 'string',
          enum: ['git-flow', 'github-flow', 'gitlab-flow', 'trunk-based'],
          description: 'Model for action=select.',
        },
        engine: {
          type: 'string',
          enum: ['gitflow', 'gittown'],
          description: 'Engine for action=run.',
        },
        command: {
          type: 'string',
          description:
            "Command for action=run, e.g. 'feature.start', 'release.finish', 'feature.list', or a git-town command for engine=gittown.",
        },
        type: {
          type: 'string',
          description: 'Branch type (feature/release/hotfix/support) for a git-flow start with worktree.',
        },
        name: { type: 'string', description: 'Short branch name for start/finish.' },
        intent: {
          type: 'string',
          description: 'Short description of the pending work, for action=ensure-branch (helps pick the target branch).',
        },
        base: { type: 'string', description: 'Optional start point override for a start.' },
        args: {
          type: 'array',
          items: { type: 'string' },
          description: 'Arguments for engine=gittown commands (e.g. branch name, parent branch).',
        },
        worktree: {
          type: 'boolean',
          description: 'Start the new branch in an isolated worktree (git-flow start).',
        },
        shared: {
          type: 'boolean',
          description: 'Write a committable .gitflow file when selecting git-flow.',
        },
        cwd: { type: 'string', description: 'Repository directory; defaults to the session directory.' },
      },
      required: ['action'],
    },
    output: {
      schema: { type: 'object' },
      render(_args, value) {
        const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
        return [{ type: 'text', text }];
      },
    },
    async execute(args, exec) {
      const cwd = args.cwd || (await service.cwdFor(exec.agent));
      switch (args.action) {
        case 'detect':
          return service.detect(cwd);
        case 'audit':
          return service.audit(cwd);
        case 'select':
          return service.select(cwd, args.model, { shared: args.shared });
        case 'run':
          return service.run(
            cwd,
            args.engine,
            args.command,
            { name: args.name, base: args.base, worktree: args.worktree, shared: args.shared, args: args.args },
            exec.agent,
            args.type
          );
        case 'ensure-branch':
          return service.ensureBranch(cwd, { type: args.type, name: args.name, intent: args.intent });
        default:
          throw new Error('unknown action: ' + args.action);
      }
    },
  };
  return ctx.tools.register(definition);
}
