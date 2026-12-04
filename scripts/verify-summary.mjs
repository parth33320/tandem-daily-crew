// Runs Tandem Daily's checks and prints a compact JSON summary an agent can reason about.
//
//   node scripts/verify-summary.mjs            → full gate: lint, types, unit, e2e, build (~3 min)
//   node scripts/verify-summary.mjs --quick    → lint, types, unit only (~30 s, no browser)
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { repoDir } from './lib.mjs';

const FULL = ['lint', 'test:types', 'test', 'test:e2e', 'build'];
const QUICK = ['lint', 'test:types', 'test'];
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

/** Pulls the useful lines out of a step's output: counts, failing test names, TS/ESLint errors. */
export function summarizeOutput(step, output) {
  const lines = output.replace(/\x1b\[[0-9;]*m/g, '').split(/\r?\n/);
  const pick = (re, max = 15) => lines.filter((l) => re.test(l)).map((l) => l.trim()).slice(0, max);
  return {
    counts: pick(/^\s*(Tests|Test Files)\s+\d|^\s*\d+ (passed|failed|flaky|skipped)\b/),
    failures: pick(/\bFAIL\b|✘|✗|×|\berror TS\d+|\s+error\s{2}|AssertionError|Error:/),
    tail: step === 'build' ? pick(/Build complete|error/i, 3) : [],
  };
}

export function runChecks({ quick = false, cwd = repoDir() } = {}) {
  const steps = [];
  for (const script of quick ? QUICK : FULL) {
    const started = Date.now();
    const r = spawnSync(npm, ['run', script], { cwd, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024 });
    const output = `${r.stdout ?? ''}\n${r.stderr ?? ''}`;
    steps.push({ step: script, ok: r.status === 0, seconds: Math.round((Date.now() - started) / 1000), ...summarizeOutput(script, output) });
    if (r.status !== 0) break; // same fail-fast order as `npm run verify`
  }
  return { repo: cwd, ok: steps.every((s) => s.ok), mode: quick ? 'quick' : 'full', steps };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const summary = runChecks({ quick: process.argv.includes('--quick') });
  console.log(JSON.stringify(summary, null, 2));
  process.exit(summary.ok ? 0 : 1);
}
