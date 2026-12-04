// node --test   (needs the Tandem Daily repo; set TANDEM_DAILY_DIR if it isn't found)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { explain, format } from '../scripts/explain.mjs';
import { draft } from '../scripts/daily-post.mjs';
import { summarizeOutput } from '../scripts/verify-summary.mjs';
import { puzzleNumber } from '../scripts/lib.mjs';

test('manifest has the required Crew fields and every resource path exists', () => {
  const app = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));
  assert.match(app.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.match(app.version, /^\d+\.\d+\.\d+$/);
  assert.ok(app.displayName && app.description);
  for (const a of app.agents) JSON.parse(readFileSync(new URL(`../${a}`, import.meta.url), 'utf8'));
  for (const s of app.skills) assert.match(readFileSync(new URL(`../${s}/SKILL.md`, import.meta.url), 'utf8'), /^---\nname: /);
  // Crew 0.13 refuses to install an app that declares crons without this permission.
  if (app.crons?.length) assert.equal(app.permissions?.cron, true, 'crons need "permissions": { "cron": true }');
  for (const c of app.crons) {
    assert.ok(c.every || c.cron_expr, `${c.name} needs every or cron_expr`);
    assert.ok(app.agents.some((a) => a.endsWith(`${c.agent}.json`)), `${c.name} targets a known agent`);
  }
});

test('puzzle numbers match the game (2025-01-01 is #1)', () => {
  assert.equal(puzzleNumber(new Date('2025-01-01T12:00:00Z')), 1);
  assert.equal(puzzleNumber(new Date('2026-12-04T12:00:00Z')), 703);
});

test('explain splits both halves of 姉 and 妹 using the game analyzer', async () => {
  const r = await explain('姉妹');
  assert.equal(r.inDeck, true);
  assert.deepEqual(r.characters.map((c) => c.parts.map((p) => p.glyph)), [['女', '市'], ['女', '未']]);
  assert.match(format(r), /姉 = 👩 女/);
});

test('explain still covers characters outside the deck', async () => {
  const r = await explain('龘');
  assert.equal(r.inDeck, false);
  assert.equal(r.characters[0].parts.length >= 1, true);
});

test('daily post is deterministic per day and features a false friend', async () => {
  const a = await draft(new Date('2026-12-04T12:00:00Z'));
  const b = await draft(new Date('2026-12-04T20:00:00Z'));
  assert.deepEqual(a, b);
  assert.equal(a.puzzleNumber, 703);
  assert.match(a.title, /^Tandem Daily #703: /);
  assert.match(a.body, /🇯🇵 Japanese: \*\*.+\*\*/);
  assert.match(a.body, /🇨🇳 Chinese: \*\*.+\*\*/);
  assert.match(a.body, /reddit\.com\/r\/TandemDailyGame/);
  const c = await draft(new Date('2026-12-05T12:00:00Z'));
  assert.notEqual(c.word, a.word);
});

test('verify summary extracts counts and failures from real output shapes', () => {
  const vitest = summarizeOutput('test', ' FAIL  src/a.test.tsx > adds\nAssertionError: expected 1 to be 2\n Test Files  1 failed | 11 passed (12)\n      Tests  1 failed | 209 passed (210)');
  assert.deepEqual(vitest.counts, ['Test Files  1 failed | 11 passed (12)', 'Tests  1 failed | 209 passed (210)']);
  assert.ok(vitest.failures.some((l) => l.includes('FAIL  src/a.test.tsx')));
  const tsc = summarizeOutput('test:types', "src/x.ts(3,7): error TS2322: Type 'string' is not assignable");
  assert.equal(tsc.failures.length, 1);
  const ok = summarizeOutput('test:e2e', '  54 passed (1.4m)');
  assert.deepEqual(ok, { counts: ['54 passed (1.4m)'], failures: [], tail: [] });
});
