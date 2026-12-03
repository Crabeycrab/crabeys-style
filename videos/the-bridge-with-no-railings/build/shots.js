// The 32 shots of "The Bridge With No Railings", locked to the user's narration take (Crabey's voice 2, used as sent).
// The camera follows the narration: each shot shows what the words are about, landing on the key word.
// Each shot: land frame (the key word), camera hold + switch move, characters (sprite poses from the user's Crabey tool), world state.
import * as THREE from 'three';
import { K, E, S, clamp, lerp, bounce, nod, blink, FPS } from './lib/anim.js';
import { buildWorld } from './sets/world.js';

const WS = [0.00,0.22,0.46,0.70,1.02,1.20,1.38,1.60,2.04,2.62,2.98,3.26,3.48,3.62,4.56,4.82,5.06,5.38,5.64,5.86,6.26,6.62,6.94,7.22,7.46,7.64,7.84,8.56,8.80,9.42,9.54,9.74,9.98,10.24,10.42,11.12,11.26,11.62,11.78,12.56,13.16,13.38,13.60,14.32,14.50,14.70,15.10,15.26,15.36,15.58,15.80,16.58,16.76,17.00,17.36,17.54,17.72,17.94,18.32,18.54,18.76,19.60,19.88,20.14,20.50,20.88,21.08,21.36,21.58,21.74,21.92,22.62,22.78,22.86,23.12,23.82,24.00,24.22,24.48,25.24,25.36,25.56,25.82,26.48,26.70,27.02,27.24,27.42,27.78,28.10,28.30,28.64,28.84,29.22,29.42,29.66,29.88,30.28,30.42,30.66,31.44,31.82,32.14,32.30,32.48,33.10,33.26,34.12,34.28,34.52,34.78,35.08,35.38,35.64,35.90,36.18,36.88,37.56,37.64,37.98,38.18,38.48,39.16,39.28,39.56,40.20,40.44,41.28,41.44,41.70,42.34,42.86,43.10,43.84,44.54,45.14,45.42,45.60,45.98,46.20,46.68,46.94,47.14,47.82,47.96,48.42,48.62,48.90,49.24,49.46,49.64,49.94,50.14,50.76,50.96,51.22,51.50,51.74,52.12,52.32,52.50,53.22,53.32,53.50,53.96,54.34,54.60,54.80,54.96,55.26,55.64,56.16,56.30,56.52,57.26,57.36,57.56,57.98,58.34,58.52,58.68,59.34,59.40,59.58,60.12,60.66,60.78,61.10,61.76,61.98,62.50,62.60,62.82,63.28,64.04,64.24,65.44,65.58,65.74,66.38,66.50,66.78,67.22,67.48,67.86,68.74,68.88,69.12,69.40,69.68,69.86,70.04,70.30,70.70,71.04,72.00,72.40,72.60,72.90,73.08,73.24,73.66,74.06,74.26,74.50,75.02,75.18,75.28,75.62,75.84,75.98,76.32,76.56,76.90,77.08];
const WE_ = [0.22,0.46,0.70,1.02,1.20,1.38,1.60,2.04,2.62,2.98,3.26,3.48,3.62,4.02,4.82,5.06,5.38,5.64,5.86,6.26,6.62,6.94,7.22,7.46,7.64,7.84,8.20,8.80,9.10,9.54,9.74,9.98,10.24,10.42,10.70,11.26,11.62,11.78,12.12,12.84,13.38,13.60,13.92,14.50,14.70,15.10,15.26,15.36,15.58,15.80,16.34,16.76,17.00,17.36,17.54,17.72,17.94,18.32,18.54,18.76,19.00,19.88,20.14,20.50,20.88,21.08,21.36,21.58,21.74,21.92,22.32,22.78,22.86,23.12,23.60,24.00,24.22,24.48,24.94,25.36,25.56,25.82,26.28,26.70,27.02,27.24,27.42,27.78,28.10,28.30,28.64,28.84,29.22,29.42,29.66,29.88,30.28,30.42,30.66,30.94,31.82,32.14,32.30,32.48,32.74,33.26,33.68,34.28,34.52,34.78,35.08,35.38,35.64,35.90,36.18,36.60,37.22,37.64,37.98,38.18,38.48,38.70,39.28,39.56,39.80,40.44,40.98,41.44,41.70,41.96,42.64,43.10,43.38,44.22,44.94,45.42,45.60,45.98,46.20,46.68,46.94,47.14,47.50,47.96,48.18,48.62,48.90,49.24,49.46,49.64,49.94,50.14,50.52,50.96,51.22,51.50,51.74,51.98,52.32,52.50,53.02,53.32,53.50,53.96,54.34,54.60,54.80,54.96,55.26,55.64,56.16,56.30,56.52,56.92,57.36,57.56,57.98,58.34,58.52,58.68,59.06,59.40,59.58,59.90,60.48,60.78,61.10,61.48,61.98,62.28,62.60,62.82,63.28,63.76,64.24,64.92,65.58,65.74,66.10,66.50,66.78,67.22,67.48,67.86,68.40,68.88,69.12,69.40,69.68,69.86,70.04,70.30,70.70,71.04,71.52,72.40,72.60,72.90,73.08,73.24,73.66,74.06,74.26,74.50,74.74,75.18,75.28,75.62,75.84,75.98,76.32,76.56,76.90,77.08,77.42];
const TEXT = ["He", "tore", "the", "railings", "off", "a", "mountain", "bridge", "and", "nobody", "fell", "off", "it", "again.", "It's", "dawn", "over", "a", "canyon", "so", "deep", "the", "river", "looks", "like", "a", "thread.", "Every", "week,", "a", "cart", "rolls", "over", "the", "edge.", "The", "railings", "are", "thick,", "tall,", "and", "brand", "new.", "The", "mayor", "asks", "if", "he", "wants", "more", "accidents.", "A", "merchant", "asks", "if", "he's", "selling", "tickets", "to", "the", "bottom.", "His", "own", "mother", "asks", "if", "he's", "tired", "of", "the", "family.", "But", "it", "gets", "weirder.", "He", "doesn't", "add", "guards.", "He", "doesn't", "add", "signs.", "He", "pulls", "off", "the", "railings", "one", "by", "one", "and", "leaves", "the", "bridge", "as", "bare", "as", "a", "plank.", "Travelers", "stop", "at", "the", "edge.", "They", "stare.", "They", "grip", "their", "reins", "until", "their", "knuckles", "turn", "white.", "Then,", "they", "cross", "at", "a", "crawl.", "The", "first", "week?", "Zero", "accidents.", "The", "second", "week?", "Zero.", "The", "third?", "Zero.", "Wait,", "how", "does", "removing", "the", "safety", "make", "it", "safer?", "You", "see,", "people", "are", "careful", "when", "they", "feel", "the", "danger.", "Think", "about", "walking", "on", "ice.", "You", "don't", "stomp.", "You", "take", "tiny", "steps", "and", "watch", "your", "feet.", "The", "railings", "did", "the", "opposite.", "They", "told", "every", "driver", "it", "was", "safe,", "so", "they", "hurried,", "chatted,", "and", "stopped", "looking.", "Without", "them,", "the", "bridge", "itself", "says,", "pay", "attention.", "A", "year", "later,", "his", "bridge", "still", "has", "zero", "accidents.", "The", "fully", "railed", "bridge", "down", "the", "road", "keeps", "losing", "carts.", "Travelers", "now", "call", "it", "the", "safest", "bridge", "in", "the", "world,", "and", "the", "only", "one", "they", "cross", "while", "holding", "their", "breath."];

export const F = i => Math.round(WS[i] * FPS);                 // frame of word i
export const TOTAL = 2333;                                       // 77.77 s: last word ends 77.42 s, + 0.35 s
export const SETS = { world: buildWorld };
const PI = Math.PI;

