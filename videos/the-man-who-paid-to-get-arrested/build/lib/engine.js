// Render pipeline for Crabey's style in three.js.
import * as THREE from 'three';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { drawCharacter } from '../chars/chars.js';

const SC = +(new URLSearchParams(location.search).get('scale') || 1);
export const W = Math.round(1080 * SC), H = Math.round(1920 * SC);
// ink codes written to the G-buffer alpha: 1 = man-made (gets ink), 0.5 = natural (no ink), 0 = character
export const INKABLE = 1, NATURAL = 0.5, CHAR = 0;

const gVert = `
#include <common>
varying vec3 vN; varying vec2 vUv;
void main(){ vUv = uv; vec3 tr = position; vec3 on = normal;
#ifdef USE_INSTANCING
 tr = (instanceMatrix * vec4(tr,1.)).xyz; on = mat3(instanceMatrix) * on;
#endif
 vN = normalize(normalMatrix * on); gl_Position = projectionMatrix * modelViewMatrix * vec4(tr,1.); }`;
const gFrag = `
uniform float code; uniform sampler2D map; uniform float useMap; uniform float alphaTest;
varying vec3 vN; varying vec2 vUv;
void main(){ if (useMap > 0.5 && texture2D(map, vUv).a < alphaTest) discard; vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*0.5+0.5, code); }`;

