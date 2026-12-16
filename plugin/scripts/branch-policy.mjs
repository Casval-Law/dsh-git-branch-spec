// Branch change-permission policy — shared by the git hook guard and the plugin.
//
// The rule is derived from the model record, not from a hard-coded "main":
//   role: longLived | topic | unknown  (by record.longLived / topicBranches prefix)
//   commit: record.commitPolicy[role] === 'allow'
//   merge : source role topic   -> target in type.mergeTo, or target is a topic
//                                 branch (sub-branch back-merge), or a promotion
//           source role longLived -> only a declared promotion (from -> to)
//           source role unknown   -> allowed, but reported as unmanaged

export function classify(record, branch) {
  const name = String(branch || '');
  const longLived = Array.isArray(record && record.longLived) ? record.longLived : [];
  if (longLived.includes(name)) {
    const topics = Array.isArray(record.topicBranches) ? record.topicBranches : [];
    const t = topics.find((x) => x.type && name === x.type);
    return { role: 'longLived', type: t ? t.type : null };
  }
  const topics = Array.isArray(record && record.topicBranches) ? record.topicBranches : [];
  for (const t of topics) {
    if (t && t.prefix && name.startsWith(t.prefix)) return { role: 'topic', type: t.type };
  }
  return { role: 'unknown', type: null };
}

function policyFor(record) {
  const p = (record && record.commitPolicy) || {};
  return { longLived: p.longLived || 'deny', topic: p.topic || 'allow', unknown: p.unknown || 'allow' };
}

export function canCommit(record, branch) {
  const c = classify(record, branch);
  const policy = policyFor(record);
  const allow = policy[c.role] !== 'deny';
  return {
    allow,
    role: c.role,
    type: c.type,
    unmanaged: c.role === 'unknown',
    reason: allow ? (c.role === 'unknown' ? 'unmanaged-allowed' : 'role-allows-commit') : 'role-denies-commit',
  };
}

export function canMerge(record, from, to) {
  const src = classify(record, from);
  const dst = classify(record, to);
  const promotions = Array.isArray(record && record.promotions) ? record.promotions : [];
  const isPromotion = promotions.some((p) => Array.isArray(p) && p[0] === from && p[1] === to);
  if (src.role === 'unknown') return { allow: true, reason: 'unmanaged-source', unmanaged: true };
  if (isPromotion) return { allow: true, reason: 'promotion' };
  if (src.role === 'longLived') {
    return { allow: false, reason: 'promotion-not-declared', from: src, to: dst };
  }
  // topic source
  if (dst.role === 'topic') return { allow: true, reason: 'sub-branch-back-merge' };
  const topics = Array.isArray(record && record.topicBranches) ? record.topicBranches : [];
  const t = topics.find((x) => x.type === src.type);
  const mergeTo = (t && Array.isArray(t.mergeTo)) ? t.mergeTo : [];
  if (mergeTo.includes(to)) return { allow: true, reason: 'merge-to-declared' };
  return { allow: false, reason: 'target-not-in-mergeTo', from: src, to: dst, mergeTo };
}

// Human-readable outcome for hook messages and the panel.
export function describe(record, branch) {
  const c = classify(record, branch);
  const label = (record && (record.label || record.model)) || '未命名模型';
  return { role: c.role, type: c.type, model: label, unmanaged: c.role === 'unknown' };
}
