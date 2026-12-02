// The cast of "The Man Who Paid to Get Arrested" — new designs for this video only.
import { INK } from './chars.js';

// helpers for clothing details on the torso cylinder (onTorso(a, v) -> {x, y, s, vis})
function buttons(ctx, k, a, vs, colors, r = 0.016) {
  vs.forEach((v, i) => { const q = k.onTorso(a, v); if (!q.vis) return; k.inked(ctx, () => { ctx.beginPath(); ctx.ellipse(q.x, -q.y, r * q.s, r, 0, 0, 7); }, k.rgb(k.lit(k.L, colors[i % colors.length], 0.1)), 0.005); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(q.x - r * 0.3 * q.s, -q.y - r * 0.3, r * 0.3, 0, 7); ctx.fill(); });
}
function vline(ctx, k, a, v0, v1, w, color, wave = 0, n = 16) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); let started = false;
  for (let i = 0; i <= n; i++) { const v = v0 + (v1 - v0) * i / n; const q = k.onTorso(a + Math.sin(i * 1.7) * wave, v); if (!q.vis) { started = false; continue; } if (!started) { ctx.moveTo(q.x, -q.y); started = true; } else ctx.lineTo(q.x, -q.y); }
  ctx.stroke(); ctx.restore();
}
function band(ctx, k, v, h, color, a0 = -1.6, a1 = 1.6) { // a horizontal band (belt, hem) around the visible torso
  ctx.save(); ctx.fillStyle = k.rgb(k.lit(k.L, color, 0.2)); ctx.strokeStyle = INK; ctx.lineWidth = 0.006; ctx.beginPath();
  const pts = []; for (let i = 0; i <= 20; i++) { const a = a0 + (a1 - a0) * i / 20; const q = k.onTorso(a, v); pts.push(q); }
  pts.forEach((q, i) => (i ? ctx.lineTo(q.x, -q.y) : ctx.moveTo(q.x, -q.y))); [...pts].reverse().forEach(q => ctx.lineTo(q.x, -(q.y - h))); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}

