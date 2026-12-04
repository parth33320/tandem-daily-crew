---
name: tandem-verify
description: Run Tandem Daily's verification suite (lint, type-check, Vitest incl. property-based tests, Playwright on phone + desktop, build) and explain any failure.
triggers: ["run the tests", "verify tandem", "is the build ok", "nightly verify", "check tandem daily"]
always: false
---

# Verify Tandem Daily

1. From this app's folder, run:
   - Full gate (about 3 minutes, needs Playwright browsers): `node scripts/verify-summary.mjs`
   - Quick (about 30 seconds, no browser): `node scripts/verify-summary.mjs --quick`

   Use **quick** when the user wants a fast answer; use **full** for the nightly job or before a release.
2. The script prints JSON: `{ ok, mode, steps: [{ step, ok, seconds, counts, failures }] }`. It stops at the first failing step, in the same order as `npm run verify`.
3. Reply:
   - **All passed:** one line, e.g. `✅ Tandem Daily: lint, types, 210 unit tests, 54 E2E runs and build all pass (3m 10s).` Take the numbers from `counts`.
   - **Something failed:** name the failing `step`, list the entries in `failures` (test names, `error TS…` lines, ESLint errors), and give the most likely cause in one or two sentences. If it's `test:e2e`, mention whether it failed on `mobile`, `desktop` or both.
4. Don't fix anything. Suggest the next command a developer should run (e.g. `npx vitest run <file>` or `npx playwright test <spec> --project=mobile`).
