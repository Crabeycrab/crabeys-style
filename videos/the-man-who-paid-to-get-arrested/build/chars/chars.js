// Crabey's-style 2D cut-out characters, drawn in code (Canvas2D).
// Units: metres on the character card, origin at the feet (ground), +y UP in the rig.
// Drawing happens with ctx scaled so 1 unit = 1 m and y pointing down; helpers flip y.
// Rules followed (SKILL.md §5): bean head (h/w ~0.94), 3.5 heads tall, stick limbs that
// bend at joints (two-bone IK), ink-dot hands, pill feet, ball-shaded head, tapered brush
// ink (thin top-left, thick bottom-right), features and clothing details that slide round
// the head/torso with the yaw (never mirrored), blendable expressions with wedge brows,
// mouth interiors with teeth and tongue, hair caps with shaped fringes, accessories.

export const INK = '#2a1c14';

// ---------- colour helpers ----------
export function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function rgb(a) { return `rgb(${a.map(v => Math.max(0, Math.min(255, Math.round(v)))).join(',')})`; }
export function mix(a, b, t) { a = typeof a === 'string' ? hex(a) : a; b = typeof b === 'string' ? hex(b) : b; return a.map((v, i) => v + (b[i] - v) * t); }
function mul(a, b) { a = typeof a === 'string' ? hex(a) : a; b = typeof b === 'string' ? hex(b) : b; return a.map((v, i) => v * b[i] / 255); }

// Light model for a shot: key from a screen direction, cool shade, optional rims and tint.
export const DEFAULT_LIGHT = { dir: [-0.65, 0.75], key: '#fff6e8', shade: '#6172a0', shadeAmt: 0.42, tint: null, tintAmt: 0, rims: [] };
function lit(L, base, t) { // t: 0 = full lit side, 1 = full shade side
  let c = mul(base, L.key);
  c = mix(c, base, 0.35); // keep the object's own colour
  if (L.tint) c = mix(c, mul(c, L.tint), L.tintAmt);
  const sh = mix(c, mul(c, L.shade), L.shadeAmt);
  return mix(c, sh, t);
}
// linear gradient across a box along the light direction
function litGrad(ctx, L, base, x0, y0, x1, y1, soft = 1) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.max(x1 - x0, y1 - y0) / 2;
  const dx = L.dir[0], dy = -L.dir[1];
  const g = ctx.createLinearGradient(cx + dx * r, cy + dy * r, cx - dx * r, cy - dy * r);
  g.addColorStop(0, rgb(lit(L, base, 0)));
  g.addColorStop(0.55, rgb(lit(L, base, 0.25 * soft)));
  g.addColorStop(1, rgb(lit(L, base, 0.95 * soft)));
  return g;
}

// ---------- geometry helpers (rig is y-up; canvas is y-down) ----------
const P = (x, y) => [x, -y];
function poly(ctx, pts, close = true) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, -y) : ctx.moveTo(x, -y))); if (close) ctx.closePath();
}
function smoothPoly(ctx, pts, close = true) { // Catmull-Rom through points
  const n = pts.length; ctx.beginPath();
  const g = i => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  ctx.moveTo(pts[0][0], -pts[0][1]);
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, -(p1[1] + (p2[1] - p0[1]) / 6), p2[0] - (p3[0] - p1[0]) / 6, -(p2[1] - (p3[1] - p1[1]) / 6), p2[0], -p2[1]);
  }
  if (close) ctx.closePath();
}
// Tapered brush ink: thin at top-left, thick at bottom-right (as if lit from the top-left).
function inked(ctx, pathFn, fill, w = 0.012, opts = {}) {
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = opts.ink || INK;
  ctx.save(); ctx.translate(w * 0.45, w * 0.45); pathFn(); ctx.lineWidth = w * 1.5; ctx.stroke(); ctx.restore();
  pathFn(); ctx.lineWidth = w * 0.85; ctx.stroke();
  pathFn(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  ctx.restore();
}
function strokeInk(ctx, pathFn, w, color = INK) { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color; pathFn(); ctx.lineWidth = w; ctx.stroke(); ctx.restore(); }
// Thick limb tube with ink: stroke ink wide, then colour narrower (tapered by drawing twice offset).
function tube(ctx, pts, width, color, inkW = 0.011) {
  const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], -pts[0][1]); if (pts.length === 3) ctx.quadraticCurveTo(pts[1][0], -pts[1][1], pts[2][0], -pts[2][1]); else pts.slice(1).forEach(p => ctx.lineTo(p[0], -p[1])); };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = INK; ctx.save(); ctx.translate(inkW * 0.4, inkW * 0.4); path(); ctx.lineWidth = width + inkW * 1.6; ctx.stroke(); ctx.restore();
  path(); ctx.lineWidth = width + inkW * 0.9; ctx.stroke();
  ctx.strokeStyle = color; path(); ctx.lineWidth = width; ctx.stroke();
  ctx.restore();
}
// Rim light painted inside a shape on the side facing a light (never a halo outside).
function rimInside(ctx, pathFn, bbox, rims) {
  if (!rims || !rims.length) return;
  const [x0, y0, x1, y1] = bbox; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.max(x1 - x0, y1 - y0) / 2;
  ctx.save(); pathFn(); ctx.clip();
  for (const rm of rims) {
    const dx = rm.dir[0], dy = -rm.dir[1];
    const g = ctx.createLinearGradient(cx + dx * r, cy + dy * r, cx + dx * r * 0.55, cy + dy * r * 0.55);
    const c = hex(rm.color);
    g.addColorStop(0, `rgba(${c.join(',')},${rm.amt})`); g.addColorStop(1, `rgba(${c.join(',')},0)`);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(x0 - 1, -y1 - 1, x1 - x0 + 2, y1 - y0 + 2);
  }
  ctx.restore();
}

// two-bone IK in 2D: from root to target with lengths a,b; bendSign picks the elbow side.
export function ik2(root, target, a, b, bendSign = 1) {
  const dx = target[0] - root[0], dy = target[1] - root[1];
  let d = Math.hypot(dx, dy); d = Math.min(d, a + b - 1e-4); d = Math.max(d, Math.abs(a - b) + 1e-4);
  const ang = Math.atan2(dy, dx);
  const cosA = (a * a + d * d - b * b) / (2 * a * d);
  const A = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const e = [root[0] + a * Math.cos(ang + bendSign * A), root[1] + a * Math.sin(ang + bendSign * A)];
  const t = [root[0] + d * Math.cos(ang), root[1] + d * Math.sin(ang)];
  return [e, t];
}