// NED — "a gentle, broke, over-earnest tenant who thinks he has found a clever loophole."
export const NED = {
  name: 'Ned', height: 1.82, stoop: 0.12, legLen: 0.66, armLen: 0.29, armW: 0.055, legW: 0.05,
  skin: '#fbf3ea', head: { w: 0.47, h: 0.5, crown: 0.16, jaw: 0.04, chin: 0.22, n: 2.25 },
  hair: { color: '#c8642a', cover: 0.3, style: 'fringe', points: 6, pointDepth: 0.035, part: -0.35, swoop: 0.4, strands: 3 },
  eyes: { size: 0.036, spacing: 0.36, v: 0.02, iris: '#2a1c14' },
  brows: { thick: 0.024, color: '#b5541f', arch: 0.8, v: 0.1 },
  nose: { type: 'button', size: 0.02, v: -0.1, color: '#f6dccb' },
  mouthW: 0.095, mouthV: -0.42, ear: 0.048,
  freckles: [[-0.45, -0.12, 0.006], [-0.55, -0.18, 0.005], [-0.35, -0.2, 0.005], [0.42, -0.13, 0.006], [0.52, -0.2, 0.005], [0.33, -0.19, 0.0045]],
  glasses: { r: 0.062, w: 0.012, color: '#7a4521', mottle: '#3d200f' },
  sleeve: '#d9a42e', cuff: '#c48f22', trousers: '#7b5536', socks: ['#d8323a', '#f6f1e4'], shoes: '#5a3a24', footLen: 0.15,
  torso: { w: 0.4, h: 0.6, shoulder: 0.74, bottom: 1.08, color: '#dcaa33',
    details(ctx, k) {
      // pale blue shirt showing between the cardigan fronts, teal bow tie at the collar
      ctx.save(); ctx.fillStyle = k.rgb(k.lit(k.L, '#bcd6ea', 0.1)); ctx.beginPath(); const tl = k.onTorso(-0.2, 1.05), tr = k.onTorso(0.2, 1.05), bl = k.onTorso(-0.05, 0.1), br = k.onTorso(0.05, 0.1);
      ctx.moveTo(tl.x, -tl.y); ctx.lineTo(tr.x, -tr.y); ctx.lineTo(br.x, -br.y); ctx.lineTo(bl.x, -bl.y); ctx.closePath(); ctx.fill(); ctx.restore();
      vline(ctx, k, -0.12, 0.05, 1.05, 0.008, INK); vline(ctx, k, 0.12, 0.05, 1.05, 0.008, INK);
      // cable-knit: twisted cables down each front
      for (const a of [-0.6, 0.6, -1.0, 1.0]) vline(ctx, k, a, -0.95, 0.85, 0.006, 'rgba(120,80,10,0.45)', 0.05, 24);
      // mismatched buttons: wood, red, blue, wood
      buttons(ctx, k, 0.15, [0.0, -0.3, -0.58, -0.82], ['#8a5a2b', '#c8323a', '#2f6db5', '#e8d9b0']);
      // ribbed hem
      band(ctx, k, -0.86, 0.06, '#c89526');
      // pocket with a pencil stub
      const q = k.onTorso(-0.65, -0.55); if (q.vis) { k.inked(ctx, () => { ctx.beginPath(); ctx.rect(q.x - 0.045 * q.s, -q.y - 0.04, 0.09 * q.s, 0.08); }, k.rgb(k.lit(k.L, '#c89526', 0.25)), 0.006); }
      const bt = k.onTorso(0, 1.0); if (bt.vis) { // bow tie
        k.inked(ctx, () => { ctx.beginPath(); ctx.moveTo(bt.x, -bt.y); ctx.lineTo(bt.x - 0.05 * bt.s, -bt.y - 0.03); ctx.lineTo(bt.x - 0.05 * bt.s, -bt.y + 0.03); ctx.closePath(); ctx.moveTo(bt.x, -bt.y); ctx.lineTo(bt.x + 0.05 * bt.s, -bt.y - 0.03); ctx.lineTo(bt.x + 0.05 * bt.s, -bt.y + 0.03); ctx.closePath(); }, k.rgb(k.lit(k.L, '#1f8f8a', 0.1)), 0.006);
        k.inked(ctx, () => { ctx.beginPath(); ctx.ellipse(bt.x, -bt.y, 0.014 * bt.s, 0.016, 0, 0, 7); }, k.rgb(k.lit(k.L, '#18706c', 0.1)), 0.005);
      }
      // elbow-patch hint on the far side seam
      const pt = k.onTorso(1.3, -0.2); if (pt.vis) { k.inked(ctx, () => { ctx.beginPath(); ctx.ellipse(pt.x, -pt.y, 0.03 * pt.s, 0.045, 0, 0, 7); }, k.rgb(k.lit(k.L, '#8b5a2b', 0.3)), 0.005); }
    } },
};

