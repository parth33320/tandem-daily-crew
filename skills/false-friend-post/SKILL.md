---
name: false-friend-post
description: Draft today's "false friend of the day" Reddit post for r/TandemDailyGame from the Tandem Daily deck, for a human to review and publish.
triggers: ["draft today's post", "word of the day", "daily post", "reddit post for tandem"]
always: false
---

# Draft the daily post

1. From this app's folder, run `node scripts/daily-post.mjs --json`. For another day, add a date: `node scripts/daily-post.mjs 2026-12-05 --json`.
2. It returns `{ puzzleNumber, word, title, body }`. The word is picked deterministically from the deck's False Friends by puzzle number, so re-running on the same day gives the same post. It's a teaser, **not** the day's five cards; don't describe it as "today's answers".
3. Show the user the **title** and the Markdown **body** exactly as returned. Offer one short alternative hook line if they ask.
4. **Never post to Reddit yourself.** End with: "Review it, then post it to r/TandemDailyGame."
