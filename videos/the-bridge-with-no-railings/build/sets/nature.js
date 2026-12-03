// Natural materials for the canyon world: realistic (never drawn) rock, grass, soil, snow, water and clouds.
// Everything is procedural in world space so detail holds at every distance and nothing visibly repeats.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../lib/paint.js';

export const uTime = { value: 0 };
export const uWind = { value: new THREE.Vector2(0.8, 0.35) }; // one wind for the whole world (blowing toward +x, slightly +z)

const NOISE = `
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y); }
float fbm3(vec2 p){ float a=0., w=.5; for(int i=0;i<3;i++){ a+=w*vn(p); p=p*2.03+17.1; w*=.5; } return a; }
float fbm5(vec2 p){ float a=0., w=.5; for(int i=0;i<5;i++){ a+=w*vn(p); p=p*2.03+17.1; w*=.5; } return a; }
`;

// ---------- terrain: rock strata on steep faces, grass/soil on flats, ledge grass, scree, snow ----------
export function terrainMaterial(depth) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uDepth = { value: depth };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix*vec4(position,1.)).xyz; vWN = normalize(mat3(modelMatrix)*normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform float uDepth;' + NOISE + `
      vec3 rockCol(vec3 p, float slope){
        float warp = 2.2*fbm3(p.xz/70.) + 0.5*fbm3(p.xz/9.);
        float yy = p.y + warp; float band = floor(yy/3.3); float fb = fract(yy/3.3);
        float hb = h21(vec2(band, 3.1));
        vec3 c = mix(vec3(.66,.40,.25), vec3(.80,.60,.40), hb);
        c = mix(c, vec3(.56,.30,.21), step(.72, h21(vec2(band, 9.7))));
        c = mix(c, vec3(.86,.74,.56), step(.86, h21(vec2(band, 5.3))));
        float thin = floor(yy/0.7); c *= .9 + .2*h21(vec2(thin, 1.7));              // thin sub-layers
        c *= mix(.62, 1., smoothstep(.0, .06, fb)) ;                                    // dark bedding line under each layer
        c *= mix(1., .8, smoothstep(.75, 1., fb));                                      // overhang shade at the layer top
        float streak = fbm3(vec2((p.x+p.z)*.35, p.y*.025));                             // desert-varnish streaks running down
        c *= mix(1., .7, smoothstep(.55, .8, streak));
        float joint = abs(fract((p.x*.7+p.z*.7)/4.3 + fbm3(p.xy/9.)*.6) - .5);          // vertical joints
        c *= mix(.7, 1., smoothstep(.0, .03, joint));
        c *= .85 + .3*fbm5(p.xz*1.3 + p.y*.9);                                         // grain
        float gully = smoothstep(.58, .78, fbm3(vec2((p.x - p.z)*.12, p.y*.012)));                    // erosion gullies streaking down the walls
        c *= mix(1., .72, gully); c = mix(c, c*vec3(1.05,.95,.9), smoothstep(.4,.7,fbm3(p.xz/14. + p.y/20.)));
        float lichen = smoothstep(.62, .75, fbm3(p.xz/2.2 + p.y/3.));
        c = mix(c, vec3(.55,.58,.32), lichen*.45*smoothstep(-.2,.4,vWN.y));
        return c; }
      vec3 grassCol(vec3 p){
        float g = fbm5(p.xz/9.), dry = fbm3(p.xz/45.+5.), fine = vn(p.xz*3.1)*.5+vn(p.xz*7.3)*.5;
        vec3 c = mix(vec3(.24,.42,.14), vec3(.36,.52,.16), g);                          // deep to yellow-green
        c = mix(c, vec3(.58,.56,.28), smoothstep(.5,.75,dry)*.7);                       // dry patches
        float soil = smoothstep(.62,.78,fbm3(p.xz/3.5+2.));
        c = mix(c, vec3(.40,.30,.20), soil*.75);                                        // bare soil
        c *= .8 + .35*fine;
        float frost = smoothstep(8., 2., length(p.xz-vec2(62.,48.))-8.5);               // frost around the pond
        c = mix(c, vec3(.82,.86,.9), frost*.75*smoothstep(.3,.7,vn(p.xz*2.)));
        return c; }
    `).replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 p = vWP; float slope = 1. - vWN.y;
        vec3 rock = rockCol(p, slope), grass = grassCol(p);
        float gk = smoothstep(.30, .14, slope + .12*(fbm3(p.xz*.8)-.5));                // grass only on flat-ish ground
        vec3 c = mix(rock, grass, gk);
        float scree = smoothstep(uDepth*-.7, -uDepth+8., p.y) * smoothstep(.55, .35, slope);
        c = mix(c, vec3(.55,.48,.42)*(.75+.5*vn(p.xz*4.)), scree*.8);                   // scree at the bottom
        if (p.y < -uDepth + 2.5) c = mix(vec3(.25,.27,.28), c, .3);                     // wet floor rock
        float snow = smoothstep(62., 80., p.y + 10.*fbm3(p.xz/20.)) * smoothstep(.75, .35, slope);
        c = mix(c, vec3(.93,.95,1.), snow);
        // worn dirt: the road across both rims and the bridgehead square (ruts, pebbles, damp and dry patches)
        float rd = (abs(p.x) > 16.5 && abs(p.x) < 140.) ? smoothstep(2.4, 1.7, abs(p.z) + .25*(vn(p.xz*.6)-.5)) : 0.;
        vec2 sqd = max(vec2(19.6 - p.x, p.x - 32.6), vec2(-10.2 - p.z, p.z - 9.6)); float sqm = smoothstep(.6, -.2, max(max(19.6 - p.x, p.x - 32.6), max(-10.2 - p.z, p.z - 9.6)) + .3*(vn(p.xz*.8)-.5));
        float dirt = max(rd, sqm) * (1. - smoothstep(.3, .5, slope));
        vec3 dc = mix(vec3(.36,.26,.18), vec3(.48,.37,.26), fbm3(p.xz*.7)) * (.82 + .3*vn(p.xz*5.));
        float rut = rd * smoothstep(.12, .0, abs(abs(p.z) - .75)) * .35; dc *= 1. - rut;
        dc = mix(dc, vec3(.62,.56,.48), smoothstep(.82, .9, vn(p.xz*9.)) * .5);           // pale pebbles
        dc = mix(dc, vec3(.33,.26,.2), smoothstep(.6, .8, fbm3(p.xz*.35 + 7.)) * .45);    // damp patches
        c = mix(c, dc, dirt);
        diffuseColor.rgb = c * mix(vec3(1.), vColor.rgb*1.6, .15); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 p = vWP; float e = .06; float rockness = smoothstep(.15,.4,1.-vWN.y);
        float hC = fbm3(p.xz*1.6 + p.y*1.4) + .5*vn(vec2(p.x+p.z, p.y)*2.5);
        float hX = fbm3((p.xz+vec2(e,0.))*1.6 + p.y*1.4) + .5*vn(vec2(p.x+e+p.z, p.y)*2.5);
        float hY = fbm3(p.xz*1.6 + (p.y+e)*1.4) + .5*vn(vec2(p.x+p.z, p.y+e)*2.5);
        float hZ = fbm3((p.xz+vec2(0.,e))*1.6 + p.y*1.4) + .5*vn(vec2(p.x+p.z+e, p.y)*2.5);
        vec3 gr = vec3(hX-hC, hY-hC, hZ-hC)/e;
        vec3 wn = normalize(vWN - gr*(.10 + .25*rockness));
        normal = normalize((viewMatrix*vec4(wn,0.)).xyz); }`);
  };
  return m;
}

