// The world of "The Edge Behind Him" (one map, metres): a single road runs east along +x from the village (x ~ 0) through a
// wheat field, a forest, over a river (bridge that assembles itself), across hills to a rocky plain and a mountain that snaps
// into place. Only a band of the world exists at any moment: it ASSEMBLES ahead of the traveler (x < appear) and falls
// apart into flat gray dust behind him (x > vanish). With `edge` on, the gray side drops away: the edge of the world.
// A theater stage (the explanation) stands in its own hall far off to the north.
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph, tbox, signTex, plane } from '../lib/build.js';
import { brick, planks, roofTiles, painted, canvasTex, rng, strokes } from '../lib/paint.js';
import { grassField, stones, riverMaterial, uTime, uWind } from './nature.js';

export const ROADZ = x => 5 * Math.sin(x / 55) + 2 * Math.sin(x / 17 + 1);      // the road's centre line z(x)
const RIVER = 250;
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v; }
function fbm(x, y, o = 5) { let a = 0, f = 1, w = 0.5; for (let i = 0; i < o; i++) { a += w * vnoise(x * f, y * f); f *= 2.03; w *= 0.5; } return a; }
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// the full world's ground (before the band cuts it)
export function ground(x, z) {
  const rz = z - ROADZ(x); let h = 0.8 * fbm(x / 30, z / 30) - 0.4;
  h += 3.5 * ss(25, 90, Math.abs(rz)) * fbm(x / 70 + 3, z / 70, 3);                          // rolling land away from the road
  const hills = ss(262, 290, x) * (1 - ss(372, 395, x)); h += hills * (14 * fbm(x / 40, z / 40 + 7, 4) - 3) * ss(3, 14, Math.abs(rz));  // the hills
  h += hills * 3.2 * (Math.sin(x / 9) * 0.5 + 0.5) * (1 - ss(3, 6, Math.abs(rz)) * 0.6);
  const rocky = ss(390, 410, x); h += rocky * 1.2 * fbm(x / 8, z / 8, 3);
  if (Math.abs(x) < 35 && Math.abs(z) < 35) h *= 0.3;                                         // the village sits on flat ground
  const rv = Math.abs(x - RIVER); if (rv < 14) h = Math.min(h, -2.6 + 2.6 * ss(5, 14, rv));    // the river channel
  return h;
}
function terrainMaterial(U) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.93 });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    const NOISE = `float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y); }
      float fbm3(vec2 p){ float a=0., w=.5; for(int i=0;i<3;i++){ a+=w*vn(p); p=p*2.03+17.1; w*=.5; } return a; }`;
    const BAND = `float gone(float x){ return smoothstep(uVanish + 2.5, uVanish - 2.5, x); } float unbuilt(float x){ return smoothstep(uAppear - 2.5, uAppear + 2.5, x); }`;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uVanish, uAppear, uEdge, uTime, uGray;\nvarying vec3 vWP; varying float vK; varying float vEdge;\n' + NOISE + BAND)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec3 wp = (modelMatrix*vec4(position,1.)).xyz; float g = gone(wp.x), u = unbuilt(wp.x); float k = max(max(g, u), uGray);
          // assembling ground ripples up out of the gray just ahead; behind, it sags flat; with the edge on, the gone side drops away
          float wave = u * (1. - u) * 4. * .5 * sin(wp.z * .4 + uTime * 3.);
          transformed.y = mix(transformed.y, -.05 + .04 * vn(wp.xz * .5), k) + wave;
          vEdge = 0.; if (uEdge > .5 && wp.x < uVanish + .4 * (vn(wp.zz * .3) - .5)) { transformed.y = -30.; vEdge = 1.; }
          vK = k; vWP = wp; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uVanish, uAppear, uEdge, uTime;\nvarying vec3 vWP; varying float vK; varying float vEdge;\nuniform float uRoadA;\n' + NOISE + `
      float roadZ(float x){ return 5.*sin(x/55.) + 2.*sin(x/17.+1.); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(.86,.9,1.) * 1.4 * smoothstep(.2, .9, vEdge);`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 p = vWP; float rz = p.z - roadZ(p.x);
          float g = fbm3(p.xz/9.), dry = fbm3(p.xz/45.+5.), fine = vn(p.xz*3.1)*.5+vn(p.xz*7.3)*.5;
          vec3 c = mix(vec3(.26,.46,.15), vec3(.42,.58,.18), g); c = mix(c, vec3(.62,.58,.3), smoothstep(.55,.8,dry)*.6); c *= .8 + .35*fine;
          float field = smoothstep(42., 48., p.x) * (1. - smoothstep(138., 144., p.x)) * smoothstep(3., 5., abs(rz)) * (1. - smoothstep(45., 55., abs(rz)));
          c = mix(c, vec3(.78,.62,.26)*(.8+.3*fine), field);                                          // golden stubble under the wheat
          float forest = smoothstep(143., 150., p.x) * (1. - smoothstep(232., 238., p.x));
          c = mix(c, vec3(.3,.24,.14)*(.8+.4*fine), forest*.55*smoothstep(3., 6., abs(rz)));          // leaf litter
          float rv = abs(p.x - 250.); c = mix(c, vec3(.5,.42,.32)*(.8+.3*fine), smoothstep(14., 9., rv));   // river banks
          c = mix(c, mix(vec3(.58,.46,.32), vec3(.44,.52,.26), smoothstep(.45,.7,fbm3(p.xz/7.)))*(.75+.5*vn(p.xz*2.)), smoothstep(392., 410., p.x));              // rocky plain
          float road = smoothstep(1.9, 1.4, abs(rz) + .25*(vn(p.xz*.7)-.5)) * (1. - smoothstep(9., 13., -p.x - 0.) * 0.);
          vec3 dc = mix(vec3(.5,.39,.27), vec3(.62,.5,.36), fbm3(p.xz*.7)) * (.82 + .3*vn(p.xz*5.));
          dc *= 1. - smoothstep(.15, 0., abs(abs(rz) - .6)) * .25; dc = mix(dc, vec3(.7,.66,.58), smoothstep(.84, .9, vn(p.xz*9.)) * .5);
          c = mix(c, dc, road * uRoadA);
          vec2 sq = abs(p.xz - vec2(8., 0.)); c = mix(c, dc*1.05, smoothstep(17., 15., max(sq.x*.9, sq.y)));   // the village square
          vec3 gray = vec3(.5,.5,.52) * (.86 + .22*vn(p.xz*1.3) + .08*vn(p.xz*9.));                         // flat gray dust
          c = mix(c, gray, vK);
          float rim = smoothstep(.0, .5, vK) * (1. - smoothstep(.5, 1., vK)); c = mix(c, vec3(.9,.86,.78), rim*.5);      // a pale seam where the world is being made / unmade
          if (vEdge > .5) c = vec3(.35,.36,.4); float ed = smoothstep(1.2, 0., abs(p.x - uVanish)) * uEdge * (1. - vEdge); c = mix(c, vec3(.92,.9,1.), ed * .6);
          diffuseColor.rgb = c; }`);
  };
  return m;
}

