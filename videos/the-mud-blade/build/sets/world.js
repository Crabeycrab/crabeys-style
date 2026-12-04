// The world of "The Mud Blade" (one map, metres). A row of open-front smithies faces a walled gravel courtyard.
// KAITO'S forge (x -11..-1) and GORO'S bigger, richer forge next door (x 0..10) have their fronts at z = 0 facing +z.
// Wall to wall along the row: a storehouse, a tea house, more houses; tiled roofs and pines rise behind every wall.
// The courtyard (z 0..21) holds the test: a straw-and-bamboo target on a post and an iron block on a stump at TEST,
// and the lord's raised dais at z 17.5 facing the forges, with a crest curtain and tall banners.
// Inside a forge: a clay hearth with glowing coals, real fire light and rising sparks, a box bellows, an anvil on a
// stump, a quench trough of water, a workbench with the clay bucket, tools and blades on the walls.
// The sword is one rig: it bends (curve), takes clay on the edge and the back, glows per region, gets a nick, shatters.
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph, plane } from '../lib/build.js';
import { canvasTex, rng, painted, planks, roofTiles } from '../lib/paint.js';
import { uTime } from './nature.js';

export const KF = { x0: -11, x1: -1, d: 9 }, GF = { x0: 0, x1: 10, d: 9 };
export const HEARTH = new THREE.Vector3(-9.0, 0, -6.6), ANVIL = new THREE.Vector3(-6.4, 0, -4.4), TROUGH = new THREE.Vector3(-3.6, 0, -5.8), BENCH = new THREE.Vector3(-6.2, 0, -8.0);
export const GHEARTH = new THREE.Vector3(3.0, 0, -6.4), GANVIL = new THREE.Vector3(5.2, 0, -4.2), COINS = new THREE.Vector3(7.8, 0, -3.0);
export const TEST = new THREE.Vector3(0, 0, 9.5), DAIS = new THREE.Vector3(0, 0, 17.5), DUMMY = new THREE.Vector3(-1.6, 0, 6.6);
export function ground() { return 0; }
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

