// The film's properties, checked against the code that ships.
//
//   node verify/check.mjs                 every check
//   node verify/check.mjs <id>            one check
//
// Each check names the property it holds, the code it covers, and how the
// check can fail: every check here has a failing twin, recorded in
// verify/red/<id>.txt. A check that cannot fail proves nothing.

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

const { LINES, BEATS, END, DUR } = await load('src/chapter.js');
const { SHOTS, CAMS, LOOKS } = await load('src/story.js');
const { CAST_NAMES, POSE } = await load('src/scene/cast.js');
const { stageFrom, applyShot, stageAt } = await load('src/scene/staging.js');

const ok = (msg) => console.log(`ok   ${msg}`);
const fail = (msg) => { console.log(`FAIL ${msg}`); process.exitCode = 1; };

// —— 1. the number of shots is the number of lines —————————————————————
function shotsMatchLines() {
  const shotKeys = Object.keys(SHOTS).map(Number).sort((a, b) => a - b);
  const lineKeys = LINES.map((l) => l.n).sort((a, b) => a - b);
  if (shotKeys.length !== lineKeys.length) {
    fail(`there are ${shotKeys.length} shots and ${lineKeys.length} lines`);
    return;
  }
  const missing = lineKeys.filter((n) => !shotKeys.includes(n));
  const extra = shotKeys.filter((n) => !lineKeys.includes(n));
  if (missing.length || extra.length) {
    fail(`lines without a shot: ${missing.join(', ') || 'none'}; shots without a line: ${extra.join(', ') || 'none'}`);
    return;
  }
  ok(`${lineKeys.length} lines, ${shotKeys.length} shots, one for one`);
}

// —— 2. a shot changes only what it names ————————————————————————————————
function shotChangesOnlyWhatItNames() {
  // a stand-in for the cast: ten actors on the marks they start from
  const base = {};
  for (const name of CAST_NAMES) base[name] = { x: 0, z: 0, yaw: 0, pose: 'stand' };

  let bad = 0;
  for (const n of Object.keys(SHOTS).map(Number)) {
    const shot = SHOTS[n];
    const before = stageAt(base, SHOTS, n - 1);
    const after = applyShot(stageAt(base, SHOTS, n - 1), shot);
    const named = new Set(Object.keys(shot.beat || {}));
    for (const who of CAST_NAMES) {
      if (named.has(who)) continue;
      const b = before[who], a = after[who];
      if (b.x !== a.x || b.z !== a.z || b.yaw !== a.yaw || b.pose !== a.pose) {
        fail(`shot ${n} moved ${who}, which it does not name`);
        bad++;
      }
    }
    for (const [who, spec] of Object.entries(shot.beat || {})) {
      const [mark, pose] = spec;
      if (mark && (after[who].x !== mark[0] || after[who].z !== mark[1])) {
        fail(`shot ${n} did not put ${who} on its mark`);
        bad++;
      }
      if (pose && after[who].pose !== pose) {
        fail(`shot ${n} did not give ${who} its pose`);
        bad++;
      }
    }
  }
  if (bad) return;
  ok(`${Object.keys(SHOTS).length} shots changed only the actors they name`);
}

// —— 3. the clock and the shot table determine the frame ————————————————
function clockAndShotsDetermineTheFrame() {
  const problems = [];
  const lineBeats = BEATS.filter((b) => b.kind === 'line');
  if (lineBeats.length !== LINES.length) problems.push(`${lineBeats.length} beats for ${LINES.length} lines`);
  for (const l of LINES) {
    const b = lineBeats.find((x) => x.n === l.n);
    if (!b) { problems.push(`line ${l.n} has no beat`); continue; }
    if (!(b.dur > 0)) problems.push(`line ${l.n} has no time`);
    const shot = SHOTS[l.n];
    if (!shot) { problems.push(`line ${l.n} has no shot`); continue; }
    if (!CAMS[shot.cam]) problems.push(`line ${l.n} names the unknown camera '${shot.cam}'`);
    if (!LOOKS[shot.look]) problems.push(`line ${l.n} names the unknown light '${shot.look}'`);
    for (const [who, spec] of Object.entries(shot.beat || {})) {
      if (!CAST_NAMES.includes(who)) problems.push(`line ${l.n} names ${who}, who is not in the cast`);
      if (spec[1] && !POSE[spec[1]]) problems.push(`line ${l.n} gives ${who} the unknown pose '${spec[1]}'`);
    }
  }
  for (let i = 1; i < BEATS.length; i++) {
    if (BEATS[i].t0 < BEATS[i - 1].t0) problems.push(`beat ${BEATS[i].n} starts before the beat before it`);
    if (BEATS[i].t0 < BEATS[i - 1].t0 + BEATS[i - 1].dur - 1e-6) problems.push(`beat ${BEATS[i].n} overlaps the one before it`);
  }
  const last = BEATS[BEATS.length - 1];
  if (Math.abs(last.t0 + last.dur - END) > 1e-6) problems.push('the clock does not end where the last beat ends');
  if (Math.abs(END - DUR) > 1e-6) problems.push('DUR is not the end of the clock');
  if (problems.length) { problems.forEach((p) => fail(p)); return; }
  ok(`${LINES.length} lines, ${BEATS.length} beats, the clock ends at ${END.toFixed(1)} s`);
}

