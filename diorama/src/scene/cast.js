// The cast of chapter two, built from the diorama street rig.
//
// Everyone is authored geometry: no models are downloaded and none are
// imported, so the scene is self-contained and the licence sheet stays empty.
//
// Nine people:
//   chen     Chen Ping, out of prison three years, skinny, cold
//   mother   Tang Hongying, his mother, runs this room
//   bald     Bald Head, the collector, with four men
//   man1..4  his men
//   neigh1..3 the neighbours, watching from the corridor

import * as THREE from 'three';
import { buildPerson, setPose, blendPose, mixPose } from './peopleModel-street.js';
import { STAND, SEATED, CARRY, REACH_FWD, walkPose } from './poses.js';
import { mats, mat, HEX } from '../core/materials.js';
import { MARK } from './set.js';
import { hash } from '../config.js';

/** Poses the story needs, built from the library's pose entries. */
export const POSE = {
  stand: STAND,
  // arms folded, weight on one hip
  folded: blendPose(STAND, {
    shoulderL: [-0.95, 0, -0.22], shoulderR: [-0.95, 0, 0.22],
    elbowL: [-1.25, 0, 0], elbowR: [-1.25, 0, 0],
    hipL: [0.02, 0, 0.03], torso: [0.02, 0, 0],
  }),
  // one arm out, palm forward: "stay back"
  stop: blendPose(STAND, {
    shoulderR: [-1.15, 0, 0.34], elbowR: [-0.55, 0, 0],
    shoulderL: [0.1, 0, -0.16], head: [0, 0.35, 0],
  }),
  // hand up, pointing at someone
  point: blendPose(STAND, {
    shoulderR: [-1.45, 0, 0.2], elbowR: [-0.18, 0, 0], wristR: [0, 0, 0.2],
    head: [0, 0.3, 0], torso: [0.02, 0.18, 0],
  }),
  // carrying the cloth bag in front of the body
  carry: CARRY,
  // the mother: bent over, shoulders in, hands together
  plead: blendPose(STAND, {
    torso: [0.26, 0, 0], head: [0.18, 0, 0],
    shoulderL: [-0.85, 0, -0.3], shoulderR: [-0.85, 0, 0.3],
    elbowL: [-1.35, 0, 0], elbowR: [-1.35, 0, 0],
    hipL: [0.12, 0, 0.03], kneeL: [0.22, 0, 0], hipR: [0.12, 0, -0.03], kneeR: [0.22, 0, 0],
  }),
  // the mother: straightening up, angry
  bristle: blendPose(STAND, {
    torso: [-0.06, 0, 0], head: [-0.12, 0, 0],
    shoulderL: [-0.3, 0, -0.26], shoulderR: [-0.3, 0, 0.26],
    elbowL: [-1.15, 0, 0], elbowR: [-1.15, 0, 0],
    hipL: [0, 0, 0.02], hipR: [0, 0, -0.02],
  }),
  // a man on his knees
  kneel: blendPose(STAND, {
    torso: [0.16, 0, 0], head: [0.2, 0, 0],
    hipL: [-1.25, 0, 0.06], kneeL: [1.55, 0, 0], ankleL: [0.3, 0, 0],
    hipR: [-1.25, 0, -0.06], kneeR: [1.55, 0, 0], ankleR: [0.3, 0, 0],
    shoulderL: [-0.35, 0, -0.2], shoulderR: [-0.35, 0, 0.2],
    elbowL: [-1.2, 0, 0], elbowR: [-1.2, 0, 0],
  }),
  // doubled over, hands on the groin
  doubled: blendPose(STAND, {
    torso: [0.72, 0, 0], head: [0.3, 0, 0],
    shoulderL: [-0.5, 0, -0.34], shoulderR: [-0.5, 0, 0.34],
    elbowL: [-1.9, 0, 0], elbowR: [-1.9, 0, 0],
    hipL: [-0.35, 0, 0.05], kneeL: [0.75, 0, 0], hipR: [-0.35, 0, -0.05], kneeR: [0.75, 0, 0],
  }),
  // recoiling backwards from a punch
  recoil: blendPose(STAND, {
    torso: [-0.22, 0, 0], head: [-0.3, 0, 0],
    shoulderL: [-0.5, 0, -0.5], shoulderR: [-0.5, 0, 0.5],
    elbowL: [-0.9, 0, 0], elbowR: [-0.9, 0, 0],
    hipL: [0.2, 0, 0.03], hipR: [-0.12, 0, -0.03], kneeL: [0.3, 0, 0], kneeR: [0.16, 0, 0],
  }),
  // hurrying forward to help
  rush: blendPose(STAND, {
    torso: [0.22, 0, 0], head: [-0.08, 0, 0],
    shoulderL: [-0.75, 0, -0.24], shoulderR: [-0.75, 0, 0.24],
    elbowL: [-1.0, 0, 0], elbowR: [-1.0, 0, 0],
    hipL: [-0.3, 0, 0.03], kneeL: [0.42, 0, 0], hipR: [0.25, 0, -0.03], kneeR: [0.1, 0, 0],
  }),
  // flinching back from the cold light
  flinch: blendPose(STAND, {
    torso: [-0.16, 0, 0], head: [-0.26, 0, 0],
    shoulderL: [-0.35, 0, -0.42], shoulderR: [-0.35, 0, 0.42],
    elbowL: [-1.5, 0, 0], elbowR: [-1.5, 0, 0],
    hipL: [0.16, 0, 0.03], hipR: [0.16, 0, -0.03], kneeL: [0.28, 0, 0], kneeR: [0.28, 0, 0],
  }),
  // the neighbours: shoulders up, hiding
  edge: blendPose(STAND, {
    torso: [0.1, 0, 0], head: [0.06, 0, 0],
    shoulderL: [-0.42, 0, -0.3], shoulderR: [-0.42, 0, 0.3],
    elbowL: [-1.45, 0, 0], elbowR: [-1.45, 0, 0],
    hipL: [0.06, 0, 0.02], hipR: [0.06, 0, -0.02],
  }),
  // the library's reach pose, renamed for the table
  reach: REACH_FWD,
  seated: SEATED,
};

