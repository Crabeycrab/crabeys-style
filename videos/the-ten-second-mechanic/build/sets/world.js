// The world of "The Ten-Second Mechanic" (one map, metres): one dense city block, buildings wall to wall with no gaps
// (user rule + the town reference). The street runs along x; the garage side faces +z with its fronts at z = 0
// (sidewalk z 0..3.5, road z 3.5..12.5 with parking lanes, far sidewalk to z = 16, far fronts at z = 16 facing -z).
// Garage side, west to east: brick walk-up, barber, laundromat, OTTO'S garage (two bays + waiting room), BENNY'S
// garage next door, the diner, more walk-ups. Across: corner store, donut shop, pharmacy, apartments, a bus stop.
// Inside the garages: lifts, tool walls, tyres, a workbench, a detailed customer car with an opening hood and a
// full engine bay. The waiting room has chairs, a coffee machine and a TV that plays the flight-website ad.
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph, plane } from '../lib/build.js';
import { canvasTex, rng, painted, brick, planks } from '../lib/paint.js';
import { uTime } from './nature.js';

export const SW = 3.5, RD = [3.5, 12.5], FAR = 16;
export const OTTO = { x0: 0, x1: 14, d: 13 }, BENNY = { x0: 14, x1: 25, d: 12 };
export const BAY = new THREE.Vector3(4.2, 0, -6.2), BAYB = new THREE.Vector3(19.5, 0, -6.0), WAIT = new THREE.Vector3(11.6, 0, -6.0);
export function ground() { return 0; }
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

