// The shots of "The Ball in the Sky", locked to the user's narration take (Crabey's voice 2, used as sent).
// The camera moves with the narrator's voice (speeds up on fast phrases, holds still on pauses); characters react on
// every phrase; every fact gets a prop (the reference study in ../reference_study.md).
import * as THREE from 'three';
import { K, E, S, clamp, lerp, bounce, nod, blink, FPS } from './lib/anim.js';
import { COAST, SWING, CABIN, BAND } from './sets/world.js';
import { LV, BALL, ballPos, CUPS, DESKPLANT } from './sets/interiors.js';

const WS = [0.0, 0.18, 0.46, 0.72, 2.06, 2.6, 2.94, 3.4, 3.68, 4.44, 4.68, 5.16, 5.48, 5.82, 5.98, 6.64, 6.76, 7.04, 7.44, 7.98, 8.28, 8.92, 9.02, 9.16, 9.42, 9.64, 10.26, 10.48, 10.94, 11.72, 11.86, 12.22, 12.52, 12.7, 13.44, 13.66, 14.48, 14.64, 15.42, 15.58, 16.52, 16.74, 17.16, 17.76, 18.02, 18.22, 18.5, 19.28, 19.46, 20.08, 20.68, 20.84, 21.1, 21.52, 21.74, 21.92, 22.58, 22.7, 23.04, 23.98, 24.12, 24.28, 24.58, 24.86, 25.18, 25.42, 26.36, 26.54, 26.8, 27.02, 27.8, 27.96, 28.22, 28.56, 28.92, 29.12, 29.3, 29.82, 30.0, 30.2, 30.6, 31.36, 31.48, 31.76, 32.6, 32.8, 33.06, 33.56, 33.74, 33.98, 34.22, 34.7, 35.04, 35.86, 36.5, 36.58, 37.16, 37.26, 37.56, 37.96, 38.76, 39.0, 39.54, 39.8, 40.28, 40.56, 40.74, 41.06, 41.34, 41.56, 41.8, 42.22, 42.46, 43.16, 43.44, 43.7, 44.1, 44.48, 45.24, 45.46, 45.64, 45.86, 46.32, 46.52, 46.86, 47.04, 47.7, 47.86, 48.14, 48.44, 48.86, 49.36, 50.1, 50.2, 50.46, 51.1, 51.2, 51.44, 51.72, 51.92, 52.08, 52.16, 52.8, 52.9, 53.2, 53.46, 54.18, 55.1, 55.28, 55.56, 56.32, 56.8, 57.04, 57.18, 57.32, 57.54, 57.92, 58.2, 58.86, 58.98, 59.5, 59.72, 60.1, 60.46, 60.94, 61.22, 61.46, 62.04, 62.24, 62.52, 62.64, 62.8, 62.98, 63.54, 63.7, 63.9, 64.06, 64.22, 64.68, 64.82, 64.92, 65.08, 65.74, 65.86, 66.16, 66.54, 66.72, 66.84, 67.58, 67.8, 68.06, 68.42, 68.7, 69.44, 69.6, 69.8, 70.02, 70.3, 71.06, 71.82, 72.4, 72.84, 73.6, 73.82, 74.02, 74.82, 75.02, 75.26, 75.6, 75.98, 76.38, 76.78, 77.3, 78.26, 79.0, 79.08, 79.42, 79.78, 79.94, 80.04, 80.66, 80.78, 81.06, 81.42, 81.82, 82.0, 82.18, 82.26, 83.14, 83.24, 83.44, 84.06, 84.22, 84.56, 84.74, 85.2, 85.46, 85.62, 85.84, 86.6, 86.74, 86.98, 87.38, 87.62, 87.82, 87.98, 88.72, 88.94, 89.32, 89.5, 89.76];
const WE_ = [0.18, 0.46, 0.72, 2.06, 2.6, 2.94, 3.4, 3.68, 4.36, 4.68, 5.16, 5.48, 5.82, 5.98, 6.36, 6.76, 7.04, 7.44, 7.98, 8.28, 8.78, 9.02, 9.16, 9.42, 9.64, 10.26, 10.48, 10.94, 11.34, 11.86, 12.22, 12.52, 12.7, 13.02, 13.66, 14.1, 14.64, 15.04, 15.58, 16.14, 16.74, 17.16, 17.76, 18.02, 18.22, 18.5, 18.9, 19.46, 20.08, 20.46, 20.84, 21.1, 21.52, 21.74, 21.92, 22.22, 22.7, 23.04, 23.62, 24.12, 24.28, 24.58, 24.86, 25.18, 25.42, 25.96, 26.54, 26.8, 27.02, 27.52, 27.96, 28.22, 28.56, 28.92, 29.12, 29.3, 29.62, 30.0, 30.2, 30.6, 31.0, 31.48, 31.76, 32.26, 32.8, 33.06, 33.36, 33.74, 33.98, 34.22, 34.7, 35.04, 35.48, 36.16, 36.58, 36.88, 37.26, 37.56, 37.96, 38.44, 39.0, 39.54, 39.8, 40.14, 40.56, 40.74, 41.06, 41.34, 41.56, 41.8, 42.22, 42.46, 42.74, 43.44, 43.7, 44.1, 44.48, 44.88, 45.46, 45.64, 45.86, 46.32, 46.52, 46.86, 47.04, 47.4, 47.86, 48.14, 48.44, 48.86, 49.36, 49.74, 50.2, 50.46, 50.76, 51.2, 51.44, 51.72, 51.92, 52.08, 52.16, 52.4, 52.9, 53.2, 53.46, 53.78, 54.64, 55.28, 55.56, 55.86, 56.52, 57.04, 57.18, 57.32, 57.54, 57.92, 58.2, 58.44, 58.98, 59.18, 59.72, 60.1, 60.46, 60.94, 61.22, 61.46, 61.68, 62.24, 62.52, 62.64, 62.8, 62.98, 63.26, 63.7, 63.9, 64.06, 64.22, 64.58, 64.82, 64.92, 65.08, 65.46, 65.86, 66.16, 66.52, 66.72, 66.84, 67.2, 67.8, 68.06, 68.42, 68.7, 69.12, 69.6, 69.8, 70.02, 70.3, 70.68, 71.82, 72.4, 72.84, 73.24, 73.82, 74.02, 74.5, 75.02, 75.26, 75.6, 75.98, 76.38, 76.78, 77.3, 77.86, 78.74, 79.08, 79.42, 79.78, 79.94, 80.04, 80.3, 80.78, 81.06, 81.42, 81.82, 82.0, 82.18, 82.26, 82.84, 83.24, 83.44, 83.82, 84.22, 84.56, 84.74, 85.2, 85.46, 85.62, 85.84, 86.2, 86.74, 86.98, 87.38, 87.62, 87.82, 87.98, 88.36, 88.94, 89.32, 89.5, 89.76, 90.14];
const TEXT = ["He", "hangs", "a", "660-ton", "steel", "ball", "inside", "a", "skyscraper,", "and", "everyone", "thinks", "he's", "lost", "it.", "The", "tower", "is", "500", "meters", "tall,", "and", "it", "sits", "where", "typhoons", "hit", "every", "year.", "His", "rival", "has", "a", "plan.", "Thicker", "walls.", "More", "steel.", "More", "concrete.", "More", "money.", "He", "has", "a", "different", "plan.", "One", "giant", "ball,", "hanging", "from", "cables", "near", "the", "top.", "His", "boss", "squints.", "Is", "this", "a", "building", "or", "a", "chandelier?", "But", "it", "gets", "weirder.", "The", "ball", "isn't", "attached", "to", "the", "walls.", "It", "just", "hangs", "there.", "The", "tower", "opens.", "People", "move", "in.", "The", "ball", "does", "nothing", "for", "months.", "Then,", "one", "night,", "the", "sky", "turns", "black.", "A", "typhoon", "rolls", "in.", "The", "wind", "hits", "and", "the", "tower", "starts", "to", "sway.", "Coffee", "cups", "slide", "across", "desks.", "Someone", "on", "the", "90th", "floor", "grabs", "a", "plant.", "The", "sway", "gets", "bigger", "every", "minute.", "He", "doesn't", "run.", "He", "just", "looks", "up", "at", "the", "ball.", "It", "starts", "to", "move.", "Slowly.", "The", "other", "way.", "Wait,", "why", "is", "it", "moving", "against", "the", "building?", "You", "see,", "every", "tall", "building", "sways", "like", "a", "tree.", "Picture", "a", "kid", "on", "a", "swing.", "Push", "at", "the", "right", "moment,", "and", "it", "goes", "higher.", "Push", "against", "it,", "and", "it", "stops.", "The", "ball", "is", "that", "push.", "When", "the", "tower", "leans", "left,", "660", "tons", "swing", "right.", "The", "wind", "pushes.", "The", "ball", "pushes", "back.", "The", "tower", "barely", "moves.", "Upstairs,", "the", "coffee", "stays", "in", "the", "cup.", "His", "boss", "asks", "again", "if", "it's", "a", "chandelier.", "He", "says", "yes,", "but", "this", "one", "swings", "when", "the", "building", "does.", "They", "built", "walls", "to", "fight", "the", "storm.", "He", "built", "a", "dance", "partner."];

