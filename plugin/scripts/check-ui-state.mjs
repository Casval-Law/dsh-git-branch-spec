#!/usr/bin/env node
// Contract guard: transient UI state must be declared, listed, and reset.
//
// Why: workspace switching used to leak stale messages/selections because each
// state was cleared by hand in scattered places. This guard makes the contract
// explicit and fails CI when a new state is not covered.
//
// Rules per component (Panel, QuickPopover):
//   1. every React.useState name is listed in TRANSIENT_STATES or NON_TRANSIENT_STATES
//   2. every TRANSIENT_STATES entry is assigned inside resetTransient()
//   3. the reset entry point is called from the required lifecycle points

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const file = join(here, '..', 'client.js');
const src = readFileSync(file, 'utf8');

function slice(startMarker, endMarker) {
  const i = src.indexOf(startMarker);
  if (i < 0) return '';
  const j = src.indexOf(endMarker, i + startMarker.length);
  return src.slice(i, j < 0 ? src.length : j);
}

function names(listText) {
  return [...listText.matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

const errors = [];

const components = [
  {
    name: 'Panel',
    body: slice('function Panel(props)', 'function ComposerChip(props)'),
    minCalls: 4,
  },
  {
    name: 'QuickPopover',
    body: slice('function QuickPopover(props)', 'if (!open) return null;'),
    minCalls: 2,
  },
];

for (const c of components) {
  if (!c.body) {
    errors.push(`${c.name}: component body not found`);
    continue;
  }
  const declared = [...c.body.matchAll(/const \[(\w+), (set\w+)\] = React\.useState/g)].map((m) => m[1]);
  const trans = c.body.match(/const TRANSIENT_STATES = \[([\s\S]*?)\];/);
  const nonTrans = c.body.match(/const NON_TRANSIENT_STATES = \[([\s\S]*?)\];/);
  if (!trans) {
    errors.push(`${c.name}: missing TRANSIENT_STATES declaration`);
    continue;
  }
  if (!nonTrans) {
    errors.push(`${c.name}: missing NON_TRANSIENT_STATES declaration`);
  }
  const tList = names(trans[1]);
  const nList = nonTrans ? names(nonTrans[1]) : [];
  const listed = new Set([...tList, ...nList]);

  for (const d of declared) {
    if (!listed.has(d)) errors.push(`${c.name}: state "${d}" is neither TRANSIENT nor NON_TRANSIENT`);
  }
  for (const l of listed) {
    if (!declared.includes(l)) errors.push(`${c.name}: listed "${l}" has no useState declaration`);
  }

  const reset = c.body.match(/function resetTransient\(\) \{([\s\S]*?)\n      \}/);
  if (!reset) {
    errors.push(`${c.name}: missing resetTransient()`);
    continue;
  }
  for (const t of tList) {
    const setter = 'set' + t[0].toUpperCase() + t.slice(1);
    if (!new RegExp('\\b' + setter + '\\(').test(reset[1])) {
      errors.push(`${c.name}: transient state "${t}" is not reset in resetTransient()`);
    }
  }

  const calls = (c.body.match(/resetTransient\(\)/g) || []).length;
  if (calls < c.minCalls) {
    errors.push(`${c.name}: resetTransient() called ${calls} time(s), expected >= ${c.minCalls}`);
  }
}

if (errors.length) {
  console.error('check-ui-state: FAIL');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log('check-ui-state: OK');
