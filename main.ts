// Boost-X entry for make.fun bounty boost-x-daily-20261209-2000 (Node 22, standard
// library only): it copies POSTS.json from the repository root to the output
// directory and exits 0. The entry is the posts themselves: up to 4 posts of your
// own on X, each quoting or replying directly to a different one of make.fun's
// newest posts on x.com/makefunai, from one public account. The house reads
// POSTS.json from the repository and the posts' counts from X; nothing this
// program writes is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SOURCE = join(BOT_DIR, 'POSTS.json');
const DEST = join(OUTPUT_DIR, 'POSTS.json');

if (!existsSync(SOURCE) || !statSync(SOURCE).isFile()) {
  console.error(`POSTS.json not found in ${BOT_DIR}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(SOURCE, DEST);
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

// The copy must be a usable post list: valid JSON holding a "posts" array.
// A broken copy is worse than no copy, so remove it and fail loudly instead
// of letting the grader read a file that cannot be parsed.
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(DEST, 'utf8'));
} catch (err) {
  rmSync(DEST, { force: true });
  console.error(`POSTS.json copied to ${DEST} is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}
if (
  typeof parsed !== 'object' ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  rmSync(DEST, { force: true });
  console.error(`POSTS.json copied to ${DEST} holds no "posts" array`);
  process.exit(1);
}
console.log(`Copied POSTS.json with ${(parsed as { posts: unknown[] }).posts.length} post(s) to ${DEST}`);
