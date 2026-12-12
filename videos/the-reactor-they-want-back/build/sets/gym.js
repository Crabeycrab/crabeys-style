// GYM (720, 0, 0): the Cedar Bend High School gymnasium, set up for the town meeting about the restart (st.mode 'meeting')
// and, later, the plant's smaller public safety meetings (st.mode 'safety'). Metres, everything relative to O.
//   Room: x -16..16, z -42..0, ceiling 10 m. The FRONT is -z (stage end), the BACK wall is z = 0 (entrance).
//   Looking from the back toward the stage, +x is on the right.
//   Floor: glossy varnished maple with a live planar reflection, painted court (centre z = -20, long axis z, x +-7.62,
//     z -32.8..-7.2), royal-blue keys and border, a gold-and-blue RIVERHAWKS centre logo.
//   Side walls x = +-16: painted cinder block, pull-out wooden bleachers (7 rows, x +-10.6..16, z -33.5..-6.5),
//     championship banners above them, high windows (y 6.4..8.8) at z -33, -29, ... -9. The afternoon sun ('indoor'
//     light comes from +x +z) shines through the RIGHT (+x) windows: dusty sun shafts cross the room and land as warm
//     window-shaped patches on the right chair block, the centre aisle (by the mic) and the front wall.
//   Front: proscenium wall at z = -36 with the school name, a stage (floor 1.2 m, z -42..-36) with red velvet curtains,
//     a big projector screen (st.slide) hanging over it, a lectern and two flags. On the court in front of the stage:
//     a long folding table (z -30, x +-3.7, 0.75 m) with a blue skirt, white top cloth, name cards, water bottles,
//     gooseneck mics, papers; three chairs behind it for the engineers (they face +z, toward the crowd); PA speakers on
//     tripods; an easel with a restart-plan poster. The front hoop is raised to the ceiling.
//   Audience: rows of grey folding chairs facing -z, seat top 0.45 m, row pitch 0.95 m, front row z = -25.2, two blocks
//     of 8 seats (x +-1.15 .. +-5.07, 0.56 m apart) either side of a 1.8 m centre aisle. 'meeting': 16 rows (to
//     z = -10.95); 'safety': 4 rows of 5 per side and a banner over the stage. A standing microphone in the aisle
//     (stand at z = -18.9; the speaker stands at z = -18.35 facing -z). An AV cart with the projector in the right side
//     aisle (x 6.3, z -13).
//   Back wall z = 0: two double doors (x -8.8 and +8.8) with glowing EXIT signs, blue wall pads under the lowered back
//     hoop, a scoreboard (glowing digits) above, a trophy case (right), the coffee urn table (back left, x -12.5), a
//     sign-in table (x 5.6), chair dollies, a ball rack, a bulletin board. Wall clock on the front wall (left).
//   Ceiling: corrugated deck, white steel bar joists every 2.5 m, two spiral ducts, a rolled-up divider curtain,
//     24 high-bay lamps (glowing, bloom).
// State (st): mode 'meeting' | 'safety'; slide 'title' | 'safety' | 'fuel' (default: 'title' in a meeting, 'safety'
//   at a safety meeting); mic 0 | 1 | 'feedback' (off / live: green LED and a soft warm glow / feedback: a pulsing red
//   glow, red PA LEDs); shafts (default true; sun shafts and dust are drawn only at time 'indoor'); refl (0..1.5 floor
//   reflection strength, default 1).
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { wallWithHoles } from '../lib/build.js';

export const SPOTS = {
  mic: [0, 0, -18.35],             // Rosa at the aisle microphone, facing -z (the table); the stand is at z -18.9
  micStand: [0, 0, -18.9],
  eng1: [-2.2, 0, -30.8], eng2: [0, 0, -30.8], eng3: [2.2, 0, -30.8],   // engineers seated behind the table (seat 0.45), facing +z
  engStand: [0.9, 0, -31.3],       // an engineer standing behind the table (e.g. pointing at the screen)
  front1: [-2.27, 0, -25.2], front2: [-1.71, 0, -25.2], front3: [-1.15, 0, -25.2],   // front-row seats (facing -z, seat 0.45)
  front4: [1.15, 0, -25.2], front5: [1.71, 0, -25.2], front6: [2.27, 0, -25.2],
  back1: [-1.15, 0, -10.95], back2: [-2.27, 0, -10.95], back3: [1.71, 0, -10.95], back4: [3.39, 0, -10.95],
  back5: [-1.71, 0, -11.9], back6: [1.15, 0, -11.9], back7: [2.83, 0, -11.9], back8: [-3.39, 0, -12.85],
  back9: [1.71, 0, -12.85], back10: [-2.27, 0, -13.8],                      // back-row seats (meeting mode only)
  aisle: [0, 0, -13.5], aisleBack: [0, 0, -8.6], aisleFront: [0, 0, -23.8],  // standing / walking in the centre aisle
  standBack1: [-3.2, 0, -7.6], standBack2: [3.4, 0, -7.0], standBack3: [-6.5, 0, -6.2],   // people standing at the back
  coffee: [-12.5, 0, -2.0],        // at the coffee urn table, facing +z (the table is against the back wall)
  coffee2: [-11.3, 0, -2.6],
  signIn: [5.6, 0, -3.1],
  bleacherL: [-11.0, 0.61, -18], bleacherR: [11.0, 0.61, -22],   // first bleacher bench (seat top ~0.73 m above the floor)
  lectern: [-6.5, 1.2, -37.0],     // on the stage behind the lectern, facing +z
};
export const CAMS = {
  wide: { pos: [3.2, 3.1, -3.2], tgt: [-0.4, 1.7, -30], fov: 56 },          // wide from the back over the crowd to the stage
  wideLow: { pos: [-1.2, 1.5, -6.0], tgt: [0.2, 1.8, -30], fov: 50 },       // from the back of the aisle
  stage: { pos: [-3.6, 2.9, -33.2], tgt: [1.0, 1.2, -12], fov: 56 },        // from the stage end over the table toward the crowd
  mic: { pos: [1.35, 1.5, -21.2], tgt: [0, 1.32, -18.4], fov: 42 },         // mic medium: Rosa at the mic, the crowd and back wall behind
  micBack: { pos: [-1.1, 1.55, -15.6], tgt: [0.1, 1.45, -24], fov: 46 },    // over Rosa's shoulder toward the table
  table: { pos: [1.1, 1.45, -26.4], tgt: [0, 1.25, -31], fov: 46 },         // table medium: the three engineers, the screen behind
  frontRow: { pos: [0.5, 1.15, -28.2], tgt: [-1.6, 0.95, -25.0], fov: 44 }, // front-row medium (from the table side)
  coffee: { pos: [-10.0, 1.5, -6.0], tgt: [-12.6, 1.2, -1.2], fov: 46 },
};

