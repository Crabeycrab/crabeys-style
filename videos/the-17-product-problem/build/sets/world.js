// The world of "The 17-Product Problem" (metres). Six places, far apart on one map (the story cuts between them;
// inside each place the camera is one continuous take):
//   BATH    (0, 0, 0)    Mina's bathroom, open toward +z: glossy subway tiles, a marble vanity crowded with 17 products,
//                        a bulb-ringed mirror, a frosted window (morning sun), a chrome pedal bin, a week calendar.
//   CLINIC  (60, 0, 0)   the dermatologist's room: exam chair, ring-light magnifier, glowing monitor, skin poster, blinds.
//   SKIN    (120, 0, 0)  inside the skin: a giant cutaway (epidermis cells, the conveyor belt, a pore, collagen, bacteria,
//                        pigment cells), a dark studio around it; cream drops, UV rays, a sunscreen shield, a wax strip.
//   FIELD   (180, 0, 0)  wheat and barley swaying in the sun, a fence, a red barn, hills.
//   LIVING  (240, 0, 0)  her living room at dusk: velvet sofa, glass coffee table, floor lamp, city window.
//   REUNION (300, 0, 0)  the reunion hall: glossy dance floor, string lights, balloons, banner, candlelit tables.
// Every set mixes materials (SKILL.md): glossy tile and lacquer, chrome and brass, glass and water, paper and silk,
// emissive bulbs and screens, matte plaster, wood and earth. Glowing things carry userData.glow (main.html lights them).
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph, plane } from '../lib/build.js';
import { canvasTex, rng, painted, planks } from '../lib/paint.js';
import { uTime } from './nature.js';

export const BATH = new THREE.Vector3(0, 0, 0), CLINIC = new THREE.Vector3(60, 0, 0), SKIN = new THREE.Vector3(120, 0, 0), FIELD = new THREE.Vector3(180, 0, 0), LIVING = new THREE.Vector3(240, 0, 0), REUNION = new THREE.Vector3(300, 0, 0);
export const MIRROR = new THREE.Vector3(-0.3, 1.55, -3.05), COUNTER = new THREE.Vector3(-0.3, 0.92, -2.8), BIN = new THREE.Vector3(1.35, 0, -2.5);
export function ground() { return 0; }
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp01 = x => Math.max(0, Math.min(1, x));

