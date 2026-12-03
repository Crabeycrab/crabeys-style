// The open world of "The Bridge With No Railings" (one map, metres): a deep canyon running along z, the bridge across it at z = 0,
// the village on the east rim, a pine road on the west rim, the railed bridge down the canyon at z = -180, a frost pond above the village.
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { M, mesh, box, boxB, cyl, sph, tbox, signTex, plane } from '../lib/build.js';
import { brick, planks, roofTiles, painted, canvasTex, rng, strokes, grime } from '../lib/paint.js';
import { terrainMaterial, grassField, stones, pineForest, riverMaterial, cloudTexture, uTime, uWind } from './nature.js';

RectAreaLightUniformsLib.init();
// ---------- the canyon ----------
export const CZ = z => 9 * Math.sin(z / 70) + 3 * Math.sin(z / 23 + 0.4) - (9 * Math.sin(0) + 3 * Math.sin(0.4)); // centre line x(z), 0 at the bridge
export const HW = z => 15.5 + 2.2 * Math.sin(z / 41) + 1.2 * Math.sin(z / 13 + 2);                                // half width at the rim
const DEPTH = 165;
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v; }
function fbm(x, y, o = 5) { let a = 0, f = 1, w = 0.5; for (let i = 0; i < o; i++) { a += w * vnoise(x * f, y * f); f *= 2.03; w *= 0.5; } return a; }
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function ground(x, z) { // terrain height
  const d = Math.abs(x - CZ(z)), hw = HW(z);
  let h = 1.2 * fbm(x / 40, z / 40) - 0.6;                                           // rolling plateau
  const far = Math.max(0, d - 70); h += far * 0.18 + 60 * ss(110, 260, d) * fbm(x / 90 + 7, z / 90, 4) + 45 * ss(160, 320, d); // hills, then mountains
  h += 30 * ss(250, 480, Math.abs(z)) * fbm(x / 70, z / 70 + 3, 3);
  if (Math.abs(x - 62) < 14 && Math.abs(z - 48) < 14) h = Math.min(h, 0.15 + 0.4 * ss(9, 14, Math.hypot(x - 62, z - 48)));  // frost pond hollow
  if (x > 14 && x < 90 && Math.abs(z) < 70) h *= 0.35;
  const flat = (a, b, k) => Math.max(0, Math.min(1, (b - a) / k));
  // the bridgehead square and the main street are graded flat at 0 (worn dirt, painted by the terrain shader)
  const sq = Math.min(flat(19.2, x, 1.5), flat(x, 33.0, 1.5), flat(-10.6, z, 1.5), flat(z, 10.0, 1.5)); const st = (x > 16 && x < 96) ? flat(Math.abs(z), 3.4, 1.2) : 0;
  const g = Math.max(sq, st); if (g > 0) h = h * (1 - g);                                                                       // the village sits on flatter ground
  if (d < hw + 2) {                                                                                                          // the gorge
    const t = d / hw; let s = ss(0.16, 1.02, t); s = Math.pow(s, 0.42);
    const ledge = 0.035 * Math.sin(s * 23 + fbm(z / 9, x / 9) * 3) + 0.06 * (fbm(z / 14, d / 6) - 0.5);
    const wall = -DEPTH * (1 - Math.min(1, s + ledge));
    h = Math.min(h, wall + 0.3 * DEPTH * ss(1.0, 1.15, t));
  }
  return h;
}
function groundColor(x, y, z, slope) {
  if (y < -DEPTH + 3) return [0.22, 0.24, 0.26];                                       // wet floor rock
  if (slope > 0.55 || y < -2) { const band = Math.floor((y + 400) / 7 + fbm(x / 20, z / 20) * 2); const pal = [[0.62, 0.38, 0.24], [0.72, 0.52, 0.34], [0.55, 0.32, 0.22], [0.78, 0.64, 0.46], [0.48, 0.36, 0.3], [0.66, 0.44, 0.3]]; const c = pal[((band % pal.length) + pal.length) % pal.length]; const n = 0.85 + 0.3 * fbm(x / 3, y / 2 + z / 3, 3); return c.map(v => v * n); }
  if (y > 70) return [0.92, 0.93, 0.97];                                                // snow on the far peaks
  const g = fbm(x / 25, z / 25, 3), dry = fbm(x / 60 + 5, z / 60, 2);
  return [0.28 + 0.2 * dry - 0.05 * g, 0.42 + 0.14 * g - 0.08 * dry, 0.18 + 0.06 * g].map(v => v * (0.9 + 0.2 * fbm(x / 2, z / 2, 2)));
}
function buildTerrain() {
  const us = []; for (let u = -320; u < -34; u += 6) us.push(u); for (let u = -34; u <= 34; u += 0.45) us.push(u); for (let u = 40; u <= 320; u += 6) us.push(u);
  const zs = []; for (let z = -560; z < -230; z += 6) zs.push(z); for (let z = -230; z < -130; z += 1.5) zs.push(z); for (let z = -130; z < -50; z += 3) zs.push(z); for (let z = -50; z <= 50; z += 0.8) zs.push(z); for (let z = 53; z <= 560; z += 4) zs.push(z);
  const nx = us.length, nz = zs.length; const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const z = zs[j], x = CZ(z) + us[i], y = ground(x, z); const k = (j * nx + i) * 3; pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; }
  const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let v = 0; v < nx * nz; v++) { const c = groundColor(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], 1 - n.getY(v)); col.set(c, v * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, terrainMaterial(DEPTH)); m.receiveShadow = true; m.castShadow = true; m.userData.ink = false;
  return m;
}

