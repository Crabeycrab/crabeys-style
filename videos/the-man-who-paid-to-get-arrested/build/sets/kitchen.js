// His tiny kitchen at night (shots 14-17): the phone plan, the doubled bill, the napkin maths.
// Table centred at (0, 0.76, 0), 0.9 x 0.65 m; window on the back wall (z = -1.6) with rain; pendant lamp over the table.
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph, tbox, wallWithHoles, signTex, plane } from '../lib/build.js';
import { wallpaper, planks, checker, painted, canvasTex, rng, strokes, grime } from '../lib/paint.js';
import { K, E, S, clamp, lerp, bounce, blink, nod } from '../lib/anim.js';

export function buildKitchen() {
  const S0 = new THREE.Scene(); S0.background = new THREE.Color('#090b14'); const add = (...o) => { o.forEach(x => S0.add(x)); return o[0]; }; const r = rng(515);
  const TY = 0.76;
  const fl = checker(31, { a: '#6a7a6a', b: '#d8d0b8', n: 10 }); fl.repeat.set(1.5, 1.5);
  add(mesh(new THREE.PlaneGeometry(3.4, 3.4), M(fl, { rough: 0.5 }), 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  add(mesh(new THREE.PlaneGeometry(3.6, 3.6), M(painted(17, '#e6dcc0', { grimeAmt: 0.1 }), { rough: 0.95 }), 0, 2.45, 0, { rot: [Math.PI / 2, 0, 0], cast: false }));
  const wp = wallpaper(23, { base: '#b8c8a8', motif: '#5a7a8a' });
  const back = wallWithHoles(3.6, 2.6, 0.15, [{ x0: 1.2, x1: 2.4, y0: 1.0, y1: 2.1 }], [M('#d8cdb0'), M('#d8cdb0'), M('#d8cdb0'), M('#d8cdb0'), M(wp, { rough: 0.9 }), M(wp)], { uvW: 1.6, uvH: 2.6 }); back.position.set(-1.8, 0, -1.65); add(back);
  const side = (x, ry) => { const w = wallWithHoles(3.6, 2.6, 0.15, [], [M('#d8cdb0'), M('#d8cdb0'), M('#d8cdb0'), M('#d8cdb0'), M(wp, { rough: 0.9 }), M(wp, { rough: 0.9 })], { uvW: 1.6, uvH: 2.6 }); w.rotation.y = ry; w.position.set(x, 0, ry > 0 ? 1.8 : -1.8); add(w); };
  side(-1.7, Math.PI / 2); side(1.7, Math.PI / 2);
  // window: frame, rain streaks running down the glass, city lights beyond
  const cityT = canvasTex('city', 512, 400, (c, w, h) => { const rr = rng(7); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1230'); g.addColorStop(1, '#2a2440'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) { const bx = i * 30 + rr() * 10, bh = 80 + rr() * 200; c.fillStyle = '#121626'; c.fillRect(bx, h - bh, 28, bh); for (let k = 0; k < 20; k++) if (rr() < 0.4) { c.fillStyle = rr() < 0.7 ? '#ffcf7a' : '#9fd0ff'; c.fillRect(bx + 4 + (k % 3) * 8, h - bh + 8 + Math.floor(k / 3) * 14, 5, 7); } } });
  add(plane(1.6, 1.4, M(cityT, { emissive: '#ffffff', ei: 0.9, rough: 1 }), 0, 1.55, -2.4));
  add(boxB(1.24, 0.06, 0.12, M('#efe8d6'), 0, 0.97, -1.58)); add(boxB(1.24, 0.06, 0.12, M('#efe8d6'), 0, 2.06, -1.58)); for (const x of [-0.6, 0, 0.6]) add(boxB(0.06, 1.1, 0.12, M('#efe8d6'), x, 1.0, -1.58));
  const rainT = canvasTex('rainglass', 256, 256, (c, w) => { c.clearRect(0, 0, w, w); const rr = rng(2); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(200,220,255,${0.25 + rr() * 0.35})`; c.beginPath(); c.ellipse(rr() * w, rr() * w, 1.5 + rr() * 2, 2 + rr() * 4, 0, 0, 7); c.fill(); } for (let i = 0; i < 10; i++) { c.strokeStyle = 'rgba(200,220,255,0.3)'; c.lineWidth = 2; const x = rr() * w; c.beginPath(); c.moveTo(x, rr() * w * 0.4); c.lineTo(x + (rr() - 0.5) * 6, w); c.stroke(); } });
  const glass = add(plane(1.15, 1.05, new THREE.MeshStandardMaterial({ map: rainT, transparent: true, roughness: 0.1, depthWrite: false }), 0, 1.53, -1.6)); glass.userData.fx = true;
  // furniture: fridge, stove + kettle, shelf with jars, calendar, chairs
  add(boxB(0.62, 1.6, 0.62, M(painted(41, '#e8ecef', { grimeAmt: 0.2 }), { rough: 0.35 }), -1.3, 0, -1.2)); add(boxB(0.04, 0.4, 0.04, M('#bbb', { metal: 0.8 }), -1.0, 0.9, -0.88));
  add(boxB(0.6, 0.9, 0.6, M('#f0ede4', { rough: 0.4 }), 1.3, 0, -1.25)); for (const [x, z] of [[1.15, -1.35], [1.45, -1.35], [1.15, -1.1], [1.45, -1.1]]) add(cyl(0.08, 0.08, 0.01, M('#2a2a2e'), x, 0.9, z));
  const kettle = add(sph(0.11, M('#c8323a', { rough: 0.3 }), 1.15, 1.0, -1.1)); kettle.scale.y = 0.9;
  add(boxB(1.0, 0.03, 0.22, M(planks(42, { base: '#8a5a2b', n: 2 })), 1.1, 1.65, -1.48)); for (let i = 0; i < 5; i++) add(cyl(0.05, 0.05, 0.14, M(['#e8b33c', '#c88a3a', '#d8d0c0', '#9fd06a', '#c8323a'][i], { rough: 0.3 }), 0.7 + i * 0.18, 1.68, -1.48));
  const calT = canvasTex('cal', 200, 260, (c, w, h) => { c.fillStyle = '#f6f1e2'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8323a'; c.fillRect(0, 0, w, 50); c.fillStyle = '#fff'; c.font = 'bold 30px DejaVu Sans'; c.textAlign = 'center'; c.fillText('MAY', w / 2, 36); c.fillStyle = '#333'; c.font = '14px DejaVu Sans'; for (let i = 0; i < 31; i++) c.fillText(String(i + 1), 20 + (i % 7) * 27, 80 + Math.floor(i / 7) * 34); c.strokeStyle = '#c8323a'; c.lineWidth = 3; c.beginPath(); c.arc(20 + 27 * 6, 80 + 34 * 3 - 5, 14, 0, 7); c.stroke(); });
  add(plane(0.3, 0.39, M(calT, { rough: 0.8 }), -1.62, 1.45, -0.3, { rot: [0, Math.PI / 2, 0] }));
  // the table: oilcloth top, bills, calculator, mug, the phone and the contract
  const oil = canvasTex('oilcloth', 512, 512, (c, w) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#f2efe6' : '#c8443a'; c.fillRect(x * 64, y * 64, 64, 64); } c.globalAlpha = 0.35; for (let y = 0; y < 8; y++) { c.fillStyle = '#f2efe6'; c.fillRect(0, y * 64 + 24, w, 16); } c.globalAlpha = 1; strokes(c, 0, 0, w, w, '#000', 200, rng(3), 0.06, 30); }); oil.repeat.set(1.3, 1);
  const table = new THREE.Group(); add(table);
  table.add(boxB(0.95, 0.04, 0.7, M(oil, { rough: 0.35 }), 0, TY - 0.04, 0)); for (const [x, z] of [[-0.42, -0.3], [0.42, -0.3], [-0.42, 0.3], [0.42, 0.3]]) table.add(boxB(0.05, TY - 0.04, 0.05, M('#7a4a24'), x, 0, z));
  const chair = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g); const cm = M('#8a5a2b', { rough: 0.5 }); g.add(boxB(0.42, 0.04, 0.4, cm, 0, 0.44, 0)); for (const [a, b] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) g.add(boxB(0.035, 0.44, 0.035, cm, a, 0, b)); g.add(boxB(0.42, 0.45, 0.03, cm, 0, 0.48, -0.19)); return g; };
  chair(0, -0.55, 0); chair(0.75, 0, -Math.PI / 2);
  for (let i = 0; i < 7; i++) add(boxB(0.2, 0.004, 0.28, M(['#f6f2e6', '#f0dcd8', '#e8eef6'][i % 3], { rough: 0.8 }), -0.32 + (r() - 0.5) * 0.04, TY + i * 0.005, -0.2 + (r() - 0.5) * 0.04, { rot: [0, (r() - 0.5) * 0.4, 0] }));
  add(boxB(0.08, 0.015, 0.13, M('#2a2a2e', { rough: 0.4 }), 0.36, TY, 0.18)); add(boxB(0.065, 0.002, 0.03, M('#9ad06a', { emissive: '#8ac85a', ei: 0.6 }), 0.36, TY + 0.016, 0.15, { cast: false }));
  add(cyl(0.04, 0.04, 0.09, M('#3a72c8', { rough: 0.4 }), -0.02, TY, -0.26));
  // the phone: screen texture changes from $19.99 to $39.98 (a flip on "double")
  const phoneCanvas = document.createElement('canvas'); phoneCanvas.width = 360; phoneCanvas.height = 720; const pctx = phoneCanvas.getContext('2d'); const phoneTex = new THREE.CanvasTexture(phoneCanvas); phoneTex.colorSpace = THREE.SRGBColorSpace;
  const drawPhone = (price, flip) => { const c = pctx, w = 360, h = 720; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1f3b8a'); g.addColorStop(1, '#3a1f6a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.85)'; c.font = 'bold 30px DejaVu Sans'; c.textAlign = 'center'; c.fillText('MY PLAN', w / 2, 90); c.fillStyle = '#fff'; c.font = 'bold 34px DejaVu Sans'; c.fillText('Monthly bill', w / 2, 260);
    c.save(); c.translate(w / 2, 360); c.scale(1, Math.max(0.05, Math.abs(Math.cos(flip * Math.PI)))); c.fillStyle = price > 30 ? '#ff6b6b' : '#7fffb0'; c.font = 'bold 92px DejaVu Sans'; c.fillText('$' + price.toFixed(2), 0, 32); c.restore(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.font = '22px DejaVu Sans'; c.fillText('/month', w / 2, 430); c.fillStyle = 'rgba(255,255,255,0.15)'; for (let i = 0; i < 4; i++) c.fillRect(40, 500 + i * 40, w - 80, 22); phoneTex.needsUpdate = true; };
  drawPhone(19.99, 0);
  const phone = new THREE.Group(); phone.position.set(0.25, TY, -0.08); phone.rotation.y = -0.25; add(phone);
  phone.add(boxB(0.085, 0.01, 0.17, M('#1a1a1e', { rough: 0.25, metal: 0.3 }), 0, 0, 0)); phone.add(plane(0.075, 0.15, M(phoneTex, { emissive: '#ffffff', emissiveMap: phoneTex, ei: 1.6, rough: 0.2 }), 0, 0.0105, 0, { rot: [-Math.PI / 2, 0, 0] }));
  phone.children[1].material.emissiveMap = phoneTex; phone.children[1].userData.ink = false;
  const phoneLight = new THREE.PointLight('#8aa8ff', 0.6, 1.2, 2); phoneLight.position.set(0.25, TY + 0.15, -0.08); add(phoneLight);
  // the contract: a sheet of tiny unreadable fine print that unrolls off the table and across the floor
  const fineT = canvasTex('fineprint', 256, 2048, (c, w, h) => { const rr = rng(9); c.fillStyle = '#f6f2e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2a3a'; c.font = 'bold 22px DejaVu Sans'; c.textAlign = 'center'; c.fillText('AGREEMENT', w / 2, 40); for (let y = 70; y < h - 10; y += 7) { let x = 14; while (x < w - 14) { const lw = 4 + rr() * 16; c.fillStyle = `rgba(40,40,60,${0.4 + rr() * 0.4})`; c.fillRect(x, y, lw, 3); x += lw + 3; } } c.fillStyle = '#2a2a3a'; c.font = 'italic 14px DejaVu Serif'; c.fillText('sign here ________', w / 2, h - 16); }, { repeat: [1, 1] });
  const contract = new THREE.Group(); add(contract);
  const flatSheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), M(fineT, { rough: 0.85, side: THREE.DoubleSide })); flatSheet.castShadow = true; flatSheet.receiveShadow = true; contract.add(flatSheet);
  const roll = cyl(0.025, 0.025, 0.21, M(fineT, { rough: 0.85 }), 0, 0, 0, { rot: [0, 0, Math.PI / 2] }); contract.add(roll);
  const setContract = (u) => { // u 0..1: unrolled length from 0.18 (on table) to 2.0 m (across the floor)
    const L = 0.2 + u * 2.6; const onTable = Math.min(L, 0.47); const x0 = -0.3, z0 = -0.12; // table part runs toward +z (edge at z=0.35)
    flatSheet.geometry.dispose(); const pts = []; const segs = 40; const tex = []; for (let i = 0; i <= segs; i++) { const s = i / segs * L; let p; if (s <= onTable) p = [x0, TY + 0.004, z0 + s]; else if (s <= onTable + 0.74) { const k = (s - onTable) / 0.74; p = [x0, TY + 0.004 - k * (TY - 0.002) - 0.02 * Math.sin(k * Math.PI), z0 + onTable + 0.06 * Math.sin(k * Math.PI / 2)]; } else p = [x0, 0.003, z0 + onTable + 0.06 + (s - onTable - 0.74)]; pts.push(p); }
    const pos = [], uv = [], idx = []; pts.forEach((p, i) => { pos.push(p[0] - 0.105, p[1], p[2], p[0] + 0.105, p[1], p[2]); uv.push(0, 1 - i / segs * L / 2.8, 1, 1 - i / segs * L / 2.8); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); flatSheet.geometry = g;
    const end = pts[pts.length - 1]; roll.position.set(end[0], end[1] + 0.025, end[2] + 0.01); roll.rotation.set(0, 0, Math.PI / 2); roll.rotation.x = u * 30; roll.scale.setScalar(1 - u * 0.5); };
  setContract(0);
  // the napkin: drawing appears stroke by stroke (RENT up arrows vs JAIL = $0, three plates, circled)
  const napCanvas = document.createElement('canvas'); napCanvas.width = 512; napCanvas.height = 512; const nctx = napCanvas.getContext('2d'); const napTex = new THREE.CanvasTexture(napCanvas); napTex.colorSpace = THREE.SRGBColorSpace;
  const drawNapkin = (p) => { const c = nctx, w = 512; c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(200,190,170,0.5)'; c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, w); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); }
    c.fillStyle = '#2a2a4a'; c.strokeStyle = '#2a2a4a'; c.lineCap = 'round'; c.lineWidth = 7; const reveal = (txt, x, y, t0, size = 62) => { const k = clamp((p - t0) / 0.12); if (k <= 0) return; c.save(); c.beginPath(); c.rect(x - 10, y - size, (c.measureText(txt).width + 20) * k + 1, size * 1.4); c.clip(); c.font = `bold ${size}px DejaVu Sans`; c.fillText(txt, x, y); c.restore(); };
    c.font = 'bold 62px DejaVu Sans'; reveal('RENT', 40, 110, 0.0); for (let i = 0; i < 3; i++) if (p > 0.1 + i * 0.04) { const x = 250 + i * 60; c.beginPath(); c.moveTo(x, 110); c.lineTo(x, 50); c.moveTo(x - 18, 70); c.lineTo(x, 50); c.lineTo(x + 18, 70); c.stroke(); }
    c.beginPath(); c.moveTo(30, 150 + 0); if (p > 0.25) { c.lineTo(30 + 450 * clamp((p - 0.25) / 0.08), 150); c.stroke(); }
    reveal('JAIL = $0', 40, 240, 0.33);
    for (let i = 0; i < 3; i++) { const k = clamp((p - 0.55 - i * 0.1) / 0.1); if (k > 0) { const x = 110 + i * 140, y = 370; c.beginPath(); c.arc(x, y, 48, 0, Math.PI * 2 * k); c.stroke(); if (k > 0.9) { c.beginPath(); c.arc(x, y, 22, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x - 70, y - 30); c.lineTo(x - 70, y + 30); c.moveTo(x + 70, y - 30); c.lineTo(x + 70, y + 30); c.stroke(); } } }
    const ck = clamp((p - 0.88) / 0.1); if (ck > 0) { c.strokeStyle = '#c8323a'; c.lineWidth = 9; c.beginPath(); c.ellipse(250, 300, 230, 150, -0.05, -1.4, -1.4 + Math.PI * 2 * ck); c.stroke(); }
    napTex.needsUpdate = true; };
  drawNapkin(0);
  const napkin = add(plane(0.26, 0.26, M(napTex, { rough: 0.9 }), 0.03, TY + 0.003, 0.12, { rot: [-Math.PI / 2, 0, 0.08] })); napkin.receiveShadow = true;
  const pencil = add(cyl(0.005, 0.005, 0.16, M('#e8b33c', { rough: 0.5 }), 0, 0, 0)); pencil.castShadow = true;
  // his hand holding the pencil, a flat cut-out lying over the napkin (seen from above)
  const handT = canvasTex('handTop', 256, 256, (c, w) => { c.clearRect(0, 0, w, w); c.lineJoin = 'round'; const sk = '#fbf1e8', ink = '#2a1c14'; c.fillStyle = '#d9a42e'; c.strokeStyle = ink; c.lineWidth = 7; c.beginPath(); c.moveTo(200, 256); c.lineTo(250, 150); c.lineTo(256, 256); c.closePath(); c.fill(); c.beginPath(); c.roundRect(150, 150, 110, 120, 30); c.fill(); c.stroke(); c.fillStyle = sk; c.beginPath(); c.ellipse(140, 130, 62, 52, -0.5, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(92, 92, 26, 16, -0.7, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(108, 160, 22, 14, 0.3, 0, 7); c.fill(); c.stroke(); });
  const hand = add(plane(0.13, 0.13, new THREE.MeshStandardMaterial({ map: handT, transparent: true, alphaTest: 0.5, roughness: 0.9 }), 0, 0, 0, { rot: [-Math.PI / 2, 0, 0] })); hand.castShadow = true;
  // pendant lamp (warm) over the table: the key light at night
  add(cyl(0.004, 0.004, 0.75, M('#222'), 0, 1.7, 0)); add(mesh(new THREE.ConeGeometry(0.22, 0.2, 24, 1, true), M('#2f6b4a', { rough: 0.4, side: THREE.DoubleSide }), 0, 1.72, 0));
  add(sph(0.045, M('#fff0c8', { emissive: '#ffd27a', ei: 7 }), 0, 1.66, 0, { cast: false }));
  const lamp = new THREE.SpotLight('#ffc878', 5, 4, 1.05, 0.55, 2); lamp.position.set(0, 1.65, 0); lamp.target.position.set(0, 0, 0); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -0.0015; add(lamp, lamp.target);
  add(new THREE.HemisphereLight('#3a4a7a', '#201820', 0.4));
  const winL = new THREE.RectAreaLight('#7f9fff', 1.6, 1.1, 1.0); winL.position.set(0, 1.55, -1.55); winL.lookAt(0, 1.2, 0); add(winL);
  const sunDir = new THREE.Vector3(0.0, 1, 0.1).normalize();
  // kettle steam
  const puffTex = canvasTex('puff', 128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }, { repeat: [1, 1] });
  const steam = []; for (let i = 0; i < 6; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })); sp.userData.fx = true; add(sp); steam.push({ sp, ph: i / 6 }); }
  const state = {}; const props = {};
  const nedSeat = [0, 0, 0.58];
  const nightLight = { key: '#ffd8a0', shade: '#3a4878', shadeAmt: 0.5, tint: '#ffc880', tintAmt: 0.18 };
  const world = { scene: S0, sunDir: new THREE.Vector3(0, 1, 0.2).normalize(), practicals: [{ pos: new THREE.Vector3(0, 1.65, 0), color: '#ffc878', range: 1.8, amt: 0.4 }, { pos: new THREE.Vector3(0, 1.4, -1.6), color: '#7f9fff', range: 3, amt: 0.4 }], state, props, charLight: nightLight,
    update(t) { kettle.rotation.z = Math.sin(t * 25) * 0.004; steam.forEach(({ sp, ph }, i) => { const u = (t * 0.25 + ph) % 1; sp.position.set(1.18 + u * 0.15, 1.15 + u * 0.6, -1.1); const s = 0.08 + u * 0.3; sp.scale.set(s, s, 1); sp.material.opacity = 0.45 * Math.sin(u * Math.PI); }); },
    // 14: top-down over the table: phone glowing beside the contract; on "fine print" the contract unrolls off the edge
    shot14(f, land, next, camera) { hand.visible = false; const fine = Math.round(35.68 * 30); drawPhone(19.99, 0); setContract(E.inOutCubic(clamp((f - fine + 4) / 40))); drawNapkin(0); napkin.visible = false; pencil.visible = false;
      return { cam: camera(f, land, next, { pos: [-0.04, 1.32, 0.62], tgt: [-0.04, TY - 0.06, 0.02], fov: 52 }, { pos: [0, 0.5, 0.6], tgt: [0, 0, 0], fov: 8 }, { pos: [0.15, -0.6, -0.4], tgt: [0.25, 0, -0.15] }),
        chars: {}, opts: { focus: 1.4, focusRange: 3, exposure: 1.1, grade: { vig: 0.55, bottom: 0.62 } } }; },
    // 15: close on the phone; the price flips to $39.98 on "double"; he pops in shock behind it
    shot15(f, land, next, camera) { hand.visible = false; const dbl = Math.round(37.38 * 30); const flip = clamp((f - dbl + 3) / 6); drawPhone(flip > 0.5 ? 39.98 : 19.99, flip < 1 ? flip : 0); setContract(1); napkin.visible = false; pencil.visible = false;
      return { cam: camera(f, land, next, { pos: [0.4, TY + 0.17, 0.3], tgt: [0.14, TY + 0.16, -0.62], fov: 56 }, { pos: [0, 0.6, 0.2], tgt: [0, 0, 0], fov: 10 }, { pos: [-0.1, 0.1, 0.2] }, { bumps: [dbl] }),
        chars: { ned: { pos: [0.0, 0, -0.62], face: [0.3, 0.6], pose: () => ({ sit: 'chair', seatH: 0.46, expr: f > dbl + 2 ? { surprised: 0.7, scared: 0.3 } : { tired: 0.6, neutral: 0.4 }, blink: blink(f, 11), headBounce: bounce(f, dbl + 2, { h: 0.18 }), glassesSlide: f > dbl + 4 ? 0.3 : 0, armL: { target: [-0.2, 0.85] }, armR: { target: [0.22, 0.85] } }) } },
        opts: { focus: 0.45, focusRange: 0.6, dof: 0.7, exposure: 1.1, grade: { vig: 0.55, bottom: 0.62 } } }; },
    // 16: medium: he scribbles on a napkin under the warm pendant lamp, rain on the window behind
    shot16(f, land, next, camera) { hand.visible = false; drawPhone(39.98, 0); setContract(1); drawNapkin(clamp((f - land) / 120) * 0.25); napkin.visible = true; pencil.visible = false;
      return { cam: camera(f, land, next, { pos: [0.75, 1.3, 1.55], tgt: [-0.05, 1.0, -0.55], fov: 48 }, { pos: [0.3, 0.25, 0.4] }, { pos: [-0.5, 0.6, -1.0], tgt: [-0.15, -0.6, 0.1] }),
        chars: { ned: { pos: [0.0, 0, -0.62], face: [0.1, 1.0], pose: () => ({ sit: 'chair', seatH: 0.46, lean: 0.25, expr: { determined: 0.7, confused: 0.3 }, blink: blink(f, 11), headPitch: -0.25, look: [0, -0.6], armR: { target: [0.12 + Math.sin(f / 2.2) * 0.03, 0.82 + Math.cos(f / 3.1) * 0.015], hand: 'dot', holds: { type: 'pen', ang: -0.9 } }, armL: { target: [-0.18, 0.8] } }) } },
        opts: { focus: 1.7, focusRange: 3, exposure: 1.1, grade: { vig: 0.55, bottom: 0.6 } } }; },
    // 17: top-down insert on the napkin: RENT up up up vs JAIL = $0, three plates on "three meals", circled; delighted
    shot17(f, land, next, camera) { const three = Math.round(41.22 * 30); const p = f < three ? lerp(0.25, 0.53, clamp((f - land) / (three - land))) : lerp(0.55, 1.0, clamp((f - three) / 38)); drawNapkin(p); setContract(1); napkin.visible = true;
      // pencil tip follows the current stroke
      const tipX = 0.03 + (p < 0.55 ? (p - 0.25) * 0.3 - 0.06 : -0.08 + ((p - 0.55) / 0.33) * 0.16), tipZ = 0.12 + (p < 0.55 ? -0.05 : 0.04); pencil.visible = true; pencil.position.set(tipX + 0.03, TY + 0.06, tipZ + 0.05); pencil.rotation.set(0.9, 0.4, 0.3); hand.visible = true; hand.position.set(tipX + 0.07, TY + 0.05, tipZ + 0.1); hand.rotation.set(-Math.PI / 2, 0, 0.3);
      return { cam: camera(f, land, next, { pos: [0.03, TY + 0.62, 0.24], tgt: [0.03, TY, 0.12], fov: 42 }, { pos: [0.4, 0.6, 0.6], tgt: [0, 0, 0], fov: 10 }, { pos: [0, 0.5, 0.4] }),
        chars: {}, opts: { focus: 0.55, focusRange: 1, exposure: 1.1, grade: { vig: 0.6, bottom: 0.65 } } }; },
  };
  return world;
}