// ---------- expressions (blendable) ----------
// brow: [innerRaise, outerRaise] (+ up), eye: open 0..1.2, squint, pupil size; mouth: curve (+smile), open, width, teeth, tongue
export const EXPR = {
  neutral:    { browIn: 0, browOut: 0, open: 1, smile: 0.05, mOpen: 0, mWide: 1, teeth: 0, tongue: 0, pupil: 1, blush: 0 },
  happy:      { browIn: 0.15, browOut: 0.1, open: 0.85, smile: 0.9, mOpen: 0.25, mWide: 1.2, teeth: 0.8, tongue: 0.2, pupil: 1, blush: 0.2 },
  delighted:  { browIn: 0.35, browOut: 0.25, open: 1.15, smile: 1, mOpen: 0.55, mWide: 1.3, teeth: 0.9, tongue: 0.5, pupil: 1.1, blush: 0.35 },
  sad:        { browIn: 0.55, browOut: -0.25, open: 0.75, smile: -0.7, mOpen: 0, mWide: 0.8, teeth: 0, tongue: 0, pupil: 1, blush: 0 },
  angry:      { browIn: -0.65, browOut: 0.25, open: 0.8, smile: -0.5, mOpen: 0.15, mWide: 1, teeth: 1, tongue: 0, pupil: 0.8, blush: 0 },
  stern:      { browIn: -0.4, browOut: 0.05, open: 0.8, smile: -0.25, mOpen: 0, mWide: 0.9, teeth: 0, tongue: 0, pupil: 0.9, blush: 0 },
  surprised:  { browIn: 0.7, browOut: 0.6, open: 1.3, smile: 0, mOpen: 0.8, mWide: 0.7, teeth: 0.4, tongue: 0.6, pupil: 0.75, blush: 0 },
  scared:     { browIn: 0.8, browOut: 0.1, open: 1.25, smile: -0.4, mOpen: 0.45, mWide: 0.9, teeth: 1, tongue: 0, pupil: 0.6, blush: 0 },
  suspicious: { browIn: -0.3, browOut: 0.2, open: 0.6, smile: -0.1, mOpen: 0, mWide: 0.75, teeth: 0, tongue: 0, pupil: 0.9, blush: 0, asym: 0.6 },
  smug:       { browIn: -0.1, browOut: 0.2, open: 0.62, smile: 0.55, mOpen: 0, mWide: 1, teeth: 0, tongue: 0, pupil: 1, blush: 0.1, asym: 0.45, smirk: 0.6 },
  determined: { browIn: -0.45, browOut: 0.1, open: 0.9, smile: -0.05, mOpen: 0, mWide: 0.85, teeth: 0, tongue: 0, pupil: 0.95, blush: 0 },
  tired:      { browIn: 0.25, browOut: -0.2, open: 0.5, smile: -0.2, mOpen: 0, mWide: 0.9, teeth: 0, tongue: 0, pupil: 1, blush: 0 },
  confused:   { browIn: 0.3, browOut: -0.1, open: 0.95, smile: -0.15, mOpen: 0.1, mWide: 0.7, teeth: 0, tongue: 0, pupil: 1, blush: 0, asym: 0.5 },
  laugh:      { browIn: 0.3, browOut: 0.2, open: 0.1, smile: 1, mOpen: 0.85, mWide: 1.35, teeth: 1, tongue: 0.7, pupil: 1, blush: 0.3 },
  hopeful:    { browIn: 0.5, browOut: 0.15, open: 1.1, smile: 0.45, mOpen: 0.1, mWide: 1, teeth: 0.6, tongue: 0, pupil: 1.15, blush: 0.15 },
  dreamy:     { browIn: 0.35, browOut: 0.1, open: 0.55, smile: 0.5, mOpen: 0, mWide: 1, teeth: 0, tongue: 0, pupil: 1.1, blush: 0.35 },
  squeeze:    { browIn: -0.2, browOut: -0.2, open: 0.15, smile: -0.1, mOpen: 0, mWide: 0.6, teeth: 0, tongue: 0, pupil: 1, blush: 0 },
};
export function blendExpr(weights) {
  const out = {}; let tot = 0;
  for (const [k, w] of Object.entries(weights)) { const e = EXPR[k]; if (!e || !w) continue; tot += w; for (const [p, v] of Object.entries(EXPR.neutral)) out[p] = (out[p] || 0) + (e[p] ?? v) * w; for (const p of ['asym', 'smirk']) out[p] = (out[p] || 0) + (e[p] || 0) * w; }
  if (!tot) return { ...EXPR.neutral, asym: 0, smirk: 0 };
  for (const p in out) out[p] /= tot; return out;
}
// visemes for talking (mouth overrides while speaking)
export const VIS = { A: { mOpen: 0.75, mWide: 1.0, teeth: 0.6, tongue: 0.4 }, E: { mOpen: 0.35, mWide: 1.25, teeth: 1, tongue: 0 }, O: { mOpen: 0.6, mWide: 0.6, teeth: 0.2, tongue: 0.3 },
  M: { mOpen: 0, mWide: 0.9, teeth: 0, tongue: 0 }, F: { mOpen: 0.15, mWide: 1, teeth: 1, tongue: 0, fv: 1 }, L: { mOpen: 0.4, mWide: 1, teeth: 0.7, tongue: 0.8, tip: 1 } };

