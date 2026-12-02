// The 21 shots of "The Man Who Paid to Get Arrested", locked to the user's narration take.
// Each shot: set, land frame (the key word), camera hold + switch move, characters, set state, render options.
// All timing numbers live here (one block per shot), separate from the drawing and model code.
import * as THREE from 'three';
import { K, E, S, clamp, lerp, bounce, nod, sag, addHead, blink, viseme, walk, FPS } from './lib/anim.js';
import { buildLobby } from './sets/lobby.js';
import { NED, MARLOW, CRIMP, makeExtra } from './chars/cast.js';
import { buildStreet } from './sets/street.js';
import { buildHallway } from './sets/hallway.js';
import { buildKitchen } from './sets/kitchen.js';
import { buildAttic } from './sets/attic.js';

// word start times (s) of the user's take, Whisper medium.en on the unmodified file (index = word number)
const WS = [0.00,0.22,0.48,0.74,0.88,1.28,1.68,1.92,2.32,2.68,2.94,3.06,3.48,4.12,4.40,5.16,5.36,5.66,6.38,6.50,6.70,6.98,7.44,7.86,8.24,9.16,9.28,9.52,9.74,9.94,10.68,10.86,11.02,11.32,11.96,12.16,12.52,13.44,13.90,14.74,15.48,15.70,15.86,16.10,16.72,16.86,17.26,18.82,19.52,19.74,20.64,20.76,21.02,21.20,21.32,21.58,21.82,22.34,22.68,23.22,23.44,23.78,24.08,24.20,24.38,24.94,25.08,25.22,25.88,26.04,26.24,26.96,27.48,27.78,27.90,28.00,28.20,28.54,28.86,29.30,29.90,30.40,30.52,30.96,31.24,31.62,31.82,32.00,32.18,32.40,32.62,33.46,33.56,33.76,33.92,34.14,34.74,34.86,35.24,35.48,35.68,35.84,36.34,36.44,37.08,37.16,37.38,38.20,38.30,38.44,38.62,39.30,39.50,39.78,40.30,40.66,40.80,40.98,41.22,41.42,41.66,41.82,42.48,42.60,42.94,43.52,43.84,44.02,44.14,44.80,45.36,45.52,45.80,46.02,46.32,46.54,46.78,47.00,47.18,47.30,47.90,48.06,48.70,48.88,49.08,49.36,49.98,50.10,50.30,50.50];
const WE = i => (i + 1 < WS.length ? Math.min(WS[i + 1], WS[i] + 0.6) : WS[i] + 0.25);
export const F = i => Math.round(WS[i] * FPS);              // frame of word i
const words = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push({ word: TEXT[i], start: WS[i], end: WE(i) - 0.04 }); return r; };
const TEXT = 'A man paid a police officer to arrest him, and the officer refused the money. It\'s Tuesday morning. He has one suitcase and zero crimes. He walks into the station. Lock me up, please. The officer laughs. For what? Anything. I\'ll steal a pen. The officer sighs. Sir, go home. He sits on the floor and refuses to leave. The officer brings him a coffee, then a blanket, then a chair. Wait, why does he want jail so badly? You see, his landlord just raised the rent for the third time. Think about your phone plan. You never read the fine print, and suddenly, it costs double. He did the math. Jail is free, and it comes with three meals a day. The officer finally points at the door. Sir, our cells are full of people who wanted out. He leaves, rents a smaller room, and keeps the pen.'.split(' ');
export const TOTAL = 1530; // 51.0 s: last word ends 50.70 s, + 0.3 s

export const SETS = { lobby: buildLobby, street: buildStreet, hallway: buildHallway, kitchen: buildKitchen, attic: buildAttic };
export const CAST = {
  ned: { spec: NED, card: { w: 2.0, h: 2.5 } }, mar: { spec: MARLOW, card: { w: 2.0, h: 2.3 } }, crimp: { spec: CRIMP, card: { w: 1.8, h: 2.5 } },
};