// SERGEANT MARLOW — "a weary, kind-hearted desk sergeant near retirement, strict on the outside."
export const MARLOW = {
  name: 'Marlow', height: 1.62, stoop: 0.02, legLen: 0.5, armLen: 0.25, armW: 0.065, legW: 0.065,
  skin: '#fbf1e8', head: { w: 0.58, h: 0.54, crown: 0.08, jaw: 0.1, chin: 0.12, n: 2.4 },
  hair: { color: '#a3a8ae', cover: 0.27, style: 'pulled', part: 0, strands: 4, bun: 0.09 },
  eyes: { size: 0.034, spacing: 0.3, v: 0.03, lids: 0.12, bags: true },
  brows: { thick: 0.028, color: '#7d838a', arch: 0.4, v: 0.04 },
  nose: { type: 'button', size: 0.028, v: -0.1, color: '#f4b8a8' },
  mouthW: 0.1, mouthV: -0.45, ear: 0.05, mole: [0.55, -0.3],
  glasses: { r: 0.06, w: 0.01, color: '#b02a3a', half: true, low: true },
  sleeve: '#26365c', cuff: '#1d2a48', trousers: '#1f2c4a', shoes: '#1b1a1f', footLen: 0.15,
  torso: { w: 0.5, h: 0.56, shoulder: 0.86, bottom: 1.12, color: '#2b3d66',
    details(ctx, k) {
      // two rows of brass buttons, piped placket
      vline(ctx, k, 0, -0.75, 1.0, 0.006, 'rgba(160,170,190,0.6)');
      buttons(ctx, k, -0.26, [0.62, 0.28, -0.06, -0.4], ['#d9b44a'], 0.018); buttons(ctx, k, 0.26, [0.62, 0.28, -0.06, -0.4], ['#d9b44a'], 0.018);
      // belt with a brass buckle
      band(ctx, k, -0.6, 0.07, '#18181c');
      const bk = k.onTorso(0, -0.64); if (bk.vis) k.inked(ctx, () => { ctx.beginPath(); ctx.rect(bk.x - 0.035 * bk.s, -bk.y - 0.03, 0.07 * bk.s, 0.06); }, k.rgb(k.lit(k.L, '#d9b44a', 0)), 0.006);
      // silver badge on her left chest, radio on the right
      const bd = k.onTorso(0.62, 0.45); if (bd.vis) { k.inked(ctx, () => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.022 : 0.045; const t = i / 10 * Math.PI * 2 - Math.PI / 2; ctx.lineTo(bd.x + Math.cos(t) * r * bd.s, -bd.y + Math.sin(t) * r); } ctx.closePath(); }, k.rgb(k.lit(k.L, '#d6dbe2', 0)), 0.005); }
      const rd = k.onTorso(-0.6, 0.48); if (rd.vis) { k.inked(ctx, () => { ctx.beginPath(); ctx.roundRect(rd.x - 0.035 * rd.s, -rd.y - 0.05, 0.07 * rd.s, 0.1, 0.01); }, k.rgb(k.lit(k.L, '#2a2a2e', 0.2)), 0.006); k.strokeInk(ctx, () => { ctx.beginPath(); ctx.moveTo(rd.x + 0.02 * rd.s, -rd.y - 0.05); ctx.lineTo(rd.x + 0.022 * rd.s, -rd.y - 0.12); }, 0.008); ctx.fillStyle = '#4ad66a'; ctx.beginPath(); ctx.arc(rd.x - 0.012 * rd.s, -rd.y - 0.03, 0.006, 0, 7); ctx.fill(); }
      // breast pockets with flaps
      for (const a of [-0.6, 0.62]) { const q = k.onTorso(a, 0.2); if (q.vis) k.strokeInk(ctx, () => { ctx.beginPath(); ctx.moveTo(q.x - 0.05 * q.s, -q.y); ctx.lineTo(q.x + 0.05 * q.s, -q.y); ctx.lineTo(q.x, -q.y + 0.03); ctx.closePath(); }, 0.005); }
    },
    over(ctx, k) { // epaulettes with silver piping on the shoulders
      for (const a of [-1.05, 1.05]) { const q = k.onTorso(a, 0.95); if (Math.cos(a + k.yaw) < -0.3) continue; k.inked(ctx, () => { ctx.beginPath(); ctx.roundRect(q.x - 0.06, -q.y - 0.02, 0.12, 0.035, 0.012); }, k.rgb(k.lit(k.L, '#1d2a48', 0.1)), 0.006); k.strokeInk(ctx, () => { ctx.beginPath(); ctx.moveTo(q.x - 0.05, -q.y - 0.003); ctx.lineTo(q.x + 0.05, -q.y - 0.003); }, 0.004, '#c9ced6'); }
    } },
};

