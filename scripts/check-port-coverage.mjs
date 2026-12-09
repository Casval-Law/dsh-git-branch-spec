#!/usr/bin/env node
// Redundancy / provenance guard for the source-port.
//
// Enforces the user's requirement that ported code stays "redundancy-controlled"
// and avoids useless direct inclusion:
//   1. manifest is structurally valid;
//   2. every module marked `ported` has an existing local file AND is wired via `mod` in the crate lib;
//   3. every module marked `excluded` carries a reason;
//   4. no orphan .rs file under a crate `src/` that the manifest does not account for.
//
// At early stages the crates may not exist yet; missing crates are reported as a
// note (not a failure) so the guard can be introduced before the port lands.
//
// Exit code 0 = OK, 1 = violations.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const manifestPath = join(root, 'core', 'port-manifest.json');

const errors = [];
const notes = [];

let manifest;
try {
  manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
} catch (e) {
  console.error(`FATAL: cannot read manifest ${manifestPath}: ${e.message}`);
  process.exit(1);
}

const engines = manifest.engines || {};
const modules = manifest.modules || [];
const excluded = manifest.excluded || [];

// 1. structural validation
if (Object.keys(engines).length === 0) errors.push('manifest.engines is empty');
if (!Array.isArray(modules)) errors.push('manifest.modules must be an array');
for (const [key, e] of Object.entries(engines)) {
  for (const f of ['repo', 'tag', 'commit', 'spdx', 'crate']) {
    if (!e[f]) errors.push(`engine "${key}" missing field "${f}"`);
  }
}

// 2/3. per-module checks
const byEngine = {};
for (const m of modules) {
  if (!m.engine || !m.id) { errors.push(`module missing engine/id: ${JSON.stringify(m)}`); continue; }
  if (!byEngine[m.engine]) byEngine[m.engine] = [];
  byEngine[m.engine].push(m);

  const localRel = m.local || `src/${m.id}.rs`;
  const abs = join(root, engines[m.engine]?.crate || `core/crates/${m.engine}`, localRel);

  if (m.status === 'ported') {
    if (!existsSync(abs)) errors.push(`[ported] ${m.engine}/${m.id}: missing local file ${localRel}`);
  } else if (m.status === 'excluded') {
    if (!m.reason) errors.push(`[excluded] ${m.engine}/${m.id}: missing reason`);
  } else if (m.status !== 'planned') {
    errors.push(`[${m.engine}/${m.id}] unknown status "${m.status}"`);
  }
}

for (const x of excluded) {
  if (!x.what || !x.reason) errors.push(`excluded entry missing what/reason: ${JSON.stringify(x)}`);
}

// 4. orphan scan over existing crate src trees
function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else if (name.endsWith('.rs')) out.push(p);
  }
  return out;
}

function relLocal(engineKey, absFile) {
  const crateRoot = join(root, engines[engineKey]?.crate || `core/crates/${engineKey}`);
  const srcRoot = join(crateRoot, 'src');
  return absFile.slice(srcRoot.length + 1).replaceAll('\\', '/');
}

for (const [key, e] of Object.entries(engines)) {
  const srcRoot = join(root, e.crate || `core/crates/${key}`, 'src');
  if (!existsSync(srcRoot)) {
    notes.push(`engine "${key}": crate src not created yet (${srcRoot}); skipped orphan scan`);
    continue;
  }
  const accounted = new Set(
    (byEngine[key] || [])
      .filter((m) => m.status === 'ported' || m.status === 'planned')
      .map((m) => (m.local || `src/${m.id}.rs`).replaceAll('\\', '/').replace(/^src\//, ''))
  );
  const files = walk(srcRoot).map((f) => relLocal(key, f));
  for (const f of files) {
    const b = basename(f);
    if (b === 'lib.rs' || b === 'main.rs' || b === 'mod.rs') continue;
    if (!accounted.has(f)) errors.push(`orphan ported file not in manifest: ${key}/src/${f}`);
  }

  // wiring: ported modules must be declared as `mod <name>;` in lib.rs or any mod.rs
  const declFiles = [];
  const libPath = join(srcRoot, 'lib.rs');
  if (existsSync(libPath)) declFiles.push(libPath);
  (function collectModRs(dir) {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      const st = statSync(p);
      if (st.isDirectory()) collectModRs(p);
      else if (name === 'mod.rs') declFiles.push(p);
    }
  })(srcRoot);

  if (declFiles.length) {
    const decls = declFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
    for (const m of byEngine[key] || []) {
      if (m.status !== 'ported') continue;
      const modName = basename(m.local || `${m.id}.rs`, '.rs');
      if (modName === 'mod' || modName === 'lib') continue;
      // accept `mod foo;` or `pub mod foo;`
      const re = new RegExp(`(^|\\n)\\s*(pub\\s+)?mod\\s+${modName.replace(/[.]/g, '\\$&')}\\s*;`);
      if (!re.test(decls)) errors.push(`[ported] ${key}/${m.id}: "${modName}" not declared in lib.rs/mod.rs`);
    }
  }
}

const counts = modules.reduce((acc, m) => { acc[m.status] = (acc[m.status] || 0) + 1; return acc; }, {});
console.log('port-manifest:', JSON.stringify(counts));
for (const n of notes) console.log('note:', n);

if (errors.length) {
  console.error(`\nFAIL: ${errors.length} problem(s):`);
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}
console.log('OK: manifest consistent, no orphan or unwired ported modules.');
