// Hand-painted procedural textures (SKILL.md §2): every brick/plank/tile/cobble individually
// shaped and toned, wobbly hand-drawn joints, grime at the bottom and in the joints, chips, stains,
// soft 2-4 px brush strokes. No photo textures, no full-screen paint filter.
import * as THREE from 'three';

export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const hexToRgb = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const col = (c, k = 1, j = 0, r = Math.random) => { const [R, G, B] = hexToRgb(c); const d = (r() - 0.5) * j; return `rgb(${[R, G, B].map(v => Math.max(0, Math.min(255, Math.round(v * k + d * 255)))).join(',')})`; };

const cache = new Map();
export function canvasTex(key, w, h, draw, { repeat = [1, 1], srgb = true, aniso = 8 } = {}) {
  const k = key + ':' + w + 'x' + h;
  if (!cache.has(k)) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d');
    draw(ctx, w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace; cache.set(k, t);
  }
  const t = cache.get(k).clone(); t.needsUpdate = true; t.repeat.set(repeat[0], repeat[1]); return t;
}

// soft brush strokes over an area (2-4 px at final scale)
export function strokes(ctx, x, y, w, h, color, n, r, alpha = 0.12, len = 14) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { ctx.globalAlpha = alpha * (0.5 + r()); ctx.strokeStyle = color; ctx.lineWidth = 1.5 + r() * 3; const sx = x + r() * w, sy = y + r() * h, a = (r() - 0.5) * 0.6; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + len * 0.5, sy + Math.sin(a) * 4, sx + len * Math.cos(a), sy + len * Math.sin(a)); ctx.stroke(); }
  ctx.restore();
}
export function grime(ctx, w, h, strength = 0.35, from = 0.75, color = '40,30,25') { // dirt gathered at the bottom
  const g = ctx.createLinearGradient(0, h * from, 0, h); g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},${strength})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
function wobblyLine(ctx, x0, y0, x1, y1, r, wob = 1.2) { ctx.beginPath(); ctx.moveTo(x0, y0); const n = 6; for (let i = 1; i <= n; i++) { const t = i / n; ctx.lineTo(x0 + (x1 - x0) * t + (r() - 0.5) * wob, y0 + (y1 - y0) * t + (r() - 0.5) * wob); } ctx.stroke(); }
function blotch(ctx, x, y, rad, color, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(1, `rgba(${color},0)`); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); }

// ---- bricks: each brick its own shape and tone, wobbly mortar, chips, grime in joints ----
export function brick(seed, { base = '#a5503a', mortar = '#4a3a34', rows = 16, cols = 6, w = 1024, h = 1024, grimeAmt = 0.35, paint = null, paintTo = 0 } = {}) {
  return canvasTex('brick' + seed + base + paint + paintTo, w, h, (ctx) => {
    const r = rng(seed); ctx.fillStyle = mortar; ctx.fillRect(0, 0, w, h);
    const bh = h / rows, bw = w / cols;
    for (let y = 0; y < rows; y++) for (let x = -1; x < cols + 1; x++) {
      const ox = (y % 2) * bw / 2, bx = x * bw + ox + 3, by = y * bh + 3;
      ctx.fillStyle = col(base, 0.82 + r() * 0.3, 0.08, r);
      ctx.beginPath(); const j = () => (r() - 0.5) * 3;
      ctx.moveTo(bx + j(), by + j()); ctx.lineTo(bx + bw - 6 + j(), by + j()); ctx.lineTo(bx + bw - 6 + j(), by + bh - 6 + j()); ctx.lineTo(bx + j(), by + bh - 6 + j()); ctx.closePath(); ctx.fill();
      strokes(ctx, bx, by, bw - 6, bh - 6, r() < 0.5 ? '#ffffff' : '#000000', 6, r, 0.07, bw * 0.3);
      if (r() < 0.12) { ctx.fillStyle = mortar; ctx.beginPath(); ctx.arc(bx + (r() < 0.5 ? 0 : bw - 6), by + (r() < 0.5 ? 0 : bh - 6), 4 + r() * 6, 0, 7); ctx.fill(); } // chipped corner
      if (r() < 0.05) { ctx.strokeStyle = 'rgba(30,20,15,0.5)'; ctx.lineWidth = 1; wobblyLine(ctx, bx + r() * bw * 0.5, by, bx + bw * 0.5 + r() * bw * 0.3, by + bh - 6, r, 3); } // crack
    }
    ctx.strokeStyle = 'rgba(25,18,15,0.35)'; ctx.lineWidth = 2; for (let y = 0; y <= rows; y++) wobblyLine(ctx, 0, y * bh + 1, w, y * bh + 1, r, 2);
    if (paint) { ctx.fillStyle = paint; ctx.globalAlpha = 0.92; ctx.fillRect(0, h * (1 - paintTo), w, h * paintTo); ctx.globalAlpha = 1; strokes(ctx, 0, h * (1 - paintTo), w, h * paintTo, '#ffffff', 300, r, 0.05, 30); for (let i = 0; i < 25; i++) { ctx.fillStyle = col(base, 0.9, 0.1, r); ctx.beginPath(); ctx.ellipse(r() * w, h * (1 - paintTo) + r() * h * paintTo, 4 + r() * 12, 3 + r() * 6, r() * 3, 0, 7); ctx.fill(); } }
    grime(ctx, w, h, grimeAmt, 0.7);
    for (let i = 0; i < 6; i++) blotch(ctx, r() * w, r() * h, 30 + r() * 80, '50,35,25', 0.12);
  });
}

