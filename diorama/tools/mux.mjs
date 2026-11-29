// Put the soundtrack and the subtitle track into the film.
//
//   node tools/mux.mjs [--video out/video.mp4] [--out out/the-knock.mp4]
//
// The picture is rendered without sound; this adds the mix and the subtitles
// and writes the film that ships: h264, yuv420p, 1920x1080, 24 fps, with the
// soundtrack and a subtitle track beside the picture. Nothing is re-encoded
// on the picture — the frames the renderer drew are the frames that ship.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };

const VIDEO = path.resolve(ROOT, opt('--video', path.join(ROOT, 'out', 'video.mp4')));
const OUT = path.resolve(ROOT, opt('--out', path.join(ROOT, 'out', 'the-knock.mp4')));
const MIX = path.join(ROOT, 'out', 'mix.wav');
const SRT = path.join(ROOT, 'out', 'subtitles.srt');

for (const f of [VIDEO, MIX, SRT]) {
  if (!fs.existsSync(f)) {
    console.error(`missing ${path.relative(ROOT, f)}`);
    process.exit(1);
  }
}

// the picture decides how long the film is; the mix runs a little past it
const dur = Number(execFileSync('ffprobe', [
  '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VIDEO,
], { encoding: 'utf8' }).trim());

execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error',
  '-i', VIDEO,
  '-i', MIX,
  '-i', SRT,
  '-map', '0:v:0', '-map', '1:a:0', '-map', '2:s:0',
  '-c:v', 'copy',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
  '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng',
  '-t', String(dur),
  OUT,
], { stdio: ['ignore', 'inherit', 'inherit'] });

const size = (fs.statSync(OUT).size / 1e6).toFixed(1);
console.log(`muxed ${path.relative(ROOT, OUT)}: ${dur.toFixed(1)} s, ${size} MB, with the soundtrack and the subtitle track`);
