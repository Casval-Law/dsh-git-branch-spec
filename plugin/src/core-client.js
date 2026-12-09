// Minimal persistent JSON-RPC client for the Rust sidecar.
// One long-lived child process; newline-delimited JSON-RPC 2.0 over stdio,
// multiplexed by request id.

import { spawn } from 'node:child_process';

export function createCoreClient(exePath) {
  let child = null;
  let buffer = '';
  let seq = 0;
  const pending = new Map();

  function rejectAll(err) {
    for (const p of pending.values()) p.reject(err);
    pending.clear();
  }

  function ensure() {
    if (child) return child;
    child = spawn(exePath, [], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      buffer += chunk;
      let idx;
      while ((idx = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 1);
        if (!line) continue;
        let msg;
        try {
          msg = JSON.parse(line);
        } catch {
          continue;
        }
        const p = pending.get(msg.id);
        if (!p) continue;
        pending.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message || 'sidecar error'));
        else p.resolve(msg.result);
      }
    });
    child.stderr.on('data', () => {});
    child.on('error', (e) => {
      rejectAll(new Error('failed to start Rust core: ' + e.message));
      child = null;
    });
    child.on('exit', () => {
      rejectAll(new Error('Rust core exited'));
      child = null;
    });
    return child;
  }

  const REQUEST_TIMEOUT_MS = 30000;

  async function call(method, params = {}) {
    const c = ensure();
    const id = ++seq;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id);
          reject(new Error('Rust core request timed out: ' + method));
        }
      }, REQUEST_TIMEOUT_MS);
      pending.set(id, {
        resolve: (v) => {
          clearTimeout(timer);
          resolve(v);
        },
        reject: (e) => {
          clearTimeout(timer);
          reject(e);
        },
      });
      try {
        c.stdin.write(JSON.stringify({ id, method, params }) + '\n');
      } catch (e) {
        clearTimeout(timer);
        pending.delete(id);
        reject(e);
      }
    });
  }

  function close() {
    if (child) {
      try {
        child.kill();
      } catch {
        /* ignore */
      }
      child = null;
    }
    rejectAll(new Error('Rust core closed'));
  }

  return { call, close };
}