// —— 4. the frame for a time is the frame whoever draws it ————————————————
async function renderIsPure() {
  const { chromium } = await import('playwright-core');
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' };
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    const file = path.join(ROOT, url === '/' ? '/index.html' : url);
    if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', '--font-render-hinting=none'] });

  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${port}/index.html?drive=1`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
    return page;
  };
  const picture = (page) => page.evaluate(() =>
    document.getElementById('stage').toDataURL() + '|' + document.getElementById('type').toDataURL());

  // times that cover the whole film: the title card, the knock, the door,
  // the money, the fight, the white light and the end card
  const times = [0.5, 20, 41, 60, 155, 200, 260, 420, DUR - 0.5];
  let bad = 0;
  for (const t of times) {
    const fresh = await open();
    await fresh.evaluate((tt) => window.render(tt), t);
    const a = await picture(fresh);
    await fresh.close();

    const swept = await open();
    await swept.evaluate(async (tt) => {
      for (let u = 0; u <= tt; u += 1 / 8) window.render(u);
      window.render(tt);
    }, t);
    const b = await picture(swept);
    await swept.close();

    if (a !== b) { fail(`the frame at ${t.toFixed(1)} s is not the same however the clock got there`); bad++; }
  }
  await browser.close();
  server.close();
  if (bad) return;
  ok(`the frame at ${times.length} times is the same freshly drawn and swept`);
}

// —— 5. the painted words belong to the voice that says them ————————————
async function typeEndsWithTheVoice() {
  const { paintedWords } = await load('src/speech.js');
  const { VOICE_WINDOWS } = await load('src/voices.js');
  const problems = [];

  // the words painted for a line are the words said in it, narration left out
  for (const l of LINES) {
    const words = paintedWords(l);
    if (!words) continue;
    const voice = VOICE_WINDOWS[l.n];
    if (!voice) continue;
    const narration = l.text.replace(/[“"][^”"]+[”"]/g, '').replace(/[“"]/g, '').trim();
    for (const chunk of narration.split(/[.:;!?]/).map((s) => s.trim()).filter((s) => s.length > 12)) {
      if (words.text.includes(chunk)) problems.push(`line ${l.n} paints the narration "${chunk}"`);
    }
  }
  if (problems.length) { problems.forEach((p) => fail(p)); return; }

  // and they are on screen while the voice speaks, and gone when it stops
  const { chromium } = await import('playwright-core');
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' };
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    const file = path.join(ROOT, url === '/' ? '/index.html' : url);
    if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', '--font-render-hinting=none'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${port}/index.html?drive=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 });

  const ink = () => page.evaluate(() => {
    const c = document.getElementById('type');
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 8) n++;
    return n;
  });

  const beats = new Map(BEATS.filter((b) => b.kind === 'line').map((b) => [b.n, b]));
  const probes = Object.keys(VOICE_WINDOWS).map(Number)
    .filter((n) => {
      const w = VOICE_WINDOWS[n];
      const b = beats.get(n);
      // the probe after the voice must still be inside the same shot
      return b && w.end - 0.35 > w.start && w.end + 0.6 < b.t0 + b.dur;
    });
  for (const n of probes) {
    const w = VOICE_WINDOWS[n];
    await page.evaluate((t) => window.render(t), w.end - 0.35);
    const during = await ink();
    await page.evaluate((t) => window.render(t), w.end + 0.6);
    const after = await ink();
    if (during <= 0) fail(`line ${n} has no words on screen while its voice is speaking`);
    if (after > 0) fail(`line ${n} still has words on screen 0.6 s after its voice ended`);
  }
  await browser.close();
  server.close();
  if (problems.length) return;
  ok(`${probes.length} spoken lines hold their words for the voice and clear after it`);
}

const CHECKS = {
  'shots-match-lines': { kind: 'invariant', run: shotsMatchLines },
  'shot-changes-only-what-it-names': { kind: 'transition', run: shotChangesOnlyWhatItNames },
  'clock-and-shots-determine-the-frame': { kind: 'state', run: clockAndShotsDetermineTheFrame },
  'render-is-pure': { kind: 'invariant', run: renderIsPure },
  'type-ends-with-the-voice': { kind: 'transition', run: typeEndsWithTheVoice },
};

const wanted = process.argv[2];
for (const [id, check] of Object.entries(CHECKS)) {
  if (wanted && wanted !== id) continue;
  console.log(`# ${id} (${check.kind})`);
  await check.run();
}
if (process.exitCode) console.log(`\n${wanted || 'checks'} FAILED`);
else console.log(`\n${wanted || 'all checks'} passed`);
