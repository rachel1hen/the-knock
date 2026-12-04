// "The Knock", chapter two, as a diorama.
//
// One room, nine people, seventy-one shots — one for every line of the
// chapter. Nothing is skipped.
//
// The page renders one frame at a time: window.render(t) draws the frame for
// the clock t and returns. The renderer calls it once per frame, so the film
// is a pure function of the clock and can be rendered by twenty workers at
// once on a CI machine.

import * as THREE from 'three';
import { PixelPost } from './core/post.js';
import { buildSet, MARK } from './scene/set.js';
import { buildCast, POSE } from './scene/cast.js';
import { stageFrom, stageAt } from './scene/staging.js';
import { setPose } from './scene/peopleModel-street.js';
import { CAMS, LOOKS, SHOTS, CARD } from './story.js';
import { LINES, BEATS, END, DUR } from './chapter.js';
import { VOICE_WINDOWS } from './voices.js';
import { drawCard, drawLine, drawCredits, drawPaused, drawCue } from './type.js';
import { paintedWords } from './speech.js';
import { clamp, smooth } from './config.js';

// The internal picture is 1600 x 900 and the canvas is shown at 1920 x 1080,
// so the pixel post pass has a real pixel grid to work with. The type layer
// uses the same grid, so the words sit in the picture.
const RW = 1600, RH = 900, CW = 1920, CH = 1080;