export function buildWorld() {
  const S = new THREE.Scene(); const add = (...o) => { o.forEach(x => S.add(x)); return o[0]; };
  // ---------- skies and times of day ----------
  const skyTex = (name, stops) => { const t = canvasTex('sky17_' + name, 1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const rr = rng(name.length * 7); for (let i = 0; i < 26; i++) { const x = rr() * w, y = h * (0.12 + rr() * 0.3), rx = 40 + rr() * 90; const cg = c.createRadialGradient(x, y, 2, x, y, rx); cg.addColorStop(0, 'rgba(255,255,255,0.45)'); cg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = cg; c.beginPath(); c.ellipse(x, y, rx, rx * 0.35, 0, 0, 7); c.fill(); } });
    t.mapping = THREE.EquirectangularReflectionMapping; return t; };
  const TIMES = {
    day: { dir: [-0.45, 0.62, 0.64], col: '#fff0d8', int: 3.8, hemi: ['#c8dcf4', '#a89880', 0.8], env: 0.8, sky: skyTex('day', [[0, '#3c7ed8'], [0.42, '#a6cbef'], [0.5, '#f4ead8'], [1, '#b8a888']]), fog: ['#e8e0d0', 80, 600] },
    morning: { dir: [0.75, 0.42, 0.5], col: '#ffe2b8', int: 4.2, hemi: ['#d0e0f4', '#b8a898', 0.75], env: 0.75, sky: skyTex('morning', [[0, '#5a94dc'], [0.42, '#c4dcf2'], [0.5, '#fbe8d4'], [1, '#c8b8a0']]), fog: ['#f0e4d8', 80, 600] },
    night: { dir: [0.5, 0.5, 0.7], col: '#8aa8e8', int: 0.35, hemi: ['#3a4a7a', '#2a2430', 0.45], env: 0.35, sky: skyTex('night', [[0, '#0a1030'], [0.45, '#1e2a5a'], [0.52, '#3a3a6a'], [1, '#141420']]), fog: ['#1a1e34', 60, 400] },
    dusk: { dir: [0.8, 0.18, 0.55], col: '#ffa868', int: 2.6, hemi: ['#a890c0', '#6a5050', 0.6], env: 0.55, sky: skyTex('dusk', [[0, '#2a2a6a'], [0.36, '#8a5a9a'], [0.47, '#f0906a'], [0.52, '#ffc07a'], [1, '#4a3a40']]), fog: ['#c89080', 80, 600] },
    party: { dir: [0.3, 0.6, 0.6], col: '#c8b8ff', int: 0.5, hemi: ['#5a4a8a', '#3a2a3a', 0.55], env: 0.45, sky: skyTex('party', [[0, '#0c0c24'], [0.5, '#24244a'], [1, '#1a1220']]), fog: ['#1c1830', 60, 400] },
    studio: { dir: [-0.4, 0.7, 0.6], col: '#fff4ec', int: 2.6, hemi: ['#f0d8e4', '#5a3a4a', 0.7], env: 0.6, sky: skyTex('studio', [[0, '#2a1626'], [0.5, '#5a2e4a'], [1, '#1a0e18']]), fog: ['#3a2032', 40, 300] },
  };
  S.fog = new THREE.Fog('#e8e0d0', 80, 600);
  const sun = new THREE.DirectionalLight('#fff0d8', 3.8); add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  const hemi = new THREE.HemisphereLight('#c8dcf4', '#a89880', 0.8); add(hemi);
  const state = { sunDir: new THREE.Vector3(), time: 'day' };
  function setTime(name) { const T = TIMES[name] || TIMES.day; state.time = name; state.sunDir.set(...T.dir).normalize(); sun.color.set(T.col); sun.intensity = T.int; hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2];
    S.background = T.sky; S.environment = T.sky; S.environmentIntensity = T.env; S.fog.color.set(T.fog[0]); S.fog.near = T.fog[1]; S.fog.far = T.fog[2]; }
  const lampPos = []; const L = (x, y, z, col, i, r, o = {}) => { const l = { p: new THREE.Vector3(x, y, z), col, i, r, ...o }; lampPos.push(l); return l; };
  const glowM = (col, k = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k) });
  const glossy = (col, r = 0.18) => new THREE.MeshStandardMaterial({ color: col, roughness: r, metalness: 0.0, envMapIntensity: 1.2 });
  const metal = (col, r = 0.2) => new THREE.MeshStandardMaterial({ color: col, roughness: r, metalness: 1.0 });
  const glass = (col = '#cfe6f2', op = 0.35) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.05, metalness: 0, transparent: true, opacity: op, envMapIntensity: 1.5, depthWrite: false });
  const T = {};
  T.tile = canvasTex('t17tile', 512, 512, (c, w, h) => { c.fillStyle = '#d8d4cc'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const ox = (y % 2) * 64; c.fillStyle = `hsl(150,${18 + hash(x, y) * 6}%,${90 + hash(y, x) * 4}%)`; c.fillRect(x * 128 + ox + 3, y * 64 + 3, 122, 58); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x * 128 + ox + 8, y * 64 + 8, 70, 8); } }, { repeat: [3, 2] });
  T.hex = canvasTex('t17hex', 512, 512, (c, w, h) => { c.fillStyle = '#5a5e66'; c.fillRect(0, 0, w, h); const r = 30; for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { const x = i * r * 1.732 + (j % 2) * r * 0.866, y = j * r * 1.5; c.fillStyle = hash(i, j) < 0.15 ? '#2a3a4a' : '#f4f2ee'; c.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; c.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2)); } c.fill(); } }, { repeat: [4, 4] });
  T.marble = canvasTex('t17marble', 1024, 512, (c, w, h) => { c.fillStyle = '#f4f2f0'; c.fillRect(0, 0, w, h); const rr = rng(31); for (let i = 0; i < 18; i++) { c.strokeStyle = `rgba(120,120,130,${0.15 + rr() * 0.3})`; c.lineWidth = 1 + rr() * 3; c.beginPath(); let x = rr() * w, y = rr() * h; c.moveTo(x, y); for (let k = 0; k < 12; k++) { x += 30 + rr() * 60; y += (rr() - 0.5) * 50; c.lineTo(x, y); } c.stroke(); } });
  T.paintPink = painted(1701, '#f2c8c8', { grimeAmt: 0.05, streak: 0.01 });
  T.wood = planks(1702, { base: '#b07a4a', n: 8, nails: false, varnish: true });

  // =====================================================================  BATH
  { const g = new THREE.Group(); g.position.copy(BATH); add(g); const W = 4.2, D = 3.3, H = 2.8;
    g.add(mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: T.hex, roughness: 0.22, envMapIntensity: 1.1 }), 0, 0.0, -D / 2, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    g.add(boxB(W, 1.3, 0.08, new THREE.MeshStandardMaterial({ map: T.tile, roughness: 0.15, envMapIntensity: 1.3 }), 0, 0, -D));
    g.add(boxB(W, H - 1.3, 0.08, M(T.paintPink, { rough: 0.55 }), 0, 1.3, -D)); g.add(boxB(W, 0.05, 0.1, metal('#c8a050', 0.3), 0, 1.3, -D + 0.04));
    for (const s of [-1, 1]) { g.add(boxB(0.08, 1.3, D, new THREE.MeshStandardMaterial({ map: T.tile, roughness: 0.15, envMapIntensity: 1.3 }), s * W / 2, 0, -D / 2)); g.add(boxB(0.08, H - 1.3, D, M(T.paintPink, { rough: 0.55 }), s * W / 2, 1.3, -D / 2)); }
    g.add(boxB(W, 0.08, D, M('#f6f0ec', { rough: 0.8 }), 0, H, -D / 2));
    // frosted window in the right wall (the morning sun comes through it)
    g.add(box(0.1, 1.0, 0.9, glass('#e8f2f8', 0.55), W / 2, 1.85, -1.4)); g.add(box(0.12, 1.08, 0.06, metal('#f4f4f2', 0.4), W / 2, 1.85, -0.92)); g.add(box(0.12, 1.08, 0.06, metal('#f4f4f2', 0.4), W / 2, 1.85, -1.88)); g.add(box(0.12, 0.06, 0.98, metal('#f4f4f2', 0.4), W / 2, 1.33, -1.4)); g.add(box(0.12, 0.06, 0.98, metal('#f4f4f2', 0.4), W / 2, 2.37, -1.4));
    // vanity: lacquered sage cabinet, brass pulls, marble top, white basin, chrome tap
    const cab = boxB(2.6, 0.86, 0.56, glossy('#8fb09a', 0.25), -0.3, 0, -D + 0.32); g.add(cab);
    for (let k = 0; k < 4; k++) { const x = -1.5 + k * 0.65; g.add(box(0.6, 0.78, 0.02, glossy('#9cbca6', 0.22), x + 0.12, 0.43, -D + 0.61)); g.add(box(0.14, 0.03, 0.03, metal('#d0a850', 0.25), x + 0.12, 0.7, -D + 0.63)); }
    g.add(boxB(2.7, 0.06, 0.62, new THREE.MeshStandardMaterial({ map: T.marble, roughness: 0.12, envMapIntensity: 1.4 }), -0.3, 0.86, -D + 0.31));
    const basin = mesh(new THREE.SphereGeometry(0.24, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), glossy('#fbfaf8', 0.1), -0.3, 1.06, -D + 0.33, { rot: [Math.PI, 0, 0] }); g.add(basin);
    g.add(cyl(0.025, 0.025, 0.25, metal('#e8eaee', 0.1), -0.3, 0.92, -D + 0.1)); g.add(box(0.03, 0.03, 0.16, metal('#e8eaee', 0.1), -0.3, 1.15, -D + 0.18));
    // the bulb-ringed mirror
    const mir = mesh(new THREE.CircleGeometry(0.58, 48), new THREE.MeshStandardMaterial({ color: '#9aa8b4', metalness: 0.9, roughness: 0.12, envMapIntensity: 0.7 }), MIRROR.x, MIRROR.y, -D + 0.05); g.add(mir);
    g.add(mesh(new THREE.TorusGeometry(0.6, 0.035, 10, 48), metal('#d0a850', 0.25), MIRROR.x, MIRROR.y, -D + 0.06));
    const bulbs = []; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; const b = sph(0.045, glowM('#fff1d0', 2.4), MIRROR.x + Math.cos(a) * 0.68, MIRROR.y + Math.sin(a) * 0.68, -D + 0.1, { seg: 10, seg2: 8 }); b.castShadow = false; b.userData.ink = false; g.add(b); bulbs.push(b); }
    bulbs[0].userData.glow = { color: '#ffe8c0', intensity: 1.0, range: 4.5 }; bulbs[7].userData.glow = { color: '#ffe8c0', intensity: 1.0, range: 4.5 };
    // the 17 products: droppers, pumps, tubs, tubes, a jade roller, the cat mask packet
    const prods = new THREE.Group(); prods.position.set(-0.3, 0.92, -D + 0.3); g.add(prods);
    const pal = ['#f2b8c8', '#c8a0e8', '#f4d070', '#8ad0c8', '#f28a6a', '#a8d8f0', '#f6f2ec', '#e86a8a', '#c88a40', '#6ab0e8', '#f0a0b8', '#b8e0a0', '#e8c0e0', '#4a6ac8', '#f8e0b0', '#d84a5a', '#88c0a0'];
    for (let k = 0; k < 17; k++) { const x = (k < 9 ? -1.25 + k * 0.12 : 0.35 + (k - 9) * 0.12) + (hash(k) - 0.5) * 0.04, z = (hash(k, 2) - 0.5) * 0.3, kind = k % 5, c = pal[k];
      if (kind === 0) { prods.add(cyl(0.03, 0.03, 0.12, glass(c, 0.8), x, 0, z)); prods.add(cyl(0.012, 0.018, 0.06, M('#1a1a1e'), x, 0.12, z)); }
      else if (kind === 1) { prods.add(cyl(0.04, 0.04, 0.18, glossy(c, 0.2), x, 0, z)); prods.add(box(0.02, 0.05, 0.06, M('#f4f4f4'), x, 0.21, z + 0.02)); }
      else if (kind === 2) { prods.add(cyl(0.06, 0.06, 0.06, glossy(c, 0.15), x, 0, z)); prods.add(cyl(0.062, 0.062, 0.025, metal('#d0a850', 0.25), x, 0.06, z)); }
      else if (kind === 3) { const t = box(0.05, 0.16, 0.03, glossy(c, 0.3), x, 0.08, z); t.rotation.z = 0.2; prods.add(t); }
      else { prods.add(boxB(0.06, 0.2, 0.06, glass(c, 0.75), x, 0, z)); prods.add(cyl(0.02, 0.02, 0.04, metal('#e8e8ec', 0.1), x, 0.2, z)); } }
    { const jr = new THREE.Group(); jr.position.set(0.15, 0.03, 0.12); jr.rotation.y = 0.6; prods.add(jr); jr.add(cyl(0.025, 0.025, 0.1, M('#5ab48a', { rough: 0.2 }), 0, 0, 0, { rot: [0, 0, Math.PI / 2] })); jr.add(box(0.012, 0.012, 0.18, metal('#d0a850', 0.25), 0, 0, 0.1)); }
    { const mp = box(0.14, 0.01, 0.2, M(canvasTex('catpack', 128, 192, (c, w, h) => { c.fillStyle = '#f8d0dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2, 38, 0, 7); c.fill(); c.beginPath(); c.moveTo(w / 2 - 34, h / 2 - 20); c.lineTo(w / 2 - 26, h / 2 - 54); c.lineTo(w / 2 - 8, h / 2 - 32); c.fill(); c.beginPath(); c.moveTo(w / 2 + 34, h / 2 - 20); c.lineTo(w / 2 + 26, h / 2 - 54); c.lineTo(w / 2 + 8, h / 2 - 32); c.fill(); c.fillStyle = '#222'; c.fillRect(w / 2 - 18, h / 2 - 6, 8, 8); c.fillRect(w / 2 + 10, h / 2 - 6, 8, 8); }), { rough: 0.4 }), 0.55, 0.01, 0.16); mp.rotation.y = -0.3; prods.add(mp); }
    // shelves with folded towels and more bottles, a plant, a towel ring, a bath mat
    for (const y of [1.55, 1.95]) { g.add(boxB(0.7, 0.04, 0.25, glossy('#ffffff', 0.2), 1.6, y, -D + 0.2)); for (let k = 0; k < 4; k++) g.add(cyl(0.035, 0.035, 0.14 + hash(k, y) * 0.06, glossy(pal[(k * 3 + (y > 1.7 ? 2 : 0)) % 17], 0.2), 1.35 + k * 0.16, y + 0.04, -D + 0.2)); }
    for (let k = 0; k < 3; k++) g.add(boxB(0.42, 0.1, 0.3, M(['#f4c8d4', '#ffffff', '#c8e4dc'][k], { rough: 0.9 }), 1.55, 0.94 + 0.02 + k * 0.1, -D + 0.25 + 0.0 * k));
    { const pl = new THREE.Group(); pl.position.set(-1.75, 0.92, -D + 0.3); g.add(pl); pl.add(cyl(0.09, 0.07, 0.16, glossy('#e8e0d0', 0.2), 0, 0, 0)); for (let k = 0; k < 10; k++) { const lf = mesh(new THREE.SphereGeometry(0.05, 8, 6), M('#3a9a4a', { rough: 0.5 }), Math.cos(k) * 0.1, 0.18 + (k % 3) * 0.06 - k * 0.025, Math.sin(k) * 0.06); lf.scale.set(1.4, 0.5, 1); pl.add(lf); } }
    g.add(mesh(new THREE.TorusGeometry(0.12, 0.012, 8, 24), metal('#d0a850', 0.25), -1.95, 1.2, -1.6, { rot: [0, Math.PI / 2, 0] })); g.add(boxB(0.04, 0.42, 0.3, M('#f2a6b8', { rough: 0.9 }), -2.02, 0.82, -1.6));
    g.add(boxB(1.0, 0.015, 0.6, M('#a8d8d0', { rough: 1 }), -0.3, 0, -D + 1.1));
    // the pedal bin (chrome, lid that opens) and a week calendar + reunion note on the right wall
    const bin = new THREE.Group(); bin.position.copy(BIN); g.add(bin); bin.add(cyl(0.16, 0.14, 0.42, metal('#d8dce2', 0.15), 0, 0, 0)); const lid = new THREE.Group(); lid.position.set(0, 0.43, -0.16); bin.add(lid); lid.add(cyl(0.165, 0.165, 0.03, metal('#c8ccd2', 0.15), 0, 0, 0.16)); bin.userData.lid = lid;
    const calC = document.createElement('canvas'); calC.width = 384; calC.height = 512; const calT = new THREE.CanvasTexture(calC); calT.colorSpace = THREE.SRGBColorSpace; g.add(box(0.02, 0.52, 0.4, M('#f4f0ea', { rough: 0.8 }), W / 2 - 0.05, 1.62, -2.6)); g.add(mesh(new THREE.PlaneGeometry(0.38, 0.5), new THREE.MeshStandardMaterial({ map: calT, roughness: 0.8 }), W / 2 - 0.063, 1.62, -2.6, { rot: [0, -Math.PI / 2, 0] }));   /* flat on the wall, facing the room */
    g.add(mesh(new THREE.PlaneGeometry(0.16, 0.16), M(canvasTex('note12', 128, 128, (c, w, h) => { c.fillStyle = '#ffe870'; c.fillRect(0, 0, w, h); c.fillStyle = '#c82a40'; c.font = 'bold 22px DejaVu Sans'; c.textAlign = 'center'; c.fillText('REUNION', w / 2, 52); c.font = 'bold 30px DejaVu Sans'; c.fillText('12 wks!', w / 2, 92); }), { rough: 0.9 }), W / 2 - 0.045, 1.32, -2.3, { rot: [0, -Math.PI / 2, 0] }));
    // the three that do the job (shown when the counter is cleared): the tretinoin tube, the azelaic gel, sunscreen
    const hero = new THREE.Group(); hero.position.set(-0.3, 0.92, -D + 0.42); hero.visible = false; g.add(hero);
    { const tb = box(0.06, 0.2, 0.035, glossy('#fbfaf8', 0.2), -0.25, 0.1, 0); tb.rotation.z = 0.15; hero.add(tb); hero.add(box(0.062, 0.05, 0.037, glossy('#1f9a92', 0.25), -0.24, 0.13, 0)); hero.add(cyl(0.02, 0.02, 0.04, glossy('#d23a46', 0.2), -0.27, -0.01, 0));
      hero.add(cyl(0.05, 0.05, 0.07, glossy('#f6ecd8', 0.15), 0.02, 0, 0)); hero.add(cyl(0.052, 0.052, 0.025, glossy('#e8a830', 0.2), 0.02, 0.07, 0));
      hero.add(boxB(0.08, 0.2, 0.05, glossy('#f8c840', 0.2), 0.28, 0, 0)); hero.add(cyl(0.025, 0.025, 0.05, glossy('#f06a30', 0.2), 0.28, 0.2, 0)); }
    g.userData = { calC, calT, bin, bulbs, prods, hero }; S.userData.bath = g;
    g.add(mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.2, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#f8f0e4', emissive: '#ffe0b0', emissiveIntensity: 0.6, side: THREE.DoubleSide }), 0.3, H - 0.4, -1.4));
    L(0.3, H - 0.5, -1.4, '#ffe8c8', 2.6, 6); L(-0.3, 1.6, -2.6, '#fff0d8', 2.2, 4.5);
  }
  // =====================================================================  CLINIC
  { const g = new THREE.Group(); g.position.copy(CLINIC); add(g); const W = 5.0, D = 4.0, H = 2.9;
    g.add(mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ color: '#d8e4e2', roughness: 0.2, envMapIntensity: 1.1 }), 0, 0, -D / 2, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    const wallM = M(painted(1711, '#e6f2ee', { grimeAmt: 0.03 }), { rough: 0.6 });
    g.add(boxB(W, H, 0.1, wallM, 0, 0, -D)); for (const s of [-1, 1]) g.add(boxB(0.1, H, D, wallM, s * W / 2, 0, -D / 2)); g.add(boxB(W, 0.08, D, M('#f8f8f6'), 0, H, -D / 2)); g.add(boxB(W, 0.12, 0.12, glossy('#1f9a92', 0.3), 0, 0, -D + 0.06));
    // window with blinds (striped light), diplomas, a skin-layer poster
    g.add(box(0.06, 1.2, 1.4, glass('#dff0ff', 0.4), -W / 2 + 0.02, 1.65, -2.0)); for (let k = 0; k < 12; k++) g.add(box(0.03, 0.03, 1.4, glossy('#f4f4f2', 0.3), -W / 2 + 0.07, 1.1 + k * 0.1, -2.0));
    const poster = canvasTex('skinposter', 512, 768, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f9a92'; c.fillRect(0, 0, w, 90); c.fillStyle = '#fff'; c.font = 'bold 46px DejaVu Sans'; c.textAlign = 'center'; c.fillText('YOUR SKIN', w / 2, 62); const L_ = [['#f4d2b8', 'EPIDERMIS', 120], ['#f0a8a8', 'DERMIS', 230], ['#f6e09a', 'FAT', 140]]; let y = 140; for (const [col, t, hh] of L_) { c.fillStyle = col; c.fillRect(60, y, w - 120, hh); c.fillStyle = '#333'; c.font = 'bold 30px DejaVu Sans'; c.fillText(t, w / 2, y + hh / 2 + 10); y += hh; } });
    g.add(box(0.8, 1.2, 0.02, M(poster, { rough: 0.6 }), 0.9, 1.6, -D + 0.07)); for (let k = 0; k < 2; k++) { g.add(box(0.36, 0.28, 0.03, metal('#c8a050', 0.3), -0.6 + k * 0.45, 1.95, -D + 0.07)); g.add(box(0.3, 0.22, 0.032, M('#f6f2e8'), -0.6 + k * 0.45, 1.95, -D + 0.075)); }
    // exam chair (padded teal, chrome base), paper roll
    const ch = new THREE.Group(); ch.position.set(-1.0, 0, -2.6); ch.rotation.y = 0.25; g.add(ch); for (const x of [-0.75, 0.75]) ch.add(boxB(0.5, 0.55, 0.62, metal('#d8dce2', 0.2), x, 0, 0));
    ch.add(boxB(1.9, 0.14, 0.7, glossy('#1f9a92', 0.35), 0, 0.55, 0)); const back = boxB(0.7, 0.12, 0.7, glossy('#1f9a92', 0.35), -0.62, 0.62, 0); back.rotation.z = 0.6; ch.add(back);
    ch.add(boxB(1.7, 0.01, 0.5, M('#ffffff', { rough: 0.9 }), 0.1, 0.69, 0)); ch.add(cyl(0.08, 0.08, 0.55, M('#f6f6f2', { rough: 0.8 }), 0.95, 0.72, 0, { rot: [Math.PI / 2, 0, 0] }));   // a padded exam couch with a paper sheet and the paper roll
    const ctr = new THREE.Group(); ctr.position.set(-2.0, 0, -D + 0.35); g.add(ctr); ctr.add(boxB(1.2, 0.86, 0.55, glossy('#ffffff', 0.25), 0, 0, 0)); ctr.add(boxB(1.24, 0.04, 0.6, new THREE.MeshStandardMaterial({ map: T.marble, roughness: 0.15 }), 0, 0.86, 0));
    ctr.add(cyl(0.18, 0.15, 0.06, metal('#e8eaee', 0.1), 0.2, 0.86, 0.02)); ctr.add(cyl(0.02, 0.02, 0.22, metal('#e8eaee', 0.1), 0.2, 0.9, -0.2)); for (let k = 0; k < 4; k++) ctr.add(cyl(0.035, 0.035, 0.14, glass(['#a8d8f0', '#f2b8c8', '#f4d070', '#c8e8c0'][k], 0.8), -0.4 + k * 0.1, 0.9, 0.05)); ctr.add(boxB(0.22, 0.12, 0.16, M('#4ab0d8', { rough: 0.5 }), -0.1, 0.9, 0.1));
    // ring-light magnifier on an arm (glows), desk with a glowing monitor and a plant, a glass cabinet with bottles
    const arm = new THREE.Group(); arm.position.set(-0.3, 0, -2.9); g.add(arm); arm.add(cyl(0.2, 0.22, 0.05, metal('#c8ccd2', 0.2), 0, 0, 0)); arm.add(cyl(0.025, 0.025, 1.7, metal('#e0e2e6', 0.15), 0, 0, 0)); arm.add(box(0.03, 0.03, 0.6, metal('#e0e2e6', 0.15), 0, 1.7, 0.3));
    const ring = mesh(new THREE.TorusGeometry(0.14, 0.03, 10, 32), glowM('#f4fbff', 2.6), 0, 1.6, 0.6); ring.userData.glow = { color: '#eef8ff', intensity: 1.0, range: 3 }; ring.userData.ink = false; arm.add(ring); arm.add(mesh(new THREE.CircleGeometry(0.12, 24), glass('#e8f6ff', 0.4), 0, 1.6, 0.6));
    g.add(boxB(1.4, 0.06, 0.7, M(T.wood, { rough: 0.35 }), 1.5, 0.74, -D + 0.45)); for (const x of [0.9, 2.1]) g.add(boxB(0.05, 0.74, 0.6, metal('#d8dce2', 0.2), x, 0, -D + 0.45));
    const mon = box(0.7, 0.42, 0.04, M('#1a1a20', { rough: 0.3 }), 1.5, 1.12, -D + 0.25); g.add(mon); const scr = plane(0.64, 0.36, new THREE.MeshBasicMaterial({ map: canvasTex('monitor', 512, 288, (c, w, h) => { const gg = c.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, '#e8f6f4'); gg.addColorStop(1, '#bfe4e0'); c.fillStyle = gg; c.fillRect(0, 0, w, h); c.fillStyle = '#1f9a92'; c.fillRect(0, 0, w, 40); c.fillStyle = '#fff'; c.font = 'bold 24px DejaVu Sans'; c.fillText('PATIENT: MINA CHO', 16, 28); c.fillStyle = '#c84a5a'; c.font = 'bold 22px DejaVu Sans'; c.fillText('Products in use: 17', 20, 100); c.fillStyle = '#333'; c.fillText('Plan: tretinoin + azelaic acid', 20, 150); }) }), 1.5, 1.12, -D + 0.275); scr.userData.glow = { color: '#c8f0ec', intensity: 0.5, range: 2 }; g.add(scr); g.add(boxB(0.06, 0.3, 0.06, M('#2a2a30'), 1.5, 0.78, -D + 0.25));
    g.add(boxB(0.9, 1.6, 0.4, glossy('#ffffff', 0.25), W / 2 - 0.5, 0, -1.6)); g.add(box(0.02, 1.3, 0.8, glass('#e0f0f4', 0.3), W / 2 - 0.94, 0.95, -1.6, { rot: [0, Math.PI / 2, 0] }));
    for (let k = 0; k < 9; k++) g.add(cyl(0.04, 0.04, 0.16, glass(['#a8d8f0', '#f2b8c8', '#f4d070'][k % 3], 0.8), W / 2 - 0.8 + (k % 3) * 0.2, 0.45 + Math.floor(k / 3) * 0.4, -1.6));
    { const pl = new THREE.Group(); pl.position.set(2.0, 0.8, -D + 0.5); g.add(pl); pl.add(cyl(0.07, 0.06, 0.14, glossy('#1f9a92', 0.3), 0, 0, 0)); for (let k = 0; k < 6; k++) { const lf = mesh(new THREE.ConeGeometry(0.03, 0.3, 6), M('#3a8a4a', { rough: 0.5 }), Math.cos(k) * 0.04, 0.28, Math.sin(k) * 0.04); lf.rotation.z = Math.cos(k * 2) * 0.3; pl.add(lf); } }
    L(CLINIC.x, H - 0.3, -2, '#f4fbff', 3.0, 7); L(CLINIC.x - 1.5, 2.2, -1.5, '#fff4e4', 1.6, 6);
  }
  // =====================================================================  SKIN (the cutaway)
  const skin = new THREE.Group(); skin.position.copy(SKIN); add(skin);
  const belt = [], dead = [], flakes = [], bugs = [], pigDots = [], drops = [], uv = [], collagen = [];
  let clog, clogM, shield, wax, tear, pore, skinTop;
  { const g = skin; const W = 8, D = 4;
    g.add(mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#2a1626', roughness: 0.35, envMapIntensity: 0.8 }), 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    const layer = (y0, h, col, r = 0.6) => { const m = boxB(W, h, D, new THREE.MeshStandardMaterial({ color: col, roughness: r, envMapIntensity: 0.6 }), 0, y0, 0); g.add(m); return m; };
    layer(0, 1.2, '#f6e09a', 0.5); layer(1.2, 2.0, '#f2a8b0', 0.55); const epi = layer(3.2, 0.9, '#f6d2b8', 0.45);
    for (let k = 0; k < 18; k++) { const b = sph(0.22 + hash(k) * 0.1, new THREE.MeshStandardMaterial({ color: '#fbe7a8', roughness: 0.3 }), -3.6 + (k % 9) * 0.9, 0.6 + (k > 8 ? 0.35 : -0.2), D / 2 - 0.15); b.scale.z = 0.4; g.add(b); }
    // epidermis cells on the cut face: rows of rounded tiles, flatter toward the top
    for (let r = 0; r < 4; r++) for (let k = 0; k < 18; k++) { const c = sph(0.16, glossy(['#fbe2cc', '#f6d4b4', '#f0c8a4', '#e8bc96'][3 - r], 0.35), -3.75 + k * 0.44 + (r % 2) * 0.22, 3.32 + r * 0.2, D / 2 + 0.02, { seg: 14, seg2: 10 }); c.scale.set(1.3 + r * 0.25, 0.6 - r * 0.1, 0.35); g.add(c); }   // soft round cells, flattening as they rise
    // the surface: a soft skin top with little pore dimples, and a deep pore funnel at x = 1.5
    skinTop = boxB(W, 0.06, D, new THREE.MeshStandardMaterial({ color: '#f8d8c4', roughness: 0.35, envMapIntensity: 0.8 }), 0, 4.1, 0); g.add(skinTop);
    pore = mesh(new THREE.CylinderGeometry(0.28, 0.06, 1.6, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#c87a7a', roughness: 0.5, side: THREE.DoubleSide }), 1.5, 3.38, D / 2 - 0.3); g.add(pore);
    { const hair = cyl(0.03, 0.04, 2.2, M('#2a1a12', { rough: 0.4 }), 1.5, 2.6, D / 2 - 0.3); hair.rotation.z = 0.15; g.add(hair); }   // a hair growing out of the pore
    clogM = new THREE.MeshStandardMaterial({ color: '#f2ead0', roughness: 0.4, emissive: '#000000' }); clog = sph(0.2, clogM, 1.5, 2.8, D / 2 - 0.3); clog.scale.y = 1.4; g.add(clog);
    // collagen: wavy ropes across the dermis (they thicken and multiply with the collagen state)
    for (let k = 0; k < 8; k++) { const pts = []; for (let i = 0; i <= 20; i++) pts.push(new THREE.Vector3(-3.8 + i * 0.38, 1.6 + k * 0.2 + 0.08 * Math.sin(i * 1.3 + k), D / 2 + 0.03 + (k % 3) * 0.03)); const tube = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.075, 10), new THREE.MeshStandardMaterial({ color: '#fffaf2', roughness: 0.25, emissive: '#ffe8f0', emissiveIntensity: 0.35 }), 0, 0, 0); tube.userData.k = k; g.add(tube); collagen.push(tube); }
    // the conveyor belt: a rubber band with rollers rising from the base of the epidermis to the surface
    const bx = -1.6; g.add(boxB(0.7, 3.1, 0.06, M('#3a3a44', { rough: 0.5 }), bx, 1.1, D / 2 + 0.05)); for (const y of [1.15, 4.15]) g.add(cyl(0.1, 0.1, 0.8, metal('#c8ccd2', 0.2), bx, y - 0.4, D / 2 + 0.12, { rot: [0, 0, Math.PI / 2] }));
    for (let k = 0; k < 10; k++) { const c = sph(0.15, glossy('#f4c8a8', 0.3), bx, 1.3, D / 2 + 0.2); c.scale.z = 0.6; c.userData.k = k; g.add(c); belt.push(c); }
    for (let k = 0; k < 14; k++) { const d = box(0.36, 0.05, 0.26, M('#d8d0c8', { rough: 0.9 }), -3.4 + (k % 7) * 0.55, 4.16, -0.6 + Math.floor(k / 7) * 0.8); d.rotation.y = hash(k) * 2; d.visible = false; g.add(d); dead.push(d); }
    for (let k = 0; k < 10; k++) { const f = box(0.28, 0.03, 0.22, M('#e8e0d8', { rough: 0.9 }), 0, 0, 0); f.visible = false; g.add(f); flakes.push(f); }
    // bacteria (green blobs) around the pore, pigment cells (brown stars) at the base of the epidermis spraying dots up
    for (let k = 0; k < 6; k++) { const b = new THREE.Group(); const body = sph(0.12, glossy('#7ac84a', 0.35), 0, 0, 0); body.scale.set(1.5, 1, 1); b.add(body); for (let j = 0; j < 6; j++) b.add(cyl(0.008, 0.008, 0.12, M('#4a8a2a'), Math.cos(j) * 0.16, 0, Math.sin(j) * 0.1, { rot: [0, 0, j] })); b.userData.k = k; b.visible = false; g.add(b); bugs.push(b); }
    const pigs = []; for (let k = 0; k < 3; k++) { const p = new THREE.Group(); p.position.set(-0.4 + k * 1.3, 3.28, D / 2 + 0.06); g.add(p); p.add(sph(0.13, glossy('#8a5a3a', 0.35), 0, 0, 0)); for (let j = 0; j < 5; j++) { const a = mesh(new THREE.ConeGeometry(0.05, 0.25, 6), glossy('#8a5a3a', 0.35), Math.cos(j * 1.25) * 0.15, Math.sin(j * 1.25) * 0.15, 0); a.rotation.z = j * 1.25 - Math.PI / 2; p.add(a); } pigs.push(p); }
    for (let k = 0; k < 18; k++) { const d = sph(0.04, M('#6a3a1e', { rough: 0.6 }), 0, 0, 0, { seg: 8, seg2: 6 }); d.visible = false; g.add(d); pigDots.push(d); }
    // cream drops (teal tretinoin, gold azelaic), UV rays, the sunscreen shield, a wax strip and the tear it makes
    for (let k = 0; k < 8; k++) { const d = sph(0.11, new THREE.MeshStandardMaterial({ color: '#40d0c0', roughness: 0.1, emissive: '#20a090', emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }), 0, 0, 0); d.scale.y = 1.3; d.visible = false; d.userData.glow = { color: '#40e0d0', intensity: 0.4, range: 2 }; g.add(d); drops.push(d); }
    for (let k = 0; k < 6; k++) { const r = box(0.06, 2.2, 0.06, glowM('#b070ff', 2.2), 0, 0, 0); r.visible = false; r.userData.ink = false; r.userData.glow = { color: '#a060ff', intensity: 0.5, range: 2.5 }; g.add(r); uv.push(r); }
    shield = mesh(new THREE.BoxGeometry(W + 0.2, 0.12, D + 0.2), new THREE.MeshPhysicalMaterial({ color: '#ffe680', roughness: 0.1, transparent: true, opacity: 0.45, emissive: '#ffd040', emissiveIntensity: 0.4, depthWrite: false }), 0, 4.22, 0); shield.visible = false; shield.userData.ink = false; g.add(shield);
    wax = new THREE.Group(); wax.position.set(2.6, 4.14, 0.6); g.add(wax); wax.add(boxB(1.8, 0.07, 0.8, glossy('#ff7aa8', 0.2), 0.9, 0, 0)); wax.add(boxB(1.8, 0.04, 0.82, M('#ffffff', { rough: 0.6 }), 0.9, 0.07, 0)); wax.add(box(0.25, 0.1, 0.82, M('#ffffff'), 1.85, 0.12, 0)); wax.visible = false;
    tear = mesh(new THREE.PlaneGeometry(1.3, 0.35), M('#b82a3a', { rough: 0.5 }), 3.1, 4.14, 0.6, { rot: [-Math.PI / 2, 0, 0.1] }); tear.visible = false; g.add(tear);
    // the studio around it: soft rim lights, a dark glossy floor, floating bokeh dots
    for (let k = 0; k < 30; k++) { const b = sph(0.06 + hash(k, 3) * 0.1, glowM(['#ff9ac0', '#ffd0a0', '#c8a0ff'][k % 3], 1.2), (hash(k) - 0.5) * 30, 2 + hash(k, 1) * 8, -8 - hash(k, 2) * 10, { seg: 8, seg2: 6 }); b.userData.ink = false; b.castShadow = false; g.add(b); }
    L(SKIN.x - 5, 7, 6, '#ffe8f0', 4.0, 16); L(SKIN.x + 6, 5, 5, '#c8d8ff', 3.0, 14); L(SKIN.x, 6, -4, '#ff9ac0', 2.5, 12);
  }
  // =====================================================================  FIELD
  const stalks = [];
  { const g = new THREE.Group(); g.position.copy(FIELD); add(g);
    g.add(mesh(new THREE.PlaneGeometry(200, 200), M(canvasTex('t17soil', 512, 512, (c, w, h) => { c.fillStyle = '#8a6a3a'; c.fillRect(0, 0, w, h); const rr = rng(5); for (let i = 0; i < 9000; i++) { c.fillStyle = rr() < 0.5 ? 'rgba(60,40,20,0.3)' : 'rgba(180,150,90,0.3)'; c.fillRect(rr() * w, rr() * h, 3, 3); } }, { repeat: [40, 40] }), { rough: 0.95 }), 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    const stemG = new THREE.CylinderGeometry(0.006, 0.01, 1.0, 4).translate(0, 0.5, 0), headW = new THREE.SphereGeometry(0.035, 6, 5).scale(1, 3.2, 1), awn = new THREE.CylinderGeometry(0.002, 0.002, 0.16, 3).translate(0, 0.08, 0);
    const N = 2400; const stems = new THREE.InstancedMesh(stemG, M('#c8a040', { rough: 0.6 }), N), heads = new THREE.InstancedMesh(headW, new THREE.MeshStandardMaterial({ color: '#e8c060', roughness: 0.35, envMapIntensity: 0.9 }), N), awns = new THREE.InstancedMesh(awn, M('#f0d080'), N);
    const m4 = new THREE.Matrix4(); for (let i = 0; i < N; i++) { const x = (hash(i, 1) - 0.5) * 30, z = -2 - hash(i, 2) * 26; if (Math.abs(x) < 0.7 && z > -6) { stalks.push(null); } const h = 0.8 + hash(i, 3) * 0.35, ry = hash(i, 4) * 6;
      m4.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((hash(i, 5) - 0.5) * 0.2, ry, (hash(i, 6) - 0.5) * 0.2)), new THREE.Vector3(1, h, 1)); stems.setMatrixAt(i, m4);
      m4.compose(new THREE.Vector3(x, h * 1.0 + 0.04, z), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)); heads.setMatrixAt(i, m4); m4.compose(new THREE.Vector3(x, h * 1.0 + 0.12, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, ry, 0)), new THREE.Vector3(1, 1, 1)); awns.setMatrixAt(i, m4); }
    g.add(stems, heads, awns); stalks.push(stems, heads, awns);
    for (let k = 0; k < 9; k++) g.add(boxB(0.08, 1.0, 0.08, M(T.wood, { rough: 0.8 }), -6 + k * 1.5, 0, -1.2)); g.add(boxB(12, 0.08, 0.05, M(T.wood), 0, 0.85, -1.2)); g.add(boxB(12, 0.08, 0.05, M(T.wood), 0, 0.5, -1.2));
    const barn = new THREE.Group(); barn.position.set(9, 0, -34); g.add(barn); barn.add(boxB(8, 5, 6, M(painted(1721, '#b8382a', { grimeAmt: 0.2 }), { rough: 0.7 }), 0, 0, 0)); const roof = mesh(new THREE.CylinderGeometry(3.4, 3.4, 8.2, 3, 1), glossy('#5a5a62', 0.35), 0, 6.2, 0, { rot: [0, 0, Math.PI / 2] }); roof.scale.set(1, 1, 0.9); barn.add(roof); barn.add(boxB(2, 2.6, 0.1, M('#f4f0e6'), 0, 0, 3.02));
    for (let k = 0; k < 6; k++) { const h = mesh(new THREE.SphereGeometry(30 + hash(k) * 20, 20, 10), M(['#6a9a4a', '#7aa858', '#5a8a44'][k % 3], { rough: 0.95 }), -80 + k * 35, -18, -90 - hash(k, 1) * 30); h.scale.y = 0.45; g.add(h); }
    for (let k = 0; k < 8; k++) { const t = new THREE.Group(); t.position.set(-20 + k * 6 + hash(k) * 3, 0, -40 - hash(k, 2) * 10); g.add(t); t.add(cyl(0.2, 0.3, 2.4, M('#5a3a22'), 0, 0, 0)); t.add(sph(1.6, M('#3a7a3a', { rough: 0.8 }), 0, 3.2, 0)); }
  }
  // =====================================================================  LIVING
  { const g = new THREE.Group(); g.position.copy(LIVING); add(g); const W = 6, D = 4.5, H = 2.9;
    g.add(mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: planks(1731, { base: '#9a6a44', n: 10, nails: false, varnish: true }), roughness: 0.25, envMapIntensity: 1.1 }), 0, 0, -D / 2, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    const wallM = M(painted(1732, '#e8dcd0', { grimeAmt: 0.03 }), { rough: 0.7 }); for (const s of [-1, 1]) g.add(boxB(0.1, H, D, wallM, s * W / 2, 0, -D / 2)); g.add(boxB(W, 0.08, D, M('#f4eee8'), 0, H, -D / 2));
    // the big window wall with a dusk city outside (lit windows glow)
    g.add(boxB(W, 0.5, 0.1, wallM, 0, 0, -D)); g.add(boxB(W, 0.3, 0.1, wallM, 0, H - 0.3, -D)); for (const x of [-W / 2 + 0.1, -1, 1, W / 2 - 0.1]) g.add(boxB(0.12, H, 0.14, glossy('#2a2a30', 0.3), x, 0, -D));
    g.add(box(W, H - 0.8, 0.02, glass('#c8d0f0', 0.18), 0, 0.5 + (H - 0.8) / 2, -D + 0.02));
    for (let k = 0; k < 14; k++) { const bw = 2 + hash(k) * 3, bh = 6 + hash(k, 1) * 18; const bd = boxB(bw, bh, 2, M('#2a2840', { rough: 0.8 }), -14 + k * 2.2, -2, -D - 6 - hash(k, 2) * 8); g.add(bd); for (let j = 0; j < 6; j++) { if (hash(k, j + 9) < 0.4) continue; const wn = box(0.4, 0.5, 0.05, glowM(hash(k, j) < 0.5 ? '#ffd890' : '#ffe8c0', 1.4), bd.position.x - bw / 3 + (j % 2) * bw / 1.6, 1 + j * 2.4, bd.position.z + 1.02); wn.userData.ink = false; wn.castShadow = false; g.add(wn); } }
    // velvet sofa, glass coffee table with brass legs, rug, floor lamp (paper shade glows), bookshelf, plants, cushions
    const sofaM = new THREE.MeshStandardMaterial({ color: '#1f6a72', roughness: 0.45, sheen: 1, envMapIntensity: 0.8 });
    g.add(boxB(2.6, 0.42, 0.95, sofaM, 0, 0, -D + 1.2)); g.add(boxB(2.6, 0.5, 0.25, sofaM, 0, 0.42, -D + 0.8)); for (const s of [-1, 1]) g.add(boxB(0.25, 0.62, 0.95, sofaM, s * 1.3, 0, -D + 1.2));
    for (let k = 0; k < 3; k++) { const c = boxB(0.45, 0.4, 0.14, M(['#f2b8c8', '#f4d070', '#f6f2ec'][k], { rough: 0.6 }), -0.8 + k * 0.8, 0.42, -D + 0.98); c.rotation.z = (k - 1) * 0.15; g.add(c); }
    g.add(mesh(new THREE.CircleGeometry(1.6, 40), M(canvasTex('rug17', 512, 512, (c, w, h) => { c.fillStyle = '#e8d8c0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c84a5a'; c.lineWidth = 18; for (let r = 60; r < 250; r += 45) { c.beginPath(); c.arc(w / 2, h / 2, r, 0, 7); c.stroke(); } }), { rough: 1 }), 0, 0.005, -D + 2.4, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    g.add(box(1.2, 0.03, 0.6, glass('#d8eef4', 0.45), 0, 0.42, -D + 2.4)); for (const [x, z] of [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]]) g.add(cyl(0.015, 0.015, 0.42, metal('#d0a850', 0.25), x, 0, -D + 2.4 + z));
    g.add(cyl(0.12, 0.12, 0.02, metal('#e8e8ec', 0.15), 0.3, 0.44, -D + 2.35)); g.add(cyl(0.04, 0.04, 0.12, glossy('#ffffff', 0.15), -0.3, 0.44, -D + 2.45));
    const lamp = new THREE.Group(); lamp.position.set(-2.2, 0, -D + 0.9); g.add(lamp); lamp.add(cyl(0.18, 0.2, 0.04, metal('#d0a850', 0.25), 0, 0, 0)); lamp.add(cyl(0.015, 0.015, 1.5, metal('#d0a850', 0.25), 0, 0, 0));
    const shade = mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.36, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#fff4e0', emissive: '#ffcc88', emissiveIntensity: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }), 0, 1.68, 0); shade.userData.glow = { color: '#ffc880', intensity: 0.9, range: 4.5 }; lamp.add(shade);
    const shelf = new THREE.Group(); shelf.position.set(W / 2 - 0.25, 0, -D + 1.8); g.add(shelf); shelf.add(boxB(0.35, 2.0, 1.4, M(T.wood, { rough: 0.5 }), 0, 0, 0)); for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) shelf.add(boxB(0.22, 0.24 + hash(k, r) * 0.1, 0.05, M(['#c84a5a', '#2a6ab0', '#f4d070', '#3a8a5a', '#f6f2ec'][(k + r) % 5], { rough: 0.6 }), -0.03, 0.15 + r * 0.48, -0.55 + k * 0.16));
    for (const [x, z, s] of [[2.3, -D + 0.5, 1.2], [-2.6, -D + 3.6, 0.9]]) { const pl = new THREE.Group(); pl.position.set(x, 0, z); g.add(pl); pl.add(cyl(0.2 * s, 0.16 * s, 0.4 * s, glossy('#f4f0e8', 0.2), 0, 0, 0)); for (let k = 0; k < 9; k++) { const lf = mesh(new THREE.SphereGeometry(0.18 * s, 8, 6), M('#2e7a3e', { rough: 0.5 }), Math.cos(k * 0.7) * 0.25 * s, (0.6 + (k % 3) * 0.25) * s, Math.sin(k * 0.7) * 0.25 * s); lf.scale.set(1.4, 0.4, 0.8); pl.add(lf); } }
    // string lights along the window top
    for (let k = 0; k < 24; k++) { const b = sph(0.03, glowM('#ffe0a0', 2.2), -W / 2 + 0.2 + k * (W - 0.4) / 23, H - 0.42 - 0.08 * Math.sin(k / 23 * Math.PI * 3) ** 2, -D + 0.12, { seg: 8, seg2: 6 }); b.userData.ink = false; b.castShadow = false; g.add(b); if (k % 8 === 4) b.userData.glow = { color: '#ffd890', intensity: 0.5, range: 3 }; }
    L(LIVING.x, H - 0.4, -2, '#ffe0c0', 1.6, 7);
  }
  // =====================================================================  REUNION
  const balloons = [];
  { const g = new THREE.Group(); g.position.copy(REUNION); add(g); const W = 14, D = 10, H = 5;
    g.add(mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: planks(1741, { base: '#a8703a', n: 18, nails: false, varnish: true }), roughness: 0.12, envMapIntensity: 1.5 }), 0, 0, -D / 2, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    const wallM = M(painted(1742, '#2a2a48', { grimeAmt: 0.03 }), { rough: 0.6 }); g.add(boxB(W, H, 0.12, wallM, 0, 0, -D)); for (const s of [-1, 1]) g.add(boxB(0.12, H, D, wallM, s * W / 2, 0, -D / 2)); g.add(boxB(W, 0.1, D, M('#1a1a2a'), 0, H, -D / 2));
    for (let k = 0; k < 7; k++) { const p = boxB(0.4, H, 0.3, glossy('#3a3a5a', 0.3), -W / 2 + 1 + k * 2, 0, -D + 0.2); g.add(p); g.add(box(0.36, 0.5, 0.04, glowM('#ffd890', 0.9), -W / 2 + 1 + k * 2, 2.6, -D + 0.37)); }
    const banner = canvasTex('banner17', 1536, 256, (c, w, h) => { c.fillStyle = '#c8203a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2c040'; c.lineWidth = 14; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#ffffff'; c.font = 'bold 110px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLASS REUNION  ★  10 YEARS', w / 2, h / 2 + 4); });
    g.add(box(7, 1.1, 0.04, M(banner, { rough: 0.6 }), 0, 3.9, -D + 0.4));
    // string lights in swags across the hall, each swag with real light
    for (let r = 0; r < 4; r++) for (let k = 0; k < 30; k++) { const t = k / 29, x = -W / 2 + 0.5 + t * (W - 1), z = -D + 1.5 + r * 2.2, y = H - 0.5 - 0.6 * Math.sin(t * Math.PI); const b = sph(0.045, glowM(['#ffe0a0', '#ffc0d0', '#c0e0ff'][(k + r) % 3], 2.4), x, y, z, { seg: 8, seg2: 6 }); b.userData.ink = false; b.castShadow = false; g.add(b); if (k % 10 === 5) b.userData.glow = { color: '#ffd8a0', intensity: 0.6, range: 5 }; }
    // round tables: cloths, candles that glow, glasses; balloons (glossy) in clusters
    for (let k = 0; k < 6; k++) { const x = (k % 3 - 1) * 4.2, z = -D + 3 + Math.floor(k / 3) * 3.6; if (Math.abs(x) < 1 && z > -5) continue; const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t); t.add(cyl(0.75, 0.9, 0.76, M('#f6f2ec', { rough: 0.8 }), 0, 0, 0));
      const cnd = cyl(0.03, 0.03, 0.14, M('#fff8e8'), 0, 0.76, 0); t.add(cnd); const fl = sph(0.025, glowM('#ffb050', 3), 0, 0.93, 0, { seg: 8, seg2: 6 }); fl.scale.y = 1.6; fl.userData.ink = false; fl.userData.glow = { color: '#ffb050', intensity: 0.5, range: 2.5, flicker: true }; t.add(fl);
      for (let j = 0; j < 5; j++) t.add(cyl(0.035, 0.03, 0.14, glass('#e8f4ff', 0.5), Math.cos(j * 1.25) * 0.5, 0.76, Math.sin(j * 1.25) * 0.5)); }
    for (let k = 0; k < 18; k++) { const c = ['#f04a6a', '#f2c040', '#4ab0f0', '#f6f2ec', '#b070f0'][k % 5]; const b = sph(0.28, new THREE.MeshStandardMaterial({ color: c, roughness: 0.15, metalness: 0.1, envMapIntensity: 1.4 }), (k < 9 ? -W / 2 + 0.9 : W / 2 - 0.9) + (hash(k) - 0.5) * 0.6, 2.2 + hash(k, 1) * 1.2, -D + 1.2 + (k % 9) * 0.25); b.scale.y = 1.2; b.userData.k = k; g.add(b); balloons.push(b); }
    // DJ booth with a glowing panel, a doorway glowing with hallway light
    g.add(boxB(2.2, 1.1, 0.8, glossy('#1a1a26', 0.25), W / 2 - 2, 0, -D + 1.2)); const pnl = box(2.0, 0.3, 0.02, glowM('#7a5aff', 1.3), W / 2 - 2, 0.75, -D + 1.61); pnl.userData.glow = { color: '#8a6aff', intensity: 0.6, range: 4 }; g.add(pnl);
    L(REUNION.x, H - 1, -4, '#ffd8b0', 2.4, 12); L(REUNION.x - 4, 3, -6, '#ffb0c8', 1.6, 9); L(REUNION.x + 4, 3, -6, '#b0c8ff', 1.6, 9);
  }

  // ---------- effects: sparkles (glass skin), tears of joy, confetti ----------
  const sparkT = canvasTex('t17spark', 64, 64, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#ffffff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 6 : 30; c.lineTo(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); } c.fill(); });
  const sparks = Array.from({ length: 12 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.userData.fx = true; s.visible = false; add(s); return s; });
  const confetti = Array.from({ length: 60 }, (_, i) => { const m = box(0.05, 0.005, 0.03, M(['#f04a6a', '#f2c040', '#4ab0f0', '#7adc6a', '#b070f0'][i % 5]), 0, 0, 0); m.visible = false; m.castShadow = false; m.userData.ink = false; add(m); return m; });
  const pool = [0, 1, 2, 3, 4].map(() => { const l = new THREE.PointLight('#fff4e0', 0, 9, 1.6); add(l); return l; });
  function aimSun(target, size) { sun.target.position.set(...target); sun.position.copy(sun.target.position).add(state.sunDir.clone().multiplyScalar(200)); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 10, far: 600 }); sun.shadow.camera.updateProjectionMatrix(); }
  let calLast = '';
  function drawCal(week) { const key = String(week); if (key === calLast) return; calLast = key; const g = S.userData.bath.userData, c = g.calC.getContext('2d'), w = 384, h = 512; c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e86a8a'; c.fillRect(0, 0, w, 110); c.fillStyle = '#fff'; c.font = 'bold 64px DejaVu Sans'; c.textAlign = 'center'; c.fillText('WEEK', w / 2, 82);
    c.fillStyle = '#2a2a30'; c.font = 'bold 230px DejaVu Sans'; c.fillText(String(week), w / 2, 360); c.fillStyle = '#c84a5a'; c.font = 'bold 34px DejaVu Sans'; c.fillText('reunion in ' + Math.max(0, 12 - week), w / 2, 450); g.calT.needsUpdate = true; }
  drawCal(0);
  const world = { scene: S, sun, state, setTime, aimSun, ground, practicals: [],
    get sunDir() { return state.sunDir; },
    groundAt() { return 0; },
    reset() { const bu = S.userData.bath.userData; bu.prods.visible = true; bu.hero.visible = false; skinTop.material.color.set('#f8d8c4'); skinTop.material.emissive.set('#000000'); [...dead, ...flakes, ...bugs, ...pigDots, ...drops, ...uv, ...sparks, ...confetti].forEach(o => (o.visible = false)); shield.visible = false; wax.visible = false; tear.visible = false; this.practicals = []; },
    // st: time; week (calendar); bin (lid 0..1); skin {speed, pile, clog (0 deep .. 1 out), collagen, bugs, pigment, drops: 'tret'|'aze', uv, shield, wax (0..1 lift), tear};
    //     sparkle [[x,y,z,f0]]; confetti f0
    apply(st, f) { const t = f / 30; if (st.time) setTime(st.time); if (st.week !== undefined) drawCal(st.week);
      if (st.counter === 'clean') { S.userData.bath.userData.prods.visible = false; S.userData.bath.userData.hero.visible = true; }
      const bin = S.userData.bath.userData.bin; bin.userData.lid.rotation.x = -(st.bin || 0) * 1.1;
      const K = st.skin || {}; if (K.irritate) { skinTop.material.color.set('#f08080'); skinTop.material.emissive.set('#c83030'); skinTop.material.emissiveIntensity = 0.35 * K.irritate; } const sp = K.speed ?? 0.4, D = 4, bx = -1.6;
      belt.forEach(c => { const u = ((t * sp * 0.25 + c.userData.k / belt.length) % 1); c.position.set(bx, 1.3 + u * 2.75, D / 2 + 0.2); c.scale.set(1 - u * 0.4, 1 - u * 0.5, 0.6); c.material.color.setRGB(0.96 - u * 0.15, 0.78 - u * 0.12, 0.66 - u * 0.1); });
      const pile = K.pile ?? 0; dead.forEach((d, i) => { d.visible = i < pile * dead.length; d.position.y = 4.16 + Math.floor(i / 7) * 0.05; });
      if (K.shed) flakes.forEach((fl, i) => { const u = ((t * 0.4 + i / flakes.length) % 1); fl.visible = true; fl.position.set(-3.4 + (i % 5) * 1.5 + Math.sin(u * 6 + i) * 0.3, 4.2 + u * 2.4, -0.8 + (i % 3) * 0.7); fl.rotation.set(u * 4, i, u * 3); });
      const cl = K.clog ?? 0; clog.position.y = 2.8 + cl * 1.5; clog.scale.setScalar(1 + cl * 0.3); clog.scale.y *= 1.4; clogM.emissive.set(cl > 0.85 ? '#c84a4a' : '#000000'); clogM.emissiveIntensity = cl > 0.85 ? 0.4 : 0;
      const co = K.collagen ?? 0.3; collagen.forEach(c => { c.visible = c.userData.k < 3 + co * 5; c.scale.y = 0.7 + co * 0.6; c.material.emissiveIntensity = 0.15 + co * 0.4; });
      bugs.forEach((b, i) => { b.visible = i < (K.bugs || 0) * bugs.length; const a = t * 0.8 + i; b.position.set(1.5 + Math.cos(a) * (0.5 + i * 0.08), 3.1 + Math.sin(a * 1.3) * 0.3, D / 2 - 0.1 + Math.sin(a) * 0.15); b.rotation.z = a; });
      pigDots.forEach((d, i) => { const pg = K.pigment ?? 0; d.visible = i < pg * pigDots.length; const u = ((t * 0.3 + i / pigDots.length) % 1); d.position.set(-0.4 + (i % 3) * 1.3 + Math.sin(i) * 0.15, 3.3 + u * 0.8, D / 2 + 0.08); });
      if (K.drops) drops.forEach((d, i) => { const u = ((t * 0.5 + i / drops.length) % 1); d.visible = true; const tret = K.drops === 'tret'; d.material.color.set(tret ? '#40d0c0' : '#f2c040'); d.material.emissive.set(tret ? '#20a090' : '#c89020'); d.userData.glow.color = tret ? '#40e0d0' : '#ffc040'; d.position.set(-3 + (i % 4) * 2 + Math.sin(i) * 0.3, 7 - u * 2.8, -0.6 + (i % 2) * 1.2); d.scale.setScalar(u > 0.9 ? 1.4 - (u - 0.9) * 8 : 1); d.scale.y *= 1.3; });
      if (K.uv) uv.forEach((r, i) => { r.visible = true; const u = ((t * 0.9 + i / uv.length) % 1); r.position.set(-3 + i * 1.2 + 1.2 - u * 1.2, 4.2 + (K.shield ? 1.2 : 0) + 1.1 * (1 - u) + 0.8, SKIN.z); r.rotation.z = 0.5; });
      shield.visible = !!K.shield; if (K.shield) shield.material.opacity = 0.25 + 0.2 * clamp01(K.shield);
      wax.visible = K.wax !== undefined; if (wax.visible) wax.rotation.z = clamp01(K.wax) * 0.9; tear.visible = !!K.tear;
      sparks.forEach(s => (s.visible = false)); (st.sparkle || []).forEach(([x, y, z, f0], j) => { for (let q = 0; q < 3; q++) { const s = sparks[(j * 3 + q) % sparks.length]; const tt = ((f - f0) / 18 + q * 0.33) % 1; if (f < f0) continue; s.visible = true; s.position.set(x + (q - 1) * 0.12, y + q * 0.05, z); const k = Math.sin(tt * Math.PI) * 0.12; s.scale.set(k, k, k); } });
      if (st.confetti !== undefined) confetti.forEach((m, i) => { const tt = (f - st.confetti) / 30; if (tt < 0) return; m.visible = true; m.position.set(REUNION.x + (hash(i) - 0.5) * 8, 4.5 - ((tt * (0.5 + hash(i, 1) * 0.4)) % 4.5), REUNION.z - 5 + (hash(i, 2) - 0.5) * 6); m.rotation.set(tt * 3 + i, tt * 2, i); });
      balloons.forEach(b => { b.position.y += 0; b.rotation.z = 0.08 * Math.sin(t * 0.8 + b.userData.k); });
      if (st.fog) { S.fog.near = st.fog[0]; S.fog.far = st.fog[1]; } },
    setHeld() {},
    lightsNow() { const out = []; pool.forEach(pl => { if (pl.intensity > 0.01) out.push({ p: pl.position.clone(), col: pl.color.clone(), i: pl.intensity, r: pl.distance }); }); return out; },
    onCam(cam, f) { const c = cam.position; const near = lampPos.map(l => ({ l, d: l.p.distanceTo(c) })).sort((a, b) => a.d - b.d).slice(0, pool.length);
      pool.forEach((pl, i) => { const n = near[i]; if (!n) { pl.intensity = 0; return; } pl.position.copy(n.l.p); pl.color.set(n.l.col); pl.distance = n.l.r; pl.intensity = n.l.i; }); this.practicals = [];
      for (const m of stalks) if (m && m.isInstancedMesh) m.rotation.z = 0.02 * Math.sin(f / 30 * 1.3); },
    update(t) { uTime.value = t; },
  };
  setTime('day'); world.reset(); aimSun([0, 0, -1.5], 6);
  return world;
}