// ---------- the character ----------
// spec: design; pose: per-frame state; L: light; returns nothing (draws on ctx in metres).
export function drawCharacter(ctx, spec, pose = {}, L = DEFAULT_LIGHT) {
  const s = spec; let p = pose;
  // never reach across the body: a target on the far side is taken by the arm on that side
  { const r = p.armR, l = p.armL; const free = a => !a || !a.target;
    if (r && r.target && r.target[0] < -0.06 && free(l)) p = { ...p, armL: r, armR: l || { sh: 0.12, el: 0.1 } };
    else if (l && l.target && l.target[0] > 0.06 && free(r)) p = { ...p, armR: l, armL: r || { sh: 0.12, el: 0.1 } }; }
  const yaw = p.yaw || 0, hy = yaw + (p.headYaw || 0);
  const H = s.height, hw = s.head.w, hh = s.head.h;
  const sq = p.squash || 1; // body squash: sy = sq, sx = 1/sq
  ctx.save();
  ctx.scale((p.scaleX || 1) / sq, sq); // squash/stretch about the feet, area kept (sx = 1/sy)
  // ---- skeleton (y-up) ----
  const sitting = p.sit; // 'floor' | 'chair' | 'crouch' | undefined
  const hipY0 = s.legLen + 0.02;
  let hipY = p.hipY ?? (sitting === 'floor' ? 0.14 : sitting === 'chair' ? (p.seatH ?? 0.46) + 0.06 : sitting === 'crouch' ? hipY0 * 0.55 : hipY0);
  const lean = p.lean || 0, stoop = (s.stoop || 0) + (p.stoop || 0);
  const torsoH = s.torso.h, torsoW = s.torso.w;
  const hip = [p.hipX || 0, hipY];
  const chestTop = [hip[0] + Math.sin(lean) * torsoH, hip[1] + Math.cos(lean) * torsoH];
  const neck = [chestTop[0] + Math.sin(lean + stoop) * 0.04, chestTop[1] + 0.02];
  const headC = [neck[0] + Math.sin(lean + stoop * 1.6) * hh * 0.5 + (p.headX || 0), neck[1] + hh * 0.38 * Math.cos(stoop) + (p.headY || 0)];
  const torsoC = [(hip[0] + chestTop[0]) / 2, (hip[1] + chestTop[1]) / 2];
  // cylinder mapping for things on the torso (a: angle round the body, 0 = front)
  const onTorso = (a, v) => { const k = a + yaw; return { x: torsoC[0] + torsoW * 0.5 * Math.sin(k) * (1 - 0.15 * v * v) + Math.sin(lean) * v * torsoH * 0.5, y: torsoC[1] + v * torsoH * 0.5, s: Math.cos(k), vis: Math.cos(k) > 0.02 }; };
  const shoulderA = 1.25, hipA = 0.42;
  const shL = onTorso(-shoulderA, 0.72), shR = onTorso(shoulderA, 0.72);
  const hpL = onTorso(-hipA, -0.85), hpR = onTorso(hipA, -0.85);
  // ---- limbs ----
  const armLen = s.armLen || 0.27;
  const arm = (side, sh) => {
    const ap = (side < 0 ? p.armL : p.armR) || {};
    const root = [sh.x, sh.y];
    let elbow, hand;
    if (ap.target) { const bend = ap.bend ?? (side < 0 ? 1 : -1); [elbow, hand] = ik2(root, ap.target, armLen, armLen, bend); }
    else {
      const a1 = (ap.sh ?? 0.18) * side, a2 = a1 + (ap.el ?? 0.15) * side; // radians outward from down
      elbow = [root[0] + Math.sin(a1) * armLen, root[1] - Math.cos(a1) * armLen];
      hand = [elbow[0] + Math.sin(a2) * armLen, elbow[1] - Math.cos(a2) * armLen];
    }
    return { root, elbow, hand, pose: ap.hand || 'dot', depth: sh.s, side, ap };
  };
  const legLen = s.legLen / 2;
  const leg = (side, hp) => {
    const lp = (side < 0 ? p.legL : p.legR) || {};
    const root = [hp.x, hp.y];
    let foot = lp.foot || [hp.x + side * 0.05, 0.03];
    if (sitting === 'chair' && !lp.foot) foot = [hp.x + side * 0.06, 0.03];
    const [knee, f] = ik2(root, foot, legLen, legLen, lp.bend ?? -side * 0.9);
    return { root, knee, foot: f, side, lp };
  };
  const A = [arm(-1, shL), arm(1, shR)];
  const Lg = [leg(-1, hpL), leg(1, hpR)];

  // far arm first
  const drawArm = a => {
    const col = s.sleeve; const w = s.armW || 0.05;
    tube(ctx, [a.root, a.elbow, a.hand], w, rgb(lit(L, col, a.depth < 0 ? 0.6 : 0.15)));
    if (s.cuff) tube(ctx, [mix(a.elbow, a.hand, 0.82), a.hand], w * 1.05, rgb(lit(L, s.cuff, 0.2)));
    drawHand(ctx, s, a, L);
    if (a.ap.holds) drawHeld(ctx, a.ap.holds, a.hand, a, L, p);
  };
  for (const a of A) if (a.depth < 0) drawArm(a);
  if (p.behindProps) p.behindProps(ctx, { headC, hip, A, Lg, L });

  // back hair / bun
  drawHairBack(ctx, s, headC, hy, L);
  // legs
  if (sitting === 'floor') drawCrossLegs(ctx, s, hip, L);
  else for (const lg of Lg) drawLeg(ctx, s, lg, L);
  // torso
  drawTorso(ctx, s, p, torsoC, chestTop, hip, yaw, lean, onTorso, L);
  // near arms
  if (p.blanket) drawBlanket(ctx, s, p.blanket, chestTop, hip, torsoW, L);
  for (const a of A) if (a.depth >= 0) drawArm(a);
  if (p.overTorso) p.overTorso(ctx, { headC, hip, A, Lg, L, onTorso });
  // head
  ctx.save();
  const hb = p.headBounce || { y: 0, sx: 1, sy: 1 };
  ctx.translate(headC[0], -(headC[1] + (hb.y || 0)));
  ctx.rotate(-(p.headRoll || 0));
  ctx.scale(hb.sx || 1, hb.sy || 1);
  drawHead(ctx, s, p, hy, L);
  ctx.restore();
  if (p.front) p.front(ctx, { headC, hip, A, Lg, L });
  ctx.restore();
  return { headC, hands: A.map(a => a.hand), hip };
}

function drawHand(ctx, s, a, L) {
  const [x, y] = a.hand, r = s.handR || 0.032; const skin = s.skin;
  const fill = rgb(lit(L, skin, 0.2));
  if (a.pose === 'open') { inked(ctx, () => { ctx.beginPath(); ctx.ellipse(x, -y, r * 1.15, r * 1.35, 0, 0, Math.PI * 2); }, fill, 0.009); strokeInk(ctx, () => { ctx.beginPath(); ctx.moveTo(x + a.side * r * 0.9, -y + r * 0.2); ctx.lineTo(x + a.side * r * 1.6, -y - r * 0.4); }, 0.012); }
  else if (a.pose === 'point') { inked(ctx, () => { ctx.beginPath(); ctx.arc(x, -y, r, 0, Math.PI * 2); }, fill, 0.009); const dir = a.ap.pointDir || [a.side, 0]; strokeInk(ctx, () => { ctx.beginPath(); ctx.moveTo(x, -y); ctx.lineTo(x + dir[0] * r * 2.4, -(y + dir[1] * r * 2.4)); }, 0.016); }
  else inked(ctx, () => { ctx.beginPath(); ctx.arc(x, -y, r, 0, Math.PI * 2); }, fill, 0.009);
}

