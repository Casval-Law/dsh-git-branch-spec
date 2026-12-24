// The `git_branch_model` agent tool. One operation set, shared with the panel.

import { localizeDeep, localizeToolDefinition, translateHostString } from './i18n.js';

// Agent-tool actions that can move HEAD or refs; after a successful execution
// the revision hub is poked so the composer chip / popover / panel refresh
// without waiting for focus or a polling tick (ADR 0017).
const MUTATING_ACTIONS = new Set(['select', 'run', 'ensure-branch', 'create', 'switch', 'rename', 'delete', 'merge', 'guard', 'model-choice']);

export function registerTool(adapter, service, i18n) {
  async function runTool(args, exec) {
    const cwd = args.cwd || (await service.cwdFor(exec.agent));
    const out = await definition.executeInner(cwd, args, exec);
    // Known mutations: wake the refresh channel so open surfaces re-read now.
    try {
      if (service._hub && MUTATING_ACTIONS.has(args.action) && out && out.ok !== false) service._hub.notify(cwd);
    } catch {}
    return out;
  }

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
          enum: ['detect', 'select', 'audit', 'run', 'ensure-branch', 'task-plan', 'create', 'switch', 'rename', 'delete', 'merge', 'merge-status', 'version-policy', 'model-choice', 'guard', 'migrate-to-topic'],
          description:
            'detect: inspect repo/config; select: apply a branch model; audit: check branch names; run: execute a branch command; ensure-branch: decide where pending changes belong; task-plan: read-only plan after the user states a task (current branch, unmerged candidates, suggested type/name); when it returns needInput reason "no-model", ask the user whether to select a branch model (see modelChoices) — if they decline, record it with action=model-choice and carry on with the task in plain git (never stop the task); if reason "model-disabled", the plugin stays out of the way; merge-status: readiness plus versionAdvice (if status is "needs-policy", you may ask the user to choose a version rule from versionAdvice.choices — include a "not now" option recorded with action=version-policy defer:true, after which do not ask every time); version-policy: read or save the user-approved version bump rule (versionRule), never assume one before the user chooses; switch/rename/delete/merge: branch operations (rename/delete/merge need confirmation).',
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
        name: { type: 'string', description: 'Short branch name (start/finish, or the source branch for rename/delete/switch).' },
        to: { type: 'string', description: 'New branch name for action=rename.' },
        into: { type: 'string', description: 'Target branch override for action=merge / merge-status (e.g. merge a sub-branch back into its task branch).' },
        force: { type: 'boolean', description: 'For action=delete: allow deleting an unmerged branch after the user confirmed.' },
        guardAction: {
          type: 'string',
          enum: ['status', 'install', 'uninstall'],
          description: 'For action=guard: report, install or remove the submission-protection check (plain-language name for the pre-commit check in .git/hooks).',
        },
        includeCommits: {
          type: 'boolean',
          description:
            'For action=migrate-to-topic: also move local unpushed commits off the long-lived branch (rewinds it to its upstream; requires confirm).',
        },
        intent: {
          type: 'string',
          description: 'Short description of the pending work, for action=task-plan / ensure-branch (helps pick the target branch and suggest a type/name).',
        },
        versionRule: {
          type: 'string',
          enum: ['semver', 'semver-always', 'always-patch', 'manual'],
          description: 'For action=version-policy: the version bump rule the user explicitly chose from the choices returned in merge-status versionAdvice. Omit to read the current rule.',
        },
        defer: {
          type: 'boolean',
          description: 'For action=version-policy: record that the user chose "not now" for the version rule, so it is not asked again every time.',
        },
        choice: {
          type: 'string',
          enum: ['not-now', 'disabled', 'reset'],
          description: 'For action=model-choice: not-now = user declined this time (task continues); disabled = user never wants a model in this repo; reset = clear the stored choice.',
        },
        base: { type: 'string', description: 'Optional start point override for a start / create (e.g. fork a sub-branch from the current task branch).' },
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
        confirm: {
          type: 'boolean',
          description:
            'Set true to actually perform a flagged high-risk action (model conversion via select, or a *.finish command via run) after the user confirmed the preview. Without it those actions return needConfirm and do not execute.',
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
    execute(args, exec) {
      return runTool(args, exec);
    },
    async executeInner(cwd, args, exec) {
      switch (args.action) {
        case 'detect':
          return service.detect(cwd);
        case 'audit':
          return service.audit(cwd);
        case 'select': {
          const status = await service.modelStatus(cwd);
          const cur = status && status.data && status.data.effectiveModel;
          if (cur && args.model && cur !== args.model && !args.confirm) {
            return {
              ok: false,
              needConfirm: true,
              action: 'select',
              from: cur,
              to: args.model,
              effects: '功能：清除旧引擎配置，写入新模型配置，按新模型补建必需的长期分支。',
              risks: '边界：不删除任何旧分支（如 develop 变为普通分支）。\n影响：只改配置与分支引用，不提交工作区改动。',
              hint: '功能：这是模型转换。\n下一步：先用提问工具向用户确认。\n下一步：用户同意后带 confirm:true 重新调用。',
            };
          }
          return service.select(cwd, args.model, { shared: args.shared });
        }
        case 'run': {
          const cmd = String(args.command || '');
          // Destructive / merge-ending commands: git-flow *.finish; Git Town ship/kill/prune.
          const HIGH_RISK = { finish: 1, ship: 1, kill: 1, prune: 1 };
          const isHighRisk = /\.finish$/.test(cmd) || HIGH_RISK[cmd];
          if (isHighRisk && !args.confirm) {
            return {
              ok: false,
              needConfirm: true,
              action: 'run',
              command: cmd,
              effects: '功能：执行收尾/合并。\n影响：可能合并到上级分支、删除或改写分支引用。',
              risks: '风险：会改变分支结构且不易撤销。\n下一步：确认后执行。',
              hint: '功能：这是收尾/合并类高危命令。\n下一步：先用提问工具向用户确认。\n下一步：同意后带 confirm:true 重新调用。',
            };
          }
          return service.run(
            cwd,
            args.engine,
            args.command,
            { name: args.name, base: args.base, worktree: args.worktree, shared: args.shared, args: args.args },
            exec.agent,
            args.type
          );
        }
        case 'ensure-branch':
          return service.ensureBranch(cwd, { type: args.type, name: args.name, intent: args.intent });
        case 'task-plan':
          return service.taskBranchPlan(cwd, { intent: args.intent });
        case 'create': {
          const st = await service.modelStatus(cwd);
          const model = args.model || (st.data && st.data.effectiveModel);
          if (!model) {
            const ms = await service.modelStatus(cwd);
            return ms.data && ms.data.modelChoice === 'disabled'
              ? { ok: false, error: '分支模型已停用；插件不介入，不建分支' }
              : { ok: false, error: '还没有分支模型：按 task-plan 的提示处理（用户选「这次先不用」就照常做任务，不要因此建分支）' };
          }
          return service.createBranch(cwd, model, args.type, args.name, args.base);
        }
        case 'switch':
          return service.switchBranch(cwd, args.name);
        case 'rename': {
          if (!args.confirm) {
            return {
              ok: false,
              needConfirm: true,
              action: 'rename',
              from: args.name,
              to: args.to,
              effects: '重命名本地分支',
              risks: '风险：改名会改变分支引用名。\n边界：不改变提交历史。',
              hint: '确认后带 confirm:true 重新调用。',
            };
          }
          return service.renameBranch(cwd, args.name, args.to);
        }
        case 'delete': {
          if (!args.confirm) {
            return {
              ok: false,
              needConfirm: true,
              action: 'delete',
              branch: args.name,
              effects: '删除本地分支',
              risks: '风险：不可逆。\n影响：未合并分支会丢失其提交。',
              hint: '下一步：确认后带 confirm:true 重新调用。\n下一步：若服务返回未合并提示，再带 force:true。',
            };
          }
          const r = await service.deleteBranch(cwd, args.name, { force: !!args.force });
          if (r && r.needConfirm) {
            return { ...r, hint: '该分支有未合并提交，确认删除请带 force:true 重新调用。' };
          }
          return r;
        }
        case 'merge-status':
          return service.mergeReadiness(cwd, args.name, args.into);
        case 'version-policy':
          return service.versionPolicy(cwd, args.versionRule, { defer: !!args.defer });
        case 'model-choice':
          return service.setModelChoice(cwd, args.choice);
        case 'guard': {
          const sub = String(args.guardAction || 'status');
          if (sub === 'status') return service.hookStatus(cwd);
          if (sub !== 'install' && sub !== 'uninstall') return { ok: false, error: 'unknown guardAction: ' + sub };
          if (!args.confirm) {
            return {
              ok: false,
              needConfirm: true,
              action: sub === 'install' ? 'guard-install' : 'guard-uninstall',
              effects: sub === 'install' ? '开启提交保护：在长期分支上直接提交、或把分支合到不允许的地方时，提交会被拦下并提示该怎么做' : '关闭提交保护',
              risks: '会改动仓库 .git/hooks 下的设置文件；原有设置会备份并继续生效，关闭时还原',
              hint: '确认后带 confirm:true 重新调用。',
            };
          }
          return sub === 'install' ? service.installHooks(cwd) : service.uninstallHooks(cwd);
        }
        case 'migrate-to-topic':
          return service.migrateToTopic(cwd, {
            name: args.name,
            type: args.type,
            intent: args.intent,
            includeCommits: !!args.includeCommits,
          });
        case 'merge': {
          const st = await service.mergeStatus(cwd, args.name, args.into);
          if (!st.data || !st.data.mergeable) return { ok: false, error: 'not mergeable: ' + ((st.data && st.data.reason) || 'unknown'), data: st.data };
          if (st.data.blockedByUncommitted) {
            const list = (st.data.uncommittedItems || []).filter((x) => x.category === 'uncommitted').map((x) => x.path).join('、');
            return { ok: false, error: 'worktree-not-clean', hint: '影响：有未提交项' + (list ? '：' + list : '') + '，合并被拦住。\n下一步：在面板的未提交表格里「纳入暂不提交」，或先提交后再合并。', data: st.data };
          }
          if (!args.confirm) {
            return {
              ok: false,
              needConfirm: true,
              action: 'merge',
              branch: st.data.branch,
              into: st.data.target,
              effects: '把该分支本地合并到 ' + st.data.target,
              risks: '风险：会改变目标分支历史。\n边界：不推送，不删除分支。' + (st.data.deferredCount ? '\n影响：有 ' + st.data.deferredCount + ' 项用户决议暂不提交，不会进入合并。' : ''),
              hint: '确认后带 confirm:true 重新调用。',
            };
          }
          return service.mergeBranch(cwd, args.name, args.into);
        }
        default:
          throw new Error('unknown action: ' + args.action);
      }
    },
  };
  if (!i18n) return adapter.registerTool(definition);
  const rawExecute = definition.execute;
  const localized = localizeToolDefinition(definition, i18n.lang());
  localized.execute = async (...args) => {
    try {
      const result = await rawExecute.apply(definition, args);
      return localizeDeep(result, i18n.lang());
    } catch (e) {
      if (e && typeof e === 'object' && typeof e.message === 'string') {
        try { e.message = translateHostString(e.message, i18n.lang()); } catch {}
      }
      throw e;
    }
  };
  return adapter.registerTool(localized);
}
