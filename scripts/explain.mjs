// Explains the radical components of a Chinese/Japanese word using the game's own
// analyzer (src/shared/game/radicals.ts), so the answer matches what players see.
//
//   node scripts/explain.mjs 姉妹            → human-readable breakdown
//   node scripts/explain.mjs 姉妹 --json     → machine-readable
import { pathToFileURL } from 'node:url';
import { importFromRepo } from './lib.mjs';

export async function explain(word) {
  const { analyzeWordRadicals } = await importFromRepo('src/shared/game/radicals.ts');
  const { wordPool } = await importFromRepo('src/shared/wordPool.ts');
  const chars = Array.from(word);
  const info = analyzeWordRadicals(word);
  const entry = wordPool.find((w) => w.kanji === word);
  return {
    word,
    inDeck: Boolean(entry),
    relation: entry?.relation ?? null,
    meaning: entry?.meaning_en ?? null,
    characters: chars.map((ch, i) => ({
      char: ch,
      parts: info.parts
        .filter((p) => p.charIndex === i)
        .map((p) => ({
          glyph: p.glyph,
          icon: p.icon,
          meaning: p.meaning,
          ...(p.jaMeaning && p.zhMeaning && p.jaMeaning !== p.zhMeaning ? { ja: p.jaMeaning, zh: p.zhMeaning } : {}),
          position: p.position,
        })),
    })),
  };
}

export function format(result) {
  const lines = [`${result.word}${result.inDeck ? ` (in the deck: ${result.relation?.replace('_', ' ')})` : ''}`];
  if (result.meaning) lines.push(`  Meaning: ${result.meaning}`);
  for (const c of result.characters) {
    const parts = c.parts.map((p) => `${p.icon} ${p.glyph} (${p.ja ? `JP: ${p.ja} · CN: ${p.zh}` : p.meaning})`);
    lines.push(`  ${c.char} = ${parts.join(' + ')}`);
  }
  return lines.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const word = process.argv[2];
  if (!word) {
    console.error('Usage: node scripts/explain.mjs <word> [--json]');
    process.exit(2);
  }
  const result = await explain(word);
  console.log(process.argv.includes('--json') ? JSON.stringify(result, null, 2) : format(result));
}
