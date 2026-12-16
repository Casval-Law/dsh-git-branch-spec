#!/usr/bin/env node
// Contract guard: an async function that fetches and then sets state must prove
// the response is still current (isStale(token) / cancelled flag), otherwise a
// slow response from a previous workspace can overwrite the new one.

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '..', 'client.js'), 'utf8');

const chunks = src.split(/\n(?=      async function )/);
const errors = [];
let checked = 0;

for (const chunk of chunks) {
  const head = chunk.match(/^\s*async function (\w+)/);
  if (!head) continue;
  const name = head[1];
  const body = chunk.split(/\n(?=      (?:async )?function )/)[0];
  if (!/await getJson\(/.test(body)) continue;
  checked += 1;
  const setsState = /\bset[A-Z]\w*\(/.test(body);
  if (!setsState) continue;
  if (!/\bisStale\(|cancelled/.test(body)) {
    errors.push(name + ' awaits getJson and sets state without isStale()/cancelled check');
  }
}

if (errors.length) {
  console.error('check-async-stale: FAIL');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log('check-async-stale: OK (' + checked + ' async fetchers checked)');
