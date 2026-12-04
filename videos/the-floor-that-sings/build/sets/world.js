// The world of "The Floor That Sings" (one map, metres): an Edo-period castle compound. The lord's palace stands on posts
// at the origin; its long wooden hallway (the nightingale floor, floor level HF) runs along x outside the lord's bedroom
// (shoji screens at z = 0, bedroom behind at z < 0). The moonlit garden (gravel, pond, stepping stones, stone lanterns,
// cloud-pruned pines) spreads south (z > 3) to the outer stone wall at z = WALLZ; beyond it the moat, the town and the
// mountains. The guardhouse stands west of the garden, the storehouse east, the castle keep rises north-east behind the
// palace. Under one board (x = CUT.x) the nail, clamp and joist are built in detail for the explanation.
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph, tbox, signTex, plane } from '../lib/build.js';
import { canvasTex, rng, painted, planks, roofTiles, brick } from '../lib/paint.js';
import { uTime } from './nature.js';

export const HF = 0.9, HX = [-16, 16], HZ = [0, 2.4], WALLZ = 34;
export const CUT = { x: 1.32, z: 1.2 };                      // the board that lifts away
export const GUARD = new THREE.Vector3(-24, 0, 12), KURA = new THREE.Vector3(24, 0, 12);
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v; }
function fbm(x, y, o = 5) { let a = 0, f = 1, w = 0.5; for (let i = 0; i < o; i++) { a += w * vnoise(x * f, y * f); f *= 2.03; w *= 0.5; } return a; }
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const POND = { x: 7, z: 15, rx: 6.5, rz: 4 };
export function ground(x, z) {
  let h = 0; const far = Math.hypot(x, z);
  h += ss(500, 1800, far) * (380 * fbm(x / 900 + 2, z / 900, 5) - 40);                                       // mountains ringing the plain
  if (z > WALLZ + 4 && z < WALLZ + 18 && Math.abs(x) < 400) h = Math.min(h, -3.2 + 3.2 * ss(0, 2.5, Math.min(z - WALLZ - 4, WALLZ + 18 - z)));   // the moat
  const pd = Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz); if (pd < 1.25) h = Math.min(h, -0.55 * (1 - ss(0.8, 1.25, pd)));
  for (const [mx, mz, r, hh] of [[-12, 10, 4, 0.7], [-4, 22, 3.5, 0.6], [16, 24, 5, 0.9], [-15, 26, 4, 0.8]]) h += hh * Math.max(0, 1 - Math.hypot(x - mx, z - mz) / r) ** 2;   // moss mounds
  return h;
}
function groundMaterial() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP;
      float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y); }
      float fbm3(vec2 p){ float a=0., w=.5; for(int i=0;i<4;i++){ a+=w*vn(p); p=p*2.03+17.1; w*=.5; } return a; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 p = vWP; float fine = vn(p.xz*3.)*.5 + vn(p.xz*11.)*.5;
        vec3 grass = mix(vec3(.3,.46,.14), vec3(.52,.62,.2), fbm3(p.xz/30.)) * (.8 + .35*fine);
        vec3 forest = mix(vec3(.1,.2,.09), vec3(.18,.28,.12), fbm3(p.xz/120.)) * (.8 + .35*fbm3(p.xz/14.));
        vec3 c = mix(grass, forest, smoothstep(4., 40., p.y));
        // inside the castle: raked white gravel with combed lines circling the stones, moss on the mounds, packed earth in the yards
        float inside = (1. - step(${WALLZ}., p.z)) * step(-40., p.z) * (1. - step(45., abs(p.x)));
        float gz = p.z + .25*sin(p.x*.35); float rake = smoothstep(.32, .5, abs(fract(gz*3.) - .5));
        vec3 gravel = vec3(.7,.64,.53) * (.86 + .22*vn(p.xz*24.)) * (1. - .16*rake);
        vec3 moss = mix(vec3(.26,.46,.14), vec3(.46,.6,.2), fbm3(p.xz*.8)) * (.75 + .4*vn(p.xz*6.));
        float m = smoothstep(.12, .3, p.y) + smoothstep(.6, .2, fbm3(p.xz*.25)) * .35 * step(3., p.z);
        vec3 yard = mix(vec3(.5,.42,.32), vec3(.6,.52,.4), fbm3(p.xz*.4)) * (.82 + .3*fine);
        float isYard = step(abs(p.x), 45.) * (1. - step(-18., p.x) * step(p.x, 18.)) ;
        vec3 ins = mix(gravel, moss, clamp(m, 0., 1.)); ins = mix(ins, yard, isYard * step(3., p.z));
        ins = mix(ins, yard * .8, step(p.z, 3.));
        float pond = 1. - smoothstep(.95, 1.15, length((p.xz - vec2(${POND.x.toFixed(2)}, ${POND.z.toFixed(2)})) / vec2(${POND.rx.toFixed(2)}, ${POND.rz.toFixed(2)})));
        ins = mix(ins, vec3(.3,.28,.24) * (.8 + .3*fine), pond);
        c = mix(c, ins, inside);
        float town = step(${WALLZ + 18}., p.z) * (1. - smoothstep(380., 520., length(p.xz)));
        c = mix(c, vec3(.46,.42,.36) * (.8 + .3*fine), town * .8);
        diffuseColor.rgb = c; }`);
  };
  return m;
}
function waterMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#1e3e48', roughness: 0.05, metalness: 0.15 });
  m.onBeforeCompile = sh => { sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; uniform float uTime;
      float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y); }
      float wv(vec2 q){ return vn(q*1.3 + uTime*.25) * .6 + vn(q*3.1 - uTime*.4) * .4; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float e = .05; vec2 q = vWP.xz; float h0 = wv(q), hx = wv(q + vec2(e,0.)), hz = wv(q + vec2(0.,e));
        normal = normalize((viewMatrix*vec4(normalize(vec3(-(hx-h0)/e*.06, 1., -(hz-h0)/e*.06)), 0.)).xyz); }`);
  };
  return m;
}

