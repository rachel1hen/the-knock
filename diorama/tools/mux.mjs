// Put the soundtrack and the subtitle track into the film.
//
//   node tools/mux.mjs [--video out/video.mp4] [--audio out/mix.wav]
//                      [--subs out/subtitles.srt] [--out out/the-knock.mp4]
//
// The picture is the picture the renderer drew; nothing here re-encodes it. The
// soundtrack is levelled to -16 LUFS with a -1.5 dB true-peak ceiling, which
// is where a film wants to sit: the mix itself is built around peaks, and a
// phone at half volume should still carry the words.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };

// paths are read from where the command was run: the project's own folder
// when it is rendered here, the repository root when CI joins it
const HERE = process.cwd();
const VIDEO = path.resolve(HERE, opt('--video', path.join(HERE, 'out', 'video.mp4')));
const AUDIO = path.resolve(HERE, opt('--audio', path.join(HERE, 'out', 'mix.wav')));
const SUBS = path.resolve(HERE, opt('--subs', path.join(HERE, 'out', 'subtitles.srt')));
const OUT = path.resolve(HERE, opt('--out', path.join(HERE, 'out', 'the-knock.mp4')));
const LUFS = opt('--lufs', '-16');
const PEAK = opt('--peak', '-1.5');

for (const f of [VIDEO, AUDIO, SUBS]) {
  if (!fs.existsSync(f)) {
    console.error(`missing ${f}`);
    process.exit(1);
  }
}

// the picture decides how long the film is; the mix runs a little past it
const dur = Number(execFileSync('ffprobe', [
  '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VIDEO,
], { encoding: 'utf8' }).trim());

// level the soundtrack to the target loudness
const levelled = path.join(os.tmpdir(), `knock-mix-${process.pid}.wav`);
try {
  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', AUDIO,
    '-af', `loudnorm=I=${LUFS}:TP=${PEAK}:LRA=11`,
    '-ar', '48000', '-ac', '2', levelled,
  ], { stdio: ['ignore', 'inherit', 'inherit'] });

  execFileSync('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-i', VIDEO, '-i', levelled, '-i', SUBS,
    '-map', '0:v:0', '-map', '1:a:0', '-map', '2:s:0',
    '-c:v', 'copy',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
    '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng',
    '-t', String(dur),
    OUT,
  ], { stdio: ['ignore', 'inherit', 'inherit'] });
} finally {
  fs.rmSync(levelled, { force: true });
}

const size = (fs.statSync(OUT).size / 1e6).toFixed(1);
console.log(`muxed ${OUT}: ${dur.toFixed(1)} s, ${size} MB, ${LUFS} LUFS soundtrack and the subtitle track`);