function drawHeld(ctx, h, hand, a, L, p) {
  const [x, y] = hand;
  if (h.type === 'notes') { // a fan of banknotes
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(x, -y); ctx.rotate(-0.5 + i * 0.22 + (h.spread || 0)); inked(ctx, () => { ctx.beginPath(); ctx.rect(-0.03, -0.17, 0.06, 0.14); }, rgb(lit(L, '#8fc48a', 0.1 + i * 0.05)), 0.006); strokeInk(ctx, () => { ctx.beginPath(); ctx.arc(0, -0.1, 0.014, 0, 7); }, 0.004, '#3d6b3a'); ctx.restore(); }
  } else if (h.type === 'mug') {
    inked(ctx, () => { ctx.beginPath(); ctx.roundRect(x - 0.045, -y - 0.1, 0.09, 0.1, 0.012); }, rgb(lit(L, h.color || '#d9573f', 0.2)), 0.008);
    strokeInk(ctx, () => { ctx.beginPath(); ctx.arc(x + 0.055, -y - 0.05, 0.022, -1.3, 1.3); }, 0.012);
    if (h.steam) { ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.01; for (let i = 0; i < 2; i++) { ctx.beginPath(); const t = h.steam + i; ctx.moveTo(x - 0.015 + i * 0.03, -y - 0.11); ctx.bezierCurveTo(x - 0.04 + i * 0.03 + Math.sin(t) * 0.02, -y - 0.17, x + 0.02 + i * 0.03, -y - 0.2, x + Math.sin(t * 1.3) * 0.02 + i * 0.02, -y - 0.26); ctx.stroke(); } ctx.restore(); }
  } else if (h.type === 'pen') {
    ctx.save(); ctx.translate(x, -y); ctx.rotate(h.ang || -0.6); inked(ctx, () => { ctx.beginPath(); ctx.roundRect(-0.008, -0.14, 0.016, 0.15, 0.006); }, rgb(lit(L, '#1f4fa8', 0.2)), 0.005);
    ctx.fillStyle = '#c9a54a'; ctx.fillRect(-0.009, -0.145 - (h.click ? 0.008 : 0.016), 0.018, 0.016);
    if (h.chain) { ctx.strokeStyle = '#b8b0a0'; ctx.setLineDash([0.006, 0.006]); ctx.lineWidth = 0.004; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.03, 0.05, 0.02, 0.09); ctx.stroke(); }
    ctx.restore();
  } else if (h.type === 'napkin') { inked(ctx, () => { ctx.beginPath(); ctx.rect(x - 0.06, -y - 0.05, 0.12, 0.1); }, '#f4f0e6', 0.006); }
  else if (h.type === 'pot') { inked(ctx, () => { ctx.beginPath(); ctx.roundRect(x - 0.05, -y - 0.03, 0.1, 0.15, 0.03); }, rgb(lit(L, '#c8ccd2', 0.2)), 0.007); }
  else if (h.draw) h.draw(ctx, hand, L);
}

function drawLeg(ctx, s, lg, L) {
  const w = s.legW || 0.055;
  const ankle = mix(lg.knee, lg.foot, 0.82).map(Number);
  tube(ctx, [lg.root, lg.knee, ankle], w, rgb(lit(L, s.trousers, 0.25)));
  if (s.socks) { // striped sock between ankle and foot
    const st = s.socks; const n = 3;
    for (let i = 0; i < n; i++) { const a = mix(ankle, lg.foot, i / n), b = mix(ankle, lg.foot, (i + 1) / n); tube(ctx, [a, b], w * 0.6, rgb(lit(L, i % 2 ? st[1] : st[0], 0.2)), 0.008); }
  }
  // pill foot, pointing toward the side it faces (shoes)
  const fx = lg.foot[0], fy = lg.foot[1]; const len = s.footLen || 0.15; const dir = lg.side * 0.35 + (lg.lp.toe || 0);
  inked(ctx, () => { ctx.beginPath(); ctx.ellipse(fx + dir * len * 0.3, -(fy + 0.012), len * 0.5, 0.034, 0, 0, Math.PI * 2); }, rgb(lit(L, s.shoes, 0.3)), 0.01);
  ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(fx + dir * len * 0.3 - len * 0.18, -(fy + 0.03), len * 0.12, 0.007, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}
function drawCrossLegs(ctx, s, hip, L) {
  const w = (s.legW || 0.055) * 1.1, y = 0.07, c = rgb(lit(L, s.trousers, 0.25));
  tube(ctx, [[hip[0] - 0.14, y + 0.07], [hip[0] - 0.02, y - 0.02], [hip[0] + 0.24, y + 0.02]], w, c);
  tube(ctx, [[hip[0] + 0.14, y + 0.07], [hip[0] + 0.02, y - 0.03], [hip[0] - 0.24, y + 0.01]], w, rgb(lit(L, s.trousers, 0.1)));
  for (const sd of [-1, 1]) inked(ctx, () => { ctx.beginPath(); ctx.ellipse(hip[0] + sd * 0.29, -(y + 0.015), 0.07, 0.032, 0, 0, Math.PI * 2); }, rgb(lit(L, s.shoes, 0.3)), 0.01);
}

function drawTorso(ctx, s, p, c, top, hip, yaw, lean, onTorso, L) {
  const w = s.torso.w, h = s.torso.h, sh = s.torso.shoulder || 0.82, bottom = s.torso.bottom || 1.0;
  // bean torso: outline points round an ellipse, narrower at the shoulders, wider at the hem
  const pts = []; const N = 28;
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2; const cx = Math.cos(t), sy = Math.sin(t);
    const v = sy; const widen = v > 0 ? 1 - (1 - sh) * v * v : 1 + (bottom - 1) * v * v;
    const turnFull = 1 - 0.08 * Math.abs(Math.sin(yaw)); // slight narrowing when turned
    let x = c[0] + Math.sign(cx) * Math.pow(Math.abs(cx), 0.8) * w * 0.5 * widen * turnFull + Math.sin(lean) * v * h * 0.5;
    if (Math.sign(cx) === Math.sign(Math.sin(yaw))) x += Math.sin(yaw) * 0.02 * Math.abs(cx); // near side fuller
    pts.push([x, c[1] + Math.sign(sy) * Math.pow(Math.abs(sy), 0.85) * h * 0.5]);
  }
  const path = () => smoothPoly(ctx, pts);
  inked(ctx, path, litGrad(ctx, L, s.torso.color, c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2), 0.014);
  // clothing details clipped to the torso
  ctx.save(); path(); ctx.clip();
  if (s.torso.details) s.torso.details(ctx, { onTorso, L, lit, rgb, mix, inked, strokeInk, tube, c, w, h, yaw, p });
  rimInside(ctx, path, [c[0] - w / 2, c[1] - h / 2, c[0] + w / 2, c[1] + h / 2], L.rims);
  ctx.restore();
  if (s.torso.over) s.torso.over(ctx, { onTorso, L, lit, rgb, mix, inked, strokeInk, tube, c, w, h, yaw, p, top });
}