// MR CRIMP — "a smug, greedy landlord who raises the rent with a smile."
export const CRIMP = {
  name: 'Crimp', height: 1.86, stoop: -0.04, legLen: 0.7, armLen: 0.3, armW: 0.05, legW: 0.05,
  skin: '#fbf4ef', head: { w: 0.44, h: 0.56, crown: 0.05, jaw: -0.02, chin: 0.32, n: 2.2 },
  hair: { color: '#1c1a22', cover: 0.3, style: 'swept', part: -0.5, swoop: 1.0, strands: 5 },
  eyes: { size: 0.032, spacing: 0.3, v: 0.06, lids: 0.3 },
  brows: { thick: 0.012, color: '#1c1a22', arch: 1.2, v: 0.03 },
  nose: { type: 'long', size: 0.045, v: -0.04 },
  mouthW: 0.09, mouthV: -0.45, ear: 0.045,
  moustache: { w: 0.07, thick: 0.004, color: '#1c1a22' },
  sleeve: '#5b2a6e', cuff: '#f2ede2', trousers: '#4a2259', shoes: '#141216', footLen: 0.17,
  torso: { w: 0.36, h: 0.64, shoulder: 0.95, bottom: 0.9, color: '#6a2f80',
    details(ctx, k) {
      // shiny satin streak, lapels over a white shirt and a gold tie
      ctx.save(); ctx.fillStyle = k.rgb(k.lit(k.L, '#f4f0e6', 0.1)); ctx.beginPath(); const a = k.onTorso(-0.3, 1.05), b = k.onTorso(0.3, 1.05), c = k.onTorso(0, 0.1); ctx.moveTo(a.x, -a.y); ctx.lineTo(b.x, -b.y); ctx.lineTo(c.x, -c.y); ctx.closePath(); ctx.fill(); ctx.restore();
      const t1 = k.onTorso(0, 0.95), t2 = k.onTorso(0, 0.25); if (t1.vis) k.inked(ctx, () => { ctx.beginPath(); ctx.moveTo(t1.x - 0.018, -t1.y); ctx.lineTo(t1.x + 0.018, -t1.y); ctx.lineTo(t2.x + 0.024, -t2.y); ctx.lineTo(t2.x, -t2.y + 0.04); ctx.lineTo(t2.x - 0.024, -t2.y); ctx.closePath(); }, k.rgb(k.lit(k.L, '#e2b33c', 0)), 0.005);
      for (const sd of [-1, 1]) { const q0 = k.onTorso(sd * 0.32, 1.05), q1 = k.onTorso(sd * 0.05, 0.05), q2 = k.onTorso(sd * 0.55, 0.55); k.inked(ctx, () => { ctx.beginPath(); ctx.moveTo(q0.x, -q0.y); ctx.lineTo(q2.x, -q2.y); ctx.lineTo(q1.x, -q1.y); ctx.closePath(); }, k.rgb(k.lit(k.L, '#7d3a96', 0.05)), 0.006); }
      buttons(ctx, k, 0.06, [-0.15, -0.45], ['#e2b33c'], 0.015);
      const pq = k.onTorso(0.6, 0.45); if (pq.vis) k.inked(ctx, () => { ctx.beginPath(); ctx.moveTo(pq.x - 0.04 * pq.s, -pq.y); ctx.lineTo(pq.x - 0.02 * pq.s, -pq.y - 0.045); ctx.lineTo(pq.x + 0.01 * pq.s, -pq.y - 0.01); ctx.lineTo(pq.x + 0.035 * pq.s, -pq.y - 0.05); ctx.lineTo(pq.x + 0.04 * pq.s, -pq.y); ctx.closePath(); }, k.rgb(k.lit(k.L, '#e2b33c', 0)), 0.005);
      ctx.save(); ctx.globalAlpha = 0.22; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.03; const s1 = k.onTorso(-0.9, 0.8), s2 = k.onTorso(-0.7, -0.7); ctx.beginPath(); ctx.moveTo(s1.x, -s1.y); ctx.lineTo(s2.x, -s2.y); ctx.stroke(); ctx.restore();
    } },
};