export function buildWorld() {
  const S = new THREE.Scene(); const r = rng(7171); const add = (...o) => { o.forEach(x => S.add(x)); return o[0]; };
  // ---------- skies: a warm city afternoon, a clean morning, golden evening ----------
  function sky(name, stops, glow, glowCol) { const t = canvasTex('skyM_' + name, 1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([of, col]) => g.addColorStop(of, col)); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const rr = rng(4); for (let i = 0; i < 26; i++) { const x = rr() * w, y = h * (0.15 + rr() * 0.25), rx = 40 + rr() * 90; const cg = c.createRadialGradient(x, y, 2, x, y, rx); cg.addColorStop(0, 'rgba(255,255,255,0.55)'); cg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = cg; c.fillRect(x - rx, y - rx, rx * 2, rx * 2); }
      const u = (0.5 + Math.atan2(glow.x, glow.z) / (2 * Math.PI)) % 1, sy = h * (0.5 - Math.asin(glow.y) / Math.PI);
      for (const dx of [-w, 0, w]) { const gl = c.createRadialGradient(u * w + dx, sy, 2, u * w + dx, sy, w * 0.2); gl.addColorStop(0, glowCol[0]); gl.addColorStop(0.12, glowCol[1]); gl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, h); } }, { repeat: [1, 1] });
    t.mapping = THREE.EquirectangularReflectionMapping; return t; }
  const TIMES = {
    day: { dir: new THREE.Vector3(0.5, 0.52, 0.69).normalize(), col: '#ffe2b4', int: 4.2, hemi: ['#b8d0f2', '#a8907a', 0.85], envI: 0.85, fog: '#e8dccc', fogR: [120, 1200], stops: [[0, '#4a8ad8'], [0.38, '#a4cbef'], [0.48, '#f2e6d2'], [0.53, '#e8dccc'], [1, '#8a8078']], glow: ['rgba(255,248,226,1)', 'rgba(255,220,160,0.6)'] },
    morning: { dir: new THREE.Vector3(-0.62, 0.36, 0.69).normalize(), col: '#ffd8a8', int: 4.0, hemi: ['#b0caf0', '#a89a88', 0.85], envI: 0.85, fog: '#ecdcd0', fogR: [120, 1200], stops: [[0, '#5a90d8'], [0.4, '#b0d0f0'], [0.49, '#f6e2d0'], [0.53, '#ecdcd0'], [1, '#8a8078']], glow: ['rgba(255,244,226,1)', 'rgba(255,206,150,0.6)'] },
    evening: { dir: new THREE.Vector3(0.8, 0.2, 0.56).normalize(), col: '#ffb070', int: 3.4, hemi: ['#b8a2b8', '#7a5a50', 0.75], envI: 0.65, fog: '#d8a890', fogR: [120, 1000], stops: [[0, '#3a3a78'], [0.34, '#8a6aa0'], [0.46, '#f09a6a'], [0.5, '#ffc078'], [0.54, '#e8b8a0'], [1, '#6a5a58']], glow: ['rgba(255,230,180,1)', 'rgba(255,150,80,0.7)'] },
  };
  for (const [k, T] of Object.entries(TIMES)) T.sky = sky(k, T.stops, T.dir, T.glow);
  S.fog = new THREE.Fog('#e8dccc', 120, 1200);
  const sun = new THREE.DirectionalLight('#ffe2b4', 4.2); add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  const hemi = new THREE.HemisphereLight('#b8d0f2', '#a8907a', 0.85); add(hemi);
  const state = { sunDir: new THREE.Vector3(), time: 'day', night: 0 };
  function setTime(name) { const T = TIMES[name]; state.time = name; state.sunDir.copy(T.dir); sun.color.set(T.col); sun.intensity = T.int; hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2];
    S.background = T.sky; S.environment = T.sky; S.environmentIntensity = T.envI; S.fog.color.set(T.fog); S.fog.near = T.fogR[0]; S.fog.far = T.fogR[1]; }
  const lampPos = []; const L = (x, y, z, col, i, rr, o = {}) => lampPos.push({ p: new THREE.Vector3(x, y, z), col, i, r: rr, ...o });

  // ---------- materials and textures ----------
  const T = {};
  T.asph = canvasTex('mAsph', 1024, 1024, (c, w, h) => { const rr = rng(8); c.fillStyle = '#56565c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = 60 + rr() * 50; c.fillStyle = `rgba(${v},${v},${v + 4},0.5)`; c.fillRect(rr() * w, rr() * h, 2, 2); }
    for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(30,30,34,0.5)'; c.lineWidth = 2; c.beginPath(); let x = rr() * w, y = rr() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rr() - 0.5) * 70; y += (rr() - 0.5) * 70; c.lineTo(x, y); } c.stroke(); }
    for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(20,20,24,0.25)'; c.beginPath(); c.ellipse(rr() * w, rr() * h, 30 + rr() * 60, 15 + rr() * 30, rr() * 3, 0, 7); c.fill(); } }, { repeat: [12, 1] });
  T.walk = canvasTex('mWalk', 512, 512, (c, w, h) => { const rr = rng(9); c.fillStyle = '#b8b2a8'; c.fillRect(0, 0, w, h); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = `rgb(${190 + rr() * 16},${184 + rr() * 14},${172 + rr() * 14})`; c.fillRect(x * 256 + 3, y * 256 + 3, 250, 250); }
    for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${rr() < 0.5 ? '255,255,255' : '90,80,70'},0.12)`; c.fillRect(rr() * w, rr() * h, 2, 2); } c.fillStyle = 'rgba(60,50,40,0.12)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(rr() * w, rr() * h, 6 + rr() * 14, 0, 7); c.fill(); } }, { repeat: [1, 1] });
  const asphM = new THREE.MeshStandardMaterial({ map: T.asph, roughness: 0.85 }), walkM = new THREE.MeshStandardMaterial({ map: T.walk, roughness: 0.8 });
  const curbM = M('#a8a29a', { rough: 0.7 }), trim = M('#f2efe6', { rough: 0.6 }), darkTrim = M('#2a2a30', { rough: 0.5 });
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#8aa0b8', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.35, envMapIntensity: 1.5, depthWrite: false });
  const chrome = new THREE.MeshStandardMaterial({ color: '#e6e9ee', metalness: 1, roughness: 0.1 }), rubber = new THREE.MeshStandardMaterial({ color: '#1c1c1e', roughness: 0.9 });
  // ---------- the ground: road with lane lines, parking lanes, crosswalk; sidewalks with curbs ----------
  { const road = add(mesh(new THREE.PlaneGeometry(400, RD[1] - RD[0]), asphM, 0, 0.0, (RD[0] + RD[1]) / 2, { rot: [-Math.PI / 2, 0, 0], cast: false })); road.userData.ink = false;
    const lineM = M('#f2e8c0', { rough: 0.5 }), yel = M('#f0c030', { rough: 0.5 }); for (let x = -200; x < 200; x += 6) add(box(3, 0.01, 0.14, lineM, x, 0.005, 8.0, { cast: false })).userData.ink = false;
    for (const z of [5.8, 10.2]) add(box(400, 0.01, 0.1, lineM, 0, 0.005, z, { cast: false })).userData.ink = false;
    for (let k = 0; k < 9; k++) add(box(0.5, 0.01, 8.6, lineM, -38 + k * 0.9, 0.006, 8.0, { cast: false })).userData.ink = false;
    for (const [z0, z1] of [[-0.2, SW], [RD[1], FAR + 0.2]]) { const g = new THREE.PlaneGeometry(400, z1 - z0); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 400 / 1.6, uv.getY(i) * (z1 - z0) / 1.6); const m = add(mesh(g, walkM, 0, 0.15, (z0 + z1) / 2, { rot: [-Math.PI / 2, 0, 0], cast: false })); m.userData.ink = false; }
    for (const z of [SW, RD[1]]) add(box(400, 0.16, 0.2, curbM, 0, 0.07, z + (z === SW ? -0.1 : 0.1), { cast: false }));
    const back = add(mesh(new THREE.PlaneGeometry(800, 800), M('#6a6660', { rough: 0.9 }), 0, -0.02, 0, { rot: [-Math.PI / 2, 0, 0], cast: false })); back.userData.ink = false; }

  // ---------- facade builder: walls with real window openings (frames, sills, lit or curtained glass), cornices, awnings, signs ----------
  const brickT = (seed, base) => brick(seed, { base, mortar: '#d8cfc0', rows: 22, cols: 7, grimeAmt: 0.2 });
  const sidingT = (seed, base) => canvasTex('siding' + seed + base, 512, 512, (c, w, h) => { const rr = rng(seed); c.fillStyle = base; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, y + 28, w, 4); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(0, y, w, 3); } for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(rr() * w, rr() * h, 30, 1); } }, { repeat: [1, 1] });
  const stuccoT = (seed, base) => painted(seed, base, { grimeAmt: 0.15, streak: 0.03 });
  const winT = k => canvasTex('win' + k, 128, 192, (c, w, h) => { const rr = rng(k); const lit = rr() < 0.4; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, lit ? '#ffe8b8' : '#4a5a6a'); g.addColorStop(1, lit ? '#e8b878' : '#2a3440'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (rr() < 0.6) { c.fillStyle = ['#c84a3a', '#e8d8b0', '#4a7a9a', '#9a6aa0', '#e8b040'][Math.floor(rr() * 5)]; c.fillRect(0, 0, w * 0.28, h); c.fillRect(w * 0.72, 0, w * 0.28, h); }
      if (rr() < 0.4) { c.fillStyle = '#3a6a3a'; c.beginPath(); c.arc(w * 0.5, h * 0.9, 22, Math.PI, 0); c.fill(); c.fillStyle = '#a8502a'; c.fillRect(w * 0.38, h * 0.9, w * 0.24, h * 0.1); }
      c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.4, 0); c.lineTo(0, h * 0.5); c.fill(); }, { repeat: [1, 1] });
  const winMs = [0, 1, 2, 3, 4, 5].map(k => new THREE.MeshStandardMaterial({ map: winT(k), emissiveMap: winT(k), emissive: '#ffffff', emissiveIntensity: 0.25, roughness: 0.15, metalness: 0.1 }));
  const signTex = (txt, bg, fg, font = 'bold 84px DejaVu Sans', w = 1024, h = 192, sub) => canvasTex('sg' + txt + bg, w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = fg; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, sub ? h * 0.42 : h / 2 + 4); if (sub) { c.font = 'bold 38px DejaVu Sans'; c.fillText(sub, w / 2, h * 0.78); } }, { repeat: [1, 1] });
  const awnT = (a_, b_) => canvasTex('awn' + a_ + b_, 256, 128, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32) % 2 ? a_ : b_; c.fillRect(x, 0, 32, h); } c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, h - 18, w, 18); }, { repeat: [3, 1] });
  // a facade: x0..x1 along the street, front plane at zf facing dir (+1 faces +z), floors, a wall texture; ground floor shop front with glass, door, sign, awning
  function facade(o) { const g = new THREE.Group(); add(g); const { x0, x1, zf, dir = 1, floors = 3, fh = 3.2, wall, shop = true, sign, signCol = ['#1e3a5a', '#f2e8d0'], awning, depth = 12, roof = '#4a4448', cornice = '#e8e2d6' } = o;
    const W = x1 - x0, H = floors * fh + (shop ? 0.6 : 0), cx = (x0 + x1) / 2; const wm = M(wall, { rough: 0.85 }); wall.repeat && wall.repeat.set(W / 4, H / 4);
    const body = boxB(W, H, depth, wm, cx, 0, zf - dir * depth / 2); g.add(body);
    g.add(boxB(W + 0.3, 0.35, 0.5, M(cornice, { rough: 0.6 }), cx, H, zf - dir * 0.1)); g.add(boxB(W + 0.1, 0.25, 0.3, M(cornice), cx, H - 0.6, zf + dir * 0.02)); g.add(boxB(W, 0.2, depth, M(roof, { rough: 0.8 }), cx, H + 0.02, zf - dir * depth / 2));
    const nW = Math.max(1, Math.floor(W / 2.6)); const y0 = shop ? fh + 0.6 : 0.6;
    for (let fl = shop ? 1 : 0; fl < floors; fl++) for (let k = 0; k < nW; k++) { const x = x0 + (k + 0.5) * W / nW, y = (shop ? 0.6 : 0) + fl * fh + 0.85; const ww = 1.15, wh = 1.6;
      const z = zf + dir * 0.03; const pane = plane(ww, wh, winMs[(k + fl * 3 + Math.floor(x0)) % winMs.length], x, y + wh / 2, z, { rot: [0, dir > 0 ? 0 : Math.PI, 0] }); pane.castShadow = false; g.add(pane);
      for (const [w_, h_, dx, dy] of [[ww + 0.24, 0.1, 0, wh + 0.05], [0.1, wh, -ww / 2 - 0.05, wh / 2], [0.1, wh, ww / 2 + 0.05, wh / 2], [0.06, wh, 0, wh / 2]]) g.add(box(w_, h_, 0.1, trim, x + dx, y + dy, zf + dir * 0.06));
      g.add(box(ww + 0.4, 0.12, 0.26, trim, x, y - 0.06, zf + dir * 0.12)); if (o.lintel) g.add(box(ww + 0.3, 0.22, 0.12, M(o.lintel), x, y + wh + 0.2, zf + dir * 0.06)); }
    if (shop) { const sw = W - 1.0; const gl = plane(sw * 0.62, 2.3, glassM, x0 + 0.6 + sw * 0.31, 1.45, zf + dir * 0.04, { rot: [0, dir > 0 ? 0 : Math.PI, 0] }); gl.castShadow = false; gl.userData.ink = false; g.add(gl);
      const inside = plane(sw * 0.62, 2.3, new THREE.MeshStandardMaterial({ map: o.shopT || winT(9 + Math.floor(x0)), emissiveMap: o.shopT || winT(9 + Math.floor(x0)), emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.8 }), x0 + 0.6 + sw * 0.31, 1.45, zf + dir * 0.0, { rot: [0, dir > 0 ? 0 : Math.PI, 0] }); inside.castShadow = false; g.add(inside);
      g.add(boxB(sw * 0.64, 0.3, 0.16, M(signCol[0]), x0 + 0.6 + sw * 0.31, 0.0, zf + dir * 0.08)); const dx = x0 + 0.6 + sw * 0.62 + sw * 0.19; g.add(boxB(1.0, 2.3, 0.08, M(o.door || '#2a4a3a', { rough: 0.5 }), dx, 0.15, zf + dir * 0.05)); g.add(box(0.06, 0.06, 0.1, chrome, dx + 0.32, 1.25, zf + dir * 0.12));
      for (const xx of [x0 + 0.5, x1 - 0.5]) g.add(boxB(0.3, fh + 0.6, 0.2, M(cornice), xx, 0, zf + dir * 0.05));
      if (sign) { const sm = new THREE.MeshStandardMaterial({ map: signTex(sign, signCol[0], signCol[1], o.signFont, 1024, 192, o.signSub), roughness: 0.5 }); const s = box(W - 1.2, 0.75, 0.12, sm, cx, fh + 0.05 + 0.375 - 0.15, zf + dir * 0.1); g.add(s); s.material = [M(signCol[0]), M(signCol[0]), M(signCol[0]), M(signCol[0]), dir > 0 ? sm : M(signCol[0]), dir > 0 ? M(signCol[0]) : sm]; }
      if (awning) { const aw = new THREE.Mesh(new THREE.PlaneGeometry(W - 1.0, 1.4), new THREE.MeshStandardMaterial({ map: awnT(awning[0], awning[1]), roughness: 0.8, side: THREE.DoubleSide })); aw.position.set(cx, fh - 0.45, zf + dir * 0.62); aw.rotation.x = dir > 0 ? -1.05 : 1.05; aw.rotation.y = dir > 0 ? 0 : Math.PI; aw.castShadow = true; aw.receiveShadow = true; g.add(aw);
        const v = new THREE.Mesh(new THREE.PlaneGeometry(W - 1.0, 0.25), new THREE.MeshStandardMaterial({ map: awnT(awning[0], awning[1]), roughness: 0.8, side: THREE.DoubleSide })); v.position.set(cx, fh - 0.95, zf + dir * 1.22); v.rotation.y = dir > 0 ? 0 : Math.PI; g.add(v); }
      L(cx, 2.8, zf + dir * 1.6, '#ffd8a0', 1.6, 6); }
    if (o.fireEscape) { const fe = M('#2a2a2e', { metal: 0.6, rough: 0.5 }); for (let fl = 1; fl < floors; fl++) { const y = 0.6 + fl * fh; g.add(boxB(3.2, 0.06, 1.0, fe, x0 + W * 0.3, y - 0.1, zf + dir * 0.6)); for (let k = 0; k < 9; k++) g.add(boxB(0.03, 0.9, 0.03, fe, x0 + W * 0.3 - 1.6 + k * 0.4, y - 0.04, zf + dir * 1.08)); g.add(boxB(3.2, 0.04, 0.04, fe, x0 + W * 0.3, y + 0.86, zf + dir * 1.08)); const st = box(0.6, 0.05, 3.6, fe, x0 + W * 0.3, y - fh / 2, zf + dir * 0.6); st.rotation.x = 0; st.rotation.z = 0.9; g.add(st); } }
    if (o.ac) for (let k = 0; k < 2; k++) g.add(box(0.7, 0.45, 0.5, M('#d8d8d2', { rough: 0.6 }), x0 + 1.2 + k * (W - 2.4), (shop ? fh + 0.6 : 0.6) + (k + 1) * fh - 0.9, zf + dir * 0.3));
    if (o.tank) { const tk = new THREE.Group(); tk.position.set(cx + W * 0.2, H + 0.2, zf - dir * depth * 0.6); g.add(tk); tk.add(cyl(1.0, 1.0, 1.8, M(planks(77, { base: '#8a6a4a', n: 10, nails: false })), 0, 1.0, 0)); tk.add(mesh(new THREE.ConeGeometry(1.1, 0.7, 12), M('#3a3a3e'), 0, 3.15, 0)); for (const [dx, dz] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]) tk.add(boxB(0.08, 1.0, 0.08, M('#2a2a2e'), dx, 0, dz)); }
    return g; }

  // ---------- the garage side (fronts at z = 0, facing the street) ----------
  const W1 = brickT(1101, '#a8503a'), W2 = brickT(1102, '#8a4a3a'), W3 = brickT(1103, '#b8805a');
  facade({ x0: -46, x1: -32, zf: 0, floors: 4, wall: W2, sign: 'HARBOR APTS', signCol: ['#2a3a2a', '#e8dcb0'], awning: ['#2a5a3a', '#e8e0c8'], fireEscape: true, ac: true, tank: true, lintel: '#d8d0c0' });
  facade({ x0: -32, x1: -22, zf: 0, floors: 3, wall: stuccoT(1104, '#e8d4b0'), sign: 'SAL\'S BARBER', signCol: ['#ffffff', '#c8202a'], awning: ['#c8202a', '#ffffff'], door: '#c8202a' });
  facade({ x0: -22, x1: -10, zf: 0, floors: 3, wall: sidingT(1105, '#7aa0b8'), sign: 'SUDS LAUNDROMAT', signCol: ['#1e6ab0', '#ffffff'], awning: ['#1e6ab0', '#e8f0f8'], ac: true });
  facade({ x0: -10, x1: 0, zf: 0, floors: 4, wall: W1, sign: 'CORNER PIZZA', signCol: ['#2a6a3a', '#fff2d0'], awning: ['#2a6a3a', '#c8302a'], fireEscape: true, lintel: '#d8d0c0' });
  facade({ x0: 25, x1: 36, zf: 0, floors: 2, wall: stuccoT(1106, '#f2e2c0'), sign: 'BLUE PLATE DINER', signCol: ['#1e3a6a', '#ffd040'], awning: ['#c8302a', '#f2f0e8'], door: '#1e3a6a', depth: 14 });
  facade({ x0: 36, x1: 50, zf: 0, floors: 4, wall: W3, sign: 'MAPLE HARDWARE', signCol: ['#5a2a1a', '#f2e0b0'], awning: ['#5a2a1a', '#e8c890'], fireEscape: true, ac: true, tank: true, lintel: '#e0d8c8' });
  facade({ x0: 50, x1: 64, zf: 0, floors: 3, wall: sidingT(1107, '#c8b090'), sign: 'BOOKS & VINYL', signCol: ['#2a2a30', '#f2c040'], awning: ['#2a2a30', '#f2c040'] });
  facade({ x0: -60, x1: -46, zf: 0, floors: 3, wall: sidingT(1108, '#a8b890'), sign: 'NAIL STUDIO', signCol: ['#e8508a', '#ffffff'], awning: ['#e8508a', '#ffffff'] });
  // ---------- across the street (fronts at z = FAR, facing -z) ----------
  const F = { zf: FAR, dir: -1 };
  facade({ ...F, x0: -40, x1: -26, floors: 4, wall: brickT(1201, '#9a4a38'), sign: 'CITY PHARMACY', signCol: ['#ffffff', '#1a8a5a'], awning: ['#1a8a5a', '#ffffff'], fireEscape: true, lintel: '#d8d0c0' });
  facade({ ...F, x0: -26, x1: -14, floors: 3, wall: stuccoT(1202, '#f0c8b8'), sign: 'DOT\'S DONUTS', signCol: ['#f2a0c0', '#7a2a4a'], awning: ['#f2a0c0', '#ffffff'], door: '#7a2a4a' });
  facade({ ...F, x0: -14, x1: -2, floors: 4, wall: brickT(1203, '#b8603a'), shop: true, sign: 'GREEN GROCER', signCol: ['#2a5a2a', '#f2e8c0'], awning: ['#2a5a2a', '#f2e8c0'], ac: true, tank: true });
  facade({ ...F, x0: -2, x1: 12, floors: 3, wall: sidingT(1204, '#e8dcb8'), sign: 'TOWN TAILOR', signCol: ['#3a2a4a', '#e8d0a0'], awning: ['#3a2a4a', '#e8d0a0'] });
  facade({ ...F, x0: 12, x1: 26, floors: 4, wall: brickT(1205, '#8a3a32'), sign: 'CORNER STORE 24H', signCol: ['#c8202a', '#ffffff'], awning: ['#c8202a', '#ffffff'], fireEscape: true, ac: true });
  facade({ ...F, x0: 26, x1: 40, floors: 3, wall: sidingT(1206, '#9ab0c8'), sign: 'PHONE REPAIR', signCol: ['#1a1a20', '#40d8ff'], awning: ['#1a1a20', '#40d8ff'] });
  facade({ ...F, x0: 40, x1: 56, floors: 4, wall: brickT(1207, '#a8603a'), sign: 'BAKERY', signCol: ['#f2e0b0', '#7a4a2a'], awning: ['#7a4a2a', '#f2e0b0'], fireEscape: true, tank: true });
  facade({ ...F, x0: -56, x1: -40, floors: 3, wall: stuccoT(1208, '#d8e0c8'), sign: 'FLOWERS', signCol: ['#ffffff', '#c83a6a'], awning: ['#c83a6a', '#ffffff'] });
  // taller buildings behind both rows so the skyline is full
  { const list = []; for (let x = -90; x < 100; x += 12 + r() * 6) { list.push([x, -22 - r() * 8, 10 + r() * 6, 10, 14 + r() * 22]); list.push([x + 5, FAR + 18 + r() * 8, 10 + r() * 6, 10, 14 + r() * 22]); }
    const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), M(brickT(1301, '#9a7a6a'), { rough: 0.9 }), list.length); const mm = new THREE.Matrix4(); list.forEach(([x, z, w, d, h], i) => { mm.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d)); bm.setMatrixAt(i, mm); }); bm.castShadow = true; bm.receiveShadow = true; add(bm); }

  // ---------- OTTO'S garage: two open bays, a waiting room behind glass, the big sign ----------
  const og = new THREE.Group(); add(og); const shopWall = M(painted(1401, '#e8e4da', { grimeAmt: 0.25 }), { rough: 0.8 }), floorM = M(painted(1402, '#8a8a88', { grimeAmt: 0.4, streak: 0.02 }), { rough: 0.55 });
  { const { x0, x1, d } = OTTO; const cx = (x0 + x1) / 2, H = 5.0;
    og.add(boxB(x1 - x0, 0.02, d, floorM, cx, 0.15, -d / 2)); og.add(boxB(x1 - x0, 0.3, d, M('#3a3a40'), cx, H, -d / 2)); og.add(boxB(x1 - x0, H, 0.3, shopWall, cx, 0, -d)); for (const x of [x0, x1]) og.add(boxB(0.3, H, d, shopWall, x, 0, -d / 2));
    og.add(boxB(x1 - x0 + 0.4, 2.6, 0.4, M('#1a3a6a', { rough: 0.5 }), cx, H - 0.1, 0)); // the fascia over the doors
    const ottoSign = new THREE.MeshStandardMaterial({ map: canvasTex('ottosign', 2048, 384, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1e4a8a'); g.addColorStop(1, '#14305a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#f2c030'; c.lineWidth = 14; c.strokeRect(14, 14, w - 28, h - 28);
        c.fillStyle = '#ffffff'; c.font = 'bold 150px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("OTTO'S AUTO", w * 0.47, h * 0.42); c.fillStyle = '#f2c030'; c.font = 'bold 72px DejaVu Sans'; c.fillText('REPAIR  ·  EST. 2011', w * 0.47, h * 0.78);
        c.save(); c.translate(w * 0.9, h * 0.5); c.strokeStyle = '#f2c030'; c.lineWidth = 22; c.beginPath(); c.arc(0, 0, 90, 0, 7); c.stroke(); for (let k = 0; k < 8; k++) { c.rotate(Math.PI / 4); c.fillStyle = '#f2c030'; c.fillRect(-18, -130, 36, 44); } c.restore(); }, { repeat: [1, 1] }), roughness: 0.4 });
    og.add(box(x1 - x0 - 0.4, 1.8, 0.1, ottoSign, cx, H + 0.9, 0.25));
    for (const bx of [3.6, 9.2]) { og.add(boxB(0.4, H - 0.2, 0.5, shopWall, bx - 2.6, 0, 0)); og.add(boxB(5.2, 0.6, 0.2, M('#9aa0a8', { metal: 0.5, rough: 0.4 }), bx, H - 0.8, 0.05)); }
    og.add(boxB(0.4, H - 0.2, 0.5, shopWall, x1 - 0.3, 0, 0));
    // price board out front (state price: 50 or 100; waitlist)
    const pc = document.createElement('canvas'); pc.width = 512; pc.height = 640; const pT = new THREE.CanvasTexture(pc); pT.colorSpace = THREE.SRGBColorSpace; og.userData.priceC = pc; og.userData.priceT = pT;
    const ab = new THREE.Group(); ab.position.set(12.6, 0.15, 1.6); ab.rotation.y = -0.4; og.add(ab); for (const s of [-1, 1]) { const bd = box(0.9, 1.15, 0.04, new THREE.MeshStandardMaterial({ map: pT, roughness: 0.7 }), 0, 0.62, s * 0.18, { rot: [s * 0.16, s < 0 ? Math.PI : 0, 0] }); ab.add(bd); }
    // inside: lift with a car, tool wall, chest, bench, tyres, drums, posters, ceiling lights
    const pegT = canvasTex('pegboard', 1024, 512, (c, w, h) => { c.fillStyle = '#c8a878'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(60,40,20,0.5)'; for (let y = 10; y < h; y += 20) for (let x = 10; x < w; x += 20) { c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); }
      const tools = [[60, 80, 30, 200, '#c8302a'], [130, 70, 24, 240, '#2a6ab0'], [200, 90, 60, 160, '#8a8a90'], [300, 60, 20, 260, '#e8b030'], [360, 80, 90, 40, '#8a8a90'], [500, 70, 40, 220, '#c8302a'], [580, 100, 120, 30, '#8a8a90'], [740, 60, 30, 260, '#2a6ab0'], [820, 90, 80, 80, '#e8b030'], [930, 70, 40, 200, '#8a8a90']];
      for (const [x, y, ww, hh, col] of tools) { c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 6, y + 6, ww, hh); c.fillStyle = col; c.fillRect(x, y, ww, hh); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x, y, ww * 0.3, hh); }
      for (let k = 0; k < 14; k++) { const x = 60 + k * 66; c.fillStyle = '#a8acb4'; c.beginPath(); c.arc(x, 380, 22 - (k % 4) * 3, 0, 7); c.fill(); c.fillStyle = '#5a5e66'; c.beginPath(); c.arc(x, 380, 8, 0, 7); c.fill(); } }, { repeat: [1, 1] });
    og.add(box(7.5, 3.0, 0.05, M(pegT, { rough: 0.8 }), 4.2, 2.6, -d + 0.2)); og.add(boxB(2.2, 1.1, 0.7, M('#c8202a', { metal: 0.3, rough: 0.35 }), 1.6, 0.15, -d + 0.6)); for (let k = 0; k < 5; k++) og.add(box(2.1, 0.03, 0.02, chrome, 1.6, 0.4 + k * 0.17, -d + 0.96));
    og.add(boxB(3.0, 0.08, 0.8, M(planks(1411, { base: '#8a6a4a', n: 3 })), 6.0, 0.95, -d + 0.55)); og.add(boxB(3.0, 0.8, 0.06, darkTrim, 6.0, 0.15, -d + 0.2));
    for (let k = 0; k < 5; k++) { const t = mesh(new THREE.TorusGeometry(0.33, 0.13, 10, 24), rubber, 0.9, 0.3 + k * 0.25, -3.5, { rot: [Math.PI / 2, 0, 0] }); og.add(t); }
    for (const [x, z, c_] of [[1.0, -6.0, '#2a5aa0'], [1.0, -7.0, '#c8302a']]) og.add(cyl(0.3, 0.3, 0.9, M(c_, { metal: 0.4, rough: 0.4 }), x, 0.15, z));
    const posT = canvasTex('poster1', 256, 384, (c, w, h) => { c.fillStyle = '#f2e8d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8302a'; c.fillRect(0, 0, w, 90); c.fillStyle = '#fff'; c.font = 'bold 44px DejaVu Sans'; c.textAlign = 'center'; c.fillText('MOTOR OIL', w / 2, 60); c.fillStyle = '#e8b030'; c.fillRect(w * 0.3, 140, w * 0.4, 180); c.fillStyle = '#1a1a1a'; c.fillRect(w * 0.4, 110, w * 0.2, 40); }, { repeat: [1, 1] });
    og.add(box(1.0, 1.4, 0.03, M(posT), x0 + 0.17, 2.6, -4.5, { rot: [0, Math.PI / 2, 0] }));
    const lift = new THREE.Group(); lift.position.copy(BAY); og.add(lift); for (const s of [-1, 1]) { lift.add(boxB(0.4, 3.2, 0.4, M('#e8b030', { rough: 0.5 }), s * 1.6, 0.15, 0)); lift.add(box(0.2, 0.12, 2.0, M('#2a2a30'), s * 1.1, 1.0, 0, { rot: [0, s * 0.3, 0] })); }
    lift.add(boxB(0.7, 0.04, 0.7, M('#c8302a'), 2.1, 0.15, 1.2));
    for (const x of [3.5, 10.0]) for (const z of [-3, -8]) { og.add(box(1.6, 0.08, 0.3, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.4, 2.2) }), x, H - 0.15, z, { cast: false })); L(x, H - 0.6, z, '#fff4e0', 4.5, 9, { inside: true }); }
    // the waiting room: glass partition, chairs, coffee machine, TV, plant, counter
    const wr = new THREE.Group(); wr.position.copy(WAIT); og.add(wr);
    { const fm = M('#2a2a30', { metal: 0.3, rough: 0.4 }); wr.add(boxB(0.14, 0.5, 9.0, fm, -2.2, 0.15, 0)); wr.add(boxB(0.14, 0.45, 9.0, fm, -2.2, 2.7, 0)); for (const z of [-4.45, 4.45]) wr.add(boxB(0.14, 3.0, 0.1, fm, -2.2, 0.15, z)); }  /* a window frame: lower panel, top rail, four posts (the glass shows between) */  const pg = plane(8.6, 2.2, glassM, -2.2, 1.6, 0, { rot: [0, Math.PI / 2, 0] }); pg.castShadow = false; pg.userData.ink = false; wr.add(pg);
    wr.add(boxB(4.4, 0.02, 9.0, M(planks(1421, { base: '#a8805a', n: 6, nails: false }), { rough: 0.6 }), 0, 0.17, 0));
    const chairM = M('#c8302a', { rough: 0.45 }); for (let k = 0; k < 5; k++) { const c = new THREE.Group(); c.position.set(1.65, 0.15, -3.2 + k * 0.72); c.rotation.y = -Math.PI / 2; wr.add(c); c.add(boxB(0.6, 0.08, 0.55, chairM, 0, 0.42, 0)); c.add(boxB(0.6, 0.6, 0.07, chairM, 0, 0.5, -0.26)); for (const [dx, dz] of [[-0.25, -0.22], [0.25, -0.22], [-0.25, 0.22], [0.25, 0.22]]) c.add(boxB(0.04, 0.42, 0.04, chrome, dx, 0, dz)); }
    const cof = new THREE.Group(); cof.position.set(1.7, 0.15, 3.2); wr.add(cof); cof.add(boxB(0.8, 0.9, 0.5, M('#3a2a22'), 0, 0, 0)); cof.add(boxB(0.45, 0.6, 0.4, M('#1a1a1e', { metal: 0.4, rough: 0.3 }), 0, 0.9, 0)); cof.add(box(0.2, 0.14, 0.02, new THREE.MeshBasicMaterial({ color: '#40c0ff' }), 0, 1.35, -0.21));
    const tvC = document.createElement('canvas'); tvC.width = 640; tvC.height = 360; const tvT = new THREE.CanvasTexture(tvC); tvT.colorSpace = THREE.SRGBColorSpace; og.userData.tvC = tvC; og.userData.tvT = tvT;
    const tv = new THREE.Group(); tv.position.set(-1.9, 2.4, 1.0); tv.rotation.y = Math.PI / 2; wr.add(tv); tv.add(box(1.7, 1.0, 0.08, M('#121214', { rough: 0.3 }), 0, 0, 0)); const scr = plane(1.6, 0.9, new THREE.MeshBasicMaterial({ map: tvT, color: new THREE.Color(1.5, 1.5, 1.5) }), 0, 0, 0.045); scr.castShadow = false; tv.add(scr); og.userData.tv = tv;
    const plant = new THREE.Group(); plant.position.set(1.7, 0.15, -4.1); wr.add(plant); plant.add(cyl(0.22, 0.17, 0.5, M('#c8783a'), 0, 0, 0)); for (let k = 0; k < 9; k++) { const lf = mesh(new THREE.SphereGeometry(0.22, 10, 6), M('#3a8a3a', { rough: 0.7 }), Math.cos(k) * 0.18, 0.75 + (k % 3) * 0.18, Math.sin(k) * 0.18); lf.scale.set(0.6, 1.2, 0.3); lf.rotation.z = Math.cos(k) * 0.6; plant.add(lf); }
    wr.add(boxB(1.8, 1.05, 0.6, M('#5a3a2a', { rough: 0.5 }), -0.6, 0.15, -4.0)); wr.add(boxB(1.9, 0.06, 0.7, M('#e8e0d0'), -0.6, 1.2, -4.0)); wr.add(boxB(0.4, 0.3, 0.3, M('#2a2a2e'), -0.9, 1.26, -4.0));
    const lw = new THREE.MeshStandardMaterial({ map: winT(21), emissiveMap: winT(21), emissive: '#ffffff', emissiveIntensity: 0.3 }); wr.add(box(4.0, 0.12, 4.0, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.1, 1.9) }), 0, 3.0, 0, { cast: false })); L(WAIT.x, 2.6, WAIT.z, '#ffe8c8', 4, 7, { inside: true });
    const wsT = canvasTex('waitsign', 512, 128, (c, w, h) => { c.fillStyle = '#1e4a8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 54px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WAITING ROOM', w / 2, h / 2); }, { repeat: [1, 1] }); wr.add(box(1.6, 0.4, 0.04, M(wsT), -2.15, 2.75, 1.5, { rot: [0, Math.PI / 2, 0] })); }
  // ---------- BENNY'S garage next door: one bay, messier, a hand-painted sign ----------
  const bg_ = new THREE.Group(); add(bg_);
  { const { x0, x1, d } = BENNY; const cx = (x0 + x1) / 2, H = 4.6;
    bg_.add(boxB(x1 - x0, 0.02, d, floorM, cx, 0.15, -d / 2)); bg_.add(boxB(x1 - x0, 0.3, d, M('#3a3a40'), cx, H, -d / 2)); bg_.add(boxB(x1 - x0, H, 0.3, M(painted(1501, '#d8e0d0', { grimeAmt: 0.4 }), { rough: 0.8 }), cx, 0, -d)); bg_.add(boxB(0.3, H, d, shopWall, x1, 0, -d / 2));
    bg_.add(boxB(x1 - x0 + 0.2, 2.4, 0.4, M(brickT(1502, '#b86a3a'), { rough: 0.85 }), cx, H - 0.2, 0));
    const bsT = canvasTex('bennysign', 1536, 320, (c, w, h) => { c.fillStyle = '#f2e8c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#2e86c8'; c.font = 'italic bold 140px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("BENNY'S GARAGE", w / 2, h * 0.45); c.fillStyle = '#c8302a'; c.font = 'bold 56px DejaVu Sans'; c.fillText('WE TAKE OUR TIME', w / 2, h * 0.82); }, { repeat: [1, 1] });
    bg_.add(box(x1 - x0 - 1.0, 1.6, 0.1, M(bsT, { rough: 0.6 }), cx, H + 0.8, 0.25)); bg_.add(boxB(0.4, H - 0.2, 0.5, M('#d8d0c0'), x0 + 0.5, 0, 0)); bg_.add(boxB(0.4, H - 0.2, 0.5, M('#d8d0c0'), x1 - 0.5, 0, 0)); bg_.add(boxB(x1 - x0 - 1, 0.5, 0.2, M('#9aa0a8', { metal: 0.5 }), cx, H - 0.7, 0.05));
    for (let k = 0; k < 7; k++) { const t = mesh(new THREE.TorusGeometry(0.33, 0.13, 10, 24), rubber, x1 - 1.2 - (k % 2) * 0.8, 0.3 + Math.floor(k / 2) * 0.25, -2.5 - (k % 2) * 0.4, { rot: [Math.PI / 2, 0, 0.2 * (k % 3)] }); bg_.add(t); }
    bg_.add(box(5, 2.6, 0.05, M(pegT_benny(), { rough: 0.8 }), cx, 2.3, -d + 0.2)); for (const x of [16.5, 22.5]) { bg_.add(box(1.4, 0.08, 0.3, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.0) }), x, H - 0.15, -5, { cast: false })); L(x, H - 0.6, -5, '#fff4e0', 4, 9, { inside: true }); }
    const bench2 = boxB(3.0, 0.9, 0.8, M('#5a5a60', { metal: 0.3 }), 22.5, 0.15, -10.8); bg_.add(bench2); for (let k = 0; k < 6; k++) bg_.add(box(0.12 + hash(k) * 0.2, 0.05, 0.08, M(['#c8302a', '#e8b030', '#2a6ab0'][k % 3]), 21.4 + k * 0.4, 1.08, -10.6 + hash(k, 2) * 0.3, { rot: [0, hash(k, 3) * 3, 0] })); }
  function pegT_benny() { return canvasTex('pegB', 512, 256, (c, w, h) => { c.fillStyle = '#d8c8a8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(60,40,20,0.4)'; for (let y = 8; y < h; y += 16) for (let x = 8; x < w; x += 16) { c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); } for (let k = 0; k < 7; k++) { c.fillStyle = ['#c8302a', '#2a6ab0', '#8a8a90', '#e8b030'][k % 4]; c.fillRect(30 + k * 66, 40 + (k % 3) * 20, 18 + (k % 2) * 30, 120 - (k % 3) * 20); } }, { repeat: [1, 1] }); }

  // ---------- cars, modelled for real: a sedan builder with a hinged hood and a full engine bay ----------
  const paint = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.2 });
  const tread = canvasTex('tread2', 512, 64, (c, w, h) => { c.fillStyle = '#1c1c1e'; c.fillRect(0, 0, w, h); c.fillStyle = '#0c0c0e'; for (let x = 0; x < w; x += 14) { c.fillRect(x, 0, 6, h); } }, { repeat: [3, 1] });
  const tyreM = new THREE.MeshStandardMaterial({ map: tread, roughness: 0.9 });
  function wheel(rad, wd) { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, wd, 26, 1, true), tyreM); t.rotation.z = Math.PI / 2; g.add(t); for (const s of [-1, 1]) { const sd = new THREE.Mesh(new THREE.RingGeometry(rad * 0.62, rad, 26), rubber); sd.rotation.y = s * Math.PI / 2; sd.position.x = s * wd / 2; g.add(sd); const rim = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.62, rad * 0.62, 0.02, 20), chrome); rim.rotation.z = Math.PI / 2; rim.position.x = s * (wd / 2 - 0.02); g.add(rim); for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.02, rad * 1.1, 0.05), M('#8a8e96', { metal: 0.8, rough: 0.3 })); sp.position.x = s * (wd / 2); sp.rotation.x = k * Math.PI / 5; g.add(sp); } } return g; }
  function sedan(col, o = {}) {
    const g = new THREE.Group(); const body = paint(col); const L_ = o.len || 4.5, W_ = 1.8;
    const prof = new THREE.Shape(); prof.moveTo(-L_ / 2, 0.35); prof.lineTo(-L_ / 2, 0.82); prof.quadraticCurveTo(-L_ / 2 + 0.05, 0.95, -L_ / 2 + 0.6, 0.98); prof.lineTo(L_ / 2 - 0.4, 0.92); prof.quadraticCurveTo(L_ / 2, 0.9, L_ / 2, 0.7); prof.lineTo(L_ / 2, 0.35); prof.lineTo(-L_ / 2, 0.35);
    const lower = new THREE.ExtrudeGeometry(prof, { depth: W_, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); lower.translate(0, 0, -W_ / 2); lower.rotateY(Math.PI / 2); const lm = new THREE.Mesh(lower, body); lm.castShadow = lm.receiveShadow = true; g.add(lm);
    const cab = new THREE.Shape(); cab.moveTo(-L_ * 0.3, 0.98); cab.lineTo(-L_ * 0.18, 1.42); cab.lineTo(L_ * 0.12, 1.42); cab.lineTo(L_ * 0.28, 0.96); cab.lineTo(-L_ * 0.3, 0.98);
    const cg = new THREE.ExtrudeGeometry(cab, { depth: W_ - 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }); cg.translate(0, 0, -(W_ - 0.16) / 2); cg.rotateY(Math.PI / 2); const cm = new THREE.Mesh(cg, new THREE.MeshPhysicalMaterial({ color: '#1e2630', roughness: 0.05, metalness: 0.3, envMapIntensity: 1.6 })); cm.castShadow = true; g.add(cm);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(W_ - 0.1, 0.06, L_ * 0.28), body); roof.position.set(0, 1.45, -L_ * 0.03); g.add(roof); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.1), body); p.position.set(s * (W_ / 2 - 0.08), 1.2, -0.02); g.add(p); }
    for (const s of [-1, 1]) { for (const z of [-L_ * 0.32, L_ * 0.3]) { const w = wheel(0.33, 0.24); w.position.set(s * (W_ / 2 - 0.05), 0.33, z); g.add(w); } const mir = box(0.2, 0.12, 0.1, body, s * (W_ / 2 + 0.08), 1.05, L_ * 0.2); g.add(mir); const hd = box(0.04, 0.03, 0.22, chrome, s * (W_ / 2 + 0.02), 0.85, 0); g.add(hd); }
    const fr = L_ / 2 + 0.05; g.add(box(W_ * 0.6, 0.22, 0.04, M('#1a1a1e', { metal: 0.4, rough: 0.3 }), 0, 0.6, fr)); g.add(box(W_ + 0.04, 0.16, 0.12, M('#2a2a2e', { rough: 0.5 }), 0, 0.42, fr)); g.add(box(W_ + 0.04, 0.16, 0.12, M('#2a2a2e', { rough: 0.5 }), 0, 0.42, -L_ / 2 - 0.05));
    for (const s of [-1, 1]) { const hl = box(0.38, 0.14, 0.04, new THREE.MeshStandardMaterial({ color: '#f4f4ee', emissive: '#fff4e0', emissiveIntensity: 0.2, roughness: 0.1 }), s * 0.62, 0.72, fr); g.add(hl); const tl = box(0.36, 0.12, 0.04, new THREE.MeshStandardMaterial({ color: '#c8202a', emissive: '#ff2010', emissiveIntensity: 0.3 }), s * 0.62, 0.76, -L_ / 2 - 0.06); g.add(tl); }
    const plate = box(0.5, 0.13, 0.02, M(canvasTex('plate' + col, 256, 64, (c, w, h) => { c.fillStyle = '#f2f2ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e3a8a'; c.font = 'bold 40px DejaVu Sans'; c.textAlign = 'center'; c.fillText(col.slice(1, 4).toUpperCase() + ' ' + Math.floor(hash(col.length, col.charCodeAt(2)) * 900 + 100), w / 2, 48); }, { repeat: [1, 1] })), 0, 0.42, -L_ / 2 - 0.13); g.add(plate);
    // the hood (hinged at its rear edge) and the engine bay under it
    if (o.engine) { const hood = new THREE.Group(); hood.position.set(0, 0.97, L_ * 0.28); g.add(hood); const hp = box(W_ - 0.08, 0.04, L_ / 2 - L_ * 0.28 - 0.05, body, 0, 0, (L_ / 2 - L_ * 0.28) / 2); hood.add(hp); g.userData.hood = hood;
      const bay = new THREE.Group(); bay.position.set(0, 0.55, L_ * 0.38); g.add(bay); bay.add(box(W_ - 0.2, 0.05, 1.1, M('#1a1a1c'), 0, 0, 0));
      bay.add(boxB(0.8, 0.42, 0.6, M('#5a5e66', { metal: 0.6, rough: 0.4 }), -0.1, 0.02, -0.05)); bay.add(boxB(0.7, 0.12, 0.5, M('#1e1e22', { metal: 0.4, rough: 0.4 }), -0.1, 0.44, -0.05)); for (let k = 0; k < 4; k++) bay.add(cyl(0.035, 0.035, 0.1, M('#c8302a'), -0.35 + k * 0.17, 0.5, -0.05));
      bay.add(boxB(0.3, 0.24, 0.2, M('#1a1a1e', { rough: 0.5 }), 0.62, 0.02, 0.18)); for (const [dx, c_] of [[0.55, '#c8302a'], [0.69, '#1a1a1a']]) bay.add(cyl(0.025, 0.025, 0.04, M(c_), dx, 0.26, 0.18));
      bay.add(box(1.3, 0.5, 0.05, M('#3a3e46', { metal: 0.5, rough: 0.5 }), 0, 0.3, 0.5)); for (let k = 0; k < 12; k++) bay.add(box(0.02, 0.46, 0.06, M('#5a5e66'), -0.6 + k * 0.11, 0.3, 0.52));
      const pipe = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.5, 0.35, 0.45), new THREE.Vector3(-0.55, 0.55, 0.2), new THREE.Vector3(-0.4, 0.5, -0.2)]), 20, 0.035, 8), M('#1a1a1c', { rough: 0.6 })); bay.add(pipe); g.userData.pipe = pipe;
      const cap = cyl(0.06, 0.06, 0.05, M('#f2c030'), 0.4, 0.3, -0.3); bay.add(cap); const bolt = new THREE.Group(); bolt.position.set(0.15, 0.48, 0.1); bay.add(bolt); bolt.add(cyl(0.07, 0.07, 0.012, chrome, 0, 0, 0, { seg: 24 })); bolt.add(cyl(0.048, 0.048, 0.06, chrome, 0, 0.012, 0, { seg: 6 }));  // a washer and a big hex bolt head
      bolt.add(cyl(0.042, 0.042, 0.09, M('#9aa0a8', { metal: 0.8, rough: 0.25 }), 0, 0.06, 0)); bolt.add(box(0.36, 0.03, 0.05, chrome, 0.2, 0.13, 0)); bolt.add(box(0.16, 0.05, 0.07, M('#c8302a', { rough: 0.4 }), 0.42, 0.13, 0));  /* the ratchet on it: socket, chrome handle, red grip (turns with the bolt) */  g.userData.bolt = bolt; g.userData.bay = bay; }
    g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    return g; }
  // the customer car in OTTO'S bay (state car: {where, hood, smoke}); a second car in BENNY'S; parked cars both kerbs
  const car = sedan('#2a7a5a', { engine: true }); add(car); car.position.set(BAY.x, 0.15, BAY.z + 0.2); car.rotation.y = 0;
  const car2 = sedan('#c8a030', { engine: true }); add(car2); car2.position.set(BAYB.x, 0.15, BAYB.z); car2.rotation.y = 0; car2.userData.hood.rotation.x = -1.0;
  const parked = []; const PC = ['#c8302a', '#2a4a8a', '#e8e8e0', '#1a1a1e', '#8a8a90', '#3a7a6a', '#e8b030', '#7a2a4a', '#4a6aa0'];
  for (const [x, z, ry] of [[-44, 4.6, 0], [-36, 4.6, 0], [-27, 4.6, 0], [-18, 4.6, 0], [30, 4.6, 0], [38, 4.6, 0], [46, 4.6, 0], [56, 4.6, 0], [-50, 11.4, Math.PI], [-41, 11.4, Math.PI], [-31, 11.4, Math.PI], [-20, 11.4, Math.PI], [-6, 11.4, Math.PI], [4, 11.4, Math.PI], [18, 11.4, Math.PI], [28, 11.4, Math.PI], [38, 11.4, Math.PI], [50, 11.4, Math.PI]]) {
    const c = sedan(PC[parked.length % PC.length], { len: 4.2 + hash(x) * 0.6 }); c.position.set(x, 0, z); c.rotation.y = ry + Math.PI / 2; add(c); parked.push(c); }
  // rush-hour traffic (state traffic 0..1): two jammed lanes of cars on the road
  const traffic = []; for (let k = 0; k < 16; k++) { const lane = k % 2; const c = sedan(PC[(k * 3 + 1) % PC.length], { len: 4.3 }); c.position.set(-70 + Math.floor(k / 2) * 6.2 + lane * 2.4, 0, lane ? 9.2 : 6.8); c.rotation.y = lane ? -Math.PI / 2 : Math.PI / 2; c.visible = false; add(c); traffic.push(c); }
  const jamCar = sedan('#5a6a8a', { engine: true }); jamCar.position.set(-14, 0, 6.8); jamCar.rotation.y = Math.PI / 2; jamCar.visible = false; add(jamCar);
  { const bn = new THREE.Group(); bn.position.set(31.5, 0.15, 1.0); add(bn); for (const dz of [0, 0.18, 0.36]) bn.add(box(1.8, 0.05, 0.14, M('#8a5a3a', { rough: 0.6 }), 0, 0.45, dz - 0.18)); bn.add(box(1.8, 0.4, 0.06, M('#8a5a3a'), 0, 0.72, -0.3)); for (const s of [-1, 1]) bn.add(boxB(0.06, 0.45, 0.5, M('#2a2a2e', { metal: 0.5 }), s * 0.8, 0, -0.05)); }
  // ---------- street furniture: lamps, trees, hydrants, bins, parking meters, a bus stop, a traffic light, power lines ----------
  const pole = M('#2a3a32', { metal: 0.5, rough: 0.5 });
  for (const z of [2.9, 13.1]) for (let x = -58; x <= 62; x += 15) { const g = new THREE.Group(); g.position.set(x + (z > 10 ? 7 : 0), 0.15, z); add(g); g.add(cyl(0.08, 0.12, 4.6, pole, 0, 0, 0)); g.add(box(0.08, 0.08, 1.0, pole, 0, 4.5, z < 10 ? 0.45 : -0.45)); const hd = box(0.4, 0.22, 0.6, M('#2a3a32'), 0, 4.4, z < 10 ? 0.9 : -0.9); g.add(hd); g.add(box(0.3, 0.04, 0.45, new THREE.MeshBasicMaterial({ color: '#fff4d8' }), 0, 4.28, z < 10 ? 0.9 : -0.9)); }
  const leafM = new THREE.MeshStandardMaterial({ color: '#4a8a3a', roughness: 0.8 }); const barkM = M('#5a4232', { rough: 0.9 });
  for (const z of [1.6, 14.4]) for (let x = -52; x < 62; x += 11) { if (x > -1 && x < 26 && z < 5) continue; const g = new THREE.Group(); g.position.set(x + (z > 10 ? 4 : 0), 0.15, z); add(g); g.add(boxB(1.0, 0.04, 1.0, M('#4a3a2a'), 0, 0, 0)); g.add(cyl(0.09, 0.12, 2.6, barkM, 0, 0, 0));
    for (let k = 0; k < 7; k++) { const s = mesh(new THREE.IcosahedronGeometry(0.75, 1), leafM, Math.cos(k * 2.3) * 0.6, 3.0 + (k % 3) * 0.45, Math.sin(k * 2.3) * 0.6); s.scale.setScalar(0.8 + hash(x, k) * 0.5); s.userData.ink = false; g.add(s); } }
  for (const [x, z] of [[-24, 3.0], [27, 3.0], [-8, 13.0], [33, 13.0]]) { const h = new THREE.Group(); h.position.set(x, 0.15, z); add(h); h.add(cyl(0.12, 0.14, 0.55, M('#c8302a', { rough: 0.4 }), 0, 0, 0)); h.add(sph(0.13, M('#c8302a'), 0, 0.6, 0)); for (const s of [-1, 1]) h.add(cyl(0.05, 0.05, 0.14, M('#c8302a'), s * 0.12, 0.38, 0, { rot: [0, 0, Math.PI / 2] })); }
  for (const [x, z] of [[-14, 0.9], [23.6, 0.8], [-34, 15.2], [8, 15.1]]) { const b = new THREE.Group(); b.position.set(x, 0.15, z); add(b); b.add(boxB(0.6, 1.0, 0.6, M('#2a5a3a', { rough: 0.5 }), 0, 0, 0)); b.add(boxB(0.66, 0.08, 0.66, M('#1e4a2e'), 0, 1.0, 0)); }
  for (let x = -40; x < 60; x += 7) if (x < -2 || x > 26) { add(cyl(0.04, 0.04, 1.1, M('#5a5e66', { metal: 0.6 }), x, 0.15, 3.1)); add(box(0.2, 0.3, 0.16, M('#3a3e46', { metal: 0.5 }), x, 1.4, 3.1)); }
  { const bs = new THREE.Group(); bs.position.set(-20, 0.15, 14.6); add(bs); bs.add(boxB(3.2, 0.08, 1.4, M('#2a2a30'), 0, 2.4, 0)); for (const s of [-1, 1]) bs.add(boxB(0.08, 2.4, 0.08, M('#2a2a30', { metal: 0.5 }), s * 1.5, 0, 0.5)); const bp = plane(3.0, 2.0, glassM, 0, 1.3, 0.62, { rot: [0, Math.PI, 0] }); bp.castShadow = false; bs.add(bp); bs.add(boxB(2.4, 0.06, 0.4, M('#8a5a3a'), 0, 0.45, 0.4));
    const adT = canvasTex('busad', 256, 384, (c, w, h) => { c.fillStyle = '#1e4a8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c030'; c.font = 'bold 48px DejaVu Sans'; c.textAlign = 'center'; c.fillText('FLY', w / 2, 120); c.fillText('CHEAP', w / 2, 180); c.fillStyle = '#fff'; c.font = '24px DejaVu Sans'; c.fillText('search 100s of flights', w / 2, 260); }, { repeat: [1, 1] }); bs.add(box(1.0, 1.6, 0.06, M(adT, { emissive: '#ffffff', ei: 0.2 }), -1.5, 0.4, 0.1)); }
  { const tl = new THREE.Group(); tl.position.set(-30, 0.15, 3.0); add(tl); tl.add(cyl(0.1, 0.12, 5.6, pole, 0, 0, 0)); tl.add(box(0.1, 0.1, 4.0, pole, 0, 5.5, 2.0)); const hd = boxB(0.36, 1.0, 0.3, M('#2a2a2e'), 0, 4.7, 3.6); tl.add(hd); for (const [y, c_] of [[5.5, '#ff3020'], [5.2, '#ffb020'], [4.9, '#30ff60']]) tl.add(sph(0.1, new THREE.MeshStandardMaterial({ color: c_, emissive: c_, emissiveIntensity: c_ === '#30ff60' ? 2 : 0.1 }), 0, y, 3.42)); }
  { const wireM = new THREE.LineBasicMaterial({ color: '#1a1a1e' }); for (const [z, h] of [[1.0, 8.5], [15.0, 8.2]]) for (let x = -60; x < 60; x += 20) { const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push(new THREE.Vector3(x + t * 20, h - Math.sin(t * Math.PI) * 0.6, z)); } add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireM)); } }

  // ---------- effects: engine smoke, sweat drops, stars for the review, coins ----------
  const smokeT = canvasTex('smoke', 128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(230,230,232,0.75)'); g.addColorStop(0.6, 'rgba(200,200,206,0.35)'); g.addColorStop(1, 'rgba(180,180,190,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }, { repeat: [1, 1] });
  const smokes = Array.from({ length: 24 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, transparent: true, depthWrite: false })); s.userData.fx = true; s.visible = false; add(s); return s; });
  const starT = canvasTex('starfx', 128, 128, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#ffd030'; c.strokeStyle = '#7a4a10'; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 22 : 52; c.lineTo(w / 2 + Math.cos(a) * rr, w / 2 + Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); }, { repeat: [1, 1] });
  const stars = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starT, transparent: true, depthWrite: false, fog: false })); s.userData.fx = true; s.visible = false; add(s); return s; });
  const dropT = canvasTex('dropfx', 64, 96, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#9ad8ff'; c.strokeStyle = '#1a4a7a'; c.lineWidth = 4; c.beginPath(); c.moveTo(w / 2, 6); c.quadraticCurveTo(w - 6, h * 0.6, w / 2, h - 6); c.quadraticCurveTo(6, h * 0.6, w / 2, 6); c.fill(); c.stroke(); }, { repeat: [1, 1] });
  const drops = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dropT, transparent: true, depthWrite: false, fog: false })); s.userData.fx = true; s.visible = false; add(s); return s; });
  // the big phone (macro: reviews, five stars) and the TV ad (instant results vs. a loading bar)
  const phC = document.createElement('canvas'); phC.width = 360; phC.height = 720; const phT = new THREE.CanvasTexture(phC); phT.colorSpace = THREE.SRGBColorSpace; let phLast = null;
  function drawPhone(mode, n) { const key = mode + ':' + n; if (key === phLast) return; phLast = key; const c = phC.getContext('2d'), w = 360, h = 720; c.fillStyle = '#f4f4f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8302a'; c.fillRect(0, 0, w, 90); c.fillStyle = '#fff'; c.font = 'bold 30px DejaVu Sans'; c.textAlign = 'left'; c.fillText("Otto's Auto Repair", 18, 58);
    const revs = mode === 'good' ? [[5, 'You poor thing worked SO hard.'], [5, 'Worth every penny!'], [5, 'A true craftsman']] : [[1, 'Barely touched it.'], [1, 'Did nothing.'], [1, '50 bucks for 10 sec?!'], [1, 'Robbery.']];
    revs.slice(0, Math.max(1, n)).forEach(([st, t], i) => { const y = 120 + i * 150; c.fillStyle = '#fff'; c.fillRect(12, y, w - 24, 136); c.strokeStyle = '#d8d8dc'; c.strokeRect(12, y, w - 24, 136); for (let k = 0; k < 5; k++) { c.fillStyle = k < st ? '#f2b020' : '#d0d0d6'; c.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5, rr = j % 2 ? 7 : 16; c.lineTo(40 + k * 40 + Math.cos(a) * rr, y + 34 + Math.sin(a) * rr); } c.fill(); }
      c.fillStyle = '#222'; c.font = 'bold 24px DejaVu Sans'; c.fillText(t, 26, y + 92); }); phT.needsUpdate = true; }
  drawPhone('bad', 1);
  const phone = new THREE.Group(); phone.visible = false; add(phone); phone.add(box(0.078, 0.158, 0.009, M('#1a1a22', { metal: 0.6, rough: 0.3 }), 0, 0, 0)); { const s = plane(0.07, 0.145, new THREE.MeshBasicMaterial({ map: phT, color: new THREE.Color(1.1, 1.1, 1.1) }), 0, 0, 0.0048); s.castShadow = false; phone.add(s); }
  const tvC = og.userData.tvC, tvT = og.userData.tvT; let tvLast = null;
  function drawTV(mode, p) { const key = mode + ':' + Math.round(p * 40); if (key === tvLast) return; tvLast = key; const c = tvC.getContext('2d'), w = 640, h = 360; c.fillStyle = '#f2f6fa'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e5ab0'; c.fillRect(0, 0, w, 54); c.fillStyle = '#fff'; c.font = 'bold 30px DejaVu Sans'; c.textAlign = 'left'; c.fillText('✈ SKYFINDER', 20, 38);
    if (mode === 'loading' && p < 1) { c.fillStyle = '#333'; c.font = 'bold 28px DejaVu Sans'; c.textAlign = 'center'; c.fillText('Searching hundreds of flights...', w / 2, 160); c.fillStyle = '#d8dee8'; c.fillRect(80, 200, w - 160, 30); c.fillStyle = '#30b060'; c.fillRect(80, 200, (w - 160) * p, 30); c.strokeStyle = '#1e5ab0'; c.lineWidth = 3; c.strokeRect(80, 200, w - 160, 30); }
    else { for (let k = 0; k < 4; k++) { const y = 72 + k * 70; c.fillStyle = '#fff'; c.fillRect(20, y, w - 40, 60); c.strokeStyle = '#d0d6e0'; c.strokeRect(20, y, w - 40, 60); c.fillStyle = '#222'; c.font = 'bold 24px DejaVu Sans'; c.textAlign = 'left'; c.fillText(['NYC → LON', 'NYC → PAR', 'NYC → ROM', 'NYC → TYO'][k], 40, y + 38); c.fillStyle = '#1e8a40'; c.textAlign = 'right'; c.fillText('$' + [312, 288, 341, 655][k], w - 40, y + 38); } if (mode === 'instant') { c.fillStyle = 'rgba(200,40,40,0.85)'; c.font = 'bold 34px DejaVu Sans'; c.textAlign = 'center'; c.fillText('0.2 s  ?!', w / 2, h - 18); } }
    tvT.needsUpdate = true; }
  drawTV('instant', 0);
  const pool = [0, 1, 2, 3, 4].map(() => { const l = new THREE.PointLight('#fff4e0', 0, 9, 1.6); add(l); return l; });
  function aimSun(target, size) { sun.target.position.set(...target); sun.position.copy(sun.target.position).add(state.sunDir.clone().multiplyScalar(200)); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 10, far: 600 }); sun.shadow.camera.updateProjectionMatrix(); }
  function drawPrice(v, wait) { const c = og.userData.priceC.getContext('2d'), w = 512, h = 640; c.fillStyle = '#1e2a22'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a8804a'; c.lineWidth = 20; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#f2f0e8'; c.textAlign = 'center'; c.font = 'bold 56px DejaVu Sans'; c.fillText('ANY FIX', w / 2, 110); c.font = 'bold 150px DejaVu Sans'; c.fillStyle = '#f2c030'; c.fillText('$' + v, w / 2, 290);
    c.fillStyle = '#f2f0e8'; c.font = 'bold 40px DejaVu Sans'; if (wait) { c.fillText('WAITING LIST:', w / 2, 420); c.fillStyle = '#ff8060'; c.font = 'bold 64px DejaVu Sans'; c.fillText('3 WEEKS', w / 2, 500); } else { c.fillText('DONE IN', w / 2, 420); c.fillText('10 SECONDS', w / 2, 480); } og.userData.priceT.needsUpdate = true; }
  drawPrice(50, false); let priceLast = '50:0';
  const world = { scene: S, sun, state, setTime, aimSun, ground, practicals: [], car, car2, jamCar, traffic, parked, og, phone,
    get sunDir() { return state.sunDir; },
    groundAt(x, z) { return (z > RD[0] && z < RD[1]) ? 0 : 0.15; },
    reset() { phone.visible = false; traffic.forEach(c => (c.visible = false)); jamCar.visible = false; smokes.forEach(s => (s.visible = false)); stars.forEach(s => (s.visible = false)); drops.forEach(s => (s.visible = false)); this.practicals = []; car.visible = true; },
    // st: time, car {hood 0..1, smoke 0..1, bolt (turns), pipe tap}, car2Hood, traffic (bool), jam {hood, smoke}, price {v, wait}, phone {pos, rot, mode, n}, tv {mode, p},
    //     stars [[x,y,z,f0]], drops [[x,y,z,f0]], carOff (hide the bay car)
    apply(st, f) { const t = f / 30; if (st.time) setTime(st.time);
      const C = st.car || {}; car.visible = !st.carOff; car.position.set(BAY.x, (C.z ?? BAY.z + 0.2) > 3.4 ? 0 : 0.15, C.z ?? BAY.z + 0.2); car.traverse(o => { if (o.isMesh && o.parent && o.parent.isGroup && o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.openEnded) o.rotation.x = 0; }); car.userData.hood.rotation.x = -(C.hood ?? 0) * 1.15; car.userData.bolt.rotation.y = (C.bolt || 0) * Math.PI * 2; car.userData.pipe.position.y = C.tap ? 0.01 * Math.sin(f * 2) : 0;
      if (st.car2Hood !== undefined) car2.userData.hood.rotation.x = -st.car2Hood * 1.0;
      traffic.forEach(c => (c.visible = !!st.traffic)); jamCar.visible = !!st.jam; if (st.jam) jamCar.userData.hood.rotation.x = -(st.jam.hood ?? 0) * 1.15;
      const smokeSrc = st.jam && st.jam.smoke ? [jamCar, st.jam.smoke] : (C.smoke ? [car, C.smoke] : null);
      smokes.forEach((s, i) => { s.visible = !!smokeSrc; if (!s.visible) return; const [src, k] = smokeSrc; const tt = ((t * 0.6 + i / smokes.length) % 1); const p = src.userData.bay.getWorldPosition(new THREE.Vector3()); s.position.set(p.x + Math.sin(i * 2.3) * 0.3 * tt, p.y + 0.4 + tt * 2.6, p.z + Math.cos(i * 1.7) * 0.3 * tt); s.scale.setScalar(0.5 + tt * 1.6); s.material.opacity = k * 0.8 * Math.sin(Math.PI * tt); });
      if (st.price) { const key = st.price.v + ':' + (st.price.wait ? 1 : 0); if (key !== priceLast) { priceLast = key; drawPrice(st.price.v, st.price.wait); } }
      phone.visible = !!st.phone; if (st.phone) { phone.position.set(...st.phone.pos); phone.rotation.set(...(st.phone.rot || [0, 0, 0])); phone.scale.setScalar(st.phone.scale || 1); drawPhone(st.phone.mode || 'bad', st.phone.n ?? 1); }
      if (st.tv) drawTV(st.tv.mode, st.tv.p || 0);
      stars.forEach(s => (s.visible = false)); (st.stars || []).forEach(([x, y, z, f0], j) => { const tt = (f - f0) / 16; if (tt < 0 || j >= stars.length) return; const s = stars[j]; s.visible = true; const k = Math.min(1, tt); s.position.set(x + j * 0.32 - 0.64, y + 0.1 * Math.sin(Math.min(1, tt) * Math.PI), z); s.scale.setScalar(0.3 * Math.sin(Math.min(1, k * 1.2) * Math.PI / 2 * 1.0) * (1 + 0.2 * Math.sin(Math.min(1, tt) * Math.PI))); });
      drops.forEach(s => (s.visible = false)); (st.drops || []).forEach(([x, y, z, f0], j) => { for (let q = 0; q < 2; q++) { const tt = ((f - f0) / 20 + q * 0.5) % 1; const idx = j * 2 + q; if (f < f0 || idx >= drops.length) continue; const s = drops[idx]; s.visible = true; s.position.set(x + (q ? 0.18 : -0.16), y - tt * 0.5, z); s.scale.set(0.07, 0.1, 1); s.material.opacity = 1 - tt; } });
      if (st.fog) { S.fog.near = st.fog[0]; S.fog.far = st.fog[1]; } },
    setHeld() {},
    lightsNow() { const out = []; pool.forEach(pl => { if (pl.intensity > 0.01) out.push({ p: pl.position.clone(), col: pl.color.clone(), i: pl.intensity, r: pl.distance }); }); return out; },
    onCam(cam, f) { const c = cam.position; const near = lampPos.map(l => ({ l, d: l.p.distanceTo(c) })).sort((a, b) => a.d - b.d).slice(0, pool.length);
      pool.forEach((pl, i) => { const n = near[i]; pl.position.copy(n.l.p); pl.color.set(n.l.col); pl.distance = n.l.r; pl.intensity = n.l.i; }); this.practicals = []; },
    update(t) { uTime.value = t; },
  };
  setTime('day'); world.reset();
  return world;
}
