// SKIN: a giant slice of skin, its cut face toward +z, where every idea the narrator explains happens big and moving
// (user: "when you zoomed in we can't see anything that was explained"):
//   the epidermis cells ride up their belts like a conveyor (born plump and pink at the base, flat and grey at the top),
//   dead cells pile up on the surface or flake away, a pore clogs, the plug is pushed up and a red pimple swells out
//   and pops, a giant fingertip smears a pea of cream across the surface and it soaks down as glowing beads, green
//   bacteria wriggle around the pore and shrink, pigment cells spray dark granules that build a dark mark, violet UV
//   bolts break into the dermis unless a golden sunscreen shield stops them, a wax strip rips the thinned top away.
// All of it sits ON the cut face (z >= FACE), never inside the block where the camera cannot see it.
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph } from '../lib/build.js';
import { canvasTex } from '../lib/paint.js';

export const SKW = 8, SKD = 4, FACE = SKD / 2, PX = 1.5;           // block width, depth, the cut face z, the pore's x
export const SKY = { derm: 1.0, epi: 2.6, top: 4.16 };               // layer heights (fat below derm)
const clamp01 = x => Math.max(0, Math.min(1, x));
const ease = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
// where the fingertip is along the surface as the smear runs (p 0..1): down at x 2.7, across to -2.6, then up and away
export const creamX = p => p < 0.25 ? 2.7 : p < 0.8 ? lerp(2.7, -2.6, ease((p - 0.25) / 0.55)) : lerp(-2.6, -3.2, (p - 0.8) / 0.2);