// ---- voice drive: per-frame camera speed built from the narration's word timings (measured on the reference short:
// each spoken phrase is one camera pulse that speeds up into the phrase and eases out at its end; pauses hold still)
const PHR = (() => { const r = []; let a = 0; for (let i = 0; i < TEXT.length; i++) { const last = i === TEXT.length - 1; const gap = last ? 1 : WS[i + 1] - WE_[i];
  if (last || gap >= 0.12 || /[.,?!]$/.test(TEXT[i])) { const chars = TEXT.slice(a, i + 1).join('').length; r.push({ s: WS[a], e: WE_[i], rate: chars / Math.max(0.25, WE_[i] - WS[a]) }); a = i + 1; } } return r; })();
const VMEAN = PHR.reduce((x, p) => x + p.rate, 0) / PHR.length;
const VCUM = (() => { const n = 2800, v = new Float32Array(n), c = new Float32Array(n + 1);
  for (const p of PHR) { const f0 = p.s * 30, f1 = p.e * 30, sp = Math.pow(p.rate / VMEAN, 1.3);
    for (let f = Math.floor(f0); f <= Math.ceil(f1); f++) { const u = clamp((f - f0) / Math.max(1, f1 - f0)); if (f >= 0 && f < n) v[f] = Math.max(v[f], sp * Math.pow(Math.sin(Math.PI * u), 1.6)); } }
  for (let f = 0; f < n; f++) c[f + 1] = c[f] + v[f]; return c; })();
const VD = f => { const a = Math.max(0, Math.min(2799, Math.floor(f))), t = f - Math.floor(f); return VCUM[a] + (VCUM[a + 1] - VCUM[a]) * clamp(t); };
// 0..1 progress of a camera move between f0 and f1, measured in spoken voice instead of clock time
const VK = (f, f0, f1) => { const t = VD(f1) - VD(f0); return t < 1e-3 ? E.inOutSine(clamp((f - f0) / (f1 - f0))) : clamp((VD(f) - VD(f0)) / t); };
// per-phrase drift: each phrase inside the shot arcs the camera a little in a new direction (side, then up, then back)
const NODRIFT = typeof location !== 'undefined' && location.search.includes('nodrift');
const DIRS = [[1, 0.35], [-0.4, 1], [-1, -0.3], [0.5, -0.8]];
function VDRIFT(f, s0, s1) { let a = 0, b = 0, j = 0; for (const p of PHR) { const f0 = p.s * 30, f1 = p.e * 30; if (f1 < s0 || f0 > s1) continue; const k = (VD(f) - VD(f0)) / Math.max(1e-3, VD(f1) - VD(f0));
  const u = clamp(k); const [da, db] = DIRS[j++ % 4]; a += da * u; b += db * u; } return [a * 0.5, b * 0.5]; }
// the lead reacts to the voice: a small head beat at each phrase start
export function VBEAT(f) { let y = 0; for (const p of PHR) { const t = f - p.s * 30 + 2; if (t >= 0 && t < 16) y += 0.045 * Math.sin(Math.PI * t / 16) * Math.min(1.4, p.rate / VMEAN); } return y; }
export const F = i => Math.round(WS[i] * FPS);
export const TOTAL = 2711;                                       // 90.36 s
const PI = Math.PI;
function camera(f, land, next, hold, inn = {}, out = {}, extra = {}) {
  const u = clamp((f - (land - 12)) / 26), ein = 1 - E.switch(u);
  const v = clamp((f - (next - 12)) / 10), eout = E.inCubic(v);
  const add = (a, d1, d2) => a.map((x, i) => x + (d1 ? d1[i] * ein : 0) + (d2 ? d2[i] * eout : 0));
  let pos = add(hold.pos, inn.pos, out.pos), tgt = add(hold.tgt, inn.tgt, out.tgt);
  let fov = hold.fov + (inn.fov || 0) * ein + (out.fov || 0) * eout;
  // camera speed follows the narrator's voice: it advances only while he speaks, faster on fast phrases, and stops on pauses
  if (!extra.push && !extra.noPush && next - land > 24) extra = { ...extra, push: [land - 4, next, NODRIFT ? 0.12 : 0.2] };
  if (extra.push) { for (const [f0, f1, amt] of (Array.isArray(extra.push[0]) ? extra.push : [extra.push])) { const k = VK(f, f0, f1);
    const d = tgt.map((x, i) => x - pos[i]); const len = Math.hypot(...d) || 1; const step = Math.min(len * amt, extra.pushMax ?? (len < 15 ? len * amt : 2.5)) * k; pos = pos.map((x, i) => x + d[i] / len * step); } }
  if (extra.tilt) { const [f0, f1, d] = extra.tilt; const k = VK(f, f0, f1); tgt = tgt.map((x, i) => x + d[i] * k); }
  if (!extra.still && !NODRIFT) { const d = tgt.map((x, i) => x - pos[i]); const len = Math.hypot(...d) || 1; const fw = new THREE.Vector3(...d).normalize();
    const rt = new THREE.Vector3().crossVectors(fw, new THREE.Vector3(0, 1, 0)).normalize(); const [a, b] = VDRIFT(f, land - 9, next);
    const m = Math.min(len * 0.03, extra.driftMax ?? 1.5); pos = pos.map((x, i) => x + (rt.getComponent(i) * a + (i === 1 ? b * 0.5 : 0)) * m); }
  if (extra.move) { const [f0, f1, d, ez] = extra.move; const k = (E[ez || 'inOutSine'])(clamp((f - f0) / (f1 - f0))); pos = pos.map((x, i) => x + d[i] * k); tgt = tgt.map((x, i) => x + d[i] * k); }
  return { pos, tgt, fov, roll: hold.roll || 0, near: extra.near ?? hold.near };
}
function aim(sub, pos, fov, sx = 0.5, sy = 0.38) { const Sv = new THREE.Vector3(...sub), P = new THREE.Vector3(...pos); const d = Sv.clone().sub(P); const dist = d.length(); const fwd = d.normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize(); const up = new THREE.Vector3().crossVectors(right, fwd); const th = Math.tan(fov * Math.PI / 360), tw = th * 1080 / 1920;
  return Sv.sub(right.multiplyScalar((2 * sx - 1) * tw * dist)).sub(up.multiplyScalar((1 - 2 * sy) * th * dist)).toArray(); }