// ---------- camera helper: hold pose + incoming switch move + outgoing continuation ----------
function camera(f, land, next, hold, inn = {}, out = {}, extra = {}) {
  const u = clamp((f - (land - 12)) / 26), ein = 1 - E.switch(u);
  const v = clamp((f - (next - 12)) / 10), eout = E.inCubic(v);
  const add = (a, d1, d2) => a.map((x, i) => x + (d1 ? d1[i] * ein : 0) + (d2 ? d2[i] * eout : 0));
  let pos = add(hold.pos, inn.pos, out.pos), tgt = add(hold.tgt, inn.tgt, out.tgt);
  let fov = hold.fov + (inn.fov || 0) * ein + (out.fov || 0) * eout;
  // purposeful slow push (only when it has a job), reaction push, impact bump (2 frames)
  if (extra.push) { const [f0, f1, amt] = extra.push; const k = E.inOutSine(clamp((f - f0) / (f1 - f0))); pos = pos.map((x, i) => x + (tgt[i] - x) * amt * k); }
  for (const b of extra.bumps || []) { const d = f - b; if (d >= 0 && d < 6) fov *= 1 - (d < 2 ? (d + 1) * 0.065 : 0.13 * (1 - (d - 1) / 5)); }
  let roll = (inn.roll || 0) * ein + (extra.roll ? extra.roll(f) : 0);
  return { pos, tgt, fov, roll };
}
// shot timing: spans from (land - 9) to (nextLand - 2): a 7-frame dissolve inside each switch move
function shot(id, set, landWord, at, landFrame) { return { id, set, land: landFrame ?? (landWord === null ? 0 : F(landWord)), at }; }

const TY = 1.05; // desk top
const NED_DESK = [0.55, 0, -0.82], MAR_DESK = [0.98, 0.24, -2.38];
const neutralArms = { armL: { sh: 0.12, el: 0.1 }, armR: { sh: 0.12, el: 0.1 } };
const nedBase = (f, extra = {}) => ({ expr: { hopeful: 1 }, blink: blink(f, 11), ...neutralArms, ...extra });
const marBase = (f, extra = {}) => ({ expr: { tired: 0.5, neutral: 0.5 }, blink: blink(f, 23), ...neutralArms, ...extra });
// forward direction on the card (+1 = screen right) from the yaw the renderer computed
const fx = yaw => (Math.sin(yaw) >= 0 ? 1 : -1);