const canvas = document.getElementById('stage');
const typeCanvas = document.getElementById('type');
const tctx = typeCanvas.getContext('2d');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true });
renderer.setSize(RW, RH, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0a0a0c');

const camera = new THREE.PerspectiveCamera(34, CW / CH, 0.1, 60);

const set = buildSet(scene);
const cast = buildCast(scene);

// a soft hemisphere so the shadow side of a face is not pure black
const hemi = new THREE.HemisphereLight('#cfe0ee', '#4a4640', 0.24);
scene.add(hemi);
const fill = new THREE.DirectionalLight('#8fa6bb', 0.3);
fill.position.set(-5.5, 3.4, 4.6);
fill.target.position.set(0.4, 0.8, 0);
scene.add(fill);
scene.add(fill.target);

const post = new PixelPost(renderer, 1600, 1);
post.setSize(RW, RH);

// —— the state that the shots change ————————————————————————————————————
// Every actor keeps its place and its pose until a shot names it again.
const base = stageFrom(cast);

/** The stage for a line: the shot table read from the first line up to it. */
function stageFor(n) {
  return stageAt(base, SHOTS, n);
}

// The two things that happen once and then stay: the door swings open, and the
// money comes out of the bag. Both are read off the shot table, so the frame
// for a time is the frame whoever draws it.
const doorLine = Object.keys(SHOTS).map(Number).find((n) => SHOTS[n].fx === 'door');
const spillLine = Object.keys(SHOTS).map(Number).find((n) => SHOTS[n].fx === 'spill');

function applyActors(state) {
  for (const [name, actor] of Object.entries(cast)) {
    const s = state[name];
    actor.group.position.x = s.x;
    actor.group.position.z = s.z;
    actor.group.rotation.y = s.yaw;
    const pose = POSE[s.pose] || POSE.stand;
    setPose(actor.person, pose);
  }
}

function applyLook(look, k) {
  const L = LOOKS[look] || LOOKS.cold;
  set.bulbLight.color.set(L.bulb);
  set.bulbLight.intensity = L.bulbI;
  set.corridorLight.color.set(L.corridor);
  set.corridorLight.intensity = L.corridorI;
  fill.color.set(L.fill);
  fill.intensity = L.fillI;
  hemi.intensity = L.hemi;
  renderer.toneMappingExposure = L.exposure;
  // the bulb glass answers the light it carries
  set.bulb.material.emissiveIntensity = 0.5 + L.bulbI / 22;
}

function applyCamera(camKey, k, t, shot) {
  const c = CAMS[camKey] || CAMS.wide;
  const tgt = new THREE.Vector3(...c.tgt);
  const pos = new THREE.Vector3(...c.pos);

  // the frame is held tight on what the shot is about, then pushes in a
  // little further over the shot
  const push = (1 - 0.05 * k) * 0.82;
  pos.sub(tgt).multiplyScalar(push).add(tgt);

  // the knock shakes the room, and so does the fist and the boot that land
  const shakeAmp = shot.fx === 'knock' ? Math.max(0, 0.22 * Math.exp(-Math.max(0, k - 0.12) * 7)) : 0;
  if (shakeAmp > 0.0005) {
    pos.x += Math.sin(t * 63) * shakeAmp;
    pos.y += Math.sin(t * 71) * shakeAmp * 0.7;
  }
  if (shot.fx === 'kick' || shot.fx === 'punch') {
    const b = Math.max(0, 0.3 * Math.exp(-Math.max(0, k - 0.1) * 6));
    pos.x += Math.sin(t * 88) * b;
    pos.z += Math.cos(t * 79) * b * 0.6;
  }

  camera.position.copy(pos);
  camera.lookAt(tgt);
  camera.updateMatrixWorld();
}

/**
 * The words to paint into the picture for a line: the words a character says,
 * with the narration around them left to the picture. Returns the text, the
 * voice's window on the clock (null when the line has no voice yet), and
 * whether the words are a quotation inside a narrated line.
 */
function paintedFor(line) {
  const words = paintedWords(line);
  if (!words) return null;
  const voice = line && VOICE_WINDOWS[line.n];
  return {
    text: words.text,
    quoted: words.quoted,
    from: voice ? voice.start : null,
    to: voice ? voice.end : null,
  };
}

/**
 * How loud the painted words are: they arrive with the voice and clear a
 * breath after it ends. A line with no voice keeps the old beat — the type
 * arrives a quarter of the way into the shot and stays until the cut.
 */
const TYPE_IN = 0.18;
const TYPE_OUT = 0.25;

function typeAlpha(t, k, painted) {
  if (painted.from == null) return Math.min(1, Math.max(0, (k - 0.26) / 0.22));
  const fin = Math.min(1, Math.max(0, (t - painted.from) / TYPE_IN));
  const fout = Math.min(1, Math.max(0, (painted.to + TYPE_OUT - t) / TYPE_OUT));
  return Math.min(fin, fout);
}

/** Which beat the clock is in. */
function beatAt(t) {
  let i = 0;
  while (i < BEATS.length - 1 && t >= BEATS[i + 1].t0) i++;
  return { i, beat: BEATS[i] };
}

function drawFrame(t) {
  const { i, beat } = beatAt(t);

  if (beat.kind === 'card') {
    applyActors(stageFor(0));
    applyLook('dark', 0);
    // an empty room behind the card
    camera.position.set(-2.9, 1.9, 3.3);
    camera.lookAt(1.7, 1.05, 0.45);
    camera.updateMatrixWorld();
    set.doorHinge.rotation.y = 0;
    set.spill.visible = false;
    post.render(scene, camera);
    tctx.clearRect(0, 0, RW, RH);
    drawCard(tctx, RW, RH, beat.n === 0 ? CARD.head : CARD.tail, beat.n === 0 ? 'head' : 'tail', (t - beat.t0) / beat.dur);
    drawCredits(tctx, RW, RH, CARD.credits, beat.n === 999 ? smooth(0.5, 1, (t - beat.t0) / beat.dur) : 0);
    return;
  }

  const line = LINES.find((l) => l.n === beat.n);
  const shot = SHOTS[beat.n] || { cam: 'wide', look: 'cold' };
  const k = clamp((t - beat.t0) / beat.dur, 0, 1);

  applyActors(stageFor(beat.n));
  applyLook(shot.look, k);
  applyCamera(shot.cam, k, t, shot);

  // the door: shut until the tenth shot, opens through it, open for the rest
  const door = doorLine === undefined ? 0
    : beat.n > doorLine ? 1
    : beat.n === doorLine ? smooth(0, 0.45, k)
    : 0;
  set.doorHinge.rotation.y = -1.55 * door;

  // the money on the floor, out of the bag in the twenty-first shot
  const spilled = spillLine !== undefined && beat.n >= spillLine;
  set.spill.visible = spilled;
  if (spilled) set.spill.scale.setScalar(beat.n === spillLine ? Math.min(1, 0.2 + 0.8 * smooth(0, 0.5, k)) : 1);

  post.render(scene, camera);

  // the type, in the picture: the words a character says, on screen while the
  // voice is speaking and gone when it stops
  tctx.clearRect(0, 0, RW, RH);
  const painted = paintedFor(line);
  if (painted) drawLine(tctx, RW, RH, painted.text, typeAlpha(t, k, painted), painted.quoted);
}

// —— the page's contract with the renderer ————————————————————————————————
/** The frame for a time, and the marks that belong to the page. */
function frame(t) {
  drawFrame(t);
  if (drive) return;
  if (!playing) drawPaused(tctx, RW, RH);
  // a word at the start that says the film can be stopped, and again at the
  // end, where a click starts it over
  if (t < 7) drawCue(tctx, RW, RH, 'click to pause', Math.min(1, t / 1.5) * (1 - t / 7));
  else if (t >= DUR - 0.01) drawCue(tctx, RW, RH, 'click to play again', 1);
}

window.DUR = DUR;
window.render = (t) => { frame(t); };
window.__diorama = {
  THREE, scene, camera, renderer, post,
  freeze: (t) => { frame(t); },
  draw: (t) => { frame(t); },
  cast, set, story: { SHOTS, CAMS, LOOKS },
};
window.READY = true;

// The film plays itself on the page. A tool that drives the clock (the
// renderer, the stills) asks for ?drive=1 and keeps the hands on the clock.
//
// A click, or the space bar, stops it and starts it again: a film eight
// minutes long has to be pausable by whoever is watching it. A click on the
// end card starts it again from the beginning.
const drive = new URLSearchParams(location.search).has('drive');
let playing = true;
let clock = 0;
let last = performance.now();

function togglePlayback() {
  if (clock >= DUR - 0.01) {
    clock = 0;            // the end card held: a click starts the film again
    playing = true;
  } else {
    playing = !playing;
  }
  last = performance.now();
}

canvas.addEventListener('click', togglePlayback);
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    togglePlayback();
  }
});

if (!drive) {
  const tick = () => {
    const now = performance.now();
    if (playing) clock = Math.min(clock + (now - last) / 1000, DUR - 0.001);
    last = now;
    frame(clock);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

document.getElementById('meta')?.remove();
