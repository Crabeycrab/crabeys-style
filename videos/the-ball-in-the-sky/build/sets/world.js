// The world of "The Ball in the Sky" (one map, metres). A typhoon coast city: the 500 m tower stands on its plaza at the
// origin; city blocks (60 m, 20 m streets) spread over the plain, the harbour and the open sea lie east (x > 700), green
// mountains rise west and north. A playground park sits south-east of the plaza, the rival's concrete tower site south-west,
// the engineers' site office on the plaza's north-east corner. Inside the tower's top: the 90th-floor office and the damper
// hall with the 660-ton gold ball (see interiors.js). The tower can sway (outside view) or the world can sway around it
// (inside view), and the ball swings against it.
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph, tbox, signTex } from '../lib/build.js';
import { canvasTex, rng, painted, planks, brick } from '../lib/paint.js';
import { uTime } from './nature.js';
import { facadeMaterial, FU } from './facade.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildInteriors } from './interiors.js';

function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v; }
function fbm(x, y, o = 5) { let a = 0, f = 1, w = 0.5; for (let i = 0; i < o; i++) { a += w * vnoise(x * f, y * f); f *= 2.03; w *= 0.5; } return a; }
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const COAST = 700;
export const PARK = { x0: 130, x1: 270, z0: 130, z1: 270 }, RIVAL = { x0: -270, x1: -130, z0: 130, z1: 270 };
export const SWING = new THREE.Vector3(186, 0, 172);           // the swing set's centre in the park
export const CABIN = new THREE.Vector3(92, 0, -96);            // the engineers' site office
// the land: flat city, rising into forested mountains west/north and dropping to the sea east
export function ground(x, z) {
  const m = ss(1600, 3200, Math.max(-x, Math.abs(z) * 0.9)); let h = m * (520 * fbm(x / 1400 + 3, z / 1400, 5) + 140 * fbm(x / 300, z / 300, 3) - 60);
  h += 2.5 * ss(900, 1500, Math.max(-x, Math.abs(z))) * fbm(x / 120, z / 120, 2);
  if (x > COAST) h = -6 - ss(COAST, COAST + 400, x) * 20; return h;
}
// tower plan: a rounded square that steps in at three sky gardens; band = the glass floors at the top we can see into
export const BAND = [396, 448];
export function towerHS(y) { if (y < 118) return 30; if (y < 124) return 30 - 4 * ss(118, 124, y); if (y < 256) return 26; if (y < 262) return 26 - 4 * ss(256, 262, y); if (y < 392) return 22; if (y < 396) return 22 - 3.5 * ss(392, 396, y); return 18.5; }
const SE = 5; // superellipse exponent: a square with soft corners
export function profile(hs, n = 96) { const P = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); P.push([hs * Math.sign(c) * Math.pow(Math.abs(c), 2 / SE), hs * Math.sign(s) * Math.pow(Math.abs(s), 2 / SE)]); } return P; }
export function loft(ys, n = 96, hsF = towerHS) { // a closed tube through rings at heights ys; uv = (metres around, metres up)
  const P = [], UV = [], I = []; for (const y of ys) { const pr = profile(hsF(y), n); let acc = 0; for (let i = 0; i <= n; i++) { const p = pr[i % n]; if (i) { const q = pr[i - 1]; acc += Math.hypot(p[0] - q[0], p[1] - q[1]); } P.push(p[0], y, p[1]); UV.push(acc, y); } }
  for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
function capShape(hs, n = 96) { const sh = new THREE.Shape(); profile(hs, n).forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z))); return sh; }
export function slab(hs, th, mat, y) { const g = new THREE.ExtrudeGeometry(capShape(hs), { depth: th, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return mesh(g, mat, 0, y, 0); }

function groundMaterial() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92 });
  m.onBeforeCompile = sh => { sh.uniforms.uNight = FU.uNight; sh.uniforms.uWet = WET;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; uniform float uNight, uWet;
      float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y); }
      float fbm3(vec2 p){ float a=0., w=.5; for(int i=0;i<4;i++){ a+=w*vn(p); p=p*2.03+17.1; w*=.5; } return a; }
      float isRoad; float wetK;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 p = vWP; float fine = vn(p.xz*2.3)*.5 + vn(p.xz*9.)*.5;
        vec3 grass = mix(vec3(.24,.42,.16), vec3(.4,.55,.2), fbm3(p.xz/40.)) * (.82 + .3*fine);
        vec3 forest = mix(vec3(.12,.26,.1), vec3(.2,.34,.14), fbm3(p.xz/90.)) * (.8 + .4*fbm3(p.xz/12.));
        vec3 rock = vec3(.42,.4,.38) * (.8 + .4*fbm3(p.xz/30.));
        float hill = smoothstep(1.5, 25., p.y); vec3 c = mix(grass, forest, smoothstep(.2, .6, hill)); c = mix(c, rock, smoothstep(300., 520., p.y) * .7);
        float city = 1. - smoothstep(1300., 1700., max(-p.x, abs(p.z)*.9));
        vec2 l = mod(p.xz + 40., 80.) - 40.; float road = smoothstep(29.6, 30.4, max(abs(l.x), abs(l.y)));
        float plaza = 1. - step(110., max(abs(p.x), abs(p.z)));
        float park = step(130., p.x) * step(p.x, 270.) * step(130., p.z) * step(p.z, 270.);
        float rival = step(-270., p.x) * step(p.x, -130.) * step(130., p.z) * step(p.z, 270.);
        vec3 pave = vec3(.62,.6,.57) * (.86 + .22*fine); vec2 tl = fract(p.xz/1.2); pave *= 1. - .18*(1.-smoothstep(.0,.04,min(min(tl.x,1.-tl.x),min(tl.y,1.-tl.y))));
        vec3 asphalt = vec3(.2,.21,.23) * (.85 + .3*fine);
        float lane = step(abs(abs(l.x) - 40.), .12) + step(abs(abs(l.y) - 40.), .12); float dash = step(.5, fract((p.x+p.z)/6.));
        vec3 rd = mix(asphalt, vec3(.85,.8,.55), min(1., lane) * dash * road);
        vec3 side = vec3(.55,.54,.52) * (.85 + .25*fine);
        vec3 blockC = mix(side, rd, road); blockC = mix(blockC, pave, plaza);
        vec3 gr2 = mix(vec3(.3,.52,.2), vec3(.44,.62,.24), fbm3(p.xz/8.)) * (.85 + .3*fine); blockC = mix(blockC, gr2, park);
        vec3 dirt = mix(vec3(.46,.38,.3), vec3(.56,.48,.38), fbm3(p.xz/5.)) * (.8 + .35*fine); blockC = mix(blockC, dirt, rival);
        float sand = smoothstep(${COAST - 40}., ${COAST - 5}., p.x); blockC = mix(blockC, vec3(.66,.6,.5)*(.85+.25*fine), sand*(1.-city*0.));
        c = mix(c, blockC, city * (1. - hill));
        isRoad = road * city * (1. - plaza) * (1. - park) * (1. - rival); wetK = uWet;
        c *= 1. - uWet * .35; diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, mix(.25, .08, isRoad), wetK);');
  };
  return m;
}
const WET = { value: 0 };
function oceanMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#1f5a7a', roughness: 0.08, metalness: 0.1 });
  m.onBeforeCompile = sh => { sh.uniforms.uTime = uTime; sh.uniforms.uStorm = STORM;
    const N = `float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y); }
      float wv(vec2 p, float t, float s){ float a = 0.; a += sin(p.x*.031 + p.y*.012 + t*.9) * 1.1; a += sin(p.x*.06 - p.y*.045 + t*1.3) * .6; a += (vn(p*.08 + t*.15) - .5) * 1.4; a += (vn(p*.35 - t*.4) - .5) * .5; return a * (1. + s*2.2); }`;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime, uStorm; varying vec3 vWP;\n' + N)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 wp = (modelMatrix*vec4(position,1.)).xyz; float e = 1.5; float h0 = wv(wp.xz, uTime, uStorm);
        transformed.z += h0; vWP = wp; vWP.y = h0; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime, uStorm; varying vec3 vWP;\n' + N)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float foam = smoothstep(.9, 1.6, vWP.y / (1. + uStorm*2.2) + (vn(vWP.xz*.6 + uTime*.3) - .5) * .8) * (.5 + uStorm*.8);
        float shore = smoothstep(${COAST + 60}., ${COAST}., vWP.x); foam = max(foam, shore * smoothstep(.4, .7, vn(vWP.xz*.25 + uTime*.5)));
        vec3 deep = mix(vec3(.06,.25,.36), vec3(.1,.14,.18), uStorm), sh2 = mix(vec3(.16,.44,.5), vec3(.2,.26,.28), uStorm);
        diffuseColor.rgb = mix(mix(deep, sh2, shore), vec3(.92,.95,.97), foam); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float e = .8; vec2 q = vWP.xz; float h0 = wv(q, uTime, uStorm), hx = wv(q + vec2(e,0.), uTime, uStorm), hz = wv(q + vec2(0.,e), uTime, uStorm);
        float r1 = vn(q*1.7 + uTime*.8), r2 = vn(q*1.7 + vec2(.3,0.) + uTime*.8), r3 = vn(q*1.7 + vec2(0.,.3) + uTime*.8);
        normal = normalize((viewMatrix*vec4(normalize(vec3(-(hx-h0)/e - (r2-r1)*.8, 1., -(hz-h0)/e - (r3-r1)*.8)), 0.)).xyz); }`);
  };
  return m;
}
const STORM = { value: 0 };

export function buildWorld() {
  const S = new THREE.Scene(); const r = rng(9090);
  const outside = new THREE.Group(); S.add(outside);   // everything outside the tower (sways around it in inside views)
  const towerG = new THREE.Group(); S.add(towerG);     // the tower and its interiors (sways in outside views)
  const add = (...o) => { o.forEach(x => outside.add(x)); return o[0]; };
  // ---------- skies ----------
  function sky(name, stops, glow, glowCol, o = {}) { const t = canvasTex('skyB_' + name, 1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([of, col]) => g.addColorStop(of, col)); c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (o.stars) { const rr = rng(5); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(255,255,255,${0.3 + rr() * 0.7})`; c.fillRect(rr() * w, rr() * h * 0.45, 1 + rr() * 1.5, 1 + rr() * 1.5); } }
      if (o.storm) { const rr = rng(8); for (let i = 0; i < 260; i++) { const x = rr() * w, y = h * (0.05 + rr() * 0.42), rad = 30 + rr() * 90; const gg = c.createRadialGradient(x, y, 2, x, y, rad); const k = rr(); gg.addColorStop(0, `rgba(${40 + k * 40},${46 + k * 40},${60 + k * 40},0.5)`); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); } }
      if (glow) { const u = (0.5 + Math.atan2(glow.x, glow.z) / (2 * Math.PI)) % 1, sy = h * (0.5 - Math.asin(glow.y) / Math.PI);
        for (const dx of [-w, 0, w]) { const gl = c.createRadialGradient(u * w + dx, sy, 2, u * w + dx, sy, w * 0.22); gl.addColorStop(0, glowCol[0]); gl.addColorStop(0.1, glowCol[1]); gl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, h); } } }, { repeat: [1, 1] });
    t.mapping = THREE.EquirectangularReflectionMapping; return t; }
  const TIMES = {
    day: { dir: new THREE.Vector3(-0.45, 0.62, 0.64).normalize(), col: '#fff6e6', int: 4.0, hemi: ['#a4c8ff', '#6a6a5e', 0.85], fog: '#cfe0f0', fogR: [900, 5200], stops: [[0, '#2766d0'], [0.4, '#86baf0'], [0.5, '#d8ecfa'], [1, '#6a7078']], glow: ['rgba(255,255,240,1)', 'rgba(255,250,220,0.5)'], night: 0 },
    afternoon: { dir: new THREE.Vector3(-0.62, 0.36, 0.7).normalize(), col: '#ffd8a0', int: 3.6, hemi: ['#a8bce8', '#6a5a48', 0.8], fog: '#e6d8c6', fogR: [700, 4400], stops: [[0, '#3567c4'], [0.42, '#9ebfe8'], [0.5, '#f6dcbc'], [1, '#6a6a72']], glow: ['rgba(255,245,220,1)', 'rgba(255,215,160,0.6)'], night: 0 },
    dusk: { dir: new THREE.Vector3(-0.9, 0.08, 0.42).normalize(), col: '#ff9a50', int: 2.6, hemi: ['#b89a8a', '#4a3a3a', 0.6], envI: 0.55, fog: '#a88088', fogR: [600, 3800], stops: [[0, '#1e2350'], [0.34, '#4a3a6e'], [0.45, '#c86a5a'], [0.5, '#ff9a48'], [0.53, '#ffc880'], [1, '#2a2230']], glow: ['rgba(255,220,160,1)', 'rgba(255,140,60,0.8)'], night: 0.6 },
    night: { dir: new THREE.Vector3(0.42, 0.5, -0.75).normalize(), col: '#b8cfff', int: 1.1, hemi: ['#34406e', '#141420', 0.45], fog: '#1a2236', fogR: [500, 3600], stops: [[0, '#04071a'], [0.4, '#141e48'], [0.5, '#3a4a78'], [0.6, '#1e2448'], [1, '#100e20']], glow: ['rgba(230,240,255,1)', 'rgba(150,180,255,0.35)'], stars: true, night: 1 },
    storm: { dir: new THREE.Vector3(0.42, 0.5, -0.75).normalize(), col: '#8fa4c8', int: 0.55, hemi: ['#3a4a66', '#101218', 0.5], envI: 0.6, fog: '#1c2430', fogR: [120, 1500], stops: [[0, '#0c0f16'], [0.35, '#1c2230'], [0.48, '#323e52'], [0.52, '#2a3444'], [1, '#0c0e12']], storm: true, night: 1 },
    park: { dir: new THREE.Vector3(-0.5, 0.55, 0.67).normalize(), col: '#fff0d8', int: 3.8, hemi: ['#a8ccff', '#6a6a52', 0.85], fog: '#d8e6f0', fogR: [600, 4600], stops: [[0, '#2f70d8'], [0.42, '#90c0f0'], [0.5, '#e0f0fa'], [1, '#6a7068']], glow: ['rgba(255,255,240,1)', 'rgba(255,248,220,0.5)'], night: 0 },
  };
  for (const [k, T] of Object.entries(TIMES)) T.sky = sky(k, T.stops, T.glow ? T.dir : null, T.glow, { stars: T.stars, storm: T.storm });
  S.fog = new THREE.Fog('#cfe0f0', 900, 5200);
  const sun = new THREE.DirectionalLight('#fff6e6', 4); S.add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  const hemi = new THREE.HemisphereLight('#a4c8ff', '#6a6a5e', 0.85); S.add(hemi);
  const flashL = new THREE.DirectionalLight('#dfe8ff', 0); flashL.position.set(300, 900, -400); S.add(flashL);
  const disc = add(sph(40, new THREE.MeshBasicMaterial({ color: '#fff4d8', fog: false }), 0, 0, 0, { cast: false })); disc.userData.fx = true;
  const state = { sunDir: new THREE.Vector3(), time: 'day' };
  function setTime(name) { const T = TIMES[name]; state.time = name; state.sunDir.copy(T.dir); sun.color.set(T.col); sun.intensity = T.int; hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2];
    S.background = T.sky; S.environment = T.sky; S.environmentIntensity = T.envI ?? 1; S.fog.color.set(T.fog); S.fog.near = T.fogR[0]; S.fog.far = T.fogR[1]; FU.uNight.value = T.night;
    disc.visible = !T.storm; disc.material.color.set(name === 'night' ? '#e8eeff' : '#fff2d0').multiplyScalar(name === 'night' ? 2 : 4); disc.scale.setScalar(name === 'night' ? 0.6 : 1);
    for (const c of clouds) { c.material.color.set(T.storm ? '#3a4250' : name === 'night' ? '#4a5272' : name === 'dusk' ? '#ffc8a8' : '#ffffff'); c.material.opacity = T.storm ? 0.95 : 0.85; } }
  // clouds: soft billboards at cloud height, darker and lower in the storm
  const cloudT = canvasTex('cloudB', 512, 256, (c, w, h) => { const rr = rng(12); for (let i = 0; i < 110; i++) { const x = w * (0.1 + rr() * 0.8), y = h * (0.3 + rr() * 0.4), rad = 18 + rr() * 54; const g = c.createRadialGradient(x, y - rad * 0.3, 2, x, y, rad); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.6, 'rgba(232,234,244,0.55)'); g.addColorStop(1, 'rgba(190,196,214,0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); } }, { repeat: [1, 1] });
  const clouds = []; for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = 900 + r() * 2600; const cl = new THREE.Mesh(new THREE.PlaneGeometry(500 + r() * 600, 160 + r() * 120), new THREE.MeshBasicMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false, opacity: 0.85 }));
    cl.position.set(Math.sin(a) * d, 700 + r() * 600, Math.cos(a) * d); cl.userData = { fx: true, a, d, h: cl.position.y, sp: 0.4 + r() }; outside.add(cl); clouds.push(cl); }
  // ---------- land and sea ----------
  const N = 220, SZ = 16000; const tg = new THREE.PlaneGeometry(SZ, SZ, N, N); tg.rotateX(-Math.PI / 2); { const p = tg.attributes.position;
    // finer near the city: warp the grid toward the centre
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const k = (v) => Math.sign(v) * Math.pow(Math.abs(v) / (SZ / 2), 1.8) * (SZ / 2); x = k(x); z = k(z); p.setXYZ(i, x, ground(x, z), z); } tg.computeVertexNormals(); }
  const land = add(new THREE.Mesh(tg, groundMaterial())); land.receiveShadow = true; land.userData.ink = false; land.frustumCulled = false;
  const near = new THREE.PlaneGeometry(1400, 1400, 1, 1); near.rotateX(-Math.PI / 2); const nearG = add(new THREE.Mesh(near, land.material)); nearG.position.set(-50, 0.02, 0); nearG.receiveShadow = true; nearG.userData.ink = false;
  const sea = add(mesh(new THREE.PlaneGeometry(9000, 16000, 260, 260), oceanMaterial(), COAST + 4500, -1.2, 0, { rot: [-Math.PI / 2, 0, 0], cast: false })); sea.userData.ink = false; sea.receiveShadow = true;
  // the harbour: a sea wall promenade, piers, container cranes and moored ships
  const concrete = M(painted(9100, '#9a9892', { grimeAmt: 0.4 }), { rough: 0.9 });
  add(boxB(14, 4, 3000, concrete, COAST - 2, -3, 0)); for (let i = -14; i <= 14; i++) add(boxB(0.12, 1.1, 0.12, M('#d0d4d8', { metal: 0.6, rough: 0.4 }), COAST + 4.6, 1, i * 30));
  for (const pz of [-520, -260, 380]) { add(boxB(260, 3, 46, concrete, COAST + 130, -1.5, pz));
    for (let k = 0; k < 2; k++) { const cr = new THREE.Group(); cr.position.set(COAST + 70 + k * 90, 1.5, pz); add(cr); const cm = M('#d2452a', { rough: 0.6 }); for (const sx of [-8, 8]) for (const sz of [-10, 10]) cr.add(boxB(1.6, 46, 1.6, cm, sx, 0, sz)); cr.add(boxB(20, 3, 24, cm, 0, 44, 0)); cr.add(boxB(3, 3, 90, cm, 0, 48, 20)); cr.add(boxB(6, 5, 6, M('#e8e4da'), 0, 44, -8)); }
    for (let k = 0; k < 3; k++) { const ship = new THREE.Group(); ship.position.set(COAST + 40 + k * 80, -1, pz + (pz > 0 ? 40 : -40)); add(ship); ship.add(boxB(70, 9, 16, M(['#2c4a7a', '#7a2a2a', '#2a5a4a'][k % 3], { rough: 0.6 }), 0, -4, 0)); ship.add(boxB(12, 10, 14, M('#e8e8e2'), -26, 5, 0));
      for (let c = 0; c < 18; c++) ship.add(boxB(6, 2.5, 2.4, M(['#c84a2a', '#2a6ab0', '#e8b23a', '#3a8a5a'][(c + k) % 4], { rough: 0.7 }), -12 + (c % 6) * 6.5, 5 + Math.floor(c / 6) * 2.5, -4 + (c % 3) * 2.8)); } }
  // ---------- the city: blocks of offices and flats with curtain walls, rooftop clutter, trees and cars ----------
  const bld = []; const bG = new THREE.BoxGeometry(1, 1, 1); bG.translate(0, 0.5, 0);
  for (let bx = -19; bx <= 8; bx++) for (let bz = -19; bz <= 19; bz++) { const cx = bx * 80, cz = bz * 80; const d = Math.hypot(cx, cz);
    if (Math.max(Math.abs(cx), Math.abs(cz)) < 120) continue; if (cx + 30 > COAST - 40) continue; if (d > 1650) continue;
    if (cx > PARK.x0 - 40 && cx < PARK.x1 + 40 && cz > PARK.z0 - 40 && cz < PARK.z1 + 40) continue; if (cx > RIVAL.x0 - 40 && cx < RIVAL.x1 + 40 && cz > RIVAL.z0 - 40 && cz < RIVAL.z1 + 40) continue;
    if (Math.abs(cx - CABIN.x) < 60 && Math.abs(cz - CABIN.z) < 60) continue;
    const split = r() < 0.55; const parts = split ? [[-14, -14, 26, 26], [14, -14, 26, 26], [-14, 14, 26, 26], [14, 14, 26, 26]] : [[0, 0, 54, 54]];
    for (const [ox, oz, w, dd] of parts) { if (split && r() < 0.2) continue; const near = 1 - Math.min(1, d / 1200); const h = 14 + Math.pow(r(), 2.2) * (40 + 170 * near) + (r() < 0.06 ? 120 : 0);
      bld.push({ x: cx + ox, z: cz + oz, w: w - r() * 6, d: dd - r() * 6, h, t: [0.75 + r() * 0.4, 0.75 + r() * 0.4, 0.8 + r() * 0.4], s: r() }); } }
  const fmA = facadeMaterial({ glass: '#36586a', frame: '#d6d8dc', span: '#5a626c', world: true, instanced: true, lit: 0.5 });
  const fmB = facadeMaterial({ glass: '#3a4048', frame: '#c8b49a', span: '#b8a084', bay: 2.4, floor: 3.2, world: true, instanced: true, lit: 0.6, glassMetal: 0.4 });
  for (const [mat, list] of [[fmA, bld.filter((b, i) => i % 3 !== 0)], [fmB, bld.filter((b, i) => i % 3 === 0)]]) {
    const im = new THREE.InstancedMesh(bG, mat, list.length); const tint = new Float32Array(list.length * 3), seed = new Float32Array(list.length); const mm = new THREE.Matrix4();
    list.forEach((b, i) => { mm.makeScale(b.w, b.h, b.d); mm.setPosition(b.x, 0, b.z); im.setMatrixAt(i, mm); tint.set(b.t, i * 3); seed[i] = b.s; });
    im.geometry = bG.clone(); im.geometry.setAttribute('aTint', new THREE.InstancedBufferAttribute(tint, 3)); im.geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1));
    im.castShadow = im.receiveShadow = true; add(im); }
  // rooftop clutter: plant rooms, water tanks, aerials
  { const list = bld.filter(b => b.h > 25); const pr = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), M('#8a8c90', { rough: 0.7 }), list.length * 2); const mm = new THREE.Matrix4();
    list.forEach((b, i) => { for (let k = 0; k < 2; k++) { const w = 3 + hash(i, k) * 7; mm.makeScale(w, 2 + hash(k, i) * 3, w * 0.8); mm.setPosition(b.x + (hash(i, k + 3) - 0.5) * b.w * 0.6, b.h, b.z + (hash(k + 5, i) - 0.5) * b.d * 0.6); pr.setMatrixAt(i * 2 + k, mm); } });
    pr.castShadow = true; add(pr); }
  // street trees and cars along the streets near the plaza
  const trunkG = new THREE.CylinderGeometry(0.18, 0.28, 4, 7).translate(0, 2, 0); let crownG = mergeVertices(new THREE.IcosahedronGeometry(2.4, 3).deleteAttribute('normal').deleteAttribute('uv')); { const p = crownG.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.78 + 0.32 * vnoise(v.x * 1.1 + 3, v.y + v.z) + 0.1 * vnoise(v.x * 3.1, v.z * 3.1 + v.y)); p.setXYZ(i, v.x, v.y * 0.85, v.z); } crownG.computeVertexNormals(); }
  const treeLeaf = new THREE.MeshStandardMaterial({ color: '#4f8a3a', roughness: 0.85 }); const treeBark = M('#5a4430', { rough: 0.95 });
  treeLeaf.onBeforeCompile = sh => { sh.uniforms.uTime = uTime; sh.uniforms.uWindK = WINDK; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime, uWindK;').replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec4 ip = vec4(0.,0.,0.,1.);
      #ifdef USE_INSTANCING
        ip = instanceMatrix * ip;
      #endif
      float ph = ip.x * .05 + ip.z * .03; float g = .5 + .5 * sin(uTime * 1.3 + ph) * sin(uTime * .47 + ph * 2.);
      transformed.x += (position.y + 2.5) * (.04 + uWindK * (.25 + .35 * g)); transformed.z += (position.y + 2.5) * uWindK * .08 * sin(uTime * 3.1 + ph); }`); };
  const treePts = []; for (let k = -24; k <= 24; k++) for (const lineZ of [-120, 120]) { treePts.push([k * 11, lineZ]); treePts.push([lineZ, k * 11]); }
  for (let i = 0; i < 70; i++) { const x = PARK.x0 + 8 + r() * (PARK.x1 - PARK.x0 - 16), z = PARK.z0 + 8 + r() * (PARK.z1 - PARK.z0 - 16); if (Math.hypot(x - SWING.x, z - SWING.z) < 22) continue; treePts.push([x, z]); }
  const tr = new THREE.InstancedMesh(trunkG, treeBark, treePts.length), tc = new THREE.InstancedMesh(crownG, treeLeaf, treePts.length * 2); { const mm = new THREE.Matrix4(), q = new THREE.Quaternion();
    treePts.forEach(([x, z], i) => { const s = 0.85 + hash(x, z) * 0.5; mm.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s, s)); tr.setMatrixAt(i, mm);
      for (let k = 0; k < 2; k++) { q.setFromEuler(new THREE.Euler(0, hash(z, x + k) * 6, 0)); mm.compose(new THREE.Vector3(x + (k - 0.5) * 1.2 * s, (4.6 + k * 1.1) * s, z + (hash(x + k, z) - 0.5) * s), q, new THREE.Vector3(s * (1 - k * 0.2), s, s)); tc.setMatrixAt(i * 2 + k, mm); } q.identity(); }); }
  tr.castShadow = tc.castShadow = true; tc.receiveShadow = true; tc.userData.ink = false; add(tr, tc);
  const lampM0 = () => M('#3a3e44', { rough: 0.5, metal: 0.5 }); let treeLamp, rivalFlood;
  // one big old plane tree at the plaza's east edge (the tree the narrator compares the tower to)
  const bigTree = new THREE.Group(); bigTree.position.set(124, 0, 9); add(bigTree); bigTree.add(cyl(0.32, 0.62, 7.5, treeBark, 0, 0, 0, { seg: 12 }));
  for (let k = 0; k < 4; k++) { const bg = new THREE.CylinderGeometry(0.12, 0.26, 3.2, 8); bg.translate(0, 1.6, 0); const b = mesh(bg, treeBark, 0, 6.4, 0); b.rotation.set(0.7 * Math.cos(k * 1.7), 0, 0.7 * Math.sin(k * 1.7)); bigTree.add(b); }
  { const lp = add(cyl(0.12, 0.16, 6.5, lampM0(), 129, 0, 13)); const hd = add(boxB(0.7, 0.25, 0.4, lampM0(), 129, 6.5, 12.7)); const bl = add(sph(0.22, M('#fff0d0', { emissive: '#ffd8a0', ei: 0 }), 129, 6.4, 12.6)); bl.userData.lamp = true;
    treeLamp = new THREE.PointLight('#ffd49a', 0, 26, 1.5); treeLamp.position.set(127.4, 7.2, 11.2); add(treeLamp); }
  for (let k = 0; k < 9; k++) { const a = k * 0.8, rr = k ? 2.6 : 0; const c = mesh(crownG, treeLeaf, Math.cos(a) * rr, 9.2 + (k % 3) * 1.1, Math.sin(a) * rr); c.scale.setScalar(1.25 + (k % 2) * 0.3); c.userData.ink = false; bigTree.add(c); }
  const carG = new THREE.BoxGeometry(4.3, 1.3, 1.8).translate(0, 0.75, 0); const carTop = new THREE.BoxGeometry(2.3, 0.8, 1.6).translate(-0.2, 1.75, 0);
  const cars = []; for (let i = 0; i < 160; i++) { const ax = r() < 0.5; const line = (Math.floor(r() * 30) - 15) * 80 + 40 + (r() < 0.5 ? -5 : 5); const along = (r() - 0.5) * 2400; const x = ax ? along : line, z = ax ? line : along;
    if (Math.max(Math.abs(x), Math.abs(z)) < 112 || x > COAST - 30 || Math.hypot(x, z) > 1500) continue; cars.push({ x, z, ax, c: ['#c83a2a', '#e8e4da', '#2a4a8a', '#202226', '#e8b23a', '#8a9aa8'][i % 6] }); }
  for (const c of cars) { const g = new THREE.Group(); g.position.set(c.x, 0, c.z); g.rotation.y = c.ax ? 0 : Math.PI / 2; const pm = M(c.c, { rough: 0.35, metal: 0.4 }); g.add(new THREE.Mesh(carG, pm), new THREE.Mesh(carTop, M('#2a3440', { rough: 0.1, metal: 0.5 })));
    g.children.forEach(m => (m.castShadow = true)); add(g); }
  // ---------- the plaza around the tower base: granite paving, a fountain, benches, flags, lamp posts ----------
  const granite = M(painted(9200, '#b8b2a8', { grimeAmt: 0.15 }), { rough: 0.6 });
  const fount = new THREE.Group(); fount.position.set(0, 0, 70); add(fount); fount.add(cyl(9, 9.4, 0.8, granite, 0, 0, 0, { seg: 40 })); const fw = mesh(new THREE.CircleGeometry(8.6, 40), M('#3a7a9a', { rough: 0.05, metal: 0.2 }), 0, 0.7, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }); fw.userData.ink = false; fount.add(fw); fount.add(cyl(1, 1.4, 2.2, granite, 0, 0.7, 0));
  const lampM = M('#3a3e44', { rough: 0.5, metal: 0.5 }); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const x = Math.cos(a) * 62, z = Math.sin(a) * 62; add(cyl(0.12, 0.16, 7, lampM, x, 0, z)); const bulb = add(sph(0.35, M('#fff0d0', { emissive: '#ffd8a0', ei: 0.0 }), x, 7.1, z)); bulb.userData.lamp = true; }
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.2; add(boxB(2.2, 0.45, 0.6, M(planks(9300 + k, { base: '#9a6a3e', n: 4 })), Math.cos(a) * 48, 0, Math.sin(a) * 48, { rot: [0, -a, 0] })); }
  const flags = []; for (let k = 0; k < 5; k++) { const x = -30 + k * 15, z = 52; add(cyl(0.1, 0.12, 14, M('#d8dadc', { metal: 0.6, rough: 0.3 }), x, 0, z)); const fg = new THREE.PlaneGeometry(3.6, 2.2, 12, 1); fg.translate(1.8, 0, 0);
    const fl = add(mesh(fg, M(['#c83a3a', '#2a5ab0', '#e8b23a', '#3a9a6a', '#ffffff'][k], { side: THREE.DoubleSide, rough: 0.8 }), x, 12.6, z)); flags.push(fl); }
  // the opening-day ribbon and balloons at the entrance (shown only for "The tower opens")
  const opening = new THREE.Group(); add(opening); { const rb = mesh(new THREE.BoxGeometry(14, 0.25, 0.04), M('#d8282e', { rough: 0.6 }), 0, 1.2, 33.2); opening.add(rb); for (const s of [-1, 1]) opening.add(cyl(0.06, 0.06, 1.3, M('#d4b04a', { metal: 0.7, rough: 0.3 }), s * 7, 0, 33.2));
    for (let k = 0; k < 24; k++) { const x = (k % 2 ? -1 : 1) * (8.5 + (k % 5) * 0.4), y = 2.2 + (k % 6) * 0.55, z = 33 + (k % 3) * 0.5; opening.add(sph(0.38, M(['#e84a5a', '#f8d84a', '#4ab0e8', '#ffffff'][k % 4], { rough: 0.25 }), x + (k % 4) * 0.3, y, z)); } }
  opening.visible = false;
  // ---------- the tower ----------
  const shellM = facadeMaterial({ glass: '#2a5266', frame: '#d4d8de', span: '#4a5662', bay: 3.0, floor: 4.2, lit: 0.6 });
  const ys = []; for (let y = 12; y <= 396; y += 2) ys.push(y); [118, 119, 120, 121, 122, 123, 124, 256, 257, 258, 259, 260, 261, 262, 392, 393, 394, 395].forEach(y => ys.push(y)); ys.sort((a, b) => a - b);
  const sections = [[12, 124], [124, 262], [262, 396]].map(([a, b]) => { const m = new THREE.Mesh(loft([...new Set(ys.filter(y => y >= a && y <= b))]), shellM); m.castShadow = m.receiveShadow = true; towerG.add(m); return m; });
  const topYs = []; for (let y = 448; y <= 470; y += 2) topYs.push(y); const top = new THREE.Mesh(loft(topYs), shellM); top.castShadow = top.receiveShadow = true; towerG.add(top);
  // sky gardens at the setbacks: a planted ledge with railing
  for (const [y, hs0, hs1] of [[124, 30, 26], [262, 26, 22]]) { towerG.add(slab(hs0 + 0.3, 1.2, M('#8a8e94', { rough: 0.7 }), y - 1.2)); const gg = new THREE.Mesh(new THREE.TorusGeometry(hs1 + 2, 1.1, 6, 64), new THREE.MeshStandardMaterial({ color: '#4a7a36', roughness: 0.9 })); gg.rotation.x = Math.PI / 2; gg.scale.set(1, 1, 0.6); gg.position.y = y + 0.5; gg.userData.ink = false; towerG.add(gg); }
  // lobby: a tall glass base with a steel canopy and revolving doors
  towerG.add(new THREE.Mesh(loft([0, 2, 4, 6, 8, 10, 12], 96, () => 30.4), facadeMaterial({ glass: '#3a6a80', frame: '#2c3036', span: '#2c3036', bay: 2.5, floor: 12, lit: 0.9 }))).castShadow = true;
  towerG.add(boxB(26, 0.6, 9, M('#c8ccd2', { metal: 0.7, rough: 0.35 }), 0, 8.5, 33)); for (const s of [-1, 1]) towerG.add(cyl(0.3, 0.3, 8.5, M('#c8ccd2', { metal: 0.7, rough: 0.35 }), s * 12, 0, 36.5));
  towerG.add(boxB(5, 6, 0.3, M(signTex('KAZE TOWER', { w: 1024, h: 256, bg: '#1e2228', fg: '#e8c870', border: '#c8a24a', font: 'bold 120px DejaVu Sans', seed: 9 })), 0, 9.2, 37.6));
  // band (the glass floors at the top): glass we can see through, mullions, floor-edge bands
  const bandYs = []; for (let y = BAND[0]; y <= BAND[1]; y += 2) bandYs.push(y);
  const glassM = new THREE.MeshStandardMaterial({ color: '#7aa8c0', roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
  const bandGlass = new THREE.Mesh(loft(bandYs), glassM); bandGlass.userData.fx = true; bandGlass.renderOrder = 5; towerG.add(bandGlass);
  const frameM = M('#d4d8de', { metal: 0.6, rough: 0.35 }); { const pr = profile(18.5, 96); let acc = 0; const pts = []; for (let i = 0; i < 96; i++) { const p = pr[i], q = pr[(i + 1) % 96]; const seg = Math.hypot(p[0] - q[0], p[1] - q[1]); let t = (3 - acc % 3) % 3; while (t < seg) { const k = t / seg; pts.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); t += 3; } acc += seg; }
    const mu = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, BAND[1] - BAND[0], 0.4), frameM, pts.length); const mm = new THREE.Matrix4(); pts.forEach(([x, z], i) => { mm.makeRotationY(Math.atan2(x, z)); mm.setPosition(x * 1.005, (BAND[0] + BAND[1]) / 2, z * 1.005); mu.setMatrixAt(i, mm); }); mu.castShadow = true; towerG.add(mu); }
  // interiors (offices, the 90th floor, the damper hall) live inside the band
  const inner = buildInteriors(towerG);
  // crown: a gold lattice of curved ribs, a beacon and the spire
  const gold = M('#d8a83a', { metal: 0.85, rough: 0.3 }); const crown = new THREE.Group(); crown.position.y = 470; towerG.add(crown);
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; const pts = []; for (let t = 0; t <= 1; t += 0.1) { const rr = 18 * (1 - 0.75 * t * t); pts.push(new THREE.Vector3(Math.cos(a) * rr, t * 28, Math.sin(a) * rr)); } crown.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.45, 6), gold)); }
  for (const y of [6, 14, 21]) { const rr = 18 * (1 - 0.75 * (y / 28) ** 2); const ring = mesh(new THREE.TorusGeometry(rr, 0.35, 6, 64), gold, 0, y, 0, { rot: [Math.PI / 2, 0, 0] }); crown.add(ring); }
  crown.add(slab(18.5, 0.8, M('#5a6068', { rough: 0.6 }), 0)); crown.add(cyl(0.6, 1.4, 52, M('#c8ccd2', { metal: 0.8, rough: 0.3 }), 0, 26, 0)); const beacon = sph(0.9, M('#ff3a2a', { emissive: '#ff2a1a', ei: 3 }), 0, 78.5, 0); crown.add(beacon);
  // construction stage: a crane on the top of the built part (the plan scenes)
  const crane = new THREE.Group(); towerG.add(crane); { const cm = M('#e8b23a', { rough: 0.6 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) crane.add(boxB(0.4, 40, 0.4, cm, sx * 1.2, 0, sz * 1.2)); for (let y = 0; y < 40; y += 3) crane.add(boxB(2.8, 0.25, 2.8, cm, 0, y, 0));
    crane.add(boxB(60, 1.6, 1.6, cm, 14, 40, 0)); crane.add(boxB(4, 3, 3, M('#e8e4da'), 0, 37, 2)); crane.add(boxB(6, 4, 3, M('#8a8c90'), -12, 36.5, 0)); crane.add(cyl(0.05, 0.05, 30, M('#2a2a2e'), 36, 10, 0)); }
  crane.visible = false;
  // ---------- the rival's concrete tower site (thick walls, more steel, more concrete) ----------
  const rivalG = new THREE.Group(); rivalG.position.set((RIVAL.x0 + RIVAL.x1) / 2, 0, (RIVAL.z0 + RIVAL.z1) / 2); add(rivalG);
  const conc = M(painted(9400, '#a8a49c', { grimeAmt: 0.5, streak: 0.12 }), { rough: 0.95 });
  { const H = 64; for (const [x, z, w, d] of [[0, -26, 56, 6], [0, 26, 56, 6], [-26, 0, 6, 46], [26, 0, 6, 46]]) rivalG.add(boxB(w, H, d, conc, x, 0, z));
    for (let y = 8; y < H; y += 8) rivalG.add(boxB(46, 0.8, 46, conc, 0, y, 0));
    const rebar = M('#7a4a32', { rough: 0.7, metal: 0.3 }); for (let k = 0; k < 120; k++) { const side = k % 4; const t = (Math.floor(k / 4) / 30 - 0.5) * 52; const [x, z] = side === 0 ? [t, -26] : side === 1 ? [t, 26] : side === 2 ? [-26, t] : [26, t]; rivalG.add(boxB(0.05, 3 + hash(k, 1) * 2, 0.05, rebar, x + (hash(k, 2) - 0.5) * 4, H, z + (hash(k, 3) - 0.5) * 4)); }
    const mast = M('#e8b23a', { rough: 0.6 }); rivalG.add(boxB(0.3, 9, 0.3, mast, 10, 0, 40)); rivalG.add(boxB(1.8, 0.8, 0.5, M('#2a2c30'), 10, 9, 39.6)); rivalG.add(boxB(1.6, 0.6, 0.06, M('#fff6e0', { emissive: '#fff0d0', ei: 3 }), 10, 9.1, 39.32));
    rivalFlood = new THREE.SpotLight('#fff0d8', 160, 60, 0.6, 0.7, 1.5); rivalFlood.position.set(10, 9.2, 39); rivalFlood.target.position.set(4, 0, 36); rivalG.add(rivalFlood, rivalFlood.target); rivalFlood.visible = false;
    rivalG.add(boxB(3, 4, 1, M(signTex('IRONWALL', { w: 512, h: 160, bg: '#565b64', fg: '#f2e6c8', border: '#d2452a', font: 'bold 84px DejaVu Sans', seed: 3 })), 0, 6, 29.3));
    const fence = M('#c8ccd0', { metal: 0.5, rough: 0.5 }); for (let k = 0; k < 28; k++) rivalG.add(boxB(5, 2.2, 0.08, M(signTex(k % 7 === 3 ? 'MORE CONCRETE' : '', { w: 512, h: 220, bg: '#e8e4da', fg: '#d2452a', border: null, font: 'bold 70px DejaVu Sans', seed: k })), -67 + k * 5, 0, 68));
    // steel beams, rebar bundles, a cement mixer, pallets of money
    for (let k = 0; k < 6; k++) rivalG.add(boxB(12, 0.5, 0.4, M('#5a6470', { metal: 0.6, rough: 0.5 }), 40, k * 0.5, 40 + (k % 3) * 0.6));
    for (let k = 0; k < 4; k++) rivalG.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 9, 10), rebar, -40, 0.4 + k * 0.7, 44, { rot: [0, 0, Math.PI / 2] }));
    const mix = new THREE.Group(); mix.position.set(18, 0, 46); rivalG.add(mix); mix.add(boxB(9, 1.2, 2.6, M('#e8e4da'), 0, 0.8, 0)); mix.add(boxB(2.6, 2.6, 2.6, M('#d2452a'), 4.5, 0.9, 0)); const drum = mesh(new THREE.CylinderGeometry(1.0, 1.5, 5, 16), M('#e8b23a', { rough: 0.5 }), -1.2, 3.4, 0, { rot: [0, 0, Math.PI / 2 - 0.25] }); mix.add(drum); mix.userData.drum = drum;
    for (const [wx, wz] of [[-3, 1.3], [-3, -1.3], [3.5, 1.3], [3.5, -1.3]]) mix.add(mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 14), M('#1e1e22'), wx, 0.6, wz, { rot: [Math.PI / 2, 0, 0] }));
    const cash = M(canvasTex('cash', 256, 128, (c, w, h) => { c.fillStyle = '#6aa86a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? '#4a8a52' : '#8ac88a'; c.fillRect(0, i * h / 18, w, 2); } c.fillStyle = '#2a5a32'; c.font = 'bold 60px DejaVu Sans'; c.fillText('$', w * 0.42, h * 0.68); }), { rough: 0.8 });
    for (let k = 0; k < 4; k++) { rivalG.add(boxB(1.2, 0.15, 1.0, M('#9a7a4a'), 30 + k * 1.6, 0, 52)); rivalG.add(boxB(1.1, 1.1, 0.9, cash, 30 + k * 1.6, 0.15, 52)); } }
  // ---------- the park: lawns, paths, a swing set, slide, sandbox, benches ----------
  const swingG = new THREE.Group(); swingG.position.copy(SWING); add(swingG); const swing = {};
  { const pm = M('#2a6ab0', { rough: 0.5, metal: 0.3 }); for (const sx of [-3.2, 3.2]) for (const sz of [-1, 1]) swingG.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.0, 8), pm, sx, 1.42, sz * 0.75, { rot: [sz * 0.25, 0, 0] }));
    swingG.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 6.6, 10), pm, 0, 2.85, 0, { rot: [0, 0, Math.PI / 2] }));
    for (const sx of [-1.3, 1.3]) { const g = new THREE.Group(); g.position.set(sx, 2.85, 0); swingG.add(g); const chainM = M('#a8acb4', { metal: 0.8, rough: 0.3 });
      for (const dx of [-0.24, 0.24]) g.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.25, 4), chainM, dx, -1.125, 0)); g.add(boxB(0.62, 0.05, 0.26, M('#1e1e22', { rough: 0.6 }), 0, -2.3, 0)); swing[sx < 0 ? 'L' : 'R'] = g; } }
  { const sl = new THREE.Group(); sl.position.set(SWING.x + 12, 0, SWING.z + 6); add(sl); sl.add(boxB(1.2, 2, 1.2, M('#e8b23a'), 0, 0, 0)); sl.add(mesh(new THREE.BoxGeometry(0.8, 0.08, 4), M('#d2452a', { rough: 0.3 }), 0, 1.1, 2.1, { rot: [0.5, 0, 0] })); for (let k = 0; k < 6; k++) sl.add(boxB(0.6, 0.06, 0.2, M('#8a8c90'), 0, k * 0.33, -0.7 - k * 0.12));
    const sand = add(cyl(3, 3, 0.3, M(painted(9500, '#d8c08a', { grimeAmt: 0.1 }), { rough: 1 }), SWING.x - 10, 0, SWING.z + 5)); sand.userData.ink = false;
    for (let k = 0; k < 4; k++) add(boxB(2, 0.45, 0.6, M(planks(9510 + k, { base: '#8a5a32', n: 3 })), SWING.x - 8 + k * 6, 0, SWING.z - 9)); }
  // ---------- the engineers' site office (a cabin with a big window toward the tower) ----------
  const cabin = new THREE.Group(); cabin.position.copy(CABIN); cabin.rotation.y = Math.PI * 0.75; add(cabin);
  inner.buildCabin(cabin);
  // ---------- explanation arrows beside the tower top (tower frame): red = the tower leans, gold = the ball swings back ----------
  function arrow(col) { const g = new THREE.Group(); const m = M(col, { emissive: col, ei: 1.6, rough: 0.4 }); g.add(mesh(new THREE.CylinderGeometry(1.6, 1.6, 30, 16), m, 0, 0, 0, { rot: [0, 0, Math.PI / 2], cast: false })); g.add(mesh(new THREE.ConeGeometry(4.2, 10, 20), m, 20, 0, 0, { rot: [0, 0, -Math.PI / 2], cast: false })); g.visible = false; towerG.add(g); return g; }
  const arrowT = arrow('#e2402c'), arrowB = arrow('#f2b430');
  // wind streaks: long thin white curls that sweep past in the wind direction
  const windT = canvasTex('windline', 512, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.3, 'rgba(255,255,255,0.9)'); g.addColorStop(0.85, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.strokeStyle = g; c.lineWidth = 6; c.beginPath(); c.moveTo(0, h * 0.6); c.bezierCurveTo(w * 0.4, h * 0.2, w * 0.7, h * 0.9, w * 0.92, h * 0.4); c.arc(w * 0.92 - 10, h * 0.4, 10, 0, Math.PI * 1.4); c.stroke(); }, { repeat: [1, 1] });
  const winds = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.12), new THREE.MeshBasicMaterial({ map: windT, transparent: true, depthWrite: false, opacity: 0, fog: false })); m.userData = { fx: true, a: r(), b: r(), c: r() }; m.visible = false; S.add(m); winds.push(m); }
  // ---------- rain, wind lines and lightning ----------
  const rainN = 5000; const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 1.0, 0.014), new THREE.MeshBasicMaterial({ color: '#c8d4e8', transparent: true, opacity: 0.38, depthWrite: false, fog: false }), rainN); rain.userData.fx = true; rain.frustumCulled = false; rain.visible = false; S.add(rain);
  const rainSeeds = Array.from({ length: rainN }, () => [r(), r(), r(), r()]);
  // ---------- the shadow camera follows the shot ----------
  function aimSun(target, size) { sun.target.position.set(...target); sun.position.copy(sun.target.position).add(state.sunDir.clone().multiplyScalar(900)); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 20, far: 2400 }); sun.shadow.camera.updateProjectionMatrix();
    disc.position.copy(state.sunDir.clone().multiplyScalar(4200)).add(new THREE.Vector3(target[0], 0, target[2])); }
  const world = { scene: S, sun, state, setTime, aimSun, ground, towerG, outside, inner, swing, crane, opening, practicals: [], sections, top, crown, bandGlass, glassM,
    get sunDir() { return state.sunDir; },
    groundAt(x, z) { if (Math.abs(x) < 120 && Math.abs(z) < 120) return 0; return Math.max(0, ground(x, z)); },
    reset() { opening.visible = false; crane.visible = false; sections.forEach(s => (s.visible = true)); top.visible = crown.visible = bandGlass.visible = true; towerG.rotation.set(0, 0, 0); outside.rotation.set(0, 0, 0); outside.position.set(0, 0, 0);
      rain.visible = false; WET.value = 0; STORM.value = 0; WINDK.value = 0; flashL.intensity = 0; FU.uFlash.value = 0; glassM.opacity = 0.32; inner.reset(); this.practicals = []; },
    apply(st, f) { const t = f / 30; if (st.time) setTime(st.time); state.indoor = !!st.room;
      // built: how far up the tower stands (the plan scenes show it under construction with a crane on top)
      if (st.built !== undefined && st.built < 470) { const b = st.built; sections.forEach((s, i) => (s.visible = [124, 262, 396][i] <= b + 1)); top.visible = crown.visible = bandGlass.visible = false; inner.setVisible(false); crane.visible = true; crane.position.y = [124, 262, 396].filter(y => y <= b + 1).pop() || 12; }
      // sway: the tower leans (outside view) or the world leans around the tower (inside view); angle in radians, + leans toward +x
      const sw = st.sway || 0; if (st.inside) { outside.rotation.z = sw; } else towerG.rotation.z = -sw;
      this.practicals = inner.apply(st, f, sw);
      if (st.storm) { STORM.value = st.storm; WET.value = Math.min(1, st.storm * 1.2); WINDK.value = st.storm; }
      if (st.flash) { flashL.intensity = st.flash * 6; FU.uFlash.value = st.flash; hemi.intensity += st.flash * 1.5; }
      swing.L.rotation.x = st.swingL || 0; swing.R.rotation.x = st.swingR || 0;
      arrowT.visible = arrowB.visible = false; if (st.arrows) { const [kt, kb, side] = st.arrows; const s0 = side || 1;   // side: +1 = tower leans to +x (screen left/right decided by the camera)
        arrowT.visible = kt > 0.02; arrowT.scale.setScalar(Math.max(0.01, kt)); arrowT.position.set(-s0 * 3, 462, 24); arrowT.rotation.set(0, s0 > 0 ? 0 : Math.PI, 0);
        arrowB.visible = kb > 0.02; arrowB.scale.setScalar(Math.max(0.01, kb)); arrowB.position.set(s0 * 3, 427, 24); arrowB.rotation.set(0, s0 > 0 ? Math.PI : 0, 0); }
      winds.forEach(m => (m.visible = false)); if (st.wind) { const [cx, cy, cz, k, span] = st.wind; winds.forEach((m, i) => { const { a, b, c } = m.userData; const life = 1.2, tt = ((t + a * life) % life) / life; m.visible = true;
          m.position.set(cx - span * 0.6 + tt * span * 1.2, cy + (b - 0.5) * span * 0.6, cz + (c - 0.5) * span * 0.5); m.scale.set(span * 0.35, span * 0.35, 1); m.material.opacity = Math.sin(tt * Math.PI) * 0.7 * k; }); }
      if (st.opening) opening.visible = true; if (st.glass !== undefined) glassM.opacity = st.glass;
      for (const fl of flags) { const p = fl.geometry.attributes.position; if (!fl.userData.p0) fl.userData.p0 = p.array.slice(); const p0 = fl.userData.p0; for (let i = 0; i < p.count; i++) { const x = p0[i * 3]; p.setZ(i, Math.sin(x * 1.6 - t * (5 + WINDK.value * 6) + fl.position.x) * x * (0.08 + WINDK.value * 0.15)); } p.needsUpdate = true; }
      for (const c of clouds) { const a = c.userData.a + t * 0.0016 * c.userData.sp * (1 + STORM.value * 8); c.position.x = Math.sin(a) * c.userData.d; c.position.z = Math.cos(a) * c.userData.d; c.position.y = c.userData.h - STORM.value * 350; }
      outside.traverse(o => { if (o.userData.lamp) o.material.emissiveIntensity = FU.uNight.value * 4; });
      treeLamp.intensity = FU.uNight.value * 140; rivalFlood.visible = !!st.rivalLight;
      if (st.fog) { S.fog.near = st.fog[0]; S.fog.far = st.fog[1]; } },
    // rain falls in a box around the camera, slanted by the wind; indoors it stays outside the glass
    onCam(cam, f) { winds.forEach(m => m.quaternion.copy(cam.quaternion)); if (!(STORM.value > 0.05)) return; rain.visible = true; const t = f / 30; const mm = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.35 * WINDK.value)); const c = cam.position; const box = 36;
      let n = 0; for (const [a, b, cc, d] of rainSeeds) { const fall = (d + t * (1.2 + a * 0.4)) % 1; const x = c.x + (a - 0.5) * box * 2 + fall * 10 * WINDK.value, y = c.y + 14 - fall * 30, z = c.z + (b - 0.5) * box * 2;
        if (inner.inside(x, y, z)) continue; mm.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1 + cc, 1)); rain.setMatrixAt(n++, mm); } rain.count = n; rain.instanceMatrix.needsUpdate = true; },
    update(t) { uTime.value = t; },
  };
  setTime('day'); world.reset();
  return world;
}
const WINDK = { value: 0 };