// Extras: a small generator so every extra gets its own face and outfit.
const R = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function makeExtra(seed, o = {}) {
  const r = R(seed * 7919 + 13);
  const pick = arr => arr[Math.floor(r() * arr.length)];
  const hairCols = ['#2a1e1a', '#3b2a22', '#6b4a2e', '#a0733f', '#d8d4cc', '#8e8a86', '#c8642a', '#1c1a22'];
  const cloth = o.color || pick(['#3f7d5a', '#c4563a', '#4a6fb0', '#8a6a9e', '#d39a3a', '#5c5c66', '#2f8f9a', '#b8434f', '#6b8a3a']);
  const tall = o.height || 1.55 + r() * 0.35;
  const spec = {
    name: o.name || 'extra' + seed, height: tall, stoop: (r() - 0.5) * 0.15, legLen: tall * 0.36, armLen: 0.26, armW: 0.052, legW: 0.052,
    skin: pick(['#fbf3ea', '#fbefe2', '#fcf5ee', '#f9ece0']),
    head: { w: 0.44 + r() * 0.16, h: 0.46 + r() * 0.1, crown: r() * 0.18, jaw: r() * 0.12 - 0.02, chin: 0.08 + r() * 0.25, n: 2.1 + r() * 0.4 },
    hair: o.hair || { color: pick(hairCols), style: pick(['fringe', 'swept', 'pulled']), cover: 0.26 + r() * 0.08, points: 2 + Math.floor(r() * 4), pointDepth: r() * 0.05, part: (r() - 0.5) * 1.2, swoop: r() * 1.2, strands: 3, bun: r() < 0.2 ? 0.07 : 0 },
    eyes: { size: 0.03 + r() * 0.012, spacing: 0.28 + r() * 0.1, v: 0.04 + r() * 0.05, lids: r() < 0.3 ? 0.25 : 0, bags: r() < 0.25 },
    brows: { thick: 0.01 + r() * 0.016, color: '#3a2a24', arch: r(), v: 0.02 },
    nose: { type: pick(['button', 'button', 'long', 'small']), size: 0.018 + r() * 0.02, v: -0.08 },
    mouthW: 0.06 + r() * 0.04, mouthV: -0.4, ear: 0.042 + r() * 0.015,
    moustache: r() < 0.2 ? { w: 0.06, thick: 0.01, color: '#3a2a24' } : null,
    glasses: r() < 0.2 ? { r: 0.045, w: 0.008, color: '#2a2a2e' } : null,
    sleeve: cloth, trousers: pick(['#2f3442', '#4a3a2e', '#3a4a5e', '#1e2230', '#5a4a3a']), shoes: '#22201f', footLen: 0.14,
    torso: { w: 0.36 + r() * 0.12, h: 0.5 + r() * 0.1, shoulder: 0.8 + r() * 0.12, bottom: 1 + r() * 0.12, color: cloth,
      details(ctx, k) { vline(ctx, k, 0, -0.9, 1.0, 0.006, 'rgba(0,0,0,0.25)'); buttons(ctx, k, 0.08, [0.5, 0.15, -0.2], ['#f2ede2'], 0.012); if (o.detail) o.detail(ctx, k); } },
  };
  if (spec.hair.color === '#d8d4cc' || spec.hair.color === '#8e8a86') spec.eyes.bags = true;
  return Object.assign(spec, o.override || {});
}

