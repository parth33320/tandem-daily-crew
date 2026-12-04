// Shared helpers for the Tandem Daily Ops scripts.
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Where the Tandem Daily repo lives: $TANDEM_DAILY_DIR, else a sibling folder named
 * tandem-daily next to this app, else ~/Desktop/repo/tandem-daily.
 */
export function repoDir() {
  const here = new URL('..', import.meta.url);
  const candidates = [
    process.env.TANDEM_DAILY_DIR,
    resolve(new URL('../tandem-daily', here).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
    join(homedir(), 'Desktop', 'repo', 'tandem-daily'),
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(join(p, 'src', 'shared', 'game', 'radicals.ts')));
  if (!found) {
    throw new Error(
      `Tandem Daily repo not found. Set TANDEM_DAILY_DIR to its folder. Looked in:\n  ${candidates.join('\n  ')}`
    );
  }
  return found;
}

/** Imports a TypeScript module from the game repo (Node 22.18+ strips types natively). */
export async function importFromRepo(relativePath) {
  return import(pathToFileURL(join(repoDir(), relativePath)).href);
}

/** Puzzle #1 is 2025-01-01 UTC, the same formula the game server uses. */
export function puzzleNumber(date = new Date()) {
  return Math.floor((date.getTime() - Date.UTC(2025, 0, 1)) / 86_400_000) + 1;
}