const ch = (c, pos, face, o = {}) => ({ c, pos, face, ...o });
const steps = (f, period = 10, phase = 0) => (Math.floor((f + phase) / period) % 2 ? 'walk' : 'stand');
const stepBob = (f, period = 10, phase = 0, amt = 0.025) => -Math.abs(Math.sin(((f + phase) / period) * PI)) * amt;
const beat = (f, keys) => { let v = keys[0][1]; for (const [k, x] of keys) if (f >= k) v = x; return v; };
const hop = (f, f0, h = 0.12) => { const b = bounce(f, f0, { h: h * 0.5, headH: 1, rebounds: 0 }); return b.y; };
const words = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push({ word: TEXT[i], start: WS[i], end: WE_[i] }); return r; };
// ---------- places and the storm's physics ----------
const cabinW = (x, y, z) => { const a = Math.PI * 0.75, c = Math.cos(a), s = Math.sin(a); return [CABIN.x + x * c + z * s, CABIN.y + y, CABIN.z - x * s + z * c]; };
const cabinXZ = (x, z) => { const p = cabinW(x, 0, z); return [p[0], p[2]]; };
const HY = LV.hall, OY = LV.office;
const PER = 96;                                                       // the tower's sway period on screen (3.2 s)
const T0 = () => F(104);
const ampT = f => f < F(106) ? 0.002 * clamp((f - F(104)) / 20) : f < F(131) ? 0.003 + 0.009 * E.inOutSine(clamp((f - F(106)) / (F(131) - F(106)))) : f < F(142) ? 0.012 : lerp(0.012, 0.0015, E.inOutSine(clamp((f - F(142)) / (F(209) - F(142)))));
const ampB = f => f < F(142) ? 0 : 0.22 * E.inOutSine(clamp((f - F(142)) / (F(149) - F(142))));
const SWAY = f => ampT(f) * Math.sin(2 * PI * (f - T0()) / PER);
const BALLPHI = f => -ampB(f) * Math.sin(2 * PI * (f - T0()) / PER);
const SLIDE = f => SWAY(f) / 0.012 * 0.32;                            // how far the cups slide along the desks (m)
const FLASHES = [F(101) + 4, F(106) + 10, F(130), F(147), F(204), F(244) + 6];
const flashAt = f => { let k = 0; for (const a of FLASHES) { const t = f - a; if (t >= 0 && t < 10) k = Math.max(k, (t < 2 ? 1 : 0.6) * Math.exp(-t / 3)); } return k; };
const STORMY = f => ({ time: 'storm', storm: 1, flash: flashAt(f) });
// the swing: a pendulum (3.04 s period); the hero pushes it bigger, then pushes against it until it stops
const SWP = 91.2; const swA = f => f < F(173) ? 0.34 : f < F(182) ? lerp(0.34, 0.82, E.inOutSine(clamp((f - F(173)) / (F(181) - F(173))))) : lerp(0.82, 0.04, E.outCubic(clamp((f - F(182)) / (F(187) + 6 - F(182)))));
const swPsi = f => swA(f) * Math.sin(2 * PI * (f - F(167)) / SWP);
const seat = (f, sx = -1.3) => { const p = swPsi(f); return [SWING.x + sx, 2.85 - 2.3 * Math.cos(p) + 0.07, SWING.z - 2.3 * Math.sin(p)]; };
// the swing state for the world (left seat carries the kid; the right one drifts a little)
const swState = f => ({ swingL: swPsi(f), swingR: 0.05 * Math.sin(f / 31) });
const OPEN = { e: { happy: 0.75, hopeful: 0.25 } };