export function buildWorld() {
  const S = new THREE.Scene(); const r = rng(4242); const add = (...o) => { o.forEach(x => S.add(x)); return o[0]; };
  // ---------- skies ----------
  function sky(name, stops, glow, glowCol, o = {}) { const t = canvasTex('skyF_' + name, 1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([of, col]) => g.addColorStop(of, col)); c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (o.stars) { const rr = rng(5); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + rr() * 0.75})`; c.fillRect(rr() * w, rr() * h * 0.46, 1 + rr() * 1.4, 1 + rr() * 1.4); } }
      if (glow) { const u = (0.5 + Math.atan2(glow.x, glow.z) / (2 * Math.PI)) % 1, sy = h * (0.5 - Math.asin(glow.y) / Math.PI);
        for (const dx of [-w, 0, w]) { const gl = c.createRadialGradient(u * w + dx, sy, 2, u * w + dx, sy, w * 0.2); gl.addColorStop(0, glowCol[0]); gl.addColorStop(0.1, glowCol[1]); gl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, h); } } }, { repeat: [1, 1] });
    t.mapping = THREE.EquirectangularReflectionMapping; return t; }
  const TIMES = {
    day: { dir: new THREE.Vector3(0.55, 0.3, 0.78).normalize(), col: '#ffd59c', int: 4.6, hemi: ['#b4ccf0', '#9a8462', 0.75], envI: 0.85, fog: '#f0dcc0', fogR: [140, 1500], stops: [[0, '#4a86d6'], [0.36, '#9ec8ee'], [0.46, '#f2e4cc'], [0.5, '#ffe2b2'], [0.53, '#f6dcb4'], [1, '#7a6e60']], glow: ['rgba(255,244,214,1)', 'rgba(255,212,150,0.65)'], night: 0 },
    dusk: { dir: new THREE.Vector3(-0.85, 0.12, 0.5).normalize(), col: '#ffa050', int: 2.6, hemi: ['#b49a96', '#4a3a38', 0.62], envI: 0.55, fog: '#b48a80', fogR: [200, 2000], stops: [[0, '#25275a'], [0.34, '#56427a'], [0.45, '#d47a5e'], [0.5, '#ffa452'], [0.53, '#ffd08a'], [1, '#2a2230']], glow: ['rgba(255,220,160,1)', 'rgba(255,140,60,0.8)'], night: 0.5 },
    night: { dir: new THREE.Vector3(-0.45, 0.55, 0.7).normalize(), col: '#b4caff', int: 1.9, hemi: ['#40548c', '#1a1c28', 0.78], fog: '#141c32', fogR: [150, 1600], stops: [[0, '#03061a'], [0.4, '#111c46'], [0.5, '#34446e'], [0.6, '#1a2046'], [1, '#0c0a18']], glow: ['rgba(235,242,255,1)', 'rgba(160,185,255,0.35)'], stars: true, night: 1 },
    modern: { dir: new THREE.Vector3(0.5, 0.4, 0.77).normalize(), col: '#ffe0ae', int: 4.4, hemi: ['#b0caf2', '#948060', 0.75], envI: 0.85, fog: '#eedcc6', fogR: [160, 1600], stops: [[0, '#3f80d8'], [0.38, '#98c4ee'], [0.47, '#eee6d4'], [0.5, '#ffe6bc'], [1, '#76706a']], glow: ['rgba(255,246,220,1)', 'rgba(255,220,160,0.6)'], night: 0 },
  };
  for (const [k, T] of Object.entries(TIMES)) T.sky = sky(k, T.stops, T.dir, T.glow, { stars: T.stars });
  S.fog = new THREE.Fog('#d6e2ea', 300, 2600);
  const sun = new THREE.DirectionalLight('#fff4e2', 3.8); add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  const hemi = new THREE.HemisphereLight('#a8c8f2', '#6e6656', 0.8); add(hemi);
  const disc = add(sph(14, new THREE.MeshBasicMaterial({ color: '#fff4d8', fog: false }), 0, 0, 0, { cast: false })); disc.userData.fx = true;
  const state = { sunDir: new THREE.Vector3(), time: 'day', night: 0 };
  const clouds = [];
  function setTime(name) { const T = TIMES[name]; state.time = name; state.night = T.night; state.sunDir.copy(T.dir); sun.color.set(T.col); sun.intensity = T.int; hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2];
    S.background = T.sky; S.environment = T.sky; S.environmentIntensity = T.envI ?? 1; S.fog.color.set(T.fog); S.fog.near = T.fogR[0]; S.fog.far = T.fogR[1];
    disc.material.color.set(name === 'night' ? '#eef2ff' : '#fff2d0').multiplyScalar(name === 'night' ? 1.6 : 4); disc.scale.setScalar(name === 'night' ? 1.4 : 1);
    for (const c of clouds) c.material.color.set(name === 'night' ? '#46507a' : name === 'dusk' ? '#ffc0a0' : '#fff2e0'); }
  const cloudT = canvasTex('cloudF', 512, 256, (c, w, h) => { const rr = rng(12); for (let i = 0; i < 100; i++) { const x = w * (0.1 + rr() * 0.8), y = h * (0.3 + rr() * 0.4), rad = 18 + rr() * 50; const g = c.createRadialGradient(x, y - rad * 0.3, 2, x, y, rad); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.6, 'rgba(232,234,244,0.5)'); g.addColorStop(1, 'rgba(190,196,214,0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); } }, { repeat: [1, 1] });
  for (let i = 0; i < 60; i++) { const a = r() * Math.PI * 2, d = 400 + r() * 1400; const cl = new THREE.Mesh(new THREE.PlaneGeometry(260 + r() * 300, 80 + r() * 70), new THREE.MeshBasicMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false, opacity: 0.8 }));
    cl.position.set(Math.sin(a) * d, 260 + r() * 300, Math.cos(a) * d); cl.lookAt(0, cl.position.y, 0); cl.userData = { fx: true, a, d }; add(cl); clouds.push(cl); }
  // ---------- land, moat, pond ----------
  const N = 200, SZ = 6000; const tg = new THREE.PlaneGeometry(SZ, SZ, N, N); tg.rotateX(-Math.PI / 2); { const p = tg.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const k = v => Math.sign(v) * Math.pow(Math.abs(v) / (SZ / 2), 2.2) * (SZ / 2); x = k(x); z = k(z); p.setXYZ(i, x, ground(x, z), z); } tg.computeVertexNormals(); }
  const land = add(new THREE.Mesh(tg, groundMaterial())); land.receiveShadow = true; land.userData.ink = false; land.frustumCulled = false;
  const nearG = new THREE.PlaneGeometry(110, 110, 220, 220); nearG.rotateX(-Math.PI / 2); { const p = nearG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + 10; p.setXYZ(i, x, ground(x, z) + 0.01, z); } nearG.computeVertexNormals(); }
  const near = add(new THREE.Mesh(nearG, land.material)); near.receiveShadow = true; near.userData.ink = false;
  const water = waterMaterial(); const moat = add(mesh(new THREE.PlaneGeometry(900, 14), water, 0, -1.6, WALLZ + 11, { rot: [-Math.PI / 2, 0, 0], cast: false })); moat.userData.ink = false;
  const pondW = add(mesh(new THREE.CircleGeometry(1, 48), water, POND.x, -0.25, POND.z, { rot: [-Math.PI / 2, 0, 0], cast: false })); pondW.scale.set(POND.rx * 1.05, POND.rz * 1.05, 1); pondW.userData.ink = false;
  // ---------- materials ----------
  const wood = M(planks(4300, { base: '#7a5236', n: 6, nails: false }), { rough: 0.7 }), darkWood = M('#3e2a1e', { rough: 0.7 }), plaster = M(painted(4310, '#f2e4c8', { grimeAmt: 0.25, streak: 0.04 }), { rough: 0.92 });
  const roofT = roofTiles(4320, { base: '#4e5866', rows: 18, cols: 14 }); const tileM = M(roofT, { rough: 0.55 });
  const stoneT = brick(4330, { base: '#8a8478', mortar: '#3e3a34', rows: 7, cols: 4, grimeAmt: 0.5 });
  const boardT = planks(4340, { base: '#b58a5a', n: 4, nails: false, gaps: true, varnish: true }); const boardM = M(boardT, { rough: 0.32 });
  // ---------- the palace and the nightingale hallway ----------
  const pal = new THREE.Group(); add(pal);
  for (let x = -16; x <= 16.01; x += 1.8) for (const z of [-7, -3.5, 0, 2.4]) { pal.add(boxB(0.16, HF - 0.05, 0.16, darkWood, x, 0.05, z)); pal.add(cyl(0.18, 0.22, 0.12, M('#8a8478'), x, 0, z)); }   // posts on stone footings
  const skirt = canvasTex('skirt', 512, 128, (c, w, h) => { c.fillStyle = '#2a1e16'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a3624'; c.lineWidth = 6; for (let x = 0; x < w; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h, h); c.stroke(); c.beginPath(); c.moveTo(x + h, 0); c.lineTo(x, h); c.stroke(); } }, { repeat: [16, 1] });
  pal.add(box(32.4, 0.6, 0.05, M(skirt, { rough: 0.9 }), 0, 0.25, 2.42));                                                  // lattice skirt under the veranda
  // the hallway floor: boards across the hallway, each its own shade; the one at CUT.x is a separate mesh
  const bG = new THREE.BoxGeometry(0.24, 0.03, 2.4); { const uv = bG.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.25, uv.getY(i) * 2.4); }
  const boards = []; for (let x = -16 + 0.12; x < 16; x += 0.24) { if (Math.abs(x - CUT.x) < 0.1) continue; boards.push(x); }
  const bIM = new THREE.InstancedMesh(bG, boardM, boards.length); { const mm = new THREE.Matrix4(); const cl = new THREE.Color(); boards.forEach((x, i) => { mm.makeTranslation(x, HF - 0.015, 1.2); bIM.setMatrixAt(i, mm); bIM.setColorAt(i, cl.setHSL(0.08, 0.35, 0.62 + 0.12 * (hash(x, 3) - 0.5))); }); }
  bIM.receiveShadow = true; bIM.castShadow = true; pal.add(bIM);
  pal.add(boxB(32.4, 0.18, 0.2, darkWood, 0, HF - 0.18, 2.4)); pal.add(boxB(32.4, 0.18, 0.2, darkWood, 0, HF - 0.18, 0));   // edge sills
  // the cutaway board, its clamp, nail and the joist under it (also the explanation close-ups)
  const cutG = new THREE.Group(); cutG.position.set(CUT.x, HF - 0.015, CUT.z); pal.add(cutG);
  const cutBoard = mesh(bG, boardM, 0, 0, 0); cutG.add(cutBoard); const joist = boxB(0.14, 0.16, 32.2, wood, 0, HF - 0.29, 0.6, { rot: [0, Math.PI / 2, 0] }); pal.add(joist); const joist2 = joist.clone(); joist2.position.z = 1.8; pal.add(joist2);
  const iron = M('#7a7e88', { metal: 0.8, rough: 0.35 }), rust = M('#8a4a2a', { metal: 0.5, rough: 0.55 });
  const clamp = new THREE.Group(); cutG.add(clamp); clamp.position.set(0, -0.015, -0.6); clamp.scale.setScalar(1.3);       // the clamp hangs from the board over the joist
  { clamp.add(box(0.07, 0.006, 0.05, iron, 0, -0.003, 0)); for (const s of [-1, 1]) clamp.add(box(0.006, 0.07, 0.05, iron, s * 0.035, -0.04, 0)); const tab = box(0.07, 0.006, 0.05, iron, 0, -0.075, 0); clamp.add(tab);
    const hole = mesh(new THREE.TorusGeometry(0.011, 0.0035, 8, 24), rust, 0, -0.071, 0, { rot: [Math.PI / 2, 0, 0] }); clamp.add(hole); }
  const nail = new THREE.Group(); nail.position.set(CUT.x, HF - 0.045, CUT.z - 0.6); pal.add(nail);   // the nail is driven into the joist and stands still
  { nail.add(cyl(0.004, 0.004, 0.11, rust, 0, -0.1, 0, { seg: 10 })); nail.add(cyl(0.009, 0.009, 0.004, rust, 0, 0.006, 0, { seg: 14 })); }
  // shoji wall at z = 0 between hallway and bedroom: lattice over glowing paper; transoms above; plaster above that
  const shojiT = canvasTex('shoji', 256, 512, (c, w, h) => { c.fillStyle = '#f4ecd8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(200,180,140,0.2)'; for (let i = 0; i < 400; i++) c.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    c.fillStyle = '#3a281c'; for (let x = 0; x <= w; x += w / 3) c.fillRect(x - 5, 0, 10, h); for (let y = 0; y <= h; y += h / 6) c.fillRect(0, y - 5, w, 10); c.fillRect(0, 0, 18, h); c.fillRect(w - 18, 0, 18, h); c.fillRect(0, h - 40, w, 40); }, { repeat: [1, 1] });
  const shojiM = new THREE.MeshStandardMaterial({ map: shojiT, emissiveMap: shojiT, emissive: new THREE.Color('#ffb860'), emissiveIntensity: 0, roughness: 0.85 });
  for (let x = -12 + 0.45; x < 12; x += 0.9) { const p = boxB(0.88, 1.8, 0.04, shojiM, x, HF, -0.02); pal.add(p); }
  for (const x of [-15, -13.5, 13.5, 15]) pal.add(boxB(1.4, 1.8, 0.12, plaster, x, HF, -0.06));
  pal.add(boxB(32.4, 0.12, 0.18, darkWood, 0, HF + 1.8, -0.04)); pal.add(boxB(32.4, 1.0, 0.1, plaster, 0, HF + 1.92, -0.05)); pal.add(boxB(32.4, 0.14, 0.2, darkWood, 0, HF + 2.9, 0));
  for (const x of [-16, -12.4, -8.8, -5.2, -1.6, 2.0, 5.6, 9.2, 12.8, 16]) pal.add(boxB(0.16, 2.1, 0.16, darkWood, x, HF, 2.38));   // veranda posts, one every 3.6 m
  pal.add(boxB(32.6, 0.22, 0.24, darkWood, 0, HF + 2.1, 2.38));                                                          // eave beam
  // the bedroom: tatami, the lord's futon, an andon lamp, a gold folding screen, painted fusuma at the back
  const tatami = canvasTex('tatami', 256, 512, (c, w, h) => { c.fillStyle = '#b8b276'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { c.fillStyle = y % 6 ? 'rgba(90,90,40,0.15)' : 'rgba(255,255,220,0.12)'; c.fillRect(0, y, w, 1.5); } c.fillStyle = '#1e2a2a'; c.fillRect(0, 0, 16, h); c.fillRect(w - 16, 0, 16, h); }, { repeat: [1, 1] });
  const tatM = M(tatami, { rough: 0.85 }); for (let x = -12; x < 12; x += 1.0) for (const z of [-0.95, -2.95, -4.95]) pal.add(box(0.98, 0.04, 1.96, tatM, x + 0.5, HF + 0.02, z - 0.02));
  const fusumaT = canvasTex('fusuma', 1024, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e8c870'); g.addColorStop(1, '#c8a050'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#3a3020'; c.lineWidth = 12; c.beginPath(); c.moveTo(60, h); c.bezierCurveTo(200, h * 0.5, 320, h * 0.7, 420, h * 0.2); c.stroke(); c.fillStyle = '#2e5a3a'; for (const [x, y, rr] of [[380, 50, 50], [460, 70, 40], [300, 110, 45], [230, 90, 35]]) { c.beginPath(); c.ellipse(x, y, rr * 1.6, rr * 0.5, 0, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(760, 80, 60, 18, 0, 0, 7); c.fill(); c.strokeStyle = '#3a3020'; c.lineWidth = 4; for (let x = 0; x < w; x += w / 8) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }, { repeat: [1, 1] });
  pal.add(boxB(24, 1.8, 0.1, M(fusumaT, { rough: 0.6 }), 0, HF, -6.9)); pal.add(boxB(24, 1.0, 0.1, plaster, 0, HF + 1.8, -6.9));
  for (const x of [-12.05, 12.05]) pal.add(boxB(0.12, 2.8, 7, plaster, x, HF, -3.5));
  pal.add(mesh(new THREE.PlaneGeometry(24, 7), M('#4a3626', { rough: 0.7 }), 0, HF + 2.8, -3.5, { rot: [Math.PI / 2, 0, 0], cast: false }));
  const futon = new THREE.Group(); futon.position.set(0.5, HF + 0.04, -3.4); pal.add(futon); futon.add(boxB(1.0, 0.12, 2.1, M('#f2ece0'), 0, 0, 0)); futon.add(boxB(1.06, 0.14, 1.5, M(canvasTex('quilt', 256, 256, (c, w) => { c.fillStyle = '#2c3e6a'; c.fillRect(0, 0, w, w); c.strokeStyle = '#e3b23c'; c.lineWidth = 6; for (let i = -w; i < w * 2; i += 40) { c.beginPath(); c.arc(i, w / 2, 30, 0, Math.PI); c.stroke(); } }), { rough: 0.9 }), 0, 0.1, 0.25));
  futon.add(boxB(0.5, 0.12, 0.25, M('#c8a050'), 0, 0.12, -0.85));
  const andon = new THREE.Group(); andon.position.set(-1.4, HF + 0.04, -4.6); pal.add(andon); andon.add(boxB(0.36, 0.6, 0.36, new THREE.MeshStandardMaterial({ color: '#f8ecd0', emissive: '#ffb060', emissiveIntensity: 0, roughness: 0.8 }), 0, 0.15, 0)); for (const [x, z] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) andon.add(boxB(0.03, 0.8, 0.03, darkWood, x, 0, z));
  const byobu = new THREE.Group(); byobu.position.set(3.4, HF, -5.6); pal.add(byobu); for (let k = 0; k < 6; k++) { const p = boxB(0.5, 1.4, 0.03, M(fusumaT), k * 0.48, 0, (k % 2) * 0.12); p.rotation.y = (k % 2 ? -0.3 : 0.3); byobu.add(p); }
  // the roof: a big hipped roof of grey tiles with deep eaves and a ridge, gables with white plaster and dark frames
  const roof = new THREE.Group(); roof.position.set(0, HF + 2.95, -2.3); pal.add(roof);
  { const W = 34.4, D = 12.6, H = 3.6; const sh = new THREE.Shape(); sh.moveTo(-D / 2, 0); sh.quadraticCurveTo(-D / 4, H * 0.4, 0, H); sh.quadraticCurveTo(D / 4, H * 0.4, D / 2, 0); sh.lineTo(D / 2 - 0.3, -0.25); sh.quadraticCurveTo(D / 4, H * 0.3, 0, H - 0.35); sh.quadraticCurveTo(-D / 4, H * 0.3, -D / 2 + 0.3, -0.25); sh.lineTo(-D / 2, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }); g.translate(0, 0, -W / 2); g.rotateY(Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.12, uv.getY(i) * 0.12);
    roof.add(mesh(g, tileM, 0, 0, 0)); roof.add(boxB(W + 0.6, 0.45, 0.55, M('#3c4450', { rough: 0.5 }), 0, H - 0.2, 0));
    for (const sx of [-1, 1]) { roof.add(mesh(new THREE.ShapeGeometry(sh), plaster, sx * W / 2 * 0.995, 0, 0, { rot: [0, Math.PI / 2, 0] })); roof.add(boxB(0.4, 0.7, 0.4, M('#3c4450'), sx * (W / 2 + 0.1), H - 0.2, 0)); } }
  // hanging paper lanterns under the eaves (lights move to the nearest of these at night)
  const lampPos = []; const lantM = new THREE.MeshStandardMaterial({ color: '#fff0d4', emissive: '#ffa850', emissiveIntensity: 0, roughness: 0.8 });
  for (let x = -14; x <= 14.01; x += 4) { const g = new THREE.Group(); g.position.set(x, HF + 1.95, 2.25); pal.add(g); g.add(cyl(0.005, 0.005, 0.16, M('#2a2420'), 0, 0.1, 0)); const L = mesh(new THREE.SphereGeometry(0.18, 16, 12), lantM, 0, -0.1, 0); L.scale.set(1, 1.35, 1); g.add(L); g.add(cyl(0.12, 0.12, 0.05, M('#1e1a18'), 0, 0.12, 0)); g.add(cyl(0.12, 0.12, 0.05, M('#1e1a18'), 0, -0.36, 0)); lampPos.push({ p: new THREE.Vector3(x, HF + 1.85, 2.25), col: '#ffb060', i: 6, r: 9 }); }
  lampPos.push({ p: new THREE.Vector3(-1.4, HF + 0.5, -4.6), col: '#ffb060', i: 8, r: 8, inside: true });
  // ---------- the garden: stepping stones, stone lanterns, cloud-pruned pines, a little bridge, rocks ----------
  const rockG = new THREE.IcosahedronGeometry(1, 2); { const p = rockG.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.78 + 0.35 * vnoise(v.x * 2 + 4, v.y * 2 + v.z)); p.setXYZ(i, v.x, v.y * 0.6, v.z); } rockG.computeVertexNormals(); }
  const rockM = new THREE.MeshStandardMaterial({ color: '#7a766e', roughness: 0.95 });
  const stepPath = []; for (let k = 0; k < 14; k++) { const t = k / 13; stepPath.push([-2 + Math.sin(t * 3) * 3 + t * 2, 3.6 + t * 24]); }
  for (const [x, z] of stepPath) { const s = add(mesh(rockG, rockM, x, ground(x, z) - 0.02, z)); s.scale.set(0.45, 0.18, 0.38); s.rotation.y = hash(x, z) * 6; s.userData.ink = false; }
  for (let i = 0; i < 26; i++) { const x = -26 + r() * 52, z = 5 + r() * 27; if (Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) < 1.1) continue; const s = 0.3 + Math.pow(r(), 2) * 1.4; const k = add(mesh(rockG, rockM, x, ground(x, z) + s * 0.1, z)); k.scale.set(s * (0.8 + r() * 0.4), s * (0.6 + r() * 0.5), s); k.rotation.y = r() * 6; k.userData.ink = false; }
  const stoneM = M(painted(4400, '#9a968a', { grimeAmt: 0.4, streak: 0.1 }), { rough: 0.95 });
  function toro(x, z, s = 1) { const g = new THREE.Group(); g.position.set(x, ground(x, z), z); g.scale.setScalar(s); add(g);
    g.add(cyl(0.38, 0.45, 0.18, stoneM, 0, 0, 0, { seg: 6 })); g.add(cyl(0.12, 0.14, 0.75, stoneM, 0, 0.18, 0, { seg: 8 })); g.add(cyl(0.32, 0.2, 0.14, stoneM, 0, 0.93, 0, { seg: 6 }));
    const box_ = boxB(0.42, 0.34, 0.42, stoneM, 0, 1.07, 0); g.add(box_); const glow = boxB(0.26, 0.2, 0.44, new THREE.MeshStandardMaterial({ color: '#ffd8a0', emissive: '#ffb060', emissiveIntensity: 0 }), 0, 1.14, 0); g.add(glow); g.userData.glow = glow;
    g.add(mesh(new THREE.ConeGeometry(0.55, 0.34, 6), stoneM, 0, 1.58, 0)); g.add(sph(0.08, stoneM, 0, 1.8, 0)); g.traverse(o => { if (o.isMesh) o.userData.ink = true; }); lampPos.push({ p: new THREE.Vector3(x, ground(x, z) + 1.25 * s, z), col: '#ffc070', i: 2.5, r: 6 }); return g; }
  const toros = [toro(-6, 8), toro(12, 21, 1.2), toro(-14, 18), toro(3, 6.5, 0.9), toro(-4.5, 30.5, 1.1), toro(7.5, 31, 1.0)];
  // cloud-pruned pines: a bent trunk with flat foliage pads
  const padG = new THREE.SphereGeometry(1, 18, 10); { const p = padG.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.85 + 0.25 * vnoise(v.x * 3, v.z * 3 + v.y)); p.setXYZ(i, v.x, v.y * 0.32, v.z); } padG.computeVertexNormals(); }
  const pineM = new THREE.MeshStandardMaterial({ color: '#3a6c36', roughness: 0.85 }); const barkM = M('#4a3428', { rough: 0.95 });
  pineM.onBeforeCompile = sh => { sh.uniforms.uTime = uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 wq = modelMatrix * vec4(position, 1.); transformed.x += .03 * sin(uTime * 1.1 + wq.x * .3 + wq.z * .2) * (position.y + 1.);'); };
  function pine(x, z, s = 1, lean = 0.3) { const g = new THREE.Group(); g.position.set(x, ground(x, z), z); g.scale.setScalar(s); g.rotation.y = hash(x, z) * 6; add(g);
    const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.4, 1.2, 0), new THREE.Vector3(lean * 1.4, 2.4, 0.2), new THREE.Vector3(lean * 1.6, 3.6, -0.1), new THREE.Vector3(lean * 1.0, 4.4, 0)];
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.18, 8), barkM));
    for (const [px, py, pz, sx, sz] of [[lean * 1.4 + 1.2, 2.3, 0.6, 1.4, 1.0], [lean * 1.6 - 1.0, 3.3, -0.4, 1.3, 0.9], [lean * 1.0, 4.5, 0, 1.6, 1.2], [lean * 1.5 + 0.8, 3.7, 0.9, 1.0, 0.8]]) {
      g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pts[Math.min(4, Math.round(py))].clone(), new THREE.Vector3(px, py, pz)]), 6, 0.07, 6), barkM)); const pad = mesh(padG, pineM, px, py + 0.15, pz); pad.scale.set(sx, 1, sz); pad.userData.ink = false; g.add(pad); }
    return g; }
  const pines = [pine(-9, 12, 1.2, 0.5), pine(15, 8, 1.0, -0.4), pine(-3, 26, 1.1, 0.3), pine(20, 28, 1.3, -0.3), pine(-20, 6, 0.9, 0.4), pine(4, 30, 1.0, 0.2)];
  const bridge = new THREE.Group(); bridge.position.set(POND.x - 1, 0, POND.z + 0.5); bridge.rotation.y = 0.4; add(bridge);
  { const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pts.push([-3 + 6 * t, 0.15 + 0.6 * Math.sin(Math.PI * t)]); } for (let k = 0; k < 12; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1]; const b = box(0.52, 0.08, 1.3, M('#a8402e', { rough: 0.6 }), (x0 + x1) / 2, (y0 + y1) / 2, 0, { rot: [0, 0, Math.atan2(y1 - y0, x1 - x0)] }); bridge.add(b); }
    for (const z of [-0.65, 0.65]) for (let k = 0; k <= 6; k++) { const [x, y] = pts[k * 2]; bridge.add(boxB(0.07, 0.7, 0.07, M('#a8402e'), x, y, z)); } }
  // ---------- the outer wall: sloped stone base, white plaster wall, tiled cap; a gate tower to the west ----------
  const wallG = new THREE.Group(); add(wallG);
  { const base = new THREE.Shape(); base.moveTo(-1.6, 0); base.lineTo(1.6, 0); base.lineTo(0.9, 4.2); base.lineTo(-0.9, 4.2); base.lineTo(-1.6, 0); const g = new THREE.ExtrudeGeometry(base, { depth: 90, bevelEnabled: false }); g.translate(0, 0, -45); g.rotateY(Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.25, uv.getY(i) * 0.25);
    wallG.add(mesh(g, M(stoneT, { rough: 0.95 }), 0, -0.6, WALLZ)); wallG.add(boxB(90, 2.2, 0.55, plaster, 0, 3.6, WALLZ)); wallG.add(boxB(90, 0.25, 0.6, darkWood, 0, 3.6, WALLZ));
    const cap = new THREE.Shape(); cap.moveTo(-0.75, 0); cap.lineTo(0, 0.45); cap.lineTo(0.75, 0); cap.lineTo(-0.75, 0); const cg = new THREE.ExtrudeGeometry(cap, { depth: 90, bevelEnabled: false }); cg.translate(0, 0, -45); cg.rotateY(Math.PI / 2); const uv2 = cg.attributes.uv; for (let i = 0; i < uv2.count; i++) uv2.setXY(i, uv2.getX(i) * 0.5, uv2.getY(i) * 0.5);
    wallG.add(mesh(cg, tileM, 0, 5.8, WALLZ)); for (let x = -44; x <= 44; x += 4) wallG.add(boxB(0.4, 0.35, 0.1, M('#2a2a2e'), x, 4.4, WALLZ - 0.3)); }   // little loopholes
  for (const x of [-45, 45]) { const t = boxB(4, 8, 6, plaster, x, 0, WALLZ - 1); add(t); }
  // the castle keep: five white tiers with dark roofs, rising behind the palace
  const keep = new THREE.Group(); keep.position.set(28, 0, -70); add(keep);
  { let y = 0; keep.add(boxB(30, 10, 30, M(stoneT, { rough: 0.95 }), 0, 0, 0)); y = 10; for (let k = 0; k < 5; k++) { const w = 22 - k * 3.6, h = 6 - k * 0.4; keep.add(boxB(w, h, w * 0.8, plaster, 0, y, 0)); for (let j = 0; j < 4; j++) keep.add(boxB(w * 0.12, h * 0.35, 0.2, darkWood, -w * 0.3 + j * w * 0.2, y + h * 0.35, w * 0.4)); y += h;
      const rg = new THREE.ConeGeometry(w * 0.82, 2.4, 4, 1); rg.rotateY(Math.PI / 4); keep.add(mesh(rg, tileM, 0, y + 1.0, 0, { scale: [1, 1, 0.8] })); y += 1.2; }
    for (const s of [-1, 1]) keep.add(boxB(0.8, 1.2, 0.5, M('#d8b04a', { metal: 0.8, rough: 0.3 }), s * 3, y + 0.4, 0)); }
  // the town beyond the moat: tiled roofs in rows
  { const list = []; for (let i = 0; i < 380; i++) { const x = (r() - 0.5) * 700, z = WALLZ + 26 + r() * 300; if (Math.abs(x) < 8 && z < WALLZ + 40) continue; list.push([x, z, 6 + r() * 6, 5 + r() * 4, r() * 0.4 - 0.2]); }
    const hb = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), M(painted(4500, '#d8ccb4', { grimeAmt: 0.4 })), list.length); const hr = new THREE.InstancedMesh(new THREE.ConeGeometry(0.75, 0.5, 4).rotateY(Math.PI / 4).translate(0, 0.25, 0), tileM, list.length);
    const mm = new THREE.Matrix4(), q = new THREE.Quaternion(); list.forEach(([x, z, w, d, ry], i) => { q.setFromEuler(new THREE.Euler(0, ry, 0)); mm.compose(new THREE.Vector3(x, ground(x, z), z), q, new THREE.Vector3(w, 3.2, d)); hb.setMatrixAt(i, mm); mm.compose(new THREE.Vector3(x, ground(x, z) + 3.2, z), q, new THREE.Vector3(w * 1.3, 4, d * 1.3)); hr.setMatrixAt(i, mm); });
    hb.castShadow = hr.castShadow = true; add(hb, hr); }
  // ---------- the guardhouse (west): a timber hut, a shift board with name tags, spears, banners, a drum; a tray of gold ----------
  const gh = new THREE.Group(); gh.position.copy(GUARD); add(gh);
  { gh.add(boxB(7, 0.4, 4.6, M(stoneT), 0, 0, 0)); gh.add(boxB(6.6, 2.6, 0.15, wood, 0, 0.4, -2.2)); for (const s of [-1, 1]) gh.add(boxB(0.15, 2.6, 4.4, wood, s * 3.3, 0.4, 0)); for (const x of [-3.3, -1.1, 1.1, 3.3]) gh.add(boxB(0.18, 2.6, 0.18, darkWood, x, 0.4, 2.2));
    const rg = new THREE.Shape(); rg.moveTo(-3.4, 0); rg.lineTo(0, 1.5); rg.lineTo(3.4, 0); rg.lineTo(-3.4, 0); const g = new THREE.ExtrudeGeometry(rg, { depth: 8, bevelEnabled: false }); g.translate(0, 0, -4); g.rotateY(Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.2, uv.getY(i) * 0.2); gh.add(mesh(g, tileM, 0, 3.0, 0));
    gh.add(boxB(6.8, 0.12, 4.6, M(planks(4510, { base: '#8a6440', n: 8 })), 0, 0.4, 0));
    const fuda = canvasTex('fuda', 512, 320, (c, w, h) => { c.fillStyle = '#5a3e28'; c.fillRect(0, 0, w, h); for (let k = 0; k < 12; k++) { const x = 20 + (k % 6) * 80, y = 30 + Math.floor(k / 6) * 140; c.fillStyle = k % 3 === 1 ? '#c83a2a' : '#efe4c8'; c.fillRect(x, y, 60, 110); c.fillStyle = '#2a2020'; for (let j = 0; j < 3; j++) c.fillRect(x + 22, y + 18 + j * 28, 16, 14); } }, { repeat: [1, 1] });
    gh.add(box(1.8, 1.1, 0.06, M(fuda, { rough: 0.8 }), 1.2, 1.9, -2.1)); const tags = []; for (let k = 0; k < 6; k++) { const t = box(0.11, 0.22, 0.02, M(k % 2 ? '#c83a2a' : '#efe4c8'), 0.48 + k * 0.28, 2.15, -2.04); gh.add(t); tags.push(t); } gh.userData.tags = tags;
    for (let k = 0; k < 5; k++) gh.add(cyl(0.02, 0.02, 2.8, darkWood, -2.6 + k * 0.25, 0.4, -1.9));
    const drum = new THREE.Group(); drum.position.set(-2.2, 0.4, 1.0); gh.add(drum); drum.add(mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.6, 24), M('#8a2a22', { rough: 0.5 }), 0, 1.0, 0, { rot: [Math.PI / 2, 0, 0] })); for (const s of [-1, 1]) drum.add(boxB(0.08, 1.2, 0.08, darkWood, s * 0.4, 0, 0));
    const sanbo = new THREE.Group(); sanbo.position.set(1.4, 0.52, 0.6); gh.add(sanbo); sanbo.add(boxB(0.6, 0.25, 0.6, M('#e2cfa0', { rough: 0.6 }), 0, 0, 0)); sanbo.add(boxB(0.66, 0.04, 0.66, M('#e2cfa0'), 0, 0.25, 0));
    const kobanG = new THREE.SphereGeometry(0.06, 12, 8); kobanG.scale(1, 0.15, 1.6); const gold = M('#e8b830', { metal: 0.9, rough: 0.25 }); const coins = [];
    for (let k = 0; k < 40; k++) { const c = mesh(kobanG, gold, (hash(k, 1) - 0.5) * 0.45, 0.3 + Math.floor(k / 14) * 0.02, (hash(k, 2) - 0.5) * 0.45, { rot: [0, hash(k, 3) * 3, 0] }); sanbo.add(c); coins.push(c); } gh.userData.coins = coins;
    lampPos.push({ p: new THREE.Vector3(GUARD.x, 2.6, GUARD.z + 2.4), col: '#ffb060', i: 7, r: 10 });
    const ghLamp = new THREE.Group(); ghLamp.position.set(0, 2.7, 2.3); gh.add(ghLamp); const gl = mesh(new THREE.SphereGeometry(0.24, 16, 12), lantM, 0, -0.1, 0); gl.scale.set(1, 1.4, 1); ghLamp.add(gl); }
  // banners on poles along the yard (wave in the night air)
  const bannerT = canvasTex('nobori', 128, 512, (c, w, h) => { c.fillStyle = '#efe6d2'; c.fillRect(0, 0, w, h); c.fillStyle = '#2c3e6e'; c.beginPath(); c.arc(w / 2, h * 0.2, w * 0.3, 0, 7); c.fill(); c.fillStyle = '#efe6d2'; for (let k = 0; k < 5; k++) { const t = k * 2 * Math.PI / 5 - Math.PI / 2; c.beginPath(); c.arc(w / 2 + w * 0.13 * Math.cos(t), h * 0.2 + w * 0.13 * Math.sin(t), w * 0.08, 0, 7); c.fill(); } c.fillStyle = '#2c3e6e'; c.fillRect(0, h * 0.85, w, h * 0.15); }, { repeat: [1, 1] });
  const banners = []; for (const [x, z] of [[-30, 8], [-30, 16], [-19, 4], [-19, 20]]) { add(cyl(0.05, 0.05, 6, darkWood, x, 0, z)); const bg = new THREE.PlaneGeometry(0.8, 3, 1, 10); bg.translate(0.42, -1.6, 0); const b = add(mesh(bg, M(bannerT, { side: THREE.DoubleSide, rough: 0.8 }), x, 5.8, z)); b.userData.p0 = bg.attributes.position.array.slice(); banners.push(b); }
  // ---------- the storehouse (east): thick white walls and a heavy door on rusty iron hinges ----------
  const kura = new THREE.Group(); kura.position.copy(KURA); kura.rotation.y = -Math.PI / 2; add(kura); let kDoor;
  { kura.add(boxB(6, 0.7, 5, M(stoneT), 0, 0, 0)); kura.add(boxB(5.6, 4.6, 4.6, plaster, 0, 0.7, 0)); kura.add(boxB(5.8, 0.8, 4.8, M('#2a2a30', { rough: 0.6 }), 0, 0.7, 0));
    const rf = new THREE.Shape(); rf.moveTo(-2.9, 0); rf.lineTo(0, 1.6); rf.lineTo(2.9, 0); rf.lineTo(-2.9, 0); const g = new THREE.ExtrudeGeometry(rf, { depth: 6.4, bevelEnabled: false }); g.translate(0, 0, -3.2); g.rotateY(Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.2, uv.getY(i) * 0.2); kura.add(mesh(g, tileM, 0, 5.3, 0));
    kura.add(boxB(1.8, 2.4, 0.3, M('#1e1a18'), 0, 0.7, 2.32)); kDoor = new THREE.Group(); kDoor.position.set(-0.85, 0.75, 2.5); kura.add(kDoor);
    kDoor.add(boxB(1.7, 2.3, 0.12, M(planks(4520, { base: '#5a3a24', n: 5, nails: true }), { rough: 0.8 }), 0.85, 0, 0)); for (const y of [0.4, 1.9]) { kDoor.add(boxB(0.9, 0.12, 0.03, rust, 0.45, y, 0.07)); kDoor.add(cyl(0.05, 0.05, 0.3, rust, 0, y - 0.09, 0.05)); }
    kDoor.add(sph(0.06, M('#2a2a2e', { metal: 0.7 }), 1.45, 1.1, 0.09)); }
  // ---------- shadows of armed men thrown on the shoji (seen from inside the bedroom: "a palace full of enemies") ----------
  const silT = canvasTex('silhouette', 256, 512, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(20,14,12,1)'; c.beginPath(); c.ellipse(w * 0.5, h * 0.2, w * 0.17, h * 0.08, 0, 0, 7); c.fill(); c.fillRect(w * 0.47, h * 0.08, w * 0.06, h * 0.05);
    c.beginPath(); c.moveTo(w * 0.22, h * 0.98); c.lineTo(w * 0.3, h * 0.32); c.quadraticCurveTo(w * 0.5, h * 0.26, w * 0.7, h * 0.32); c.lineTo(w * 0.78, h * 0.98); c.fill(); c.fillRect(w * 0.7, h * 0.18, w * 0.03, h * 0.5); c.beginPath(); c.moveTo(w * 0.7, h * 0.18); c.lineTo(w * 0.75, h * 0.08); c.lineTo(w * 0.73, h * 0.2); c.fill(); }, { repeat: [1, 1] });
  const enemies = [0, 1, 2].map(k => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), new THREE.MeshBasicMaterial({ map: silT, transparent: true, depthWrite: false, opacity: 0, fog: false })); m.position.set(-3 + k * 3, HF + 0.95, -0.07); m.rotation.y = Math.PI; m.userData.fx = true; m.visible = false; add(m); return m; });
  // ---------- modern-day additions (400 years later): signs, rope barriers ----------
  const modern = new THREE.Group(); add(modern); modern.visible = false;
  { modern.add(boxB(0.06, 1.0, 0.06, M('#2a2a2e'), -15.2, HF, 2.0)); modern.add(box(1.1, 0.7, 0.04, M(signTex('NIGHTINGALE FLOOR', { w: 512, h: 320, bg: '#1e2a24', fg: '#f2ead2', border: '#c8a24a', font: 'bold 54px DejaVu Sans', sub: 'please walk slowly', seed: 6 })), -15.2, HF + 1.3, 2.0, { rot: [0, Math.PI / 2 - 0.3, 0] }));
    for (let x = -14; x <= 14.01; x += 2) { modern.add(boxB(0.05, 0.75, 0.05, M('#c8a24a', { metal: 0.8, rough: 0.3 }), x, HF, 0.35)); } modern.add(boxB(28, 0.03, 0.03, M('#8a1e2a'), 0, HF + 0.7, 0.35)); }
  // ---------- chirp notes: little notes and bird shapes that pop up from a stepped-on board ----------
  const noteTs = ['♪', '♫', 'bird'].map((k, i) => canvasTex('note' + i, 128, 128, (c, w) => { c.clearRect(0, 0, w, w); const g = c.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,240,180,0.55)'); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w);
    c.fillStyle = '#fff8e0'; c.strokeStyle = '#4a3020'; c.lineWidth = 5; if (k === 'bird') { c.beginPath(); c.moveTo(20, 70); c.quadraticCurveTo(45, 40, 64, 62); c.quadraticCurveTo(83, 40, 108, 70); c.quadraticCurveTo(83, 55, 64, 72); c.quadraticCurveTo(45, 55, 20, 70); c.fill(); c.stroke(); }
    else { c.font = 'bold 90px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(k, w / 2, w / 2 + 6); c.fillText(k, w / 2, w / 2 + 6); } }, { repeat: [1, 1] }));
  const notes = []; for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTs[i % 3], transparent: true, depthWrite: false, fog: false })); s.userData.fx = true; s.visible = false; S.add(s); notes.push(s); }
  // squeak lines for the close-ups (curved strokes at the nail)
  const squeakT = canvasTex('squeak', 256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#fff2c0'; c.lineWidth = 7; c.lineCap = 'round'; for (const r_ of [26, 48, 70]) { c.beginPath(); c.arc(20, h / 2, r_, -0.6, 0.6); c.stroke(); } }, { repeat: [1, 1] });
  const squeaks = [0, 1].map(k => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: squeakT, transparent: true, depthWrite: false, fog: false })); s.userData.fx = true; s.visible = false; S.add(s); return s; });
  // ---------- lights: a few warm lamps that follow the camera to the nearest lanterns ----------
  const pool = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight('#ffb060', 0, 9, 1.6); add(l); return l; });
  const moonFill = new THREE.PointLight('#9ab4ff', 0, 40, 1.2); add(moonFill);
  const heldPool = [0, 1].map(() => { const l = new THREE.PointLight('#ffb060', 0, 7, 1.6); add(l); return l; });   // lanterns carried by characters (they light everything around them)
  let held = [];
  const macroL = new THREE.PointLight('#ffe2b0', 0, 2.5, 1.5); macroL.position.set(CUT.x + 0.25, HF - 0.06, CUT.z - 0.35); add(macroL);
  function aimSun(target, size) { sun.target.position.set(...target); sun.position.copy(sun.target.position).add(state.sunDir.clone().multiplyScalar(300)); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 10, far: 900 }); sun.shadow.camera.updateProjectionMatrix();
    disc.position.copy(state.sunDir.clone().multiplyScalar(2400)).add(new THREE.Vector3(target[0], 0, target[2])); }
  let lastLights = 1;
  const world = { scene: S, sun, state, setTime, aimSun, ground, practicals: [], cutG, cutBoard, clamp, nail, kDoor, gh, toros, modern, pal,
    get sunDir() { return state.sunDir; },
    groundAt(x, z) { return ground(x, z); },
    reset() { modern.visible = false; notes.forEach(n => (n.visible = false)); squeaks.forEach(s => (s.visible = false)); cutG.position.set(CUT.x, HF - 0.015, CUT.z); cutG.rotation.set(0, 0, 0); cutBoard.scale.set(1, 1, 1);
      kDoor.rotation.set(0, 0, 0); this.practicals = []; lastLights = 1; },
    // st: time, lights (0..1 lanterns), shoji (0..1 bedroom glow), lift (0..1 board lifts away), bend (board bend, m), chirps [[x,z,f0], ...],
    //     squeak (0..1), door (0..1 opens), tags (0..1 shift board flips), coins (0..1 heap grows), modern
    apply(st, f) { const t = f / 30; if (st.time) setTime(st.time); state.indoor = !!st.indoor;
      const L = st.lights ?? state.night; lastLights = L; lantM.emissiveIntensity = 2.2 * L; for (const g of toros) g.userData.glow.material.emissiveIntensity = 2.4 * L;
      shojiM.emissiveIntensity = (st.shoji ?? state.night * 0.55) * 0.9; andon.children[0].material.emissiveIntensity = 2 * (st.shoji ?? state.night);
      moonFill.intensity = state.night * 0; 
      modern.visible = !!st.modern; macroL.intensity = st.macro ? 1.6 : 0;
      enemies.forEach((m, i) => { m.visible = (st.enemies || 0) > 0.01; if (!m.visible) return; m.material.opacity = 0.62 * st.enemies; m.position.x = -4 + i * 3.2 + Math.sin(t * 0.6 + i) * 0.5 + (st.enemyDrift || 0) * (i - 1); m.scale.setScalar(1 + 0.1 * i); });
      const k = st.lift || 0; cutG.position.set(CUT.x, HF - 0.015 + 0.75 * k, CUT.z); cutG.rotation.set(0.35 * k, 0, 0.12 * k);
      const bend = st.bend || 0; cutBoard.position.y = -bend; clamp.position.y = -0.015 - bend;
      squeaks.forEach((s, i) => { s.visible = (st.squeak || 0) > 0.02; if (!s.visible) return; const p = new THREE.Vector3(CUT.x + (i ? -0.05 : 0.05), HF - 0.07, CUT.z - 0.6); s.position.copy(p); s.scale.set(0.09, 0.045, 1); s.material.opacity = st.squeak * (0.6 + 0.4 * Math.sin(t * 20 + i * 2)); s.material.rotation = i ? Math.PI : 0; });
      notes.forEach(n => (n.visible = false)); let ni = 0;
      for (const [x, z, f0, big] of (st.chirps || [])) { const tt = (f - f0) / 26; if (tt < 0 || tt > 1) continue; for (let j = 0; j < (big ? 4 : 2) && ni < notes.length; j++, ni++) { const n = notes[ni]; n.visible = true; const ang = j * 1.7 + f0;
          n.position.set(x + Math.cos(ang) * 0.25 * tt, HF + 0.15 + tt * (0.9 + 0.2 * j), z + Math.sin(ang) * 0.2 * tt); n.scale.setScalar((big ? 0.32 : 0.24) * (0.6 + 0.6 * Math.sin(Math.min(1, tt * 3) * Math.PI / 2))); n.material.opacity = Math.sin(Math.PI * Math.min(1, tt * 1.2)); } }
      kDoor.rotation.y = -(st.door || 0) * 1.3;
      const tags = gh.userData.tags; tags.forEach((tg, i) => { const kk = Math.max(0, Math.min(1, (st.tags || 0) * 6 - i)); tg.rotation.y = kk * Math.PI; });
      const coins = gh.userData.coins; coins.forEach((c, i) => (c.visible = st.coins === undefined ? true : i < st.coins * coins.length));
      for (const b of banners) { const p = b.geometry.attributes.position, p0 = b.userData.p0; for (let i = 0; i < p.count; i++) { const x = p0[i * 3]; p.setZ(i, Math.sin(x * 4 - t * 2.4 + b.position.x) * x * 0.12); } p.needsUpdate = true; }
      for (const c of clouds) { const a = c.userData.a + t * 0.002; c.position.x = Math.sin(a) * c.userData.d; c.position.z = Math.cos(a) * c.userData.d; c.lookAt(0, c.position.y, 0); }
      if (st.fog) { S.fog.near = st.fog[0]; S.fog.far = st.fog[1]; } },
    // lanterns carried by characters: real lights at the lantern, added to the practicals (rim) list
    setHeld(list, f) { held = list.slice(0, 2); heldPool.forEach((pl, i) => { const h = held[i]; pl.intensity = h ? h.i * lastLights * (1 + 0.08 * Math.sin(f * 0.9 + i)) : 0; if (h) { pl.position.copy(h.p); pl.distance = h.r; pl.color.set(h.col); } });
      if (lastLights > 0.3) for (const h of held) this.practicals.push({ pos: h.p.clone(), range: h.r * 0.6, held: h.owner }); },
    // every light that can fall on a character this frame: the nearest lanterns (pool) and the carried ones
    lightsNow() { const out = []; pool.forEach(pl => { if (pl.intensity > 0.01) out.push({ p: pl.position.clone(), col: pl.color.clone(), i: pl.intensity, r: pl.distance }); });
      heldPool.forEach((pl, i) => { if (pl.intensity > 0.01) out.push({ p: pl.position.clone(), col: pl.color.clone(), i: pl.intensity, r: pl.distance, owner: held[i] && held[i].owner }); }); return out; },
    onCam(cam, f) { const c = cam.position; const near = lampPos.map(l => ({ l, d: l.p.distanceTo(c) })).sort((a, b) => a.d - b.d).slice(0, 4);
      pool.forEach((pl, i) => { const n = near[i]; pl.position.copy(n.l.p); pl.color.set(n.l.col); pl.distance = n.l.r; pl.intensity = n.l.i * lastLights * (n.l.inside ? Math.max(lastLights, 0.0) : 1) * (1 + 0.06 * Math.sin(f * 0.7 + i * 2)); });
      this.practicals = near.filter(n => lastLights > 0.3 && n.d < 12).map(n => ({ pos: n.l.p.clone(), range: n.l.r * 0.6 })); },
    update(t) { uTime.value = t; },
  };
  setTime('day'); world.reset();
  return world;
}
