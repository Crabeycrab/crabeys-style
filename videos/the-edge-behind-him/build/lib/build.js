// Small building helpers: materials and closed, complete primitives.
import * as THREE from 'three';
import { canvasTex, rng } from './paint.js';

export function M(c, o = {}) { // material from a colour or a texture
  const p = { roughness: o.rough ?? 0.85, metalness: o.metal ?? 0 };
  if (c && c.isTexture) p.map = c; else p.color = new THREE.Color(c ?? '#ffffff');
  if (o.color && c && c.isTexture) p.color = new THREE.Color(o.color);
  if (o.emissive) { p.emissive = new THREE.Color(o.emissive); p.emissiveIntensity = o.ei ?? 1; }
  if (o.rmap) p.roughnessMap = o.rmap;
  if (o.transparent) { p.transparent = true; p.opacity = o.opacity ?? 0.5; p.depthWrite = o.depthWrite ?? false; }
  if (o.side) p.side = o.side;
  const m = o.physical ? new THREE.MeshPhysicalMaterial({ ...p, clearcoat: o.clearcoat ?? 0, clearcoatRoughness: o.ccr ?? 0.2, envMapIntensity: o.envI ?? 1 }) : new THREE.MeshStandardMaterial(p);
  if (o.envMap) m.envMap = o.envMap;
  return m;
}
export function mesh(geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true;
  if (o.ink === false) m.userData.ink = false; if (o.rot) m.rotation.set(...o.rot); if (o.scale) m.scale.set(...o.scale);
  return m;
}
export const box = (w, h, d, mat, x, y, z, o) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, o); // y = bottom
export function boxB(w, h, d, mat, x, y, z, o) { return box(w, h, d, mat, x, y + h / 2, z, o); }
export const cyl = (rt, rb, h, mat, x, y, z, o = {}) => mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 20), mat, x, y + h / 2, z, o);
export const sph = (r, mat, x, y, z, o = {}) => mesh(new THREE.SphereGeometry(r, o.seg ?? 20, o.seg2 ?? 14), mat, x, y, z, o);
// UV-scaled box: texture repeats per metre so painted detail keeps real scale
export function tbox(w, h, d, tex, perM, x, y, z, o = {}) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv; const n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)); const sx = nx > 0.5 ? d : w, sy = ny > 0.5 ? d : h; uv.setXY(i, uv.getX(i) * sx * perM, uv.getY(i) * sy * perM); }
  return mesh(g, M(tex, o), x, y + h / 2, z, o);
}
// wall with rectangular holes (doors/windows): built from strips so it stays closed and solid
export function wallWithHoles(len, h, thick, holes, mat, o = {}) {
  const g = new THREE.Group(); const segs = [];
  const xs = [0, ...holes.flatMap(hh => [hh.x0, hh.x1]), len].sort((a, b) => a - b);
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i], b = xs[i + 1]; if (b - a < 1e-3) continue; const mid = (a + b) / 2;
    const hole = holes.find(hh => mid > hh.x0 && mid < hh.x1);
    if (!hole) segs.push([a, b, 0, h]); else { if (hole.y0 > 0) segs.push([a, b, 0, hole.y0]); if (hole.y1 < h) segs.push([a, b, hole.y1, h]); }
  }
  for (const [a, b, y0, y1] of segs) {
    const geo = new THREE.BoxGeometry(b - a, y1 - y0, thick); const uv = geo.attributes.uv, pos = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + (a + b) / 2) / (o.uvW || len), (pos.getY(i) + (y0 + y1) / 2) / (o.uvH || h));
    const m = new THREE.Mesh(geo, mat); m.position.set((a + b) / 2, (y0 + y1) / 2, 0); m.castShadow = m.receiveShadow = true; g.add(m);
  }
  return g;
}
// text/sign texture painted by hand (slightly uneven lettering)
export function signTex(text, { w = 512, h = 128, bg = '#1f3b6e', fg = '#f3ead2', font = 'bold 72px DejaVu Sans', border = '#c9a54a', seed = 1, sub = null } = {}) {
  return canvasTex('sign' + text + bg + fg + w + h, w, h, (ctx) => {
    const r = rng(seed); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) { ctx.globalAlpha = 0.05; ctx.fillStyle = r() < 0.5 ? '#fff' : '#000'; ctx.fillRect(r() * w, r() * h, 3 + r() * 12, 2); } ctx.globalAlpha = 1;
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = h * 0.06; ctx.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); }
    ctx.fillStyle = fg; ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const chars = [...text]; const tw = ctx.measureText(text).width; let x = w / 2 - tw / 2;
    for (const c of chars) { const cw = ctx.measureText(c).width; ctx.save(); ctx.translate(x + cw / 2, (sub ? h * 0.4 : h / 2) + (r() - 0.5) * 3); ctx.rotate((r() - 0.5) * 0.05); ctx.fillText(c, 0, 0); ctx.restore(); x += cw; }
    if (sub) { ctx.font = `bold ${Math.round(h * 0.18)}px DejaVu Sans`; ctx.fillText(sub, w / 2, h * 0.75); }
  }, { repeat: [1, 1] });
}
export function plane(w, h, mat, x, y, z, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); if (o.rot) m.rotation.set(...o.rot); m.castShadow = o.cast ?? false; m.receiveShadow = true; if (o.ink === false) m.userData.ink = false; return m; }
export { THREE };
