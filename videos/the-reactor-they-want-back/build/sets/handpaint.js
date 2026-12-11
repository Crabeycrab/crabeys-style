// Hand-painted surface textures for the restyle the user asked for (2026-12-10, after their reference: "the style,
// not the copy"): every tile, plank and wall is painted like stylised game art. Each piece gets its own hue, a lit
// top edge and a shaded bottom edge, soft brush dabs, chips and grout; walls are mottled plaster that darkens at the
// floor; skies have chunky cartoon clouds. Colours stay saturated and clean.
import * as THREE from 'three';
import { canvasTex, rng } from '../lib/paint.js';

const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function toHsl(hex) { const c = new THREE.Color(hex); const o = {}; c.getHSL(o); return [o.h * 360, o.s * 100, o.l * 100]; }
function dabs(c, r, x, y, w, h, [H, S, L], n, rad, dl = 6, a = 0.18) {
  for (let i = 0; i < n; i++) { const px = x + r() * w, py = y + r() * h, rr = rad * (0.4 + r()); c.fillStyle = hsl(H + (r() - 0.5) * 6, S, L + (r() - 0.5) * dl * 2, a * (0.5 + r()));
    c.beginPath(); c.ellipse(px, py, rr * (1 + r()), rr, r() * Math.PI, 0, Math.PI * 2); c.fill(); } }
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

// rectangular tiles (subway / square): own tint per tile, bevel light on top-left, shade bottom-right, grout
export function hpTiles(key, { base = '#dfeee6', grout = '#9aa8a2', cols = 6, rows = 12, stagger = true, w = 1024, h = 1024, chips = 6, repeat = [1, 1] } = {}) {
  return canvasTex(key, w, h, (c) => { const r = rng(key.length * 97 + cols); const B = toHsl(base); c.fillStyle = grout; c.fillRect(0, 0, w, h);
    const tw = w / cols, th = h / rows, g = Math.max(3, tw * 0.035);
    for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const x = i * tw + (stagger && j % 2 ? tw / 2 : 0), y = j * th; const L = B[2] + (r() - 0.5) * 7, H = B[0] + (r() - 0.5) * 8;
      rr(c, x + g / 2, y + g / 2, tw - g, th - g, g * 1.2); c.fillStyle = hsl(H, B[1], L); c.fill();
      c.save(); c.clip(); dabs(c, r, x, y, tw, th, [H, B[1], L], 6, th * 0.25, 5, 0.22);
      const gr = c.createLinearGradient(x, y, x, y + th); gr.addColorStop(0, 'rgba(255,255,255,0.45)'); gr.addColorStop(0.18, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,30,40,0.22)'); c.fillStyle = gr; c.fillRect(x, y, tw, th);
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = g * 0.7; c.beginPath(); c.moveTo(x + g * 1.5, y + g * 1.3); c.lineTo(x + tw * 0.55, y + g * 1.3); c.stroke(); c.restore(); }
    for (let k = 0; k < chips; k++) { const x = r() * w, y = r() * h; c.fillStyle = 'rgba(80,90,90,0.35)'; c.beginPath(); c.arc(x, y, 3 + r() * 5, 0, Math.PI * 2); c.fill(); } }, { repeat }); }