// The cell crowd: people who wanted out. Each gets a role, an outfit detail and a reaction.
export function makeCrowd() {
  const hat = (fn) => fn;
  const chefHat = (ctx, k) => { const { a, b } = k; k.inked(ctx, () => { ctx.beginPath(); ctx.roundRect(-a * 0.7, -b * 1.05, a * 1.4, b * 0.25, 0.01); }, '#f6f4ee', 0.01); k.inked(ctx, () => { ctx.beginPath(); ctx.ellipse(0, -b * 1.35, a * 0.85, b * 0.4, 0, 0, 7); }, '#ffffff', 0.01); };
  const headphones = (ctx, k) => { const { a, b, yaw } = k; ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.arc(0, -b * 0.05, a * 1.02, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.strokeStyle = '#d33a6a'; ctx.lineWidth = 0.022; ctx.stroke(); ctx.restore(); for (const sd of [-1, 1]) { const x = sd * a * 0.98 * Math.cos(yaw * 0.5); k.inked(ctx, () => { ctx.beginPath(); ctx.ellipse(x, 0.0, 0.045, 0.065, 0, 0, 7); }, '#d33a6a', 0.008); } };
  const bowler = (ctx, k) => { const { a, b } = k; k.inked(ctx, () => { ctx.beginPath(); ctx.ellipse(0, -b * 0.82, a * 1.05, b * 0.09, 0, 0, 7); }, '#2a2a2e', 0.01); k.inked(ctx, () => { ctx.beginPath(); ctx.arc(0, -b * 0.85, a * 0.62, Math.PI, 0); ctx.closePath(); }, '#2f2f35', 0.01); };
  const sign = { type: 'custom', draw: (ctx, h, L) => { const [x, y] = h; ctx.save(); ctx.translate(x, -y - 0.12); ctx.rotate(-0.08); ctx.fillStyle = '#c8a46a'; ctx.strokeStyle = INK; ctx.lineWidth = 0.008; ctx.fillRect(-0.2, -0.13, 0.4, 0.26); ctx.strokeRect(-0.2, -0.13, 0.4, 0.26); ctx.fillStyle = '#2a1c14'; ctx.font = 'bold 0.075px DejaVu Sans'; ctx.textAlign = 'center'; ctx.fillText('LET US', 0, -0.02); ctx.fillText('OUT!', 0, 0.075); ctx.restore(); } };
  const cup = { type: 'custom', draw: (ctx, h) => { const [x, y] = h; ctx.save(); ctx.fillStyle = '#b8bcc4'; ctx.strokeStyle = INK; ctx.lineWidth = 0.007; ctx.beginPath(); ctx.roundRect(x - 0.04, -y - 0.09, 0.08, 0.09, 0.01); ctx.fill(); ctx.stroke(); ctx.restore(); } };
  const briefcase = { type: 'custom', draw: (ctx, h) => { const [x, y] = h; ctx.save(); ctx.fillStyle = '#3a2418'; ctx.strokeStyle = INK; ctx.lineWidth = 0.008; ctx.fillRect(x - 0.15, -y + 0.02, 0.3, 0.22); ctx.strokeRect(x - 0.15, -y + 0.02, 0.3, 0.22); ctx.fillStyle = '#d6ae4a'; ctx.fillRect(x - 0.02, -y + 0.06, 0.04, 0.025); ctx.restore(); } };
  const needles = { type: 'custom', draw: (ctx, h) => { const [x, y] = h; ctx.save(); ctx.strokeStyle = '#9a9aa2'; ctx.lineWidth = 0.008; ctx.beginPath(); ctx.moveTo(x - 0.1, -y - 0.1); ctx.lineTo(x + 0.08, -y + 0.06); ctx.moveTo(x + 0.1, -y - 0.1); ctx.lineTo(x - 0.06, -y + 0.06); ctx.stroke(); ctx.fillStyle = '#c8323a'; ctx.beginPath(); ctx.ellipse(x, -y + 0.05, 0.07, 0.04, 0, 0, 7); ctx.fill(); ctx.restore(); } };
  const roles = [
    { seed: 31, o: { color: '#2f3442', override: { hat: bowler } }, react: { angry: 0.6, determined: 0.4 }, holdR: briefcase },
    { seed: 32, o: { color: '#8a6a9e', hair: { color: '#d8d4cc', style: 'pulled', cover: 0.28, bun: 0.07, strands: 4 } }, react: { scared: 0.5, sad: 0.5 }, holdL: needles },
    { seed: 33, o: { color: '#d33a6a' , override: { hat: headphones } }, react: { tired: 0.4, angry: 0.6 } },
    { seed: 34, o: { color: '#f2f0ea', override: { hat: chefHat, sleeve: '#f2f0ea', trousers: '#3a3a44' } }, react: { surprised: 0.6, scared: 0.4 } },
    { seed: 35, o: { color: '#6b8a3a' }, react: { sad: 0.7, scared: 0.3 }, holdR: cup },
    { seed: 36, o: { color: '#c4563a' }, react: { angry: 0.8, scared: 0.2 }, holdL: sign, holdR: null, handR: 'dot' },
    { seed: 37, o: { color: '#4a6fb0' }, react: { scared: 1 } },
    { seed: 38, o: { color: '#d39a3a' }, react: { sad: 0.6, tired: 0.4 } },
    { seed: 39, o: { color: '#2f8f9a' }, react: { surprised: 0.7, angry: 0.3 } },
    { seed: 40, o: { color: '#b8434f' }, react: { angry: 1 } },
    { seed: 41, o: { color: '#5c5c66' }, react: { scared: 0.6, surprised: 0.4 } },
    { seed: 42, o: { color: '#3f7d5a' }, react: { sad: 1 } },
  ];
  return roles.map(r => ({ spec: makeExtra(r.seed, r.o), react: r.react, holdL: r.holdL, holdR: r.holdR, handR: r.handR }));
}