const LIST = [
  // 1 — "A man paid ..." : he slaps a fan of banknotes on the desk (the hook image at once)
  shot('01', 'lobby', null, (f, w) => {
    const land = 0, next = L(1);
    const slap = F(2) + 1; // "paid"
    return {
      cam: camera(f, land - 40, next, { pos: [3.45, 1.3, -1.5], tgt: [0.7, 1.3, -1.55], fov: 68 }, {}, { pos: [-0.6, 0.05, -0.1] }, { bumps: [slap] }),
      chars: {
        ned: { pos: [0.55, 0, -0.95], face: [0.6, -2.0], pose: yaw => { const d = fx(yaw); const up = K(f, [[0, 0], [slap - 7, 1, 'outCubic'], [slap, 0, 'inCubic']]); const hit = f >= slap;
          return nedBase(f, { lean: hit ? K(f, [[slap, 0.16], [slap + 8, 0.1, 'outCubic']]) : 0.04 + up * -0.06, expr: { determined: 0.6, hopeful: 0.4 },
            armR: { target: hit ? [d * 0.42, 1.08] : [d * (0.3 - up * 0.08), 1.12 + up * 0.38], hand: 'dot', holds: hit ? null : { type: 'notes', spread: 0 } },
            armL: { target: [d * 0.12, 0.78], hand: 'dot' }, squash: hit ? S(f, slap, 0.95, 1, { k: 300, c: 14 }) : 1 }); } },
        mar: { pos: [0.98, 0.24, -2.1], face: [0.5, 0.5], pose: () => marBase(f, { headPitch: -0.35, look: [0, -0.6], glassesSlide: 0.15, expr: { tired: 1 }, headBounce: f >= slap ? bounce(f, slap + 2, { h: 0.06, hopF: 8, rebounds: 1 }) : undefined }) },
      },
      state: { door: 0 }, opts: { focus: 2.9, focusRange: 5 },
      after: (w) => { w.props.notes.visible = f >= slap; },
    };
  }),
  // 1b — "... a police officer to arrest him," : she looks up over her glasses; his wrists come in together
  shot('01b', 'lobby', 4, (f, w) => {
    const land = L(1), next = L(2); const lookUp = F(5) + 2, wrists = F(7) - 4;
    return {
      cam: camera(f, land, next, { pos: [1.55, 1.16, -1.05], tgt: [0.85, 1.45, -2.4], fov: 50 }, { pos: [0.5, 0.1, 0.4], tgt: [0.3, 0, 0], fov: 6 }, { pos: [0.15, 0, 0.25] }, { push: [lookUp, lookUp + 40, 0.06] }),
      chars: {
        ned: { pos: NED_DESK, face: [0.9, -2.0], pose: yaw => nedBase(f, { expr: { hopeful: 1 }, armL: { target: f > wrists ? [0.05, 1.3] : [-0.1, 0.8] }, armR: { target: f > wrists ? [0.1, 1.28] : [0.15, 0.8] } }) },
        mar: { pos: MAR_DESK, face: [0.6, -0.8], pose: () => { const up = E.outBack(clamp((f - lookUp) / 7));
          return marBase(f, { headPitch: lerp(-0.35, 0.12, up), look: [lerp(0, -0.1, up), lerp(-0.6, 0.55, up)], glassesSlide: lerp(0.15, 0.5, up), expr: f > lookUp ? { suspicious: 0.7, tired: 0.3 } : { tired: 1 }, headBounce: bounce(f, lookUp, { h: 0.07, hopF: 9, rebounds: 1 }) }); } },
      },
      state: { door: 0 }, opts: { focus: 1.5, focusRange: 3 },
      after: (w) => { w.props.notes.visible = true; },
    };
  }),
  // 2 — "and the officer refused the money." : over his shoulder; one finger slides the notes back; stern nod
  shot('02', 'lobby', 12, (f, w) => {
    const land = L(2), next = L(3); const slide = F(12), nodF = F(14);
    const slideK = E.inOutCubic(clamp((f - slide) / 18));
    return {
      cam: camera(f, land, next, { pos: [0.05, 1.9, 0.35], tgt: [1.0, 1.4, -2.4], fov: 36 }, { pos: [-0.5, 0.1, 0.2], tgt: [-0.2, 0, 0] }, { pos: [0, 0.4, 0.6], tgt: [0, 0.6, 1.5] }),
      chars: {
        ned: { pos: [0.42, 0, -0.62], face: [0.9, -2.0], pose: () => nedBase(f, { expr: { hopeful: 0.5, sad: 0.5 } }) },
        mar: { pos: MAR_DESK, face: [0.5, 0.0], pose: () => marBase(f, { expr: { stern: 1 }, glassesSlide: 0.45, armR: { target: [lerp(-0.05, -0.3, slideK) * -1 + 0.15, 1.07 - 0.24 + 0.02], hand: 'point', pointDir: [0, -1] }, headBounce: nod(f, nodF, { depth: 0.12 }) }) },
      },
      state: { door: 0 }, opts: { focus: 2.7, focusRange: 4 },
      after: (w) => { w.props.notes.visible = true; w.props.notes.position.z = -1.35 + 0.22 * slideK; },
    };
  }),
  // 3 — "It's Tuesday morning. He has one suitcase and zero crimes." : the steep wet street at 8:40
  shot('03', 'street', 16, (f, w) => w.shot3(f, L(3), L(4), camera)),
  // 4 — "He walks into the station. Lock me up, please." : door opens, bell jingles, he walks in to the desk
  shot('04', 'lobby', 26, (f, w) => {
    const land = L(4), next = L(5); const open = land - 6, walkEnd = F(30) - 2; const wrists = F(30);
    const walkK = clamp((f - (land + 4)) / (walkEnd - land - 4)); const pos = [lerp(-2.45, 0.4, E.inOutSine(walkK)), 0, lerp(2.4, -0.55, E.inOutSine(walkK))];
    const wk = walk(f); const walking = walkK > 0 && walkK < 1;
    return {
      cam: camera(f, land, next, { pos: [2.6, 1.55, -2.35], tgt: [-1.2, 1.0, 1.4], fov: 52 }, { pos: [0.4, 0.5, 0.3], tgt: [0, 0, 0.6], fov: 8 }, { pos: [-0.2, -0.1, 0.1] }),
      chars: {
        ned: { pos, face: walking ? [0.4, -1.2] : [0.6, -2.0], pose: yaw => { const d = fx(yaw); return nedBase(f, { expr: f > wrists ? { hopeful: 1 } : { determined: 0.5, hopeful: 0.5 }, headY: walking ? wk.bob : 0, legL: walking ? { foot: wk.footL } : {}, legR: walking ? { foot: wk.footR } : {},
          armL: f > wrists ? { target: [d * 0.25, 1.32] } : { sh: 0.15 + (walking ? wk.armSwing * 0.3 : 0), el: 0.2 }, armR: f > wrists ? { target: [d * 0.28, 1.3] } : { sh: 0.15 - (walking ? wk.armSwing * 0.3 : 0), el: 0.2, holds: null },
          viseme: viseme(f, words(30, 33)), headBounce: f > wrists ? bounce(f, wrists, { h: 0.1, hopF: 9, rebounds: 1 }) : undefined }); } },
        mar: { pos: MAR_DESK, face: [0, 1.5], pose: () => marBase(f, { expr: { tired: 0.6, suspicious: 0.4 }, look: [-0.4, 0] }) },
      },
      state: { door: K(f, [[open, 0], [open + 14, 1, 'outBack'], [land + 30, 1], [land + 52, 0.0, 'inOutSine']]), bellSwing: clamp((f - open) / 6) * Math.max(0, 1 - (f - open - 20) / 60) },
      opts: { focus: 3.5, focusRange: 6 },
      after: (w) => { w.props.notes.visible = false; w.props.suitcase.visible = true; const p = w.cards.ned.group.position; w.props.suitcase.position.set(p.x + 0.3, 0, p.z + 0.05); },
    };
  }),
  // 5 — "The officer laughs. For what?" : one short laugh, then glasses slide down, one brow up
  shot('05', 'lobby', 36, (f, w) => {
    const land = L(5), next = L(6); const laugh = F(36), forWhat = F(37);
    return {
      cam: camera(f, land, next, { pos: [0.82, 1.7, -0.75], tgt: [0.98, 1.58, -2.4], fov: 36 }, { pos: [-0.3, -0.2, 0.5], tgt: [-0.1, 0, 0], fov: 8 }, { pos: [-0.3, -0.25, 0.1] }, { push: [forWhat, forWhat + 30, 0.12], roll: ff => clamp((ff - forWhat) / 20) * 0.05 }),
      chars: { mar: { pos: MAR_DESK, face: [0.6, 0.4], pose: () => marBase(f, { expr: f < forWhat - 2 ? (f > laugh ? { laugh: 1 } : { neutral: 1 }) : { suspicious: 1 }, glassesSlide: f > forWhat ? lerp(0.3, 0.75, E.outCubic(clamp((f - forWhat) / 8))) : 0.3,
        headBounce: addHead(bounce(f, laugh, { h: 0.1, hopF: 8, rebounds: 2 }), f > forWhat ? { y: 0 } : {}), headRoll: f > forWhat ? E.inOutSine(clamp((f - forWhat) / 10)) * 0.14 : 0, viseme: viseme(f, words(37, 38)), look: f > forWhat ? [0.25, 0.1] : [0, 0] }) } },
      state: { door: 0 }, opts: { focus: 1.1, focusRange: 2.2 },
    };
  }),
  // 6 — "Anything! I'll steal a pen!" : low object POV on the desk top: his fingers creep toward the chained pen
  shot('06', 'lobby', 39, (f, w) => {
    const land = L(6), next = L(7); const steal = F(41);
    const creep = E.inOutSine(clamp((f - steal + 6) / 24));
    return {
      cam: camera(f, land, next, { pos: [0.33, 1.13, -1.78], tgt: [0.27, 1.32, -0.9], fov: 50 }, { pos: [0.1, 0.3, -0.1], tgt: [0, -0.2, 0] }, { pos: [0.05, 0.25, 0.0] }),
      chars: {
        ned: { pos: [0.3, 0, -0.98], face: [0.3, -2.0], pose: yaw => nedBase(f, { expr: { hopeful: 0.4, smug: 0.6 }, look: [creep > 0.3 ? 0.5 : 0, -0.4], lean: 0.12, viseme: viseme(f, words(39, 43)), headBounce: bounce(f, land + 2, { h: 0.08, hopF: 8, rebounds: 1 }),
          armR: { target: [lerp(0.32, -0.02, creep) * fx(yaw), lerp(1.22, 1.13, creep)], hand: creep > 0.6 ? 'open' : 'dot' } }) },
        mar: { pos: MAR_DESK, face: [0.3, 0.5], pose: () => marBase(f, { expr: { suspicious: 1 }, look: [0.2, -0.3] }) },
      },
      state: { door: 0 }, opts: { focus: 0.6, focusRange: 1.4, dof: 0.9 },
    };
  }),
  // 7 — "The officer sighs. Sir, go home." : over her shoulder, arm in foreground pointing at the bright door
  shot('07', 'lobby', 46, (f, w) => {
    const land = L(7), next = L(8); const sigh = F(46), point = F(48) - 2;
    const pt = E.outBack(clamp((f - point) / 7));
    return {
      cam: camera(f, land, next, { pos: [2.5, 2.05, -2.6], tgt: [-1.4, 0.95, 1.9], fov: 56 }, { pos: [0.4, 0.2, -0.2], tgt: [0.6, 0, 0] }, { pos: [0, 0.25, 0], tgt: [0.3, -0.6, 0.6] }),
      chars: {
        mar: { pos: [2.0, 0.24, -2.2], face: [-0.4, 1.6], pose: yaw => marBase(f, { expr: f < point ? { tired: 1 } : { stern: 0.7, tired: 0.3 }, headBounce: addHead(sag(f, sigh, { depth: 0.14 }), f > point ? nod(f, point + 4, { depth: 0.08 }) : {}), viseme: viseme(f, words(47, 49)),
          armR: f > point ? { target: [lerp(0.25, 0.62, pt) * fx(yaw), lerp(1.0, 1.45, pt)], hand: 'point', pointDir: [fx(yaw), 0.15] } : { sh: 0.12, el: 0.1 } }) },
        ned: { pos: [0.15, 0, -0.62], face: [1.0, -2.2], pose: () => nedBase(f, { expr: f > point + 6 ? { sad: 0.7, hopeful: 0.3 } : { hopeful: 1 }, headYaw: f > point + 6 ? E.inOutSine(clamp((f - point - 6) / 10)) * -0.9 : 0, look: f > point + 6 ? [-0.6, 0] : [0, 0.2] }) },
      },
      state: { door: 0 }, opts: { focus: 2.6, focusRange: 5 },
    };
  }),
  // 8 — "He sits on the floor and refuses to leave." : crane up to a high angle; he plops cross-legged, arms crossed
  shot('08', 'lobby', 51, (f, w) => {
    const land = L(8), next = L(9); const plop = F(51) + 6, cross = F(56);
    const down = E.inCubic(clamp((f - (plop - 8)) / 8));
    return {
      cam: camera(f, land, next, { pos: [0.55, 2.82, -1.5], tgt: [0.3, 0, 0.7], fov: 64 }, { pos: [0.1, -1.9, 0.3], tgt: [0, 0.8, -0.2], fov: 4 }, { pos: [0.6, -2.4, 1.6], tgt: [0.5, 0.4, 0] }),
      chars: {
        ned: { pos: [0.3, 0, 0.45], face: [0.4, -2], tilt: 0.55, pose: yaw => nedBase(f, { sit: f >= plop ? 'floor' : undefined, hipY: f < plop ? lerp(0.68, 0.2, down) : undefined, expr: f > cross ? { determined: 1 } : { determined: 0.5, hopeful: 0.5 },
          armL: f > cross ? { target: [0.08, 0.62], hand: 'dot' } : { sh: 0.5, el: 0.3 }, armR: f > cross ? { target: [-0.08, 0.6], hand: 'dot' } : { sh: 0.5, el: 0.3 }, squash: f >= plop ? S(f, plop, 0.9, 1, { k: 260, c: 12 }) : 1, headBounce: f > cross ? nod(f, cross, { depth: 0.14 }) : bounce(f, plop, { h: 0.08 }) }) },
        mar: { pos: [0.95, 0.24, -2.3], face: [0.3, 0.5], pose: () => marBase(f, { expr: { tired: 0.5, confused: 0.5 }, lean: 0.15 }) },
      },
      state: { door: 0 }, opts: { focus: 4.3, focusRange: 6 },
      after: (w) => { w.props.suitcase.visible = true; w.props.suitcase.position.set(0.78, 0, 0.55); w.props.suitcase.rotation.set(0, 0.3, 0); },
    };
  }),
  // 9 — "The officer brings him a coffee," : low side view at floor level; she crouches and hands him a steaming mug
  shot('09', 'lobby', 61, (f, w) => {
    const land = L(9), next = L(10); const give = F(64);
    return {
      cam: camera(f, land, next, { pos: [0.62, 0.55, 2.55], tgt: [0.62, 0.62, 0.45], fov: 60 }, { pos: [0.3, 1.2, 0.4], tgt: [0, 0, 0] }, { pos: [0.25, 0.08, 0.15] }),
      chars: {
        ned: { pos: [0.3, 0, 0.45], face: [1.2, 0.45], pose: () => nedBase(f, { sit: 'floor', expr: f > give + 4 ? { surprised: 0.4, hopeful: 0.6 } : { determined: 1 }, armL: { target: [0.05, 0.6] }, armR: f > give ? { target: [0.32, 0.72], holds: { type: 'mug', steam: f / 8 } } : { target: [-0.08, 0.6] }, headBounce: f > give ? bounce(f, give + 4, { h: 0.08, rebounds: 1 }) : undefined }) },
        mar: { pos: [1.05, 0, 0.5], face: [0.3, 0.45], pose: yaw => marBase(f, { sit: 'crouch', expr: { tired: 0.4, happy: 0.3, neutral: 0.3 }, armR: f < give + 3 ? { target: [fx(yaw) * 0.45, 0.72], holds: { type: 'mug', steam: f / 8 } } : { target: [fx(yaw) * 0.2, 0.5] } }) },
      },
      state: { door: 0 }, opts: { focus: 1.9, focusRange: 4 },
      after: (w) => { w.props.suitcase.visible = true; },
    };
  }),
  // 10 — "then a blanket," : the knitted blanket floats down onto his shoulders
  shot('10', 'lobby', 67, (f, w) => {
    const land = L(10), next = L(11); const drop = F(67);
    return {
      cam: camera(f, land, next, { pos: [2.1, 1.05, 1.75], tgt: [0.3, 0.55, 0.35], fov: 50 }, { pos: [0.35, 0.15, 0.3] }, { pos: [0.3, 0.2, 0.4] }),
      chars: {
        ned: { pos: [0.3, 0, 0.45], face: [1.2, 0.6], pose: () => nedBase(f, { sit: 'floor', expr: { happy: 0.6, surprised: 0.4 }, armR: { target: [0.25, 0.68], holds: { type: 'mug', steam: f / 8 } }, armL: { target: [0.05, 0.62] },
          blanket: clamp((f - drop) / 18), headBounce: bounce(f, drop + 16, { h: 0.06, rebounds: 1 }) }) },
        mar: { pos: [0.95, 0, 0.05], face: [0.3, 0.45], pose: yaw => marBase(f, { expr: { tired: 0.5, happy: 0.5 }, armL: { target: [fx(yaw) * 0.35, 1.15], hand: 'open' }, armR: { target: [fx(yaw) * 0.38, 1.12], hand: 'open' } }) },
      },
      state: { door: 0 }, opts: { focus: 2.2, focusRange: 4 },
    };
  }),
  // 11 — "then a chair." : wide from the door; he now sits on a wooden chair like it's his living room
  shot('11', 'lobby', 70, (f, w) => {
    const land = L(11), next = L(12);
    return {
      cam: camera(f, land, next, { pos: [-3.15, 1.55, -1.5], tgt: [0.7, 0.95, 0.9], fov: 58 }, { pos: [-0.3, 0.2, -0.5], tgt: [0, 0, 0] }, { pos: [0.6, -0.15, -1.6], tgt: [-1, 0, -0.5] }),
      chars: {
        ned: { pos: [0.3, 0, 0.45], face: [-2.3, -3.0], pose: () => nedBase(f, { sit: 'chair', seatH: 0.46, expr: { happy: 0.7, dreamy: 0.3 }, armR: { target: [0.22, 0.78], holds: { type: 'mug', steam: f / 8 } }, armL: { target: [-0.15, 0.62] }, blanket: 1 }) },
        mar: { pos: [1.15, 0, -0.55], face: [1.4, -2.2], pose: () => marBase(f, { expr: { tired: 1 }, headBounce: sag(f, land + 4, { depth: 0.12 }) }) },
      },
      state: { door: 0 }, opts: { focus: 3.5, focusRange: 5 },
      after: (w) => { w.props.chair.visible = true; },
    };
  }),
  // 12 — "Wait, why does he want jail so badly?" : POV from the dark cell block through the bars; slow push that peaks on "jail"
  shot('12', 'lobby', 71, (f, w) => {
    const land = L(12), next = L(13);
    return {
      cam: camera(f, land, next, { pos: [-2.05, 1.2, -3.85], tgt: [0.3, 0.95, 0.45], fov: 44 }, { pos: [0.0, 0.0, -0.7], tgt: [0, 0, 0], fov: 8 }, { pos: [0.0, 0.0, -0.4], fov: 10 }, { push: [land + 6, F(76) + 6, 0.12] }),
      chars: { ned: { pos: [0.3, 0, 0.45], face: [-2.2, -3.0], pose: () => nedBase(f, { sit: 'chair', seatH: 0.46, expr: { dreamy: 1 }, look: [-0.3, 0.1], armR: { target: [0.2, 0.86 + Math.max(0, Math.sin((f - land) / 9)) * 0.12], holds: { type: 'mug', steam: f / 8 } }, armL: { target: [-0.15, 0.62] }, blanket: 1 }) } },
      state: { door: 0 }, opts: { focus: 4.6, focusRange: 6, exposure: 0.95 },
      after: (w) => { w.props.chair.visible = true; },
    };
  }),
  // 13 — "You see, his landlord just raised the rent for the third time." : flashback hallway
  shot('13', 'hallway', 82, (f, w) => w.shot13(f, L(13), L(14), camera)),
  // 14-17 — the phone plan and the math (his kitchen at night)
  shot('14', 'kitchen', 94, (f, w) => w.shot14(f, L(14), L(15), camera)),
  shot('15', 'kitchen', 105, (f, w) => w.shot15(f, L(15), L(16), camera)),
  shot('16', 'kitchen', 108, (f, w) => w.shot16(f, L(16), L(17), camera)),
  shot('17', 'kitchen', 111, (f, w) => w.shot17(f, L(17), L(18), camera)),
  // 18 — "The officer finally points at the door." : back to the present; she points firmly; emphatic nod
  shot('18', 'lobby', 123, (f, w) => {
    const land = L(18), next = L(19); const point = F(125);
    const pt = E.outBack(clamp((f - point + 2) / 7));
    return {
      cam: camera(f, land, next, { pos: [2.55, 1.6, 2.6], tgt: [0.65, 1.15, -1.5], fov: 60 }, { pos: [0.4, 0.3, 0.5], tgt: [0.2, 0.3, 0] }, { pos: [-1.6, 0, -1.8], tgt: [-3.5, 0, -4.4] }),
      chars: {
        mar: { pos: [1.35, 0.24, -2.4], face: [-0.5, 1.5], pose: yaw => marBase(f, { expr: { stern: 1 }, headBounce: nod(f, point + 2, { depth: 0.17, down: 9, up: 6 }), armR: f > point - 2 ? { target: [lerp(0.2, 0.62, pt) * fx(yaw), lerp(1.0, 1.42, pt)], hand: 'point', pointDir: [fx(yaw), 0.1] } : { sh: 0.12, el: 0.1 } }) },
        ned: { pos: [0.3, 0, 0.45], face: [-2.3, -3.0], yawAdd: 0, pose: () => nedBase(f, { sit: 'chair', seatH: 0.46, headYaw: 0.6, expr: { sad: 0.6, surprised: 0.4 }, armR: { target: [0.22, 0.8], holds: { type: 'mug' } }, armL: { target: [-0.15, 0.62] }, blanket: 1 }) },
      },
      state: { door: 0.55 }, opts: { focus: 2.5, focusRange: 5 },
      after: (w) => { w.props.chair.visible = true; },
    };
  }),
  // 19 — "Sir, our cells are full of people who wanted out." : swing round to the cell block; lights flicker on
  shot('19', 'lobby', 131, (f, w) => {
    const land = L(19), next = L(20); const on = F(132), full = F(133);
    return {
      cam: camera(f, land, next, { pos: [-2.55, 1.45, -3.55], tgt: [-0.7, 1.15, -7.2], fov: 62 }, { pos: [1.6, 0.1, 2.6], tgt: [6, 0, 6] }, {}, { push: [full, full + 60, 0.12] }),
      chars: { ned: { pos: [-2.2, 0, -2.45], face: [-1.2, -6], pose: () => nedBase(f, { expr: f > full + 3 ? { surprised: 1 } : { hopeful: 1 }, headBounce: bounce(f, full + 3, { h: 0.16 }), look: [-0.4, 0] }) } },
      state: { door: 0, cellLights: clamp((f - on) / 14) }, opts: { focus: 4, focusRange: 6 },
      after: (w, cam) => { w.crowd(f, on, full, cam); },
    };
  }),
  // 20 — "He leaves, rents a smaller room, and keeps the pen." : the attic at sunset
  shot('20', 'attic', 141, (f, w) => w.shot20(f, L(20), TOTAL + 20, camera)),
];
function L(i) { return LIST_LANDS[i]; }
const LIST_LANDS = [0, F(4), F(12), F(16), F(26), F(36), F(39), F(46), F(51), F(61), F(67), F(70), F(71), F(82), F(94), F(105), F(108), F(111), F(123), F(131), F(141)];
export const SHOTS = LIST.map((s, i) => ({ ...s, land: LIST_LANDS[i], from: i === 0 ? 0 : LIST_LANDS[i] - 9, to: i === LIST.length - 1 ? TOTAL - 1 : LIST_LANDS[i + 1] - 2 }));
export { words, WS, TEXT };
