// The shot engine of "The Reactor They Want Back" (24 fps, 16:9, locked to the user's voiceover).
// A shot is written in seconds of the voiceover and in metres relative to its place's origin:
//   sh(t, PLACE, { cam: {pos, tgt, fov}, to: {pos, tgt, fov} (optional end of a camera move), ease, move: [t0, t1] (when
//      the move runs; default the whole shot), drift: 0.04 (a slow push when the camera has no move; 0 = locked off),
//      time: 'day' | 'dusk' | 'indoor', state: {...} or (t, u) => ({...}), sun: [x, y, z, size], focus, chars: {...} })
// A character: { c: cast key, pos: [x, y, z], face: [x, z] (a point they look toward) or an angle, e: expression or
//   [[t, expr], ...] keys, a: arms or keys, p: props, talk: [t0, t1] (mouth follows the voiceover words in that time),
//   walk: [[t0, t1, [x, y, z]], ...] (walks from wherever they are to that point), l, ln, tl, hs, look, faceCam, ... }
// The camera holds while people talk and moves slowly when the story moves (user, 2026-12-11); quick cuts only at
// the big moments. Expressions and arms change by keys; main.html eases every change over a few in-between drawings.
import * as THREE from 'three';
import { FPS, clamp, E } from './lib/anim.js';
export const T = s => Math.round(s * FPS);
const WD = await (await fetch('words.json')).json();
export const words = (a, b) => WD.filter(w => w[1] >= a - 0.05 && w[2] <= b + 0.1).map(w => ({ word: w[0], start: w[1], end: w[2] }));
const lv = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const add = (o, p) => [o.x + p[0], o.y + p[1], o.z + p[2]];
export const key = (t, k) => { if (!Array.isArray(k) || !Array.isArray(k[0])) return k; let v = k[0][1]; for (const [s, x] of k) if (t >= s) v = x; return v; };
const gait = dist => 'walk@' + (Math.round(((dist / 0.6) % 1) * 8) % 8) / 8;   // gait phase from metres walked (one stride = 0.6 m)
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h % 997) / 997; };
// a head beat on each spoken phrase of a talking character (SKILL.md: head bounce on reactions and speech)
function talkBeat(t, [a, b]) { let y = 0; const ws = words(a, b); for (let i = 0; i < ws.length; i++) { const w = ws[i]; const gap = i ? w.start - ws[i - 1].end : 1; if (gap < 0.18) continue;
  const d = t - w.start; if (d >= 0 && d < 0.5) y += 0.03 * Math.sin(Math.PI * d / 0.5); } return y; }
function charAt(k, c, O, t, t0) {
  let pos = c.pos, l = c.l, a = key(t, c.a) || ['down', 'down'], face = c.face, hl = c.hl || 0, extra = {};
  if (c.walk) { let from = c.pos, walked = 0; for (const [w0, w1, to] of c.walk) { const len = Math.hypot(to[0] - from[0], to[2] - from[2]);
      if (t >= w1) { walked += len; from = to; continue; } if (t > w0) { const u = E.inOutSine(clamp((t - w0) / (w1 - w0))); pos = lv(from, to, u); const dist = walked + len * u; const ph = dist / 0.6;
        l = gait(dist); a = ['swing@' + (Math.round(((ph / 2 + 0.5) % 1) * 8) % 8) / 8, 'swing@' + (Math.round(((ph / 2) % 1) * 8) % 8) / 8]; hl = -0.02 * Math.abs(Math.sin(Math.PI * ph)); face = [to[0], to[2]]; extra.walking = 1; }
      else pos = from; break; } if (t >= c.walk[c.walk.length - 1][1]) pos = c.walk[c.walk.length - 1][2]; }
  if (c.talk && !extra.walking) { const rs = Array.isArray(c.talk[0]) ? c.talk : [c.talk]; for (const r of rs) hl += talkBeat(t, r); }
  if (c.hop) for (const h of (Array.isArray(c.hop[0]) ? c.hop : [c.hop])) { const d = t - h[0]; if (d >= 0 && d < 0.45) hl += (h[1] || 0.12) * Math.sin(Math.PI * d / 0.45); }   // a startled hop
  const out = { ...c, pos: add(O, pos), e: key(t, c.e), a, l, hl, p: key(t, c.p) };
  out.face = Array.isArray(face) ? [O.x + face[0], O.z + face[1]] : face;
  if (c.look && Array.isArray(c.look[0])) out.look = key(t, c.look);
  if (c.talk) out.talk = (Array.isArray(c.talk[0]) ? c.talk : [c.talk]);
  delete out.walk; delete out.hop; return out;
}
// one shot; `next` (start of the following shot, seconds) is filled in by build()
export function sh(t, O, d) { return { t, O, d }; }
export function build(list, total) {
  const S = list.map((s, i) => ({ ...s, i, t1: i + 1 < list.length ? list[i + 1].t : total / FPS }));
  return S.map(s => { const { O, d } = s; const from = T(s.t), to = T(s.t1) - 1;
    return { id: String(s.i + 1).padStart(3, '0'), from, to, land: from, at(f) {
      const t = f / FPS, u = clamp((f - from) / Math.max(1, to - from));
      const [m0, m1] = d.move || [s.t, s.t1]; const um = (E[d.ease || 'inOutSine'])(clamp((t - m0) / Math.max(0.01, m1 - m0)));
      let pos = add(O, d.cam.pos), tgt = add(O, d.cam.tgt), fov = d.cam.fov || 45;
      if (d.to) { pos = lv(pos, add(O, d.to.pos || d.cam.pos), um); tgt = lv(tgt, add(O, d.to.tgt || d.cam.tgt), um); fov += ((d.to.fov || fov) - fov) * um; }
      else { const k = (d.drift ?? 0.035) * E.inOutSine(u); pos = lv(pos, tgt, k); }
      if (d.shake) { const [a0, a1, amp] = d.shake; if (t >= a0 && t <= a1) { const g = amp * (1 - (t - a0) / (a1 - a0)); pos = pos.map((x, i) => x + g * Math.sin(f * (1.7 + i) + i)); } }
      const st = typeof d.state === 'function' ? d.state(t, u) : (d.state || {});
      const chars = {}; for (const [k, c] of Object.entries(d.chars || {})) { if (c.from !== undefined && t < c.from) continue; if (c.until !== undefined && t > c.until) continue; chars[k] = charAt(k, c, O, t, s.t); }
      const dist = Math.hypot(...pos.map((x, i) => x - tgt[i]));
      return { cam: { pos, tgt, fov, near: d.near ?? 0.05, far: d.far }, state: { time: d.time || 'day', ...st }, chars,
        sun: d.sun ? [O.x + d.sun[0], O.y + d.sun[1], O.z + d.sun[2], d.sun[3]] : [tgt[0], 0, tgt[2], 12], wide: d.wide,
        opts: { focus: d.focus ?? dist, focusRange: d.focusRange ?? Math.max(10, dist * 1.5), bloom: d.bloom ?? 0.35, ink: 0, dof: d.dof ?? 0.25 } }; } }; });
}
