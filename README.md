# Tandem Daily Ops: a Kiro Crew app

A [Kiro Crew](https://kiro.dev/docs/crew) app that runs the day-to-day work around **[Tandem Daily](https://github.com/parth33320/tandem-daily)**, a Chinese × Japanese "false friends" card game that lives inside a Reddit post. Built for the **Kiroween 2026** hackathon (Best Kiro Crew App bonus).

Tandem Daily itself was built in Kiro IDE. This companion app was built afterwards, during the submission period, so Crew can look after the project unattended: it checks the build every night, explains characters on request, and drafts the community post.

## What it adds to Crew

| Type | Name | What it does |
|---|---|---|
| Agent | `tandem-qa` | QA and community helper. It runs the scripts below and reports results in plain language. It never edits the repo, commits, deploys or posts to Reddit; it only reports and drafts. |
| Skill | `tandem-verify` | Runs Tandem Daily's full gate (lint, type-check, Vitest including property-based tests, Playwright on phone and desktop, build) or a 30-second quick check, and explains any failure: which step, which test, the likely cause. |
| Skill | `radical-explain` | Breaks any Chinese or Japanese word into its radical components with the **game's own analyzer**, e.g. 姉 = 👩 女 + 🏙 市, and says whether it's a True, Half or False Friend in the deck. |
| Skill | `false-friend-post` | Drafts a "false friend of the day" post for [r/TandemDailyGame](https://www.reddit.com/r/TandemDailyGame/): readings, both meanings, how the characters are built, the fun fact, and a link to play. You review and publish it. |
| Cron | `nightly-verify` | Every night at 02:00, asks `tandem-qa` to run the full suite and sends a Crew notification if the build is broken. |

Example (`radical-explain`):

```
姉妹 (in the deck: true friend)
  Meaning: sisters / female siblings
  姉 = 👩 女 (woman / sister) + 🏙 市 (phonetic / elder)
  妹 = 👩 女 (woman / sister) + 🌱 未 (younger / not yet)
```

## How it works

The skills are thin instructions over small, tested Node scripts in [`scripts/`](scripts). The agent always runs a script and reports what it returns, instead of guessing test counts or radicals.

- `scripts/verify-summary.mjs` runs `npm run lint`, `test:types`, `test`, `test:e2e` and `build` in the game repo, stopping at the first failure like `npm run verify`, and prints JSON with counts and the failing lines. `--quick` skips E2E and build.
- `scripts/explain.mjs` imports the game's `src/shared/game/radicals.ts` and `wordPool.ts` directly (Node strips the TypeScript types), so answers always match what players see.
- `scripts/daily-post.mjs` picks a False Friend deterministically from the puzzle number (same formula as the game server), so each day gets one stable post.

## Install

Requirements: Kiro Crew with the Gateway running (desktop app, or `kirocrew gateway`), Node.js 22.18+, and a local clone of [tandem-daily](https://github.com/parth33320/tandem-daily) with `npm install` done.

```bash
git clone https://github.com/parth33320/tandem-daily
git clone https://github.com/parth33320/tandem-daily-crew
export TANDEM_DAILY_DIR="$PWD/tandem-daily"     # PowerShell: $env:TANDEM_DAILY_DIR = "$PWD\tandem-daily"

# install from git...
kirocrew app install https://github.com/parth33320/tandem-daily-crew --ref main
# ...or from the local folder
curl -X POST http://localhost:5476/api/apps/install -H 'Content-Type: application/json' -d '{"source":"./tandem-daily-crew"}'

curl -X POST http://localhost:5476/api/apps/tandem-daily-ops/enable   # third-party apps start disabled
```

If `TANDEM_DAILY_DIR` isn't set, the scripts look for a `tandem-daily` folder next to this app, then `~/Desktop/repo/tandem-daily`.

Tested with Kiro Crew 0.13.0 (desktop app, Windows) using `kirocrew app install <git-url> --ref main`. Crew requires `"permissions": { "cron": true }` for apps that declare cron jobs. As a third-party app it installs disabled; approve it on the dashboard's **Apps** page to enable it.

Then ask Crew, for example:
- "Is the Tandem Daily build OK? Quick check."
- "What are the radicals in 手紙?"
- "Draft today's Tandem Daily post."

## Develop and test

```bash
node --test                                  # 6 tests: manifest, puzzle numbering, radicals, post drafter, output parser
node scripts/verify-summary.mjs --quick      # run the checks directly
node scripts/explain.mjs 姉妹
node scripts/daily-post.mjs 2026-12-04
kirocrew app dev tandem-daily-ops            # hot-reload agent and skill edits
```

## Layout

```
app.json                      Crew manifest (agent, skills, nightly cron)
agents/tandem-qa.json         the agent
skills/<name>/SKILL.md        tandem-verify, radical-explain, false-friend-post
scripts/                      the tested logic the skills call
test/scripts.test.mjs         node:test suite
```

## License

[MIT](LICENSE)
