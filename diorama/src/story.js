// Chapter two, shot by shot.
//
// Every line of the chapter is one shot. The shot table below has one entry
// for each of the seventy-one lines, plus the title and end cards, and
// tools/check_story.mjs fails the build if a line has no shot.
//
// A shot names:
//   cam   the camera key below
//   look  the light: cold | warm | blood | dark | flash
//   fx    an optional effect fired as the shot comes in
//   beat  where the named actors are and what pose they hold. An actor that
//         is not named keeps the pose and the place of the last shot.
//
// The story in one line: a woman opens her door to a man who wants money,
// her son comes out of the inner room, the man takes the money anyway,
// hits her, and the son puts nine people on their knees.

export const CAMS = {
  wide:        { pos: [-2.95, 1.9, 3.3],  tgt: [1.75, 1.05, 0.45] },
  wideLow:     { pos: [-2.6, 1.25, 2.7],  tgt: [1.9, 0.95, 0.5] },
  door:        { pos: [0.25, 1.5, 2.8],   tgt: [3.25, 1.2, 0.95] },
  doorTight:   { pos: [1.45, 1.45, 2.4],  tgt: [3.35, 1.25, 1.0] },
  mother:      { pos: [1.15, 1.4, 2.35],  tgt: [2.72, 1.25, 0.95] },
  chen:        { pos: [-0.35, 1.45, 1.3], tgt: [-2.35, 1.2, -1.25] },
  chenFace:    { pos: [-0.7, 1.55, 0.4],  tgt: [-2.4, 1.42, -1.3] },
  bag:         { pos: [1.1, 1.1, 0.9],    tgt: [2.65, 0.72, -1.6] },
  bald:        { pos: [1.45, 1.55, 2.9],  tgt: [2.8, 1.3, 0.95] },
  crowd:       { pos: [1.45, 1.7, -2.35], tgt: [4.95, 1.35, 0.85] },
  neigh:       { pos: [2.5, 1.6, 0.35],   tgt: [4.95, 1.45, 1.75] },
  neigh2:      { pos: [2.6, 1.55, 1.95],  tgt: [5.05, 1.4, -1.0] },
  twoshot:     { pos: [-0.8, 1.55, 3.4],  tgt: [2.35, 1.25, 0.8] },
  low:         { pos: [2.1, 0.6, 2.4],    tgt: [1.15, 1.2, 0.25] },
  floor:       { pos: [1.1, 0.55, 2.5],   tgt: [2.4, 0.35, 0.7] },
  stool:       { pos: [0.3, 1.25, 2.15],  tgt: [1.4, 0.95, 0.2] },
  corridor:    { pos: [3.0, 1.55, 2.45],  tgt: [5.4, 1.35, 0.4] },
};

/**
 * The light each look carries. The fill is one light: its colour and strength
 * here are the sum of the look's own fill and the winter fill that used to
 * sit behind it, so removing the second light changed nothing in the picture.
 */
export const LOOKS = {
  cold:  { bulb: '#dce9f4', bulbI: 13.0, corridor: '#a8c4dc', corridorI: 0.9,  fill: '#90a6b9', fillI: 0.90, hemi: 0.42, exposure: 1.04 },
  warm:  { bulb: '#ffc98a', bulbI: 19.0, corridor: '#b9cfe0', corridorI: 0.8,  fill: '#9c9692', fillI: 0.83, hemi: 0.46, exposure: 1.08 },
  blood: { bulb: '#ff9a72', bulbI: 16.0, corridor: '#c06a5a', corridorI: 0.75, fill: '#847d82', fillI: 0.78, hemi: 0.4,  exposure: 1.06 },
  dark:  { bulb: '#bfd0e0', bulbI: 10.0, corridor: '#8fa6bb', corridorI: 0.6,  fill: '#758794', fillI: 0.70, hemi: 0.34, exposure: 1.0 },
  flash: { bulb: '#dcefff', bulbI: 26.0, corridor: '#cfe6ff', corridorI: 1.3,  fill: '#a4bfd4', fillI: 1.13, hemi: 0.55, exposure: 1.18 },
};

// Mark shorthand for the shot table.
const INNER = [-2.45, -1.45];
const INNER_DOOR = [-1.3, -0.5];
const DOOR_IN = [2.62, 1.0];
const DOOR_OUT = [3.95, 1.0];
const CORNER = [2.72, -1.72];
const STOOL = [1.3, 0.15];
const CENTRE = [0.1, 0.15];

const MEN_CORRIDOR = {
  man1: [4.25, 0.45], man2: [4.6, 1.35], man3: [4.45, 2.05], man4: [5.05, 1.9],
};
const NEIGH_CORRIDOR = { neigh1: [4.55, -0.55], neigh2: [5.15, -1.1], neigh3: [4.35, -1.45] };