// ---------- grass clumps: 6-8 blades bunched, dark base to lime tip, swaying in rolling gusts ----------
function clumpGeometry(seed) {
  const r = rng(seed); const pos = [], col = [], idx = [];
  const nb = 6 + Math.floor(r() * 3);
  for (let b = 0; b < nb; b++) {
    const a = r() * Math.PI * 2, lean = 0.15 + r() * 0.35, h = 0.22 + r() * 0.22, w = 0.018 + r() * 0.01; const ox = Math.cos(a) * 0.04, oz = Math.sin(a) * 0.04;
    const dx = Math.cos(a), dz = Math.sin(a); const px = -dz, pz = dx; const base = pos.length / 3;
    for (let k = 0; k <= 3; k++) { const t = k / 3; const bend = lean * t * t * h; const ww = w * (1 - t * 0.9);
      const cx = ox + dx * bend, cz = oz + dz * bend, cy = h * t;
      pos.push(cx - px * ww, cy, cz - pz * ww, cx + px * ww, cy, cz + pz * ww);
      const c = [0.10 + 0.42 * t, 0.22 + 0.5 * t, 0.06 + 0.1 * t]; col.push(...c, ...c); }
    for (let k = 0; k < 3; k++) { const i = base + k * 2; idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
export function grassField(points, seed = 1) { // points: [[x,y,z,scale,hueShift]]
  const geo = mergeGeometries([0, 1, 2].map(i => clumpGeometry(seed * 10 + i).translate((i - 1) * 0.05, 0, 0)));
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { sh.uniforms.uTime = uTime; sh.uniforms.uWind = uWind;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec2 uWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec2 ip = vec2(instanceMatrix[3].x, instanceMatrix[3].z); float ph = dot(ip, uWind)*.35 - uTime*2.2;
          float gust = .55 + .45*sin(ph) * sin(ph*.37 + 1.3);
          float k = position.y*position.y*3.2; transformed.x += uWind.x*k*(.18 + .22*gust) + .03*k*sin(uTime*7. + ip.x*3.);
          transformed.z += uWind.y*k*(.18 + .22*gust); }`); };
  const im = new THREE.InstancedMesh(geo, m, points.length); const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); const r = rng(seed);
  points.forEach(([x, y, z, s, hs], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28); mm.compose(new THREE.Vector3(x, y - 0.02, z), q, new THREE.Vector3(s, s * (0.8 + r() * 0.5), s)); im.setMatrixAt(i, mm);
    c.setRGB(1 + hs * 0.25, 1 + hs * 0.05, 1 - hs * 0.35); im.setColorAt(i, c); });
  im.castShadow = false; im.receiveShadow = true; im.userData.ink = false;
  return im;
}
// ---------- pebbles and half-buried stones ----------
export function stones(points, seed = 3) { // [[x,y,z,size]]
  const geo = new THREE.IcosahedronGeometry(1, 1); const p = geo.attributes.position; const r0 = rng(seed);
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.8 + r0() * 0.35); p.setXYZ(i, v.x, v.y * 0.7, v.z); } geo.computeVertexNormals();
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.95 }), points.length); const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); const r = rng(seed);
  points.forEach(([x, y, z, s], i) => { q.setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)); mm.compose(new THREE.Vector3(x, y - s * 0.35, z), q, new THREE.Vector3(s * (0.8 + r() * 0.6), s * (0.5 + r() * 0.4), s)); im.setMatrixAt(i, mm);
    const g = 0.42 + r() * 0.25; c.setRGB(g * 1.08, g, g * 0.92); im.setColorAt(i, c); });
  im.castShadow = im.receiveShadow = true; im.userData.ink = false; return im;
}

// ---------- pines: irregular, drooping tiers, asymmetric; three variants ----------
export function pineGeometry(seed) {
  const r = rng(seed); const parts = [];
  const tiers = 5 + Math.floor(r() * 3);
  for (let k = 0; k < tiers; k++) {
    const t = k / tiers; const rad = (1 - t) * 0.95 + 0.12, h = 0.32 + 0.1 * r();
    const g = new THREE.ConeGeometry(rad, h, 11, 2, true); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x); const rr = Math.hypot(x, z);
      const j = 1 + 0.22 * Math.sin(a * 3 + seed + k) + 0.15 * (r() - 0.5); const droop = rr > 0.05 ? -0.06 * rr / rad : 0;
      p.setXYZ(i, x * j, y + droop + (y < 0 ? 0.04 * Math.sin(a * 5 + k) : 0), z * j); }
    g.translate(0.03 * (r() - 0.5), 0.18 + t * 0.78, 0.03 * (r() - 0.5)); g.computeVertexNormals();
    const c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const yy = p.getY(i); const sh = 0.75 + 0.35 * (yy - (0.18 + t * 0.78)) / h + 0.1 * r(); c.set([0.17 * sh, 0.33 * sh, 0.2 * sh], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); parts.push(g);
  }
  const trunk = new THREE.CylinderGeometry(0.03, 0.06, 0.4, 6); trunk.translate(0, 0.2, 0); trunk.deleteAttribute('uv'); const tc = new Float32Array(trunk.attributes.position.count * 3); for (let i = 0; i < tc.length; i += 3) tc.set([0.32, 0.2, 0.12], i); trunk.setAttribute('color', new THREE.BufferAttribute(tc, 3));
  parts.push(trunk);
  return mergeGeometries(parts);
}
export function pineForest(points, seed = 5) { // [[x,y,z,height]]
  const variants = [0, 1, 2].map(i => pineGeometry(seed + i * 7));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  mat.onBeforeCompile = sh => { sh.uniforms.uTime = uTime; sh.uniforms.uWind = uWind;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec2 uWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec2 ip = vec2(instanceMatrix[3].x, instanceMatrix[3].z); float ph = dot(ip, uWind)*.05 - uTime*.9; float k = position.y*position.y*.035;
          transformed.xz += uWind*k*(.6 + .4*sin(ph)*sin(ph*.41+2.)); }`); };
  const out = []; const r = rng(seed); const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  variants.forEach((g, vi) => { const pts = points.filter((_, i) => i % 3 === vi); const im = new THREE.InstancedMesh(g, mat, pts.length);
    pts.forEach(([x, y, z, h], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28); mm.compose(new THREE.Vector3(x, y - 0.1, z), q, new THREE.Vector3(h * (0.32 + r() * 0.12), h, h * (0.32 + r() * 0.12))); im.setMatrixAt(i, mm);
      c.setHSL(0.3 + (r() - 0.5) * 0.08, 0.9, 0.5 + (r() - 0.5) * 0.3); const k = 0.8 + r() * 0.5; im.setColorAt(i, new THREE.Color(k * (0.9 + r() * 0.2), k, k * (0.85 + r() * 0.3)));
    }); im.castShadow = im.receiveShadow = true; im.userData.ink = false; out.push(im); });
  return out;
}

