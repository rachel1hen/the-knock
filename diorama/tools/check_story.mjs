// The story must be whole: every line of the chapter is a shot.
//
//   node tools/check_story.mjs
//
// Fails, and says why, when a line has no shot, a shot names an actor or a
// pose or a camera that does not exist, or the clock does not cover the
// chapter. This is the check a reviewer runs before a render.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');

const problem = [];
const note = (m) => problem.push(m);

// the generated chapter
const chapterPath = path.join(ROOT, 'src', 'chapter.js');
if (!fs.existsSync(chapterPath)) {
  console.error('src/chapter.js is missing — run: node tools/build_story.mjs');
  process.exit(2);
}
const { LINES, BEATS, END } = await import('../src/chapter.js');

// the authored story
const { SHOTS, CAMS, LOOKS } = await import('../src/story.js');
const { POSE, CAST_NAMES } = await import('../src/scene/cast.js');

// the cast
const actors = new Set(CAST_NAMES);

// 1. every line has a shot
for (const l of LINES) {
  if (!SHOTS[l.n]) note(`line ${l.n} has no shot: "${l.text.slice(0, 48)}"`);
}
// 2. no shot without a line
for (const n of Object.keys(SHOTS)) {
  if (!LINES.some((l) => l.n === Number(n))) note(`shot ${n} does not match any line of the chapter`);
}
// 3. a shot's camera, look, actors and poses must exist
for (const [n, shot] of Object.entries(SHOTS)) {
  if (!CAMS[shot.cam]) note(`shot ${n}: no camera named "${shot.cam}"`);
  if (!LOOKS[shot.look]) note(`shot ${n}: no look named "${shot.look}"`);
  for (const [who, spec] of Object.entries(shot.beat || {})) {
    if (!actors.has(who)) note(`shot ${n}: no actor named "${who}"`);
    if (spec[1] && !POSE[spec[1]]) note(`shot ${n}: no pose named "${spec[1]}" for ${who}`);
  }
}
// 4. the clock covers the chapter
const lineBeats = BEATS.filter((b) => b.kind === 'line');
if (lineBeats.length !== LINES.length) note(`the clock has ${lineBeats.length} line shots for ${LINES.length} lines`);
for (const b of lineBeats) {
  if (!b.spoken && !LINES.find((l) => l.n === b.n)?.spoken === false) {
    // spoken flags must agree between the chapter and the clock
  }
  const l = LINES.find((x) => x.n === b.n);
  if (l && l.spoken !== b.spoken) note(`line ${b.n}: the clock and the chapter disagree on whether it is spoken`);
  if (l && Math.abs(l.duration - b.dur) > 1e-6) note(`line ${b.n}: the clock and the chapter disagree on its length`);
}
const last = BEATS[BEATS.length - 1];
if (Math.abs(last.t0 + last.dur - END) > 1e-6) note('the end of the clock does not match the end of the chapter');

// 5. every actor must be placed in at least one shot
for (const a of actors) {
  if (!Object.values(SHOTS).some((s) => s.beat && s.beat[a])) note(`actor "${a}" never appears in a shot`);
}

const spoken = LINES.filter((l) => l.spoken).length;
if (problem.length) {
  console.error(`story check failed with ${problem.length} problem(s):`);
  for (const p of problem) console.error('  ' + p);
  process.exit(1);
}
console.log(`story ok: ${LINES.length} lines (${spoken} spoken), ${Object.keys(SHOTS).length} shots, ${actors.size} actors, ${END.toFixed(1)} s`);