export function buildWorld() {
  const S = new THREE.Scene(); const add = (...o) => { o.forEach(x => S.add(x)); return o[0]; }; const r = rng(2024);
  // ---------- dawn sky (real gradient, glow around the low sun in the east), clouds lit from below ----------
  const sunDir = new THREE.Vector3(0.62, 0.36, 0.76).normalize(); // low dawn sun from the south-east
  const sunAz = Math.atan2(sunDir.x, sunDir.z);
  S.background = canvasTex('dawnsky', 1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1f2f6e'); g.addColorStop(0.32, '#5a6bb0'); g.addColorStop(0.45, '#d88fa0'); g.addColorStop(0.5, '#ffb36a'); g.addColorStop(0.53, '#ffd59a'); g.addColorStop(1, '#3a3050'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const u = (0.5 + sunAz / (2 * Math.PI)) % 1; const sy = h * (0.5 - Math.asin(sunDir.y) / Math.PI);
    for (const dx of [-w, 0, w]) { const gl = c.createRadialGradient(u * w + dx, sy, 2, u * w + dx, sy, w * 0.28); gl.addColorStop(0, 'rgba(255,240,200,1)'); gl.addColorStop(0.08, 'rgba(255,200,120,0.9)'); gl.addColorStop(1, 'rgba(255,150,100,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, h); } }, { repeat: [1, 1] });
  S.background.mapping = THREE.EquirectangularReflectionMapping; S.environment = S.background;
  S.fog = new THREE.Fog('#e8b8a4', 160, 900);
  const sunDisc = add(sph(6, new THREE.MeshBasicMaterial({ color: '#fff4d8', fog: false }), 0, 0, 0, { cast: false })); sunDisc.position.copy(sunDir.clone().multiplyScalar(700)); sunDisc.userData.fx = true; sunDisc.material.color.multiplyScalar(4);
  const cloudTexs = [0, 1, 2, 3, 4].map(i => cloudTexture(31 + i));
  const clouds = []; for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, d = 420 + r() * 260; const sw = 160 + r() * 160; const cl = new THREE.Mesh(new THREE.PlaneGeometry(sw, sw * (0.32 + r() * 0.12)), new THREE.MeshBasicMaterial({ map: cloudTexs[i % 5], transparent: true, depthWrite: false, fog: false }));
    cl.position.set(Math.sin(a) * d, 60 + r() * 110 + (d - 420) * 0.12, Math.cos(a) * d); cl.lookAt(0, cl.position.y, 0); cl.userData.fx = true; cl.renderOrder = -1; add(cl); clouds.push({ cl, a, d }); }
  // ---------- terrain, river, mist ----------
  add(buildTerrain());
  const rv = []; const rw = []; const ruv = []; for (let z = -560; z <= 560; z += 2) { const x = CZ(z); const hw2 = 2.6 + 0.8 * Math.sin(z / 17); rv.push(x - hw2, -DEPTH + 0.6, z, x + hw2, -DEPTH + 0.6, z); ruv.push(0, z / 10, 1, z / 10); }
  for (let i = 0; i < rv.length / 6 - 1; i++) { const a = i * 2; rw.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rv, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(ruv, 2)); rg.setIndex(rw); rg.computeVertexNormals();
  const river = add(new THREE.Mesh(rg, riverMaterial(S.background))); river.userData.ink = false;
  const mistTex = canvasTex('mist', 256, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,235,230,0.5)'); g.addColorStop(1, 'rgba(255,235,230,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, { repeat: [1, 1] });
  const mists = []; for (let i = 0; i < 14; i++) { const z = -120 + i * 18; const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(CZ(z), -DEPTH + 7 + r() * 6, z); m.userData.fx = true; add(m); mists.push(m); }
  // ---------- pines (instanced, natural colour variation, on the plateau and ledges) ----------
  const pts = []; for (let i = 0; i < 2600; i++) { const x = -300 + r() * 600, z = -520 + r() * 1040; const d = Math.abs(x - CZ(z)); if (d < HW(z) + 3 || (x > 12 && x < 95 && Math.abs(z) < 75) || (Math.abs(z) < 7 && Math.abs(x) < 120) || (x < -12 && x > -60 && Math.abs(z) < 26)) continue; if (fbm(x / 60, z / 60, 3) < 0.38) continue; const y = ground(x, z); if (y > 62) continue; pts.push([x, y, z, 7 + r() * 9]); }
  // a few close pines framing the west road and the rims near the bridge
  for (let i = 0; i < 70; i++) { const x = -22 - r() * 40, z = (r() < 0.5 ? -1 : 1) * (6 + r() * 22); if (Math.abs(x - CZ(z)) < HW(z) + 2) continue; pts.push([x, ground(x, z), z, 6 + r() * 8]); }
  add(...pineForest(pts, 5));
  // grass clumps and stones near every place the camera gets close (east and west bridgeheads, rims, the pond)
  const gp = [], sp = []; const rg2 = rng(77);
  const scatter = (x0, x1, z0, z1, n, ok) => { for (let i = 0; i < n; i++) { const x = x0 + rg2() * (x1 - x0), z = z0 + rg2() * (z1 - z0); if (Math.abs(x - CZ(z)) < HW(z) + 0.4 || !ok(x, z)) continue; const dens = fbm(x / 6, z / 6, 3); if (rg2() > dens * 1.6 - 0.2) continue; const y = ground(x, z); if (y < -1) continue; gp.push([x, y, z, 0.8 + rg2() * 0.7, fbm(x / 20 + 3, z / 20, 2) - 0.45]); } };
  const offRoad = (x, z) => Math.abs(z) > 2.6 + 0.4 * Math.sin(x);
  scatter(15, 42, -26, 26, 16000, (x, z) => offRoad(x, z) && !(x > 19.4 && x < 32.4 && z > -10.4 && z < 9.4));
  scatter(-46, -15, -26, 26, 14000, offRoad);
  scatter(48, 76, 34, 62, 9000, (x, z) => { const d = Math.hypot(x - 62, z - 48); return d > 9.2; });
  for (let i = 0; i < 900; i++) { const side = i % 3; const x = side === 0 ? 15 + rg2() * 25 : side === 1 ? -15 - rg2() * 30 : 50 + rg2() * 24, z = side === 2 ? 36 + rg2() * 24 : -26 + rg2() * 52; if (Math.abs(x - CZ(z)) < HW(z) + 0.2) continue; if (side === 2 && Math.hypot(x - 62, z - 48) < 9) continue; sp.push([x, ground(x, z), z, 0.05 + Math.pow(rg2(), 3) * 0.5]); }
  add(grassField(gp, 3), stones(sp, 4));
  // ---------- the bridge (z = 0): stone abutments, timber truss, plank deck, removable railings ----------
  const deckL = 34, deckW = 3.2; const bridge = new THREE.Group(); add(bridge);
  const plankT = planks(41, { base: '#a8794a', n: 12, nails: true }); const oldT = planks(42, { base: '#8a6a4a', n: 12, nails: true });
  for (let i = 0; i < 136; i++) { const x = -deckL / 2 + 0.125 + i * 0.25; const p = boxB(0.235, 0.09, deckW + (r() - 0.5) * 0.08, M(i % 7 === 3 ? oldT : plankT, { rough: 0.8 }), x + (r() - 0.5) * 0.01, -0.09, (r() - 0.5) * 0.04); p.rotation.y = (r() - 0.5) * 0.012; bridge.add(p); }
  for (const z of [-1.4, 1.4]) bridge.add(boxB(deckL + 1, 0.3, 0.3, M(planks(43, { base: '#6b4a2e', n: 3 }), { rough: 0.8 }), 0, -0.4, z)); // stringers
  for (let i = 0; i <= 8; i++) { const x = -deckL / 2 + i * deckL / 8; const ki = cyl(0.14, 0.14, 4.5, M('#5a3a22', { rough: 0.8 }), x, -4.6, 0); bridge.add(ki); for (const z of [-1.4, 1.4]) { const br = box(0.18, 0.18, 6.4, M('#5a3a22', { rough: 0.8 }), x + (i % 2 ? 2.1 : -2.1), -2.6, z, { rot: [0, Math.PI / 2, 0.62 * (i % 2 ? 1 : -1)] }); bridge.add(br); } }
  bridge.add(boxB(deckL, 0.3, 0.3, M('#5a3a22'), 0, -4.8, 0));
  for (const sx of [-1, 1]) { const ab = new THREE.Group(); ab.position.set(sx * (deckL / 2 + 1.2), 0, 0); bridge.add(ab); ab.add(tbox(3.2, 6, 5.2, brick(500 + sx, { base: '#9a948a', mortar: '#5a5650', rows: 14, cols: 6 }), 1 / 1.4, 0, -6.1, 0, { rough: 0.9 })); for (const z of [-2.3, 2.3]) ab.add(tbox(0.5, 1.0, 0.5, brick(510, { base: '#a8a298', mortar: '#5a5650', rows: 4, cols: 2 }), 1, 0, 0, z)); }
  // railings: 16 sections per side (posts + top rail + mid rail), each removable
  const railM = M(planks(44, { base: '#d9a86a', n: 2, nails: false }), { rough: 0.6 }); const railings = [];
  for (const z of [-1.55, 1.55]) for (let i = 0; i < 16; i++) { const x0 = -deckL / 2 + i * deckL / 16, x1 = x0 + deckL / 16; const g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, z); bridge.add(g);
    g.add(boxB(0.24, 1.62, 0.24, railM, -(x1 - x0) / 2 + 0.12, 0, 0)); g.add(cyl(0.15, 0.15, 0.1, railM, -(x1 - x0) / 2 + 0.12, 1.62, 0, { seg: 4, rot: [0, Math.PI / 4, 0] }));
    g.add(boxB(x1 - x0, 0.18, 0.16, railM, 0, 1.42, 0)); g.add(boxB(x1 - x0, 0.14, 0.1, railM, 0, 0.85, 0)); g.add(boxB(x1 - x0, 0.12, 0.08, railM, 0, 0.35, 0));
    for (let k = 1; k < 4; k++) g.add(boxB(0.07, 1.4, 0.06, railM, -(x1 - x0) / 2 + k * (x1 - x0) / 4, 0.05, 0));
    if (i === 15) g.add(boxB(0.24, 1.62, 0.24, railM, (x1 - x0) / 2 - 0.12, 0, 0));
    railings.push({ g, x: (x0 + x1) / 2, z, side: z > 0 ? 1 : -1 }); }
  const pile = new THREE.Group(); add(pile); pile.position.set(22.8, 0, 3.2); pile.rotation.y = 0.3; // pulled-off railing pieces stack up here
  const pileParts = []; for (let i = 0; i < 24; i++) { const p = boxB(2.0, 0.14, 0.12, railM, (r() - 0.5) * 0.3, i * 0.13, (r() - 0.5) * 0.6, { rot: [0, (r() - 0.5) * 0.5, 0] }); p.visible = false; pile.add(p); pileParts.push(p); }
  // the "torn" section in Bram's hands (shot 1): a loose railing piece
  function looseSection() { const g = new THREE.Group(); const i = new THREE.Group(); i.position.y = -0.8; g.add(i); // pivot at the middle of the section
    i.add(boxB(2.12, 0.18, 0.16, railM, 0, 1.42, 0)); i.add(boxB(2.12, 0.14, 0.1, railM, 0, 0.85, 0)); i.add(boxB(2.12, 0.12, 0.08, railM, 0, 0.35, 0)); i.add(boxB(0.24, 1.62, 0.24, railM, -0.94, 0, 0));
    for (let k = 1; k < 4; k++) i.add(boxB(0.07, 1.4, 0.06, railM, -1.06 + k * 0.53, 0.05, 0)); g.visible = false; add(g); return g; }
  const loose = looseSection(); const loosePool = [0, 1, 2, 3, 4, 5].map(looseSection);
  // a red ribbon and a NEW tag on one post (the railings are brand new)
  const ribbon = new THREE.Group(); add(ribbon); ribbon.add(box(0.26, 0.09, 0.26, M('#c8202a', { rough: 0.5 }), 0, 1.25, 0)); for (const s of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 12), M('#c8202a', { rough: 0.5 }), s * 0.1, 1.33, 0.14, { rot: [0, 0, s * 0.5] }); b.scale.y = 0.6; ribbon.add(b); }
  ribbon.add(boxB(0.22, 0.3, 0.01, M(signTex('NEW', { w: 128, h: 160, bg: '#f6efd8', fg: '#c8202a', seed: 2, font: 'bold 60px DejaVu Sans' })), 0.05, 0.9, 0.14, { rot: [0, 0, 0.12] }));
  // ---------- the village on the east rim ----------
  const houseCols = ['#e9dcc0', '#d9c39a', '#f0e6d2', '#c9b48e', '#e2c8b0'];
  function house(x, z, w, d, fl, ry, seed, opt = {}) {
    const g = new THREE.Group(); g.position.set(x, ground(x, z) - 0.3, z); g.rotation.y = ry; add(g); const h = fl * 2.8 + 0.4;
    g.add(tbox(w, 1.4, d, brick(600 + seed, { base: '#9a948a', mortar: '#4a4640', rows: 6, cols: 6 }), 1 / 1.6, 0, 0, 0, { rough: 0.9 }));
    g.add(tbox(w * 0.99, h - 1.4, d * 0.99, painted(610 + seed, houseCols[seed % houseCols.length], { grimeAmt: 0.3 }), 1 / 2, 0, 1.4, 0, { rough: 0.9 }));
    for (let k = -1; k <= 1; k += 2) g.add(boxB(0.16, h - 1.4, 0.16, M('#4a3020'), k * w / 2, 1.4, d / 2 + 0.02)); g.add(boxB(w, 0.16, 0.16, M('#4a3020'), 0, 1.4, d / 2 + 0.02));
    const roof = mesh(new THREE.CylinderGeometry(0.01, 1, 1, 4, 1), M(roofTiles(620 + seed, { base: opt.roof || '#5a6070' }), { rough: 0.8 }), 0, h + 1.0, 0, { rot: [0, Math.PI / 4, 0] }); roof.scale.set(w * 0.78, 2.0, d * 0.78); g.add(roof);
    g.add(boxB(0.6, 1.6, 0.6, M(brick(630 + seed, { base: '#8a7a6a', rows: 8, cols: 3 })), w * 0.25, h + 0.4, 0)); g.add(cyl(0.12, 0.14, 0.3, M('#b8583a'), w * 0.25, h + 2.0, 0));
    for (let fl2 = 0; fl2 < fl; fl2++) for (let k = 0; k < Math.max(1, Math.floor(w / 2.4)); k++) { const wx = -w / 2 + (k + 0.5) * w / Math.max(1, Math.floor(w / 2.4)), wy = 0.9 + fl2 * 2.8; if (fl2 === 0 && k === 0) { g.add(boxB(0.95, 2.0, 0.1, M(['#7a2a2a', '#2f5e46', '#2c4a8a'][seed % 3], { rough: 0.5 }), wx, 0, d / 2 + 0.03)); continue; }
      const lit = (seed + k + fl2) % 3 === 0; g.add(boxB(0.8, 1.1, 0.08, lit ? M('#ffd8a0', { emissive: '#ffb870', ei: 1.6 }) : M('#2e3a4a', { rough: 0.1, metal: 0.3 }), wx, wy, d / 2 + 0.02, { cast: false }));
      g.add(boxB(0.95, 0.08, 0.14, M('#efe6d0'), wx, wy - 0.06, d / 2 + 0.05)); if ((seed + k) % 2) g.add(boxB(0.3, 1.1, 0.04, M(['#3a6a8a', '#8a3a2a', '#3a7a4a'][k % 3]), wx - 0.6, wy, d / 2 + 0.05)); }
    return g;
  }
  const PI = Math.PI;
  const houses = [ // [x, z, w, d, floors, ry, seed]: the main street east from the bridgehead square, a side street north to the pond at x = 59
    [36, -8.5, 6, 5, 2, 0, 2], [43.5, -9, 7, 6, 2, 0.03, 4], [51, -8.5, 6, 5, 2, -0.02, 8], [58.5, -9, 7, 5, 3, 0, 10], [66, -8.5, 6, 5, 2, 0.04, 12], [73.5, -9, 7, 6, 2, 0, 14], [81, -8.5, 6, 5, 2, 0, 16],
    [41, 8.5, 6, 5, 2, PI, 3], [48.5, 9, 7, 6, 2, PI + 0.03, 5], [67, 8.5, 6, 5, 2, PI, 11], [74.5, 9, 7, 6, 2, PI - 0.03, 13], [82, 8.5, 6, 5, 2, PI, 17], [53, 8.5, 4, 4, 1, PI, 7],
    [40, -19, 6, 5, 2, 0.3, 18], [52, -21, 7, 5, 2, -0.2, 19], [64, -20, 6, 5, 2, 0.15, 20], [77, -21, 6, 5, 2, -0.1, 1], [89, -12, 6, 5, 2, 0.2, 9], [88, 13, 6, 5, 2, PI - 0.3, 6],
    [42, 21, 6, 5, 2, PI - 0.2, 6], [73, 22, 6, 5, 2, PI + 0.25, 9], [84, 26, 5, 5, 1, PI, 15], [50, 30, 5, 4, 1, PI + 0.5, 12], [70, 36, 5, 4, 1, PI - 0.6, 4]];
  houses.forEach(h => house(h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7] || {}));
  const workshop = house(24.5, 11.5, 5, 4.5, 1, PI, 1, { roof: '#7a4a3a' });      // the keeper's workshop on the square
  const cottage = house(33.5, 10.5, 5, 4.5, 1, PI, 21, { roof: '#8a5a3a' });       // Ma's cottage
  const hall = house(27, -13.2, 9, 6, 3, 0, 6, { roof: '#6a3a3a' });               // the mayor's town hall faces the square
  hall.add(boxB(6.2, 0.7, 0.12, M(signTex('TOWN HALL', { w: 1024, h: 120, bg: '#2a3a6a', fg: '#f3e2a8', seed: 5, font: 'bold 84px DejaVu Serif' })), 0, 3.0, 3.08));
  const flag = mesh(new THREE.PlaneGeometry(1.6, 1.0, 8, 4), M('#c93a32', { side: THREE.DoubleSide, rough: 0.8 }), 0.8, 12.6, 0); hall.add(cyl(0.05, 0.05, 3, M('#ddd'), 0, 11.0, 0)); hall.add(flag);
  // roads (dirt with ruts) from the bridgehead into the village
  const roadT = canvasTex('dirtroad', 512, 512, (c, w) => { const rr = rng(4); c.fillStyle = '#8a7258'; c.fillRect(0, 0, w, w); strokes(c, 0, 0, w, w, '#5a4630', 600, rr, 0.12, 30); strokes(c, 0, 0, w, w, '#c8b08a', 300, rr, 0.08, 30); c.fillStyle = 'rgba(70,55,40,0.5)'; c.fillRect(w * 0.28, 0, w * 0.06, w); c.fillRect(w * 0.66, 0, w * 0.06, w); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${rr() < 0.5 ? '200,190,170' : '60,50,40'},0.6)`; c.beginPath(); c.arc(rr() * w, rr() * w, 1 + rr() * 3, 0, 7); c.fill(); } }); roadT.repeat.set(1, 20);
  const road = add(mesh(new THREE.PlaneGeometry(4.2, 80), M(roadT, { rough: 0.95 }), 56, 0.06, 0, { rot: [-Math.PI / 2, 0, Math.PI / 2], cast: false })); road.userData.ink = false; road.visible = false; // replaced by terrain-painted dirt
  const sqT = canvasTex('square', 512, 512, (c, w) => { const rr = rng(14); c.fillStyle = '#9a8264'; c.fillRect(0, 0, w, w); strokes(c, 0, 0, w, w, '#6a5640', 900, rr, 0.1, 24); strokes(c, 0, 0, w, w, '#c8b490', 500, rr, 0.08, 24); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${rr() < 0.5 ? '210,200,180' : '70,58,44'},0.7)`; c.beginPath(); c.arc(rr() * w, rr() * w, 1 + rr() * 3.5, 0, 7); c.fill(); } }); sqT.repeat.set(3, 4);
  const square = add(mesh(new THREE.PlaneGeometry(12.5, 19.5), M(sqT, { rough: 0.95 }), 26.0, 0.04, -0.5, { rot: [-Math.PI / 2, 0, 0], cast: false })); square.userData.ink = false; square.visible = false; // replaced by terrain-painted dirt
  const roadW = add(mesh(new THREE.PlaneGeometry(4.2, 120), M(roadT, { rough: 0.95 }), -78, 0.06, 0, { rot: [-Math.PI / 2, 0, Math.PI / 2], cast: false })); roadW.userData.ink = false; roadW.position.y = ground(-78, 0) + 0.08; roadW.visible = false; // replaced by terrain-painted dirt
  // the bridgehead square: the accident board, the keeper's workbench, a lamp post, crates
  const boardCanvas = document.createElement('canvas'); boardCanvas.width = 640; boardCanvas.height = 800; const bctx = boardCanvas.getContext('2d'); const boardTex = new THREE.CanvasTexture(boardCanvas); boardTex.colorSpace = THREE.SRGBColorSpace;
  let boardKey = '';
  // lines: [{t, zero: 0..1 (a chalk zero drawn after the text, partly), strike: bool, color, size}]
  function setBoard(lines, title = 'CARTS LOST') { const key = JSON.stringify([lines, title]); if (key === boardKey) return; boardKey = key; const c = bctx, w = 640, h = 800;
    c.fillStyle = '#2c3a30'; c.fillRect(0, 0, w, h); const rr = rng(3); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(255,255,255,${0.02 + rr() * 0.03})`; c.beginPath(); c.ellipse(rr() * w, rr() * h, 20 + rr() * 60, 3 + rr() * 6, rr() * 3, 0, 7); c.fill(); }
    c.fillStyle = '#e8b33c'; c.font = 'bold 60px DejaVu Sans'; c.textAlign = 'center'; c.fillText(title, w / 2, 96); c.fillRect(70, 118, w - 140, 6);
    lines.forEach((l, i) => { const y = 215 + i * 118; c.fillStyle = l.color || '#f6f2e6'; c.font = `bold ${l.size || 56}px DejaVu Sans`; c.textAlign = 'left'; c.fillText(l.t, 70, y); const tw = c.measureText(l.t).width;
      if (l.strike) { c.strokeStyle = '#e85a4a'; c.lineWidth = 8; c.beginPath(); c.moveTo(60, y - 18); c.lineTo(80 + tw, y - 22); c.stroke(); }
      if (l.zero) { c.strokeStyle = '#ffffff'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.ellipse(110 + tw + 28, y - 21, 24, 34, 0.12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, l.zero)); c.stroke(); } });
    c.strokeStyle = '#7a5a3a'; c.lineWidth = 30; c.strokeRect(0, 0, w, h); boardTex.needsUpdate = true; }
  const boardG = new THREE.Group(); boardG.position.set(21.2, 0, -6.2); boardG.rotation.y = -0.64; add(boardG);
  boardG.add(boxB(1.6, 2.0, 0.1, M(boardTex, { rough: 0.8 }), 0, 0.9, 0)); for (const x of [-0.75, 0.75]) boardG.add(boxB(0.12, 2.9, 0.12, M('#5a3a22'), x, 0, -0.08));
  const bench = new THREE.Group(); bench.position.set(24.5, 0, 7.7); add(bench); bench.add(boxB(2.2, 0.08, 0.8, M(planks(45, { base: '#8a5a2b', n: 3 })), 0, 0.9, 0)); for (const [x, z] of [[-1, -0.3], [1, -0.3], [-1, 0.3], [1, 0.3]]) bench.add(boxB(0.08, 0.9, 0.08, M('#5a3a22'), x, 0, z));
  bench.add(boxB(0.5, 0.25, 0.3, M('#6a6e78', { metal: 0.6, rough: 0.4 }), 0.6, 0.98, 0)); bench.add(cyl(0.03, 0.03, 0.4, M('#3a3a40', { metal: 0.7 }), -0.4, 0.98, 0.1, { rot: [0, 0, Math.PI / 2] }));
  for (let i = 0; i < 5; i++) add(boxB(0.6, 0.5, 0.6, M(planks(46 + i, { base: ['#b88a5a', '#a87a4a'][i % 2], n: 3 })), 28.0 + (i % 3) * 0.7, (i > 2 ? 0.5 : 0), 8.2 + Math.floor(i / 3) * 0.1, { rot: [0, r() * 0.5, 0] }));
  const lamp = new THREE.Group(); lamp.position.set(20.3, 0, 2.7); add(lamp); lamp.add(cyl(0.06, 0.09, 3.2, M('#1f2a24', { metal: 0.5 }), 0, 0, 0)); lamp.add(boxB(0.34, 0.45, 0.34, M('#ffe0a0', { emissive: '#ffc070', ei: 2.5 }), 0, 3.2, 0, { cast: false })); lamp.add(boxB(0.42, 0.08, 0.42, M('#1f2a24'), 0, 3.65, 0));
  const lampL = new THREE.PointLight('#ffc070', 2.0, 7, 2); lampL.position.set(20.3, 3.4, 2.7); add(lampL);
  // signs (shot 31) and the merchant's cart
  const safeSign = new THREE.Group(); safeSign.position.set(20.8, 0, -2.3); safeSign.rotation.y = 2.13; safeSign.scale.setScalar(0.8); add(safeSign);
  safeSign.add(boxB(2.4, 0.9, 0.08, M(signTex('SAFEST BRIDGE', { w: 900, h: 340, bg: '#f3e8cc', fg: '#2a3a6a', seed: 8, font: 'bold 78px DejaVu Serif', sub: 'IN THE WORLD', border: '#c93a32' })), 0, 1.4, 0)); for (const x of [-1, 1]) safeSign.add(boxB(0.1, 1.9, 0.1, M('#5a3a22'), x, 0, -0.06)); safeSign.visible = false;
  // ---------- carts and mules (3D props) ----------
  function makeCart(color, seed) {
    const g = new THREE.Group(); const rr = rng(seed); const wood = M(planks(700 + seed, { base: color, n: 4 }), { rough: 0.7 });
    const body = new THREE.Group(); g.add(body); body.add(boxB(1.5, 0.12, 2.0, wood, 0, 0.75, 0)); for (const x of [-0.75, 0.75]) body.add(boxB(0.08, 0.5, 2.0, wood, x, 0.87, 0)); body.add(boxB(1.5, 0.5, 0.08, wood, 0, 0.87, -1.0)); body.add(boxB(1.5, 0.5, 0.08, wood, 0, 0.87, 1.0));
    for (let i = 0; i < 3; i++) body.add(boxB(0.5 + rr() * 0.3, 0.4, 0.5, M(['#c8a46a', '#d8c8a0', '#a8c070'][i]), (rr() - 0.5) * 0.6, 0.87, -0.5 + i * 0.5)); // goods
    const wheels = []; for (const x of [-0.85, 0.85]) { const w = new THREE.Group(); w.position.set(x, 0.6, 0.1); const t = mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 24), M('#3a2a1c', { rough: 0.6 }), 0, 0, 0, { rot: [0, Math.PI / 2, 0] }); w.add(t); for (let k = 0; k < 6; k++) w.add(box(0.05, 1.05, 0.05, M('#5a3a22'), 0, 0, 0, { rot: [k * Math.PI / 6, 0, 0] })); g.add(w); wheels.push(w); }
    for (const x of [-0.45, 0.45]) g.add(box(0.07, 0.07, 1.8, wood, x, 0.85, 1.9)); // shafts
    // the mule: body, legs, neck, head, ears, tail (stylised, ink outlined like a prop)
    const mule = new THREE.Group(); mule.position.set(0, 0, 2.6); g.add(mule); const fur = M(['#7a6a5a', '#8a7058', '#6a5a4e'][seed % 3], { rough: 0.85 });
    const torso = sph(0.45, fur, 0, 1.15, 0); torso.scale.set(0.85, 0.9, 1.55); mule.add(torso);
    const legs = []; for (const [x, z] of [[-0.22, 0.45], [0.22, 0.45], [-0.22, -0.45], [0.22, -0.45]]) { const l = new THREE.Group(); l.position.set(x, 1.0, z); l.add(cyl(0.06, 0.07, 1.0, fur, 0, -1.0, 0)); l.add(cyl(0.08, 0.09, 0.1, M('#2a2018'), 0, -1.0, 0)); mule.add(l); legs.push(l); }
    const neck = cyl(0.17, 0.24, 0.7, fur, 0, 1.25, 0.6); neck.rotation.x = 0.7; mule.add(neck); const head = sph(0.22, fur, 0, 1.75, 0.95); head.scale.set(0.8, 0.85, 1.5); mule.add(head);
    for (const x of [-0.1, 0.1]) { const e = mesh(new THREE.ConeGeometry(0.06, 0.4, 6), fur, x, 2.0, 0.85); e.rotation.z = x * 2; mule.add(e); }
    mule.add(sph(0.025, M('#111'), -0.15, 1.82, 1.1)); mule.add(sph(0.025, M('#111'), 0.15, 1.82, 1.1)); const tail = cyl(0.03, 0.04, 0.6, fur, 0, 1.0, -0.75); tail.rotation.x = -0.3; mule.add(tail);
    // reins from the mule's head back to the driver's seat
    const reinPts = [new THREE.Vector3(0, 1.7, 3.6), new THREE.Vector3(0, 1.3, 2.0), new THREE.Vector3(0, 1.15, 0.9)];
    const reinM = M('#4a2a1a'); const reins = [0, 1].map(() => { const m2 = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(reinPts), 12, 0.014, 4), reinM, 0, 0, 0); g.add(m2); return m2; });
    const shafts = g.children.filter(o => o.geometry && o.geometry.parameters && o.geometry.parameters.depth === 1.8);
    // reins run from the mule's bit to the driver's hands (world points), sagging when slack, straight when gripped
    function setReins(hands, taut = 0) { g.updateMatrixWorld(); const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
      reins.forEach((rm, i) => { const bit = new THREE.Vector3(i ? 0.1 : -0.1, 1.68, 3.62); let hand = hands && hands[i] ? hands[i].clone().applyMatrix4(inv) : new THREE.Vector3(i ? 0.25 : -0.25, 1.2, 0.8);
        const mid = bit.clone().lerp(hand, 0.5); mid.y -= 0.25 * (1 - taut); rm.geometry.dispose(); rm.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(bit, mid, hand), 14, 0.014, 4); }); }
    setReins(null);
    g.userData = { wheels, legs, mule, body, tail, reins, shafts, setReins };
    return g;
  }
  const stall = makeCart('#b84a2a', 5); add(stall);
  { const awnT = canvasTex('awning', 256, 128, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f3ead2' : '#c93a32'; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, h * 0.8, w, h * 0.2); });
    for (const [x, z] of [[-0.72, -0.95], [0.72, -0.95], [-0.72, 0.95], [0.72, 0.95]]) stall.add(boxB(0.06, 1.5, 0.06, M('#5a3a22'), x, 0.85, z));
    const aw = mesh(new THREE.PlaneGeometry(1.9, 2.3, 4, 1), M(awnT, { side: THREE.DoubleSide, rough: 0.8 }), 0, 2.45, 0, { rot: [-Math.PI / 2, 0, Math.PI / 2] }); stall.add(aw); aw.rotation.x = -Math.PI / 2 + 0.12;
    const tag = boxB(1.2, 0.36, 0.04, M(signTex("OSKAR'S GOODS", { w: 512, h: 150, bg: '#2a4a3a', fg: '#f3e2a8', seed: 9, font: 'bold 64px DejaVu Serif' })), 0, 2.0, 1.02); stall.add(tag);
    for (let i = 0; i < 4; i++) stall.add(cyl(0.12, 0.1, 0.22, M(['#c87a3a', '#7a9a4a', '#d8b04a', '#8a4a7a'][i], { rough: 0.5 }), -0.5 + i * 0.33, 1.37, 0.75)); }
  const carts = [makeCart('#a8794a', 1), makeCart('#8a5a3a', 2), makeCart('#b88a5a', 3), makeCart('#7a5a3a', 4)]; carts.forEach(c => { c.visible = false; add(c); });
  function poseCart(c, x, z, heading, dist, fall, parts = {}) { // heading: angle the cart faces; dist: metres travelled (wheel roll); fall: optional tumble
    c.visible = true; const onB2 = Math.abs(z + 180) < 4; // the far bridge sets its own height
    const fx_ = Math.sin(heading), fz_ = Math.cos(heading); const gF = onB2 ? 0 : groundAt(x + fx_ * 2.4, z + fz_ * 2.4), gB = onB2 ? 0 : groundAt(x - fx_ * 0.9, z - fz_ * 0.9), gC = onB2 ? 0 : groundAt(x, z);
    c.position.set(x, fall ? fall.y : Math.max(gC, (gF + gB) / 2), z); c.rotation.set(fall ? 0 : -Math.atan2(gF - gB, 3.3), heading, 0, 'YXZ'); if (fall) { c.rotation.x = fall.rx || 0; c.rotation.z = fall.rz || 0; }
    const u = c.userData; u.mule.visible = parts.mule !== false; u.body.visible = parts.body !== false; u.wheels.forEach(w => (w.visible = parts.body !== false)); u.shafts.forEach(s => (s.visible = parts.shafts !== false)); u.reins.forEach(r => (r.visible = parts.reins !== false));
    c.userData.wheels.forEach(w => (w.rotation.x = dist / 0.55)); c.userData.legs.forEach((l, i) => (l.rotation.x = Math.sin(dist * 2.6 + (i % 2 ? Math.PI : 0) + (i > 1 ? 1.2 : 0)) * 0.35)); c.userData.tail.rotation.z = Math.sin(dist * 3) * 0.2; }
  // ---------- the railed bridge down the canyon (z = -180), always fully railed ----------
  const bridge2 = bridge.clone(true); bridge2.position.set(CZ(-180), 0, -180); bridge2.scale.set((HW(-180) * 2 + 2) / deckL, 1, 1); bridge2.position.y = ground(CZ(-180) + HW(-180) + 6, -180) - 0.2; add(bridge2);
  const cart2 = makeCart('#9a6a3a', 9); add(cart2); cart2.visible = false;
  const rails2 = railings.map(rl => bridge2.children[bridge.children.indexOf(rl.g)]); const rails2p = rails2.map(g => g.position.clone());
  // ---------- the frost pond above the village (ice example) ----------
  const ice = add(mesh(new THREE.CircleGeometry(8.5, 48), new THREE.MeshPhysicalMaterial({ color: '#cfe6f2', roughness: 0.08, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.05 }), 62, 0.18, 48, { rot: [-Math.PI / 2, 0, 0], cast: false })); ice.userData.ink = false;
  const frostT = canvasTex('frostrim', 512, 512, (c, w) => { const rr = rng(6); c.clearRect(0, 0, w, w); for (let i = 0; i < 2500; i++) { const a = rr() * Math.PI * 2, d = w * (0.33 + rr() * 0.17); c.fillStyle = `rgba(240,248,255,${0.3 + rr() * 0.5})`; c.fillRect(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d, 2 + rr() * 3, 2 + rr() * 3); } for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1; c.beginPath(); const x = w / 2 + (rr() - 0.5) * w * 0.5, y = w / 2 + (rr() - 0.5) * w * 0.5; c.moveTo(x, y); c.lineTo(x + (rr() - 0.5) * 60, y + (rr() - 0.5) * 60); c.stroke(); } });
  const frost = add(plane(22, 22, new THREE.MeshStandardMaterial({ map: frostT, transparent: true, depthWrite: false, roughness: 0.6 }), 62, 0.2, 48, { rot: [-Math.PI / 2, 0, 0] })); frost.userData.fx = true;
  for (let i = 0; i < 60; i++) { const a = r() * Math.PI * 2, d = 8.6 + r() * 1.5; const reed = cyl(0.015, 0.02, 0.8 + r() * 0.7, M(['#8a8a5a', '#a89a6a', '#6a7a4a'][i % 3]), 62 + Math.cos(a) * d, 0.1, 48 + Math.sin(a) * d); reed.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3); add(reed); }
  for (let i = 0; i < 12; i++) { const a = r() * Math.PI * 2, d = 9.5 + r() * 2; const rk = sph(0.3 + r() * 0.4, M('#8a8680', { rough: 0.95 }), 62 + Math.cos(a) * d, 0.1, 48 + Math.sin(a) * d); rk.scale.y = 0.6; rk.userData.ink = false; add(rk); }
  // ---------- birds circling over the canyon (life in the background)
  const birdM = new THREE.MeshBasicMaterial({ color: '#2a2230', side: THREE.DoubleSide, fog: true }); const birds = [];
  for (let i = 0; i < 9; i++) { const b = new THREE.Group(); for (const s of [-1, 1]) { const wg = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0.12), new THREE.Vector3(s * 0.55, 0, 0), new THREE.Vector3(0, 0, -0.1)]), birdM); wg.userData.s = s; b.add(wg); }
    b.userData = { r: 14 + r() * 30, y: -30 - r() * 100 + (i < 3 ? 60 : 0), z: -60 + r() * 120, ph: r() * 6, sp: 0.15 + r() * 0.1, sz: 1 + r() }; b.scale.setScalar(b.userData.sz * 1.4); b.userData.ink = false; add(b); birds.push(b); }
  // chimney smoke (soft puffs drifting downwind)
  const smokeT = canvasTex('smoke', 128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(235,225,225,0.55)'); g.addColorStop(1, 'rgba(235,225,225,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }, { repeat: [1, 1] });
  const smokes = []; S.updateMatrixWorld(true); S.traverse(o => { if (o.geometry && o.geometry.type === 'CylinderGeometry' && o.material.color && o.material.color.getHexString() === 'b8583a') { const p = new THREE.Vector3(); o.getWorldPosition(p); smokes.push(p); } });
  const puffs = []; smokes.slice(0, 18).forEach((p, j) => { for (let k = 0; k < 5; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false })); sp.userData = { o: p, k, j }; sp.userData.fx = true; add(sp); puffs.push(sp); } });
  // ---------- light: low dawn sun from the east, sky fill, lamp ----------
  const sun = new THREE.DirectionalLight('#ffc890', 3.8); add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
  const hemi = new THREE.HemisphereLight('#9aa8e0', '#7a5a5a', 0.7); add(hemi);
  // the shadow camera follows the shot (focus point + size), set by the shot each frame
  function aimSun(target, size) { sun.target.position.set(...target); sun.position.copy(sun.target.position).add(sunDir.clone().multiplyScalar(220)); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 20, far: 600 }); sun.shadow.camera.updateProjectionMatrix(); }
  aimSun([0, 0, 0], 40);
  // ---------- autumn leaves (a year later): blown across the bridgehead in the wind ----------
  const leafG = new THREE.PlaneGeometry(0.09, 0.06); const leafM = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 });
  const leaves = new THREE.InstancedMesh(leafG, leafM, 260); leaves.castShadow = true; leaves.userData.ink = false; add(leaves); const lc = new THREE.Color(); const leafSeed = [];
  for (let i = 0; i < 260; i++) { leafSeed.push([r(), r(), r(), r()]); leaves.setColorAt(i, lc.set(['#d8732a', '#c8502a', '#e8a83a', '#a8452a', '#d89a3a'][i % 5])); }
  const leafBed = []; for (let i = 0; i < 500; i++) { const x = 17 + r() * 14, z = -10 + r() * 16; leafBed.push([x, z, r() * 6, i % 5]); }
  const bed = new THREE.InstancedMesh(leafG, leafM, leafBed.length); bed.receiveShadow = true; bed.userData.ink = false; { const mm = new THREE.Matrix4(), q = new THREE.Quaternion(); leafBed.forEach(([x, z, a, k], i) => { q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, a)); mm.compose(new THREE.Vector3(x, 0.07, z), q, new THREE.Vector3(1.4, 1.4, 1.4)); bed.setMatrixAt(i, mm); bed.setColorAt(i, lc.set(['#c8602a', '#b8402a', '#d8983a', '#98452a', '#c88a3a'][k])); }); } add(bed);
  // ---------- ice: clear dark ice with white cracks, trapped bubbles and frosted patches; a crack decal under a careful foot ----------
  const iceT = canvasTex('ice', 1024, 1024, (c, w) => { const rr = rng(21); const g = c.createRadialGradient(w / 2, w / 2, 10, w / 2, w / 2, w / 2); g.addColorStop(0, '#5a7f98'); g.addColorStop(0.7, '#86a8bc'); g.addColorStop(1, '#d8e8f0'); c.fillStyle = g; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 60; i++) { const x = rr() * w, y = rr() * w, rad = 30 + rr() * 120; const gg = c.createRadialGradient(x, y, 2, x, y, rad); gg.addColorStop(0, 'rgba(235,245,250,0.55)'); gg.addColorStop(1, 'rgba(235,245,250,0)'); c.fillStyle = gg; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + rr() * 0.5})`; c.beginPath(); c.arc(rr() * w, rr() * w, 0.8 + rr() * 2.2, 0, 7); c.fill(); }
    c.lineCap = 'round'; for (let i = 0; i < 26; i++) { let x = rr() * w, y = rr() * w, a = rr() * 6.28; c.strokeStyle = `rgba(255,255,255,${0.35 + rr() * 0.4})`; c.lineWidth = 1 + rr() * 1.6; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 12; k++) { a += (rr() - 0.5) * 0.9; x += Math.cos(a) * 18; y += Math.sin(a) * 18; c.lineTo(x, y); } c.stroke(); } });
  ice.material.map = iceT; ice.material.color.set('#ffffff'); ice.material.roughness = 0.3; ice.material.clearcoat = 0.5; ice.material.clearcoatRoughness = 0.15; ice.material.envMapIntensity = 0.45; ice.material.needsUpdate = true;
  const crackT = canvasTex('crack', 512, 512, (c, w) => { const rr = rng(23); c.clearRect(0, 0, w, w); c.lineCap = 'round'; for (let i = 0; i < 9; i++) { let x = w / 2, y = w / 2, a = i / 9 * 6.28 + rr() * 0.4; c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (rr() - 0.5) * 0.7; x += Math.cos(a) * 26; y += Math.sin(a) * 26; c.lineTo(x, y); } c.stroke(); } }, { repeat: [1, 1] });
  const crack = add(plane(1.6, 1.6, new THREE.MeshBasicMaterial({ map: crackT, transparent: true, depthWrite: false, opacity: 0 }), 0, 0.21, 0, { rot: [-Math.PI / 2, 0, 0] })); crack.userData.fx = true; crack.visible = false;
  const rail0 = railings.map(rl => ({ p: rl.g.position.clone() }));
  const ribbonAt = new THREE.Vector3(-17 + 15 * 34 / 16 + 0.12, 0, -1.55);
  function groundAt(x, z) {
    if (Math.abs(x) <= 17.05 && Math.abs(z) <= 1.6) return 0;                       // plank deck
    if (Math.abs(x) > 17 && Math.abs(x) < 19.8 && Math.abs(z) < 2.6) return -0.1 + 0.1 * Math.min(1, (Math.abs(x) - 17) / 0.4) * 0; // abutment top
    if (Math.hypot(x - 62, z - 48) < 8.5) return 0.185;                               // pond ice
    return ground(x, z);
  }
  const state = {};
  const world = { scene: S, sun, sunDir, practicals: [{ pos: new THREE.Vector3(20.3, 3.4, 2.7), color: '#ffc070', range: 4, amt: 0.4 }], state, aimSun, groundAt, railings, pileParts, loose, loosePool, carts, poseCart, makeCart, cart2, stall, bridge, bridge2, setBoard, safeSign, flag, ground, CZ, HW, hall, workshop, cottage, ribbon, crack, ice,
    // everything a shot can change goes back to its resting state first (frames render in any order)
    reset() {
      railings.forEach((rl, i) => { rl.g.visible = true; rl.g.position.copy(rail0[i].p); rl.g.rotation.set(0, 0, 0); });
      [...carts, cart2].forEach(c => { c.visible = false; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); });
      poseCart(stall, 30.6, -6.9, Math.PI / 2 + 0.1, 0); stall.userData.setReins(null);
      [loose, ...loosePool].forEach(l => { l.visible = false; l.rotation.set(0, 0, 0); });
      pileParts.forEach(p => (p.visible = false)); safeSign.visible = false; leaves.visible = false; bed.visible = false; ribbon.visible = false; crack.visible = false;
      setBoard([{ t: 'WEEK 1:  I' }, { t: 'WEEK 2:  I' }, { t: 'WEEK 3:  II' }, { t: 'WEEK 4:  I' }]);
    },
    // which railing sections stand: fn(side (-1 north, +1 south), k (0 = west end .. 15 = east end)) -> bool
    railFx(fx) { if (!fx) return; const rl = railings[fx.idx]; if (fx.t !== undefined) { const t = fx.t; rl.g.position.set(rail0[fx.idx].p.x - t * 1.5, -4.9 * Math.max(0, t - 0.15) ** 2 + t * 0.8, rail0[fx.idx].p.z + rl.side * t * 3.2); rl.g.rotation.set(rl.side * t * 4, t * 1.2, t * 2.5); }
      if (fx.shake !== undefined) { const k = Math.max(0, 1 - fx.shake / 20); rl.g.position.z = rail0[fx.idx].p.z + Math.sin(fx.shake * 2.7) * 0.03 * k; rl.g.rotation.x = Math.sin(fx.shake * 3.1) * 0.04 * k; } },
    b2Fx(fx) { rails2.forEach((g, i) => { g.position.copy(rails2p[i]); g.rotation.set(0, 0, 0); g.visible = true; }); if (!fx) return; const sx = bridge2.scale.x; const k = Math.max(0, Math.min(15, Math.floor(((fx.x - bridge2.position.x) / sx + 17) / (34 / 16)))); const g = rails2[16 + k]; const t = fx.t;
      g.position.set(rails2p[16 + k].x + t * 1.2, rails2p[16 + k].y + t * 0.6 - 4.9 * Math.max(0, t - 0.1) ** 2, rails2p[16 + k].z + t * 3.5); g.rotation.set(t * 3, t, t * 2); },
    rails(fn) { railings.forEach((rl, i) => { rl.g.visible = !!fn(rl.side, i % 16); }); },
    railIndex(side, k) { return (side < 0 ? 0 : 16) + k; },
    pile(n) { pileParts.forEach((p, i) => (p.visible = i < n)); },
    showRibbon() { ribbon.visible = true; ribbon.position.copy(ribbonAt); },
    autumn(t) { bed.visible = true; leaves.visible = true; const mm = new THREE.Matrix4(), q = new THREE.Quaternion();
      leafSeed.forEach(([a, b, c2, d], i) => { const life = 6 + c2 * 4; const tt = (t + a * life) % life; const x0 = 12 + b * 14, z0 = -12 + d * 16;
        const x = x0 + tt * 1.4 + Math.sin(tt * 2 + i) * 0.4, z = z0 + tt * 0.5 + Math.cos(tt * 1.7 + i) * 0.3, y = Math.max(0.05, 4.5 - tt * 0.75 + Math.sin(tt * 3 + i) * 0.15);
        q.setFromEuler(new THREE.Euler(tt * 3 + i, tt * 2.3, tt * 1.7)); mm.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1.4, 1.4, 1.4)); leaves.setMatrixAt(i, mm); }); leaves.instanceMatrix.needsUpdate = true; },
    iceCrack(x, z, k) { crack.visible = k > 0.01; crack.position.set(x, 0.21, z); crack.material.opacity = Math.min(1, k); crack.scale.setScalar(0.4 + 0.6 * k); },
    charLight: { key: '#ffe0b8', shade: '#5a6aa0', shadeAmt: 0.42 },
    update(t) { uTime.value = t; flag.rotation.y = Math.sin(t * 2.1) * 0.15; const p = flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(t * 5 + x * 3) * 0.08 * (x + 0.8)); } p.needsUpdate = true;
      clouds.forEach(({ cl, a, d }, i) => { const aa = a + t * 0.002; cl.position.x = Math.sin(aa) * d; cl.position.z = Math.cos(aa) * d; cl.lookAt(0, cl.position.y, 0); });
      mists.forEach((m, i) => { m.position.x = CZ(m.position.z) + Math.sin(t * 0.1 + i) * 2; m.material.opacity = 0.5 + 0.3 * Math.sin(t * 0.2 + i); });
      birds.forEach((b, i) => { const u = b.userData; const a = u.ph + t * u.sp; b.position.set(CZ(u.z) + Math.cos(a) * u.r, u.y + Math.sin(t * 0.3 + i) * 2, u.z + Math.sin(a) * u.r); b.rotation.set(0, -a, 0);
        const flap = Math.sin(t * 9 + i * 1.7) * (Math.sin(t * 0.7 + i) > 0.2 ? 0.6 : 0.08); b.children.forEach(wg => (wg.rotation.z = wg.userData.s * flap)); });
      puffs.forEach(sp => { const { o, k, j } = sp.userData; const life = 5; const tt = ((t + k * life / 5 + j * 0.37) % life) / life; sp.position.set(o.x + tt * 3.2 * 0.9 + Math.sin(tt * 6 + j) * 0.2, o.y + 0.3 + tt * 3.5, o.z + tt * 3.2 * 0.4); sp.scale.setScalar(0.5 + tt * 2.2); sp.material.opacity = Math.sin(tt * Math.PI) * 0.7; });
    },
  };
  return world;
}