// ---- plaster / gloss-painted wall with a dado rail split, chips and scuffs ----
export function paintedWall(seed, { top = '#efe3c6', bottom = '#2f6b4f', split = 0.4, w = 1024, h = 1024 } = {}) {
  return canvasTex('wall' + seed + top + bottom + split, w, h, (ctx) => {
    const r = rng(seed);
    ctx.fillStyle = top; ctx.fillRect(0, 0, w, h * (1 - split)); strokes(ctx, 0, 0, w, h * (1 - split), '#ffffff', 500, r, 0.06, 40); strokes(ctx, 0, 0, w, h * (1 - split), '#7a6a50', 300, r, 0.05, 40);
    ctx.fillStyle = bottom; ctx.fillRect(0, h * (1 - split), w, h * split); strokes(ctx, 0, h * (1 - split), w, h * split, '#ffffff', 400, r, 0.07, 30);
    // gloss highlights streaks
    for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.06; ctx.fillStyle = '#ffffff'; ctx.fillRect(r() * w, h * (1 - split) + r() * h * split, 2 + r() * 4, 20 + r() * 60); } ctx.globalAlpha = 1;
    // chipped paint revealing cream undercoat
    for (let i = 0; i < 22; i++) { const x = r() * w, y = h * (1 - split) + r() * h * split; ctx.fillStyle = '#d8ccb0'; ctx.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; const rr = 3 + r() * 9; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(20,40,30,0.5)'; ctx.lineWidth = 1; ctx.stroke(); }
    // scuffs near the floor and kick marks
    for (let i = 0; i < 30; i++) { ctx.strokeStyle = `rgba(30,30,30,${0.1 + r() * 0.2})`; ctx.lineWidth = 1 + r() * 3; const x = r() * w, y = h * (0.88 + r() * 0.1); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 10 + r() * 30, y + (r() - 0.5) * 6); ctx.stroke(); }
    grime(ctx, w, h, 0.4, 0.82); for (let i = 0; i < 8; i++) blotch(ctx, r() * w, r() * h * 0.6, 40 + r() * 90, '120,100,60', 0.08);
    // dado rail line
    ctx.fillStyle = '#5a4630'; ctx.fillRect(0, h * (1 - split) - 6, w, 10); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(0, h * (1 - split) - 6, w, 2);
  });
}