// ---------- camera helper: hold pose + incoming switch move + outgoing continuation (SKILL.md §4) ----------
function camera(f, land, next, hold, inn = {}, out = {}, extra = {}) {
  const u = clamp((f - (land - 12)) / 26), ein = 1 - E.switch(u);
  const v = clamp((f - (next - 12)) / 10), eout = E.inCubic(v);
  const add = (a, d1, d2) => a.map((x, i) => x + (d1 ? d1[i] * ein : 0) + (d2 ? d2[i] * eout : 0));
  let pos = add(hold.pos, inn.pos, out.pos), tgt = add(hold.tgt, inn.tgt, out.tgt);
  let fov = hold.fov + (inn.fov || 0) * ein + (out.fov || 0) * eout;
  if (!extra.push && !extra.noPush && next - land > 30) extra = { ...extra, push: [land + 4, next - 4, 0.12, 'inOutSine'] };
  if (extra.push) { for (const [f0, f1, amt, ez] of (Array.isArray(extra.push[0]) ? extra.push : [extra.push])) { const k = (E[ez || 'inOutSine'])(clamp((f - f0) / (f1 - f0))); pos = pos.map((x, i) => x + (tgt[i] - x) * amt * k); } }
  if (extra.tilt) { const [f0, f1, d, ez] = extra.tilt; const k = (E[ez || 'inOutSine'])(clamp((f - f0) / (f1 - f0))); tgt = tgt.map((x, i) => x + d[i] * k); }
  for (const b of extra.bumps || []) { const d = f - b; if (d >= 0 && d < 6) fov *= 1 - (d < 2 ? (d + 1) * 0.065 : 0.13 * (1 - (d - 1) / 5)); }
  const roll = (inn.roll || 0) * ein + (extra.roll ? extra.roll(f) : 0);
  return { pos, tgt, fov, roll, up: hold.up };
}
// aim: the camera target that puts world point `sub` at screen (sx, sy) (0..1, y down) seen from `pos`
function aim(sub, pos, fov, sx = 0.5, sy = 0.38) { const S = new THREE.Vector3(...sub), P = new THREE.Vector3(...pos); const d = S.clone().sub(P); const dist = d.length(); const fwd = d.normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize(); const up = new THREE.Vector3().crossVectors(right, fwd); const th = Math.tan(fov * Math.PI / 360), tw = th * 1080 / 1920;
  return S.sub(right.multiplyScalar((2 * sx - 1) * tw * dist)).sub(up.multiplyScalar((1 - 2 * sy) * th * dist)).toArray(); }
// characters: c = cast name, pos = feet in the world, face = heading (0 = +z) or a point [x, z] to face
// pose: e expression (+ look, blink, mouth), a = [far arm, near arm], l legs, ln lean, tl head tilt, hl head lift, p props
const ch = (c, pos, face, o = {}) => ({ c, pos, face, ...o });
const steps = (f, period = 10, phase = 0) => (Math.floor((f + phase) / period) % 2 ? 'walk' : 'stand');
const stepBob = (f, period = 10, phase = 0, amt = 0.025) => -Math.abs(Math.sin(((f + phase) / period) * PI)) * amt;
const shake = (f, f0, n = 1, per = 7, amp = 5) => { const t = f - f0; if (t < 0 || t > n * per * 2) return 0; return Math.round(Math.sin((t / per) * PI) * amp * (1 - t / (n * per * 2.2)) / 4) * 4; }; // head shake "no" (tilt)
// step through expression / gesture beats on the narration's words: keys [[frame, value], ...]
const beat = (f, keys) => { let v = keys[0][1]; for (const [k, x] of keys) if (f >= k) v = x; return v; };
const hop = (f, f0, h = 0.12) => { const b = bounce(f, f0, { h: h * 0.5, headH: 1, rebounds: 0 }); return b.y; }; // small, single head bounce
const words = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push({ word: TEXT[i], start: WS[i], end: WE_[i] }); return r; };
// a cart rolling along a path: returns world helpers for the drivers
function cartAt(w, c, x, z, heading, dist, fall, parts) { w.poseCart(c, x, z, heading, dist, fall, parts); c.updateMatrixWorld(true); return (lx, ly, lz) => new THREE.Vector3(lx, ly, lz).applyMatrix4(c.matrixWorld).toArray(); }
const BED = 0.87;
// railing sections: side -1 = north (z = -1.55), +1 = south; k = 0 (west end) .. 15 (east end); centre x of section k:
const RX = k => -17 + (k + 0.5) * 34 / 16;
const ALL = () => true, NONE = () => false;
const OLD_BOARD = [{ t: 'WEEK 1:  I' }, { t: 'WEEK 2:  I' }, { t: 'WEEK 3:  II' }, { t: 'WEEK 4:  I' }];
const FLASH = { tint: [1.06, 0.98, 0.86], sat: 0.82, contrast: 1.02, lift: [0.05, 0.04, 0.03], vig: 0.62 }; // flashback grade (warm, softer, darker edges)