/** One entry per line of the chapter. */
const RAW = {
  1:  { cam: 'chen', look: 'cold', beat: { chen: [INNER, 'stand'] } },
  2:  { cam: 'chenFace', look: 'cold', beat: { chen: [INNER, 'folded'] } },
  3:  { cam: 'chen', look: 'cold', beat: { chen: [INNER, 'stand'] } },

  4:  { cam: 'door', look: 'cold', fx: 'knock', beat: { mother: [DOOR_IN, 'plead'] } },
  5:  { cam: 'mother', look: 'warm', beat: { mother: [DOOR_IN, 'plead'] } },
  6:  { cam: 'chen', look: 'warm', beat: { chen: [INNER_DOOR, 'stand'], mother: [DOOR_IN, 'plead'] } },
  7:  { cam: 'chenFace', look: 'warm', beat: { chen: [INNER_DOOR, 'folded'] } },
  8:  { cam: 'mother', look: 'warm', beat: { mother: [DOOR_IN, 'stop'] } },
  9:  { cam: 'wide', look: 'warm', fx: 'push', beat: { chen: [INNER, 'stand'], mother: [DOOR_IN, 'plead'] } },
  10: { cam: 'door', look: 'warm', fx: 'door', beat: { bald: [DOOR_OUT, 'stop'], mother: [DOOR_IN, 'plead'] } },
  11: { cam: 'bald', look: 'warm', beat: { bald: [DOOR_IN, 'stop'] } },
  12: { cam: 'twoshot', look: 'warm', beat: { bald: [DOOR_IN, 'stop'], mother: [DOOR_IN, 'plead'] } },
  13: { cam: 'mother', look: 'warm', beat: { mother: [DOOR_IN, 'plead'] } },
  14: { cam: 'bag', look: 'warm', fx: 'toBag', beat: { mother: [CORNER, 'carry'] } },

  15: { cam: 'crowd', look: 'warm', beat: { ...NEIGH_CORRIDOR } },
  16: { cam: 'neigh', look: 'warm', beat: { neigh1: [4.55, -0.55, 'edge'], neigh2: [4.9, -1.05, 'edge'] } },
  17: { cam: 'neigh2', look: 'warm', beat: { neigh2: [4.9, -1.05, 'edge'], neigh3: [4.3, -1.45, 'edge'] } },
  18: { cam: 'neigh', look: 'warm', beat: { neigh1: [4.6, -0.6, 'edge'] } },
  19: { cam: 'crowd', look: 'warm', fx: 'edge' },

  20: { cam: 'twoshot', look: 'warm', beat: { bald: [2.45, 0.95, 'reach'], mother: [CORNER, 'carry'] } },
  21: { cam: 'bag', look: 'warm', fx: 'spill', beat: { bald: [2.62, 0.15, 'folded'], mother: [CORNER, 'plead'] } },
  22: { cam: 'bald', look: 'warm', beat: { bald: [2.45, 0.95, 'stop'] } },
  23: { cam: 'bald', look: 'warm' },
  24: { cam: 'mother', look: 'warm', beat: { mother: [2.5, 0.9, 'plead'] } },
  25: { cam: 'doorTight', look: 'warm', beat: { mother: [2.5, 0.9, 'stand'] } },

  26: { cam: 'twoshot', look: 'blood', fx: 'kick', beat: { bald: [2.3, 0.9, 'reach'], mother: [2.35, 0.42, 'doubled'] } },
  27: { cam: 'bald', look: 'blood', beat: { bald: [2.3, 0.9, 'stop'] } },
  28: { cam: 'low', look: 'blood', fx: 'rush', beat: { chen: [1.55, 0.35, 'rush'], mother: [2.35, 0.42, 'doubled'] } },
  29: { cam: 'chenFace', look: 'blood', fx: 'cold', beat: { chen: [1.3, 0.3, 'stop'] } },
  30: { cam: 'crowd', look: 'blood', beat: { man1: [2.95, 0.9, 'flinch'], man2: [3.25, 1.35, 'flinch'], man3: [3.1, 1.85, 'flinch'] } },
  31: { cam: 'mother', look: 'blood', beat: { mother: [2.4, 0.55, 'plead'] } },
  32: { cam: 'twoshot', look: 'blood', beat: { chen: [1.45, 0.6, 'stand'], mother: [2.4, 0.55, 'plead'] } },
  33: { cam: 'chen', look: 'blood', beat: { chen: [1.45, 0.6, 'stop'] } },
  34: { cam: 'stool', look: 'blood', beat: { mother: [STOOL, 'seated'], chen: [1.6, 0.55, 'stop'] } },

  35: { cam: 'bald', look: 'blood', beat: { bald: [2.45, 1.0, 'folded'] } },
  36: { cam: 'twoshot', look: 'blood', beat: { bald: [2.45, 1.0, 'point'] } },
  37: { cam: 'bald', look: 'blood', beat: { bald: [2.45, 1.0, 'folded'] } },
  38: { cam: 'crowd', look: 'blood', beat: { man1: [2.95, 0.9, 'folded'], man2: [3.25, 1.35, 'folded'], man3: [3.1, 1.85, 'folded'] } },
  39: { cam: 'crowd', look: 'blood', fx: 'laugh' },
  40: { cam: 'chen', look: 'blood', beat: { chen: [1.6, 0.55, 'stop'] } },
  41: { cam: 'chenFace', look: 'blood', beat: { chen: [1.6, 0.55, 'folded'] } },
  42: { cam: 'bald', look: 'blood', beat: { bald: [2.45, 1.0, 'point'] } },
  43: { cam: 'twoshot', look: 'blood' },
  44: { cam: 'chen', look: 'blood', beat: { chen: [1.6, 0.55, 'folded'] } },
  45: { cam: 'stool', look: 'blood', beat: { mother: [STOOL, 'bristle'] } },
  46: { cam: 'mother', look: 'dark', beat: { mother: [STOOL, 'bristle'] } },

  47: { cam: 'low', look: 'dark', fx: 'cold', beat: { chen: [1.75, 0.75, 'point'] } },
  48: { cam: 'chenFace', look: 'dark', beat: { chen: [1.75, 0.75, 'stop'] } },
  49: { cam: 'wide', look: 'dark', fx: 'hush' },
  50: { cam: 'bald', look: 'dark', beat: { bald: [2.45, 1.0, 'stop'] } },
  51: { cam: 'twoshot', look: 'dark', fx: 'punch', beat: { bald: [2.2, 0.95, 'reach'] } },
  52: { cam: 'chen', look: 'dark', beat: { chen: [1.75, 0.75, 'recoil'] } },
  53: { cam: 'twoshot', look: 'flash', fx: 'boom' },
  54: { cam: 'low', look: 'flash', fx: 'kick', beat: { chen: [1.7, 0.7, 'point'] } },
  55: { cam: 'floor', look: 'blood', beat: { bald: [2.3, 0.6, 'doubled'] } },
  56: { cam: 'mother', look: 'blood', beat: { mother: [STOOL, 'plead'] } },
  57: { cam: 'twoshot', look: 'blood' },
  58: { cam: 'chen', look: 'dark', beat: { chen: [1.6, 0.7, 'folded'] } },
  59: { cam: 'floor', look: 'blood', beat: { bald: [2.3, 0.6, 'doubled'] } },
  60: { cam: 'floor', look: 'blood' },
  61: { cam: 'wide', look: 'dark', fx: 'charge', beat: { man1: [3.0, 0.95, 'rush'], man2: [3.25, 1.45, 'rush'] } },
  62: { cam: 'low', look: 'flash', fx: 'light', beat: { man1: [3.0, 0.95, 'kneel'], man2: [3.25, 1.45, 'kneel'], man3: [3.1, 1.9, 'kneel'], man4: [3.4, 1.6, 'kneel'] } },
  63: { cam: 'bald', look: 'flash', beat: { bald: [2.4, 0.8, 'kneel'] } },
  64: { cam: 'crowd', look: 'flash', beat: { neigh1: [4.55, -0.55, 'edge'], neigh2: [5.15, -1.1, 'edge'], neigh3: [4.35, -1.45, 'edge'] } },

  65: { cam: 'chenFace', look: 'dark', beat: { chen: [1.8, 0.8, 'point'] } },
  66: { cam: 'low', look: 'dark' },
  67: { cam: 'floor', look: 'dark', beat: { bald: [2.3, 0.7, 'kneel'] } },
  68: { cam: 'bald', look: 'dark', beat: { bald: [2.3, 0.7, 'kneel'] } },
  69: { cam: 'crowd', look: 'dark', beat: { man1: [3.0, 0.95, 'kneel'], man2: [3.25, 1.45, 'kneel'], man3: [3.1, 1.9, 'kneel'], man4: [3.4, 1.6, 'kneel'] } },
  70: { cam: 'low', look: 'dark', beat: { chen: [1.8, 0.8, 'stop'] } },
  71: { cam: 'wide', look: 'dark', fx: 'leave', beat: { bald: [3.35, 1.0, 'folded'], man1: [3.9, 0.6, 'stand'], man2: [4.1, 1.3, 'stand'], man3: [4.2, 1.9, 'stand'], man4: [4.5, 1.7, 'stand'] } },
};

export const CARD = {
  head: { title: 'THE KNOCK', sub: 'chapter two' },
  tail: { title: 'THE KNOCK', sub: 'a diorama in seventy-one shots' },
  credits: 'built in code · chapter two of the story',
};

// A placement in the table is written flat — [x, z] or [x, z, pose] — and is
// normalised here to [mark, pose], which is what the stage reads.
const norm = (spec) => (Array.isArray(spec[0]) ? spec : [[spec[0], spec[1]], spec[2]]);

export const SHOTS = Object.fromEntries(
  Object.entries(RAW).map(([n, shot]) => [
    n,
    {
      ...shot,
      beat: Object.fromEntries(Object.entries(shot.beat || {}).map(([who, spec]) => [who, norm(spec)])),
    },
  ])
);
