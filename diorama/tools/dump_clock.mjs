// Dump the chapter's clock for the tools that do not speak JavaScript.
//
//   node tools/dump_clock.mjs
//
// Writes out/clock.json (every line with its place and length on the clock) and
// out/subtitles.srt (every line, in order, as subtitles).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { LINES, BEATS, END } = await import('../src/chapter.js');

const clock = BEATS.map((b) => {
  const line = LINES.find((l) => l.n === b.n);
  return {
    n: b.n,
    kind: b.kind,
    t0: +b.t0.toFixed(3),
    dur: +b.dur.toFixed(3),
    spoken: !!line?.spoken,
    text: line?.body ?? null,
  };
});

fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'out', 'clock.json'), JSON.stringify({ end: END, lines: clock }, null, 2));

const stamp = (s) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const ms = Math.round((s - Math.floor(s)) * 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
};

const cues = [];
for (const b of BEATS) {
  if (b.kind !== 'line') continue;
  const line = LINES.find((l) => l.n === b.n);
  if (!line) continue;
  cues.push(`${cues.length + 1}\n${stamp(b.t0 + 0.25)} --> ${stamp(b.t0 + b.dur - 0.15)}\n${line.body}\n`);
}

// the end card, so the subtitle track runs to the last frame of the film and
// never becomes the shortest stream when the two are muxed
const endBeat = BEATS[BEATS.length - 1];
cues.push(`${cues.length + 1}\n${stamp(endBeat.t0)} --> ${stamp(endBeat.t0 + endBeat.dur)}\nTHE KNOCK — a diorama in seventy-one shots\n`);
fs.writeFileSync(path.join(ROOT, 'out', 'subtitles.srt'), cues.join('\n'));

console.log(`clock: ${clock.length} beats, ${END.toFixed(1)} s; ${cues.length} subtitle cues`);