// hexagon mosaic floor with a scatter of dark tiles
export function hpHex(key, { a = '#f2efe8', b = '#2e3a4e', grout = '#8a8a8a', w = 1024, n = 12, dark = 0.16, repeat = [1, 1] } = {}) {
  return canvasTex(key, w, w, (c) => { const r = rng(91); c.fillStyle = grout; c.fillRect(0, 0, w, w); const R = w / n / 1.732, A = toHsl(a), Bc = toHsl(b);
    for (let j = -1; j <= n * 1.2 + 1; j++) for (let i = -1; i <= n + 1; i++) { const x = i * R * 1.732 + (j % 2) * R * 0.866, y = j * R * 1.5; const D = r() < dark, C = D ? Bc : A, L = C[2] + (r() - 0.5) * 6;
      c.beginPath(); for (let k = 0; k < 6; k++) { const t = Math.PI / 6 + k * Math.PI / 3; c.lineTo(x + Math.cos(t) * R * 0.9, y + Math.sin(t) * R * 0.9); } c.closePath(); c.fillStyle = hsl(C[0], C[1], L); c.fill();
      c.save(); c.clip(); const gr = c.createLinearGradient(x, y - R, x, y + R); gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(0.3, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)'); c.fillStyle = gr; c.fillRect(x - R, y - R, 2 * R, 2 * R); c.restore(); } }, { repeat }); }

// mottled painted plaster: soft colour patches, brush dabs, a faint darkening toward the floor
export function hpPlaster(key, base, { w = 1024, h = 1024, mottle = 1 } = {}) {
  return canvasTex(key, w, h, (c) => { const r = rng(key.length * 31); const B = toHsl(base); c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70 * mottle; i++) { const x = r() * w, y = r() * h, R = 40 + r() * 140; const gr = c.createRadialGradient(x, y, 2, x, y, R); gr.addColorStop(0, hsl(B[0] + (r() - 0.5) * 8, B[1], B[2] + (r() - 0.5) * 10, 0.35)); gr.addColorStop(1, hsl(B[0], B[1], B[2], 0)); c.fillStyle = gr; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
    dabs(c, r, 0, 0, w, h, B, 260, 10, 5, 0.12);
    for (let i = 0; i < 120; i++) { const x = r() * w, y = r() * h; c.strokeStyle = hsl(B[0], B[1], B[2] + (r() > 0.5 ? 6 : -6), 0.18); c.lineWidth = 2 + r() * 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 20, y + (r() - 0.5) * 10, x + 40 + r() * 40, y + (r() - 0.5) * 8); c.stroke(); }
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0.7, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,20,30,0.14)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }); }

// planks with grain, knots, a lit top edge and dark seams
export function hpWood(key, { base = '#a8703a', n = 8, w = 1024, h = 1024, gloss = true } = {}) {
  return canvasTex(key, w, h, (c) => { const r = rng(key.length * 53 + n); const B = toHsl(base); const ph = h / n;
    for (let j = 0; j < n; j++) { const y = j * ph, L = B[2] + (r() - 0.5) * 9, H = B[0] + (r() - 0.5) * 6; const off = r() * w;
      for (const x0 of [-off, w - off]) { const len = w; c.fillStyle = hsl(H, B[1], L); c.fillRect(x0, y, len, ph);
        for (let k = 0; k < 18; k++) { const yy = y + r() * ph; c.strokeStyle = hsl(H, B[1] + 4, L - 8 - r() * 8, 0.35); c.lineWidth = 1.5 + r() * 2.5; c.beginPath(); c.moveTo(x0, yy); for (let x = 0; x <= len; x += 40) c.lineTo(x0 + x, yy + Math.sin((x + k * 37) / (60 + r() * 40)) * ph * 0.05); c.stroke(); }
        if (r() < 0.7) { const kx = x0 + r() * len, ky = y + ph * (0.3 + r() * 0.4); c.strokeStyle = hsl(H, B[1], L - 18, 0.6); c.lineWidth = 2.5; c.beginPath(); c.ellipse(kx, ky, ph * 0.16, ph * 0.08, 0, 0, Math.PI * 2); c.stroke(); c.fillStyle = hsl(H, B[1], L - 14, 0.6); c.beginPath(); c.ellipse(kx, ky, ph * 0.07, ph * 0.035, 0, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = 'rgba(30,15,5,0.85)'; c.fillRect(x0 + len - 3, y, 4, ph); }
      c.fillStyle = 'rgba(255,240,215,0.35)'; c.fillRect(0, y + 2, w, ph * 0.06); c.fillStyle = 'rgba(25,12,4,0.9)'; c.fillRect(0, y + ph - 4, w, 4); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, y + ph * 0.8, w, ph * 0.2 - 4); } }); }

// big speckled vinyl floor tiles (clinic)
export function hpVinyl(key, { base = '#d6e6e2', w = 1024, n = 4 } = {}) {
  return canvasTex(key, w, w, (c) => { const r = rng(77); const B = toHsl(base); const t = w / n; c.fillStyle = '#a8b8b4'; c.fillRect(0, 0, w, w);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const L = B[2] + (r() - 0.5) * 5; c.fillStyle = hsl(B[0], B[1], L); c.fillRect(i * t + 3, j * t + 3, t - 6, t - 6);
      for (let k = 0; k < 160; k++) { c.fillStyle = hsl(B[0] + (r() - 0.5) * 60, 30, r() > 0.5 ? L + 12 : L - 18, 0.5); c.fillRect(i * t + r() * t, j * t + r() * t, 2 + r() * 3, 2 + r() * 3); }
      const gr = c.createLinearGradient(i * t, j * t, i * t + t, j * t + t); gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0.06)'); c.fillStyle = gr; c.fillRect(i * t + 3, j * t + 3, t - 6, t - 6); } }); }

// a stylised daytime sky: deep blue to pale at the horizon, chunky cartoon clouds with lavender undersides
export function hpSky(key, { top = '#2e6fd8', mid = '#7fb4ee', hor = '#e8f0f6', ground = '#9a8a70', w = 2048, h = 1024, clouds = 16 } = {}) {
  const t = canvasTex(key, w, h, (c) => { const r = rng(5); const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.36, mid); gr.addColorStop(0.49, hor); gr.addColorStop(0.5, ground); gr.addColorStop(1, ground); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let i = 0; i < clouds; i++) { const cx = r() * w, cy = h * (0.18 + r() * 0.26), s = 30 + r() * 50, n = 5 + Math.floor(r() * 4); const puffs = []; for (let k = 0; k < n; k++) puffs.push([cx + (k - n / 2) * s * 0.8 + (r() - 0.5) * s * 0.4, cy - Math.sin(k / (n - 1) * Math.PI) * s * (0.5 + r() * 0.4), s * (0.6 + r() * 0.5)]);
      for (const [x, y, R] of puffs) { c.fillStyle = '#c8c4e6'; c.beginPath(); c.arc(x, y + R * 0.18, R, 0, Math.PI * 2); c.fill(); }
      for (const [x, y, R] of puffs) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - R * 0.05, y - R * 0.05, R * 0.92, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#d8d4ee'; c.fillRect(cx - n * s * 0.45, cy + s * 0.1, n * s * 0.9, s * 0.35); } });
  t.mapping = THREE.EquirectangularReflectionMapping; return t; }