// ---------- head ----------
function headOutline(s) {
  const a = s.head.w / 2, b = s.head.h / 2, n = s.head.n || 2.3; const pts = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * Math.PI * 2; const c = Math.cos(t), si = Math.sin(t);
    let x = a * Math.sign(c) * Math.abs(c) ** (2 / n), y = b * Math.sign(si) * Math.abs(si) ** (2 / n);
    const v = y / b;
    if (v > 0) x *= 1 - (s.head.crown ?? 0.12) * v ** 3;              // pointed crown
    else x *= 1 + (s.head.jaw ?? 0.06) * (1 - (v + 0.5) ** 2 * 4) * (v > -0.9 ? 1 : 0) - (s.head.chin ?? 0.18) * Math.max(0, -v - 0.55) ** 1.5; // fuller jaw, chin taper
    pts.push([x, y]);
  }
  return pts;
}
function drawHairBack(ctx, s, headC, yaw, L) {
  if (!s.hair) return; const hr = s.hair; const a = s.head.w / 2, b = s.head.h / 2;
  if (hr.bun) { const bx = headC[0] - Math.sin(yaw) * a * 0.55, by = headC[1] + b * 0.78; inked(ctx, () => { ctx.beginPath(); ctx.arc(bx, -by, hr.bun, 0, Math.PI * 2); }, litGrad(ctx, L, hr.color, bx - hr.bun, by - hr.bun, bx + hr.bun, by + hr.bun), 0.011); strokeInk(ctx, () => { ctx.beginPath(); ctx.arc(bx, -by, hr.bun * 0.55, 0.4, 2.6); }, 0.006, rgb(mix(hr.color, '#000000', 0.35))); }
  if (hr.back) { inked(ctx, () => { ctx.beginPath(); ctx.ellipse(headC[0] - Math.sin(yaw) * a * 0.2, -(headC[1] - b * 0.1), a * 1.08, b * hr.back, 0, 0, Math.PI * 2); }, rgb(lit(L, hr.color, 0.4)), 0.011); }
}
function drawHead(ctx, s, p, yaw, L) {
  const a = s.head.w / 2, b = s.head.h / 2; const out = headOutline(s);
  const path = () => smoothPoly(ctx, out);
  const pitch = p.headPitch || 0;
  // feature placement on the head ball: theta round the head (0 = front), v up/down (-1..1)
  const F = (th, v) => { const k = th + yaw; const vv = v + pitch * 0.5; return { x: a * 0.93 * Math.sin(k) * Math.sqrt(Math.max(0, 1 - (vv * 0.75) ** 2)), y: b * vv, s: Math.cos(k), vis: Math.cos(k) > 0.05 }; };
  // ears (behind the head fill)
  for (const sd of [-1, 1]) { const e = F(sd * 1.5, 0.02); if (Math.cos(sd * 1.5 + yaw) > -0.55) { const ex = e.x + sd * 0.01; inked(ctx, () => { ctx.beginPath(); ctx.ellipse(ex, -e.y, (s.ear || 0.05) * (0.7 + 0.3 * Math.abs(Math.sin(sd * 1.5 + yaw))), (s.ear || 0.05) * 1.25, 0, 0, Math.PI * 2); }, rgb(lit(L, s.skin, 0.35)), 0.011); } }
  // head fill: ball shading (bright middle, soft fall-off to edges and chin), moves with the light
  const lx = -L.dir[0] * -a * 0.32, ly = -L.dir[1] * b * 0.28;
  const g = ctx.createRadialGradient(lx, -ly - b * 0.05, a * 0.12, 0, -b * 0.05, Math.max(a, b) * 1.12);
  const skin = s.skin; const skinT = L.tint ? mix(skin, mul(skin, L.tint), Math.min(0.2, L.tintAmt)) : hex(skin);
  g.addColorStop(0, rgb(mix(skinT, '#ffffff', 0.25))); g.addColorStop(0.5, rgb(skinT)); g.addColorStop(0.82, rgb(mix(skinT, mul(skinT, L.shade), 0.22))); g.addColorStop(1, rgb(mix(skinT, mul(skinT, L.shade), 0.42)));
  inked(ctx, path, g, 0.016);
  ctx.save(); path(); ctx.clip();
  // chin shade
  const cg = ctx.createLinearGradient(0, b * 0.35, 0, b); cg.addColorStop(0, 'rgba(97,114,160,0)'); cg.addColorStop(1, 'rgba(97,114,160,0.22)'); ctx.fillStyle = cg; ctx.fillRect(-a, b * 0.35, 2 * a, b);
  const e = blendExpr(p.expr || { neutral: 1 });
  if (p.viseme && VIS[p.viseme]) Object.assign(e, VIS[p.viseme]);
  if (p.mouth) Object.assign(e, p.mouth);
  // marks
  if (s.freckles) { ctx.fillStyle = 'rgba(190,110,60,0.55)'; s.freckles.forEach(([th, v, r]) => { const f = F(th, v); if (f.vis) { ctx.beginPath(); ctx.ellipse(f.x, -f.y, r * f.s, r, 0, 0, 7); ctx.fill(); } }); }
  if (s.mole) { const f = F(s.mole[0], s.mole[1]); if (f.vis) { ctx.fillStyle = '#5a3a2a'; ctx.beginPath(); ctx.ellipse(f.x, -f.y, 0.008 * f.s, 0.008, 0, 0, 7); ctx.fill(); } }
  if (e.blush > 0.05 || p.blush) { const bl = Math.max(e.blush, p.blush || 0); for (const sd of [-1, 1]) { const f = F(sd * 0.55, -0.22); if (f.vis) { const rg = ctx.createRadialGradient(f.x, -f.y, 0, f.x, -f.y, a * 0.22); rg.addColorStop(0, `rgba(240,110,110,${0.45 * bl})`); rg.addColorStop(1, 'rgba(240,110,110,0)'); ctx.fillStyle = rg; ctx.fillRect(f.x - a * 0.3, -f.y - a * 0.3, a * 0.6, a * 0.6); } } }
  // eyes
  const es = s.eyes; const blink = p.blink || 0; const browList = [];
  for (const sd of [-1, 1]) {
    const f = F(sd * es.spacing, es.v); if (!f.vis) continue;
    const asym = (e.asym || 0) * (sd > 0 ? 1 : -0.4);
    const open = Math.max(0, (e.open - (sd > 0 ? asym * 0.35 : 0)) * (1 - blink));
    const rx = es.size * Math.max(0.15, f.s), ry = es.size * 1.25 * Math.min(1.25, open);
    if (open < 0.12) { strokeInk(ctx, () => { ctx.beginPath(); ctx.moveTo(f.x - rx, -f.y); ctx.quadraticCurveTo(f.x, -f.y + es.size * (e.smile > 0.5 ? -0.5 : 0.35), f.x + rx, -f.y); }, 0.011); }
    else {
      inked(ctx, () => { ctx.beginPath(); ctx.ellipse(f.x, -f.y, rx, Math.max(ry, 0.004), 0, 0, Math.PI * 2); }, '#fbfbf8', 0.009);
      const look = p.look || [0, 0];
      const px = f.x + (look[0] * 0.55 + Math.sin(yaw) * 0.25) * rx, py = f.y + look[1] * 0.4 * ry;
      ctx.save(); ctx.beginPath(); ctx.ellipse(f.x, -f.y, rx, Math.max(ry, 0.004), 0, 0, 7); ctx.clip();
      ctx.fillStyle = es.iris || INK; ctx.beginPath(); ctx.ellipse(px, -py, es.size * 0.55 * e.pupil * Math.max(0.3, f.s), es.size * 0.62 * e.pupil, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px - es.size * 0.18, -py - es.size * 0.22, es.size * 0.16, 0, 7); ctx.fill();
      // upper lid (heavy lids / squint) in skin colour
      const lid = Math.max(0, 1 - open) * 0.9 + (es.lids || 0);
      if (lid > 0.02) { ctx.fillStyle = rgb(mix(skinT, mul(skinT, L.shade), 0.15)); ctx.fillRect(f.x - rx * 1.2, -f.y - ry * 1.3, rx * 2.4, ry * (0.3 + lid * 1.3)); strokeInk(ctx, () => { ctx.beginPath(); ctx.moveTo(f.x - rx, -f.y - ry * 1.3 + ry * (0.3 + lid * 1.3)); ctx.lineTo(f.x + rx, -f.y - ry * 1.3 + ry * (0.3 + lid * 1.3)); }, 0.01); }
      ctx.restore();
      if (es.bags) strokeInk(ctx, () => { ctx.beginPath(); ctx.arc(f.x, -f.y + ry * 0.4, rx * 0.9, 0.4, Math.PI - 0.4); }, 0.005, 'rgba(90,60,70,0.6)');
    }
    // brows: filled wedges, thick at one end and sharp at the other; angle carries emotion
    const bw = s.brows; const raiseIn = e.browIn + (sd > 0 ? asym * 0.6 : -asym * 0.3), raiseOut = e.browOut + (sd > 0 ? asym * 0.4 : 0);
    const by = es.v + es.size * 1.9 / b + (bw.v || 0);
    const inP = F(sd * (es.spacing - 0.17), by + raiseIn * 0.13), outP = F(sd * (es.spacing + 0.22), by + raiseOut * 0.13);
    if (inP.vis || outP.vis) browList.push({ inP, outP, bw });
    if (false) {
      const th = bw.thick; ctx.save(); ctx.fillStyle = bw.color; ctx.strokeStyle = INK; ctx.lineWidth = 0.004;
      ctx.beginPath(); ctx.moveTo(inP.x, -inP.y - th * 0.5); ctx.quadraticCurveTo((inP.x + outP.x) / 2, -((inP.y + outP.y) / 2) - th * (bw.arch || 0.6) - 0.006, outP.x, -outP.y); ctx.quadraticCurveTo((inP.x + outP.x) / 2, -((inP.y + outP.y) / 2) + th * 0.2, inP.x, -inP.y + th * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
  // nose
  const n = F(0, s.nose.v ?? -0.05);
  if (s.nose.type !== 'none' && n.s > -0.2) {
    const nx = n.x + Math.sin(yaw) * s.nose.size * 0.6, ny = n.y;
    if (s.nose.type === 'button') inked(ctx, () => { ctx.beginPath(); ctx.ellipse(nx, -ny, s.nose.size * (0.75 + 0.25 * Math.abs(Math.sin(yaw))), s.nose.size * 0.8, 0, 0, 7); }, rgb(lit(L, s.nose.color || s.skin, 0.25)), 0.008);
    else if (s.nose.type === 'long') { inked(ctx, () => { ctx.beginPath(); ctx.moveTo(nx - 0.01, -ny - s.nose.size); ctx.quadraticCurveTo(nx + Math.sin(yaw) * s.nose.size * 1.4 + 0.02, -ny + s.nose.size * 0.2, nx - 0.012, -ny + s.nose.size * 0.55); ctx.closePath(); }, rgb(lit(L, s.skin, 0.3)), 0.008); }
    else strokeInk(ctx, () => { ctx.beginPath(); ctx.arc(nx, -ny, s.nose.size * 0.5, 0.3, 2.4); }, 0.009);
  }
  // facial hair (moustache moves with the mouth)
  const m = F(0, s.mouthV ?? -0.38);
  if (s.moustache && m.s > 0) { const mw = s.moustache.w * (0.4 + 0.6 * m.s); ctx.save(); ctx.fillStyle = s.moustache.color; ctx.strokeStyle = INK; ctx.lineWidth = 0.004; ctx.beginPath(); ctx.moveTo(m.x - mw, -m.y - 0.02 - e.smile * 0.01); ctx.quadraticCurveTo(m.x, -m.y - 0.05, m.x + mw, -m.y - 0.02 - e.smile * 0.01); ctx.quadraticCurveTo(m.x, -m.y - 0.035 + s.moustache.thick, m.x - mw, -m.y - 0.02 - e.smile * 0.01); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // mouth: line, or open with plum interior, teeth band and tongue
  if (m.s > 0.05) {
    const mw = (s.mouthW || 0.08) * e.mWide * (0.35 + 0.65 * m.s), smile = e.smile * 0.03, op = e.mOpen * 0.075, smirk = (e.smirk || 0) * 0.02;
    const L0 = [m.x - mw, m.y + smile - smirk], R0 = [m.x + mw, m.y + smile + smirk];
    if (op < 0.006) strokeInk(ctx, () => { ctx.beginPath(); ctx.moveTo(L0[0], -L0[1]); ctx.quadraticCurveTo(m.x, -(m.y - smile * 1.2), R0[0], -R0[1]); }, 0.012);
    else {
      const mp = () => { ctx.beginPath(); ctx.moveTo(L0[0], -L0[1]); ctx.quadraticCurveTo(m.x, -(m.y - smile * 0.9 + op * 0.25), R0[0], -R0[1]); ctx.quadraticCurveTo(m.x, -(m.y - smile * 1.2 - op * 1.6), L0[0], -L0[1]); ctx.closePath(); };
      inked(ctx, mp, '#5e1f2b', 0.01);
      ctx.save(); mp(); ctx.clip();
      if (e.teeth > 0.1) { ctx.fillStyle = '#fbf7ee'; ctx.fillRect(m.x - mw, -(m.y - smile + op * 0.25) - 0.004, mw * 2, 0.022 * e.teeth + 0.004); ctx.strokeStyle = 'rgba(42,28,20,0.5)'; ctx.lineWidth = 0.002; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(m.x + i * mw * 0.3, -(m.y - smile + op * 0.25)); ctx.lineTo(m.x + i * mw * 0.3, -(m.y - smile + op * 0.25) + 0.016 * e.teeth); ctx.stroke(); } }
      if (e.fv) { ctx.fillStyle = '#fbf7ee'; ctx.fillRect(m.x - mw * 0.6, -(m.y) - 0.01, mw * 1.2, 0.012); }
      if (e.tongue > 0.1) { ctx.fillStyle = '#e0626a'; ctx.beginPath(); ctx.ellipse(m.x + (e.tip ? 0 : mw * 0.1), -(m.y - smile * 1.2 - op * 1.5) - (e.tip ? op * 0.8 : 0), mw * 0.55, op * 0.55 * e.tongue + 0.004, 0, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  }
  rimInside(ctx, path, [-a, -b, a, b], L.rims);
  ctx.restore();
  if (s.beard) s.beard(ctx, { F, a, b, yaw, L, e });
  // hair cap (front): thin cap on the top 30-45 % following the head outline; shaped fringe
  if (s.hair && !s.hair.bald) { // turned away: the hair cap grows down to the nape (back of the head)
    const cy = Math.cos(yaw); let hs = s;
    if (cy < 0.25) { const k = Math.max(0, Math.min(1, (0.25 - cy) / 0.95)); hs = { ...s, hair: { ...s.hair, cover: s.hair.cover + (0.8 - s.hair.cover) * k, style: k > 0.4 ? 'pulled' : s.hair.style } }; }
    drawHairFront(ctx, hs, out, F, yaw, L, a, b);
  }
  if (s.hair && s.hair.bald) { ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-a * 0.25, -b * 0.78, a * 0.18, b * 0.06, -0.3, 0, 7); ctx.fill(); ctx.restore(); }
  if (s.glasses) drawGlasses(ctx, s, F, yaw, L, es, e, p);
  for (const { inP, outP, bw } of browList) { // filled wedge brows: thick inner end, sharp outer end
    const th = bw.thick; ctx.save(); ctx.fillStyle = bw.color; ctx.strokeStyle = INK; ctx.lineWidth = 0.004; ctx.lineJoin = 'round';
    const mx = (inP.x + outP.x) / 2, my = (inP.y + outP.y) / 2;
    ctx.beginPath(); ctx.moveTo(inP.x, -inP.y - th * 0.55); ctx.quadraticCurveTo(mx, -my - th * (bw.arch || 0.6) - 0.008, outP.x, -outP.y); ctx.quadraticCurveTo(mx, -my + th * 0.15, inP.x, -inP.y + th * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (s.hat) s.hat(ctx, { a, b, yaw, L, lit, rgb, inked, strokeInk, p });
  if (s.headExtra) s.headExtra(ctx, { F, a, b, yaw, L, p, e });
  // emotion extras: sweat drop
  if (p.sweat) { const t = p.sweat; const sx = a * 0.85, sy = b * (0.35 - t * 0.5); inked(ctx, () => { ctx.beginPath(); ctx.moveTo(sx, -sy - 0.04); ctx.quadraticCurveTo(sx + 0.03, -sy + 0.005, sx, -sy + 0.012); ctx.quadraticCurveTo(sx - 0.03, -sy + 0.005, sx, -sy - 0.04); }, '#9fd3f5', 0.006); }
}
function drawHairFront(ctx, s, out, F, yaw, L, a, b) {
  const hr = s.hair; const cover = hr.cover ?? 0.32; const yLine = b * (1 - cover * 2);
  const part = F(hr.part || 0, 0.6); const style = hr.style || 'fringe';
  const sh = Math.sin(yaw) * a * 0.12; // hairline drifts toward the turn
  const hl = x => {
    const u = (x - sh) / a; let y = yLine + 0.18 * b * u * u; // higher at the temples
    if (style === 'fringe') { const k = hr.points || 5; const ph = ((u + 1) / 2) * k; const tri = 1 - Math.abs((ph % 1) * 2 - 1); y -= (hr.pointDepth ?? 0.05) * tri * (1 - 0.5 * u * u); y -= (hr.swoop || 0) * 0.03 * (u - (part.x / a)); }
    else if (style === 'swept') { y -= (hr.swoop || 1) * 0.06 * b * (1 + u) * (1 + u) * 0.5 - 0.04 * b; }
    else if (style === 'pulled') { y += 0.06 * b - 0.07 * b * Math.exp(-(((x - part.x) / (0.25 * a)) ** 2)); }
    return y;
  };
  // dense outline, expanded a little (thin close-fitting cap)
  const N = 120, ring = []; for (let i = 0; i < N; i++) { const q = out[Math.floor(i / N * out.length)], q2 = out[(Math.floor(i / N * out.length) + 1) % out.length]; const f = (i / N * out.length) % 1; ring.push([(q[0] + (q2[0] - q[0]) * f) * 1.035, (q[1] + (q2[1] - q[1]) * f) * 1.03 + 0.005]); }
  const above = ring.map(([x, y], i) => ({ x, y, i, up: y > hl(x) })).filter(q => q.up && q.y > 0);
  if (above.length < 3) return;
  const xs = above.map(q => q.x); const xr = Math.max(...xs), xl = Math.min(...xs);
  const arc = above.sort((p, q) => Math.atan2(p.y, p.x) - Math.atan2(q.y, q.x)); // right -> top -> left
  const path = () => { ctx.beginPath(); arc.forEach((q, i) => (i ? ctx.lineTo(q.x, -q.y) : ctx.moveTo(q.x, -q.y))); for (let i = 0; i <= 40; i++) { const x = xl + (xr - xl) * i / 40; ctx.lineTo(x, -hl(x)); } ctx.closePath(); };
  inked(ctx, path, litGrad(ctx, L, hr.color, -a, yLine, a, b), 0.012);
  ctx.save(); path(); ctx.clip();
  const dark = rgb(mix(hr.color, '#000000', 0.38));
  const n = hr.strands ?? 3;
  for (let i = 0; i < n; i++) { const tx = xl + (xr - xl) * (i + 0.5) / n; strokeInk(ctx, () => { ctx.beginPath(); ctx.moveTo(part.x, -b * 1.0); ctx.quadraticCurveTo((part.x + tx) / 2 + 0.02, -b * 0.8, tx, -(hl(tx) + 0.02)); }, 0.006, dark); }
  ctx.globalAlpha = 0.2; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.022; ctx.beginPath(); ctx.arc(-a * 0.1 + sh, -b * 0.15, b * 0.78, -2.35, -1.75); ctx.stroke();
  ctx.restore();
  if (hr.tufts) for (const sd of [-1, 1]) { const f = F(sd * 1.3, 0.22); if (Math.cos(sd * 1.3 + yaw) > -0.2) inked(ctx, () => { ctx.beginPath(); ctx.moveTo(f.x - sd * 0.005, -f.y - 0.035); ctx.lineTo(f.x + sd * 0.04, -f.y + 0.0); ctx.lineTo(f.x + sd * 0.008, -f.y + 0.022); ctx.lineTo(f.x + sd * 0.032, -f.y + 0.05); ctx.lineTo(f.x - sd * 0.012, -f.y + 0.04); ctx.closePath(); }, rgb(lit(L, hr.color, 0.3)), 0.008); }
}
function drawGlasses(ctx, s, F, yaw, L, es, e, p) {
  const g = s.glasses; const slide = (p.glassesSlide || 0);
  const pts = [-1, 1].map(sd => ({ sd, f: F(sd * es.spacing, es.v - slide * 0.12 + (g.low ? -0.1 : 0)) }));
  ctx.save(); ctx.lineCap = 'round';
  for (const { sd, f } of pts) {
    if (!f.vis) continue; const r = g.r || es.size * 1.9; const rx = r * Math.max(0.2, f.s);
    // lens tint and glint
    ctx.fillStyle = 'rgba(200,225,240,0.18)'; ctx.beginPath(); if (g.half) { ctx.moveTo(f.x - rx, -f.y + r * 0.1); ctx.lineTo(f.x + rx, -f.y + r * 0.1); ctx.ellipse(f.x, -f.y + r * 0.1, rx, r * 0.75, 0, 0, Math.PI); ctx.closePath(); } else ctx.ellipse(f.x, -f.y, rx, r, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = g.w + 0.007; ctx.stroke();
    ctx.strokeStyle = g.color; ctx.lineWidth = g.w; ctx.stroke();
    if (g.mottle) { ctx.strokeStyle = g.mottle; ctx.lineWidth = g.w * 0.4; ctx.setLineDash([0.01, 0.014]); ctx.stroke(); ctx.setLineDash([]); }
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.006; ctx.beginPath(); ctx.arc(f.x - rx * 0.2, -f.y - r * 0.15, r * 0.6, 3.6, 4.3); ctx.stroke();
  }
  const [l, r] = pts; if (l.f.vis && r.f.vis) { const rr = g.r || es.size * 1.9; ctx.strokeStyle = INK; ctx.lineWidth = g.w * 0.9; ctx.beginPath(); ctx.moveTo(l.f.x + rr * l.f.s, -l.f.y); ctx.quadraticCurveTo((l.f.x + r.f.x) / 2, -l.f.y - 0.012, r.f.x - rr * r.f.s, -r.f.y); ctx.stroke(); }
  ctx.restore();
  if (g.chain) { // bead chain: from each lens end back toward the ear, then it goes behind the head
    ctx.save(); ctx.fillStyle = g.chain; ctx.strokeStyle = INK; ctx.lineWidth = 0.002;
    for (const { sd, f } of pts) { if (!f.vis) continue; const ear = F(sd * 1.42, -0.12); const sx = f.x + sd * (g.r || 0.05) * f.s, sy = f.y - 0.01;
      for (let i = 0; i < 9; i++) { const t = i / 8; const x = sx + (ear.x - sx) * t, y = sy + (ear.y - sy) * t - 0.03 * Math.sin(t * Math.PI); ctx.beginPath(); ctx.arc(x, -y, 0.0065, 0, 7); ctx.fill(); ctx.stroke(); } }
    ctx.restore();
  }
}

// knitted blanket draped over the shoulders; k<1 = still floating down (light thing: floaty, rocking)
function drawBlanket(ctx, s, k, top, hip, w, L) {
  const e = 1 - (1 - Math.min(1, k)) ** 2; const lift = (1 - e) * 0.9, rock = Math.sin(k * 9) * 0.25 * (1 - e);
  ctx.save(); ctx.translate(top[0], -(top[1] + lift)); ctx.rotate(rock);
  const W2 = w * 0.95, Hh = (top[1] - hip[1]) * 1.05;
  const path = () => { ctx.beginPath(); ctx.moveTo(-W2 * 0.55, 0.02); ctx.quadraticCurveTo(0, -0.06 - 0.05 * (1 - e), W2 * 0.55, 0.02); ctx.lineTo(W2 * 0.78, Hh * 0.9); ctx.quadraticCurveTo(W2 * 0.4, Hh * 1.02, W2 * 0.22, Hh * 0.95); ctx.lineTo(W2 * 0.12, 0.12); ctx.lineTo(-W2 * 0.12, 0.12); ctx.lineTo(-W2 * 0.22, Hh * 0.95); ctx.quadraticCurveTo(-W2 * 0.4, Hh * 1.02, -W2 * 0.78, Hh * 0.9); ctx.closePath(); };
  inked(ctx, path, rgb(lit(L, '#c8443a', 0.2)), 0.012);
  ctx.save(); path(); ctx.clip();
  for (let i = 0; i < 6; i++) { const y = 0.08 + i * Hh * 0.16; ctx.fillStyle = rgb(lit(L, i % 2 ? '#f2e6c8' : '#e8b33c', 0.15)); ctx.fillRect(-W2, y, W2 * 2, Hh * 0.05); ctx.strokeStyle = 'rgba(80,20,15,0.35)'; ctx.lineWidth = 0.006; ctx.beginPath(); for (let x = -W2; x < W2; x += 0.04) { ctx.lineTo(x, y + Hh * 0.1); ctx.lineTo(x + 0.02, y + Hh * 0.12); } ctx.stroke(); }
  ctx.restore(); ctx.restore();
}