function L(i) { return LANDS[i]; }
const LANDS = [0, F(9), F(15), F(22), F(30), F(36), F(44), F(52), F(63), F(71), F(76), F(81), F(84), F(94), F(100), F(106), F(108), F(118), F(123), F(134), F(145), F(155), F(160), F(163), F(170), F(177), F(183), F(191), F(197), F(207), F(215), F(227)];
const LIST = [
  // 1 — "He [tore] the railings off a mountain bridge," : Bram rips a brand-new railing section off; the canyon drops away behind
  { id: '01', land: 0, at: (f, w) => {
    const rip = F(1) + 2, fling = F(7) + 4, k = 13; // section 13 on the north side
    const held = f >= rip && f < fling + 6;
    return {
      cam: camera(f, -40, L(1), { pos: [RX(k) + 1.4, 3.5, -4.2], tgt: aim([RX(k) + 0.1, 1.42, -0.6], [RX(k) + 1.4, 3.5, -4.2], 52, 0.45, 0.36), fov: 52 }, {}, { pos: [0.6, 0.6, -1.2], tgt: [0, -0.6, 0] }, { bumps: [] }),
      state: { rails: (s, kk) => !(s < 0 && kk === k && f >= rip) },
      chars: { bram: ch('bram', [RX(k) + 0.1, 0, -0.75 + (f >= rip ? S(f, rip, 0, 0.35, { k: 120, c: 12 }) : 0)], [RX(k) - 0.3, -6], {
        e: f < rip ? { squeeze: 0.6, determined: 0.4 } : f < fling ? { determined: 0.7, delighted: 0.3 } : { smug: 0.6, happy: 0.4 },
        a: f < rip ? ['hold', 'hold'] : f < fling - 8 ? ['up', 'up'] : f < fling ? ['up', 'up'] : ['hip', 'hip'],
        ln: f < rip ? K(f, [[0, 2], [rip - 1, 9]]) : f < fling ? K(f, [[rip, -7, 'outBack'], [rip + 8, -3], [fling - 6, -6], [fling, 10, 'inCubic']]) : K(f, [[fling, 10], [fling + 12, 2]]),
        hl: f >= rip ? hop(f, rip + 1, 0.14) : 0, p: {}, grit: f < rip, vis: f >= rip && f < rip + 10 ? 'A' : null, l: f >= rip && f < rip + 12 ? 'apart' : 'stand',
        holds: f < rip ? { obj: 'railSec', k } : held && f < fling ? { obj: 'loose', y: 0.85 } : null }) },
      after: (w2, cards) => { // the torn section flies off over his shoulder after the fling
        if (f >= fling) { const t = (f - fling) / 30; const lo = w2.loose; lo.visible = t < 1.2; lo.position.set(RX(k) + 1.4 + t * 7, 2.6 + t * 4 - 9.8 * t * t * 0.5, -0.5 + t * 2); lo.rotation.set(t * 4, 0.4, t * 7); }
      },
      opts: { focus: 4.6, focusRange: 6 }, sun: [RX(k), 0, -1, 14],
    }; } },
  // 2 — "and [nobody] fell off it again." : the bare bridge; two carts creep over it, the drivers wide-eyed and careful
  { id: '02', land: L(1), at: (f, w) => {
    const t = (f - L(1)) / 30;
    const p1 = cartAt(w, w.carts[0], 11.4 + t * 0.55, 0.15, PI / 2, t * 0.55), p2 = cartAt(w, w.carts[1], 7.4 + t * 0.55, -0.1, PI / 2, t * 0.55 + 1);
    return {
      cam: camera(f, L(1), L(2), { pos: [18.8, 2.6, -4.6], tgt: aim([12.0, 1.9, 0.0], [18.8, 2.6, -4.6], 50, 0.45, 0.4), fov: 50 }, { pos: [-1.2, -0.6, -0.4], tgt: [3, -0.5, 0], fov: 4 }, { pos: [0, 14, 8], tgt: [0, 6, -2] }),
      state: { rails: NONE, pile: 24 },
      chars: {
        d1: ch('driver1', p1(0, BED, 0.6), PI / 2, { e: beat(f, [[0, { scared: 0.5, determined: 0.5 }], [F(10), { scared: 0.75, surprised: 0.25 }], [F(12), { determined: 0.5, scared: 0.5 }]]), grit: f >= F(12), a: ['fists', 'fists'], look: beat(f, [[0, [0.4, 0.45]], [F(10), [0.5, 0.6]]]), reins: { cart: 0, taut: 1 } }),
        d2: ch('driver3', p2(0, BED, 0.6), PI / 2, { small: true, e: { scared: 0.7, hopeful: 0.3 }, a: ['fists', 'fists'], look: [0.3, 0.5], reins: { cart: 1, taut: 1 } }),
      },
      opts: { focus: 9, focusRange: 10 }, sun: [10, 0, 0, 16],
    }; } },
  // 3 — "It's [dawn] over a canyon so deep" : aerial over the canyon at dawn; the bridge a thin line across it, the village on the rim
  { id: '03', land: L(2), at: (f, w) => {
    const t = (f - L(2)) / 30;
    cartAt(w, w.carts[0], -6 + t * 0.6, 0.0, PI / 2, t * 0.6);
    return {
      cam: camera(f, L(2), L(3), { pos: [-48, 62, 70], tgt: [2, -18, -6], fov: 52 }, { pos: [30, -40, -50], tgt: [-6, 10, 6], fov: -8 }, { pos: [10, -30, -20], tgt: [0, -40, 0] }, { push: [F(18), F(20) + 10, 0.1] }),
      state: { rails: ALL }, opts: { focus: 90, focusRange: 200, dof: 0.3, ink: 0.7 }, sun: [0, -20, 0, 120], wide: true,
    }; } },
  // 4 — "the [river] looks like a thread." : straight down from the deck edge; the river a thin thread 165 m below; birds circle far down
  { id: '04', land: L(3), at: (f, w) => ({
    cam: camera(f, L(3), L(4), { pos: [2.0, 2.2, 2.35], tgt: [2.1, -165, 3.6], fov: 50, up: [0, 0, -1] }, { pos: [6, 20, 20], tgt: [0, 150, -60] }, { pos: [0, 0.3, 0.4] }, { push: [F(22) + 4, F(26) + 10, 0.05] }),
    state: { rails: ALL }, opts: { focus: 160, focusRange: 200, dof: 0, ink: 1 }, sun: [0, -80, 0, 80], wide: true,
    chars: {},
    after: (w2) => { const pb = w2.loosePool[0]; }, // (nothing held)
  }) },
  // 5 — "Every week, a [cart] rolls over the edge." : a cart hurries along the railed bridge, crashes through a section and goes over; the driver leaps back onto the deck
  { id: '05', land: L(4), at: (f, w) => {
    const hit = F(31) + 4, over = F(32) + 6, k = 7; const c = w.carts[2];
    let x, z, hd, fall = null, parts = {};
    if (f < hit) { x = RX(k) + 0.4 + (hit - f) * 0.14; z = 0.1 + Math.max(0, (f - (hit - 10))) * 0.07; hd = -PI / 2 + Math.max(0, f - (hit - 10)) * 0.06; }
    else { const t = (f - hit) / 30; const vx = -2.2, vz = 3.4; x = RX(k) + 0.4 + vx * t; z = 0.8 + vz * t; hd = -PI / 2 + 0.6 + t * 0.4;
      const tf = Math.max(0, (f - over) / 30); fall = { y: -0.5 * 9.8 * tf * tf - (z > 1.6 ? (z - 1.6) * 0.4 : 0), rx: Math.min(2.6, tf * 3.2 + (z > 1.7 ? 0.5 : 0)), rz: tf * 1.4 }; parts = { mule: false, shafts: f < over, reins: false }; }
    const pc = cartAt(w, c, x, z, hd, (f - 260) * 0.14, fall, parts);
    const mule = f >= hit ? cartAt(w, w.carts[3], RX(k) + 1.3, 0.2 + Math.min(0.9, (f - hit) * 0.05), -PI / 2 - 0.5, 3, null, { body: false, shafts: false, reins: false }) : null;
    const leap = hit + 2; const lt = (f - leap) / 30;
    const dpos = f < leap ? pc(0.2, BED, 0.6) : [RX(k) + 0.9 + Math.min(1, lt) * 0.9, Math.max(0, 1.2 + 4.2 * lt - 9.8 * lt * lt), 0.9 - Math.min(1, lt) * 1.3];
    return {
      cam: camera(f, L(4), L(5), { pos: [RX(k) + 0.3, 2.2, 7.5], tgt: [RX(k) + 0.3, 0.6, 0.2], fov: 56 }, { pos: [-8, 6, 4], tgt: [0, 10, -3], fov: 6 }, { pos: [0, 0.4, -2] }, { bumps: [], tilt: [over, over + 20, [0, -2.2, 1.2], 'inOutCubic'] }),
      state: { rails: ALL, railFx: f >= hit ? { idx: w.railIndex(1, k), t: (f - hit) / 30 } : null },
      chars: { d: ch('driver4', dpos, f < hit ? -PI / 2 : [RX(k) + 3, -3], { e: f < hit - 6 ? { happy: 0.7, smug: 0.3 } : f < hit ? { surprised: 1 } : { scared: 1 }, a: f < hit - 6 ? ['wave', 'hold'] : ['up', 'up'], l: f >= leap && lt < 0.7 ? 'apart' : 'stand', reins: f < hit ? { cart: 2, taut: 0.3 } : null, hl: f >= hit ? hop(f, hit, 0.18) : 0, talk: [27, 30], vis: f >= hit - 4 && f < hit + 24 ? (f < hit ? 'O' : 'A') : null }) },
      opts: { focus: 8, focusRange: 10 }, sun: [RX(k), -3, 2, 16],
    }; } },
  // 6 — "The [railings] are thick, tall, and brand new." : low along the new railings; posts tower, fresh wood, a red ribbon
  { id: '06', land: L(5), at: (f, w) => ({
    cam: camera(f, L(5), L(6), { pos: [17.6, 0.6, -0.5], tgt: [8, 1.4, -1.9], fov: 58 }, { pos: [-3, 2, 6], tgt: [-2, -3, 0], fov: 8 }, { pos: [3, 0.9, 2.4], tgt: [8, 0, 2] }, { push: [F(39), F(42) + 10, 0.16], bumps: [] }),
    state: { rails: ALL, ribbon: true }, opts: { focus: 2.5, focusRange: 6 }, sun: [10, 0, -1, 12],
    chars: {},
  }) },
  // 7 — "The [mayor] asks if he wants more accidents." : the mayor at the bridgehead, clipboard of accident reports, jabbing a finger at Bram
  { id: '07', land: L(6), at: (f, w) => {
    const jab = F(48) + 2;
    return {
      cam: camera(f, L(6), L(7), { pos: [25.5, 1.8, -0.6], tgt: aim([20.85, 1.42, -0.9], [25.5, 1.8, -0.6], 46, 0.5, 0.36), fov: 46 }, { pos: [3, 1.2, 4], tgt: [3, -0.8, 2], fov: 6 }, { pos: [0.8, 0, -1.6] }, { bumps: [] }),
      state: { rails: (s, k) => k < 12 || s > 0, pile: 6 },
      chars: {
        mayor: ch('mayor', [21.45, 0, -1.35], [20.25, -0.45], { e: beat(f, [[0, { stern: 0.7, angry: 0.3 }], [F(45), { stern: 1 }], [F(46), { suspicious: 0.75, stern: 0.25 }], [F(49), { angry: 0.75, stern: 0.25 }], [jab + 12, { angry: 1 }]]), a: beat(f, [[0, ['hold', 'hip']], [F(46), ['hold', 'present']], [jab - 4, ['hold', 'point']]]), talk: [44, 50], look: [-0.45, 0], hl: hop(f, jab, 0.1), ln: f > jab ? 5 : 0 }),
        bram: ch('bram', [20.25, 0, -0.45], [21.45, -1.35], { e: beat(f, [[0, { determined: 0.75, stern: 0.25 }], [F(47), { suspicious: 0.5, determined: 0.5 }], [jab + 6, { stern: 0.5, determined: 0.5 }]]), a: ['cross', 'cross'], blinkSeed: 5, look: [0.45, 0], tl: beat(f, [[0, 0], [F(47), -4], [jab + 6, 0]]) }),
      },
      opts: { focus: 3.8, focusRange: 5 }, sun: [20.5, 0, 0, 10],
    }; } },
  // 8 — "A [merchant] asks if he's selling tickets to the bottom." : Oskar by his stall waves a paper ticket, smirking
  { id: '08', land: L(7), at: (f, w) => {
    const tick = F(57), bottom = F(60) + 1;
    return {
      cam: camera(f, L(7), L(8), { pos: [24.6, 1.5, -2.6], tgt: [28.2, 1.4, -5.4], fov: 50 }, { pos: [-3.5, 0.3, 2.5], tgt: [-6, 0, 3] }, { pos: [0, 0, 2.4], tgt: [3, -0.3, 8] }, { bumps: [] }),
      state: { rails: (s, k) => k < 12 || s > 0, pile: 6 },
      chars: { oskar: ch('oskar', [28.0, 0, -5.3], [23.5, -1.5], { e: beat(f, [[0, { smug: 0.75, happy: 0.25 }], [F(54), { suspicious: 0.5, smug: 0.5 }], [F(56), { delighted: 0.5, smug: 0.5 }], [bottom, { laugh: 0.75, smug: 0.25 }]]), a: beat(f, [[0, ['hip', 'present']], [F(56), ['hip', 'wave']], [F(58), ['shrug', 'present']], [bottom, ['hip', 'up']]]), talk: [53, 60], look: f >= bottom ? [0, 0] : [-0.4, 0], wink: f >= F(57) && f < F(58) + 4, faceCam: f >= bottom ? 0.8 : 0, hl: hop(f, bottom + 2, 0.12), tl: beat(f, [[0, 6], [F(55), -4], [F(57), 6], [bottom, 0]]) }) },
      opts: { focus: 4.4, focusRange: 5 }, sun: [28, 0, -5, 10],
    }; } },
  // 9 — "His own [mother] asks if he's tired of the family." : Ma at her cottage door, broom in one hand, other hand on hip
  { id: '09', land: L(8), at: (f, w) => {
    const tired = F(67);
    return {
      cam: camera(f, L(8), L(9), { pos: [30.4, 1.22, 4.4], tgt: [33.3, 1.08, 7.1], fov: 48 }, { pos: [-3, 0.4, -2], tgt: [-4, 0, -2] }, { pos: [-1.5, 0.2, -1.2], tgt: [-6, 0, -4] }, { push: [tired, tired + 24, 0.12] }),
      state: { rails: (s, k) => k < 12 || s > 0, pile: 6 },
      chars: { ma: ch('ma', [33.2, 0, 7.2], [28, 2], { e: beat(f, [[0, { stern: 0.75, sad: 0.25 }], [F(65), { suspicious: 0.5, stern: 0.5 }], [tired, { sad: 0.75, hopeful: 0.25 }], [F(69), { sad: 0.5, stern: 0.5 }]]), a: beat(f, [[0, ['hip', 'hold']], [F(65), ['point', 'hold']], [tired, ['cheeks', 'hold']], [F(69), ['hip', 'hold']]]), talk: [63, 70], look: [-0.35, 0], tl: f > tired ? -8 : -3, hl: nod(f, tired + 3, { depth: 0.12 }).y * 2 }) },
      opts: { focus: 3.4, focusRange: 5 }, sun: [33, 0, 7, 10],
    }; } },
  // 10 — "[But] it gets weirder." : push on Bram's determined face on the half-stripped bridge
  { id: '10', land: L(9), at: (f, w) => ({
    cam: camera(f, L(9), L(10), { pos: [14.9, 1.6, -1.4], tgt: aim([12.4, 1.43, -0.1], [14.9, 1.6, -1.4], 46, 0.5, 0.36), fov: 46 }, { pos: [8, 1, 3], tgt: [6, 0, 2] }, { pos: [-0.4, 0, 0.8] }, { push: [L(9), L(10), 0.24, 'inOutCubic'] }),
    state: { rails: (s, k) => k < 12 || s > 0, pile: 6 },
    chars: { bram: ch('bram', [12.4, 0, -0.1], [15.5, -3.2], { e: beat(f, [[0, { determined: 1 }], [F(73), { suspicious: 0.5, determined: 0.5 }], [F(74), { smug: 0.5, determined: 0.5 }]]), a: ['down', 'hold'], hl: hop(f, F(74), 0.08), faceCam: f >= F(74) ? 1 : 0, wink: f >= F(74) + 6 && f < F(74) + 16, look: beat(f, [[0, [0, 0]], [F(73), [0.3, -0.1]], [F(74), [0, 0]]]), tl: beat(f, [[0, 0], [F(74), 6]]) }) },
    opts: { focus: 2.6, focusRange: 5 }, sun: [12.4, 0, 0, 10],
  }) },
  // 11 — "He doesn't add [guards]." : a knight offers to stand guard; Bram shakes his head
  { id: '11', land: L(10), at: (f, w) => {
    const no = F(77);
    return {
      cam: camera(f, L(10), L(11), { pos: [24.6, 1.7, -3.9], tgt: aim([19.95, 1.42, -0.05], [24.6, 1.7, -3.9], 46, 0.5, 0.36), fov: 46 }, { pos: [-2, 0.5, -2], tgt: [-3, 0, 0] }, { pos: [2, 0, -0.5], tgt: [2.5, 0, -3] }),
      state: { rails: (s, k) => k < 12 || s > 0, pile: 6 },
      chars: {
        guard: ch('guard', [19.6, 0, -0.4], [20.3, 0.3], { talk: [75, 77], look: [-0.4, 0], e: f < F(77) ? { hopeful: 0.5, determined: 0.5 } : f < no + 8 ? { delighted: 0.5, hopeful: 0.5 } : { sad: 0.5, surprised: 0.5 }, a: f < no + 8 ? ['down', 'wave'] : ['down', 'down'], hl: f > no + 10 ? -0.04 : hop(f, L(10) + 4, 0.1) }),
        bram: ch('bram', [20.3, 0, 0.3], [19.6, -0.4], { e: f < no ? { suspicious: 0.5, stern: 0.5 } : { stern: 0.75, determined: 0.25 }, a: ['cross', 'cross'], tl: shake(f, no, 3, 4, 10), talk: [78, 78], look: [0.4, 0] }),
      },
      opts: { focus: 5, focusRange: 6 }, sun: [19.5, 0, 0.5, 10],
    }; } },
  // 12 — "He doesn't add [signs]." : the sign painter holds up CAUTION; Bram waves it off
  { id: '12', land: L(11), at: (f, w) => {
    const wave = F(82);
    return {
      cam: camera(f, L(11), L(12), { pos: [26.0, 1.65, -2.4], tgt: aim([21.9, 1.4, -3.8], [26.0, 1.65, -2.4], 46, 0.5, 0.36), fov: 46 }, { pos: [-2.5, 0.2, -1.5], tgt: [-2, 0, 2] }, { pos: [-4, 0.6, 1], tgt: [-12, -0.4, 4] }),
      state: { rails: (s, k) => k < 12 || s > 0, pile: 6 },
      chars: {
        painter: ch('painter', [22.2, 0, -4.2], [21.6, -3.4], { talk: [79, 81], look: [-0.4, 0], e: f < wave + 4 ? beat(f, [[0, { hopeful: 0.75, happy: 0.25 }], [F(80), { delighted: 0.5, hopeful: 0.5 }]]) : { sad: 0.5, confused: 0.5 }, a: ['down', 'present'], hl: f < wave ? hop(f, L(11), 0.08) : -0.03 }),
        bram: ch('bram', [21.6, 0, -3.4], [22.2, -4.2], { talk: [82, 82], look: [0.4, 0], e: f < wave ? { suspicious: 0.5, smug: 0.5 } : { stern: 0.5, smug: 0.5 }, a: f < wave ? ['cross', 'cross'] : ['down', 'wave'], tl: shake(f, wave, 2, 4, 8) }),
      },
      opts: { focus: 4.4, focusRange: 6 }, sun: [22, 0, -3.5, 10],
    }; } },
  // 13 — "He [pulls] off the railings one by one" : Bram works along the north side; sections pop off one after another
  { id: '13', land: L(12), at: (f, w) => {
    const t0 = F(84) - 2, per = 16; const n = clamp(Math.floor((f - t0) / per) + 1, 0, 4); // sections removed so far (from k = 6 down to 3)
    const cur = 6 - Math.min(3, Math.max(0, Math.floor((f - t0) / per))); const ph = ((f - t0) % per + per) % per;
    const bx = RX(cur) + 0.3;
    return {
      cam: camera(f, L(12), L(13), { pos: [-14, 2.0, 1.0], tgt: aim([-6.5, 1.2, -0.8], [-14, 2.0, 1.0], 50, 0.5, 0.42), fov: 50 }, { pos: [6, 1, 4], tgt: [4, 0, 0] }, { pos: [-6, 6, 18], tgt: [-4, -3, 0] }),
      state: { rails: (s, k) => s > 0 || (k < 7 && !(k <= 6 && k > 6 - n)), pile: 6 },
      chars: { bram: ch('bram', [bx, 0, -0.75], [bx - 3, -4], { e: ph < 6 ? { squeeze: 0.5, determined: 0.5 } : { determined: 0.6, happy: 0.4 }, a: ph < 6 ? ['hold', 'hold'] : ['up', 'down'], grit: ph < 6, vis: ph >= 6 && ph < 10 ? 'A' : null, ln: ph < 6 ? 8 : -5, l: ph < 6 ? 'apart' : 'stand', hl: ph === 6 ? 0.04 : 0 }) },
      after: (w2) => { for (let i = 0; i < 4; i++) { const pf = t0 + i * per + 6; const tt = (f - pf) / 30; const l = w2.loosePool[i]; if (tt < 0) continue; const k = 6 - i;
        if (tt < 0.9) { l.visible = true; l.position.set(RX(k) + 0.5 + tt * 3.5, 1.0 + tt * 3.2 - 4.9 * tt * tt, -1.55 + tt * 1.6); l.rotation.set(tt * 2, -tt * 1.5, tt * 4); }
        else { l.visible = true; l.position.set(RX(k) + 3.65, 0.08 + i * 0.0, 0.0 + (i % 3) * 0.25); l.rotation.set(PI / 2, 0.2 * i, 0); } } },
      opts: { focus: 5.5, focusRange: 8 }, sun: [5, 0, 0, 14],
    }; } },
  // 14 — "and leaves the [bridge] as bare as a plank." : wide from the north rim: the bare deck across the canyon, Bram by his pile of railings
  { id: '14', land: L(13), at: (f, w) => ({
    cam: camera(f, L(13), L(14), { pos: [23.8, 1.7, 0.6], tgt: [0.08, -0.61, -1.09], fov: 54 }, { pos: [-18, 3, 10], tgt: [-8, 0, 0] }, { pos: [-24, 0, 4], tgt: [-24, 0, 0] }),
    state: { rails: NONE, pile: 24 },
    chars: { bram: ch('bram', [17.6, 0, -0.6], [10, 0], { e: beat(f, [[0, { happy: 0.5, smug: 0.5 }], [F(99), { laugh: 1 }]]), faceCam: f >= F(98) ? 0.8 : 0, wink: f >= F(98) && f < F(99), a: ['hip', 'hip'], hl: hop(f, F(96) + 2, 0.08) }) },
    opts: { focus: 9, focusRange: 14 }, sun: [12, 0, 0, 20],
  }) },
  // 15 — "[Travelers] stop at the edge." : a mule cart pulls up at the west end of the bare bridge and halts
  { id: '15', land: L(14), at: (f, w) => {
    const stop = F(101) + 3; const tt = Math.min(f, stop) - (L(14) - 9); const x = -27 + tt * 0.11 - (f > stop ? 0 : 0); const jolt = f >= stop ? S(f, stop, 0.25, 0, { k: 300, c: 10 }) : 0;
    const p = cartAt(w, w.carts[0], x, 0.0, PI / 2, tt * 0.11, null);
    w.carts[0].rotation.x += -jolt * 0.15;
    return {
      cam: camera(f, L(14), L(15), { pos: [-17.4, 2.5, -1.7], tgt: aim([-21.3, 2.3, 0.0], [-17.4, 2.5, -1.7], 50, 0.45, 0.38), fov: 50 }, { pos: [20, 6, -6], tgt: [10, 0, 0] }, { pos: [-1.4, 0.4, 3.8], tgt: [0, 0.6, 0] }, { bumps: [] }),
      state: { rails: NONE, pile: 24 },
      chars: {
        d1: ch('driver1', p(-0.36, BED, 0.55), PI / 2, { e: f < stop ? { neutral: 0.5, happy: 0.5 } : { surprised: 1 }, a: ['hold', 'hold'], reins: { cart: 0, taut: f >= stop ? 1 : 0.2 }, hl: hop(f, stop, 0.14), ln: f >= stop ? -6 : 0, vis: f >= stop - 2 && f < stop + 14 ? 'O' : null, grit: f >= stop + 14 }),
        d2: ch('driver2', p(0.36, BED, 0.45), PI / 2, { e: f < stop ? { happy: 1 } : { surprised: 0.6, scared: 0.4 }, a: f >= stop ? ['down', 'cheeks'] : ['down', 'down'], hl: hop(f, stop + 2, 0.14), vis: f >= stop && f < stop + 16 ? 'O' : null }),
      },
      opts: { focus: 6.5, focusRange: 8 }, sun: [-20, 0, 0, 12],
    }; } },
  // 16 — "They [stare]." : close on the two travelers staring down at the drop
  { id: '16', land: L(15), at: (f, w) => {
    const p = cartAt(w, w.carts[0], -19.25, 0.0, PI / 2, 0.0);
    return {
      cam: camera(f, L(15), L(16), { pos: [-16.1, 2.15, 0.9], tgt: [-19.2, 2.2, -0.05], fov: 42 }, { pos: [1.5, -0.4, -2.5], tgt: [0, -0.4, 0] }, { pos: [0, -0.2, 0], fov: -6 }, { push: [L(15), L(16), 0.14] }),
      state: { rails: NONE, pile: 24 },
      chars: {
        d1: ch('driver1', p(-0.36, BED, 0.55), PI / 2, { e: { scared: 0.6, surprised: 0.4 }, a: ['hold', 'hold'], look: [0.45, 0.55], reins: { cart: 0, taut: 0.7 }, blink: 0, vis: f < L(16) - 12 ? 'U' : null, grit: f >= L(16) - 12 }),
        d2: ch('driver2', p(0.36, BED, 0.45), PI / 2, { e: { scared: 0.7, surprised: 0.3 }, a: ['down', 'cheeks'], look: [0.5, 0.6], blink: 0 }),
      },
      opts: { focus: 3.2, focusRange: 4 }, sun: [-19, 0, 0, 8],
    }; } },
  // 17 — "They [grip] their reins until their knuckles turn white." : fists clenched on taut reins, trembling; the knuckles go pale
  { id: '17', land: L(16), at: (f, w) => {
    const p = cartAt(w, w.carts[0], -19.25, 0.0, PI / 2, 0.0); const white = F(114);
    const tr = 0; // no trembling
    return {
      cam: camera(f, L(16), L(17), { pos: [-16.9, 2.2, -2.0], tgt: aim([-18.75, 2.3, 0.0], [-16.9, 2.2, -2.0], 56, 0.5, 0.36), fov: 56 }, { pos: [0.6, 0.3, 0.8], tgt: [0, 0.2, 0] }, { pos: [3, 1.2, 2], tgt: [6, -0.6, 2] }, { push: [F(110), white + 6, 0.12, 'inOutCubic'] }),
      state: { rails: NONE, pile: 24 },
      chars: {
        d1: ch('driver1', p(-0.38 + tr, BED, 0.55), PI / 2 + 0.25, { e: f < white ? { scared: 1 } : { squeeze: 0.75, scared: 0.25 }, grit: f < white, a: ['fists', 'fists'], reins: { cart: 0, taut: 1 }, knuckles: clamp((f - (white - 14)) / 16), ln: -3 }),
        d2: ch('driver2', p(0.38 - tr, BED, 0.45), PI / 2 - 0.25, { e: { scared: 1 }, grit: true, a: ['fists', 'fists'], knuckles: clamp((f - (white - 8)) / 16), tl: 4 }),
      },
      opts: { focus: 2.2, focusRange: 3 }, sun: [-19, 0, 0, 8],
    }; } },
  // 18 — "Then, they [cross] at a crawl." : high over the canyon: the cart inches over the bare deck, the abyss below
  { id: '18', land: L(17), at: (f, w) => {
    const t = (f - (L(17) - 9)) / 30; const x = -17.5 + t * 0.7;
    const p = cartAt(w, w.carts[0], x, 0.0, PI / 2, t * 0.7);
    return {
      cam: camera(f, L(17), L(18), { pos: [-13.0, 3.0, -4.6], tgt: aim([-16.4, 2.2, 0], [-13.0, 3.0, -4.6], 50, 0.45, 0.4), fov: 50 }, { pos: [-6, -2, -8], tgt: [-2, 1, 0] }, { pos: [10, 0, -6], tgt: [16, 0, -2] }),
      state: { rails: NONE, pile: 24 },
      chars: {
        d1: ch('driver1', p(-0.36, BED, 0.55), PI / 2, { e: { scared: 0.5, determined: 0.5 }, grit: true, a: ['fists', 'fists'], look: [0.3, 0.6], reins: { cart: 0, taut: 1 }, ln: -4 }),
        d2: ch('driver2', p(0.36, BED, 0.45), PI / 2, { e: { scared: 1 }, a: ['cheeks', 'cheeks'], look: [0.4, 0.6], ln: -5 }),
      },
      opts: { focus: 9.5, focusRange: 10 }, sun: [-14, 0, 0, 14],
    }; } },
  // 19 — "The [first] week? Zero accidents. The second week? Zero. The third? Zero." : the accident board; Bram chalks 0, 0, 0
  { id: '19', land: L(18), at: (f, w) => {
    const z1 = F(125), z2 = F(130), z3 = F(133); const zk = z => clamp((f - z + 2) / 7);
    const lines = [{ t: 'BEFORE: 1 A WEEK', strike: true, color: '#c8c0b0', size: 46 }, { t: 'WEEK 1:', zero: f >= F(123) ? zk(z1) : 0 }]; if (f >= F(128) - 3) lines.push({ t: 'WEEK 2:', zero: zk(z2) }); if (f >= F(132) - 3) lines.push({ t: 'WEEK 3:', zero: zk(z3) });
    const writing = [z1, z2, z3].some(z => f >= z - 4 && f < z + 6); const at = f < z2 - 10 ? 0 : f < z3 - 10 ? 1 : 2;
    return {
      cam: camera(f, L(18), L(19), { pos: [18.9, 1.6, -2.5], tgt: aim([21.2, 1.45, -6.2], [18.9, 1.6, -2.5], 52, 0.62, 0.4), fov: 52 }, { pos: [-5, 2.5, 4], tgt: [-4, 0, 3], fov: 6 }, { pos: [0, 0.2, 1.2] }, { bumps: [] }),
      state: { rails: NONE, pile: 24, board: lines, boardTitle: 'CARTS LOST' },
      chars: { bram: ch('bram', [19.95, 0, -5.15], [21.6, -6.2], { talk: [[125, 125], [130, 130], [133, 133]], faceCam: f >= z3 + 8 ? 0.9 : 0, e: writing ? { delighted: 0.5, determined: 0.5 } : beat(f, [[0, { smug: 0.5, happy: 0.5 }], [F(128), { suspicious: 0.5, smug: 0.5 }], [F(130) + 8, { smug: 0.5, happy: 0.5 }], [F(132), { suspicious: 0.5, smug: 0.5 }], [z3 + 8, { delighted: 0.75, smug: 0.25 }]]), a: writing ? ['down', 'point'] : ['down', 'hip'], p: {}, hl: hop(f, z1 + 6, 0.08) + hop(f, z2 + 6, 0.08) + hop(f, z3 + 6, 0.12), look: writing ? [0.6, 0.1] : [-0.2, 0] }) },
      opts: { focus: 3.6, focusRange: 5 }, sun: [21, 0, -5.5, 8],
    }; } },
  // 20 — "[Wait], how does removing the safety make it safer?" : push on the puzzled mayor, chin in hand
  { id: '20', land: L(19), at: (f, w) => ({
    cam: camera(f, L(19), L(20), { pos: [20.9, 1.6, 1.3], tgt: aim([23.7, 1.45, -2.4], [20.9, 1.6, 1.3], 48, 0.5, 0.36), fov: 48 }, { pos: [-2, 0, 3.5], tgt: [-2, 0, 0] }, { pos: [-2, 0.3, 2], tgt: [-6, -0.6, 2] }, { push: [L(19) + 6, F(142) + 6, 0.36] }),
    state: { rails: NONE, pile: 24, board: [{ t: 'BEFORE: 1 A WEEK', strike: true, color: '#c8c0b0', size: 46 }, { t: 'WEEK 1:', zero: 1 }, { t: 'WEEK 2:', zero: 1 }, { t: 'WEEK 3:', zero: 1 }] },
    chars: { mayor: ch('mayor', [23.7, 0, -2.4], [20, -6], { talk: [134, 142], faceCam: f >= F(140) ? 0.9 : 0, e: beat(f, [[0, { surprised: 0.5, confused: 0.5 }], [F(135), { confused: 1 }], [F(137), { suspicious: 0.75, confused: 0.25 }], [F(140), { confused: 0.75, surprised: 0.25 }]]), a: beat(f, [[0, ['hold', 'chin']], [F(137), ['hold', 'shrug']], [F(141) + 6, ['hold', 'chin']]]), hl: hop(f, L(19) + 1, 0.16), tl: K(f, [[L(19), 0], [L(19) + 20, -9], [F(142), -12]]), look: [-0.4, -0.2] }) },
    opts: { focus: 2.8, focusRange: 5 }, sun: [23, 0, -2, 10],
  }) },
  // 21 — "You see, [people] are careful when they feel the danger." : a traveler edges along the bare deck, eyes on the drop
  { id: '21', land: L(20), at: (f, w) => {
    const t = (f - (L(20) - 9)) / 30; const x = 1.8 - t * 0.55;
    return {
      cam: camera(f, L(20), L(21), { pos: [x - 1.4, 0.55, 4.6], tgt: [x - 0.4, 1.05, 0.6], fov: 54 }, { pos: [-20, 3, -6], tgt: [-18, 0, 0] }, { pos: [0, 0.2, 0.4] }),
      state: { rails: NONE, pile: 24 },
      chars: { t: ch('driver3', [x, stepBob(f, 12), 1.05], -PI / 2, { e: beat(f, [[0, { scared: 0.5, determined: 0.5 }], [F(150), { scared: 1 }]]), grit: f >= F(150), a: ['shrug', 'shrug'], l: steps(f, 12), look: [-0.2, 0.6], ln: 3 }) },
      opts: { focus: 4.2, focusRange: 6 }, sun: [0, 0, 1, 10],
    }; } },
  // 22 — "Think about [walking] on ice." : the frost pond above the village; a kid steps out onto the ice
  { id: '22', land: L(21), at: (f, w) => {
    const t = (f - (L(21) - 9)) / 30; const x = 54.3 + Math.min(t, 1.2) * 0.5;
    return {
      cam: camera(f, L(21), L(22), { pos: [52.9, 1.05, 49.4], tgt: aim([54.6, 1.14, 47.6], [52.9, 1.05, 49.4], 50, 0.5, 0.36), fov: 50 }, { pos: [-30, 20, -40], tgt: [-20, -2, -30], fov: 10 }, { pos: [0, -0.4, -1.8], tgt: [0, -0.5, 0] }),
      state: { rails: NONE },
      chars: { kid: ch('kid', [x, stepBob(f, 12, 0, 0.015), 47.6], PI / 2, { e: beat(f, [[0, { hopeful: 0.75, scared: 0.25 }], [F(156), { scared: 0.5, surprised: 0.5 }]]), a: ['shrug', 'shrug'], l: steps(f, 12), look: beat(f, [[0, [0.2, 0.2]], [F(156), [0.2, 0.6]]]), vis: f >= F(157) ? 'U' : null }) },
      opts: { focus: 4.5, focusRange: 6 }, sun: [56, 0, 48, 10],
    }; } },
  // 23 — "You don't [stomp]." : low at ice level on the careful foot, held just above the ice; a hairline crack warns
  { id: '23', land: L(22), at: (f, w) => {
    const lift = K(f, [[L(22) - 9, 0], [L(22) + 2, 0.09, 'outCubic'], [L(22) + 20, 0.07], [L(23) - 2, 0.02]]);
    return {
      cam: camera(f, L(22), L(23), { pos: [54.0, 0.45, 48.9], tgt: aim([54.95, 0.36, 47.6], [54.0, 0.45, 48.9], 26, 0.5, 0.56), fov: 26 }, { pos: [0, 0.6, 2.8], tgt: [0, 0.4, 0] }, { pos: [0.8, 0.5, 1.2] }),
      state: { rails: NONE, crack: [55.45, 47.8, 0.4 + 0.5 * clamp((f - L(22)) / 12)] },
      chars: { kid: ch('kid', [54.95, lift, 47.6], PI / 2, { detail: true, grit: true, e: { scared: 1 }, a: ['shrug', 'shrug'], l: 'walk', look: [0.2, 0.7], ln: -4 }) },
      opts: { focus: 1.9, focusRange: 3 }, sun: [55, 0, 47.6, 5],
    }; } },
  // 24 — "You take [tiny] steps and watch your feet." : the kid shuffles across the ice in tiny steps, eyes on the feet
  { id: '24', land: L(23), at: (f, w) => {
    const t = (f - (L(23) - 9)) / 30; const x = 55.1 + t * 0.28;
    return {
      cam: camera(f, L(23), L(24), { pos: [53.4, 1.4, 50.9], tgt: aim([55.5, 0.9, 47.6], [53.4, 1.4, 50.9], 48, 0.45, 0.45), fov: 48 }, { pos: [-1, 0.5, -2], tgt: [-1, 0.2, 0] }, { pos: [-30, 30, -48], tgt: [-50, -10, -48], fov: 6 }, { push: [F(166), F(168) + 8, 0.12] }),
      state: { rails: NONE },
      chars: { kid: ch('kid', [x, stepBob(f, 7, 0, 0.012), 47.6], PI / 2, { e: beat(f, [[0, { determined: 0.75, scared: 0.25 }], [F(166), { scared: 0.5, determined: 0.5 }]]), a: ['shrug', 'shrug'], l: steps(f, 7), look: [0.15, 0.75], ln: -3, vis: f >= F(166) ? 'M' : null }) },
      opts: { focus: 4.0, focusRange: 6 }, sun: [56, 0, 47.6, 8],
    }; } },
  // 25 — "The [railings] did the opposite." : flashback: the bridge in its railed days, wide from the bridgehead
  { id: '25', land: L(24), at: (f, w) => ({
    cam: camera(f, L(24), L(25), { pos: [24.8, 2.2, 4.6], tgt: aim([21.7, 1.45, 4.1], [24.8, 2.2, 4.6], 52, 0.4, 0.38), fov: 52 }, { pos: [30, 26, 40], tgt: [40, 0, 40], fov: 8 }, { pos: [-6, -0.8, -2], tgt: [-6, 0.4, 0] }, { push: [F(172), F(173) + 12, 0.08] }),
    state: { rails: ALL, ribbon: true, board: OLD_BOARD }, opts: { focus: 10, focusRange: 14, grade: FLASH }, sun: [8, 0, 0, 18],
    chars: { mayor: ch('mayor', [21.7, 0, 4.1], [12, -1], { talk: [169, 173], e: beat(f, [[0, { smug: 0.75, happy: 0.25 }], [F(171), { delighted: 0.5, smug: 0.5 }], [F(173), { smug: 1 }]]), a: beat(f, [[0, ['hold', 'present']], [F(171), ['hold', 'wave']], [F(173), ['hold', 'present']]]), tl: beat(f, [[0, 4], [F(171), -3], [F(173), 4]]) }) },
  }) },
  // 26 — "They told every [driver] it was safe," : flashback: a carefree driver trots onto the railed bridge, waving
  { id: '26', land: L(25), at: (f, w) => {
    const t = (f - (L(25) - 9)) / 30; const x = 18.5 - t * 3.0;
    const p = cartAt(w, w.carts[3], x, -0.2, -PI / 2, t * 3);
    return {
      cam: camera(f, L(25), L(26), { pos: [10.2, 1.75, 1.15], tgt: [15.0, 2.0, -0.25], fov: 50 }, { pos: [6, 0.8, 4], tgt: [0, 0, 0] }, { pos: [-2, 0, 0.4], tgt: [-2, 0, 0] }),
      state: { rails: ALL, ribbon: true }, opts: { focus: 5, focusRange: 7, grade: FLASH }, sun: [15, 0, 0, 12],
      chars: { d: ch('driver4', p(0, BED, 0.6), -PI / 2, { talk: [176, 180], e: beat(f, [[0, { delighted: 0.5, smug: 0.5 }], [F(178), { laugh: 0.5, happy: 0.5 }], [F(180), { smug: 0.75, happy: 0.25 }]]), a: beat(f, [[0, ['wave', 'hold']], [F(179), ['shrug', 'hold']]]), reins: { cart: 3, taut: 0 }, hl: hop(f, F(177) + 2, 0.1), ln: -6 }) },
    }; } },
  // 27 — "so they [hurried], chatted, and stopped looking." : flashback: two drivers hurry along chatting, not looking; a wheel scrapes the rail
  { id: '27', land: L(26), at: (f, w) => {
    const t = (f - (L(26) - 9)) / 30; const x = 12 - t * 3.8; const drift = clamp((f - F(186)) / 30) * 0.55; const scrape = F(187) + 8;
    const p = cartAt(w, w.carts[2], x, 0.2 + drift, -PI / 2 - drift * 0.25, t * 3.8);
    const chat = f >= F(184) - 2;
    return {
      cam: camera(f, L(26), L(27), { pos: [x - 4.2, 2.1, -1.9], tgt: [x, 1.9, 0.3], fov: 54 }, { pos: [-3, 0.6, -3], tgt: [0, 0, 0] }, { pos: [-1, 0.3, -0.5] }, { bumps: [] }),
      state: { rails: ALL, railFx: f >= scrape ? { idx: 16 + Math.max(0, Math.min(15, Math.floor((x + 17) / (34 / 16)))), shake: (f - scrape) } : null }, opts: { focus: 4.5, focusRange: 6, grade: FLASH }, sun: [x, 0, 0, 12],
      chars: {
        a: ch('driver4', p(-0.36, BED, 0.6), chat ? [x + 2, 3] : -PI / 2, { e: beat(f, [[0, { happy: 1 }], [F(184), { delighted: 0.5, happy: 0.5 }], [F(186), { laugh: 1 }]]), a: beat(f, [[0, ['hold', 'hold']], [F(184) - 2, ['hold', 'shrug']], [F(186), ['hold', 'hold']]]), reins: { cart: 2, taut: 0 }, talk: [[182, 185]] }),
        b: ch('driver1', p(0.36, BED, 0.5), chat ? [x + 2, -3] : -PI / 2, { e: beat(f, [[0, { happy: 1 }], [F(184), { laugh: 0.75, delighted: 0.25 }], [F(186), { delighted: 0.5, happy: 0.5 }]]), a: beat(f, [[0, ['down', 'down']], [F(184) - 2, ['down', 'down']], [F(186), ['wave', 'down']]]), talk: [186, 187], ln: chat ? -4 : 0 }),
      },
      after: (w2) => { if (f >= scrape) { w2.state.sparks = f - scrape; } },
    }; } },
  // 28 — "Without them, the [bridge] itself says, "Pay attention."" : low along the bare deck edge to the abyss; crash push on "Pay attention"
  { id: '28', land: L(27), at: (f, w) => {
    const pay = F(194) - 2;
    return {
      cam: camera(f, L(27), L(28), { pos: [4.5, 0.5, 2.0], tgt: aim([-4.5, 1.2, 1.0], [4.5, 0.5, 2.0], 54, 0.45, 0.42), fov: 54 }, { pos: [6, 2, -3], tgt: [0, 0, 0] }, { pos: [-1, 0, 0] }, { push: [[F(191), pay, 0.06], [pay, pay + 12, 0.35, 'outCubic']], tilt: [pay, pay + 14, [0, -2.6, 2.2], 'outCubic'] }),
      state: { rails: NONE, pile: 24 }, opts: { focus: 8, focusRange: 30, dof: 0.3 }, sun: [0, -4, 0, 18],
      chars: { t: ch('driver3', [-5.0 + (f - L(27)) / 30 * 0.35, stepBob(f, 13), 1.0], PI / 2, { e: { scared: 0.5, determined: 0.5 }, a: ['shrug', 'shrug'], l: steps(f, 13), look: [0.3, 0.6], small: true, detail: f > F(194) }) },
    }; } },
  // 29 — "A [year] later, his bridge still has zero accidents." : the same board a year on (autumn leaves blowing): 365 days, 0
  { id: '29', land: L(28), at: (f, w) => ({
    cam: camera(f, L(28), L(29), { pos: [17.4, 1.7, -1.6], tgt: [21.2, 1.35, -6.0], fov: 52 }, { pos: [8, 6, 6], tgt: [-6, -2, 0], fov: 8 }, { pos: [-0.4, 3, -3], tgt: [-8, -8, -40], fov: -6 }, { bumps: [] }),
    state: { rails: NONE, pile: 0, autumn: true, board: [{ t: 'DAY 365:', zero: clamp((f - F(203) + 2) / 7) }], boardTitle: 'CARTS LOST' },
    chars: { bram: ch('bram_autumn', [19.9, 0, -4.4], [17, -1], { talk: [203, 204], faceCam: f >= F(203) ? 0.9 : 0, wink: f >= F(204) + 10 && f < F(204) + 22, e: beat(f, [[0, { happy: 0.5, smug: 0.5 }], [F(203), { delighted: 0.5, smug: 0.5 }]]), a: beat(f, [[0, ['down', 'hip']], [F(203) - 2, ['down', 'point']], [F(204) + 10, ['down', 'hip']]]), hl: hop(f, F(203) + 6, 0.1), blinkSeed: 9 }) },
    opts: { focus: 3.8, focusRange: 5 }, sun: [20, 0, -5, 9],
  }) },
  // 30 — "The fully [railed] bridge down the road keeps losing carts." : tele down the canyon: the railed bridge; a cart smashes through and falls
  { id: '30', land: L(29), at: (f, w) => {
    const bx = w.CZ(-180), hit = F(213) - 2; const c = w.cart2; const b2 = w.bridge2;
    let x, z = -180 + 0.2, hd = PI / 2, fall = null;
    if (f < hit) { x = bx - 10 + (f - L(29) + 9) * 0.12; z += Math.max(0, f - hit + 12) * 0.06; hd = PI / 2 - Math.max(0, f - hit + 12) * 0.05; }
    else { const tt = (f - hit) / 30; x = bx - 10 + (hit - L(29) + 9) * 0.12 + tt * 2.2; z = -180 + 0.92 + tt * 3; hd = PI / 2 - 0.6; const tf = Math.max(0, tt - 0.25); fall = { y: -4.9 * tf * tf, rx: -tf * 3.5, rz: tf }; }
    w.poseCart(c, x, z, hd, f * 0.12, fall); c.position.y += b2.position.y;
    return {
      cam: camera(f, L(29), L(30), { pos: [-4.6, 2.2, -6.0], tgt: [bx - 4, b2.position.y - 6, -180], fov: 12 }, { pos: [6, 8, 4], tgt: [0, 40, 0], fov: 30 }, { pos: [8, 0, 6], fov: 30 }, { bumps: [] }),
      state: { rails: NONE, pile: 24, b2Fx: f >= hit ? { t: (f - hit) / 30, x: x } : null }, opts: { focus: 175, focusRange: 300, dof: 0, ink: 0.8 }, sun: [bx, 0, -180, 40], wide: true,
      chars: {},
    }; } },
  // 31 — "[Travelers] now call it the safest bridge in the world," : wide at dawn: travelers crossing slowly; SAFEST BRIDGE sign at the bridgehead
  { id: '31', land: L(30), at: (f, w) => {
    const t = (f - (L(30) - 9)) / 30;
    const p1 = cartAt(w, w.carts[0], 18.4 - t * 0.5, -0.1, -PI / 2, t * 0.5), p2 = cartAt(w, w.carts[1], 9.0 - t * 0.5, 0.1, -PI / 2, t * 0.5 + 2);
    return {
      cam: camera(f, L(30), L(31), { pos: [25.5, 2.1, -5.2], tgt: aim([17.0, 1.7, 0.0], [25.5, 2.1, -5.2], 52, 0.62, 0.4), fov: 52 }, { pos: [-26, 30, -20], tgt: [-20, -20, 0], fov: 8 }, { pos: [-10, -0.4, 3.5], tgt: [-6, 0.4, 0] }, { push: [F(220), F(224), 0.08] }),
      state: { rails: NONE, pile: 0, sign: true, board: [{ t: 'DAY 365:', zero: 1 }] }, opts: { focus: 9, focusRange: 12 }, sun: [12, 0, 0, 18],
      chars: {
        d1: ch('driver1', p1(0, BED, 0.6), -PI / 2, { e: { determined: 0.5, scared: 0.5 }, grit: true, a: ['fists', 'fists'], reins: { cart: 0, taut: 1 }, look: [-0.3, 0.5] }),
        d2: ch('driver4', p2(0, BED, 0.6), -PI / 2, { small: true, e: { determined: 0.7, scared: 0.3 }, a: ['fists', 'fists'], reins: { cart: 1, taut: 1 }, look: [-0.3, 0.55] }),
        w1: ch('driver3', [15.8 - t * 0.6, stepBob(f, 13), 1.05], -PI / 2, { e: { determined: 0.5, scared: 0.5 }, a: ['shrug', 'shrug'], l: steps(f, 13), look: [-0.2, 0.6] }),
      },
    }; } },
  // 32 — "and the [only] one they cross while holding their breath." : close on a traveler crossing with cheeks puffed, holding breath; hold to the end
  { id: '32', land: L(31), at: (f, w) => {
    const t = (f - (L(31) - 9)) / 30; const x = 2.6 - t * 0.42; const breath = F(232);
    const puff = clamp((f - (breath - 14)) / 10);
    return {
      cam: camera(f, L(31), TOTAL + 40, { pos: [x - 1.6, 1.62, 0.95], tgt: aim([x, 1.4, 0.05], [x - 1.6, 1.62, 0.95], 46, 0.5, 0.36), fov: 46 }, { pos: [-14, -1, -8], tgt: [-10, 0, 0], fov: 6 }, {}, { push: [breath - 16, breath + 14, 0.14] }),
      state: { rails: NONE, pile: 0 }, opts: { focus: 2.5, focusRange: 5 }, sun: [x, 0, 0, 8],
      chars: { t: ch('driver2', [x, stepBob(f, 14, 0, 0.015), 0.05], -PI / 2, { e: puff > 0.3 ? { determined: 0.5, scared: 0.5 } : { scared: 0.6, determined: 0.4 }, a: ['shrug', 'shrug'], l: steps(f, 14), look: f >= breath + 6 ? [0, 0] : [-0.3, 0.55], faceCam: f >= breath + 6 ? 0.8 : 0, puff, hs: 1 + puff * 0.04 }) },
    }; } },
];
export const SHOTS = LIST.map((s, i) => ({ ...s, land: LANDS[i], from: i === 0 ? 0 : LANDS[i] - 9, to: i === LIST.length - 1 ? TOTAL - 1 : LANDS[i + 1] - 2 }));
export { WS, WE_, TEXT, words };

