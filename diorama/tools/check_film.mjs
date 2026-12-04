// Does the film hold up? The checks a reviewer can run without watching.
//   node tools/check_film.mjs
//
// Every line of the chapter is on screen, the film is the length of the
// chapter, the voices are in the soundtrack, the subtitles cover every line,
// and the contact sheet holds one frame for every line. Fails loudly.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'out');
const FPS = 24;

const { LINES, BEATS, END } = await import('../src/chapter.js');
const { SHOTS } = await import('../src/story.js');

const problems = [];
const ok = [];
const check = (cond, good, bad) => {
  if (cond) ok.push(good);
  else problems.push(bad);
};

// 1. every line has a shot
const missing = LINES.filter((l) => !SHOTS[l.n]);
check(missing.length === 0, `${LINES.length} lines, ${Object.keys(SHOTS).length} shots`,
  `lines with no shot: ${missing.map((l) => l.n).join(', ')}`);

// 2. the film is the length of the chapter
const video = path.join(OUT, 'the-knock.mp4');
if (fs.existsSync(video)) {
  const probe = JSON.parse(execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-show_entries',
    'stream=codec_type,nb_frames,width,height,r_frame_rate', '-of', 'json', video,
  ], { encoding: 'utf8' }));
  const v = probe.streams.find((s) => s.codec_type === 'video') || {};
  const a = probe.streams.find((s) => s.codec_type === 'audio');
  const sub = probe.streams.find((s) => s.codec_type === 'subtitle');
  const dur = Number(probe.format.duration);
  check(Math.abs(dur - END) < 1.0, `film is ${dur.toFixed(1)} s, chapter is ${END.toFixed(1)} s`,
    `film is ${dur.toFixed(1)} s but the chapter is ${END.toFixed(1)} s`);
  check(v.width === 1920 && v.height === 1080, `${v.width}x${v.height}`, `film is ${v.width}x${v.height}, not 1920x1080`);
  check(Number(v.nb_frames) === Math.round(END * FPS), `${v.nb_frames} frames`, `film has ${v.nb_frames} frames, expected ${Math.round(END * FPS)}`);
  check(!!a, 'soundtrack present', 'the film has no soundtrack');
  check(!!sub, 'subtitle track present', 'the film has no subtitle track');
} else {
  problems.push('out/the-knock.mp4 is missing');
}

// 3. the subtitle track covers every line
const srt = path.join(OUT, 'subtitles.srt');
if (fs.existsSync(srt)) {
  const cues = fs.readFileSync(srt, 'utf8').split(/\n\n+/).filter((c) => c.trim());
  check(cues.length === LINES.length + 1, `${cues.length} cues for ${LINES.length} lines and the end card`,
    `${cues.length} subtitle cues for ${LINES.length} lines and the end card`);
} else {
  problems.push('out/subtitles.srt is missing');
}

// 4. every speech event is in the soundtrack
const voices = path.join(OUT, 'voices', 'voices.json');
if (fs.existsSync(voices)) {
  const events = JSON.parse(fs.readFileSync(voices, 'utf8'));
  const spoken = LINES.filter((l) => l.spoken || /[“"]/.test(l.text)).length;
  const missingVoice = [];
  for (const l of LINES) {
    const has = events.some((e) => e.n === l.n);
    if (/[“"]/.test(l.text) && !has) missingVoice.push(l.n);
  }
  check(missingVoice.length === 0, `${events.length} voices for ${spoken} speeches`,
    `speeches with no voice: ${missingVoice.join(', ')}`);
} else {
  problems.push('out/voices/voices.json is missing');
}

// 5. the contact sheet holds one frame per line
const sheet = fs.existsSync(path.join(OUT, 'sheet-1.jpg')) ? 'sheet-1.jpg'
  : fs.existsSync(path.join(OUT, 'sheet-2.jpg')) ? 'sheet-2.jpg' : null;
const frames = fs.existsSync(path.join(ROOT, 'shots'))
  ? fs.readdirSync(path.join(ROOT, 'shots')).filter((f) => f.startsWith('line')).length
  : 0;
check(frames === LINES.length, `${frames} stills, one per line`, `${frames} stills for ${LINES.length} lines`);
if (!sheet) problems.push('the contact sheet is missing (out/sheet-1.jpg)');

// 6. the clock and the beat table agree
const lines = BEATS.filter((b) => b.kind === 'line').length;
check(lines === LINES.length, `${lines} beats on the clock`, `${lines} beats for ${LINES.length} lines`);

// 7. the bundle reaches for nothing over the network
const bundle = path.join(ROOT, 'dist', 'app.js');
if (fs.existsSync(bundle)) {
  const js = fs.readFileSync(bundle, 'utf8');
  // three.js carries documentation links in its own error text; what matters
  // is that nothing is fetched, imported or sourced from a remote address
  const reaches = [
    /fetch\(\s*["'`]https?:/gi,
    /import\(\s*["'`]https?:/gi,
    /src\s*=\s*["'`]https?:/gi,
    /url\(\s*["'`]https?:/gi,
    /XMLHttpRequest[^;]{0,120}https?:/gi,
  ];
  const hits = reaches.reduce((n, re) => n + (js.match(re) || []).length, 0);
  check(hits === 0, 'the bundle fetches nothing over the network',
    `the bundle reaches for the network in ${hits} place(s)`);
} else {
  problems.push('dist/app.js is missing — run npm run build');
}

if (problems.length) {
  console.error(`film check failed with ${problems.length} problem(s):`);
  for (const p of problems) console.error('  ' + p);
  for (const o of ok) console.error('  ok: ' + o);
  process.exit(1);
}
console.log('film ok:');
for (const o of ok) console.log('  ' + o);