const LIST = [
  // 1 — "He hangs a 660-ton steel ball inside a skyscraper," : the hook: the engineer, smug, in front of the giant gold ball
  { at: (f, w) => { const pos = [13.6, HY + 1.05, 2.6]; return { cam: camera(f, -30, L(1), { pos, tgt: aim([8.9, HY + 1.45, 1.1], pos, 58, 0.42, 0.56), fov: 58 }, {}, {}, { push: [0, L(1), 0.24] }),
      state: { time: 'day', room: 'hall', ball: 0.03 * Math.sin(f / 22) },
      chars: { hero: ch('hero', [8.9, HY, 1.1], [13.6, 2.6], { e: beat(f, [[0, { smug: 0.75, determined: 0.25 }], [F(3), { smug: 1 }]]), a: beat(f, [[0, ['hip', 'down']], [F(3), ['hip', 'present']]]), p: {}, look: beat(f, [[0, [0.1, 0]], [F(4), [-0.5, -0.5]], [F(5) + 6, [0, 0]]]), faceCam: 0.8, wink: f > F(5) + 2 && f < F(5) + 12 }) },
      opts: { focus: 5, focusRange: 9 }, sun: [0, HY, 0, 40] }; } },
  // 2 — "...inside a [skyscraper]," : the camera backs out through the glass and away: the tower, 500 m over the city
  { at: (f, w) => { const k = E.inOutCubic(clamp((f - L(1) + 6) / 46)); const p0 = [13.6, HY + 2.5, 9], p1 = [560, 205, 690]; const pos = p0.map((v, i) => lerp(v, p1[i], k)); const tg = [0, lerp(437, 300, k), 0];
    return { cam: { pos, tgt: tg, fov: lerp(58, 38, k), near: lerp(0.1, 2, k) },
      state: { time: 'day', room: k < 0.15 ? 'hall' : undefined, lights: 'hall' }, chars: {}, opts: { focus: lerp(12, 900, k), focusRange: lerp(10, 2000, k), dof: 0.5 }, sun: [0, lerp(HY, 200, k), 0, lerp(40, 520, k)], wide: true }; } },
  // 3 — "and [everyone] thinks he's lost it." : on the plaza people look up at the tower and laugh, one taps his temple
  { at: (f, w) => { const pos = [14.5, 1.05, 60]; return { cam: camera(f, L(2), L(3), { pos, tgt: aim([5.5, 1.6, 50], pos, 56, 0.5, 0.64), fov: 56 }, { pos: [6, 20, 10], tgt: [0, 30, 0] }),
      state: { time: 'day' },
      chars: { tour1: ch('tour1', [7.4, 0, 50.6], [0, 0], { e: beat(f, [[0, { laugh: 1 }], [F(13), { laugh: 0.5, smug: 0.5 }]]), a: ['point', 'down'], look: [-0.2, -0.6], hl: hop(f, F(11), 0.1) }),
        w2: ch('w2', [4.2, 0, 52.2], [12, 60], { e: beat(f, [[0, { disgusted: 0.5, smug: 0.5 }], [F(12), { laugh: 0.75, smug: 0.25 }]]), a: ['chin', 'down'], faceCam: 0.6, tl: 6 * Math.sin(f / 4) * (f > F(12) ? 1 : 0) }),
        tour2: ch('tour2', [1.6, 0, 49.4], [0, 0], { e: { surprised: 0.5, laugh: 0.5 }, a: ['cheeks', 'cheeks'], look: [0, -0.7] }) },
      opts: { focus: 9, focusRange: 18 }, sun: [5, 0, 50, 40] }; } },
  // 4 — "The [tower] is 500 meters tall," : worm's-eye from the plaza up the facade to the gold crown
  { at: (f, w) => { const pos = [27, 1.4, 44]; const k = VK(f, L(3), L(4)); return { cam: camera(f, L(3), L(4), { pos, tgt: [0, lerp(120, 330, k), 0], fov: 66 }, { pos: [-6, 0, 6] }, {}, { noPush: true }),
      state: { time: 'day' }, chars: {}, opts: { focus: 200, focusRange: 600, dof: 0.3 }, sun: [0, 150, 0, 300], wide: true }; } },
  // 5 — "and it sits where [typhoons] hit every year." : the site office's typhoon map, years of storm tracks aimed at the tower
  { at: (f, w) => { const pos = cabinW(6.3, 1.85, 0.9); return { cam: camera(f, L(4), L(5), { pos, tgt: aim(cabinW(8.85, 2.0, 0.3), pos, 52, 0.56, 0.42), fov: 52 }, { pos: [3, 0.5, 3] }, {}, { push: [L(4), L(5), 0.3] }),
      state: { time: 'day', room: 'cabin' },
      chars: { hero: ch('hero', cabinW(7.7, 0.41, 1.45), cabinXZ(8.9, 0.3), { e: beat(f, [[0, { determined: 0.75, stern: 0.25 }], [F(26), { stern: 0.5, scared: 0.5 }]]), a: ['down', 'point'], p: {}, faceCam: f > F(26) ? 0.7 : 0, y: 0.41 }) },
      opts: { focus: 2.6, focusRange: 4 }, sun: [CABIN.x, 0, CABIN.z, 30] }; } },
  // 6 — "His [rival] has a plan:" : the rival builder, sledgehammer on shoulder, before his concrete walls
  { at: (f, w) => { const pos = [-188.5, 1.35, 247]; return { cam: camera(f, L(5), L(6), { pos, tgt: aim([-195.5, 1.5, 236.5], pos, 54, 0.46, 0.4), fov: 54 }, { pos: [20, 30, 10] }),
      state: { time: 'day' },
      chars: { rival: ch('rival', [-195.5, 0, 236.5], [-188.5, 247], { e: beat(f, [[0, { smug: 0.75, determined: 0.25 }], [F(32), { smug: 1 }]]), a: ['hip', 'hold'], faceCam: 0.5, hl: hop(f, F(33), 0.1) }) },
      opts: { focus: 12, focusRange: 18 }, sun: [-196, 0, 236, 40] }; } },
  // 7 — "[Thicker] walls." : he slams the sledgehammer against the thick wall
  { at: (f, w) => { const pos = [-201.5, 1.5, 233.6]; const hit = F(35); return { cam: camera(f, L(6), L(7), { pos, tgt: aim([-197.4, 1.4, 230.6], pos, 50, 0.5, 0.4), fov: 50 }, { pos: [4, 0, 6] }, {}, { push: [L(6), L(7), 0.15] }),
      state: { time: 'day' },
      chars: { rival: ch('rival', [-197.4, 0, 230.6], [-197.4, 226], { e: f > hit ? { grit: 0.5, determined: 0.5 } : { determined: 1 }, a: f > hit - 6 ? ['fists', 'up'] : ['down', 'hold'], hl: hop(f, hit, 0.12), faceCam: 0.3 }) },
      opts: { focus: 4.5, focusRange: 6 }, sun: [-198, 0, 230, 20] }; } },
  // 8 — "[More] steel." : stacks of steel beams; he stands on them, pointing
  { at: (f, w) => { const pos = [-152, 1.2, 247]; return { cam: camera(f, L(7), L(8), { pos, tgt: aim([-159.6, 2.0, 240.3], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [-6, 1, 4] }),
      state: { time: 'day' },
      chars: { rival: ch('rival', [-159.6, 3.05, 240.3], [-152, 247], { e: { determined: 0.5, smug: 0.5 }, a: ['point', 'hip'], faceCam: 0.4, y: 3.05 }) },
      opts: { focus: 9, focusRange: 12 }, sun: [-160, 0, 240, 25] }; } },
  // 9 — "[More] concrete." : the mixer drum turns; he pats it
  { at: (f, w) => { const pos = [-176, 1.5, 254.5]; return { cam: camera(f, L(8), L(9), { pos, tgt: aim([-180.5, 1.6, 248.8], pos, 52, 0.42, 0.42), fov: 52 }, { pos: [6, 0, 2] }),
      state: { time: 'day' },
      chars: { rival: ch('rival', [-180.5, 0, 248.8], [-176, 254.5], { e: { smug: 0.75, happy: 0.25 }, a: ['hold', 'down'], faceCam: 0.5, hl: hop(f, F(39), 0.08) }) },
      opts: { focus: 7, focusRange: 10 }, sun: [-181, 0, 247, 25] }; } },
  // 10 — "[More] money." : pallets of cash; he fans a bundle, grinning
  { at: (f, w) => { const pos = [-165.4, 1.45, 257.6]; return { cam: camera(f, L(9), L(10), { pos, tgt: aim([-167.2, 1.5, 250.3], pos, 50, 0.52, 0.4), fov: 50 }, { pos: [4, 0, 3] }, {}, { push: [L(9), L(10), 0.2] }),
      state: { time: 'day' },
      chars: { rival: ch('rival', [-167.2, 0, 250.3], [-165.4, 257.6], { e: beat(f, [[0, { smug: 1 }], [F(41), { laugh: 0.75, smug: 0.25 }]]), a: ['present', 'hip'], p: {}, faceCam: 0.8, wink: f > F(41) + 4 && f < F(41) + 14 }) },
      opts: { focus: 6, focusRange: 8 }, sun: [-168, 0, 250, 20] }; } },
  // 11 — "[He] has a different plan." : back in the site office: the engineer turns to us with his blueprint
  { at: (f, w) => { const pos = cabinW(2.0, 1.75, 0.2); return { cam: camera(f, L(10), L(11), { pos, tgt: aim(cabinW(5.4, 1.62, 0.6), pos, 50, 0.48, 0.38), fov: 50 }, { pos: [8, 2, 4] }),
      state: { time: 'day', room: 'cabin' },
      chars: { hero: ch('hero', cabinW(5.4, 0.41, 0.6), cabinXZ(2.0, 0.2), { e: beat(f, [[0, { determined: 0.5, smug: 0.5 }], [F(45), { smug: 1 }]]), a: ['hold', 'down'], faceCam: 0.9, y: 0.41, hl: hop(f, F(44), 0.08) }) },
      opts: { focus: 3.4, focusRange: 5 }, sun: [CABIN.x, 0, CABIN.z, 30] }; } },
  // 12 — "One giant [ball], hanging from cables near the top." : the model's clear top: the little gold ball on its threads
  { at: (f, w) => { const top = cabinW(4.4, 1.0 + 0.06 + 440 / 380, 0.2); const pos = [top[0] + 0.42, top[1] + 0.06, top[2] + 0.5]; const k = VK(f, L(11), L(12));
    return { cam: camera(f, L(11), L(12), { pos, tgt: [top[0], top[1] - 0.05 + 0.1 * k, top[2]], fov: 40 }, { pos: [0.6, 0.3, 0.6] }, {}, { noPush: true, near: 0.02 }),
      state: { time: 'day', room: 'cabin', modelSwing: 0.18 * Math.sin(f / 9) * Math.exp(-(f - L(11)) / 60) },
      chars: { hero: ch('hero', cabinW(5.15, 0.41, 0.85), cabinXZ(4.4, 0.2), { e: { happy: 0.5, determined: 0.5 }, a: ['point', 'down'], y: 0.41, noBeat: true }) },
      opts: { focus: 0.6, focusRange: 1.2, dof: 1 }, sun: [CABIN.x, 0, CABIN.z, 30] }; } },
  // 13 — "His [boss] squints." : the boss leans in, half-moon glasses down his nose
  { at: (f, w) => { const pos = cabinW(4.5, 1.72, 1.6); return { cam: camera(f, L(12), L(13), { pos, tgt: aim(cabinW(3.35, 1.62, 0.95), pos, 46, 0.5, 0.4), fov: 46 }, { pos: [1, 0, 1] }, {}, { push: [L(12), L(13), 0.26] }),
      state: { time: 'day', room: 'cabin' },
      chars: { boss: ch('boss', cabinW(3.35, 0.41, 0.95), cabinXZ(4.4, 0.2), { e: beat(f, [[0, { suspicious: 0.75, neutral: 0.25 }], [F(58), { suspicious: 1 }]]), a: ['hold', 'down'], y: 0.41, tl: beat(f, [[0, 0], [F(58), -6]]) }) },
      opts: { focus: 1.4, focusRange: 3 }, sun: [CABIN.x, 0, CABIN.z, 30] }; } },
  // 14 — "Is this a building or a chandelier?" : he flicks the model; the little ball swings like a chandelier
  { at: (f, w) => { const pos = cabinW(4.4, 1.62, -1.55); return { cam: camera(f, L(13), L(14), { pos, tgt: aim(cabinW(4.4, 1.45, 0.4), pos, 50, 0.5, 0.42), fov: 50 }, { pos: [-1.5, 0.2, -1] }),
      state: { time: 'day', room: 'cabin', modelSwing: f > F(64) ? 0.45 * Math.sin((f - F(64)) / 5) * Math.exp(-(f - F(64)) / 40) : 0 },
      chars: { boss: ch('boss', cabinW(3.3, 0.41, 0.95), cabinXZ(4.4, 0.2), { talk: [59, 65], e: beat(f, [[0, { suspicious: 0.5, smug: 0.5 }], [F(64), { smug: 0.75, laugh: 0.25 }]]), a: beat(f, [[0, ['hold', 'down']], [F(63), ['point', 'down']]]), y: 0.41, faceCam: 0.3 }),
        hero: ch('hero', cabinW(5.5, 0.41, 0.9), cabinXZ(3.3, 0.95), { e: beat(f, [[0, { neutral: 0.5, tired: 0.5 }], [F(65), { tired: 0.75, smug: 0.25 }]]), a: ['hold', 'down'], y: 0.41, look: [-0.3, 0] }) },
      opts: { focus: 2.2, focusRange: 3 }, sun: [CABIN.x, 0, CABIN.z, 30] }; } },
  // 15 — "[But] it gets weirder." : push on the engineer; an eyebrow, a look straight at us
  { at: (f, w) => { const pos = cabinW(4.2, 1.72, 2.0); return { cam: camera(f, L(14), L(15), { pos, tgt: aim(cabinW(5.5, 1.62, 0.9), pos, 44, 0.5, 0.38), fov: 44 }, { pos: [0.6, 0, 0.6] }, {}, { push: [L(14), L(15), 0.3] }),
      state: { time: 'day', room: 'cabin' },
      chars: { hero: ch('hero', cabinW(5.5, 0.41, 0.9), cabinXZ(4.2, 2.0), { e: beat(f, [[0, { suspicious: 0.5, smug: 0.5 }], [F(68), { suspicious: 0.75, smug: 0.25 }]]), a: ['hold', 'down'], y: 0.41, faceCam: 1, tl: beat(f, [[0, 0], [F(68), 7]]) }) },
      opts: { focus: 1.8, focusRange: 3 }, sun: [CABIN.x, 0, CABIN.z, 30] }; } },
  // 16 — "The ball isn't [attached] to the walls. It just hangs there." : the hall: the ball floats free on its cables; he spreads his arms at the gap
  { at: (f, w) => { const pos = [14.6, HY + 0.7, -7.8]; return { cam: camera(f, L(15), L(16), { pos, tgt: aim([9.3, HY + 1.35, -4.0], pos, 60, 0.36, 0.66), fov: 60 }, { pos: [6, 4, -4] }, {}, { tilt: [F(77), L(16), [0, 3.0, 0]] }),
      state: { time: 'afternoon', room: 'hall', ball: 0.04 * Math.sin(f / 26) },
      chars: { hero: ch('hero', [9.3, HY, -4.0], [0, 0], { e: beat(f, [[0, { determined: 0.5, happy: 0.5 }], [F(77), { dreamy: 0.5, happy: 0.5 }]]), a: beat(f, [[0, ['present', 'down']], [F(73), ['present', 'present']], [F(78), ['up', 'down']]]), p: {}, faceCam: 0.5, look: beat(f, [[0, [0, 0]], [F(78), [-0.3, -0.7]]]) }) },
      opts: { focus: 6, focusRange: 10 }, sun: [0, HY, 0, 40] }; } },
  // 17 — "The tower [opens]. People move in." : opening day: the boss cuts the ribbon, visitors stream in under balloons
  { at: (f, w) => { const pos = [9.5, 1.65, 47.5]; const k = clamp((f - F(84)) / 40); return { cam: camera(f, L(16), L(17), { pos, tgt: aim([1.5, 1.8, 35.5], pos, 54, 0.48, 0.48), fov: 54 }, { pos: [20, 30, 20] }),
      state: { time: 'day', opening: true },
      chars: { boss: ch('boss', [1.6, 0, 34.4], [9.5, 47.5], { e: beat(f, [[0, { happy: 0.75, smug: 0.25 }], [F(83), { delighted: 1 }]]), a: beat(f, [[0, ['hold', 'down']], [F(82), ['up', 'down']]]), p: {}, hl: hop(f, F(83), 0.1) }),
        hero: ch('hero', [-1.6, 0, 35.2], [9.5, 47.5], { e: { happy: 0.75, hopeful: 0.25 }, a: ['down', 'down'], p: {} }),
        tour1: ch('tour1', [4.6 - 3.0 * k, 0, 40.5 - 4.8 * k], [0, 30], { e: { delighted: 1 }, l: k > 0 && k < 1 ? steps(f, 10) : 'stand' }),
        tour2: ch('tour2', [6.0 - 3.2 * k, 0, 42.4 - 5.2 * k], [0, 30], { e: OPEN.e, l: k > 0 && k < 1 ? steps(f, 12, 3) : 'stand' }),
        tour3: ch('tour3', [5.2 - 2.6 * k, 0, 41.6 - 4.8 * k], [0, 30], { e: { delighted: 1 }, a: ['up', 'down'], l: k > 0 && k < 1 ? steps(f, 8, 5) : 'stand', small: true }) },
      opts: { focus: 12, focusRange: 14 }, sun: [2, 0, 38, 30] }; } },
  // 18 — "The ball does [nothing] for months." : by the calendar, months tear away; the cleaner dusts, a visitor yawns
  { at: (f, w) => { const pos = [-6.6, HY + 1.6, -3.4]; const k = clamp((f - F(89)) / (L(18) - F(89) - 4)) * 3; const i = Math.min(2, Math.floor(k)), kk = Math.min(1, (k - i) * 1.6);
    return { cam: camera(f, L(17), L(18), { pos, tgt: aim([-12.0, HY + 1.6, -8.0], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [6, 3, 4] }),
      state: { time: 'afternoon', room: 'hall', cal: [i, kk] },
      chars: { cleaner: ch('cleaner', [-10.6, HY, -6.2], [-12.7, -8.6], { e: { tired: 0.75, neutral: 0.25 }, a: ['hold', 'down'], ln: Math.round(3 * Math.sin(f / 6)) }),
        tour2: ch('tour2', [-9.0, HY, -9.6], [0, 0], { e: beat(f, [[0, { tired: 1 }], [F(91), { tired: 0.5, sad: 0.5 }]]), a: ['down', 'cheeks'], vis: f > F(90) && f < F(92) ? 'O' : undefined }) },
      opts: { focus: 6, focusRange: 6 }, sun: [0, HY, 0, 40] }; } },
  // 19 — "Then, one [night], the sky turns black. A typhoon rolls in." : from the harbour, dusk drops to night and the storm swallows the city
  { at: (f, w) => { const pos = [980, 95, 360]; const s = clamp((f - F(100)) / (F(103) - F(100))); const time = f < F(95) ? 'dusk' : f < F(98) ? 'night' : 'storm';
    return { cam: camera(f, L(18), L(19), { pos, tgt: [0, 250, 0], fov: 36, near: 2 }, { pos: [-60, 20, -30] }, {}, { push: [L(18), L(19), 0.12], pushMax: 160 }),
      state: { time, storm: time === 'storm' ? Math.max(0.15, s) : 0, flash: time === 'storm' ? flashAt(f) : 0 }, chars: {}, opts: { focus: 900, focusRange: 2000, dof: 0.2 }, sun: [0, 200, 0, 700], wide: true }; } },
  // 20 — "The [wind] hits and the tower starts to sway." : beside the top in the rain, the tower leans and wind streaks hammer it
  { at: (f, w) => { const pos = [96, 452, 150]; return { cam: camera(f, L(19), L(20), { pos, tgt: [0, 445, 0], fov: 42, near: 1 }, { pos: [200, 30, 200] }, {}, { push: [L(19), L(20), 0.08], pushMax: 20 }),
      state: { ...STORMY(f), sway: SWAY(f) * 1.6, glass: 0.4, lights: 'office', wind: [70, 450, 90, 1, 46] }, chars: {}, opts: { focus: 170, focusRange: 300, dof: 0.3 }, sun: [0, 440, 0, 120], wide: true }; } },
  // 21 — "[Coffee] cups slide across desks." : the 90th floor: the cups glide along the desk; he lunges for his mug
  { at: (f, w) => { const pos = [-5.4, OY + 1.12, 7.7]; return { cam: camera(f, L(20), L(21), { pos, tgt: aim([-6.3, OY + 0.95, 9.4], pos, 48, 0.5, 0.56), fov: 48, roll: 0 }, { pos: [3, 0.6, -2] }),
      state: { ...STORMY(f), room: 'office', inside: true, sway: SWAY(f), slide: SLIDE(f) * 1.4, wobble: 1, lampSwing: 0.05 },
      chars: { w2: ch('w2', [-5.2, OY, 10.55], [-5.2, 0], { e: beat(f, [[0, { surprised: 1 }], [F(116), { scared: 0.75, surprised: 0.25 }]]), a: beat(f, [[0, ['down', 'down']], [F(115), ['point', 'down']]]), p: {}, y: OY, look: [-0.6, 0.3] }) },
      opts: { focus: 2.2, focusRange: 3 }, sun: [0, OY, 0, 40] }; } },
  // 22 — "Someone on the 90th floor [grabs] a plant." : she snatches her desk plant and hugs it
  { at: (f, w) => { const pos = [8.6, OY + 1.45, 7.3]; const g = F(123) + 4; return { cam: camera(f, L(21), L(22), { pos, tgt: aim([10.6, OY + 1.3, 10.35], pos, 50, 0.52, 0.4), fov: 50 }, { pos: [-3, 0, 1] }, {}, { push: [L(21), L(22), 0.24] }),
      state: { ...STORMY(f), room: 'office', inside: true, sway: SWAY(f), slide: SLIDE(f), plantGone: f >= g, lampSwing: 0.07 },
      chars: { w1: ch('w1', [10.6, OY, 10.35], [8.6, 7.3], { e: beat(f, [[0, { scared: 0.75, surprised: 0.25 }], [g, { scared: 1 }]]), a: f >= g ? ['hold', 'hold'] : ['down', 'point'], p: f >= g ? { L: 'plant' } : {}, y: OY, hl: hop(f, g, 0.1), faceCam: f >= g ? 0.6 : 0.2 }) },
      opts: { focus: 3.3, focusRange: 4 }, sun: [0, OY, 0, 40] }; } },
  // 23 — "The sway gets [bigger] every minute." : the floor tilts under the pendant lamps; the city outside heels over; he grips the table
  { at: (f, w) => { const pos = [-8.2, OY + 1.55, 4.6]; return { cam: camera(f, L(22), L(23), { pos, tgt: aim([-13.4, OY + 1.35, 0.8], pos, 54, 0.5, 0.42), fov: 54, roll: SWAY(f) * 1.5 }, { pos: [6, 0, 6] }),
      state: { ...STORMY(f), room: 'office', inside: true, sway: SWAY(f) * 1.3, slide: SLIDE(f), lampSwing: 0.1 },
      chars: { w2: ch('w2', [-12.2, OY, 1.55], [-13, 0], { e: { scared: 0.75, grit: 0.25 }, a: ['hold', 'hold'], p: {}, y: OY, ln: Math.round(SWAY(f) * 400), faceCam: 0.3 }),
        w1: ch('w1', [-15.0, OY, -1.6], [-13, 0], { e: { scared: 1 }, a: ['hold', 'hold'], p: { L: 'plant' }, y: OY, ln: Math.round(SWAY(f) * 400) }) },
      opts: { focus: 5.2, focusRange: 6 }, sun: [0, OY, 0, 40] }; } },
  // 24 — "He doesn't run. He just looks [up] at the ball." : in the hall he stands calm under the ball, looking up
  { at: (f, w) => { const pos = [12.6, HY + 0.75, 6.6]; return { cam: camera(f, L(23), L(24), { pos, tgt: aim([9.0, HY + 1.5, 3.2], pos, 58, 0.4, 0.62), fov: 58 }, { pos: [8, 6, 8] }, {}, { tilt: [F(136), L(24), [-2, 3.5, -1.5]] }),
      state: { ...STORMY(f), room: 'hall', inside: true, sway: SWAY(f), ball: 0 },
      chars: { hero: ch('hero', [9.0, HY, 3.2], [0, 0], { e: beat(f, [[0, { determined: 0.75, neutral: 0.25 }], [F(137), { determined: 0.5, hopeful: 0.5 }]]), a: ['down', 'down'], p: {}, look: beat(f, [[0, [0, 0]], [F(137), [-0.35, -0.75]]]), faceCam: f < F(134) ? 0.5 : 0 }) },
      opts: { focus: 4.5, focusRange: 8 }, sun: [0, HY, 0, 40] }; } },
  // 25 — "It starts to [move]. Slowly. The other way." : the ball swings, against the heeling skyline behind the glass
  { at: (f, w) => { const pos = [14.8, HY + 1.1, 3.2]; return { cam: camera(f, L(24), L(25), { pos, tgt: [0, 437.4, 0], fov: 60 }, { pos: [-2, 3, 4] }, {}, { push: [L(24), L(25), 0.14] }),
      state: { ...STORMY(f), room: 'hall', inside: true, sway: SWAY(f) * 1.4, ball: BALLPHI(f) },
      chars: { hero: ch('hero', [10.4, HY, -2.6], [0, 0], { e: { hopeful: 0.5, delighted: 0.5 }, a: ['down', 'down'], p: {}, look: [-0.4, -0.6] }) },
      opts: { focus: 14, focusRange: 10 }, sun: [0, HY, 0, 40] }; } },
  // 26 — "Wait, why is it moving [against] the building?" : the boss, coffee in hand, baffled; he turns to us
  { at: (f, w) => { const pos = [11.6, HY + 1.55, -7.7]; return { cam: camera(f, L(25), L(26), { pos, tgt: aim([8.5, HY + 1.55, -4.7], pos, 46, 0.5, 0.4), fov: 46 }, { pos: [3, 0, -2] }, {}, { push: [L(25), L(26), 0.26] }),
      state: { ...STORMY(f), room: 'hall', inside: true, sway: SWAY(f), ball: BALLPHI(f) },
      chars: { boss: ch('boss', [8.5, HY, -4.7], [0, 0], { e: beat(f, [[0, { confused: 0.75, surprised: 0.25 }], [F(154), { confused: 1 }]]), a: ['hold', 'shrug'], look: beat(f, [[0, [-0.5, -0.4]], [F(154), [0, 0]]]), faceCam: f > F(154) ? 0.9 : 0.2, tl: beat(f, [[0, 0], [F(155), -8]]) }) },
      opts: { focus: 4, focusRange: 5 }, sun: [0, HY, 0, 40] }; } },
  // 27 — "You see, every tall building sways like a [tree]." : on the plaza a street tree bends in the gale; the tower bends behind it
  { at: (f, w) => { const pos = [129.5, 1.2, 5.5]; return { cam: camera(f, L(26), L(27), { pos, tgt: [10, 150, -4], fov: 70 }, { pos: [-30, 60, 20] }, {}, { push: [L(26), L(27), 0.05], pushMax: 4 }),
      state: { ...STORMY(f), sway: Math.sin(f / 15) * 0.014, wind: [118, 8, 3, 1, 12] }, chars: {}, opts: { focus: 20, focusRange: 400, dof: 0.3 }, sun: [60, 100, 0, 300], wide: true }; } },
  // 28 — "Picture a kid on a [swing]." : a sunny park: a kid swinging
  { at: (f, w) => { const pos = [SWING.x + 6.4, 1.25, SWING.z - 0.4]; const sp = seat(f); return { cam: camera(f, L(27), L(28), { pos, tgt: aim([SWING.x - 1.3, 1.1, SWING.z], pos, 52, 0.5, 0.45), fov: 52 }, { pos: [8, 6, -6] }),
      state: { time: 'park', ...swState(f) },
      chars: { kid: ch('kid', sp, [SWING.x + 6, SWING.z], { l: 'sit', e: { delighted: 0.75, happy: 0.25 }, a: ['up', 'up'], y: sp[1] }) },
      opts: { focus: 7.6, focusRange: 10 }, sun: [SWING.x, 0, SWING.z, 25] }; } },
  // 29 — "Push at the right moment, and it goes [higher]." : he pushes in time; every swing goes higher
  { at: (f, w) => { const pos = [SWING.x + 7.2, 1.35, SWING.z - 0.9]; const sp = seat(f); const ps = Math.sin(2 * PI * (f - F(167)) / SWP); const push = ps > 0.8;
    return { cam: camera(f, L(28), L(29), { pos, tgt: aim([SWING.x - 1.2, 1.2, SWING.z - 0.9], pos, 54, 0.5, 0.45), fov: 54 }, { pos: [1, 0, -1] }),
      state: { time: 'park', ...swState(f) },
      chars: { hero: ch('hero', [SWING.x - 1.1, 0, SWING.z - 2.35], [SWING.x - 1.1, SWING.z + 4], { e: { happy: 0.75, determined: 0.25 }, a: push ? ['point', 'point'] : ['hold', 'hold'], p: {} }),
        kid: ch('kid', sp, [SWING.x + 6, SWING.z], { l: 'sit', e: { delighted: 1 }, a: ['up', 'up'], y: sp[1], vis: f > F(180) ? 'O' : undefined }) },
      opts: { focus: 8, focusRange: 10 }, sun: [SWING.x, 0, SWING.z, 25] }; } },
  // 30 — "Push [against] it, and it stops." : he pushes against it; the swing dies; the kid glares
  { at: (f, w) => { const pos = [SWING.x + 6.8, 1.35, SWING.z - 0.9]; const sp = seat(f); const ps = Math.sin(2 * PI * (f - F(167)) / SWP); const dps = Math.cos(2 * PI * (f - F(167)) / SWP); const push = ps > 0.2 && dps > 0 && f < F(187);
    return { cam: camera(f, L(29), L(30), { pos, tgt: aim([SWING.x - 1.2, 1.2, SWING.z - 0.9], pos, 54, 0.5, 0.45), fov: 54 }, { pos: [0.4, 0, -0.4] }, {}, { push: [L(29), L(30), 0.2] }),
      state: { time: 'park', ...swState(f) },
      chars: { hero: ch('hero', [SWING.x - 1.1, 0, SWING.z - 2.35], [SWING.x - 1.1, SWING.z + 4], { e: f > F(187) ? { smug: 0.5, tired: 0.5 } : { grit: 0.5, determined: 0.5 }, a: push ? ['point', 'point'] : ['hold', 'hold'], p: {}, faceCam: f > F(187) ? 0.7 : 0 }),
        kid: ch('kid', sp, [SWING.x + 6, SWING.z], { l: 'sit', e: f > F(186) ? { angry: 0.5, disgusted: 0.5 } : { surprised: 0.5, confused: 0.5 }, a: f > F(186) ? ['cross', 'cross'] : ['up', 'up'], y: sp[1], look: f > F(186) ? [-0.6, 0] : [0, 0] }) },
      opts: { focus: 7.5, focusRange: 10 }, sun: [SWING.x, 0, SWING.z, 25] }; } },
  // 31 — "The ball is that [push]." : back in the storm: he points at the swinging ball, wink
  { at: (f, w) => { const pos = [13.2, HY + 1.4, 7.4]; return { cam: camera(f, L(30), L(31), { pos, tgt: aim([9.4, HY + 1.6, 3.6], pos, 56, 0.36, 0.5), fov: 56 }, { pos: [10, 4, 10] }),
      state: { ...STORMY(f), room: 'hall', inside: true, sway: SWAY(f), ball: BALLPHI(f) },
      chars: { hero: ch('hero', [9.4, HY, 3.6], [13.2, 7.4], { e: { smug: 0.75, happy: 0.25 }, a: ['point', 'down'], p: {}, faceCam: f > F(191) ? 0.9 : 0.3, wink: f > F(192) - 2 && f < F(192) + 10, look: f < F(191) ? [-0.6, -0.4] : [0, 0] }) },
      opts: { focus: 5.5, focusRange: 8 }, sun: [0, HY, 0, 40] }; } },
  // 32 — "When the tower leans [left], 660 tons swing right." : x-ray: the tower leans one way (red arrow), the gold ball swings the other (gold arrow)
  { at: (f, w) => { const pos = [0, 441, 128]; const kt = E.outBack(clamp((f - F(195)) / 18)), kb = E.outBack(clamp((f - F(198)) / 18)); const lean = E.inOutSine(clamp((f - F(195)) / 30)), sw2 = E.inOutSine(clamp((f - F(198)) / 30));
    return { cam: camera(f, L(31), L(32), { pos, tgt: [0, 444, 0], fov: 46, near: 1 }, { pos: [0, 20, 200] }, {}, { push: [L(31), L(32), 0.1], pushMax: 12 }),
      state: { ...STORMY(f), sway: -0.014 * lean, ball: 0.3 * sw2, glass: 0.08, lights: 'hall', arrows: [kt * 0.5, kb * 0.5, -1] }, chars: {}, opts: { focus: 120, focusRange: 300, dof: 0.2 }, sun: [0, 440, 0, 120], wide: true }; } },
  // 33 — "The wind [pushes]. The ball pushes back. The tower barely moves." : wind streaks slam the tower; the ball answers; it hardly sways
  { at: (f, w) => { const pos = [62, 450, 104]; const kb = f > F(206) ? 0.5 + 0.08 * Math.sin((f - F(206)) / 3) : 0;
    return { cam: camera(f, L(32), L(33), { pos, tgt: [0, 442, 0], fov: 48, near: 1 }, { pos: [-40, 0, 20] }, {}, { push: [L(32), L(33), 0.12], pushMax: 16 }),
      state: { ...STORMY(f), sway: SWAY(f), ball: BALLPHI(f), glass: 0.1, lights: 'hall', wind: [70, 446, 60, f < F(213) ? 1 : 0.6, 40], arrows: [0, kb, 1] }, chars: {}, opts: { focus: 120, focusRange: 300, dof: 0.2 }, sun: [0, 440, 0, 120], wide: true }; } },
  // 34 — "Upstairs, the coffee [stays] in the cup." : the 90th floor: the cup sits still, a ripple; he sips, relieved
  { at: (f, w) => { const pos = [-4.4, OY + 1.12, 7.9]; return { cam: camera(f, L(33), L(34), { pos, tgt: aim([-5.2, OY + 1.05, 9.9], pos, 46, 0.5, 0.55), fov: 46 }, { pos: [0, 30, 0] }, {}, { push: [L(33), L(34), 0.2] }),
      state: { ...STORMY(f), room: 'office', inside: true, sway: SWAY(f), slide: 0 },
      chars: { w2: ch('w2', [-5.2, OY, 10.55], [-5.2, 0], { e: beat(f, [[0, { surprised: 0.5, hopeful: 0.5 }], [F(216), { dreamy: 0.5, happy: 0.5 }]]), a: ['hold', 'down'], y: OY, blink: f > F(216) ? 1 : undefined, faceCam: 0.3 }) },
      opts: { focus: 2.4, focusRange: 3 }, sun: [0, OY, 0, 40] }; } },
  // 35 — "His boss asks [again] if it's a chandelier." : the boss in the hall, mug raised at the swinging ball
  { at: (f, w) => { const pos = [12.4, HY + 1.5, -6.4]; return { cam: camera(f, L(34), L(35), { pos, tgt: aim([8.3, HY + 1.6, -3.4], pos, 52, 0.42, 0.42), fov: 52 }, { pos: [-2, 4, -4] }),
      state: { ...STORMY(f), room: 'hall', inside: true, sway: SWAY(f), ball: BALLPHI(f) },
      chars: { boss: ch('boss', [8.3, HY, -3.4], [10.4, 0.3], { talk: [220, 227], e: { smug: 0.5, suspicious: 0.5 }, a: ['hold', 'point'], look: [-0.3, -0.2] }),
        hero: ch('hero', [10.4, HY, 0.3], [8.3, -3.4], { e: { happy: 0.5, smug: 0.5 }, a: ['down', 'down'], p: {} }) },
      opts: { focus: 5, focusRange: 6 }, sun: [0, HY, 0, 40] }; } },
  // 36 — "He says [yes], but this one swings when the building does." : the engineer answers, nods at the ball, winks at us
  { at: (f, w) => { const pos = [13.6, HY + 1.55, 3.9]; return { cam: camera(f, L(35), L(36), { pos, tgt: aim([10.4, HY + 1.6, 0.3], pos, 48, 0.48, 0.4), fov: 48 }, { pos: [2, 0, 4] }, {}, { push: [L(35), L(36), 0.22] }),
      state: { ...STORMY(f), room: 'hall', inside: true, sway: SWAY(f), ball: BALLPHI(f) },
      chars: { hero: ch('hero', [10.4, HY, 0.3], [13.6, 3.9], { talk: [228, 238], e: beat(f, [[0, { happy: 0.75, smug: 0.25 }], [F(234), { smug: 0.75, delighted: 0.25 }]]), a: beat(f, [[0, ['down', 'down']], [F(231), ['present', 'down']]]), p: {}, faceCam: 0.8, wink: f > F(238) - 4 && f < F(238) + 10, hl: nod(f, F(230), { depth: 0.12 }).y * 2 }) },
      opts: { focus: 4, focusRange: 6 }, sun: [0, HY, 0, 40] }; } },
  // 37 — "They built [walls] to fight the storm." : the rival at his concrete walls in the typhoon, holding his hat on
  { at: (f, w) => { const pos = [-189.8, 1.45, 245.4]; return { cam: camera(f, L(36), L(37), { pos, tgt: aim([-195.5, 1.5, 236.8], pos, 52, 0.48, 0.42), fov: 52 }, { pos: [30, 40, 10] }),
      state: { ...STORMY(f), wind: [-193, 2.4, 239, 1, 7] },
      chars: { rival: ch('rival', [-195.5, 0, 236.8], [-189.8, 245.4], { e: { grit: 0.75, scared: 0.25 }, a: ['up', 'down'], p: {}, ln: -3 + Math.round(Math.sin(f / 3)), tl: -4, faceCam: 0.4 }) },
      opts: { focus: 10, focusRange: 12 }, sun: [-196, 0, 236, 40] }; } },
  // 38 — "He built a [dance] partner." : the tower and its ball sway against each other in the storm; the camera pulls away
  { at: (f, w) => { const k = E.inOutSine(clamp((f - L(37)) / 90)); const pos = [lerp(36, 260, k), lerp(446, 330, k), lerp(92, 760, k)];
    return { cam: camera(f, L(37), TOTAL + 40, { pos, tgt: [0, lerp(442, 330, k), 0], fov: lerp(46, 40, k), near: 1 }, { pos: [0, 0, 0] }, {}, { noPush: true, still: true }),
      state: { ...STORMY(f), sway: 0.009 * Math.sin(2 * PI * (f - L(37)) / 70), ball: -0.24 * Math.sin(2 * PI * (f - L(37)) / 70), glass: 0.1, lights: 'hall' }, chars: {}, opts: { focus: 300, focusRange: 600, dof: 0.2 }, sun: [0, 400, 0, 400], wide: true }; } },
];
function L(i) { return LANDS[i]; }
const LANDS = [0, F(6), F(9), F(15), F(21), F(29), F(34), F(36), F(38), F(40), F(42), F(47), F(56), F(59), F(66), F(70), F(81), F(87), F(93), F(104), F(113), F(118), F(126), F(132), F(142), F(150), F(158), F(167), F(173), F(182), F(188), F(193), F(202), F(213), F(220), F(228), F(239), F(246)];
const withBeat = at => (f, w) => { const r = at(f, w); const k = r.chars && Object.keys(r.chars)[0]; if (k && !NODRIFT && !r.chars[k].noBeat && r.chars[k].l !== 'sit') r.chars[k] = { ...r.chars[k], hl: (r.chars[k].hl || 0) + VBEAT(f) }; return r; };
export const SHOTS = LIST.map((s, i) => ({ id: String(i + 1).padStart(2, '0'), ...s, at: withBeat(s.at), land: LANDS[i], from: i === 0 ? 0 : LANDS[i] - 9, to: i === LIST.length - 1 ? TOTAL - 1 : LANDS[i + 1] - 2 }));
export const THUMB = null;
export { WS, WE_, TEXT, words };