export function buildSkin(g, { glossy, glowM, hash }) {
  const W = SKW, D = SKD, F = FACE, TOP = SKY.top;
  const std = (col, r = 0.5, o = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: r, envMapIntensity: 0.6, ...o });
  // ---- the layers: fat, dermis, epidermis, the surface
  g.add(mesh(new THREE.PlaneGeometry(60, 60), std('#2a1626', 0.35, { envMapIntensity: 0.8 }), 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(boxB(W, 1.0, D, std('#f6e09a', 0.5), 0, 0, 0)); g.add(boxB(W, 1.6, D, std('#f0a0aa', 0.55), 0, 1.0, 0)); g.add(boxB(W, 1.5, D, std('#f8dcc4', 0.45), 0, 2.6, 0));
  const top = boxB(W, 0.06, D, std('#f8d8c4', 0.35, { envMapIntensity: 0.8 }), 0, 4.1, 0); g.add(top);
  for (let k = 0; k < 16; k++) { const b = sph(0.24 + hash(k) * 0.08, glossy('#fbe7a8', 0.3), -3.55 + (k % 8) * 1.0 + (k > 7 ? 0.5 : 0), 0.3 + (k > 7 ? 0.42 : 0), F); b.scale.z = 0.35; g.add(b); }   // fat globules

  // ---- the conveyor: a belt under every column of cells; the cells ride it up
  const beltTex = canvasTex('skbelt17', 32, 256, (c, w, h) => { c.fillStyle = '#6a4252'; c.fillRect(0, 0, w, h); c.fillStyle = '#a87888'; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 12); });
  beltTex.wrapS = beltTex.wrapT = THREE.RepeatWrapping; beltTex.repeat.set(1, 4); beltTex.needsUpdate = true;
  const cols = []; for (let x = -3.7; x <= 3.71; x += 0.46) if (Math.abs(x - PX) > 0.5) cols.push(x);
  const cells = [];
  cols.forEach((x, ci) => {
    g.add(mesh(new THREE.PlaneGeometry(0.08, 1.42), M(beltTex, { rough: 0.6 }), x, 3.36, F + 0.004, { cast: false }));
    for (let k = 0; k < 5; k++) { const c = sph(1, glossy('#ffb0bc', 0.35), x, 3, F + 0.06, { seg: 16, seg2: 12 }); c.userData = { k, ci, x }; g.add(c); cells.push(c); }
  });
  const cA = new THREE.Color('#ffaab8'), cB = new THREE.Color('#f8d2b0'), cC = new THREE.Color('#c8bcb0'), tmp = new THREE.Color();

  // ---- dead cells piled on the surface (front strip), and flakes that lift away
  const dead = []; for (let k = 0; k < 30; k++) { const d = box(0.46, 0.05, 0.34, std('#c2b8ae', 0.95), -3.5 + (k % 10) * 0.78 + hash(k, 4) * 0.12, TOP + 0.02 + Math.floor(k / 10) * 0.045, F - 0.25 - hash(k, 5) * 0.9); d.rotation.set((hash(k) - 0.5) * 0.25, hash(k) * 3, (hash(k, 2) - 0.5) * 0.25); d.visible = false; g.add(d); dead.push(d); }
  const flakes = []; for (let k = 0; k < 14; k++) { const fl = box(0.36, 0.035, 0.28, std('#d8d0c6', 0.9), 0, 0, 0); fl.visible = false; g.add(fl); flakes.push(fl); }

  // ---- the pore: a channel cut open on the face, its opening on the surface, a hair, the plug, the pimple
  const poreShape = s => { const p = new THREE.Shape(); p.moveTo(-0.42 * s, 0); p.quadraticCurveTo(-0.15 * s, -0.5, -0.13 * s, -1.22); p.quadraticCurveTo(0, -1.42 * s, 0.13 * s, -1.22); p.quadraticCurveTo(0.15 * s, -0.5, 0.42 * s, 0); p.lineTo(-0.42 * s, 0); return p; };
  g.add(mesh(new THREE.ShapeGeometry(poreShape(1.18), 20), M('#6a2434', { rough: 0.6 }), PX, TOP, F + 0.008, { cast: false }));
  g.add(mesh(new THREE.ShapeGeometry(poreShape(1.0), 20), M('#b85666', { rough: 0.55 }), PX, TOP, F + 0.012, { cast: false }));
  g.add(mesh(new THREE.CircleGeometry(0.42, 28, 0, Math.PI), M('#9a4050', { rough: 0.6 }), PX, TOP + 0.006, F, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  { const hair = cyl(0.026, 0.036, 2.1, M('#3a2418', { rough: 0.4 }), PX + 0.06, 2.9, F + 0.05); hair.rotation.z = -0.1; g.add(hair); }
  const plugM = std('#f2e2b0', 0.4, { emissive: '#000000' }); const plug = sph(1, plugM, PX, 3, F + 0.07); g.add(plug);
  const plugTip = sph(1, std('#4a3a2c', 0.5), PX, 3, F + 0.1); g.add(plugTip);
  const zP = F - 0.68;   // the pimple sits just behind the cut edge so its dome never pokes through the face
  const domeM = glossy('#e8586a', 0.3); const dome = sph(1, domeM, PX, TOP, zP, { seg: 28, seg2: 18 }); g.add(dome);
  const head = sph(1, glossy('#fff4dc', 0.25), PX, TOP, zP); g.add(head);
  const halo = mesh(new THREE.RingGeometry(0.45, 1.15, 40), M('#e04456', { transparent: true, opacity: 0.5 }), PX, TOP + 0.008, zP, { rot: [-Math.PI / 2, 0, 0], cast: false }); halo.userData.ink = false; g.add(halo);
  const redTex = canvasTex('skred17', 256, 256, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,60,70,0.9)'); gr.addColorStop(1, 'rgba(255,60,70,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const inflame = mesh(new THREE.PlaneGeometry(2.4, 2.0), new THREE.MeshBasicMaterial({ map: redTex, transparent: true, depthWrite: false, opacity: 0 }), PX, 3.3, F + 0.016, { cast: false }); inflame.userData.ink = false; g.add(inflame);
  const bits = []; for (let k = 0; k < 16; k++) { const b = sph(0.06 + hash(k, 7) * 0.04, glossy('#fff6e0', 0.3), 0, 0, 0, { seg: 8, seg2: 6 }); b.visible = false; g.add(b); bits.push(b); }
  const burst = mesh(new THREE.RingGeometry(0.2, 0.32, 32), new THREE.MeshBasicMaterial({ color: '#fffbe8', transparent: true, depthWrite: false }), PX, TOP + 0.6, zP, { cast: false }); burst.userData.ink = false; g.add(burst);

  // ---- bacteria: green beans with eyes and cilia, wriggling around the pore
  const bugs = []; for (let k = 0; k < 7; k++) { const b = new THREE.Group(); const bm = glossy('#6ac83a', 0.35); const body = sph(1, bm, 0, 0, 0, { seg: 16, seg2: 12 }); body.scale.set(0.24, 0.14, 0.1); b.add(body);
    for (const s of [-1, 1]) b.add(sph(0.026, M('#14140e', { rough: 0.3 }), s * 0.06, 0.03, 0.09, { seg: 8, seg2: 6 }));
    for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2; b.add(cyl(0.007, 0.007, 0.1, M('#3e7a22'), Math.cos(a) * 0.26, Math.sin(a) * 0.15 - 0.05, 0, { rot: [0, 0, a - Math.PI / 2] })); }
    b.userData = { k, bm }; b.visible = false; g.add(b); bugs.push(b); }
  const bugGrey = new THREE.Color('#8e9a86'), bugGreen = new THREE.Color('#6ac83a');

  // ---- pigment cells (brown stars at the base) spraying granules that build a dark mark on the surface
  const MEL = [-0.9, 0.3]; const mels = MEL.map(x => { const p = new THREE.Group(); p.position.set(x, 2.78, F + 0.07); g.add(p); p.add(sph(0.17, glossy('#7a4a2c', 0.35), 0, 0, 0));
    for (let j = 0; j < 6; j++) { const a = -0.3 + j * 0.75; const c = mesh(new THREE.ConeGeometry(0.05, 0.34, 6), glossy('#7a4a2c', 0.35), Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0); c.rotation.z = a - Math.PI / 2; p.add(c); } return p; });
  const grains = []; for (let k = 0; k < 28; k++) { const d = sph(0.05, std('#5a3418', 0.6), 0, 0, 0, { seg: 8, seg2: 6 }); d.visible = false; g.add(d); grains.push(d); }
  const spot = mesh(new THREE.CircleGeometry(0.8, 40), M('#7a4a2a', { transparent: true, opacity: 0, rough: 0.7 }), -0.3, TOP + 0.007, F - 0.6, { rot: [-Math.PI / 2, 0, 0], cast: false }); spot.userData.ink = false; g.add(spot);

  // ---- the fingertip, its pea of cream, the cream layer it spreads, the beads that soak down
  const finger = new THREE.Group(); g.add(finger); const fm = glossy('#f2c4a4', 0.45);
  finger.add(mesh(new THREE.CapsuleGeometry(0.42, 1.8, 8, 20), fm, 0, 0.9 + 0.42, 0));            // tip at the group origin
  { const nail = sph(1, glossy('#f8dcd2', 0.15), -0.36, 0.5, 0); nail.scale.set(0.07, 0.34, 0.3); finger.add(nail); }
  const pea = sph(0.2, new THREE.MeshStandardMaterial({ color: '#40d0c0', roughness: 0.08, emissive: '#20a090', emissiveIntensity: 0.5 }), 0, -0.12, 0); finger.add(pea);
  finger.rotation.z = -0.64; finger.visible = false;
  const creamM = new THREE.MeshPhysicalMaterial({ color: '#40d0c0', roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.8, emissive: '#20a090', emissiveIntensity: 0.35, depthWrite: false });
  const layer = mesh(new THREE.BoxGeometry(1, 0.045, 1.1), creamM, 0, TOP + 0.03, 1.25, { cast: false }); layer.visible = false; g.add(layer);
  const beads = []; for (let k = 0; k < 22; k++) { const b = sph(0.085, new THREE.MeshStandardMaterial({ color: '#40e0d0', roughness: 0.1, emissive: '#20b0a0', emissiveIntensity: 1.0 }), 0, 0, 0, { seg: 10, seg2: 8 }); b.visible = false; b.userData.glow = { color: '#40e0d0', intensity: 0.5, range: 2.2 }; g.add(b); beads.push(b); }
  const CREAM = { tret: ['#40d0c0', '#20a090'], aze: ['#f2c040', '#c89020'] };

  // ---- UV bolts, the sunscreen shield, the wax strip and the tear
  const bolts = []; for (let k = 0; k < 7; k++) { const b = box(0.07, 0.9, 0.07, glowM('#b070ff', 2.4), 0, 0, 0); b.userData.ink = false; b.castShadow = false; b.visible = false; b.userData.glow = { color: '#a060ff', intensity: 0.6, range: 2.5 }; g.add(b); bolts.push(b); }
  const hits = bolts.map(() => { const h = sph(0.16, glowM('#d8b0ff', 2.0), 0, 0, 0, { seg: 10, seg2: 8 }); h.userData.ink = false; h.castShadow = false; h.visible = false; g.add(h); return h; });
  const shield = mesh(new THREE.BoxGeometry(W + 0.3, 0.1, 2.4), new THREE.MeshPhysicalMaterial({ color: '#ffe680', roughness: 0.1, transparent: true, opacity: 0.5, emissive: '#ffd040', emissiveIntensity: 0.5, depthWrite: false }), 0, 4.95, F - 1.1, { cast: false }); shield.userData.ink = false; shield.visible = false; g.add(shield);
  const wax = new THREE.Group(); wax.position.set(-3.4, TOP + 0.02, F - 0.62); g.add(wax);
  wax.add(boxB(1.9, 0.07, 1.0, glossy('#ff7aa8', 0.2), 0.95, 0.04, 0)); wax.add(boxB(1.9, 0.04, 1.02, M('#ffffff', { rough: 0.6 }), 0.95, 0.11, 0)); wax.add(boxB(0.3, 0.1, 1.02, M('#ffffff'), 1.85, 0.15, 0));
  const peel = boxB(1.7, 0.035, 0.92, std('#f2c8b0', 0.6), 0.95, 0.005, 0); wax.add(peel); wax.visible = false;
  const tear = box(1.7, 0.012, 0.92, std('#c22a3a', 0.45), -2.45, TOP + 0.006, F - 0.62, { cast: false }); tear.visible = false; g.add(tear);
  const gash = mesh(new THREE.PlaneGeometry(1.9, 0.32), std('#c22a3a', 0.45), -2.45, TOP - 0.13, F + 0.15, { cast: false }); gash.visible = false; g.add(gash);
  const irrBand = mesh(new THREE.PlaneGeometry(W, 0.6), new THREE.MeshBasicMaterial({ color: '#ff3a3a', transparent: true, opacity: 0, depthWrite: false }), 0, TOP - 0.3, F + 0.14, { cast: false }); irrBand.userData.ink = false; g.add(irrBand);

  // ---- collagen ropes in the dermis (they grow along their length, thicken and glow)
  const collagen = []; for (let k = 0; k < 8; k++) { const pts = []; for (let i = 0; i <= 20; i++) pts.push(new THREE.Vector3(-3.8 + i * 0.38, 1.22 + k * 0.17 + 0.07 * Math.sin(i * 1.3 + k), F + 0.04 + (k % 2) * 0.03));
    const tube = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.07, 10), new THREE.MeshStandardMaterial({ color: '#fff6ee', roughness: 0.25, emissive: '#ffd8e8', emissiveIntensity: 0.3 }), 0, 0, 0); tube.userData.k = k; g.add(tube); collagen.push(tube); }

  const topBase = new THREE.Color('#f8d8c4'), topDull = new THREE.Color('#cfc2b4'), topRed = new THREE.Color('#f07a7a');
  // K: { ph (belt travel, s) | speed, pile, shed, clog (0 deep .. 0.65 at the top .. 1 full pimple), pop (0..1), heal,
  //      red, bugs, kill, pigment, spot, cream: { c: 'tret'|'aze', p: 0..1 smear, soak: 0..1 }, uv, shield, wax, tear,
  //      irritate, collagen }
  function apply(K, t) {
    const ph = K.ph ?? t * (K.speed ?? 0.4), u0 = ph * 0.3, tear0 = !!K.tear;
    beltTex.offset.y = -u0 * 4 * 1.32 / 1.42;
    cells.forEach(c => { const { k, ci, x } = c.userData; const u = ((u0 + k / 5 + ci * 0.137) % 1 + 1) % 1; const born = clamp01(u / 0.08), gone = u > 0.93 ? clamp01((1 - u) / 0.07) : 1, s = born * gone;
      c.position.set(x, 2.74 + u * 1.3, F + 0.06); c.scale.set((0.19 + 0.08 * u) * s + 1e-3, (0.18 - 0.12 * u) * s + 1e-3, 0.12 * s + 1e-3);
      if (u < 0.5) tmp.copy(cA).lerp(cB, u / 0.5); else tmp.copy(cB).lerp(cC, (u - 0.5) / 0.5); c.material.color.copy(tmp);
      c.visible = !(tear0 && x < -1.3 && u > 0.7); });
    const pile = clamp01(K.pile ?? 0); dead.forEach((d, i) => (d.visible = i < pile * dead.length));
    top.material.color.copy(topBase).lerp(topDull, pile * 0.8); top.material.emissive.set('#000000');
    if (K.shed) flakes.forEach((fl, i) => { const u = ((t * 0.35 + i / flakes.length) % 1); fl.visible = true; fl.position.set(-3.4 + (i % 7) * 1.1 + Math.sin(u * 6 + i) * 0.3, TOP + 0.05 + u * 2.6, F - 0.3 - (i % 3) * 0.4); fl.rotation.set(u * 4, i, u * 3); const s = 1 - u * 0.5; fl.scale.set(s, 1, s); });
    else flakes.forEach(fl => (fl.visible = false));
    // pore: the plug grows and rises; past 0.65 it pushes a pimple out of the surface
    const cl = clamp01(K.clog ?? 0), heal = clamp01(K.heal ?? 0), pop = K.pop ?? 0;
    const pr = 0.1 + 0.2 * Math.min(cl, 0.65) / 0.65; plug.visible = cl > 0.02 && cl < 0.98; plug.position.set(PX, 2.92 + Math.min(cl, 0.95) * 0.95, F + 0.07); plug.scale.set(pr, pr * 1.6, 0.09);
    plugTip.visible = plug.visible && cl > 0.2; plugTip.position.set(PX, plug.position.y + pr * 1.45, F + 0.1); plugTip.scale.set(pr * 0.6, pr * 0.35, 0.06);
    const p = ease((cl - 0.6) / 0.4) * (1 - heal); const squash = pop > 0 ? 1 - 0.4 * clamp01(pop * 3) : 1;
    dome.visible = p > 0.02; dome.scale.set(0.62 * p, 0.5 * p * squash, 0.62 * p); domeM.color.set(heal > 0 ? '#f08a90' : '#e8586a');
    head.visible = p > 0.3 && pop <= 0; head.position.set(PX, TOP + 0.45 * p, zP); head.scale.setScalar(0.17 * p);
    const red = Math.max(p, K.red ?? 0) * (1 - heal); halo.visible = red > 0.03; halo.material.opacity = 0.55 * red; halo.scale.setScalar(0.6 + 0.4 * red);
    inflame.material.opacity = 0.75 * clamp01(K.red ?? p * 0.6) * (1 - heal);
    plugM.emissive.set(cl > 0.6 ? '#c84a4a' : '#000000'); plugM.emissiveIntensity = cl > 0.6 ? 0.3 : 0;
    const popOn = pop > 0 && pop < 1; bits.forEach((b, i) => { b.visible = popOn; if (!popOn) return; const a = i / bits.length * Math.PI * 2 + hash(i) * 0.4, sp = 1.2 + hash(i, 3) * 1.2, u = pop;
      b.position.set(PX + Math.cos(a) * sp * u * 0.9, TOP + 0.45 + (1.6 + hash(i, 2)) * u - 2.6 * u * u, zP + Math.sin(a) * sp * u * 0.6 + 0.3 * u); b.scale.setScalar(1 - u * 0.5); });
    burst.visible = popOn && pop < 0.45; if (burst.visible) { const k = pop / 0.45; burst.scale.setScalar(0.6 + k * 4); burst.material.opacity = 1 - k; burst.lookAt(burst.position.clone().add(new THREE.Vector3(0, 0.4, 1))); }
    // bacteria
    const nb = K.bugs ?? 0, kill = clamp01(K.kill ?? 0); bugs.forEach((b, i) => { b.visible = i < nb * bugs.length && kill < 0.97; if (!b.visible) return; const a = t * 0.9 + i * 0.9, r = 0.55 + (i % 3) * 0.2;
      b.position.set(PX + Math.cos(a) * r, 3.25 + Math.sin(a * 1.2) * 0.42, F + 0.13); b.rotation.z = a * 1.3 + Math.sin(t * 6 + i) * 0.3; const s = (1 - kill * 0.8) * (1 + 0.06 * Math.sin(t * 9 + i)); b.scale.set(s, s, s);
      b.userData.bm.color.copy(bugGreen).lerp(bugGrey, kill); });
    // pigment
    const pg = clamp01(K.pigment ?? 0); mels.forEach(m => { m.visible = pg > 0.01 || (K.spot ?? 0) > 0; m.scale.setScalar(0.8 + 0.3 * pg); });
    grains.forEach((d, i) => { d.visible = i < pg * grains.length; if (!d.visible) return; const u = ((t * (0.25 + 0.35 * pg) + i / grains.length) % 1); const m = MEL[i % 2];
      d.position.set(m + Math.sin(i * 2.3) * 0.25 * u, 2.9 + u * 1.22, F + 0.1); });
    spot.material.opacity = 0.85 * clamp01(K.spot ?? 0);
    // cream: the fingertip comes down, smears the pea across the surface, lifts away; the layer soaks down as beads
    const cr = K.cream; finger.visible = false; layer.visible = false; beads.forEach(b => (b.visible = false));
    if (cr) { const [c0, c1] = CREAM[cr.c || 'tret']; pea.material.color.set(c0); pea.material.emissive.set(c1); creamM.color.set(c0); creamM.emissive.set(c1);
      const sp_ = cr.p ?? 0, x0 = 2.7, x1 = -2.6, tx = creamX(sp_);
      const ty = sp_ < 0.25 ? lerp(6.2, TOP + 0.08, ease(sp_ / 0.25)) : sp_ < 0.8 ? TOP + 0.08 + 0.04 * Math.sin(sp_ * 60) : lerp(TOP + 0.08, 6.4, ease((sp_ - 0.8) / 0.2));
      finger.visible = sp_ > 0 && sp_ < 1; finger.position.set(tx, ty, 1.25); pea.visible = sp_ < 0.27;
      const xr = sp_ >= 0.8 ? x1 : tx; layer.visible = sp_ > 0.25; const soak = clamp01(cr.soak ?? 0);
      if (layer.visible) { const a = Math.min(xr, x0), b = x0 + 0.25; layer.scale.set(Math.max(0.01, b - a), 1, 1); layer.position.set((a + b) / 2, TOP + 0.03, 1.25); creamM.opacity = 0.8 * (1 - soak * 0.85); }
      beads.forEach((b, i) => { const u = soak * 1.7 - (i / beads.length) * 0.7; b.visible = u > 0 && u < 1; if (!b.visible) return; b.material.color.set(c0); b.material.emissive.set(c1); b.userData.glow.color = c0;
        const bx = -3.5 + (i * 0.37) % 7; b.position.set(Math.abs(bx - PX) < 0.5 ? bx + 1 : bx, TOP - u * 1.35, F + 0.12); b.scale.setScalar(1 - u * 0.3); }); }
    // UV bolts (stopped by the shield, or striking down into the dermis)
    const sh = clamp01(K.shield ?? 0); shield.visible = sh > 0.02; shield.material.opacity = 0.5 * sh;
    bolts.forEach((b, i) => { const h = hits[i]; b.visible = false; h.visible = false; if (!K.uv) return; const u = ((t * 0.8 + i / bolts.length) % 1); const dir = new THREE.Vector3(0.32, -1, 0).normalize();
      const start = new THREE.Vector3(-3.6 + i * 1.15, 7.6, F + 0.18), stopY = sh > 0.5 ? 5.0 : 1.5, len = (start.y - stopY) / -dir.y, d = u * (len + 1.2);
      if (d < len) { b.visible = true; b.position.copy(start).addScaledVector(dir, d); b.rotation.z = Math.atan2(dir.x, -dir.y); }
      else { h.visible = true; h.position.copy(start).addScaledVector(dir, len); h.scale.setScalar(0.5 + (d - len) * 0.6); } });
    // wax strip and the tear under it
    wax.visible = K.wax !== undefined; if (wax.visible) { wax.rotation.z = ease(K.wax) * 1.3; wax.position.y = TOP + 0.02 + ease(K.wax) * 0.5; } peel.visible = tear0; tear.visible = tear0; gash.visible = tear0;
    // irritation
    const irr = clamp01(K.irritate ?? 0); if (irr > 0) { top.material.color.copy(topBase).lerp(topRed, irr); top.material.emissive.set('#c83030'); top.material.emissiveIntensity = 0.35 * irr; } irrBand.material.opacity = 0.45 * irr;
    // collagen
    const co = K.collagen ?? 0.3, n = 3 + co * 5; collagen.forEach(c => { const k = c.userData.k; c.visible = k < n; const frac = clamp01(n - k);
      c.geometry.setDrawRange(0, Math.max(6, Math.floor(frac * 80) * 10 * 6)); c.scale.z = 1; c.material.emissiveIntensity = 0.15 + co * 0.5; });
  }
  apply({}, 0);
  return { apply, reset: () => apply({}, 0) };
}