/** Every actor in the film, in the order the cast is built. */
export const CAST_NAMES = ['chen', 'mother', 'bald', 'man1', 'man2', 'man3', 'man4', 'neigh1', 'neigh2', 'neigh3'];

const TONES = mats.skinTones;

/** Build one actor. */
function actor(scene, name, opts, place) {
  const p = buildPerson(mats, opts);
  p.group.name = name;
  p.group.position.set(place[0], 0, place[1]);
  p.group.rotation.y = place[2] ?? 0;
  if (opts.scale) p.group.scale.set(...opts.scale);
  scene.add(p.group);
  return { name, person: p, group: p.group, joints: p.joints };
}

export function buildCast(scene) {
  const cast = {};

  // Chen Ping: thin, in a plain blue shirt, hair cropped. He stands in the
  // inner room until line 26, and he is the only figure lit from below.
  cast.chen = actor(scene, 'chen', {
    skin: TONES[2], hair: mats.hair[0],
    top: mat(HEX.steelBlue, { roughness: 0.92 }), bottom: mat(HEX.charcoal),
    topStyle: 'jacket', sleeve: 'long', hairStyle: 'short', loose: true,
    scale: [0.93, 1.0, 0.93],
  }, [MARK.inner[0], MARK.inner[1], 0.5]);

  // Tang Hongying: his mother. Grey cardigan, hair in a bun, a little stooped.
  cast.mother = actor(scene, 'mother', {
    skin: TONES[1], hair: mats.hair[1],
    top: mat(HEX.ash, { roughness: 0.95 }), bottom: mat(HEX.graphite),
    sleeve: 'long', hairStyle: 'bun',
    scale: [0.97, 0.96, 0.97],
  }, [MARK.doorIn[0], MARK.doorIn[1], -1.5]);

  // Bald Head: broad, bare arms, a chain. He is the largest thing in the room.
  cast.bald = actor(scene, 'bald', {
    skin: TONES[3], hair: mats.hair[0],
    top: mat(HEX.ink, { roughness: 0.85 }), bottom: mat(HEX.nearBlack),
    sleeve: 'none', topStyle: 'hoodie', hairStyle: 'buzz',
    scale: [1.16, 1.06, 1.16],
  }, [MARK.doorOut[0], MARK.doorOut[1], -1.5]);

  // His four men, in the corridor. Same build, different clothes, so they
  // read as a group without being clones.
  const men = [
    { top: HEX.tealDeep, hair: 0, scale: [1.08, 1.02, 1.08], at: [4.25, 0.45] },
    { top: HEX.slateDark, hair: 1, scale: [1.05, 0.99, 1.05], at: [4.6, 1.35] },
    { top: HEX.gunmetal, hair: 0, scale: [1.1, 1.04, 1.1], at: [4.45, 2.05] },
    { top: HEX.tealDark ?? HEX.olive, hair: 3, scale: [1.04, 1.0, 1.04], at: [5.05, 1.9] },
  ];
  men.forEach((m, i) => {
    cast['man' + (i + 1)] = actor(scene, 'man' + (i + 1), {
      skin: TONES[2 + (i % 3)], hair: mats.hair[m.hair],
      top: mat(m.top, { roughness: 0.9 }), bottom: mat(i % 2 ? HEX.charcoal : HEX.ink),
      sleeve: 'short', hairStyle: i === 3 ? 'short' : 'buzz',
      scale: m.scale,
    }, [m.at[0], m.at[1], -1.6 + i * 0.25]);
  });

  // The neighbours: in the corridor, half hidden, watching.
  const neigh = [
    { top: HEX.bone, hair: 2, style: 'bun', at: [4.55, -0.55], face: -1.8 },
    { top: HEX.taupe, hair: 1, style: 'short', at: [5.15, -1.1], face: -1.5 },
    { top: HEX.olive, hair: 3, style: 'short', at: [4.35, -1.45], face: -1.9 },
  ];
  neigh.forEach((n, i) => {
    cast['neigh' + (i + 1)] = actor(scene, 'neigh' + (i + 1), {
      skin: TONES[1 + (i % 3)], hair: mats.hair[n.hair],
      top: mat(n.top, { roughness: 0.95 }), bottom: mat(HEX.olive),
      sleeve: 'long', hairStyle: n.style,
      scale: [0.96, 0.97, 0.96],
    }, [n.at[0], n.at[1], n.face]);
  });

  return cast;
}

/**
 * Put an actor on a mark, turned to face a point. Faces +Z.
 */
export function place(actor, x, z, faceX = null, faceZ = null, yaw = null) {
  actor.group.position.x = x;
  actor.group.position.z = z;
  if (yaw !== null) {
    actor.group.rotation.y = yaw;
  } else if (faceX !== null || faceZ !== null) {
    const dx = (faceX ?? x) - x;
    const dz = (faceZ ?? z) - z;
    actor.group.rotation.y = Math.atan2(dx, dz);
  }
}

/** Walk a figure along a straight mark, so an entrance plays as an entrance. */
export function walkTo(actor, from, to, k, phase = 0) {
  const x = from[0] + (to[0] - from[0]) * k;
  const z = from[1] + (to[1] - from[1]) * k;
  actor.group.position.x = x;
  actor.group.position.z = z;
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  if (Math.abs(dx) + Math.abs(dz) > 0.001) actor.group.rotation.y = Math.atan2(dx, dz);
  return walkPose(phase, { amp: 1 });
}
