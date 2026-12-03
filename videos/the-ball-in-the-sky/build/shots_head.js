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