export function buildWorld() {
  const S = new THREE.Scene(); const add = (...o) => { o.forEach(x => S.add(x)); return o[0]; }; const r = rng(4040);
  const U = { uVanish: { value: -1e4 }, uAppear: { value: 1e4 }, uEdge: { value: 0 }, uGray: { value: 0 }, uTime, uRoadA: { value: 1 } };
  // ---------- skies for each time of day (real gradients, a glow round the sun or moon) ----------
  function sky(name, stops, glow, glowCol, stars = false) { const t = canvasTex('sky_' + name, 1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (stars) { const rr = rng(5); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + rr() * 0.7})`; c.fillRect(rr() * w, rr() * h * 0.45, 1 + rr() * 1.5, 1 + rr() * 1.5); } }
      const u = (0.5 + Math.atan2(glow.x, glow.z) / (2 * Math.PI)) % 1, sy = h * (0.5 - Math.asin(glow.y) / Math.PI);
      for (const dx of [-w, 0, w]) { const gl = c.createRadialGradient(u * w + dx, sy, 2, u * w + dx, sy, w * 0.22); gl.addColorStop(0, glowCol[0]); gl.addColorStop(0.1, glowCol[1]); gl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, h); } }, { repeat: [1, 1] });
    t.mapping = THREE.EquirectangularReflectionMapping; return t; }
  const TIMES = {
    morning: { dir: new THREE.Vector3(0.75, 0.24, 0.5).normalize(), col: '#ffcf8a', int: 3.0, hemi: ['#b0c4f0', '#7a6a5a', 0.7], fog: '#f0d8c0', fogR: [40, 520], stops: [[0, '#4f7fd0'], [0.4, '#9cc0ea'], [0.5, '#ffe0b8'], [0.52, '#ffe9c8'], [1, '#6a6a7a']], glow: ['rgba(255,245,215,1)', 'rgba(255,215,150,0.8)'] },
    day: { dir: new THREE.Vector3(0.35, 0.85, 0.35).normalize(), col: '#fffaf0', int: 4.2, hemi: ['#9cc4ff', '#6a6a5a', 0.85], fog: '#d4e6f6', fogR: [250, 1400], stops: [[0, '#2f6fd8'], [0.42, '#8ec0f0'], [0.5, '#d8ecfa'], [1, '#7a7a80']], glow: ['rgba(255,255,240,1)', 'rgba(255,250,220,0.5)'] },
    afternoon: { dir: new THREE.Vector3(-0.55, 0.42, 0.62).normalize(), col: '#ffdcaa', int: 3.5, hemi: ['#a8bce8', '#6a5a48', 0.78], fog: '#e8dccc', fogR: [180, 1000], stops: [[0, '#3a6ac8'], [0.42, '#a0c0e8'], [0.5, '#f4dcc0'], [1, '#70707a']], glow: ['rgba(255,245,220,1)', 'rgba(255,220,170,0.6)'] },
    sunset: { dir: new THREE.Vector3(0.92, 0.1, 0.35).normalize(), col: '#ff8a40', int: 3.0, hemi: ['#c09a80', '#6a4a30', 0.8], envI: 0.5, fog: '#d88a7a', fogR: [260, 1300], stops: [[0, '#2a2a6a'], [0.32, '#6a4a9a'], [0.44, '#e07a6a'], [0.5, '#ffa040'], [0.53, '#ffcf80'], [1, '#3a2a40']], glow: ['rgba(255,230,170,1)', 'rgba(255,140,60,0.9)'] },
    night: { dir: new THREE.Vector3(-0.4, 0.55, -0.7).normalize(), col: '#b8cfff', int: 1.3, hemi: ['#34406e', '#14141e', 0.5], fog: '#1e2640', fogR: [120, 650], stops: [[0, '#05081a'], [0.4, '#16204a'], [0.5, '#4a5a8a'], [0.62, '#2a2a5a'], [1, '#1a1440']], glow: ['rgba(230,240,255,1)', 'rgba(150,180,255,0.4)'], stars: true },
  };
  for (const [k, T] of Object.entries(TIMES)) T.sky = sky(k, T.stops, T.dir, T.glow, T.stars);
  S.fog = new THREE.Fog('#e8d4c4', 120, 700);
  const sun = new THREE.DirectionalLight('#ffd8a8', 3.4); add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
  const hemi = new THREE.HemisphereLight('#a8c0f0', '#6a6a5a', 0.75); add(hemi);
  const disc = add(sph(7, new THREE.MeshBasicMaterial({ color: '#fff4d8', fog: false }), 0, 0, 0, { cast: false })); disc.userData.fx = true;
  const state = { sunDir: new THREE.Vector3() };
  function setTime(name) { const T = TIMES[name]; state.time = name; state.sunDir.copy(T.dir); sun.color.set(T.col); sun.intensity = T.int; hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2];
    S.background = T.sky; S.environment = T.sky; S.environmentIntensity = T.envI ?? 1; S.fog.color.set(T.fog); S.fog.near = T.fogR[0]; S.fog.far = T.fogR[1]; disc.material.color.set(name === 'night' ? '#e8eeff' : '#fff2d0').multiplyScalar(name === 'night' ? 2 : 4); disc.scale.setScalar(name === 'night' ? 0.8 : 1); }
  // clouds (soft, lit from the sun side)
  const cloudT = canvasTex('cloud2', 512, 256, (c, w, h) => { const rr = rng(12); for (let i = 0; i < 90; i++) { const x = w * (0.12 + rr() * 0.76), y = h * (0.35 + rr() * 0.35), rad = 20 + rr() * 50; const g = c.createRadialGradient(x, y - rad * 0.3, 2, x, y, rad); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.6, 'rgba(235,235,245,0.6)'); g.addColorStop(1, 'rgba(200,200,220,0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); } }, { repeat: [1, 1] });
  const clouds = []; for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, d = 380 + r() * 220; const cl = new THREE.Mesh(new THREE.PlaneGeometry(150 + r() * 120, 55 + r() * 30), new THREE.MeshBasicMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false, opacity: 0.85 })); cl.position.set(200 + Math.sin(a) * d, 90 + r() * 90, Math.cos(a) * d); cl.lookAt(200, cl.position.y, 0); cl.userData.fx = true; add(cl); clouds.push(cl); }
  // ---------- terrain ----------
  const us = []; for (let x = -220; x < -40; x += 4) us.push(x); for (let x = -40; x <= 620; x += 0.75) us.push(x); for (let x = 624; x <= 900; x += 6) us.push(x);
  const zs = []; for (let z = -420; z < -60; z += 6) zs.push(z); for (let z = -60; z < -20; z += 1.5) zs.push(z); for (let z = -20; z <= 20; z += 0.5) zs.push(z); for (let z = 21.5; z < 60; z += 1.5) zs.push(z); for (let z = 60; z <= 420; z += 6) zs.push(z);
  const nx = us.length, nz = zs.length; const pos = new Float32Array(nx * nz * 3);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = us[i], z = zs[j]; const k = (j * nx + i) * 3; pos[k] = x; pos[k + 1] = ground(x, z); pos[k + 2] = z; }
  const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); tg.setIndex(idx); tg.computeVertexNormals();
  const terrain = add(new THREE.Mesh(tg, terrainMaterial(U))); terrain.receiveShadow = terrain.castShadow = true; terrain.userData.ink = false; terrain.frustumCulled = false;
  // ---------- everything that is built / unbuilt with the band: items know their x and how they appear ----------
  const items = []; // { o, x, base: {pos, rot, scale}, kind: 'grow' | 'fly' | 'drop' }
  function reg(o, kind = 'grow', x = null) { o.updateMatrixWorld(true); const p = new THREE.Vector3(); o.getWorldPosition(p); items.push({ o, x: x ?? p.x, kind, p0: o.position.clone(), r0: o.rotation.clone(), s0: o.scale.clone(), seed: r() }); return o; }
  // ---------- the village (x -30..35): timber-framed cottages with thatched roofs round a square with an old oak and a well ----------
  const thatchT = canvasTex('thatch', 256, 256, (c, w) => { const rr = rng(7); c.fillStyle = '#b8924a'; c.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { const x = rr() * w, y = rr() * w; c.strokeStyle = ['#8a6a30', '#d8b468', '#a8823e', '#c8a058'][i % 4]; c.lineWidth = 1 + rr(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rr() - 0.5) * 4, y + 10 + rr() * 14); c.stroke(); } for (let y = 0; y < w; y += 32) { c.fillStyle = 'rgba(60,40,20,0.25)'; c.fillRect(0, y, w, 3); } });
  const plasterCols = ['#f0e6d2', '#e8dcc0', '#f4ecdc', '#e2d4b8'];
  function cottage(x, z, w, d, ry, seed, opt = {}) {
    const g = new THREE.Group(); g.position.set(x, ground(x, z) - 0.15, z); g.rotation.y = ry; add(g); const h = 2.9;
    g.add(tbox(w, 0.7, d, brick(800 + seed, { base: '#8a8478', mortar: '#4a463e', rows: 4, cols: 6 }), 1 / 1.4, 0, 0, 0, { rough: 0.9 }));
    g.add(tbox(w * 0.98, h - 0.7, d * 0.98, painted(810 + seed, plasterCols[seed % 4], { grimeAmt: 0.35 }), 1 / 2, 0, 0.7, 0, { rough: 0.9 }));
    const beam = M('#4a2e1c', { rough: 0.8 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(boxB(0.18, h - 0.7, 0.18, beam, sx * w / 2, 0.7, sz * d / 2));
    for (const sz of [-1, 1]) { g.add(boxB(w, 0.16, 0.16, beam, 0, h - 0.1, sz * d / 2)); g.add(boxB(w, 0.14, 0.14, beam, 0, 1.75, sz * d / 2)); g.add(box(0.12, 1.5, 0.12, beam, -w * 0.28, 1.35 + 0.5, sz * d / 2, { rot: [0, 0, 0.6] })); g.add(box(0.12, 1.5, 0.12, beam, w * 0.28, 1.35 + 0.5, sz * d / 2, { rot: [0, 0, -0.6] })); }
    // thatched roof: a closed prism with thick overhanging eaves and a ridge
    const rs = new THREE.Shape(); rs.moveTo(-w / 2 - 0.5, 0); rs.lineTo(0, 2.3); rs.lineTo(w / 2 + 0.5, 0); rs.lineTo(-w / 2 - 0.5, 0);
    const rg = new THREE.ExtrudeGeometry(rs, { depth: d + 1.0, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.18, bevelSegments: 2 }); rg.translate(0, 0, -(d + 1.0) / 2);
    const roof = mesh(rg, M(thatchT, { rough: 0.95 }), 0, h - 0.05, 0); g.add(roof); g.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, d + 1.2, 10), M('#7a5a2a'), 0, h + 2.25, 0, { rot: [Math.PI / 2, 0, 0] }));
    // door, windows with shutters and flower boxes, a chimney
    g.add(boxB(0.95, 1.95, 0.1, M(['#7a3a2a', '#2f5a46', '#3a4a7a'][seed % 3], { rough: 0.6 }), -w * 0.2, 0.45, d / 2 + 0.06)); g.add(sph(0.05, M('#d8b04a', { metal: 0.6, rough: 0.3 }), -w * 0.2 + 0.32, 1.45, d / 2 + 0.13));
    for (const wx of [w * 0.22]) { const lit = seed % 3 === 0; g.add(boxB(0.8, 0.8, 0.08, lit ? M('#ffe0a8', { emissive: '#ffc070', ei: 1.2 }) : M('#3a4a5a', { rough: 0.15, metal: 0.3 }), wx, 1.25, d / 2 + 0.04, { cast: false }));
      for (const s of [-1, 1]) g.add(boxB(0.36, 0.86, 0.05, M(['#3a6a8a', '#8a3a2a', '#5a7a3a'][seed % 3]), wx + s * 0.6, 1.22, d / 2 + 0.06, { rot: [0, s * 0.3, 0] }));
      g.add(boxB(0.95, 0.22, 0.25, M('#6a4a2a'), wx, 1.0, d / 2 + 0.15)); for (let k = 0; k < 5; k++) g.add(sph(0.08, M(['#e84a5a', '#f8d84a', '#e87ab0', '#ffffff'][(k + seed) % 4]), wx - 0.36 + k * 0.18, 1.3, d / 2 + 0.18)); }
    g.add(boxB(0.55, 1.6, 0.55, M(brick(830 + seed, { base: '#8a7a6a', rows: 8, cols: 3 })), w * 0.25, h + 0.9, -d * 0.15));
    if (opt.sign) g.add(boxB(1.4, 0.5, 0.06, M(signTex(opt.sign, { w: 512, h: 160, bg: '#5a3a22', fg: '#f3e2a8', seed: 3, font: 'bold 80px DejaVu Serif' })), w * 0.15, 2.2, d / 2 + 0.25));
    reg(g, 'drop'); return g;
  }
  const C = [[-12, -10, 5, 4.5, 0.2, 1], [-2, -13, 6, 5, 0.05, 2, { sign: 'BAKERY' }], [10, -13.5, 5, 4.5, -0.1, 3], [22, -11, 5.5, 4.5, -0.3, 4], [-14, 9, 5, 4.5, Math.PI - 0.15, 5], [-3, 12, 6, 5, Math.PI, 6],
    [9, 13, 5, 4.5, Math.PI + 0.1, 7], [21, 11, 5, 4.5, Math.PI + 0.3, 8], [-26, -2, 5, 4.5, Math.PI / 2, 9], [-24, -22, 5, 4.5, 0.6, 10], [-22, 22, 5, 4.5, Math.PI - 0.6, 11], [5, 26, 5, 4.5, Math.PI, 12], [6, -27, 5, 4.5, 0, 13], [30, -24, 5, 4.5, -0.6, 14], [30, 24, 5, 4.5, Math.PI + 0.6, 15]];
  const cottages = C.map(c => cottage(...c));
  const oak = new THREE.Group(); oak.position.set(4, ground(4, 3) - 0.1, 3); add(oak);
  oak.add(cyl(0.45, 0.7, 3.4, M('#5a3e28', { rough: 0.95 }), 0, 0, 0)); for (let i = 0; i < 4; i++) { const bg = new THREE.CylinderGeometry(0.12, 0.25, 2.2, 8); bg.translate(0, 1.1, 0); const b = mesh(bg, M('#5a3e28'), 0, 3.0, 0); b.rotation.set(0.6 * Math.cos(i * 1.6), 0, 0.6 * Math.sin(i * 1.6)); oak.add(b); }
  const leafM = new THREE.MeshStandardMaterial({ color: '#4a7a32', roughness: 0.85, flatShading: false });
  const blob = (rad, seed) => { const g = new THREE.IcosahedronGeometry(rad, 2); const p = g.attributes.position; const rr = rng(seed); for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.82 + 0.3 * vnoise(v.x * 1.3 + seed, v.y * 1.3 + v.z)); p.setXYZ(i, v.x, v.y * 0.85, v.z); } g.computeVertexNormals(); return g; };
  for (let i = 0; i < 7; i++) { const a = i * 0.9, rr = i ? 1.8 : 0; const c = mesh(blob(1.9 + (i % 3) * 0.3, 20 + i), leafM, Math.cos(a) * rr, 4.6 + (i % 2) * 0.8, Math.sin(a) * rr); c.userData.ink = false; oak.add(c); }
  reg(oak, 'drop');
  const well = new THREE.Group(); well.position.set(12, ground(12, -3) - 0.05, -3); add(well); well.add(cyl(1.0, 1.05, 0.9, M(brick(870, { base: '#9a948a', mortar: '#4a463e', rows: 4, cols: 10 })), 0, 0, 0, { seg: 24 }));
  for (const s of [-1, 1]) well.add(boxB(0.14, 2.0, 0.14, M('#5a3a22'), s * 0.85, 0.8, 0)); well.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.9, 10), M('#6a4a2a'), 0, 2.45, 0, { rot: [0, 0, Math.PI / 2] }));
  const wr = new THREE.Shape(); wr.moveTo(-1.3, 0); wr.lineTo(0, 0.9); wr.lineTo(1.3, 0); const wrg = new THREE.ExtrudeGeometry(wr, { depth: 1.4, bevelEnabled: false }); wrg.translate(0, 0, -0.7); well.add(mesh(wrg, M(thatchT), 0, 2.7, 0)); well.add(cyl(0.18, 0.15, 0.3, M('#8a6a3a'), 0.1, 1.6, 0)); reg(well, 'drop');
  // the bakery table with 40 loaves (the hero packs them)
  const breadM = M('#c8843e', { rough: 0.6 }); const loafG = new THREE.SphereGeometry(0.18, 14, 10); loafG.scale(1.6, 0.75, 0.9);
  const table = new THREE.Group(); table.position.set(-2.5, 0, -9.2); add(table); table.add(boxB(2.4, 0.08, 1.0, M(planks(880, { base: '#9a6a3a', n: 4 })), 0, 0.85, 0)); for (const [x, z] of [[-1.1, -0.4], [1.1, -0.4], [-1.1, 0.4], [1.1, 0.4]]) table.add(boxB(0.09, 0.85, 0.09, M('#5a3a22'), x, 0, z));
  const loaves = new THREE.InstancedMesh(loafG, breadM, 40); { const mm = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < 40; i++) { const row = Math.floor(i / 8), col = i % 8; q.setFromEuler(new THREE.Euler(0, (r() - 0.5) * 0.5, 0)); mm.compose(new THREE.Vector3(-0.95 + col * 0.27, 0.98 + (row % 2) * 0.12 + Math.floor(row / 2) * 0.13, -0.3 + (row % 2) * 0.22), q, new THREE.Vector3(1, 1, 1)); loaves.setMatrixAt(i, mm); } } loaves.castShadow = true; table.add(loaves); reg(table, 'drop');
  // the neighbor's picket fence and the village gate with its sign
  const fenceM = M('#e8e0d0', { rough: 0.7 });
  for (let i = 0; i < 14; i++) { const x = 18 + i * 0.5; const p = boxB(0.1, 1.0, 0.04, fenceM, x, ground(x, 6.3), 6.3); add(p); reg(p, 'drop'); } { const rail = boxB(7, 0.08, 0.05, fenceM, 21.25, 0.65, 6.3); add(rail); reg(rail, 'drop', 21); }
  const gate = new THREE.Group(); gate.position.set(36, 0, ROADZ(36)); add(gate); for (const s of [-1, 1]) gate.add(boxB(0.25, 3.4, 0.25, M('#5a3a22'), 0, 0, s * 2.4)); gate.add(boxB(0.3, 0.3, 5.4, M('#5a3a22'), 0, 3.3, 0));
  gate.add(box(0.1, 0.9, 3.2, M(signTex('THE WORLD HAS NO END', { w: 1024, h: 200, bg: '#efe2c0', fg: '#4a2e1c', seed: 4, font: 'bold 70px DejaVu Serif' })), 0, 2.75, 0, { rot: [0, Math.PI / 2, 0] })); reg(gate, 'drop');
  // ---------- the wheat field (x 45..140) ----------
  // instanced plants (wheat, grass) collapse into the ground outside the band, in their own shader
  const bandPlants = im => { const prev = im.material.onBeforeCompile; im.material.onBeforeCompile = sh => { prev(sh); sh.uniforms.uVanish = U.uVanish; sh.uniforms.uAppear = U.uAppear; sh.uniforms.uGray = U.uGray;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uVanish, uAppear, uGray;').replace('#include <project_vertex>', `{ float ix = instanceMatrix[3].x; float k = max(max(smoothstep(uVanish + 3., uVanish - 3., ix), smoothstep(uAppear - 3., uAppear + 3., ix)), uGray); transformed *= max(0.001, 1. - k); }
      #include <project_vertex>`); }; return im; };
  const wheatP = []; for (let i = 0; i < 9000; i++) { const x = 45 + r() * 95, z = (r() - 0.5) * 90; if (Math.abs(z - ROADZ(x)) < 3.2) continue; wheatP.push([x, ground(x, z), z, 2.2 + r() * 0.8, 0.9]); }
  const wheat = bandPlants(grassField(wheatP, 9)); wheat.material.color = new THREE.Color('#ffd27a'); add(wheat);
  const grassP = []; for (let i = 0; i < 16000; i++) { const x = -32 + r() * 500, z = ROADZ(x) + (r() - 0.5) * 34; const rz = Math.abs(z - ROADZ(x)); if (rz < 2.0 || (x > 44 && x < 141 && rz > 3) || (Math.abs(x - RIVER) < 10) || (Math.abs(x - 8) < 17 && Math.abs(z) < 15)) continue; if (r() > fbm(x / 6, z / 6, 3) * 1.6 - 0.2) continue; grassP.push([x, ground(x, z), z, 0.9 + r() * 0.7, fbm(x / 20 + 3, z / 20, 2) - 0.45]); }
  add(bandPlants(grassField(grassP, 3)));
  const scare = new THREE.Group(); scare.position.set(82, ground(82, 9), 9); add(scare); scare.add(cyl(0.06, 0.07, 2.2, M('#6a4a2a'), 0, 0, 0)); scare.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 8), M('#6a4a2a'), 0, 1.75, 0, { rot: [0, 0, Math.PI / 2] }));
  scare.add(boxB(0.7, 0.8, 0.35, M('#a83a2a'), 0, 1.2, 0)); scare.add(sph(0.26, M('#d8c08a'), 0, 2.3, 0)); scare.add(cyl(0.1, 0.42, 0.25, M('#c8a84a'), 0, 2.45, 0)); reg(scare, 'grow');
  const bales = []; for (let i = 0; i < 6; i++) { const x = 60 + i * 13, z = (i % 2 ? -1 : 1) * (8 + r() * 10); const b = cyl(0.75, 0.75, 1.3, M(thatchT, { rough: 0.95 }), x, ground(x, z), z, { rot: [0, 0, Math.PI / 2] }); b.position.y += 0.75 - 0.65; add(b); reg(b, 'grow'); bales.push(b); }
  for (let i = 0; i < 40; i++) { const x = 46 + i * 2.4; for (const s of [-1, 1]) { const z = ROADZ(x) + s * 3.0; const p = boxB(0.12, 1.1, 0.12, M('#7a5a3a'), x, ground(x, z), z, { rot: [0, 0, (r() - 0.5) * 0.08] }); add(p); reg(p, 'grow'); } }
  // ---------- the forest (x 145..235): round-crowned trees, unique shapes ----------
  const treeGs = [0, 1, 2, 3].map(i => { const parts = []; const tr = new THREE.CylinderGeometry(0.22, 0.38, 3.2, 8); tr.translate(0, 1.6, 0); const tc = new Float32Array(tr.attributes.position.count * 3); for (let k = 0; k < tc.length; k += 3) tc.set([0.26, 0.16, 0.09], k); tr.setAttribute('color', new THREE.BufferAttribute(tc, 3)); parts.push(tr);
    for (let k = 0; k < 5; k++) { const a = k * 1.3 + i, rr = k ? 1.1 : 0; const b = blob(1.6 + ((k + i) % 3) * 0.35, 40 + i * 10 + k); b.translate(Math.cos(a) * rr, 4.0 + (k % 2) * 0.9 + (k ? 0 : 0.6), Math.sin(a) * rr); const bc = new Float32Array(b.attributes.position.count * 3); for (let q = 0; q < bc.length; q += 3) { const y = b.attributes.position.getY(q / 3); const sh = 0.75 + 0.12 * (y - 4); bc.set([0.28 * sh, 0.5 * sh, 0.2 * sh], q); } b.setAttribute('color', new THREE.BufferAttribute(bc, 3)); parts.push(b); }
    parts.forEach(p => { if (p.attributes.uv) p.deleteAttribute('uv'); }); return mergeGeometriesSafe(parts); });
  const treeM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const trees = []; for (let i = 0; i < 520; i++) { const x = 146 + r() * 88, z = (r() - 0.5) * 140; if (Math.abs(z - ROADZ(x)) < 4.5) continue; const t = new THREE.Mesh(treeGs[i % 4], treeM); t.position.set(x, ground(x, z) - 0.1, z); const s = 0.85 + r() * 0.6; t.scale.set(s, s * (0.9 + r() * 0.3), s); t.rotation.y = r() * 6.28; t.castShadow = t.receiveShadow = true; t.userData.ink = false; add(t); reg(t, 'grow'); trees.push(t); }
  // ---------- the river (x = 250) and the bridge that assembles itself plank by plank ----------
  const water = add(mesh(new THREE.PlaneGeometry(11, 600, 8, 200), riverMaterial(null), RIVER, -1.4, 0, { rot: [-Math.PI / 2, 0, 0], cast: false })); water.userData.ink = false; reg(water, 'drop', RIVER);
  const bridge = new THREE.Group(); add(bridge); const plankM = M(planks(900, { base: '#a8794a', n: 10, nails: true }), { rough: 0.8 }); const bPlanks = [];
  for (let i = 0; i < 52; i++) { const x = RIVER - 7.6 + i * 0.3; const p = boxB(0.28, 0.09, 2.4, plankM, x, -0.05 + 0.04 * Math.sin(i * 0.4), ROADZ(x), { rot: [0, (r() - 0.5) * 0.03, 0] }); bridge.add(p); bPlanks.push({ m: p, x, p0: p.position.clone(), r0: p.rotation.clone(), seed: r() }); }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = RIVER - 7.5 + i * 2.5; const post = boxB(0.16, 2.6, 0.16, M('#6a4a2a'), x, -2.0, ROADZ(x) + s * 1.25); bridge.add(post); bPlanks.push({ m: post, x, p0: post.position.clone(), r0: post.rotation.clone(), seed: r() }); }
  // ---------- hills (x 270..380) dressing: rocks and bushes ----------
  const rocks = []; const rockG = new THREE.IcosahedronGeometry(1, 1); { const p = rockG.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.8 + 0.4 * vnoise(v.x * 2, v.y * 2 + v.z)); p.setXYZ(i, v.x, v.y * 0.7, v.z); } rockG.computeVertexNormals(); }
  const rockM = new THREE.MeshStandardMaterial({ color: '#8a8478', roughness: 0.95 });
  for (let i = 0; i < 160; i++) { const x = 265 + r() * 200, z = (r() - 0.5) * 90; if (Math.abs(z - ROADZ(x)) < 3) continue; const s = 0.3 + Math.pow(r(), 2) * 2.2; const k = mesh(rockG, rockM, x, ground(x, z) + s * 0.2, z); k.scale.set(s * (0.8 + r() * 0.5), s * (0.6 + r() * 0.5), s); k.rotation.set(r() * 3, r() * 3, r() * 3); k.userData.ink = false; add(k); reg(k, 'grow'); rocks.push(k); }
  // the rock he sits on, by the road on the plain
  const seat = mesh(rockG, rockM, 431, ground(431, ROADZ(431) + 2.4) + 0.15, ROADZ(431) + 2.4); seat.scale.set(1.1, 0.75, 0.9); seat.userData.ink = false; add(seat); reg(seat, 'grow');
  // ---------- the mountain (x ~ 540): big rock chunks that snap into place one by one ----------
  const mChunks = []; const MX = 548, MR = 70, MH = 78;
  const mh = (rr, th) => { const t = Math.max(0, 1 - rr / MR); return MH * Math.pow(t, 1.35) * (0.82 + 0.3 * fbm(Math.cos(th) * 2 + rr / 14, Math.sin(th) * 2 + 3, 4)) + 3 * fbm(rr / 5, th * 4, 2); };
  const mcol = (h, slope) => h > MH * 0.62 - 6 * slope ? [0.95, 0.96, 1] : h > MH * 0.42 ? [0.46, 0.42, 0.42] : [0.38, 0.34, 0.3];
  const RB = [0, 0.22, 0.42, 0.62, 0.82, 1.0], SECT = 9; let order = 0;
  for (let b = RB.length - 2; b >= 0; b--) for (let sct = 0; sct < SECT; sct++) {       // outer rings first, the peak last
    const r0 = RB[b] * MR, r1 = RB[b + 1] * MR, a0 = sct / SECT * Math.PI * 2, a1 = (sct + 1) / SECT * Math.PI * 2; const NR = 8, NA = 10; const P = [], Cc = [], I = [];
    for (let i2 = 0; i2 <= NR; i2++) for (let k = 0; k <= NA; k++) { const rr = r0 + (r1 - r0) * i2 / NR, th = a0 + (a1 - a0) * k / NA; const h = mh(rr, th); P.push(Math.cos(th) * rr, h, Math.sin(th) * rr); const sl = Math.min(1, (mh(rr + 1, th) - h) * -0.5); Cc.push(...mcol(h, sl).map(v => v * (0.85 + 0.3 * vnoise(rr * 0.4, th * 6)))); }
    for (let i2 = 0; i2 < NR; i2++) for (let k = 0; k < NA; k++) { const a = i2 * (NA + 1) + k, bb = a + 1, c = a + NA + 1, d = c + 1; I.push(a, bb, c, bb, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide })); m.position.set(MX, 0, 0); m.castShadow = m.receiveShadow = true; m.userData.ink = false; add(m);
    mChunks.push({ m, p0: m.position.clone(), r0: m.rotation.clone(), order: order++ }); }
  // ---------- dust: soft puffs that drift up where the world falls apart ----------
  const dustT = canvasTex('dust', 128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(230,226,218,0.7)'); g.addColorStop(1, 'rgba(230,226,218,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }, { repeat: [1, 1] });
  const dust = []; for (let i = 0; i < 90; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustT, transparent: true, depthWrite: false })); sp.userData = { fx: true, a: r(), b: r(), c: r() }; sp.visible = false; add(sp); dust.push(sp); }
  // ---------- the theater (the explanation): a stage in its own hall at (0, 0, -900) ----------
  const T0 = new THREE.Vector3(0, 0, -900); const theater = new THREE.Group(); theater.position.copy(T0); add(theater);
  theater.add(tbox(30, 0.2, 30, planks(950, { base: '#5a3a26', n: 30 }), 1 / 1.2, 0, -0.2, 0, { rough: 0.7 }));
  theater.add(tbox(16, 1.1, 8, planks(951, { base: '#9a6a3e', n: 16 }), 1 / 1.0, 0, 0, -4, { rough: 0.55 }));                                     // the stage
  for (const s of [-1, 1]) theater.add(boxB(1.2, 9, 1.2, M(painted(952, '#7a2030', { grimeAmt: 0.2 })), s * 8.6, 0, 0.2));                               // proscenium
  theater.add(boxB(18.4, 1.6, 1.2, M(painted(953, '#7a2030', { grimeAmt: 0.2 })), 0, 8, 0.2)); theater.add(boxB(16, 0.25, 0.3, M('#d8b04a', { metal: 0.6, rough: 0.35 }), 0, 7.9, 0.85));
  const curtM = M('#a8202e', { rough: 0.85, side: THREE.DoubleSide }); for (const s of [-1, 1]) { const cg = new THREE.PlaneGeometry(2.6, 7.8, 24, 1); const p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 5) * 0.18); cg.computeVertexNormals(); theater.add(mesh(cg, curtM, s * 6.8, 4.0, -0.1)); }
  theater.add(tbox(30, 12, 0.4, painted(954, '#2a2026'), 1 / 3, 0, 0, -12)); for (const s of [-1, 1]) theater.add(tbox(0.4, 12, 30, painted(955, '#3a2a2e'), 1 / 3, s * 15, 0, 0)); theater.add(tbox(30, 0.4, 30, painted(956, '#1a1418'), 1 / 3, 0, 12, 0));
  for (let row = 0; row < 5; row++) for (let i = 0; i < 9; i++) { const x = -7 + i * 1.75, z = 4 + row * 1.6; theater.add(boxB(1.3, 0.5, 0.8, M('#8a2030', { rough: 0.8 }), x, 0, z)); theater.add(boxB(1.3, 0.9, 0.15, M('#8a2030'), x, 0.5, z + 0.35)); }
  // painted scenery flats (canvas on wooden frames): a tree, a hill with a cottage, a mountain; crew carry them on and off
  function flat(name, draw) { const t = canvasTex('flat_' + name, 512, 512, draw, { repeat: [1, 1] }); const g = new THREE.Group(); g.add(boxB(3.2, 3.6, 0.08, M(t, { rough: 0.9 }), 0, 0, 0)); g.add(boxB(3.2, 3.6, 0.06, M('#8a6a42'), 0, 0, -0.08)); g.add(box(0.1, 1.4, 0.1, M('#6a4a2a'), 0, 0.7, -0.6, { rot: [0.6, 0, 0] })); theater.add(g); return g; }
  const flatTree = flat('tree', (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#6a4a2a'; c.fillRect(w * 0.45, w * 0.5, w * 0.1, w * 0.5); c.fillStyle = '#4a8a3a'; for (const [x, y, rr] of [[0.5, 0.35, 0.28], [0.32, 0.45, 0.2], [0.68, 0.45, 0.2]]) { c.beginPath(); c.arc(x * w, y * w, rr * w, 0, 7); c.fill(); } c.strokeStyle = '#2a1c14'; c.lineWidth = 8; c.strokeRect(0, 0, w, w); });
  const flatHill = flat('hill', (c, w) => { c.fillStyle = '#9ac8f0'; c.fillRect(0, 0, w, w); c.fillStyle = '#5a9a3a'; c.beginPath(); c.moveTo(0, w); c.quadraticCurveTo(w * 0.5, w * 0.3, w, w); c.fill(); c.fillStyle = '#f0e0c0'; c.fillRect(w * 0.42, w * 0.55, w * 0.16, w * 0.12); c.fillStyle = '#b8924a'; c.beginPath(); c.moveTo(w * 0.4, w * 0.56); c.lineTo(w * 0.5, w * 0.46); c.lineTo(w * 0.6, w * 0.56); c.fill(); c.strokeStyle = '#2a1c14'; c.lineWidth = 8; c.strokeRect(0, 0, w, w); });
  const flatMount = flat('mount', (c, w) => { c.fillStyle = '#f8c890'; c.fillRect(0, 0, w, w); c.fillStyle = '#8a8090'; c.beginPath(); c.moveTo(0, w); c.lineTo(w * 0.5, w * 0.15); c.lineTo(w, w); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w * 0.38, w * 0.36); c.lineTo(w * 0.5, w * 0.15); c.lineTo(w * 0.62, w * 0.36); c.fill(); c.strokeStyle = '#2a1c14'; c.lineWidth = 8; c.strokeRect(0, 0, w, w); });
  const flats = { tree: flatTree, hill: flatHill, mount: flatMount };
  const spot = new THREE.SpotLight('#fff0d0', 300, 34, 0.5, 0.5, 1.6); spot.position.set(T0.x, 10, T0.z + 9); spot.target.position.set(T0.x, 1, T0.z - 4); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); add(spot, spot.target); spot.visible = false;
  const stageGlow = new THREE.PointLight('#ffd8a0', 90, 22, 1.6); stageGlow.position.set(T0.x, 6, T0.z - 1); add(stageGlow); stageGlow.visible = false;
  // ---------- shadow camera follows the shot ----------
  function aimSun(target, size) { sun.target.position.set(...target); sun.position.copy(sun.target.position).add(state.sunDir.clone().multiplyScalar(260)); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 20, far: 700 }); sun.shadow.camera.updateProjectionMatrix(); disc.position.copy(state.sunDir.clone().multiplyScalar(650)).add(new THREE.Vector3(target[0], 0, target[2])); }
  const E = { outBack: t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, inQuad: t => t * t };
  const cl = x => Math.max(0, Math.min(1, x));
  const world = { scene: S, sun, state, setTime, aimSun, ground, ROADZ, RIVER, items, cottages, trees, rocks, mChunks, bPlanks, flats, theater, T0, spot, stageGlow, loaves, table, practicals: [],
    get sunDir() { return state.sunDir; },
    groundAt(x, z) { if (U.uGray.value > 0.5 || x < U.uVanish.value - 2 || x > U.uAppear.value + 2) return -0.05; if (Math.abs(x - RIVER) < 7.7 && Math.abs(z - ROADZ(x)) < 1.3) return 0.04; if (Math.abs(z - T0.z) < 30 && Math.abs(x - T0.x) < 30) return (Math.abs(x - T0.x) < 8 && z - T0.z < 0 && z - T0.z > -8) ? 1.1 : 0; return ground(x, z); },
    // the band of existing world: vanish (behind, falls apart) .. appear (ahead, assembles); edge: the gone side drops away
    reset() { U.uVanish.value = -1e4; U.uAppear.value = 1e4; U.uEdge.value = 0; U.uGray.value = 0; dust.forEach(d => (d.visible = false)); spot.visible = false; stageGlow.visible = false; Object.values(flats).forEach(f => (f.visible = false)); loaves.count = 40; },
    band(vanish, appear, edge = 0, gray = 0) { U.uVanish.value = vanish; U.uAppear.value = appear; U.uEdge.value = edge; U.uGray.value = gray; water.visible = !gray && RIVER > vanish && RIVER < appear;
      for (const it of items) { const o = it.o; const g = cl((vanish - it.x) / 5 + 0.5 - it.seed * 0.6), u = cl((it.x - appear) / 5 + 0.5 - it.seed * 0.6);
        o.visible = g < 1 && u < 1 && !gray; o.position.copy(it.p0); o.rotation.copy(it.r0); o.scale.copy(it.s0);
        if (!o.visible) continue;
        if (u > 0) { const k = 1 - u; const e = E.outBack(k); if (it.kind === 'grow') { o.scale.multiplyScalar(Math.max(0.001, e)); } else { o.position.y += (1 - e) * 6; o.rotation.z += (1 - k) * 0.4; o.scale.multiplyScalar(Math.max(0.001, Math.min(1, k * 1.4))); } }
        if (g > 0) { o.scale.multiplyScalar(Math.max(0.001, 1 - E.inQuad(g))); o.position.y -= g * 0.8; o.rotation.x += g * 0.3 * (it.seed - 0.5); } } },
    // the bridge: planks fly in from above, staggered from the near bank (k 0..1 = how far assembly has got)
    bridgeBuild(k) { for (const b of bPlanks) { const t = cl((k * 1.3 - (b.x - (RIVER - 7.6)) / 15.6 - b.seed * 0.04) / 0.26); const e = t <= 0 ? 0 : E.outBack(t);
        b.m.visible = t > 0; b.m.position.copy(b.p0); b.m.rotation.copy(b.r0); if (t < 1) { b.m.position.y += (1 - e) * 5 + Math.sin(b.seed * 9) * (1 - t) * 0.5; b.m.position.z += (1 - t) * (b.seed - 0.5) * 6; b.m.rotation.x += (1 - t) * (b.seed - 0.5) * 4; b.m.rotation.z += (1 - t) * 2; } } },
    // the mountain: chunks drop in from the sky one after another and snap into place (k 0..1)
    mountainBuild(k) { for (const c of mChunks) { const t = cl((k * 1.3 - c.order / mChunks.length) / 0.3); c.m.visible = t > 0; c.m.position.copy(c.p0); c.m.rotation.copy(c.r0); if (t < 1) { const e = t < 0.75 ? E.inQuad(t / 0.75) : 1; c.m.position.y += (1 - e) * 90; c.m.rotation.y += (1 - t) * 3; if (t >= 0.75) c.m.position.y += Math.sin((t - 0.75) / 0.25 * Math.PI) * 1.5; } } },
    dust(x0, x1, zc, t, n = 90) { dust.forEach((d, i) => { if (i >= n) { d.visible = false; return; } const { a, b, c } = d.userData; const life = 5, tt = ((t + a * life) % life) / life; d.visible = true; d.position.set(x0 + (x1 - x0) * b + tt * 2.5, 0.3 + tt * 4 * (0.5 + c), zc + (c - 0.5) * 40); d.scale.setScalar(0.8 + tt * 2.2); d.material.opacity = Math.sin(tt * Math.PI) * 0.32; }); },
    apply(st, f) { state.stage = !!st.stage; if (st.time) setTime(st.time); const b = st.band || [-1e4, 1e4, 0, 0]; this.band(b[0], b[1], b[2] || 0, b[3] || 0);
      this.bridgeBuild(st.bridge ?? 1); this.mountainBuild(st.mountain ?? ((b[1] > 480 && !(b[3])) ? 1 : 0)); if (st.dust) this.dust(st.dust[0], st.dust[1], st.dust[2], f / 30, st.dust[3]);
      if (st.stage) this.stage(true); if (st.flats) for (const [k, v] of Object.entries(st.flats)) { const fl = flats[k]; fl.visible = !!v; if (v) { fl.position.set(v[0] - T0.x, v[1], v[2] - T0.z); fl.rotation.set(0, v[3] || 0, v[4] || 0); } }
      if (st.loaves !== undefined) loaves.count = st.loaves; if (st.fog) { S.fog.near = st.fog[0]; S.fog.far = st.fog[1]; } },
    stage(on, f) { spot.visible = on; stageGlow.visible = on; },
    update(t) { uTime.value = t; },
  };
  setTime('morning'); world.reset(); world.bridgeBuild(1); world.mountainBuild(1);
  return world;
}
function mergeGeometriesSafe(parts) { // merge non-indexed copies (vertex colors + normals) without the addons import
  const nonIdx = parts.map(g => (g.index ? g.toNonIndexed() : g)); let n = 0; nonIdx.forEach(g => (n += g.attributes.position.count));
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Cc = new Float32Array(n * 3); let o = 0;
  nonIdx.forEach(g => { g.computeVertexNormals(); P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); if (g.attributes.color) Cc.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; });
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(Cc, 3)); return out;
}