// ---------- river: flowing water far down the gorge (current, rapids, foam on the banks, sky reflection) ----------
export function riverMaterial(envMap) {
  const m = new THREE.MeshStandardMaterial({ color: '#2f7aa8', roughness: 0.12, metalness: 0.0, envMap, envMapIntensity: 1.3 });
  m.onBeforeCompile = sh => { sh.uniforms.uTime = uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec2 vRUv;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix*vec4(position,1.)).xyz; vRUv = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec2 vRUv; uniform float uTime;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float flow = vWP.z*.18 + uTime*1.4; float across = vRUv.x;
          float n = fbm5(vec2(across*6., flow)) ; float edge = 1. - smoothstep(.0, .22, min(across, 1.-across));
          float rapid = smoothstep(.62, .8, fbm3(vec2(vWP.z*.05, 3.)) );
          float foam = smoothstep(.55, .75, n + edge*.45 + rapid*.3*vn(vec2(across*14., flow*3.)));
          vec3 deep = vec3(.12,.36,.5), shallow = vec3(.3,.6,.62);
          diffuseColor.rgb = mix(mix(deep, shallow, edge*.8), vec3(.95,.97,1.), foam*.85); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float flow = vWP.z*.25 + uTime*1.6; float e=.05; vec2 q = vec2(vWP.x*1.5, flow);
          float h0 = fbm3(q), hx = fbm3(q+vec2(e,0.)), hz = fbm3(q+vec2(0.,e));
          normal = normalize((viewMatrix*vec4(normalize(vec3(-(hx-h0)/e*.35, 1., -(hz-h0)/e*.35)),0.)).xyz); }`); };
  return m;
}

// ---------- clouds: soft volumetric-looking dawn clouds, lit pink-gold from below, violet-grey tops ----------
export function cloudTexture(seed, w = 512, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d'); const img = ctx.createImageData(w, h); const r = rng(seed);
  const ox = r() * 100, oy = r() * 100;
  const hsh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return (hsh(xi, yi) * (1 - u) + hsh(xi + 1, yi) * u) * (1 - v) + (hsh(xi, yi + 1) * (1 - u) + hsh(xi + 1, yi + 1) * u) * v; };
  const fbm = (x, y) => { let a = 0, f = 1, ww = 0.5; for (let i = 0; i < 6; i++) { a += ww * vn(x * f, y * f); f *= 2.1; ww *= 0.5; } return a; };
  const blobs = []; for (let i = 0; i < 7; i++) blobs.push([0.18 + r() * 0.64, 0.5 + (r() - 0.5) * 0.16, 0.12 + r() * 0.12]);
  const dens = (u, v) => { let b = 0; for (const [bx, by, br] of blobs) { const dx = (u - bx) / br, dy = (v - by) / (br * 0.55); b = Math.max(b, 1 - Math.hypot(dx, dy)); }
    const n = fbm(u * 7 + ox, v * 5 + oy); return Math.max(0, Math.min(1, (b * 1.2 + n - 0.82) * 2.4)) * Math.min(1, v * 3) * Math.min(1, (1 - v) * 3) * Math.min(1, u * 4) * Math.min(1, (1 - u) * 4); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h; const d = dens(u, v); if (d <= 0) continue;
    const above = dens(u - 0.02, v + 0.05); // light comes from the low sun: below and to one side
    const lit = Math.max(0, Math.min(1, 1 - above * 1.4)) * (0.55 + 0.45 * v);
    const k = (y * w + x) * 4; const top = [150, 128, 170], bot = [255, 176, 128], glow = [255, 214, 170];
    for (let ch = 0; ch < 3; ch++) img.data[k + ch] = top[ch] * (1 - lit) + (lit > 0.8 ? glow[ch] : bot[ch]) * lit;
    img.data[k + 3] = 255 * Math.pow(d, 0.8) * 0.95; }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