// ---------- thumbnail: Bram grinning at the viewer with a torn railing overhead; the bare bridge and a terrified cart behind ----------
export const THUMB = { id: 'thumb', land: 0, from: 0, to: 0, at: (f, w) => {
  const wide = (+new URLSearchParams(location.search).get('w') || 1080) > 1500;
  const p = cartAt(w, w.carts[0], 1.5, 0.0, PI / 2, 0.6);
  const pos = wide ? [15.6, 1.35, 3.0] : [16.0, 1.5, 3.3];
  return {
    cam: { pos, tgt: aim([11.8, 1.42, 0.9], pos, wide ? 40 : 50, wide ? 0.68 : 0.66, wide ? 0.42 : 0.5), fov: wide ? 40 : 50, roll: 0 },
    state: { rails: NONE, pile: 24 },
    chars: {
      bram: ch('bram', [11.8, 0, 0.9], [15, 3.5], { e: { smug: 0.5, delighted: 0.5 }, wink: true, faceCam: 1, look: [0, 0], a: ['hip', 'present'], ln: -3, blink: 0 }),
      d1: ch('driver1', p(-0.36, BED, 0.55), PI / 2, { e: { scared: 1 }, grit: true, a: ['fists', 'fists'], look: [0.2, 0.6], reins: { cart: 0, taut: 1 }, blink: 0, small: true }),
      d2: ch('driver2', p(0.36, BED, 0.45), PI / 2, { e: { scared: 0.75, surprised: 0.25 }, vis: 'O', a: ['cheeks', 'cheeks'], look: [0.3, 0.7], blink: 0, small: true }),
    },
    after: (w2) => { const lo = w2.loose; lo.visible = true; lo.position.set(10.6, 0.8, 1.25); lo.rotation.set(0, 0.35, 0.12); },
    opts: { focus: 3.6, focusRange: 8, dof: 0.6 }, sun: [8, 0, 0, 24],
  }; } };