// ---- wood planks / boards: each plank its own width, tone and grain, knots, nail heads, worn edges ----
export function planks(seed, { base = '#a8743f', n = 7, w = 1024, h = 1024, vertical = false, varnish = false, nails = true, gaps = true } = {}) {
  return canvasTex('planks' + seed + base + n + vertical + varnish, w, h, (ctx) => {
    const r = rng(seed); ctx.save(); if (vertical) { ctx.translate(w, 0); ctx.rotate(Math.PI / 2); }
    const W = vertical ? h : w, H = vertical ? w : h; let y = 0; ctx.fillStyle = '#2e1d12'; ctx.fillRect(0, 0, W, H);
    while (y < H) {
      const ph = (H / n) * (0.8 + r() * 0.4); const c = col(base, 0.78 + r() * 0.35, 0.06, r);
      let x = 0; while (x < W) { const pl = W * (0.35 + r() * 0.7); ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, pl - 2, ph - (gaps ? 3 : 1));
        for (let g = 0; g < 9; g++) { ctx.strokeStyle = `rgba(60,35,18,${0.12 + r() * 0.18})`; ctx.lineWidth = 1 + r() * 1.5; const gy = y + r() * ph; ctx.beginPath(); ctx.moveTo(x, gy); for (let k = 1; k <= 8; k++) ctx.lineTo(x + pl * k / 8, gy + Math.sin(k + g) * 2 + (r() - 0.5) * 2); ctx.stroke(); }
        if (r() < 0.5) { const kx = x + r() * pl, ky = y + ph * (0.3 + r() * 0.4); ctx.fillStyle = 'rgba(70,40,20,0.6)'; ctx.beginPath(); ctx.ellipse(kx, ky, 6 + r() * 6, 3 + r() * 3, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(70,40,20,0.35)'; ctx.beginPath(); ctx.ellipse(kx, ky, 12, 6, 0, 0, 7); ctx.stroke(); }
        if (nails) { ctx.fillStyle = '#3a3a3e'; for (const nx of [x + 10, x + pl - 12]) { ctx.beginPath(); ctx.arc(nx, y + ph * 0.3, 2.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(nx, y + ph * 0.7, 2.5, 0, 7); ctx.fill(); } }
        const eg = ctx.createLinearGradient(0, y, 0, y + ph); eg.addColorStop(0, 'rgba(30,15,5,0.25)'); eg.addColorStop(0.15, 'rgba(0,0,0,0)'); eg.addColorStop(0.85, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(30,15,5,0.3)'); ctx.fillStyle = eg; ctx.fillRect(x, y, pl, ph);
        if (varnish) { ctx.fillStyle = 'rgba(255,240,200,0.08)'; ctx.fillRect(x, y + ph * 0.2, pl, ph * 0.15); }
        x += pl; }
      y += ph;
    }
    ctx.restore(); for (let i = 0; i < 10; i++) blotch(ctx, r() * w, r() * h, 40 + r() * 100, '40,25,10', 0.1);
  });
}

// ---- checker tiles, worn path, cracked tiles, grime in grout ----
export function checker(seed, { a = '#1e1d22', b = '#e9dfc6', n = 8, w = 1024, worn = null } = {}) {
  return canvasTex('checker' + seed + n, w, w, (ctx) => {
    const r = rng(seed); const s = w / n; ctx.fillStyle = '#5b5348'; ctx.fillRect(0, 0, w, w);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const c = (x + y) % 2 ? a : b; ctx.fillStyle = col(c, 0.92 + r() * 0.14, 0.04, r); const j = () => (r() - 0.5) * 2;
      ctx.beginPath(); ctx.moveTo(x * s + 2 + j(), y * s + 2 + j()); ctx.lineTo(x * s + s - 2 + j(), y * s + 2 + j()); ctx.lineTo(x * s + s - 2 + j(), y * s + s - 2 + j()); ctx.lineTo(x * s + 2 + j(), y * s + s - 2 + j()); ctx.closePath(); ctx.fill();
      strokes(ctx, x * s, y * s, s, s, (x + y) % 2 ? '#ffffff' : '#7a6a55', 8, r, 0.06, s * 0.4);
      if (r() < 0.07) { ctx.strokeStyle = 'rgba(30,25,20,0.55)'; ctx.lineWidth = 1.2; wobblyLine(ctx, x * s + r() * s, y * s, x * s + r() * s, y * s + s, r, 6); }
      if (r() < 0.04) { ctx.fillStyle = '#5b5348'; ctx.beginPath(); ctx.arc(x * s + (r() < 0.5 ? 2 : s - 2), y * s + (r() < 0.5 ? 2 : s - 2), 5 + r() * 6, 0, 7); ctx.fill(); }
    }
    for (let i = 0; i < 14; i++) blotch(ctx, r() * w, r() * w, 40 + r() * 120, '60,50,35', 0.1);
  });
}

// ---- cobbles / basalt setts (man-made paving, hand-painted) ----
export function setts(seed, { base = '#4a4c55', n = 10, w = 1024, wet = true } = {}) {
  return canvasTex('setts' + seed + n + wet, w, w, (ctx) => {
    const r = rng(seed); ctx.fillStyle = '#26262b'; ctx.fillRect(0, 0, w, w); const sh = w / n;
    for (let y = 0; y < n; y++) { let x = -(y % 2) * sh * 0.5; while (x < w) { const sw = sh * (0.85 + r() * 0.6);
      const cx = x + sw / 2, cy = y * sh + sh / 2; ctx.fillStyle = col(base, 0.75 + r() * 0.45, 0.07, r); ctx.beginPath();
      for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; const rx = sw * 0.44 * (0.9 + r() * 0.12), ry = sh * 0.42 * (0.9 + r() * 0.12); ctx.lineTo(cx + Math.cos(a) * rx * (Math.abs(Math.cos(a)) ** 0.3), cy + Math.sin(a) * ry * (Math.abs(Math.sin(a)) ** 0.3)); }
      ctx.closePath(); ctx.fill();
      const g = ctx.createRadialGradient(cx - sw * 0.15, cy - sh * 0.2, 2, cx, cy, sw * 0.6); g.addColorStop(0, 'rgba(255,240,210,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0.2)'); ctx.fillStyle = g; ctx.fill();
      strokes(ctx, x, y * sh, sw, sh, '#ffffff', 5, r, 0.05, sw * 0.3); x += sw; } }
    for (let i = 0; i < 18; i++) blotch(ctx, r() * w, r() * w, 50 + r() * 150, wet ? '20,22,30' : '90,80,60', 0.15);
  });
}
// roughness map for wet setts: joints and puddles shiny, stone tops rougher
export function settsRough(seed, n = 10, w = 512) {
  return canvasTex('settsR' + seed + n, w, w, (ctx) => { const r = rng(seed + 7); ctx.fillStyle = '#1a1a1a'; ctx.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(150,150,150,${0.2 + r() * 0.4})`; ctx.beginPath(); ctx.ellipse(r() * w, r() * w, 8 + r() * 20, 6 + r() * 14, r() * 3, 0, 7); ctx.fill(); } }, { srgb: false });
}

// ---- roof tiles (terracotta / slate) ----
export function roofTiles(seed, { base = '#b8583a', rows = 14, cols = 10, w = 1024 } = {}) {
  return canvasTex('roof' + seed + base, w, w, (ctx) => {
    const r = rng(seed); ctx.fillStyle = '#3a2420'; ctx.fillRect(0, 0, w, w); const th = w / rows, tw = w / cols;
    for (let y = rows; y >= -1; y--) for (let x = -1; x <= cols; x++) { const ox = (y % 2) * tw / 2; ctx.fillStyle = col(base, 0.75 + r() * 0.4, 0.08, r); ctx.beginPath(); ctx.roundRect(x * tw + ox + 2, y * th, tw - 4, th * 1.25, [0, 0, tw * 0.45, tw * 0.45]); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x * tw + ox + 2, y * th + th * 1.1, tw - 4, th * 0.15); strokes(ctx, x * tw + ox, y * th, tw, th, '#ffffff', 3, r, 0.08, tw * 0.4); if (r() < 0.08) blotch(ctx, x * tw + ox + tw / 2, y * th + th / 2, tw * 0.6, '70,90,40', 0.35); }
  });
}

// ---- wallpaper: faded floral with peeling seams and damp stains ----
export function wallpaper(seed, { base = '#c9b98e', motif = '#8a5f6a', w = 1024 } = {}) {
  return canvasTex('wp' + seed + base, w, w, (ctx) => {
    const r = rng(seed); ctx.fillStyle = base; ctx.fillRect(0, 0, w, w); strokes(ctx, 0, 0, w, w, '#ffffff', 400, r, 0.05, 40);
    const s = w / 6; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) { const cx = x * s + (y % 2) * s / 2, cy = y * s; ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = 0.55; ctx.fillStyle = motif; for (let k = 0; k < 5; k++) { ctx.rotate(1.2566); ctx.beginPath(); ctx.ellipse(0, -12, 7, 13, 0, 0, 7); ctx.fill(); } ctx.fillStyle = '#c9a43a'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill(); ctx.strokeStyle = '#5f7a4a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, 10); ctx.quadraticCurveTo(30, 30, 20, 55); ctx.stroke(); ctx.restore(); }
    ctx.globalAlpha = 1; for (let i = 1; i < 3; i++) { const x = i * w / 3; ctx.strokeStyle = 'rgba(60,40,30,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, w); ctx.stroke(); }
    for (let i = 0; i < 6; i++) blotch(ctx, r() * w, r() * w * 0.4, 60 + r() * 120, '110,90,50', 0.25); // damp stains
    grime(ctx, w, w, 0.45, 0.75);
  });
}

// ---- generic painted surface (metal, fabric, plaster) ----
export function painted(seed, base, { w = 512, streak = 0.06, spots = 0, grimeAmt = 0.2 } = {}) {
  return canvasTex('painted' + seed + base + spots, w, w, (ctx) => { const r = rng(seed); ctx.fillStyle = base; ctx.fillRect(0, 0, w, w); strokes(ctx, 0, 0, w, w, '#ffffff', 200, r, streak, 30); strokes(ctx, 0, 0, w, w, '#000000', 150, r, streak, 30); for (let i = 0; i < spots; i++) blotch(ctx, r() * w, r() * w, 10 + r() * 40, '60,40,30', 0.2); grime(ctx, w, w, grimeAmt, 0.7); });
}
export function knit(seed, base, w = 512) { // knitted blanket / cardigan texture
  return canvasTex('knit' + seed + base, w, w, (ctx) => { const r = rng(seed); ctx.fillStyle = base; ctx.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 12) for (let x = 0; x < w; x += 10) { ctx.strokeStyle = col(base, 0.75 + r() * 0.2, 0.03, r); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 5, y + 10); ctx.lineTo(x + 10, y); ctx.stroke(); } });
}

// the battered tan leather of his suitcase, with faded travel stickers
export function leatherTex() { return canvasTex('leather', 512, 512, (c, w) => { const r = rng(17); c.fillStyle = '#b98a52'; c.fillRect(0, 0, w, w); strokes(c, 0, 0, w, w, '#7a5228', 500, r, 0.08, 30); strokes(c, 0, 0, w, w, '#e8c48a', 200, r, 0.06, 30); for (let i = 0; i < 30; i++) { c.strokeStyle = 'rgba(70,40,15,0.35)'; c.lineWidth = 1 + r() * 2; c.beginPath(); const x = r() * w, y = r() * w; c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 20); c.stroke(); } [['#c8323a', 'ROME'], ['#2f6db5', 'OSLO'], ['#e8b33c', 'CAIRO']].forEach(([col, txt], i) => { c.save(); c.translate(120 + i * 140, 200 + (i % 2) * 140); c.rotate((r() - 0.5) * 0.6); c.globalAlpha = 0.75; c.fillStyle = col; c.beginPath(); c.arc(0, 0, 55, 0, 7); c.fill(); c.fillStyle = '#f6efe0'; c.font = 'bold 26px DejaVu Sans'; c.textAlign = 'center'; c.fillText(txt, 0, 9); c.restore(); }); grime(c, w, w, 0.25, 0.6); }); }
