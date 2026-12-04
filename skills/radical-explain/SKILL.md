---
name: radical-explain
description: Break any Chinese or Japanese word into its radical components, using the same analyzer the Tandem Daily game uses, and say whether it's a True, Half or False Friend in the deck.
triggers: ["radicals", "explain the character", "what is this kanji made of", "break down", "hanzi components"]
always: false
---

# Explain a word's radicals

1. From this app's folder, run `node scripts/explain.mjs <word> --json` (e.g. `node scripts/explain.mjs 姉妹 --json`).
2. The JSON has `inDeck`, `relation` (`true_friend` / `half_friend` / `false_friend`), `meaning`, and, per character, its `parts` (emoji `icon`, `glyph`, `meaning`, and `ja`/`zh` when the sense differs by language).
3. Reply in this shape:
   ```
   姉妹: True Friend (sisters)
   姉 = 👩 女 woman + 🏙 市 market (sound / elder)
   妹 = 👩 女 woman + 🌱 未 not yet (younger)
   ```
   If the word isn't in the deck, say so, still give the breakdown, and note that characters outside the game's table get a whole-character entry rather than a guess.
4. Only use what the script returns. Don't add etymologies it doesn't provide.