export function buildWorld() {
  const S = new THREE.Scene(); const r = rng(9191); const add = (...o) => { o.forEach(x => S.add(x)); return o[0]; };
  // ---------- sky and sun: a clear warm morning ----------
  const skyT = canvasTex('skyMud', 1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a7ad0'); g.addColorStop(0.4, '#9cc6ee'); g.addColorStop(0.49, '#f2e4cc'); g.addColorStop(0.53, '#e6d6bc'); g.addColorStop(1, '#a89478'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const rr = rng(4); for (let i = 0; i < 30; i++) { const x = rr() * w, y = h * (0.12 + rr() * 0.28), rx = 40 + rr() * 100; const cg = c.createRadialGradient(x, y, 2, x, y, rx); cg.addColorStop(0, 'rgba(255,255,255,0.6)'); cg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = cg; c.beginPath(); c.ellipse(x, y, rx, rx * 0.35, 0, 0, 7); c.fill(); } });
  skyT.mapping = THREE.EquirectangularReflectionMapping; S.background = skyT; S.environment = skyT; S.environmentIntensity = 0.7;
  S.fog = new THREE.Fog('#e6d6bc', 60, 700);
  const sun = new THREE.DirectionalLight('#ffe0b0', 4.0); add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  const hemi = new THREE.HemisphereLight('#b8d0f0', '#a08a70', 0.75); add(hemi);
  const state = { sunDir: new THREE.Vector3(-0.45, 0.55, 0.7).normalize(), time: 'day' };
  const lampPos = []; const L = (x, y, z, col, i, rr, o = {}) => { const l = { p: new THREE.Vector3(x, y, z), col, i, r: rr, ...o }; lampPos.push(l); return l; };

  // ---------- materials ----------
  const earthT = canvasTex('mEarth', 1024, 1024, (c, w, h) => { const rr = rng(11); c.fillStyle = '#6a5642'; c.fillRect(0, 0, w, h); for (let i = 0; i < 30000; i++) { const v = rr(); c.fillStyle = v < 0.5 ? 'rgba(40,30,22,0.35)' : 'rgba(150,126,98,0.3)'; c.fillRect(rr() * w, rr() * h, 2 + rr() * 3, 2 + rr() * 3); }
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(20,14,10,0.18)'; c.beginPath(); c.ellipse(rr() * w, rr() * h, 30 + rr() * 80, 20 + rr() * 50, rr() * 3, 0, 7); c.fill(); } }, { repeat: [6, 6] });
  const gravelT = canvasTex('mGravel', 1024, 1024, (c, w, h) => { const rr = rng(12); c.fillStyle = '#c8bca8'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = 150 + rr() * 90; c.fillStyle = `rgb(${v},${v - 8},${v - 20})`; c.beginPath(); c.arc(rr() * w, rr() * h, 1.5 + rr() * 3.5, 0, 7); c.fill(); }
    for (let i = 0; i < 3000; i++) { c.fillStyle = 'rgba(60,50,40,0.35)'; c.beginPath(); c.arc(rr() * w, rr() * h, 1.2, 0, 7); c.fill(); } }, { repeat: [24, 24] });
  const plasterT = painted(1301, '#f2ece0', { grimeAmt: 0.18, streak: 0.04 });
  const woodD = M(planks(1302, { base: '#4a3424', n: 8, vertical: true, nails: false }), { rough: 0.8 }), woodL = M(planks(1303, { base: '#8a6440', n: 6, nails: false }), { rough: 0.7 });
  const beamM = M('#3a281c', { rough: 0.7 }), tileM = M(roofTiles(1304, { base: '#4a4e58', rows: 16, cols: 12 }), { rough: 0.55, metal: 0.1 }), plasterM = M(plasterT, { rough: 0.9 });
  const ironM = M('#2e3034', { metal: 0.7, rough: 0.45 }), clayM = M('#9a8a72', { rough: 0.95 }), hearthM = M(painted(1305, '#8a6a52', { grimeAmt: 0.5 }), { rough: 0.95 }), strawT = canvasTex('mStraw', 256, 256, (c, w, h) => { const rr = rng(13); c.fillStyle = '#c8b070'; c.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { c.strokeStyle = `rgba(${120 + rr() * 80},${100 + rr() * 60},40,0.5)`; c.beginPath(); const y = rr() * h; c.moveTo(0, y); c.lineTo(w, y + (rr() - 0.5) * 8); c.stroke(); } }, { repeat: [3, 2] });
  const steelM = () => new THREE.MeshStandardMaterial({ color: '#c8ced6', metalness: 0.85, roughness: 0.28, emissive: '#000000', envMapIntensity: 0.45 });

  // ---------- ground: earth floors in the forges, raked gravel in the courtyard, a stone path to the dais ----------
  { const g = add(mesh(new THREE.PlaneGeometry(60, 30), M(gravelT, { rough: 0.95 }), 0, 0, 10, { rot: [-Math.PI / 2, 0, 0], cast: false })); g.userData.ink = false;
    const back = add(mesh(new THREE.PlaneGeometry(600, 600), M('#8a7a62', { rough: 0.95 }), 0, -0.02, 0, { rot: [-Math.PI / 2, 0, 0], cast: false })); back.userData.ink = false;
    for (let k = 0; k < 9; k++) add(boxB(0.9 + hash(k) * 0.3, 0.05, 0.7, M('#8a8680', { rough: 0.8 }), (hash(k, 2) - 0.5) * 0.4, 0, 11.5 + k * 0.75)); }

  // ---------- builders ----------
  function gableRoof(cx, cz, w, d, hEave, pitch, mat = tileM, dir = 'x') { const g = new THREE.Group(); const half = (dir === 'x' ? d : w) / 2 + 0.6, run = half / Math.cos(pitch), len = (dir === 'x' ? w : d) + 1.2;
    for (const s of [-1, 1]) { const p = box(dir === 'x' ? len : 0.12, 0.12, dir === 'x' ? run : len, mat, 0, 0, 0); if (dir === 'x') { p.geometry = new THREE.BoxGeometry(len, 0.14, run); p.rotation.x = s * pitch; p.position.set(cx, hEave + Math.sin(pitch) * run / 2, cz + s * Math.cos(pitch) * run / 2 - s * 0.6 * 0); }
      else { p.geometry = new THREE.BoxGeometry(run, 0.14, len); p.rotation.z = -s * pitch; p.position.set(cx + s * Math.cos(pitch) * run / 2, hEave + Math.sin(pitch) * run / 2, cz); } g.add(p); }
    const ridgeY = hEave + Math.sin(pitch) * run; g.add(box(dir === 'x' ? len : 0.3, 0.3, dir === 'x' ? 0.3 : len, M('#2a2c32', { rough: 0.5 }), cx, ridgeY, cz)); add(g); return g; }
  function house(x0, x1, z0, z1, h, wallMat = plasterM, roofH = 0.5) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    add(boxB(w, h, d, wallMat, cx, 0, cz)); add(boxB(w + 0.04, 0.9, d + 0.04, woodD, cx, 0, cz));
    for (let x = x0 + 0.6; x < x1 - 0.4; x += 1.8) add(boxB(0.14, h, 0.14, beamM, x, 0, z1 + 0.02));
    add(boxB(w + 0.1, 0.2, 0.2, beamM, cx, h - 0.25, z1 + 0.05)); gableRoof(cx, cz, w, d, h, roofH); }
  function pine(x, z, hgt) { const g = new THREE.Group(); g.position.set(x, 0, z); add(g); g.add(cyl(0.12, 0.2, hgt * 0.55, M('#4a3020', { rough: 0.9 }), 0, 0, 0));
    for (let k = 0; k < 4; k++) { const rr2 = (1.6 - k * 0.3) * hgt / 7; const c = mesh(new THREE.SphereGeometry(rr2, 10, 6), M(['#2e5a34', '#386a3a', '#2a4e30', '#3a6e40'][k], { rough: 0.85 }), (hash(x, k) - 0.5) * 1.2, hgt * (0.45 + k * 0.15), (hash(z, k) - 0.5) * 1.2); c.scale.y = 0.45; g.add(c); } }
  function wall(x0, z0, x1, z1, h = 2.6) { const len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = -ang; add(g);
    g.add(boxB(len, h, 0.5, plasterM, 0, 0, 0)); g.add(boxB(len + 0.02, 0.7, 0.54, M('#3a3a3e', { rough: 0.8 }), 0, 0, 0)); const cap = box(len + 0.4, 0.14, 1.1, tileM, 0, h + 0.15, 0); g.add(cap); g.add(box(len + 0.4, 0.2, 0.24, M('#2a2c32'), 0, h + 0.3, 0)); }

  // ---------- the smithy row (fronts at z = 0) ----------
  function forge(F, rich) { const { x0, x1, d } = F; const cx = (x0 + x1) / 2, H = 3.4; const g = new THREE.Group(); add(g);
    g.add(boxB(x1 - x0, 0.02, d, M(earthT, { rough: 0.95 }), cx, 0, -d / 2));
    g.add(boxB(x1 - x0, H, 0.2, woodD, cx, 0, -d)); for (const x of [x0, x1]) g.add(boxB(0.2, H, d, woodD, x, 0, -d / 2));
    for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 4) g.add(boxB(0.24, H + 0.2, 0.24, beamM, x, 0, 0)); g.add(boxB(x1 - x0 + 0.3, 0.32, 0.3, beamM, cx, H - 0.1, 0));
    for (let z = -d + 1; z < 0; z += 2) g.add(boxB(x1 - x0, 0.2, 0.2, beamM, cx, H, z));             // ceiling beams
    g.add(boxB(x1 - x0, 0.06, d, M(planks(1310 + (rich ? 1 : 0), { base: '#2e2018', n: 10, nails: false }), { rough: 0.9 }), cx, H + 0.2, -d / 2));
    gableRoof(cx, -d / 2, x1 - x0, d, H + 0.26, 0.5);
    // noren curtain over the doorway, the shop's crest on it
    const nT = canvasTex('noren' + rich, 512, 256, (c, w, h) => { c.fillStyle = rich ? '#7a1e2a' : '#1e2e4a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 1; k < 4; k++) c.fillRect(k * w / 4 - 3, 0, 6, h); c.strokeStyle = rich ? '#f2c040' : '#f2ece0'; c.lineWidth = 16; c.beginPath(); c.arc(w / 2, h * 0.45, 62, 0, 7); c.stroke();
      if (rich) { c.fillStyle = '#f2c040'; c.fillRect(w / 2 - 12, h * 0.45 - 50, 24, 100); c.fillRect(w / 2 - 50, h * 0.45 - 12, 100, 24); } else { c.beginPath(); c.moveTo(w / 2 - 40, h * 0.45 + 30); c.lineTo(w / 2, h * 0.45 - 40); c.lineTo(w / 2 + 40, h * 0.45 + 30); c.stroke(); } });
    for (const s of [-1, 1]) { const n = plane(1.4, 0.9, M(nT, { rough: 0.9, side: THREE.DoubleSide }), cx + s * 0.75 + (rich ? 2.5 : -2.5), H - 0.65, 0.18); g.add(n); }
    // hanging sign board over the front
    const sT = canvasTex('fsign' + rich, 512, 160, (c, w, h) => { c.fillStyle = rich ? '#2a1a10' : '#5a3a22'; c.fillRect(0, 0, w, h); c.strokeStyle = rich ? '#f2c040' : '#c8a878'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = rich ? '#f2c040' : '#f2e8d0'; c.font = 'bold 84px DejaVu Serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(rich ? 'GORO' : 'KAITO', w / 2, h / 2 + 4); });
    g.add(box(2.6, 0.8, 0.1, M(sT, { rough: 0.6 }), cx, H + 0.75, 0.25));
    // tools and blades on the walls
    const rackT = canvasTex('rack' + rich, 1024, 512, (c, w, h) => { c.fillStyle = '#3a281c'; c.fillRect(0, 0, w, h); for (let k = 0; k < 9; k++) { const x = 60 + k * 105; c.fillStyle = '#20140c'; c.fillRect(x - 6, 30, 12, h - 60); c.fillStyle = k % 3 === 0 ? '#8a8e96' : '#5a5e66'; c.fillRect(x - 30, 80 + (k % 2) * 30, 60, 22); c.fillRect(x - 6, 100, 12, 250); }
      c.fillStyle = '#c8ced6'; for (let k = 0; k < 4; k++) { c.save(); c.translate(120 + k * 230, 420); c.rotate(-0.05); c.fillRect(0, 0, 200, 10); c.fillStyle = '#2a1a10'; c.fillRect(-60, -2, 60, 14); c.fillStyle = '#c8ced6'; c.restore(); } }, { repeat: [1, 1] });
    g.add(box(5.5, 2.0, 0.05, M(rackT, { rough: 0.8 }), cx + 1.2, 1.4, -d + 0.14));
    return g; }
  const kg = forge(KF, false), gg = forge(GF, true);
  // Kaito's interior: hearth, bellows, anvil, trough, bench with the clay bucket
  function hearth(P, big) { const g = new THREE.Group(); g.position.copy(P); add(g); const w = big ? 2.2 : 1.6;
    g.add(boxB(w, 0.8, 1.3, hearthM, 0, 0, 0)); g.add(boxB(w * 0.7, 0.06, 0.8, M('#1a1210'), 0, 0.8, 0));
    const coalM = new THREE.MeshStandardMaterial({ color: '#2a1a12', emissive: '#ff5a10', emissiveIntensity: 2.2, roughness: 0.9 });
    for (let k = 0; k < (big ? 40 : 26); k++) { const c = sph(0.06 + hash(k, P.x) * 0.05, coalM, (hash(k, 1) - 0.5) * w * 0.62, 0.86, (hash(k, 2) - 0.5) * 0.7, { seg: 6, seg2: 4 }); c.userData.ink = false; c.castShadow = false; g.add(c); }
    g.add(boxB(w * 0.9, 1.0, 1.1, hearthM, 0, 2.2, -0.1)); const flue = cyl(0.3, 0.45, 1.2, hearthM, 0, 1.2 + 1.0 * 0 + 1.0, -0.1); g.add(flue); g.add(boxB(w * 0.95, 0.12, 1.2, beamM, 0, 2.15, -0.1));
    g.userData.coal = coalM; return g; }
  const h1 = hearth(HEARTH, false), h2 = hearth(GHEARTH, true), h3 = hearth(GHEARTH.clone().add(new THREE.Vector3(2.6, 0, -0.2)), true);
  const fire1 = L(HEARTH.x, 1.3, HEARTH.z + 0.3, '#ff8a3a', 9, 9, { fire: 1 }), fire2 = L(GHEARTH.x + 1.3, 1.5, GHEARTH.z + 0.4, '#ff7a2a', 13, 12, { fire: 2 });
  L(-6, 3.0, -2.5, '#ffd8a8', 2.2, 8); L(5, 3.0, -2.5, '#ffd8a8', 2.2, 8);
  { const b = new THREE.Group(); b.position.set(HEARTH.x - 1.2, 0, HEARTH.z + 0.6); add(b); b.add(boxB(0.6, 0.7, 1.0, woodL, 0, 0, 0)); b.add(boxB(0.08, 0.08, 0.8, beamM, 0, 0.55, 0.6)); }
  function anvil(P) { const g = new THREE.Group(); g.position.copy(P); add(g); g.add(cyl(0.32, 0.38, 0.55, M(planks(1320, { base: '#6a4a30', n: 4 })), 0, 0, 0));
    g.add(boxB(0.62, 0.22, 0.26, ironM, 0, 0.55, 0)); g.add(boxB(0.4, 0.12, 0.2, ironM, 0, 0.77, 0)); const horn = mesh(new THREE.ConeGeometry(0.1, 0.32, 10), ironM, 0.42, 0.86, 0, { rot: [0, 0, -Math.PI / 2] }); g.add(horn);
    g.add(boxB(0.72, 0.07, 0.3, M('#4a4c52', { metal: 0.8, rough: 0.3 }), 0, 0.89, 0)); return g; }
  anvil(ANVIL); anvil(GANVIL);
  { const t = new THREE.Group(); t.position.copy(TROUGH); add(t); t.add(boxB(1.7, 0.12, 0.7, woodL, 0, 0, 0)); for (const z of [-0.32, 0.32]) t.add(boxB(1.7, 0.62, 0.06, woodL, 0, 0, z)); for (const x of [-0.82, 0.82]) t.add(boxB(0.06, 0.62, 0.7, woodL, x, 0, 0));  /* a hollow tub, the water inside it */ for (const s of [-1, 1]) t.add(boxB(0.05, 0.64, 0.74, beamM, s * 0.7, 0, 0));
    const water = plane(1.58, 0.58, new THREE.MeshPhysicalMaterial({ color: '#4a9ac0', roughness: 0.02, metalness: 0.0, transparent: true, opacity: 0.92, envMapIntensity: 1.6, emissive: '#1a4a66', emissiveIntensity: 0.35 }), 0, 0.6, 0, { rot: [-Math.PI / 2, 0, 0] }); water.userData.ink = false; t.add(water); t.userData.water = water; S.userData.trough = t; }
  { const b = new THREE.Group(); b.position.copy(BENCH); add(b); b.add(boxB(2.4, 0.1, 0.8, woodL, 0, 0.85, 0)); for (const [x, z] of [[-1.1, -0.3], [1.1, -0.3], [-1.1, 0.3], [1.1, 0.3]]) b.add(boxB(0.1, 0.85, 0.1, beamM, x, 0, z));
    const bucket = new THREE.Group(); bucket.position.set(0.7, 0.95, 0.05); b.add(bucket); bucket.add(cyl(0.2, 0.17, 0.32, woodL, 0, 0, 0)); bucket.add(cyl(0.18, 0.18, 0.02, clayM, 0, 0.28, 0)); for (const y of [0.06, 0.24]) bucket.add(cyl(0.205, 0.205, 0.025, ironM, 0, y, 0));
    b.add(boxB(0.5, 0.04, 0.06, ironM, -0.6, 0.95, 0.1)); b.add(boxB(0.12, 0.1, 0.08, ironM, -0.9, 0.95, 0.1)); }
  // Goro's: a chest overflowing with gold coins, gilded racks
  { const c = new THREE.Group(); c.position.copy(COINS); add(c); c.add(boxB(0.9, 0.5, 0.55, M('#5a1e1a', { rough: 0.5 }), 0, 0, 0)); for (const y of [0.05, 0.42]) c.add(boxB(0.94, 0.05, 0.59, M('#c89a30', { metal: 0.8, rough: 0.3 }), 0, y, 0));
    const gold = M('#f2c040', { metal: 0.9, rough: 0.25 }); for (let k = 0; k < 60; k++) { const coin = cyl(0.045, 0.045, 0.012, gold, (hash(k, 3) - 0.5) * 0.8, 0.5 + hash(k, 4) * 0.12, (hash(k, 5) - 0.5) * 0.45, { seg: 12 }); coin.rotation.set(hash(k, 6) * 0.8, 0, hash(k, 7) * 0.8); c.add(coin); }
    for (let k = 0; k < 18; k++) { const coin = cyl(0.045, 0.045, 0.012, gold, 0.6 + hash(k, 8) * 0.7, 0, (hash(k, 9) - 0.5) * 0.9, { seg: 12 }); c.add(coin); } }
  // the rest of the row, wall to wall: storehouse, tea house, houses (and the backs of more houses behind)
  house(10, 17, -8, 0, 3.6, M(painted(1330, '#e8e0d0', { grimeAmt: 0.2 }), { rough: 0.9 }), 0.55); house(17, 24, -7, 0, 3.0, plasterM, 0.5); house(-18, -11, -8, 0, 3.2, plasterM, 0.5); house(-25, -18, -7, 0, 3.0, M(painted(1331, '#d8c8a8', { grimeAmt: 0.25 }), { rough: 0.9 }), 0.5);
  { const tea = canvasTex('teaflag', 256, 512, (c, w, h) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a5a3a'; c.font = 'bold 120px DejaVu Serif'; c.textAlign = 'center'; c.fillText('茶', w / 2, h * 0.4); });
    add(plane(0.6, 1.4, M(tea, { side: THREE.DoubleSide }), 13.5, 2.0, 0.3)); add(plane(0.6, 1.4, M(tea, { side: THREE.DoubleSide }), -14.5, 2.0, 0.3)); }
  for (let x = -30; x < 32; x += 6.5) { const h = 3 + hash(x) * 2; house(x, x + 6, -18 - hash(x, 1) * 2, -11, h, plasterM, 0.5); }
  // ---------- the courtyard walls, gate, trees and the houses beyond ----------
  wall(-19, 0, -19, 22); wall(19, 0, 19, 22); wall(-19, 22, -2.2, 22); wall(2.2, 22, 19, 22);
  { const gt = new THREE.Group(); gt.position.set(0, 0, 22); add(gt); for (const s of [-1, 1]) gt.add(boxB(0.4, 3.6, 0.4, beamM, s * 2.1, 0, 0)); gt.add(boxB(5.2, 0.35, 0.5, beamM, 0, 3.2, 0)); gt.add(box(6.0, 0.18, 1.6, tileM, 0, 3.8, 0)); }
  for (let x = -40; x <= 40; x += 7) { house(x, x + 6.5, 25, 33, 3 + hash(x, 3) * 2.5, plasterM, 0.5); }
  for (let z = 4; z < 26; z += 7) { house(-31, -22, z, z + 6, 3.2 + hash(z) * 2, plasterM, 0.5); house(22, 31, z, z + 6, 3.2 + hash(z, 1) * 2, plasterM, 0.5); }
  for (const [x, z, h] of [[-16, 20, 7], [-12, 23.5, 8], [14, 23.5, 7.5], [17, 19, 6.5], [-20.5, 10, 7], [20.5, 13, 7.5], [-8, -20, 9], [6, -21, 8.5], [-26, -10, 8], [26, -9, 8], [-17, 3, 6], [17, 4, 6]]) pine(x, z, h);
  // the lord's dais: platform, tatami, stool, crest curtain on posts, two tall banners
  { const g = new THREE.Group(); g.position.copy(DAIS); add(g); g.add(boxB(5.0, 0.55, 3.2, woodL, 0, 0, 0)); g.add(boxB(4.6, 0.04, 2.8, M(strawT, { rough: 0.9 }), 0, 0.55, 0)); for (let k = 0; k < 3; k++) g.add(boxB(1.6 - k * 0.0, 0.18, 0.4, woodL, 0, k * 0.18, -1.8 - k * 0.0 + k * 0.4 * 0));
    g.add(boxB(0.7, 0.45, 0.5, M('#2a1a12', { rough: 0.4 }), 0, 0.59, 0.6));
    const mT = canvasTex('maku', 1024, 256, (c, w, h) => { c.fillStyle = '#f4f0e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1e'; c.fillRect(0, h * 0.42, w, h * 0.16); for (const x of [w * 0.25, w * 0.75]) { c.fillStyle = '#f4f0e6'; c.beginPath(); c.arc(x, h / 2, 74, 0, 7); c.fill(); c.strokeStyle = '#1a1a1e'; c.lineWidth = 12; c.stroke(); c.fillStyle = '#1a1a1e'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x + Math.cos(k * 2.1) * 26, h / 2 + Math.sin(k * 2.1) * 26, 22, 0, 7); c.fill(); } }
      c.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = 1; k < 6; k++) c.fillRect(k * w / 6 - 2, 0, 4, h); });
    for (const s of [-1, 1]) g.add(boxB(0.12, 2.8, 0.12, beamM, s * 2.6, 0, 1.6)); const mk = plane(5.2, 1.5, M(mT, { side: THREE.DoubleSide, rough: 0.9 }), 0, 1.9, 1.6); g.add(mk);
    const bT = canvasTex('nobori', 128, 512, (c, w, h) => { c.fillStyle = '#c8202a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4f0e6'; c.beginPath(); c.arc(w / 2, h * 0.2, 40, 0, 7); c.fill(); c.fillStyle = '#c8202a'; c.beginPath(); c.arc(w / 2, h * 0.2, 22, 0, 7); c.fill(); c.fillStyle = '#f4f0e6'; c.fillRect(w * 0.35, h * 0.4, w * 0.3, h * 0.5); });
    for (const s of [-1, 1]) { g.add(cyl(0.05, 0.05, 5.2, beamM, s * 3.3, 0, 0.8)); const fl = plane(0.7, 3.2, M(bT, { side: THREE.DoubleSide, rough: 0.9 }), s * 3.3 + s * 0.36, 3.3, 0.8, { rot: [0, Math.PI / 2 * 0, 0] }); g.add(fl); g.add(box(0.8, 0.05, 0.05, beamM, s * 3.3 + s * 0.36, 4.92, 0.8)); } }
  // the test: a straw-wrapped bamboo target on a post, an iron block on a stump, a rack of spare targets
  const bamboo = new THREE.Group(); bamboo.position.copy(TEST); add(bamboo); bamboo.add(boxB(0.5, 0.06, 0.5, woodL, 0, 0, 0)); bamboo.add(cyl(0.05, 0.05, 0.75, beamM, 0, 0, 0));
  const strawM = M(strawT, { rough: 0.9 }); const bLow = cyl(0.075, 0.075, 0.45, strawM, 0, 0.75, 0); bamboo.add(bLow); const bTop = new THREE.Group(); bTop.position.set(0, 1.2, 0); bamboo.add(bTop); bTop.add(cyl(0.075, 0.075, 0.45, strawM, 0, 0, 0)); bTop.add(cyl(0.035, 0.035, 0.46, M('#6a9a3a'), 0, 0, 0));
  const iron = new THREE.Group(); iron.position.copy(TEST).add(new THREE.Vector3(1.3, 0, 0)); add(iron); iron.add(cyl(0.3, 0.34, 0.7, M(planks(1340, { base: '#6a4a30', n: 4 })), 0, 0, 0)); iron.add(boxB(0.42, 0.3, 0.42, ironM, 0, 0.7, 0)); for (const [x, z] of [[-0.15, 0.22], [0.15, 0.22]]) iron.add(sph(0.025, ironM, x, 0.85, z));
  { const rk = new THREE.Group(); rk.position.set(-2.6, 0, 9.8); add(rk); rk.add(boxB(1.6, 0.08, 0.4, woodL, 0, 0.9, 0)); for (const s of [-1, 1]) rk.add(boxB(0.08, 1.2, 0.4, beamM, s * 0.75, 0, 0)); for (let k = 0; k < 5; k++) { const t = cyl(0.07, 0.07, 1.0, strawM, -0.6 + k * 0.3, 0, -0.1); t.rotation.z = 0.12; rk.add(t); } }
  // broken swords on a cloth in the yard (the warriors' losses)
  const pile = new THREE.Group(); pile.position.set(-2.7, 0.02, 7.7); add(pile); pile.add(plane(1.6, 1.0, M('#e8e0d0', { rough: 0.9 }), 0, 0.01, 0, { rot: [-Math.PI / 2, 0, 0] }));
  { const st = M('#b8bec6', { metal: 1, rough: 0.25 }); for (let k = 0; k < 7; k++) { const b = box(0.2 + hash(k, 1) * 0.35, 0.012, 0.035, st, (hash(k, 2) - 0.5) * 1.2, 0.03, (hash(k, 3) - 0.5) * 0.7); b.rotation.y = hash(k, 4) * 3; pile.add(b); const hd = box(0.18, 0.03, 0.035, M('#2a1a12'), 0, 0, 0); hd.position.set((hash(k, 5) - 0.5) * 1.2, 0.03, (hash(k, 6) - 0.5) * 0.7); hd.rotation.y = hash(k, 7) * 3; pile.add(hd); } }

  // the armoured practice dummy: a post, straw body, crossbar arms, a dented old helmet, a faded red tabard
  const dummy = new THREE.Group(); dummy.position.copy(DUMMY); add(dummy); dummy.add(boxB(0.5, 0.06, 0.5, woodL, 0, 0, 0)); dummy.add(cyl(0.06, 0.06, 1.0, beamM, 0, 0, 0)); dummy.add(cyl(0.22, 0.2, 0.75, M(strawT, { rough: 0.9 }), 0, 0.9, 0));
  dummy.add(box(1.1, 0.08, 0.08, beamM, 0, 1.45, 0)); for (const s of [-1, 1]) dummy.add(cyl(0.07, 0.07, 0.25, M(strawT), s * 0.55, 1.33, 0));
  dummy.add(plane(0.36, 0.5, M('#9a3a34', { rough: 0.9, side: THREE.DoubleSide }), 0, 1.18, 0.225)); dummy.add(sph(0.16, M(strawT), 0, 1.78, 0));
  { const hm = M('#3a3c42', { metal: 0.6, rough: 0.45 }); const dome = mesh(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), hm, 0, 1.82, 0); dummy.add(dome); dummy.add(cyl(0.27, 0.3, 0.06, hm, 0, 1.74, 0)); dummy.add(box(0.03, 0.12, 0.02, M('#c89a40', { metal: 0.8, rough: 0.3 }), 0, 1.98, 0.18)); }
  const hotM = new THREE.MeshStandardMaterial({ color: '#4a2a1a', emissive: '#ff6a18', emissiveIntensity: 2.4, roughness: 0.6 }); const bar = box(0.42, 0.025, 0.05, hotM, 0, 0, 0); bar.visible = false; add(bar);
  const dropsW = Array.from({ length: 30 }, () => { const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ color: '#cfeaff', transparent: true, depthWrite: false })); s2.userData.fx = true; s2.visible = false; add(s2); return s2; });
  // ---------- the sword rig ----------
  function sword(name) { const g = new THREE.Group(); g.name = name; add(g); const LEN = 0.75, SEG = 48;
    const mk = (hw, th, y0) => { const geo = new THREE.BoxGeometry(LEN, hw, th, SEG, 1, 1); geo.translate(LEN / 2, y0 + hw / 2, 0); const p = geo.attributes.position; const base = Float32Array.from(p.array);
      for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; const tip = Math.max(0, (x - LEN * 0.88) / (LEN * 0.12)); if (y0 < 0 && y < y0 + hw * 0.5) base[i * 3 + 1] = y + tip * hw * 0.9; if (y0 >= 0) base[i * 3 + 1] = y - tip * tip * hw * 0.2; }
      return { geo, base }; };
    const E = mk(0.018, 0.004, -0.018), B = mk(0.014, 0.009, 0);
    const eM = steelM(), bM = steelM(); bM.color.set('#a8b0ba'); const eMesh = mesh(E.geo, eM, 0, 0, 0), bMesh = mesh(B.geo, bM, 0, 0, 0); g.add(eMesh, bMesh);
    const hamon = mesh(new THREE.BoxGeometry(LEN * 0.86, 0.004, 0.0105, SEG, 1, 1).translate(LEN * 0.43, -0.002, 0), M('#eef2f6', { metal: 0.6, rough: 0.3 }), 0, 0, 0); g.add(hamon); hamon.userData.ink = false;
    const cE = mesh(new THREE.BoxGeometry(LEN, 0.016, 0.008, SEG, 1, 1).translate(LEN / 2, -0.011, 0), clayM, 0, 0, 0), cB = mesh(new THREE.BoxGeometry(LEN, 0.02, 0.026, SEG, 1, 1).translate(LEN / 2, 0.007, 0), M('#857560', { rough: 0.95 }), 0, 0, 0); g.add(cE, cB);
    const tsuba = cyl(0.045, 0.045, 0.012, M('#2a2a2e', { metal: 0.7, rough: 0.4 }), 0, -0.006, 0, { seg: 18 }); tsuba.rotation.z = Math.PI / 2; tsuba.position.set(0, 0, 0); g.add(tsuba);
    const wrapT = canvasTex('tsuka', 256, 64, (c, w, h) => { c.fillStyle = '#e8e0d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a22'; for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(k * 32, 0); c.lineTo(k * 32 + 16, h / 2); c.lineTo(k * 32, h); c.lineTo(k * 32 + 10, h); c.lineTo(k * 32 + 26, h / 2); c.lineTo(k * 32 + 10, 0); c.fill(); } });
    const tsuka = mesh(new THREE.BoxGeometry(0.24, 0.032, 0.024).translate(-0.12, 0, 0), M(wrapT, { rough: 0.8 }), 0, 0, 0); g.add(tsuka);
    const nick = mesh(new THREE.ConeGeometry(0.006, 0.012, 3), M('#101014'), LEN * 0.55, -0.018, 0, { rot: [0, 0, 0] }); nick.userData.ink = false; g.add(nick);
    const parts = [E, B]; const cm = [cE, cB];
    g.userData = { LEN, set(o) { const c = o.curve || 0; for (const [P, m] of [[E, eMesh], [B, bMesh]]) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = P.base[i * 3]; p.array[i * 3] = x; p.array[i * 3 + 1] = P.base[i * 3 + 1] + c * 0.09 * (x / LEN) ** 2; p.array[i * 3 + 2] = P.base[i * 3 + 2]; } p.needsUpdate = true; m.geometry.computeVertexNormals(); }
        for (const m of [hamon, cE, cB]) { const p = m.geometry.attributes.position; if (!m.userData.base) m.userData.base = Float32Array.from(p.array); const bs = m.userData.base; for (let i = 0; i < p.count; i++) { const x = bs[i * 3]; p.array[i * 3 + 1] = bs[i * 3 + 1] + c * 0.09 * (x / LEN) ** 2; } p.needsUpdate = true; }
        const [ce, cb] = o.clay || [0, 0]; cE.visible = ce > 0.01; cB.visible = cb > 0.01; cE.scale.x = Math.max(0.01, ce); cB.scale.x = Math.max(0.01, cb);
        const [he, hb] = o.heat || [0, 0]; const glow = (m, h) => { m.emissive.setRGB(1.0 * h, 0.42 * h * h, 0.08 * h * h); m.emissiveIntensity = 2.6 * h; m.color.set(h > 0.4 ? '#6a3a2a' : m === bM ? '#a8b0ba' : '#c8ced6'); }; glow(eM, he); glow(bM, hb); g.userData.glow = { color: '#ff7a26', intensity: Math.max(he, hb) * 0.8, range: 3 };
        const gl = o.glass || 0; eM.roughness = 0.18 - 0.14 * gl; eM.envMapIntensity = 0.45 + 1.5 * gl; if (gl > 0) eM.emissive.lerp(new THREE.Color(0.25, 0.5, 0.7), gl * 0.5), eM.emissiveIntensity = Math.max(eM.emissiveIntensity, gl * 0.6);
        hamon.visible = c > 0.5 && !(he > 0.2); nick.visible = !!o.nick; nick.position.y = -0.018 + c * 0.09 * 0.55 ** 2; } };
    g.userData.set({}); return g; }
  const blade = sword('blade'), rblade = sword('rblade');
  // shards for a shattering blade
  const shardM = M('#c8ced6', { metal: 1, rough: 0.2 }); const shards = Array.from({ length: 9 }, (_, i) => { const s = box(0.06 + hash(i, 1) * 0.12, 0.03, 0.006, shardM, 0, 0, 0); s.visible = false; add(s); return s; });
  // ---------- effects: fire, sparks, steam ----------
  const flameT = canvasTex('flame', 128, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const g = c.createRadialGradient(w / 2, h * 0.78, 4, w / 2, h * 0.7, h * 0.6); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.25, 'rgba(255,190,60,0.95)'); g.addColorStop(0.6, 'rgba(255,90,20,0.6)'); g.addColorStop(1, 'rgba(200,40,10,0)'); c.fillStyle = g;
    c.beginPath(); c.moveTo(w / 2, 4); c.bezierCurveTo(w * 0.9, h * 0.45, w * 0.95, h * 0.85, w / 2, h - 6); c.bezierCurveTo(w * 0.05, h * 0.85, w * 0.1, h * 0.45, w / 2, 4); c.fill(); });
  const flames = []; for (const [hP, n, sc] of [[HEARTH, 5, 0.55], [GHEARTH, 7, 0.9], [GHEARTH.clone().add(new THREE.Vector3(2.6, 0, -0.2)), 7, 0.9]]) for (let k = 0; k < n; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.3, 1.0) })); s.userData.fx = true; s.userData.h = { p: hP, k, n, sc }; add(s); flames.push(s); }
  const sparkT = canvasTex('spark', 32, 32, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,220,1)'); g.addColorStop(0.3, 'rgba(255,200,80,0.9)'); g.addColorStop(1, 'rgba(255,120,20,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const sparks = Array.from({ length: 90 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.userData.fx = true; s.visible = false; add(s); return s; });
  const steamT = canvasTex('steam', 128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(250,250,252,0.85)'); g.addColorStop(0.6, 'rgba(232,234,240,0.4)'); g.addColorStop(1, 'rgba(220,224,232,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const steams = Array.from({ length: 40 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamT, transparent: true, depthWrite: false })); s.userData.fx = true; s.visible = false; add(s); return s; });
  const pool = [0, 1, 2, 3, 4].map(() => { const l = new THREE.PointLight('#fff4e0', 0, 9, 1.6); add(l); return l; });
  const fireLight = (l, f) => l.i * (0.85 + 0.12 * Math.sin(f * 0.9 + l.fire) + 0.06 * Math.sin(f * 2.3 + l.fire * 2));
  function aimSun(target, size) { sun.target.position.set(...target); sun.position.copy(sun.target.position).add(state.sunDir.clone().multiplyScalar(200)); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 10, far: 600 }); sun.shadow.camera.updateProjectionMatrix(); }
  let FR = 0;
  function placeBlade(b, o) { b.visible = o.vis !== false; if (!b.visible) return; if (o.pos) b.position.set(...o.pos); if (o.rot) b.rotation.set(...o.rot); b.userData.set(o); }
  const world = { scene: S, sun, state, aimSun, ground, practicals: [], blade, rblade, bamboo, iron, pile, dummy,
    get sunDir() { return state.sunDir; },
    groundAt() { return 0; },
    setTime() {},
    reset() { blade.visible = false; rblade.visible = false; shards.forEach(s => (s.visible = false)); sparks.forEach(s => (s.visible = false)); steams.forEach(s => (s.visible = false)); bTop.position.set(0, 1.2, 0); bTop.rotation.set(0, 0, 0); bTop.visible = true; pile.visible = true; bar.visible = false; dropsW.forEach(d => (d.visible = false)); },
    // st: blade / rblade {pos, rot, curve, clay [edge, back], heat [edge, back], glass, nick, vis}; shatter {at [x,y,z], f0, dir};
    //     sparks [[x,y,z,f0,n]]; steam {at [x,y,z], k 0..1, f0}; cut f0 (the target's top slides off); pile (bool)
    apply(st, f) { FR = f;
      if (st.blade) placeBlade(blade, st.blade); if (st.rblade) placeBlade(rblade, st.rblade);
      if (st.shatter) { const { at, f0, dir = [1, 0, 0] } = st.shatter; const t = (f - f0) / 30; shards.forEach((s, i) => { s.visible = t >= 0 && t < 1.4; if (!s.visible) return; const a = hash(i, 11) * 6.28, sp = 1.2 + hash(i, 12) * 2.2;
        s.position.set(at[0] + (Math.cos(a) * 0.6 + dir[0]) * sp * t, Math.max(0.02, at[1] + (1.6 + hash(i, 13) * 1.5) * t - 4.9 * t * t), at[2] + (Math.sin(a) * 0.6 + dir[2]) * sp * t); s.rotation.set(t * 9 * hash(i, 14), t * 7, t * 11 * hash(i, 15)); }); }
      sparks.forEach(s => (s.visible = false)); let si = 0;
      for (const [x, y, z, f0, n = 24] of (st.sparks || [])) { const t = (f - f0) / 30; if (t < 0 || t > 0.8) continue; for (let k = 0; k < n && si < sparks.length; k++) { const s = sparks[si++]; const a = hash(k, f0) * 6.28, e = 0.3 + hash(k, f0 + 1) * 1.2, sp = 2 + hash(k, f0 + 2) * 3;
          s.visible = true; s.position.set(x + Math.cos(a) * sp * t, y + e * sp * t - 4.9 * t * t, z + Math.sin(a) * sp * t * 0.6); const sz = 0.05 * (1 - t / 0.8); s.scale.set(sz, sz, sz); } }
      for (const [hP, rate] of [[HEARTH, 6], [GHEARTH, 9]]) for (let k = 0; k < rate && si < sparks.length; k++) { const tt = ((f / 30) * 0.5 + k / rate) % 1; const s = sparks[si++]; s.visible = true; s.position.set(hP.x + (hash(k, 3) - 0.5) * 0.8 + Math.sin(tt * 6 + k) * 0.1, 1.0 + tt * 1.6, hP.z + 0.2 + (hash(k, 4) - 0.5) * 0.5); const sz = 0.03 * (1 - tt); s.scale.set(sz, sz, sz); }
      if (st.steam) { const { at, k = 1, f0 = 0 } = st.steam; steams.forEach((s, i) => { const tt = ((f - f0) / 30 * 0.35 + i / steams.length) % 1; s.visible = k > 0.02 && f >= f0; if (!s.visible) return; const sp = 0.6 + 3.4 * k;
        s.position.set(at[0] + Math.sin(i * 2.7) * sp * tt, at[1] + tt * (0.8 + 2.6 * k), at[2] + Math.cos(i * 1.9) * sp * tt * 0.8); const sz = (0.25 + 1.5 * tt) * (0.45 + 0.8 * k); s.scale.set(sz, sz, sz); s.material.opacity = Math.min(1, k * 1.1) * 0.42 * (1 - tt * 0.8); }); }
      if (st.cut !== undefined) { const t = clamp01((f - st.cut) / 20); bTop.position.set(0.25 * t, 1.2 + 0.02 * t - 1.3 * Math.max(0, t - 0.4) ** 2, 0.05 * t); bTop.rotation.z = -0.9 * t * t; bTop.visible = true; }
      if (st.pile === false) pile.visible = false;
      if (st.bar) { const { at, heat = 1, hits = [] } = st.bar; bar.visible = true; bar.position.set(...at); let sq = 0; for (const h of hits) { const t = f - h; if (t >= 0 && t < 8) sq = Math.max(sq, 1 - t / 8); } bar.scale.set(1 + 0.08 * sq, 1 - 0.35 * sq, 1 + 0.15 * sq); hotM.emissiveIntensity = 2.6 * heat + 1.2 * sq; bar.userData.glow = { color: '#ff7020', intensity: heat * (0.8 + 0.6 * sq), range: 3 }; }
      for (const [x, y, z, f0] of (st.splash || [])) { const t = (f - f0) / 30; if (t < 0 || t > 0.9) continue; dropsW.forEach((d, k) => { const a = hash(k, 21) * 6.28, up = 1.5 + hash(k, 22) * 2.2, sp = 0.4 + hash(k, 23) * 0.9; d.visible = true; d.position.set(x + Math.cos(a) * sp * t, Math.max(y, y + up * t - 4.9 * t * t), z + Math.sin(a) * sp * t * 0.5); const sz = 0.03 * (1 - t); d.scale.set(sz, sz, sz); }); } },
    setHeld() {},
    // a blade in a character's hand: it follows the hand, pointing ang (radians, 0 = up, + = toward the camera's right)
    holdBlade(which, placed, side = 'near', ang = 0.3, o = {}) { const b = which === 'r' ? rblade : blade; if (!placed || !placed.cd) return; const m = placed.meta, cd = placed.cd; const hp = cd.worldPoint(m.hands[side][0], m.hands[side][1]);
      const cam = this._cam; const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); const up = new THREE.Vector3(0, 1, 0); const dir = up.clone().multiplyScalar(Math.cos(ang)).addScaledVector(right, Math.sin(ang)).normalize();
      b.visible = true; b.position.copy(hp).addScaledVector(new THREE.Vector3().subVectors(cam.position, hp).normalize(), 0.03); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir); b.quaternion.copy(q);
      const fwd = new THREE.Vector3().subVectors(cam.position, hp).normalize(); const edgeDir = new THREE.Vector3(0, -1, 0).applyQuaternion(q); const want = new THREE.Vector3().crossVectors(dir, fwd).normalize().multiplyScalar(o.edgeAway ? 1 : -1); const a = Math.atan2(new THREE.Vector3().crossVectors(edgeDir, want).dot(dir), edgeDir.dot(want)); b.rotateX(a);
      b.userData.set(o); },
    lightsNow() { const out = []; pool.forEach(pl => { if (pl.intensity > 0.01) out.push({ p: pl.position.clone(), col: pl.color.clone(), i: pl.intensity, r: pl.distance }); }); return out; },
    onCam(cam, f) { this._cam = cam; const c = cam.position; const near = lampPos.map(l => ({ l, d: l.p.distanceTo(c) - (l.fire ? 6 : 0) })).sort((a, b) => a.d - b.d).slice(0, pool.length);
      pool.forEach((pl, i) => { const n = near[i]; if (!n) { pl.intensity = 0; return; } pl.position.copy(n.l.p); pl.color.set(n.l.col); pl.distance = n.l.r; pl.intensity = n.l.fire ? fireLight(n.l, f) : n.l.i; });
      this.practicals = [fire1, fire2].map(l => ({ pos: l.p.clone(), range: l.r * 0.5, col: new THREE.Color(l.col) }));
      flames.forEach(s => { const { p, k, n, sc } = s.userData.h; const ph = f * 0.35 + k * 1.7; s.position.set(p.x + ((k / Math.max(1, n - 1)) - 0.5) * sc * 1.1 + Math.sin(ph) * 0.03, 0.95 + sc * 0.3 + 0.05 * Math.sin(ph * 1.3), p.z + 0.1); s.scale.set(sc * (0.45 + 0.08 * Math.sin(ph * 2.1)), sc * (0.9 + 0.25 * Math.sin(ph * 1.7 + k)), 1); });
      for (const h of [h1, h2, h3]) h.userData.coal.emissiveIntensity = 2.0 + 0.4 * Math.sin(f * 0.7 + h.position.x); },
    update(t) { uTime.value = t; },
  };
  aimSun([0, 0, 5], 30);
  return world;
}
const clamp01 = x => Math.max(0, Math.min(1, x));