export async function build(K, O) {
  const { prop, need, pbr, tiled, pbox, mesh, box, cyl, sph, glowM, glass, paint, metal, canvasTex, rng, L, TL, PH } = K;
  const g = new THREE.Group(); g.position.copy(O); K.add(g);
  const X = O.x, Z = O.z;
  const add = o => { g.add(o); return o; };
  const fx = o => { o.userData.fx = true; o.userData.ink = false; o.castShadow = false; o.receiveShadow = false; return o; };
  const noInk = o => { o.userData.ink = false; return o; };
  await need(['wall_clock', 'fire_alarm', 'korean_fire_extinguisher_01', 'metal_jug', 'clipboard', 'office_notepads', 'plastic_crate_01', 'binder_notebook', 'security_camera_01', 'cardboard_box_01', 'metal_trash_can', 'anthurium_botany_01']);

  // ---------- materials ----------
  const BLUE = '#1f56c8', GOLD = '#f4b820', CREAM = '#f1e8d4';
  const lam = (name) => { const t = TL.load(`${PH}tex/${name}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const blockNoise = canvasTex('gymBlockPaint', 256, 256, (c, w, h) => { const r = rng(7); c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2400; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '90,80,70'},0.05)`; c.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 6); } });
  const blockM = (col) => { const m = pbr('concrete_block_wall', { color: col, rough: 0.75, normal: 1.4, envI: 0.35 }); m.map = blockNoise; m.aoMap = null; return m; };
  const wallCream = blockM(CREAM), wallBlue = blockM('#2a62d4'), wallGold = blockM(GOLD);
  const velvet = (col) => pbr('velour_velvet', { color: col, rough: 1, normal: 1.2, envI: 0.25, side: THREE.DoubleSide });
  const vinyl = (col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.38, normalMap: lam('leather_red_02/nor'), roughnessMap: lam('leather_red_02/rough'), envMapIntensity: 0.6 });
  const pine = pbr('coated_pine', { color: '#ffe2b8', rough: 0.55, envI: 0.55 });
  const stageWood = pbr('wood_floor', { color: '#ffd8b0', rough: 0.4, envI: 0.6 });
  const white = paint('#f4f2ec', 0.5), steelW = new THREE.MeshStandardMaterial({ color: '#e8e8e4', roughness: 0.45, metalness: 0.6, envMapIntensity: 0.7 });
  const dark = paint('#1c1d22', 0.55), chrome = metal('#e6e8ea', 0.18), steel = metal('#9aa0a6', 0.4), alu = metal('#c8ccd0', 0.3);
  const orange = paint('#ff5a12', 0.35), blueP = paint(BLUE, 0.4), goldP = paint(GOLD, 0.35);

  // ---------- floor: varnished maple + painted court + a live planar reflection ----------
  const FW = 32, FD = 42;
  const floorGeo = new THREE.PlaneGeometry(FW, FD, 1, 1);
  { const uv = floorGeo.attributes.uv, p = floorGeo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getY(i) / 1.15, p.getX(i) / 1.15); }   // boards run along the court (z)
  const floorMat = pbr('laminate_floor_02', { color: '#ffd9a4', rough: 0.55, normal: 0.6, envI: 0.12 });
  floorMat.aoMap = null;
  // court paint, drawn in court coordinates (x -9.5..9.5, z -35..-5)
  const CX0 = -9.5, CXW = 19, CZ0 = -35, CZL = 30;
  const courtTex = canvasTex('gymCourt', 2048, 3234, (c, w, h) => {
    const px = x => (x - CX0) / CXW * w, pz = z => (1 - (z - CZ0) / CZL) * h, m = w / CXW;
    c.clearRect(0, 0, w, h);
    const hw = 7.62, z0 = -32.8, z1 = -7.2, lw = 0.05 * m;
    // blue out-of-bounds border band
    c.fillStyle = 'rgba(31,86,200,0.92)'; c.fillRect(px(-hw - 1.1), pz(z1 + 1.1), (2 * hw + 2.2) * m, (z1 - z0 + 2.2) * m);
    c.clearRect(px(-hw), pz(z1), 2 * hw * m, (z1 - z0) * m);
    // keys (lanes) painted blue, gold edges
    for (const [zb, dir] of [[z0, 1], [z1, -1]]) {
      const kz = zb + dir * 5.79; c.fillStyle = 'rgba(31,86,200,0.9)'; c.fillRect(px(-1.83), pz(Math.max(zb, kz)), 3.66 * m, 5.79 * m);
      c.strokeStyle = 'rgba(255,255,255,0.97)'; c.lineWidth = lw; c.strokeRect(px(-1.83), pz(Math.max(zb, kz)), 3.66 * m, 5.79 * m);
      // free-throw circle
      c.beginPath(); c.arc(px(0), pz(kz), 1.83 * m, 0, Math.PI * 2); c.stroke();
      // three-point arc (6.02 m from the basket) with straight corners
      const bz = zb + dir * 1.6; c.beginPath(); const a0 = Math.asin(6.4 / 6.75 > 1 ? 1 : 0.95);
      c.moveTo(px(-6.4), pz(zb)); c.lineTo(px(-6.4), pz(bz + dir * 1.2));
      const R = 6.75 * m, cy = pz(bz); const ang = Math.acos(6.4 / 6.75);
      if (dir > 0) c.arc(px(0), cy, R, Math.PI - ang, ang, true); else c.arc(px(0), cy, R, Math.PI + ang, -ang, false);
      c.lineTo(px(6.4), pz(zb)); c.stroke(); void a0;
      // lane hash marks
      for (const d of [2.13, 3.05, 3.96, 4.88]) for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.fillRect(px(s > 0 ? 1.83 : -2.03), pz(zb + dir * d) - lw, 0.2 * m, lw * 2); }
    }
    // boundary and half-court lines, centre circle
    c.strokeStyle = '#ffffff'; c.lineWidth = lw * 1.2; c.strokeRect(px(-hw), pz(z1), 2 * hw * m, (z1 - z0) * m);
    c.beginPath(); c.moveTo(px(-hw), pz(-20)); c.lineTo(px(hw), pz(-20)); c.stroke();
    c.beginPath(); c.arc(px(0), pz(-20), 1.83 * m, 0, Math.PI * 2); c.stroke();
    // centre logo: gold disc, blue ring, a hawk's head and the team name
    const cx = px(0), cy = pz(-20), R = 1.75 * m;
    c.fillStyle = 'rgba(244,184,32,0.95)'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
    c.strokeStyle = 'rgba(31,86,200,0.97)'; c.lineWidth = 0.26 * m; c.beginPath(); c.arc(cx, cy, R - 0.13 * m, 0, 7); c.stroke();
    c.save(); c.translate(cx, cy); c.scale(m / 100, m / 100);
    c.fillStyle = '#1f56c8'; c.beginPath(); c.moveTo(-70, 40); c.bezierCurveTo(-80, -40, -10, -95, 55, -70); c.bezierCurveTo(95, -55, 110, -20, 120, 5); c.lineTo(70, 0); c.bezierCurveTo(60, 25, 40, 45, 10, 60); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(40, -35, 13, 0, 7); c.fill(); c.fillStyle = '#10204a'; c.beginPath(); c.arc(43, -35, 6, 0, 7); c.fill();
    c.fillStyle = '#f4b820'; c.beginPath(); c.moveTo(95, -38); c.lineTo(132, 6); c.lineTo(88, -4); c.closePath(); c.fill();
    c.fillStyle = '#1f56c8'; c.font = 'bold 44px DejaVu Sans'; c.textAlign = 'center'; c.fillText('RIVERHAWKS', 0, 110);
    c.restore();
    // baseline lettering
    c.save(); c.fillStyle = 'rgba(255,255,255,0.95)'; c.font = `bold ${Math.round(0.62 * m)}px DejaVu Sans`; c.textAlign = 'center';
    c.fillText('CEDAR BEND', px(0), pz(z1 + 0.25)); c.translate(px(0), pz(z0 - 0.25)); c.rotate(Math.PI); c.fillText('CEDAR BEND', 0, 0); c.restore();
    // scuffs: a few dark sneaker marks
    const r = rng(3); c.strokeStyle = 'rgba(30,20,10,0.10)'; for (let i = 0; i < 260; i++) { c.lineWidth = 1 + r() * 3; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 40, x + (r() - 0.5) * 70, y + (r() - 0.5) * 70); c.stroke(); }
  }, { aniso: 8 });
  courtTex.wrapS = courtTex.wrapT = THREE.ClampToEdgeWrapping;
  const refl = new Reflector(new THREE.PlaneGeometry(1, 1), { textureWidth: 960, textureHeight: 540, clipBias: 0.003 });
  const FU = { tMirror: { value: refl.getRenderTarget().texture }, mirrorMatrix: { value: refl.material.uniforms.textureMatrix.value }, reflK: { value: 1 }, tCourt: { value: courtTex } };
  floorMat.customProgramCacheKey = () => 'gymFloorV1';
  floorMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, FU);
    sh.vertexShader = 'uniform mat4 mirrorMatrix; varying vec4 vMirror; varying vec2 vCourt;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vMirror = mirrorMatrix * vec4(transformed, 1.0);
      vCourt = vec2((transformed.x - (${CX0.toFixed(2)})) / ${CXW.toFixed(2)}, ((-21.0 - transformed.y) - (${CZ0.toFixed(2)})) / ${CZL.toFixed(2)});`);
    sh.fragmentShader = 'uniform sampler2D tMirror, tCourt; uniform float reflK; varying vec4 vMirror; varying vec2 vCourt;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
      { float lw = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        if (vCourt.x > 0.0 && vCourt.x < 1.0 && vCourt.y > 0.0 && vCourt.y < 1.0) { vec4 cp = texture2D(tCourt, vCourt); cp.rgb = pow(cp.rgb, vec3(2.2)); diffuseColor.rgb = mix(diffuseColor.rgb, cp.rgb * (0.78 + 0.45 * lw), cp.a * 0.92); } }`)
      .replace('#include <opaque_fragment>', `{ vec2 muv = vMirror.xy / vMirror.w + normal.xy * 0.006; vec3 rc = vec3(0.0); float ws = 0.0;
        for (int i = -4; i <= 4; i++) { float fi = float(i); float wgt = 1.0 - abs(fi) / 5.0; rc += texture2D(tMirror, muv + vec2(0.0009 * fi, 0.0036 * fi)).rgb * wgt; ws += wgt; }
        rc /= ws; float nv = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0); float F = 0.05 + 0.95 * pow(1.0 - nv, 4.0);
        outgoingLight += rc * reflK * mix(0.10, 0.80, F) * clamp(1.45 - roughnessFactor, 0.35, 1.2); }
      #include <opaque_fragment>`);
  };
  const floor = mesh(floorGeo, floorMat, 0, 0, -FD / 2, { rot: [-Math.PI / 2, 0, 0], cast: false }); add(floor);
  floor.onBeforeRender = (renderer, scene, camera) => {
    if (floor.material !== floorMat || FU.reflK.value <= 0) return;   // only in the beauty pass (the G-buffer pass swaps materials)
    refl.matrixWorld.copy(floor.matrixWorld); floor.visible = false; refl.onBeforeRender(renderer, scene, camera); floor.visible = true;
  };

  // ---------- walls ----------
  const H = 10, WT = 0.3;
  const winZ = [-33, -29, -25, -21, -17, -13, -9], WIN_W = 2.8, WIN_Y0 = 6.4, WIN_Y1 = 8.8;
  for (const s of [-1, 1]) {   // side walls with the high window openings
    const holes = winZ.map(z => ({ x0: (s > 0 ? -z : z + 42) - WIN_W / 2, x1: (s > 0 ? -z : z + 42) + WIN_W / 2, y0: WIN_Y0, y1: WIN_Y1 }));
    // local x runs along the wall: for +x wall local x = -z (0..42), for -x wall local x = z + 42
    const upper = wallWithHoles(42, H - 2.4, WT, holes.map(h => ({ ...h, y0: h.y0 - 2.4, y1: h.y1 - 2.4 })), wallCream, { uvW: 2, uvH: 2 });
    upper.position.set(s * (16 + WT / 2), 2.4, s > 0 ? 0 : -42); upper.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; add(upper);
    add(pbox(WT, 2.2, 42, wallBlue, 2, s * (16 + WT / 2), 0, -21)); add(pbox(WT + 0.02, 0.2, 42, wallGold, 2, s * (16 + WT / 2), 2.2, -21));
    // window frames, mullions, glass (no shadow from the glass, so the sun comes through)
    for (const z of winZ) {
      const fxw = s * (16 - 0.02);
      for (const [dy, hh] of [[WIN_Y0, 0.12], [WIN_Y1 - 0.12, 0.12], [(WIN_Y0 + WIN_Y1) / 2 - 0.05, 0.1]]) add(box(0.16, hh, WIN_W, white, fxw, dy + hh / 2, z));
      for (const dz of [-WIN_W / 2 + 0.06, -WIN_W / 6, WIN_W / 6, WIN_W / 2 - 0.06]) add(box(0.16, WIN_Y1 - WIN_Y0, 0.08, white, fxw, (WIN_Y0 + WIN_Y1) / 2, z + dz));
      add(box(0.5, 0.08, WIN_W + 0.3, white, s * (16 - 0.2), WIN_Y0 - 0.04, z));   // sill
      const gp = mesh(new THREE.PlaneGeometry(WIN_W, WIN_Y1 - WIN_Y0), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, roughness: 0.05, envMapIntensity: 1.2, side: THREE.DoubleSide }), s * (16 + 0.05), (WIN_Y0 + WIN_Y1) / 2, z, { rot: [0, Math.PI / 2, 0], cast: false });
      gp.castShadow = false; noInk(gp); add(gp);
    }
  }
  // back wall z = 0 with two double doors
  const doorX = [-8.8, 8.8];
  { const holes = doorX.map(x => ({ x0: x + 16 - 1.0, x1: x + 16 + 1.0, y0: 0, y1: 2.3 }));
    const bwU = wallWithHoles(32, H - 2.4, WT, [], wallCream, { uvW: 2, uvH: 2 }); bwU.position.set(-16, 2.4, WT / 2); add(bwU);
    const bwL = wallWithHoles(32, 2.4, WT, holes, wallBlue, { uvW: 2, uvH: 2 }); bwL.position.set(-16, 0, WT / 2); add(bwL);
    add(box(32, 0.2, WT + 0.02, wallGold, 0, 2.3, WT / 2));
    for (const x of doorX) {
      add(box(2.2, 0.12, 0.2, steelW, x, 2.36, -0.02)); for (const dx of [-1.06, 1.06]) add(box(0.1, 2.3, 0.2, steelW, x + dx, 1.15, -0.02));
      for (const dx of [-0.5, 0.5]) { add(box(0.98, 2.26, 0.06, paint('#2a5fd0', 0.35), x + dx, 1.13, 0.06)); add(box(0.32, 0.5, 0.02, glass(), x + dx, 1.62, 0.03));
        add(box(0.78, 0.06, 0.08, chrome, x + dx, 1.0, -0.03)); }
      // EXIT sign
      const ex = canvasTex('gymExit', 256, 96, (c, w, h) => { c.fillStyle = '#101010'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff2a1a'; c.font = 'bold 70px DejaVu Sans'; c.textAlign = 'center'; c.fillText('EXIT', w / 2, 74); });
      add(box(0.62, 0.26, 0.1, paint('#e8e6e0', 0.4), x, 2.62, -0.05)); const es = mesh(new THREE.PlaneGeometry(0.56, 0.21), new THREE.MeshBasicMaterial({ map: ex, color: new THREE.Color(2.4, 2.4, 2.4) }), x, 2.75, -0.105, { rot: [0, Math.PI, 0], cast: false }); noInk(es); es.userData.glow = { color: '#ff3020', intensity: 0.25, range: 2.5 }; add(es);
    }
  }
  // front (proscenium) wall z = -36 with the stage opening x -9..9, y 0..6.6
  { const fw = wallWithHoles(32, H, WT, [{ x0: 7, x1: 25, y0: 0, y1: 6.6 }], wallCream, { uvW: 2, uvH: 2 }); fw.position.set(-16, 0, -36 - WT / 2); add(fw);
    add(pbox(14.3 - 7.3, 2.2, WT + 0.02, wallBlue, 2, -12.5, 0, -36 - WT / 2)); add(pbox(14.3 - 7.3, 2.2, WT + 0.02, wallBlue, 2, 12.5, 0, -36 - WT / 2));
    // wooden proscenium trim
    for (const x of [-9.15, 9.15]) add(pbox(0.3, 6.9, 0.36, pine, 1, x, 0, -35.95)); add(pbox(18.6, 0.36, 0.36, pine, 1, 0, 6.6, -35.95));
    // painted school name over the stage
    const nm = canvasTex('gymSchool', 2048, 200, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = 'bold 120px DejaVu Sans'; c.textAlign = 'center'; c.lineWidth = 14; c.strokeStyle = '#f4b820'; c.strokeText('CEDAR BEND RIVERHAWKS', w / 2, 140); c.fillStyle = '#1f56c8'; c.fillText('CEDAR BEND RIVERHAWKS', w / 2, 140); });
    add(noInk(mesh(new THREE.PlaneGeometry(16, 1.56), new THREE.MeshStandardMaterial({ map: nm, transparent: true, roughness: 0.6, envMapIntensity: 0.4 }), 0, 8.0, -35.84, { cast: false })));
  }
  // ceiling: corrugated deck
  { const deck = pbr('corrugated_iron', { color: '#f2f0ea', rough: 0.6, envI: 0.4 }); add(mesh(tiled(new THREE.PlaneGeometry(32.6, 42.6), 42.6, 32.6, 1.6), deck, 0, H, -21, { rot: [Math.PI / 2, 0, Math.PI / 2], cast: false }));
    add(box(33, 0.4, 43, paint('#d8d4cc', 0.8), 0, H + 0.2, -21)); }   // the roof slab (keeps the sun out)

  // ---------- roof structure: white bar joists across x every 2.5 m, two spiral ducts, divider curtain, high-bay lamps ----------
  { const jz = []; for (let z = -40; z <= -1; z += 2.5) jz.push(z);
    const chordG = new THREE.BoxGeometry(32, 0.1, 0.14), webG = new THREE.CylinderGeometry(0.022, 0.022, 1.0, 6);
    const chords = new THREE.InstancedMesh(chordG, steelW, jz.length * 2), webs = new THREE.InstancedMesh(webG, steelW, jz.length * 32);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let ci = 0, wi = 0;
    jz.forEach(z => { for (const y of [H - 0.15, H - 1.0]) { m4.makeTranslation(0, y, z); chords.setMatrixAt(ci++, m4); }
      for (let k = 0; k < 32; k++) { const x = -16 + (k + 0.5); e.set(0, 0, (k % 2 ? 1 : -1) * Math.atan2(1, 0.85)); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, H - 0.575, z), q, new THREE.Vector3(1, Math.hypot(1, 0.85), 1)); webs.setMatrixAt(wi++, m4); } });
    chords.castShadow = webs.castShadow = true; chords.receiveShadow = webs.receiveShadow = true; add(chords); add(webs);
    // spiral ducts
    const ductT = pbr('corrugated_iron', { color: '#e4e6e8', rough: 0.35, envI: 0.9 }); ductT.metalness = 0.7;
    for (const x of [-6.5, 6.5]) { add(mesh(tiled(new THREE.CylinderGeometry(0.42, 0.42, 40, 24, 1, true), 2.6, 40, 0.5), ductT, x, H - 1.45, -21, { rot: [Math.PI / 2, 0, 0] }));
      for (let z = -39; z <= -3; z += 4) { add(box(0.9, 0.04, 0.05, steelW, x, H - 1.9, z)); for (const dx of [-0.45, 0.45]) add(box(0.02, 0.9, 0.02, steelW, x + dx, H - 1.45, z)); }
      for (let z = -37; z <= -5; z += 8) add(box(0.5, 0.12, 0.5, alu, x, H - 1.92, z)); }
    // rolled-up divider curtain across the gym at centre court
    add(mesh(new THREE.CylinderGeometry(0.32, 0.32, 31.6, 24), vinyl('#1f56c8'), 0, H - 1.9, -20, { rot: [0, 0, Math.PI / 2] }));
    for (let x = -14; x <= 14; x += 4) add(cyl(0.01, 0.01, 1.6, steel, x, H - 1.9, -20));
    // high-bay lamps (4 x 6), glowing
    const lampXs = [-10.5, -3.5, 3.5, 10.5], lampZs = [-37, -31, -25, -19, -13, -7]; const n = lampXs.length * lampZs.length;
    const bowlG = new THREE.LatheGeometry([new THREE.Vector2(0.06, 0.5), new THREE.Vector2(0.12, 0.44), new THREE.Vector2(0.2, 0.3), new THREE.Vector2(0.34, 0.08), new THREE.Vector2(0.37, 0)], 24);
    const bowls = new THREE.InstancedMesh(bowlG, new THREE.MeshStandardMaterial({ color: '#d8dade', roughness: 0.22, metalness: 0.9, side: THREE.DoubleSide, envMapIntensity: 1.1 }), n);
    const discs = new THREE.InstancedMesh(new THREE.CircleGeometry(0.34, 24), glowM('#fff2d6', 4.2), n), cords = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 5), dark, n);
    let li = 0; for (const x of lampXs) for (const z of lampZs) { m4.makeTranslation(x, H - 2.0, z); bowls.setMatrixAt(li, m4); q.setFromEuler(e.set(Math.PI / 2, 0, 0)); m4.compose(new THREE.Vector3(x, H - 1.98, z), q, new THREE.Vector3(1, 1, 1)); discs.setMatrixAt(li, m4); m4.makeTranslation(x, H - 1.0, z); cords.setMatrixAt(li, m4); li++; }
    noInk(discs); discs.castShadow = false; bowls.castShadow = false; cords.castShadow = false; add(bowls); add(discs); add(cords);
    for (const z of [-34, -22, -10]) L(X + 0, H - 2.4, Z + z, '#fff0d8', 1.4, 16);
  }

  // ---------- bleachers on both sides (pulled out) ----------
  const BL0 = 10.6, ROWD = 0.76, RISE = 0.3, NROW = 7, BZ0 = -33.5, BZ1 = -6.5, BLEN = BZ1 - BZ0, BZC = (BZ0 + BZ1) / 2;
  { const bench = pbr('laminate_floor_02', { color: '#ffe0b0', rough: 0.35, envI: 0.5 });
    for (const s of [-1, 1]) {
      for (let k = 0; k < NROW; k++) {
        const xIn = BL0 + k * ROWD, h = RISE * k;
        if (k > 0) add(pbox(ROWD, h, BLEN, pine, 1.2, s * (xIn + ROWD / 2), 0, BZC));   // deck block, top = foot level of row k
        const bx = xIn + ROWD - 0.16, by = h + 0.43;   // seat plank at the back of row k
        add(pbox(0.32, 0.05, BLEN, bench, 1.2, s * bx, by - 0.05, BZC));
        add(box(0.3, 0.03, BLEN, dark, s * bx, by - 0.08, BZC));
        for (let z = BZ0 + 0.6; z < BZ1; z += 2.4) add(box(0.06, 0.38, 0.05, steel, s * bx, h + 0.2, z));   // seat brackets
      }
      add(pbox(16 - (BL0 + NROW * ROWD), RISE * NROW, BLEN, pine, 1.2, s * ((BL0 + NROW * ROWD + 16) / 2), 0, BZC));   // top platform to the wall
      // steel end frames and aisle rails
      for (const z of [BZ0 - 0.03, BZ1 + 0.03]) for (let k = 0; k < NROW; k++) add(box(ROWD, RISE * (k + 1) + 0.43, 0.06, paint('#3a3e46', 0.5), s * (BL0 + k * ROWD + ROWD / 2), (RISE * (k + 1) + 0.43) / 2, z));
      for (const z of [-20, BZ0 + 0.3, BZ1 - 0.3]) { const r0 = new THREE.Vector3(s * BL0, 1.1, z), r1 = new THREE.Vector3(s * (BL0 + NROW * ROWD), RISE * NROW + 1.0, z);
        const tube = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(r0, r1), 4, 0.025, 8), chrome); add(tube); add(cyl(0.025, 0.025, 1.1, chrome, s * BL0, 0, z));
        for (let k = 1; k < NROW; k++) add(box(ROWD - 0.02, 0.03, 1.0, goldP, s * (BL0 + k * ROWD + ROWD / 2), RISE * k, z)); }
    }
  }

  // ---------- championship banners and wall details ----------
  { const items = [['BOYS BASKETBALL', 'DISTRICT 3', 'CHAMPIONS', '1979'], ['GIRLS VOLLEYBALL', 'STATE', 'FINALISTS', '1998'], ['WRESTLING', 'LEAGUE', 'CHAMPIONS', '2011'], ['GIRLS BASKETBALL', 'DISTRICT 3', 'CHAMPIONS', '2016'],
      ['CROSS COUNTRY', 'LEAGUE', 'CHAMPIONS', '2004'], ['BOYS SOCCER', 'DISTRICT 3', 'RUNNERS-UP', '1986'], ['SOFTBALL', 'STATE', 'CHAMPIONS', '2009'], ['FOOTBALL', 'LEAGUE', 'CHAMPIONS', '1992'], ['SWIMMING', 'DISTRICT 3', 'CHAMPIONS', '2019'], ['TRACK & FIELD', 'LEAGUE', 'CHAMPIONS', '2022']];
    let bi = 0;
    for (const s of [-1, 1]) for (const z of [-31, -27, -23, -15, -11]) {
      const it = items[bi % items.length], blue = bi % 3 !== 1; bi++;
      const t = canvasTex('gymBan' + bi, 256, 420, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = blue ? '#1f56c8' : '#f4b820'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h * 0.82); c.lineTo(w / 2, h); c.lineTo(0, h * 0.82); c.closePath(); c.fill();
        c.strokeStyle = blue ? '#f4b820' : '#1f56c8'; c.lineWidth = 10; c.beginPath(); c.moveTo(12, 12); c.lineTo(w - 12, 12); c.lineTo(w - 12, h * 0.81); c.lineTo(w / 2, h - 14); c.lineTo(12, h * 0.81); c.closePath(); c.stroke();
        c.fillStyle = blue ? '#ffffff' : '#10307a'; c.textAlign = 'center'; c.font = 'bold 26px DejaVu Sans'; c.fillText(it[0], w / 2, 70, w - 30); c.font = 'bold 30px DejaVu Sans'; c.fillText(it[1], w / 2, 130, w - 30); c.fillText(it[2], w / 2, 170, w - 30);
        c.fillStyle = blue ? '#f4b820' : '#10307a'; c.font = 'bold 76px DejaVu Sans'; c.fillText(it[3], w / 2, 270);
        const r = rng(bi); for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},0.05)`; c.fillRect(r() * w, r() * h, 2, 2); } });
      const bn = mesh(new THREE.PlaneGeometry(1.25, 2.05), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.5, roughness: 0.95, envMapIntensity: 0.3, side: THREE.DoubleSide }), s * (16 - 0.03), 4.95, z, { rot: [0, -s * Math.PI / 2, 0], cast: false });
      noInk(bn); add(bn); add(cyl(0.02, 0.02, 1.4, goldP, s * (16 - 0.06), 5.97, z, { rot: [Math.PI / 2, 0, 0] }));
    }
  }

  // ---------- back wall: pads, scoreboard, trophy case, bulletin board, fountain ----------
  { const pads = canvasTex('gymPads', 2048, 384, (c, w, h) => { c.fillStyle = '#1f56c8'; c.fillRect(0, 0, w, h); for (let k = 1; k < 8; k++) { c.fillStyle = 'rgba(10,20,60,0.55)'; c.fillRect(k * w / 8 - 3, 0, 6, h); c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(k * w / 8 + 3, 0, 3, h); }
      c.fillStyle = '#f4b820'; c.font = 'bold 190px DejaVu Sans'; c.textAlign = 'center'; c.fillText('RIVERHAWKS', w / 2, 255); });
    const pm = vinyl('#ffffff'); pm.map = pads; add(box(9.6, 1.85, 0.1, pm, 0, 1.15, -0.05));
    // scoreboard
    const sb = canvasTex('gymScore', 1024, 440, (c, w, h) => { c.fillStyle = '#0b0b0d'; c.fillRect(0, 0, w, h); c.fillStyle = '#ececec'; c.font = 'bold 52px DejaVu Sans'; c.textAlign = 'center'; c.fillText('HOME', 170, 80); c.fillText('GUEST', 854, 80); c.fillText('PERIOD', 512, 330);
      const seg = (txt, x, y, sz, col) => { c.font = `bold ${sz}px DejaVu Sans Mono`; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 18; c.fillText(txt, x, y); c.shadowBlur = 0; };
      seg('00', 170, 230, 150, '#ff3a1c'); seg('00', 854, 230, 150, '#ff3a1c'); seg('12:00', 512, 200, 140, '#ffb21c'); seg('1', 512, 410, 80, '#ff3a1c');
      c.fillStyle = '#ececec'; c.font = 'bold 30px DejaVu Sans'; c.fillText('BONUS', 170, 300); c.fillText('FOULS', 854, 300); seg('0', 170, 380, 70, '#ff3a1c'); seg('0', 854, 380, 70, '#ff3a1c'); });
    add(box(5.6, 2.5, 0.35, paint('#14161c', 0.4), 0, 5.6, -0.2)); add(noInk(mesh(new THREE.PlaneGeometry(5.3, 2.28), new THREE.MeshBasicMaterial({ map: sb, color: new THREE.Color(1.9, 1.9, 1.9) }), 0, 6.85, -0.38, { rot: [0, Math.PI, 0], cast: false })));
    const sp = canvasTex('gymScoreTop', 1024, 128, (c, w, h) => { c.fillStyle = '#1f56c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4b820'; c.font = 'bold 84px DejaVu Sans'; c.textAlign = 'center'; c.fillText('RIVERHAWKS', w / 2, 96); });
    add(box(5.6, 0.7, 0.3, new THREE.MeshStandardMaterial({ map: sp, roughness: 0.4 }), 0, 8.1, -0.2));
    L(X, 6.8, Z - 1.2, '#ffb070', 0.5, 4);
    // trophy case (right of door 2): wooden cabinet, glass front, lit shelves with gold trophies
    { const tc = new THREE.Group(); tc.position.set(13.2, 0, -0.35); add(tc);
      tc.add(pbox(3.2, 0.9, 0.6, pine, 1, 0, 0, 0)); tc.add(pbox(3.2, 0.12, 0.6, pine, 1, 0, 2.3, 0)); for (const dx of [-1.56, 1.56]) tc.add(pbox(0.08, 1.4, 0.6, pine, 1, dx, 0.9, 0));
      tc.add(box(3.1, 1.4, 0.02, paint('#20345a', 0.8), 0, 1.6, 0.27));
      for (const y of [0.92, 1.42, 1.88]) tc.add(box(3.1, 0.02, 0.5, glass(), 0, y, 0));
      const gold = metal('#f2c04a', 0.25), r = rng(8);
      for (let i = 0; i < 16; i++) { const x = -1.35 + (i % 8) * 0.38 + r() * 0.05, y = i < 8 ? 0.93 : 1.43, sc = 0.7 + r() * 0.5; tc.add(box(0.12 * sc, 0.06 * sc, 0.12 * sc, paint('#2a2a2e', 0.4), x, y + 0.03 * sc, -0.05)); tc.add(cyl(0.015 * sc, 0.02 * sc, 0.16 * sc, gold, x, y + 0.06 * sc, -0.05)); tc.add(mesh(new THREE.SphereGeometry(0.055 * sc, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), gold, x, y + 0.27 * sc, -0.05, { rot: [Math.PI, 0, 0] })); }
      tc.add(mesh(new THREE.SphereGeometry(0.12, 16, 10), metal('#f2c04a', 0.2), 0.6, 2.02, -0.05)); tc.add(cyl(0.05, 0.08, 0.14, gold, 0.6, 1.89, -0.05));
      const tg = mesh(new THREE.PlaneGeometry(3.1, 1.4), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.03, envMapIntensity: 1.5 }), 0, 1.6, -0.3, { rot: [0, Math.PI, 0], cast: false }); noInk(tg); tc.add(tg);
      const strip = box(3.0, 0.03, 0.05, glowM('#fff2d0', 3.0), 0, 2.26, -0.15, { cast: false }); noInk(strip); tc.add(strip); L(X + 13.2, 2.0, Z - 0.8, '#ffe8c0', 0.6, 3);
    }
    // bulletin board + drinking fountain + fire alarm, extinguisher
    { const bb = canvasTex('gymBoard', 512, 340, (c, w, h) => { c.fillStyle = '#b8864e'; c.fillRect(0, 0, w, h); const r = rng(11); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '90,50,20' : '230,190,140'},0.25)`; c.fillRect(r() * w, r() * h, 2, 2); }
        const cols = ['#fff8e0', '#ffe14a', '#8fd0ff', '#ff9aa8', '#ffffff', '#b6f09a']; for (let i = 0; i < 11; i++) { const x = 20 + (i % 4) * 120 + r() * 20, y = 20 + Math.floor(i / 4) * 105 + r() * 15; c.save(); c.translate(x + 50, y + 40); c.rotate((r() - 0.5) * 0.14); c.fillStyle = cols[i % cols.length]; c.fillRect(-50, -40, 100, 80); c.fillStyle = 'rgba(40,40,60,0.7)'; c.fillRect(-38, -28, 76, 8); for (let k = 0; k < 4; k++) c.fillRect(-38, -12 + k * 12, 50 + r() * 26, 4); c.fillStyle = '#d22'; c.beginPath(); c.arc(0, -36, 4, 0, 7); c.fill(); c.restore(); } });
      add(box(2.2, 1.4, 0.04, paint('#6a4a2a', 0.6), -12.5, 2.35, -0.05)); add(mesh(new THREE.PlaneGeometry(2.1, 1.3), new THREE.MeshStandardMaterial({ map: bb, roughness: 0.9 }), -12.5, 2.35, -0.075, { rot: [0, Math.PI, 0], cast: false }));
      const fnt = new THREE.Group(); fnt.position.set(-5.9, 0, -0.05); add(fnt); fnt.add(box(0.5, 0.3, 0.38, chrome, 0, 0.75, -0.19)); fnt.add(box(0.12, 0.6, 0.12, chrome, 0, 0.15, -0.08));
      prop('fire_alarm', { x: -6.9, y: 1.25, z: -0.02, ry: Math.PI, s: 1.2, parent: g }); prop('korean_fire_extinguisher_01', { x: 6.9, y: 0, z: -0.35, ry: Math.PI, s: 0.9, parent: g });
      prop('security_camera_01', { x: 15.5, y: 6.0, z: -0.4, ry: Math.PI * 1.2, parent: g });
    }
  }

  // ---------- basketball hoops: back hoop lowered (ceiling-hung), front hoop raised ----------
  const hoopTex = canvasTex('gymBackboard', 512, 300, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#ff5a12'; c.lineWidth = 22; c.strokeRect(11, 11, w - 22, h - 22); c.lineWidth = 12; c.strokeRect(w / 2 - 72, h - 140, 144, 110); });
  const netTex = canvasTex('gymNet', 128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 5; for (let i = -4; i < 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 128, h); c.stroke(); c.beginPath(); c.moveTo(i * 32 + 128, 0); c.lineTo(i * 32, h); c.stroke(); } });
  function hoop(parent) {   // backboard face at local z = 0 facing +z, rim centre at y = 3.05 (local, when lowered)
    const hg = new THREE.Group(); parent.add(hg);
    hg.add(box(1.83, 1.07, 0.04, new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, roughness: 0.02, envMapIntensity: 1.5 }), 0, 3.3, -0.02, { cast: false }));
    hg.add(noInk(mesh(new THREE.PlaneGeometry(1.83, 1.07), new THREE.MeshBasicMaterial({ map: hoopTex, transparent: true, alphaTest: 0.3, color: '#ff7a30' }), 0, 3.3, 0.005, { cast: false })));
    for (const [w, h, x, y] of [[1.9, 0.05, 0, 3.835], [1.9, 0.05, 0, 2.765], [0.05, 1.1, -0.94, 3.3], [0.05, 1.1, 0.94, 3.3]]) hg.add(box(w, h, 0.06, alu, x, y, -0.02));
    hg.add(box(0.3, 0.2, 0.15, orange, 0, 3.0, 0.07)); hg.add(mesh(new THREE.TorusGeometry(0.23, 0.012, 8, 32), orange, 0, 3.05, 0.38, { rot: [Math.PI / 2, 0, 0] }));
    const net = mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.42, 20, 1, true), new THREE.MeshStandardMaterial({ map: netTex, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }), 0, 2.84, 0.38, { cast: true }); net.material.map.repeat.set(4, 1); noInk(net); hg.add(net);
    hg.add(box(0.6, 0.12, 0.6, paint('#2a5fd0', 0.4), 0, 2.6, -0.3)); hg.add(box(1.83, 0.12, 0.12, paint('#2a5fd0', 0.4), 0, 2.72, -0.1));
    return hg;
  }
  { // back hoop over the back of the room (court baseline z -7.2), hung from the ceiling, faces -z
    const bh = new THREE.Group(); bh.position.set(0, 0, -8.42); bh.rotation.y = Math.PI; add(bh); hoop(bh);
    bh.add(box(0.14, H - 3.85, 0.14, steelW, 0, 3.85 + (H - 3.85) / 2, -0.25)); bh.add(box(0.14, 0.14, 1.4, steelW, 0, 3.85, -0.75));
    const b0 = new THREE.Vector3(0, 5.5, -0.25), b1 = new THREE.Vector3(0, H - 1, -6.5); bh.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(b0, b1), 2, 0.05, 8), steelW));
    for (const s of [-1, 1]) bh.add(mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 4.2, -0.3), new THREE.Vector3(s * 3, H - 1, -2.5)), 2, 0.012, 6), steel));
    // front hoop, raised: the whole unit folded up to the ceiling (pivot near the top)
    const fh = new THREE.Group(); fh.position.set(0, H - 1.2, -32.4); add(fh); const inner = new THREE.Group(); inner.position.set(0, -3.3, 0); const piv = new THREE.Group(); piv.rotation.x = -Math.PI / 2 + 0.12; fh.add(piv); piv.add(inner); hoop(inner);
    inner.add(box(0.14, 2.4, 0.14, steelW, 0, 4.6, -0.25));
    fh.add(box(0.14, 1.2, 0.14, steelW, 0, 0.6, 0)); fh.add(box(4, 0.12, 0.12, steelW, 0, 1.1, 0));
  }

  // ---------- stage: floor, apron, curtains, screen, lectern, flags, battens with lights ----------
  const SH = 1.2;
  { add(pbox(18, 0.05, 6, stageWood, 1.5, 0, SH - 0.05, -39)); add(pbox(18.2, SH - 0.05, 6, paint('#2a1e18', 0.8), 2, 0, 0, -39));
    add(pbox(18.3, SH - 0.08, 0.06, pine, 1, 0, 0, -35.97)); add(box(18.3, 0.06, 0.12, pbr('coated_pine', { color: '#c89a68' }), 0, SH - 0.03, -35.95));
    for (let k = 0; k < 6; k++) add(box(0.04, SH - 0.2, 0.02, paint('#a8784a', 0.5), -7.5 + k * 3, (SH - 0.08) / 2, -35.93));
    // steps at both ends of the apron
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) add(pbox(1.2, SH * (k + 1) / 4, 0.3, pine, 1, s * 8.0, 0, -35.1 - k * 0.3 + 0.3));
    add(pbox(18, 8, 0.2, paint('#16151a', 0.9), 2, 0, 0, -42.1)); for (const s of [-1, 1]) add(pbox(0.2, 8, 6, paint('#16151a', 0.9), 2, s * 9.1, 0, -39));
    // curtains: velvet with real folds
    const fold = (w, h, nf, amp, mat, x, y, z, rot = 0) => { const geo = new THREE.PlaneGeometry(w, h, nf * 6, 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w; p.setZ(i, Math.sin(u * nf * Math.PI * 2) * amp); } geo.computeVertexNormals(); { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 1.2, uv.getY(i) * h / 1.2); } const m = mesh(geo, mat, x, y, z, { rot: [0, rot, 0] }); m.receiveShadow = true; return add(m); };
    const red = velvet('#c41a22'), navy = velvet('#1a2a6a');
    fold(18, 6.8, 22, 0.1, navy, 0, 3.4 + SH * 0, -41.6);              // back curtain (closed)
    for (const s of [-1, 1]) { const c = fold(2.4, 6.4, 6, 0.14, red, s * 7.7, SH + 3.2, -36.4); c.scale.x = 1; }   // main curtains, gathered open
    fold(18.4, 1.2, 26, 0.09, red, 0, 6.0, -36.25);                    // valance
    // battens with stage lights
    for (const z of [-37.0, -39.5]) { add(cyl(0.03, 0.03, 17, steel, -8.5, 7.2, z, { rot: [0, 0, Math.PI / 2] })); }
    { const can = new THREE.CylinderGeometry(0.12, 0.15, 0.36, 14); const spots = new THREE.InstancedMesh(can, dark, 8); const lens = new THREE.InstancedMesh(new THREE.CircleGeometry(0.11, 14), glowM('#ffe2b0', 3.0), 8); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
      for (let i = 0; i < 8; i++) { const x = -7 + i * 2; q.setFromEuler(new THREE.Euler(0.9, 0, 0)); m4.compose(new THREE.Vector3(x, 6.95, -37.0), q, new THREE.Vector3(1, 1, 1)); spots.setMatrixAt(i, m4); const d = new THREE.Vector3(0, -0.19, 0).applyQuaternion(q); q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0))); m4.compose(new THREE.Vector3(x, 6.95, -37.0).add(d), q, new THREE.Vector3(1, 1, 1)); lens.setMatrixAt(i, m4); }
      noInk(lens); add(spots); add(lens); }
    L(X - 2, 5.5, Z - 37.5, '#ffd8a8', 1.6, 9);
  }
  // projector screen hanging over the stage
  const SLIDE = {};
  { const header = (c, w, title, sub) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, 720); c.fillStyle = '#103a7a'; c.fillRect(0, 0, w, 120); c.fillStyle = '#ffffff'; c.font = 'bold 58px DejaVu Sans'; c.textAlign = 'left'; c.fillText(title, 50, 80); if (sub) { c.fillStyle = '#0f8a5a'; c.fillRect(0, 120, w, 10); }
      c.fillStyle = '#103a7a'; c.fillRect(0, 670, w, 50); c.fillStyle = '#ffffff'; c.font = 'bold 26px DejaVu Sans'; c.fillText('CRANE CLEAN ENERGY CENTER', 50, 705); c.textAlign = 'right'; c.fillText('Community Information', w - 50, 705); c.textAlign = 'left'; };
    const towers = (c, x, y, s) => { for (const [dx, sc] of [[0, 1], [130 * s, 0.9]]) { const g2 = c.createLinearGradient(x + dx - 50 * s, 0, x + dx + 50 * s, 0); g2.addColorStop(0, '#b8b0a4'); g2.addColorStop(0.5, '#f0ebe2'); g2.addColorStop(1, '#a8a094'); c.fillStyle = g2; const b = 60 * s * sc, t = 38 * s * sc, hh = 170 * s * sc; c.beginPath(); c.moveTo(x + dx - b, y); c.quadraticCurveTo(x + dx - t * 0.7, y - hh * 0.55, x + dx - t, y - hh); c.lineTo(x + dx + t, y - hh); c.quadraticCurveTo(x + dx + t * 0.7, y - hh * 0.55, x + dx + b, y); c.fill(); }
      c.fillStyle = '#d8d2c8'; c.beginPath(); c.arc(x - 120 * s, y, 55 * s, Math.PI, 0); c.fill(); c.fillRect(x - 175 * s, y - 10, 110 * s, 10); c.fillStyle = '#c0b8aa'; c.fillRect(x + 200 * s, y - 70 * s, 150 * s, 70 * s); };
    const person = (c, x, y, s, col, hat) => { c.fillStyle = col; c.beginPath(); c.roundRect(x - 26 * s, y - 70 * s, 52 * s, 72 * s, 14 * s); c.fill(); c.fillStyle = '#f2d2b0'; c.beginPath(); c.arc(x, y - 92 * s, 22 * s, 0, 7); c.fill(); if (hat) { c.fillStyle = hat; c.beginPath(); c.arc(x, y - 98 * s, 24 * s, Math.PI, 0); c.fill(); c.fillRect(x - 30 * s, y - 100 * s, 60 * s, 6 * s); } };
    SLIDE.title = canvasTex('gymSlideTitle', 1280, 720, (c, w, h) => { const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#5fa8e8'); sky.addColorStop(0.62, '#cfe6f8'); sky.addColorStop(0.63, '#6aa84a'); sky.addColorStop(1, '#4a8a36'); c.fillStyle = sky; c.fillRect(0, 0, w, h);
      c.fillStyle = '#4a86b8'; c.fillRect(0, 500, w, 40); towers(c, 760, 455, 1.1); c.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(770 + k * 14, 250 - k * 22, 30 + k * 8, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(16,58,122,0.88)'; c.fillRect(0, 40, 700, 250); c.fillStyle = '#ffffff'; c.font = 'bold 54px DejaVu Sans'; c.textAlign = 'left'; c.fillText('CRANE CLEAN', 50, 120); c.fillText('ENERGY CENTER', 50, 185); c.fillStyle = '#9fe0b8'; c.font = 'bold 34px DejaVu Sans'; c.fillText('Unit 1 Restart: Community Meeting', 50, 250);
      c.fillStyle = '#103a7a'; c.fillRect(0, 670, w, 50); c.fillStyle = '#fff'; c.font = 'bold 26px DejaVu Sans'; c.fillText('Cedar Bend High School Gymnasium  -  7:00 PM', 50, 705); });
    SLIDE.safety = canvasTex('gymSlideSafety', 1280, 720, (c, w, h) => { header(c, w, "SAFETY: WHAT'S DIFFERENT NOW", 1);
      // left: operators training on a full-scale simulator
      c.fillStyle = '#e8eef6'; c.fillRect(50, 160, 560, 330); c.fillStyle = '#c8d4c0'; c.fillRect(70, 190, 520, 170); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { c.fillStyle = ['#e23a2a', '#2ab04a', '#f4c020', '#ffffff'][(i + j) % 4]; c.beginPath(); c.arc(100 + i * 56, 215 + j * 34, 8, 0, 7); c.fill(); }
      c.fillStyle = '#8a9688'; c.fillRect(70, 360, 520, 40); person(c, 220, 480, 1, '#2a5fa8'); person(c, 420, 480, 1, '#2a5fa8');
      c.fillStyle = '#103a7a'; c.font = 'bold 28px DejaVu Sans'; c.textAlign = 'left'; c.fillText('Operators train on a full-scale', 50, 535); c.fillText('control-room simulator', 50, 570);
      // right: NRC inspectors on site
      c.fillStyle = '#e8eef6'; c.fillRect(670, 160, 560, 330); c.fillStyle = '#d0c8bc'; c.fillRect(670, 380, 560, 110); towers(c, 1030, 380, 0.6); person(c, 800, 480, 1.15, '#f08a20', '#f4d020');
      c.fillStyle = '#ffffff'; c.fillRect(840, 380, 50, 64); c.fillStyle = '#333'; for (let k = 0; k < 4; k++) c.fillRect(848, 392 + k * 12, 34, 4);
      c.fillStyle = '#103a7a'; c.fillText('Resident federal inspectors', 670, 535); c.fillText('on site every day', 670, 570);
      c.fillStyle = '#0f8a5a'; c.font = 'bold 26px DejaVu Sans'; c.fillText('+ independent oversight   + new safety systems   + emergency drills', 50, 635); });
    SLIDE.fuel = canvasTex('gymSlideFuel', 1280, 720, (c, w, h) => { header(c, w, 'USED FUEL: POOL TO DRY CASKS', 1);
      c.fillStyle = '#d8d4cc'; c.fillRect(60, 200, 470, 300); const wg = c.createLinearGradient(0, 230, 0, 480); wg.addColorStop(0, '#5ac8f0'); wg.addColorStop(1, '#1a5aa8'); c.fillStyle = wg; c.fillRect(85, 230, 420, 250);
      for (let i = 0; i < 8; i++) { c.fillStyle = '#7a8aa0'; c.fillRect(115 + i * 48, 330, 34, 140); c.fillStyle = 'rgba(120,220,255,0.5)'; c.fillRect(115 + i * 48, 330, 34, 8); }
      c.fillStyle = '#103a7a'; c.font = 'bold 30px DejaVu Sans'; c.textAlign = 'center'; c.fillText('Spent fuel pool', 295, 545); c.font = '24px DejaVu Sans'; c.fillText('cools for years under water', 295, 580);
      c.fillStyle = '#0f8a5a'; c.beginPath(); c.moveTo(560, 320); c.lineTo(680, 320); c.lineTo(680, 285); c.lineTo(740, 350); c.lineTo(680, 415); c.lineTo(680, 380); c.lineTo(560, 380); c.closePath(); c.fill();
      c.fillStyle = '#b8b4ac'; c.fillRect(770, 450, 450, 40); for (let i = 0; i < 4; i++) { const x = 800 + i * 105; const cg = c.createLinearGradient(x, 0, x + 80, 0); cg.addColorStop(0, '#a8a49c'); cg.addColorStop(0.5, '#eeebe4'); cg.addColorStop(1, '#98948c'); c.fillStyle = cg; c.fillRect(x, 250, 80, 200); c.beginPath(); c.ellipse(x + 40, 250, 40, 12, 0, 0, 7); c.fillStyle = '#d0ccc4'; c.fill(); }
      c.fillStyle = '#103a7a'; c.font = 'bold 30px DejaVu Sans'; c.fillText('Dry casks', 995, 545); c.font = '24px DejaVu Sans'; c.fillText('steel + concrete, on a guarded pad', 995, 580); });
    const scr = new THREE.Group(); scr.position.set(0, 2.15, -37.6); add(scr);
    const SW = 6.0, SHh = 3.375;
    scr.add(box(SW + 0.3, SHh + 0.3, 0.04, dark, 0, -0.15, -0.03));
    const scrMat = new THREE.MeshBasicMaterial({ map: SLIDE.title, color: new THREE.Color(1.15, 1.15, 1.12) });
    const face = noInk(mesh(new THREE.PlaneGeometry(SW, SHh), scrMat, 0, SHh / 2, 0.0, { cast: false })); scr.add(face);
    scr.add(cyl(0.11, 0.11, SW + 0.6, paint('#2a2a30', 0.35), -(SW + 0.6) / 2, SHh + 0.25, -0.05, { rot: [0, 0, Math.PI / 2] }));
    for (const s of [-1, 1]) scr.add(cyl(0.008, 0.008, 7.2 - (2.15 + SHh + 0.25), steel, s * (SW / 2), SHh + 0.25, -0.05));
    SLIDE.mat = scrMat;
    L(X, 3.5, Z - 35.5, '#e8f0ff', 0.7, 6);
  }
  // lectern and flags on the stage
  { const lec = new THREE.Group(); lec.position.set(-6.5, SH, -37.4); add(lec);
    lec.add(pbox(0.7, 1.08, 0.5, pine, 0.8, 0, 0, 0)); const top = box(0.82, 0.05, 0.6, pine, 0, 1.12, 0.05); top.rotation.x = 0.25; lec.add(top);
    const seal = canvasTex('gymSeal', 256, 256, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#f4b820'; c.beginPath(); c.arc(w / 2, w / 2, 120, 0, 7); c.fill(); c.fillStyle = '#1f56c8'; c.beginPath(); c.arc(w / 2, w / 2, 100, 0, 7); c.fill(); c.fillStyle = '#f4b820'; c.font = 'bold 72px DejaVu Serif'; c.textAlign = 'center'; c.fillText('CB', w / 2, 150); c.font = 'bold 20px DejaVu Sans'; c.fillStyle = '#fff'; c.fillText('HIGH SCHOOL', w / 2, 190); });
    lec.add(noInk(mesh(new THREE.PlaneGeometry(0.46, 0.46), new THREE.MeshStandardMaterial({ map: seal, transparent: true, roughness: 0.4 }), 0, 0.62, 0.252, { cast: false })));
    const flag = canvasTex('gymFlag', 512, 270, (c, w, h) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#c8102e'; c.fillRect(0, i * h / 13, w, h / 13 + 1); } c.fillStyle = '#1c2a6a'; c.fillRect(0, 0, w * 0.4, h * 7 / 13); c.fillStyle = '#fff'; for (let j = 0; j < 9; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) { c.beginPath(); c.arc(14 + i * 34 + (j % 2 ? 17 : 0), 9 + j * 15.5, 3.5, 0, 7); c.fill(); } });
    const stateF = canvasTex('gymFlag2', 512, 270, (c, w, h) => { c.fillStyle = '#1a3a8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4c040'; c.beginPath(); c.arc(w / 2, h / 2, 70, 0, 7); c.fill(); c.fillStyle = '#1a3a8a'; c.beginPath(); c.arc(w / 2, h / 2, 52, 0, 7); c.fill(); c.fillStyle = '#f4c040'; c.fillRect(w / 2 - 50, h / 2 - 8, 100, 16); });
    for (const [x, tex] of [[-8.3, flag], [8.3, stateF]]) {
      add(cyl(0.025, 0.025, 3.0, metal('#c8a050', 0.25), x, SH, -37.2)); add(sph(0.07, metal('#e8c060', 0.2), x, SH + 3.05, -37.2)); add(cyl(0.25, 0.3, 0.08, metal('#c8a050', 0.3), x, SH, -37.2));
      const geo = new THREE.PlaneGeometry(1.6, 0.95, 16, 8); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 0.8) / 1.6, v = (p.getY(i) + 0.475) / 0.95; p.setY(i, p.getY(i) - u * u * 0.55 * (1 - v * 0.3)); p.setZ(i, Math.sin(u * 9 + v * 2) * 0.07 * u); p.setX(i, p.getX(i) * (1 - u * 0.25)); } geo.computeVertexNormals();
      const fm = mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.4 }), x + (x < 0 ? 0.78 : -0.78), SH + 2.45, -37.2, { rot: [0, x < 0 ? 0.3 : Math.PI - 0.3, 0] }); noInk(fm); add(fm);
    }
  }
  // safety meeting banner over the stage (st.mode 'safety')
  const banner = new THREE.Group(); add(banner);
  { const bt = canvasTex('gymBanner', 2048, 220, (c, w, h) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#103a7a'; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 26, w, 26); c.fillStyle = '#0f8a5a'; c.fillRect(0, 26, w, 8); c.fillRect(0, h - 34, w, 8);
      c.fillStyle = '#103a7a'; c.font = 'bold 76px DejaVu Sans'; c.textAlign = 'center'; c.fillText('PUBLIC SAFETY MEETING - CRANE CLEAN ENERGY CENTER', w / 2, 140, w - 80); for (const x of [40, w - 40]) { c.fillStyle = '#ccc'; c.beginPath(); c.arc(x, h / 2, 12, 0, 7); c.fill(); } });
    const bg2 = new THREE.PlaneGeometry(14.5, 1.56, 24, 2); const p = bg2.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / 14.5 + 0.5) * Math.PI * 6) * 0.03); bg2.computeVertexNormals();
    banner.add(noInk(mesh(bg2, new THREE.MeshStandardMaterial({ map: bt, roughness: 0.7, side: THREE.DoubleSide, envMapIntensity: 0.5 }), 0, 7.95, -35.7, { cast: false })));
    for (const s of [-1, 1]) banner.add(cyl(0.006, 0.006, 1.3, steel, s * 7.1, 8.7, -35.7));
  }

  // ---------- the front table ----------
  const TZ = -30, TH = 0.75, TL = 7.4;
  { const t = new THREE.Group(); t.position.set(0, 0, TZ); add(t);
    // white top cloth draping over a long royal-blue skirt (pleated)
    t.add(box(TL + 0.04, 0.04, 0.8, paint('#f6f5f0', 0.85), 0, TH - 0.02, 0)); t.add(box(TL + 0.06, 0.22, 0.01, paint('#f6f5f0', 0.85), 0, TH - 0.13, 0.405));
    for (const s of [-1, 1]) t.add(box(0.01, 0.22, 0.82, paint('#f6f5f0', 0.85), s * (TL / 2 + 0.03), TH - 0.13, 0));
    const skG = new THREE.PlaneGeometry(TL + 0.04, TH - 0.04, 140, 1); { const p = skG.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i); p.setZ(i, Math.abs(Math.sin(u * 7.5)) * 0.025); } skG.computeVertexNormals(); }
    t.add(mesh(skG, velvet('#1f4fb8'), 0, (TH - 0.04) / 2, 0.4)); for (const s of [-1, 1]) t.add(box(0.01, TH - 0.04, 0.8, velvet('#1f4fb8'), s * (TL / 2 + 0.02), (TH - 0.04) / 2, 0));
    const tsign = canvasTex('gymTableSign', 1024, 160, (c, w, h) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f4b820'; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#103a7a'; c.font = 'bold 64px DejaVu Sans'; c.textAlign = 'center'; c.fillText('CEDAR BEND TOWN MEETING', w / 2, 102); });
    t.add(noInk(mesh(new THREE.PlaneGeometry(2.4, 0.38), new THREE.MeshStandardMaterial({ map: tsign, roughness: 0.6 }), 0, 0.38, 0.43, { cast: false })));
    // name cards, bottles, mics, papers, a laptop, a pitcher
    const names = [['R. OKAFOR', 'Plant Engineering'], ['D. BRANDT', 'Reactor Operations'], ['S. KOWALSKI', 'Radiation Protection']];
    const bottleM = new THREE.MeshPhysicalMaterial({ color: '#cfe8ff', roughness: 0.05, transparent: true, opacity: 0.55, envMapIntensity: 1.6, clearcoat: 1 }), capM = paint('#2a62d4', 0.35), labM = paint('#e8f2ff', 0.5);
    [-2.2, 0, 2.2].forEach((x, i) => {
      const nt = canvasTex('gymName' + i, 512, 150, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#103a7a'; c.font = 'bold 62px DejaVu Sans'; c.textAlign = 'center'; c.fillText(names[i][0], w / 2, 70); c.fillStyle = '#555'; c.font = '36px DejaVu Sans'; c.fillText(names[i][1], w / 2, 122); });
      const card = new THREE.Group(); card.position.set(x, TH, 0.28); t.add(card); const cm = new THREE.MeshStandardMaterial({ map: nt, roughness: 0.6 });
      const a = mesh(new THREE.PlaneGeometry(0.34, 0.1), cm, 0, 0.047, 0.026, { rot: [-0.5, 0, 0] }); card.add(noInk(a)); const b = mesh(new THREE.PlaneGeometry(0.34, 0.1), paint('#ffffff', 0.6), 0, 0.047, -0.026, { rot: [0.5, Math.PI, 0] }); card.add(b);
      for (const [dx, dz] of [[0.32, 0.12], [-0.42, -0.05]]) { t.add(cyl(0.032, 0.034, 0.19, bottleM, x + dx, TH, dz)); t.add(cyl(0.034, 0.034, 0.06, labM, x + dx, TH + 0.07, dz)); t.add(cyl(0.016, 0.016, 0.03, capM, x + dx, TH + 0.19, dz)); }
      // gooseneck mic
      const base = cyl(0.06, 0.07, 0.03, dark, x - 0.18, TH, 0.06); t.add(base); const neck = new THREE.CatmullRomCurve3([new THREE.Vector3(x - 0.18, TH + 0.03, 0.06), new THREE.Vector3(x - 0.17, TH + 0.2, 0.08), new THREE.Vector3(x - 0.12, TH + 0.33, -0.05), new THREE.Vector3(x - 0.08, TH + 0.36, -0.15)]);
      t.add(mesh(new THREE.TubeGeometry(neck, 12, 0.008, 6), dark)); t.add(sph(0.022, dark, x - 0.08, TH + 0.36, -0.16)); const led = sph(0.01, glowM('#ff2a1a', 3), x - 0.16, TH + 0.035, 0.11); noInk(led); t.add(led);
      prop('office_notepads', { pick: ['office_notepads_a4_stack', 'office_notepads_yellow_pad'], x: x + 0.05, y: TH, z: -0.12, ry: 0.1 * (i - 1), s: 1.0, parent: t });
    });
    prop('binder_notebook', { pick: ['binder_notebook_closed'], x: 3.3, y: TH, z: -0.1, ry: -0.3, parent: t }); prop('metal_jug', { x: -1.15, y: TH, z: -0.05, s: 0.9, parent: t });
    for (const [x, z] of [[-1.0, 0.2], [-0.92, 0.12], [1.1, 0.2]]) t.add(cyl(0.035, 0.03, 0.1, glass(), x, TH, z));
    // laptop (screen glows, facing the engineer)
    const lt = new THREE.Group(); lt.position.set(1.15, TH, -0.12); lt.rotation.y = 0.15; t.add(lt); lt.add(box(0.34, 0.02, 0.24, alu, 0, 0.01, 0)); const lid = new THREE.Group(); lid.position.set(0, 0.02, 0.12); lid.rotation.x = 0.35; lt.add(lid); lid.add(box(0.34, 0.23, 0.012, alu, 0, 0.115, 0)); const lsc = mesh(new THREE.PlaneGeometry(0.31, 0.2), glowM('#bcd8ff', 1.1), 0, 0.115, -0.008, { rot: [0, Math.PI, 0], cast: false }); lid.add(noInk(lsc));
    t.add(box(0.6, 0.02, 0.1, dark, 1.6, TH, 0.0));   // cable cover
    // table legs (visible under the skirt at the back) + engineers' chairs behind
    for (const x of [-3.5, -1.25, 1.25, 3.5]) for (const z of [-0.33]) t.add(box(0.03, TH, 0.03, steel, x, TH / 2, z));
    L(X, 2.6, Z + TZ + 1.6, '#fff0dc', 1.2, 7);
  }

  // ---------- folding chairs (instanced) ----------
  function chairGeos() {   // a grey steel folding chair facing -z, seat top at 0.45 m, origin on the floor at the seat centre
    const frame = [], shell = [];
    const tube = (a, b, r = 0.011) => { const g2 = new THREE.CylinderGeometry(r, r, a.distanceTo(b), 6); const mid = a.clone().add(b).multiplyScalar(0.5); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g2.applyQuaternion(q); g2.translate(mid.x, mid.y, mid.z); return g2; };
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    for (const s of [-1, 1]) {
      frame.push(tube(V(s * 0.19, 0, -0.2), V(s * 0.19, 0.43, 0.05)));          // front leg, angled back
      frame.push(tube(V(s * 0.19, 0, 0.24), V(s * 0.2, 0.86, 0.17)));           // back leg / back upright
      frame.push(tube(V(s * 0.19, 0.43, -0.19), V(s * 0.19, 0.43, 0.16)));      // seat rail
    }
    frame.push(tube(V(-0.19, 0.06, -0.17), V(0.19, 0.06, -0.17), 0.008)); frame.push(tube(V(-0.19, 0.08, 0.235), V(0.19, 0.08, 0.235), 0.008));
    const seat = new THREE.BoxGeometry(0.42, 0.025, 0.4); seat.translate(0, 0.44, -0.02); shell.push(seat);
    const back = new THREE.BoxGeometry(0.41, 0.21, 0.02); back.rotateX(-0.12); back.translate(0, 0.74, 0.19); shell.push(back);
    const feet = []; for (const [x, z] of [[-0.19, -0.2], [0.19, -0.2], [-0.19, 0.24], [0.19, 0.24]]) { const f = new THREE.CylinderGeometry(0.016, 0.016, 0.02, 6); f.translate(x, 0.01, z); feet.push(f); }
    return { frame: mergeGeometries(frame), shell: mergeGeometries(shell), feet: mergeGeometries(feet) };
  }
  const CG = chairGeos();
  const seatM = new THREE.MeshStandardMaterial({ color: '#c9c3b6', roughness: 0.42, metalness: 0.35, envMapIntensity: 0.55 }), frameM = new THREE.MeshStandardMaterial({ color: '#5a5650', roughness: 0.35, metalness: 0.7, envMapIntensity: 0.7 });
  const chairSets = {};
  function chairBlock(name, list) {   // list of [x, z, ry]
    const grp = new THREE.Group(); add(grp); const r = rng(list.length * 13 + 5); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    const ims = [new THREE.InstancedMesh(CG.frame, frameM, list.length), new THREE.InstancedMesh(CG.shell, seatM, list.length), new THREE.InstancedMesh(CG.feet, dark, list.length)];
    list.forEach(([x, z, ry = 0], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry + (r() - 0.5) * 0.08); m4.compose(new THREE.Vector3(x + (r() - 0.5) * 0.03, 0, z + (r() - 0.5) * 0.04), q, new THREE.Vector3(1, 1, 1)); ims.forEach(im => im.setMatrixAt(i, m4)); });
    ims.forEach(im => { im.castShadow = true; im.receiveShadow = true; grp.add(im); }); chairSets[name] = grp; return grp;
  }
  const rowsMeeting = [], rowsSafety = [];
  for (let rI = 0; rI < 16; rI++) for (const s of [-1, 1]) for (let k = 0; k < 8; k++) rowsMeeting.push([s * (1.15 + k * 0.56), -25.2 + rI * 0.95]);
  for (let rI = 0; rI < 4; rI++) for (const s of [-1, 1]) for (let k = 0; k < 5; k++) rowsSafety.push([s * (1.15 + k * 0.56), -25.2 + rI * 0.95]);
  chairBlock('meeting', rowsMeeting); chairBlock('safety', rowsSafety);
  chairBlock('table', [[-2.2, -30.8, Math.PI], [0, -30.8, Math.PI], [2.2, -30.8, Math.PI]]);
  // chair dollies with stacked chairs at the back left
  { const stack = []; for (const [x, z] of [[-14.6, -4.4], [-14.6, -5.4]]) { add(box(0.5, 0.08, 0.6, dark, x, 0.08, z)); for (let k = 0; k < 14; k++) stack.push([x, z, 0, k]); }
    const grp = new THREE.Group(); add(grp); const ims = [new THREE.InstancedMesh(CG.frame, frameM, stack.length), new THREE.InstancedMesh(CG.shell, seatM, stack.length)]; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    stack.forEach(([x, z, , k], i) => { q.setFromEuler(new THREE.Euler(-1.25, Math.PI / 2, 0)); m4.compose(new THREE.Vector3(x - 0.3 + k * 0.045, 0.3, z), q, new THREE.Vector3(1, 1, 1)); ims.forEach(im => im.setMatrixAt(i, m4)); });
    ims.forEach(im => { im.castShadow = true; grp.add(im); }); }

  // ---------- the aisle microphone, PA speakers, AV cart with projector ----------
  const micParts = {};
  { const ms = new THREE.Group(); ms.position.set(0, 0, -18.9); add(ms);
    for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 0.3; const leg = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6), dark, Math.cos(a) * 0.14, 0.07, Math.sin(a) * 0.14, { rot: [Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15] }); ms.add(leg); }
    ms.add(cyl(0.012, 0.012, 1.0, chrome, 0, 0.12, 0)); ms.add(cyl(0.018, 0.018, 0.06, dark, 0, 1.05, 0)); ms.add(cyl(0.009, 0.009, 0.36, chrome, 0, 1.1, 0));
    const boom = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 6), dark, 0, 1.47, 0.16, { rot: [0.95, 0, 0] }); ms.add(boom);
    ms.add(cyl(0.012, 0.014, 0.07, dark, 0, 1.58, 0.33, { rot: [0.7, 0, 0] })); const head = sph(0.034, new THREE.MeshStandardMaterial({ color: '#2a2a2e', roughness: 0.6, metalness: 0.4 }), 0, 1.64, 0.37); ms.add(head);
    const grille = sph(0.036, new THREE.MeshStandardMaterial({ color: '#6a6c70', roughness: 0.4, metalness: 0.8, wireframe: true }), 0, 1.645, 0.375); noInk(grille); ms.add(grille);
    micParts.led = sph(0.008, glowM('#30ff60', 3), 0.0, 1.585, 0.31); noInk(micParts.led); ms.add(micParts.led);
    micParts.halo = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffb060', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); micParts.halo.position.set(0, 1.645, 0.375); fx(micParts.halo); ms.add(micParts.halo);
    micParts.rings = []; for (let k = 0; k < 3; k++) { const rr = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.006, 6, 40), new THREE.MeshBasicMaterial({ color: '#ff4030', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); rr.position.copy(micParts.halo.position); fx(rr); ms.add(rr); micParts.rings.push(rr); }
    micParts.light = head; head.userData.glow = { color: '#ffb060', intensity: 0, range: 2.2 };
    // cable taped across the floor to the side aisle
    const cab = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.01, -18.9), new THREE.Vector3(0.3, 0.01, -19.4), new THREE.Vector3(0.6, 0.01, -21), new THREE.Vector3(0.62, 0.01, -26), new THREE.Vector3(3, 0.01, -27.5), new THREE.Vector3(5.6, 0.01, -29.9)]);
    add(mesh(new THREE.TubeGeometry(cab, 60, 0.008, 5), dark, 0, 0, 0, { cast: false }));
    for (const z of [-20.5, -23]) add(box(0.1, 0.004, 0.06, paint('#d8c830', 0.6), 0.6, 0.0, z));
  }
  const paLeds = [];
  for (const s of [-1, 1]) { const sp = new THREE.Group(); sp.position.set(s * 5.6, 0, -30.4); sp.rotation.y = s * -0.35; add(sp);
    for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; sp.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6), dark, Math.cos(a) * 0.25, 0.42, Math.sin(a) * 0.25, { rot: [Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55] })); }
    sp.add(cyl(0.02, 0.02, 1.6, dark, 0, 0.1, 0)); sp.add(box(0.48, 0.75, 0.38, paint('#18181c', 0.6), 0, 2.0, 0));
    const gr = canvasTex('gymGrille', 128, 128, (c, w) => { c.fillStyle = '#1c1c20'; c.fillRect(0, 0, w, w); c.fillStyle = '#3a3a40'; for (let y = 2; y < w; y += 6) for (let x = 2 + (y % 12 ? 3 : 0); x < w; x += 6) { c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); } });
    sp.add(noInk(mesh(new THREE.PlaneGeometry(0.44, 0.7), new THREE.MeshStandardMaterial({ map: gr, roughness: 0.7, metalness: 0.3 }), 0, 2.38, 0.192, { cast: false })));
    const led = sph(0.012, glowM('#30ff60', 3), 0.18, 2.06, 0.195); noInk(led); sp.add(led); paLeds.push(led); }
  // AV cart with the projector in the right side aisle, a faint beam to the screen
  { const cart = new THREE.Group(); cart.position.set(6.3, 0, -13.0); add(cart);
    for (const y of [0.15, 0.55, 0.95]) cart.add(box(0.8, 0.03, 0.55, paint('#1a1c22', 0.5), 0, y, 0)); for (const [x, z] of [[-0.38, -0.25], [0.38, -0.25], [-0.38, 0.25], [0.38, 0.25]]) { cart.add(box(0.03, 0.95, 0.03, paint('#1a1c22', 0.5), x, 0.48, z)); cart.add(sph(0.04, dark, x, 0.04, z)); }
    cart.add(box(0.36, 0.12, 0.3, paint('#e8e8ea', 0.4), -0.1, 1.03, 0)); const lens = cyl(0.04, 0.04, 0.03, glowM('#dfeaff', 4.5), -0.18, 1.04, -0.165, { rot: [Math.PI / 2, 0, 0] }); noInk(lens); cart.add(lens);
    const lt = new THREE.Group(); lt.position.set(0.22, 0.98, 0.05); lt.rotation.y = 0.5; cart.add(lt); lt.add(box(0.32, 0.02, 0.22, dark, 0, 0, 0)); const lid = box(0.32, 0.21, 0.01, dark, 0, 0.11, 0.11); lid.rotation.x = -0.3; lt.add(lid);
    cart.add(box(0.3, 0.2, 0.25, paint('#3a5a9a', 0.7), 0.1, 0.18, 0));
    // the beam: a faint additive frustum from the lens to the screen
    const a = new THREE.Vector3(6.3 - 0.18, 1.04, -13.0 - 0.18), sc0 = new THREE.Vector3(0, 2.15, -37.6);
    const corners = [[-3, 0], [3, 0], [3, 3.375], [-3, 3.375]].map(([dx, dy]) => sc0.clone().add(new THREE.Vector3(dx, dy, 0)));
    const pos = []; for (let i = 0; i < 4; i++) { const c1 = corners[i], c2 = corners[(i + 1) % 4]; pos.push(a.x, a.y, a.z, c1.x, c1.y, c1.z, c2.x, c2.y, c2.z); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.computeVertexNormals();
    const beam = new THREE.Mesh(bg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { a: { value: a }, k: { value: 0.05 } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 a; uniform float k; varying vec3 vP; void main(){ float d = distance(vP, a); float f = k * (1.0 / (1.0 + d * 0.18)); gl_FragColor = vec4(vec3(0.85, 0.9, 1.0) * f, 1.0); }' }));
    fx(beam); add(beam);
  }

  // ---------- back of the room: coffee urn table, sign-in table, ball rack, mats, bins ----------
  { const ct = new THREE.Group(); ct.position.set(-12.5, 0, -0.75); add(ct);
    ct.add(box(2.44, 0.04, 0.76, paint('#f6f5f0', 0.85), 0, 0.73, 0)); const skG = new THREE.PlaneGeometry(2.46, 0.7, 50, 1); { const p = skG.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(Math.sin(p.getX(i) * 9)) * 0.02); skG.computeVertexNormals(); } ct.add(mesh(skG, velvet('#f2b820'), 0, 0.36, -0.385, { rot: [0, Math.PI, 0] }));
    for (const s of [-1, 1]) ct.add(box(0.01, 0.7, 0.76, velvet('#f2b820'), s * 1.225, 0.36, 0));
    const urn = (x, label) => { const u = new THREE.Group(); u.position.set(x, 0.75, 0.05); ct.add(u); u.add(cyl(0.16, 0.18, 0.06, chrome, 0, 0, 0)); u.add(cyl(0.15, 0.15, 0.5, chrome, 0, 0.06, 0)); u.add(cyl(0.1, 0.15, 0.06, chrome, 0, 0.56, 0)); u.add(cyl(0.03, 0.03, 0.04, dark, 0, 0.62, 0));
      for (const s of [-1, 1]) u.add(box(0.03, 0.12, 0.05, dark, s * 0.17, 0.45, 0)); u.add(box(0.05, 0.04, 0.08, dark, 0, 0.12, -0.17)); u.add(cyl(0.012, 0.012, 0.05, dark, 0, 0.08, -0.2));
      u.add(cyl(0.012, 0.012, 0.3, glass(), 0.0, 0.18, -0.155)); const lamp = sph(0.012, glowM('#ff6020', 3.5), 0.07, 0.15, -0.145); noInk(lamp); u.add(lamp);
      const lt2 = canvasTex('gymUrn' + label, 256, 96, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#333'; c.font = 'bold 46px DejaVu Sans'; c.textAlign = 'center'; c.fillText(label, w / 2, 64); });
      u.add(noInk(mesh(new THREE.PlaneGeometry(0.2, 0.075), new THREE.MeshStandardMaterial({ map: lt2, roughness: 0.6 }), 0, 0.42, -0.152, { rot: [0, Math.PI, 0], cast: false }))); };
    urn(-0.75, 'COFFEE'); urn(-0.25, 'DECAF');
    // cups, donut box, napkins, sugar, sign, tip jar
    for (let k = 0; k < 3; k++) ct.add(cyl(0.04, 0.035, 0.32 + k * 0.05, paint('#ffffff', 0.5), 0.2 + k * 0.1, 0.75, -0.05));
    const db = new THREE.Group(); db.position.set(0.62, 0.75, -0.02); db.rotation.y = 0.1; ct.add(db); db.add(box(0.48, 0.08, 0.48, paint('#ff9ab8', 0.7), 0, 0.04, 0)); const lidB = box(0.48, 0.01, 0.48, paint('#ffb0c8', 0.7), 0, 0.31, 0.24); lidB.rotation.x = -1.35; lidB.position.set(0, 0.25, 0.27); db.add(lidB);
    const dCols = ['#c88a48', '#5a3018', '#ffc8d8', '#c88a48', '#f4e4c0', '#5a3018']; for (let i = 0; i < 6; i++) { const d = mesh(new THREE.TorusGeometry(0.05, 0.028, 8, 16), paint(dCols[i], 0.6), -0.13 + (i % 3) * 0.13, 0.1, -0.1 + Math.floor(i / 3) * 0.17, { rot: [Math.PI / 2, 0, 0] }); db.add(d); }
    ct.add(box(0.2, 0.06, 0.2, paint('#ffffff', 0.8), -1.05, 0.75, -0.15)); ct.add(cyl(0.06, 0.05, 0.08, paint('#f4f0e8', 0.3), -1.05, 0.81, 0.15));
    ct.add(cyl(0.07, 0.07, 0.16, glass(), 1.0, 0.75, -0.22));
    const cs = canvasTex('gymCoffeeSign', 384, 256, (c, w, h) => { c.fillStyle = '#fffbe8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f56c8'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#c8302a'; c.font = 'bold 64px DejaVu Sans'; c.textAlign = 'center'; c.fillText('COFFEE', w / 2, 90); c.fillStyle = '#1f2a4a'; c.font = 'bold 40px DejaVu Sans'; c.fillText('$1 - DONUTS $1', w / 2, 150); c.font = 'italic 32px DejaVu Serif'; c.fillText('thank you! - PTA', w / 2, 210); });
    const sgn = mesh(new THREE.PlaneGeometry(0.42, 0.28), new THREE.MeshStandardMaterial({ map: cs, roughness: 0.7 }), 0.95, 0.9, 0.18, { rot: [-0.25, Math.PI, 0], cast: false }); noInk(sgn); ct.add(sgn);
    L(X - 12.5, 2.4, Z - 2.0, '#ffe8c8', 0.9, 5);
    prop('metal_trash_can', { pick: ['metal_trash_can', 'metal_trash_can_lid'], x: -10.6, z: -0.5, s: 0.95, parent: g });
    // sign-in table
    const si = new THREE.Group(); si.position.set(5.6, 0, -2.2); si.rotation.y = 0.12; add(si); si.add(box(1.83, 0.04, 0.76, paint('#f6f5f0', 0.85), 0, 0.73, 0)); for (const [x, z] of [[-0.85, -0.33], [0.85, -0.33], [-0.85, 0.33], [0.85, 0.33]]) si.add(box(0.03, 0.73, 0.03, steel, x, 0.365, z));
    prop('clipboard', { x: -0.3, y: 0.75, z: -0.1, ry: 0.2, s: 1.1, parent: si }); prop('office_notepads', { pick: ['office_notepads_a4_stack', 'office_notepads_note_stack', 'office_notepads_sticky_stack'], x: 0.3, y: 0.75, z: 0.0, parent: si });
    const fly = canvasTex('gymFlyer', 256, 340, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#103a7a'; c.fillRect(0, 0, w, 70); c.fillStyle = '#fff'; c.font = 'bold 26px DejaVu Sans'; c.textAlign = 'center'; c.fillText('RESTART', w / 2, 32); c.fillText('Q & A', w / 2, 62); c.fillStyle = '#444'; for (let k = 0; k < 9; k++) c.fillRect(24, 100 + k * 24, 150 + (k % 3) * 25, 8); });
    for (let k = 0; k < 4; k++) si.add(noInk(mesh(new THREE.PlaneGeometry(0.21, 0.28), new THREE.MeshStandardMaterial({ map: fly, roughness: 0.8 }), 0.62 + (k % 2) * 0.02, 0.753 + k * 0.002, 0.05 + k * 0.01, { rot: [-Math.PI / 2, 0, 0.2 * k], cast: false })));
    // ball rack with basketballs, folded mats
    const ballT = canvasTex('gymBall', 256, 128, (c, w, h) => { c.fillStyle = '#e8641c'; c.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 2000; i++) { c.fillStyle = 'rgba(80,30,0,0.15)'; c.fillRect(r() * w, r() * h, 2, 2); } c.strokeStyle = '#1a1a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); for (const x of [w / 4, w * 3 / 4]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.beginPath(); c.ellipse(w / 2, h / 2, w * 0.12, h * 0.5, 0, 0, 7); c.stroke(); });
    const ballM = new THREE.MeshStandardMaterial({ map: ballT, roughness: 0.55 }); const rack = new THREE.Group(); rack.position.set(14.7, 0, -4.6); rack.rotation.y = -Math.PI / 2; add(rack);
    for (const y of [0.35, 0.85]) { for (const z of [-0.18, 0.18]) rack.add(box(1.6, 0.03, 0.03, chrome, 0, y, z)); } for (const x of [-0.8, 0.8]) for (const z of [-0.2, 0.2]) rack.add(box(0.03, 1.1, 0.03, chrome, x, 0.55, z));
    for (let k = 0; k < 10; k++) rack.add(sph(0.12, ballM, -0.66 + (k % 5) * 0.32, k < 5 ? 0.49 : 0.99, 0, { seg: 20, seg2: 14 })); rack.children.slice(-10).forEach((b, i) => (b.rotation.set(i, i * 2, 0)));
    for (let k = 0; k < 3; k++) add(box(1.9, 0.09, 1.2, vinyl(k % 2 ? '#2a62d4' : '#f2b820'), 13.6, 0.045 + k * 0.09, -7.2 + k * 0.05));
    prop('plastic_crate_01', { x: 12.3, z: -6.6, ry: 0.3, s: 1.2, parent: g });
    prop('cardboard_box_01', { x: -11.0, z: -3.6, ry: 0.5, parent: g }); prop('cardboard_box_01', { x: -11.05, y: 0.34, z: -3.6, ry: 0.2, parent: g });
  }
  // easel with the restart-plan poster by the table, potted plants by the stage steps
  { const ea = new THREE.Group(); ea.position.set(-6.2, 0, -29.0); ea.rotation.y = 0.35; add(ea);
    for (const s of [-1, 1]) { const lg = box(0.04, 1.9, 0.04, pine, s * 0.35, 0.92, 0); lg.rotation.z = s * 0.08; ea.add(lg); } const bl = box(0.04, 1.8, 0.04, pine, 0, 0.88, -0.35); bl.rotation.x = 0.25; ea.add(bl); ea.add(box(0.9, 0.04, 0.08, pine, 0, 0.9, 0.04));
    const pst = canvasTex('gymPoster', 512, 680, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#103a7a'; c.fillRect(0, 0, w, 110); c.fillStyle = '#fff'; c.font = 'bold 46px DejaVu Sans'; c.textAlign = 'center'; c.fillText('RESTART PLAN', w / 2, 72);
      const steps = ['Inspections', 'Repairs & upgrades', 'Operator licensing', 'Federal approval', 'Power to the grid']; steps.forEach((s, i) => { const y = 170 + i * 104; c.fillStyle = i < 2 ? '#0f8a5a' : '#c8d2e0'; c.beginPath(); c.arc(70, y, 30, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 32px DejaVu Sans'; c.fillText(String(i + 1), 70, y + 11); c.fillStyle = '#1a2a4a'; c.textAlign = 'left'; c.font = 'bold 32px DejaVu Sans'; c.fillText(s, 120, y + 11); c.textAlign = 'center'; if (i < 4) { c.fillStyle = '#c8d2e0'; c.fillRect(66, y + 32, 8, 40); } }); });
    const pb = box(0.84, 1.1, 0.02, new THREE.MeshStandardMaterial({ map: pst, roughness: 0.6 }), 0, 1.48, 0.06); pb.rotation.x = -0.1; ea.add(pb);
    prop('anthurium_botany_01', { pick: ['anthurium_botany_01_a'], x: -9.0, y: 0, z: -35.3, s: 2.2, parent: g }); prop('anthurium_botany_01', { pick: ['anthurium_botany_01_a'], x: 9.0, y: 0, z: -35.3, s: 2.2, parent: g });
    for (const x of [-9.0, 9.0]) add(cyl(0.22, 0.17, 0.4, paint('#c86a3a', 0.6), x, 0, -35.3));
  }
  // wall clock (caged gym clock) on the front wall, left of the proscenium, and on the back wall
  for (const [x, y, z, ry] of [[-12.4, 5.2, -35.82, 0], [-4.4, 5.6, -0.07, Math.PI]]) { prop('wall_clock', { x, y, z, ry, s: 2.6, parent: g });
    const cage = mesh(new THREE.SphereGeometry(0.42, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#30343a', wireframe: true, metalness: 0.6, roughness: 0.4 }), x, y + 0.36, z + (ry ? -0.02 : 0.02), { rot: [ry ? -Math.PI / 2 : Math.PI / 2, 0, 0], cast: false }); cage.scale.set(1, 0.3, 1); add(cage); }
  // exit signs at the front corners too
  for (const x of [-14.5, 14.5]) { const ex = canvasTex('gymExit', 256, 96, () => {}); add(box(0.62, 0.26, 0.1, paint('#e8e6e0', 0.4), x, 3.2, -35.8)); const es = mesh(new THREE.PlaneGeometry(0.56, 0.21), new THREE.MeshBasicMaterial({ map: ex, color: new THREE.Color(2.4, 2.4, 2.4) }), x, 3.33, -35.74, { cast: false }); noInk(es); add(es); }

  // ---------- sun shafts through the right-hand (+x) windows, and dust in them ----------
  const SUN = new THREE.Vector3(0.75, 0.42, 0.5).normalize(), LD = SUN.clone().negate();   // world.js TIMES.indoor.dir
  const shafts = new THREE.Group(); add(shafts);
  { const shaftMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { k: { value: 0.11 }, col: { value: new THREE.Color('#ffd9a0') } },
      vertexShader: 'attribute float along; varying float vA; varying vec3 vN; varying vec3 vV; void main(){ vA = along; vec4 mv = modelViewMatrix * vec4(position,1.0); vV = -mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float k; uniform vec3 col; varying float vA; varying vec3 vN; varying vec3 vV; void main(){ float facing = abs(dot(normalize(vN), normalize(vV))); float f = k * pow(facing, 1.6) * smoothstep(0.0, 0.08, vA) * (1.0 - smoothstep(0.55, 1.0, vA)); gl_FragColor = vec4(col * f, 1.0); }' });
    const len = 24;
    for (const z of winZ) for (const pz of [-WIN_W / 3, 0, WIN_W / 3]) {   // one shaft per pane, so the mullions read
      const y0 = WIN_Y0 + 0.12, y1 = WIN_Y1 - 0.12, hw = WIN_W / 6 - 0.06; const xw = 16.0;
      const c = [[xw, y0, z + pz - hw], [xw, y0, z + pz + hw], [xw, y1, z + pz + hw], [xw, y1, z + pz - hw]].map(v => new THREE.Vector3(...v));
      const pos = [], al = []; const quad = (a, b, c2, d, aa, ab, ac, ad) => { pos.push(...a.toArray(), ...b.toArray(), ...c2.toArray(), ...a.toArray(), ...c2.toArray(), ...d.toArray()); al.push(aa, ab, ac, aa, ac, ad); };
      for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; const a2 = a.clone().addScaledVector(LD, len), b2 = b.clone().addScaledVector(LD, len); quad(a, b, b2, a2, 0, 0, 1, 1); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('along', new THREE.Float32BufferAttribute(al, 1)); geo.computeVertexNormals();
      shafts.add(fx(new THREE.Mesh(geo, shaftMat)));
    }
    // dust motes drifting in the light
    const n = 900, r = rng(31), P = new Float32Array(n * 3); const seeds = [];
    for (let i = 0; i < n; i++) { const z = winZ[Math.floor(r() * winZ.length)] + (r() - 0.5) * WIN_W, y = WIN_Y0 + r() * (WIN_Y1 - WIN_Y0), t = 2 + r() * 15; const p = new THREE.Vector3(16, y, z).addScaledVector(LD, t); seeds.push([p, r() * 6.28, 0.2 + r() * 0.5]); P.set(p.toArray(), i * 3); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const dotT = canvasTex('gymDot', 32, 32, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); });
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.022, map: dotT, color: new THREE.Color(1.6, 1.35, 1.0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    fx(dust); shafts.add(dust); shafts.userData.dust = { geo: dg, seeds };
  }

  // ---------- state ----------
  let lastSlide = null;
  return {
    apply(st, f) {
      const mode = st.mode || 'meeting', t = f / 24;
      chairSets.meeting.visible = mode !== 'safety'; chairSets.safety.visible = mode === 'safety'; banner.visible = mode === 'safety';
      const slide = st.slide || (mode === 'safety' ? 'safety' : 'title'); if (slide !== lastSlide && SLIDE[slide]) { SLIDE.mat.map = SLIDE[slide]; SLIDE.mat.needsUpdate = true; lastSlide = slide; }
      const on = st.shafts !== false && (st.time || 'indoor') === 'indoor'; shafts.visible = on;
      if (on) { const d = shafts.userData.dust; const p = d.geo.attributes.position; d.seeds.forEach(([p0, ph, sp], i) => p.setXYZ(i, p0.x + Math.sin(t * sp + ph) * 0.25, p0.y + Math.sin(t * sp * 0.7 + ph * 2) * 0.18 - ((t * 0.03 * sp) % 0.4), p0.z + Math.cos(t * sp * 0.8 + ph) * 0.25)); p.needsUpdate = true; }
      FU.reflK.value = st.refl ?? 1;
      const mic = st.mic ?? 0, fb = mic === 'feedback', live = !!mic;
      micParts.led.material.color.set(fb ? '#ff2a1a' : live ? '#30ff60' : '#222222').multiplyScalar(live ? 3 : 1);
      const pulse = fb ? 0.6 + 0.4 * Math.sin(t * 40) : 0;
      micParts.halo.visible = live; micParts.halo.material.color.set(fb ? '#ff3020' : '#ffb060'); micParts.halo.material.opacity = fb ? 0.55 + pulse * 0.45 : 0.32; micParts.halo.scale.setScalar(fb ? 1.2 + pulse * 0.5 : 1);
      micParts.rings.forEach((rr, k) => { rr.visible = fb; const u = ((t * 2.2 + k / 3) % 1); rr.scale.setScalar(0.5 + u * 3.2); rr.material.opacity = 0.75 * (1 - u); rr.rotation.set(Math.PI / 2 * 0.0, 0, 0); });
      micParts.light.userData.glow.intensity = fb ? 0.5 + pulse * 0.5 : live ? 0.18 : 0; micParts.light.userData.glow.color = fb ? '#ff4030' : '#ffb060';
      paLeds.forEach(l => l.material.color.set(fb ? '#ff2a1a' : '#30ff60').multiplyScalar(fb ? 3 + pulse * 2 : 3));
    },
  };
}
