// Revision hub: a lightweight change detector for the refresh channel (ADR 0017).
// It keeps one timer per hub (not per subscriber), polls only cwds that have
// active subscribers, and emits only when the repository fingerprint changes.
// A subscription is a plain callback subscription; the SSE route adapts it.

export function createRevisionHub(opts = {}) {
  const revOf = opts.revOf;
  const intervalMs = Math.max(10, opts.intervalMs || 1000);
  const log = opts.log || (() => {});
  const byCwd = new Map();
  let timer = null;

  function emitTo(entry, rev) {
    for (const sub of entry.subs) {
      try { sub.cb({ cwd: entry.cwd, rev }); } catch (e) { log('hub callback error: ' + e); }
    }
  }

  async function check(cwd) {
    const entry = byCwd.get(cwd);
    if (!entry) return;
    if (entry.checking) { entry.again = true; return entry.checking; }
    entry.checking = (async () => {
      do {
        entry.again = false;
        try {
          const rev = await revOf(cwd);
          const cur = byCwd.get(cwd);
          if (!cur || !rev) break;
          if (cur.last === null) {
            // First observation: establish baseline and push it to the subscriber
            cur.last = rev;
            emitTo(cur, rev);
          } else if (rev !== cur.last) {
            cur.last = rev;
            emitTo(cur, rev);
          }
        } catch (e) {
          log('hub check error: ' + e);
        }
      } while (entry.again && byCwd.get(cwd) === entry);
      entry.checking = null;
    })();
    return entry.checking;
  }

  function tick() {
    for (const cwd of byCwd.keys()) check(cwd);
  }
  function ensureTimer() {
    if (timer) return;
    timer = setInterval(tick, intervalMs);
    if (timer.unref) timer.unref();
  }
  function maybeStopTimer() {
    if (byCwd.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function subscribe(cwd, cb) {
    if (!cwd) throw new Error('cwd required');
    let entry = byCwd.get(cwd);
    if (!entry) {
      entry = { cwd, subs: new Set(), last: null, checking: null, again: false };
      byCwd.set(cwd, entry);
    }
    const sub = { cb };
    entry.subs.add(sub);
    ensureTimer();
    // Immediate first observation gives the subscriber a baseline right away.
    const ready = check(cwd);
    return {
      ready,
      close() {
        entry.subs.delete(sub);
        if (entry.subs.size === 0) {
          byCwd.delete(cwd);
          maybeStopTimer();
        }
      },
    };
  }

  // Explicit notification from a known mutation (tool write or route action):
  // force a re-check now; the hub still only emits when the rev actually differs.
  function notify(cwd) {
    const entry = byCwd.get(cwd);
    if (!entry) return;
    // Force a check now; if a tick became due before the write settled, the
    // next tick still compares against the stored baseline and emits the new
    // rev (check() is serialized per cwd via entry.checking).
    check(cwd);
  }

  function close() {
    byCwd.clear();
    maybeStopTimer();
  }

  return { subscribe, notify, close, _size: () => byCwd.size };
}