export class Pipeline {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(W, H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; // output is already sRGB from our passes
    const hf = { type: THREE.HalfFloatType };
    this.beauty = new THREE.WebGLRenderTarget(W, H, { ...hf, samples: 4 });
    this.gbuf = new THREE.WebGLRenderTarget(W, H, { ...hf });
    this.gbuf.depthTexture = new THREE.DepthTexture(W, H); this.gbuf.depthTexture.type = THREE.UnsignedIntType;
    this.rtA = new THREE.WebGLRenderTarget(W, H, hf); this.rtB = new THREE.WebGLRenderTarget(W, H, hf);
    this.half = new THREE.WebGLRenderTarget(W / 2, H / 2, hf); this.half2 = new THREE.WebGLRenderTarget(W / 2, H / 2, hf);
    this.gMats = new Map();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qScene = new THREE.Scene(); this.qScene.add(this.quad); this.qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.inkMat = new THREE.ShaderMaterial({ uniforms: { tColor: { value: null }, tG: { value: null }, tD: { value: null }, res: { value: new THREE.Vector2(W, H) }, ink: { value: new THREE.Color('#422a2d') }, near: { value: 0.1 }, far: { value: 100 }, strength: { value: 1 }, width: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `uniform sampler2D tColor,tG,tD; uniform vec2 res; uniform vec3 ink; uniform float near,far,strength,width; varying vec2 vUv;
        float lin(float d){ float z=d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
        void main(){ vec4 c=texture2D(tColor,vUv); vec4 g=texture2D(tG,vUv); float d=lin(texture2D(tD,vUv).r);
          if (g.a < 0.75 || d > far*0.95) { gl_FragColor=c; return; }
          float wpx = width * clamp(2.2 - d*0.09, 0.8, 2.0);
          vec2 px = wpx/res; float e=0.; vec3 n=g.rgb*2.-1.;
          for(int i=0;i<8;i++){ float a=float(i)*0.785398; vec2 o=vec2(cos(a),sin(a))*px; vec4 g2=texture2D(tG,vUv+o); if(g2.a<0.25) continue; float d2=lin(texture2D(tD,vUv+o).r);
            float dz=abs(d2-d)/d; float dn=1.-dot(n,g2.rgb*2.-1.); e=max(e, smoothstep(0.035,0.08,dz)); e=max(e, smoothstep(0.25,0.5,dn)); }
          float fade = clamp(1.25 - d/40., 0.25, 1.);
          gl_FragColor=vec4(mix(c.rgb, ink*0.5, e*0.85*strength*fade), c.a); }` });
    this.dofMat = new THREE.ShaderMaterial({ uniforms: { tColor: { value: null }, tBlur: { value: null }, tD: { value: null }, focus: { value: 3 }, range: { value: 6 }, amount: { value: 1 }, near: { value: 0.1 }, far: { value: 100 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `uniform sampler2D tColor,tBlur,tD; uniform float focus,range,amount,near,far; varying vec2 vUv;
        float lin(float d){ float z=d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
        void main(){ float d=lin(texture2D(tD,vUv).r); float k=clamp((d-focus)/range,0.,1.)*amount; gl_FragColor=mix(texture2D(tColor,vUv), texture2D(tBlur,vUv), k); }` });
    this.blurMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, dir: { value: new THREE.Vector2() } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ vec4 s=vec4(0.); float w[5]; w[0]=.227;w[1]=.195;w[2]=.122;w[3]=.054;w[4]=.016; s+=texture2D(t,vUv)*w[0]; for(int i=1;i<5;i++){ s+=texture2D(t,vUv+dir*float(i))*w[i]; s+=texture2D(t,vUv-dir*float(i))*w[i]; } gl_FragColor=s; }` });
    this.gradeMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, sat: { value: 1.08 }, contrast: { value: 1.04 }, lift: { value: new THREE.Vector3(0.025, 0.025, 0.035) }, vig: { value: 0.8 }, bottom: { value: 0.68 }, tint: { value: new THREE.Vector3(1, 1, 1) }, exposure: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `uniform sampler2D t; uniform float sat,contrast,vig,bottom,exposure; uniform vec3 lift,tint; varying vec2 vUv;
        void main(){ vec3 c=texture2D(t,vUv).rgb*exposure*tint; float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,sat); c=(c-.5)*contrast+.5; c=lift+c*(1.-lift);
          vec2 q=vUv-vec2(.5,.52); float v=1.-dot(q*vec2(1.25,.9),q*vec2(1.25,.9))*(1.-vig)*2.6; float b=mix(bottom,1.,smoothstep(0.,.42,vUv.y)); c*=clamp(v,0.,1.)*b;
          gl_FragColor=vec4(clamp(c,0.,1.),1.); }` });
    // tone mapping (Khronos PBR Neutral, keeps colours saturated) + linear->sRGB, done by hand
    // because three.js only tone-maps when drawing to the screen
    this.copyMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, exposure: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `uniform sampler2D t; uniform float exposure; varying vec2 vUv;
        vec3 neutral(vec3 color){ const float S = 0.76; const float D = 0.15; float x = min(color.r, min(color.g, color.b)); float off = x < 0.08 ? x - 6.25*x*x : 0.04; color -= off;
          float peak = max(color.r, max(color.g, color.b)); if (peak < S) return color; float d = 1. - S; float np = 1. - d*d/(peak + d - S); color *= np/peak; float g = 1. - 1./(D*(peak-np)+1.); return mix(color, vec3(np), g); }
        vec3 srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - 0.055, step(0.0031308, c)); }
        void main(){ vec3 c = texture2D(t, vUv).rgb * exposure; gl_FragColor = vec4(srgb(neutral(c)), 1.); }` });
    this.mixMat = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D a,b; uniform float k; varying vec2 vUv; void main(){ gl_FragColor=mix(texture2D(a,vUv),texture2D(b,vUv),k); }' });
    this.bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.35, 0.5, 1.6);
    this.aoCache = new Map();
  }
  gMat(code, map, alphaTest) {
    const k = code + ':' + (map ? map.uuid : '-');
    if (!this.gMats.has(k)) this.gMats.set(k, new THREE.ShaderMaterial({ vertexShader: gVert, fragmentShader: gFrag, side: THREE.DoubleSide, uniforms: { code: { value: code }, map: { value: map }, useMap: { value: map ? 1 : 0 }, alphaTest: { value: alphaTest || 0.5 } } }));
    return this.gMats.get(k);
  }
  pass(mat, target, uniforms = {}) { Object.entries(uniforms).forEach(([k, v]) => (mat.uniforms[k].value = v)); this.quad.material = mat; this.renderer.setRenderTarget(target); this.renderer.render(this.qScene, this.qCam); }
  ao(scene, camera) {
    const key = camera.uuid + scene.uuid;
    if (!this.aoCache.has(key)) { const p = new GTAOPass(scene, camera, W, H); p.output = GTAOPass.OUTPUT.Default; p.blendIntensity = 1.0; p.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.2, thickness: 1.5, scale: 1.0, samples: 12 }); p.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 }); p.setGBuffer(this.gbuf.depthTexture, this.gbuf.texture); this.aoCache.set(key, p); }
    return this.aoCache.get(key);
  }
  // Render one shot state to target (linear HDR -> graded sRGB in `out`)
  render(scene, camera, opts, out) {
    const r = this.renderer; camera.updateMatrixWorld();
    // 1) G-buffer with per-object codes (characters use their texture alpha)
    const saved = [];
    const hidden = []; scene.traverse(o => { if (o.userData.fx && o.visible) { o.visible = false; hidden.push(o); } });
    scene.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && o.visible) { saved.push([o, o.material]); const ud = o.userData; const m = ud.card ? this.gMat(CHAR, ud.cardTex, 0.5) : this.gMat(ud.ink === false ? NATURAL : (ud.code ?? INKABLE), ud.alphaMap || null, 0.5); o.material = m; } });
    const bg = scene.background, fog = scene.fog; scene.background = null; scene.fog = null;
    r.setClearColor(0x000000, 0); r.setRenderTarget(this.gbuf); r.clear(); r.render(scene, camera);
    saved.forEach(([o, m]) => (o.material = m)); scene.background = bg; scene.fog = fog;
    hidden.forEach(o => (o.visible = true));
    // 2) beauty (MSAA)
    r.setRenderTarget(this.beauty); r.clear(); r.render(scene, camera);
    // 3) ambient occlusion (multiplied onto beauty) using our G-buffer
    const ao = this.ao(scene, camera); ao.gtaoMaterial.uniforms.cameraNear.value = camera.near; ao.gtaoMaterial.uniforms.cameraFar.value = camera.far;
    ao.blendIntensity = opts.ao ?? 1.0;
    ao.render(r, this.rtA, this.beauty, 0, false);
    // 4) ink on man-made geometry
    this.pass(this.inkMat, this.rtB, { tColor: this.rtA.texture, tG: this.gbuf.texture, tD: this.gbuf.depthTexture, near: camera.near, far: camera.far, strength: opts.ink ?? 1, width: opts.inkWidth ?? 1 });
    // 5) background-only depth of field (very slight)
    this.pass(this.blurMat, this.half, { t: this.rtB.texture, dir: new THREE.Vector2(1.6 / (W / 2), 0) });
    this.pass(this.blurMat, this.half2, { t: this.half.texture, dir: new THREE.Vector2(0, 1.6 / (H / 2)) });
    this.pass(this.dofMat, this.rtA, { tColor: this.rtB.texture, tBlur: this.half2.texture, tD: this.gbuf.depthTexture, focus: opts.focus ?? 4, range: opts.focusRange ?? 8, amount: opts.dof ?? 0.85, near: camera.near, far: camera.far });
    // 6) bloom only from real brightness (threshold high)
    this.bloom.strength = opts.bloom ?? 0.35; this.bloom.threshold = opts.bloomThreshold ?? 1.6;
    this.bloom.render(r, this.rtB, this.rtA, 0, false); // writes into rtA
    // 7) tone map + sRGB, then grade + vignette
    this.pass(this.copyMat, this.rtB, { t: this.rtA.texture, exposure: opts.exposure ?? 1 });
    const gr = opts.grade || {};
    this.pass(this.gradeMat, out, { t: this.rtB.texture, sat: gr.sat ?? 1.08, contrast: gr.contrast ?? 1.04, vig: gr.vig ?? 0.8, bottom: gr.bottom ?? 0.68, exposure: gr.exposure ?? 1, tint: new THREE.Vector3(...(gr.tint || [1, 1, 1])), lift: new THREE.Vector3(...(gr.lift || [0.03, 0.03, 0.04])) });
  }
}

// ---------- character cards ----------
// A flat cut-out standing in the world at real size; faces the camera (yaw), feet planted.
export class Card {
  constructor(spec, { w = 1.8, h = 2.5, emissive = 0.42, maxPx = 2048 } = {}) {
    this.spec = spec; this.w = w; this.h = h; this.maxPx = maxPx;
    this.canvas = document.createElement('canvas'); this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2 - 0.05, 0);
    this.mat = new THREE.MeshStandardMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, metalness: 0, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: emissive, alphaToCoverage: true });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    this.mesh.userData = { card: true, cardTex: this.tex };
    this.group = new THREE.Group(); this.group.add(this.mesh);
    // contact shadow at the feet (small, soft; allowed by the rules)
    const cs = document.createElement('canvas'); cs.width = cs.height = 64; const c2 = cs.getContext('2d'); const gr = c2.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(20,18,30,0.55)'); gr.addColorStop(1, 'rgba(20,18,30,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, 64, 64);
    this.contact = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.28), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false }));
    this.contact.rotation.x = -Math.PI / 2; this.contact.position.y = 0.006; this.contact.userData.ink = false; this.contact.userData.fx = true; this.contact.renderOrder = 1; this.group.add(this.contact);
  }
  // pose: character pose; light: 2D light model; camera: to face and to pick resolution
  update(pose, light, camera, { tilt = 0, contact = true, ppmOverride } = {}) {
    const wp = new THREE.Vector3(); this.group.getWorldPosition(wp);
    const toCam = new THREE.Vector3().subVectors(camera.position, wp);
    const yawToCam = Math.atan2(toCam.x, toCam.z);
    this.mesh.rotation.set(0, 0, 0); this.mesh.rotation.y = yawToCam - this.group.rotation.y;
    const elev = Math.atan2(toCam.y - 1, Math.hypot(toCam.x, toCam.z));
    this.mesh.rotation.x = -Math.max(0, elev) * tilt; this.mesh.rotation.order = 'YXZ';
    this.contact.visible = contact;
    // resolution from on-screen size
    const dist = Math.max(0.3, toCam.length());
    const ppmScreen = H / (2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    let ppm = ppmOverride || Math.min(this.maxPx / this.h, Math.max(120, ppmScreen * 1.3));
    ppm = Math.round(ppm / 20) * 20;
    const cw = Math.round(this.w * ppm), ch = Math.round(this.h * ppm);
    if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch; this.tex.dispose(); }
    const ctx = this.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cw, ch);
    ctx.setTransform(ppm, 0, 0, ppm, cw / 2, ch - 0.05 * ppm);
    this.last = drawCharacter(ctx, this.spec, pose, light);
    this.tex.needsUpdate = true;
  }
  // world position of a point given in card metres (for attaching 3D props to hands)
  worldPoint(x, y) { const v = new THREE.Vector3(x, y - 0.05 + 0.05, 0); this.mesh.updateMatrixWorld(); return this.mesh.localToWorld(v.add(new THREE.Vector3(0, 0, 0))); }
}

// Light model for a card from the scene: key direction in screen space + rims from nearby lights.
export function cardLight(camera, sunDir, wp, practicals = [], base = {}) {
  const m = new THREE.Matrix4().copy(camera.matrixWorldInverse);
  const s = sunDir.clone().transformDirection(m); // direction TO the sun, in camera space
  let dir = [s.x, s.y]; const n = Math.hypot(...dir) || 1; dir = [dir[0] / n, dir[1] / n];
  const rims = [...(base.rims || [])];
  for (const p of practicals) {
    const d = p.pos.clone().sub(wp); const dist = d.length(); if (dist > p.range) continue;
    const c = d.transformDirection(m); const k = (1 - dist / p.range) * p.amt; if (k <= 0.02) continue;
    rims.push({ dir: [c.x / (Math.hypot(c.x, c.y) || 1), c.y / (Math.hypot(c.x, c.y) || 1)], color: p.color, amt: Math.min(0.8, k) });
  }
  return { key: '#fff6e8', shade: '#6172a0', shadeAmt: 0.42, tint: null, tintAmt: 0, ...base, dir, rims };
}
