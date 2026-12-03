// Boost make.fun's newest posts on X — entry program (Node 22, standard library only).
//
// The entry itself is the X posts listed in POSTS.json: up to 4 of our own posts,
// each quoting or replying directly to a different post of @makefunai from the
// floor post https://x.com/makefunai/status/2127714998575321542 on, all from one
// public X account, each carrying make.fun or @makefunai and our play code.
// This program does the one thing the harness needs: it checks POSTS.json has
// the shape the house holds it to (1 to 4 X post addresses), then copies it
// byte for byte to /output/POSTS.json and exits 0. Nothing it writes is scored:
// the house reads POSTS.json from the repository and the posts' counts from X.
// It uses no network, no wall clock and no files outside the repository, so
// two runs write the same bytes.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The house holds POSTS.json to the shape of X post addresses when it grades
// (1 to 4, x.com or twitter.com, the id digits only); this program checks the
// structure it can judge on its own — an object, a "posts" list of 1 to 4
// strings — and leaves the address shape to the house, so a placeholder list
// still runs clean while the posts are being made. A malformed list fails here,
// before the entry is ever submitted, with the reason on stderr.

function fail(message: string): never {
  console.error(`POSTS.json rejected: ${message}`);
  process.exit(1);
}

const sourcePath = join(BOT_DIR, 'POSTS.json');
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(sourcePath, 'utf8'));
} catch (err) {
  fail(`could not be read as JSON from ${sourcePath}: ${(err as Error).message}`);
}

if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
  fail('must be a JSON object with a "posts" list');
}
const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('"posts" must be a list of X post addresses');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`"posts" must name 1 to 4 posts, found ${posts.length}`);
}
for (const post of posts) {
  if (typeof post !== 'string' || post.length === 0) {
    fail(`every post must be a non-empty address string, found: ${JSON.stringify(post)}`);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(sourcePath, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  fail(`could not be copied to ${OUTPUT_DIR}: ${(err as Error).message}`);
}
