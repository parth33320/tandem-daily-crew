// Drafts a short Reddit post for r/TandemDailyGame featuring a "false friend of the day".
// The featured word is chosen deterministically from the puzzle number, so the same day
// always gets the same word. It is a teaser for the community, not the day's 5 cards.
//
//   node scripts/daily-post.mjs                 → today's draft
//   node scripts/daily-post.mjs 2026-12-04      → draft for a given date
//   node scripts/daily-post.mjs --json
import { pathToFileURL } from 'node:url';
import { importFromRepo, puzzleNumber } from './lib.mjs';
import { explain } from './explain.mjs';

const POST_URL = 'https://www.reddit.com/r/TandemDailyGame/comments/1ycu4qe/tandemdaily/';

function splitMeaning(m) {
  const hit = /JP:\s*(.+?)\s*;\s*ZH:\s*(.+)$/i.exec(m.trim());
  const clean = (s) => s.trim().replace(/[.;]+$/, '');
  return hit ? { ja: clean(hit[1]), zh: clean(hit[2]) } : { ja: clean(m), zh: clean(m) };
}

export async function draft(date = new Date()) {
  const { wordPool } = await importFromRepo('src/shared/wordPool.ts');
  const falseFriends = wordPool.filter((w) => w.relation === 'false_friend');
  const n = puzzleNumber(date);
  const word = falseFriends[n % falseFriends.length];
  const { ja, zh } = splitMeaning(word.meaning_en);
  const breakdown = await explain(word.kanji);
  const parts = breakdown.characters
    .map((c) => `${c.char} = ${c.parts.map((p) => `${p.icon} ${p.glyph} (${p.meaning})`).join(' + ')}`)
    .join('\n');
  const title = `Tandem Daily #${n}: same characters, different meaning, ${word.kanji}`;
  const body = [
    `**${word.kanji}** reads *${word.jp_reading}* in Japanese and *${word.zh_pinyin}* in Chinese.`,
    '',
    `- 🇯🇵 Japanese: **${ja}**`,
    `- 🇨🇳 Chinese: **${zh}**`,
    '',
    'How it is built:',
    '```',
    parts,
    '```',
    word.fun_fact ? `\n💡 ${word.fun_fact}` : '',
    '',
    `Think you can spot the rest? Today's 5 cards: ${POST_URL}`,
  ]
    .filter((l) => l !== null)
    .join('\n');
  return { puzzleNumber: n, word: word.kanji, title, body };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dateArg = process.argv.slice(2).find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));
  const result = await draft(dateArg ? new Date(`${dateArg}T12:00:00Z`) : new Date());
  console.log(process.argv.includes('--json') ? JSON.stringify(result, null, 2) : `${result.title}\n\n${result.body}`);
}
