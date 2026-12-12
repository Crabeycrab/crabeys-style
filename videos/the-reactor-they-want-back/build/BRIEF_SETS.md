# Brief for set builders: "The Reactor They Want Back"

A ~14 min 16:9 YouTube story video (narration in `../narration_script_plain.txt`, word timings in
`../narration/narration.lines.json`). The tech giants restart the reactor next to Three Mile Island. Cast: Kenji (retired
plant operator, ~70), his neighbour Rosa (eleven in 1979, now ~56), his granddaughter Lin (works in a data centre, later at
the plant), Dale (restart-crew boss), Howard (diner owner), extras (1979 operators, governor on TV, engineers, townspeople).

## The look (the user's reference: `../../reference_study3/clip.mp4`, 72 s, plus stills `../../reference_study3/c_*.png`)
- Backgrounds are REAL-looking 3D: scanned PBR materials, real HDRI skies, real CC0 props (Poly Haven), soft sun shadows,
  ambient occlusion in every corner and contact, bounce light, haze in the distance, bloom halos on every light. Dense and
  full of things; never empty, never cartoonish flat colours. A MIX of materials in every wide shot: glossy (paint, tiles,
  polished floors), metal, glass, emissive (lamps, screens, LEDs), cloth, matte (plaster, concrete, wood).
- Bright, saturated, sunny. Lamps and screens glow (MeshBasicMaterial colours above 1 bloom; `glowM(col, k)`).
- Characters are flat 2D cut-out cards (drawn elsewhere) standing in the 3D world; they are ~1.3-1.9 m tall. Leave clear,
  well-lit floor space where people stand and walk, at believable furniture heights (table 0.75 m, chair seat 0.45 m,
  counter 0.95 m, desk 0.74 m).
- Physical light: one sun direction; interiors get window light plus practical lights `K.L(x, y, z, col, intensity,
  range)` (a pool of point lights follows the camera to the nearest practicals).

## How the world is built
- `sets/world.js` builds the scene and loads one module per place: `sets/<file>.js` with
  `export async function build(K, O)` where `O` is the place's origin (THREE.Vector3). Build everything relative to `O`
  (use a `THREE.Group` at `O`, add it with `K.add(g)`). Return an optional object `{ apply(st, f) {}, update(t) {} }`:
  `apply` runs every frame with the shot's `state` object (put your animatable switches there, e.g. `st.tv`, `st.rods`,
  `st.spin`) and the frame number `f` (24 fps for this video); `update(t)` gets seconds.
- Also `export const SPOTS = { name: [x, y, z], ... }` (relative to O) for every place a character stands or sits, and
  camera suggestions `export const CAMS = { name: { pos: [..], tgt: [..], fov } }` (relative to O). Document the layout in
  a header comment (what is where, which way the room faces, where the windows are).
- The kit `K` (see world.js): `THREE, S, add, prop(name, {pick, x, y, z, ry, s, parent}), need([names]) (async; load
  props before prop()), grass(pointsFn, n, seed, parent), pbr(texName, {color, rough, normal, envI, side}), tiled(geo, w,
  h, tile), pbox(w, h, d, mat, tile, x, y, z), mesh(geo, mat, x, y, z, {rot, cast}), box, cyl, sph, plane, M, glowM(col,
  k), glass(), paint(col, rough), metal(col, rough), canvasTex(key, w, h, drawFn) (2D canvas texture: signs, screens,
  posters, labels; key must be unique), rng(seed), checker, L(...) practical light, steamTex, kits, hash, uTime`.
  Read `sets/world.js` and `lib/build.js` / `lib/paint.js` for exact signatures; copy how PLANT / DINER / STREET are made.
- Assets: Poly Haven CC0 only. Fetch with `python3 get_assets.py <model_id> [tex:<texture_id>] [hdri:<id>]` into
  `assets/ph/` (shared). List models: `https://api.polyhaven.com/assets?t=models` (categories nature, plants, trees,
  furniture, industrial, electronics, lighting, props, containers, food, appliances, office...). `pbr()` loads
  `tex/<name>/diff.jpg` etc.; check a fetched texture's extensions. Keep each set's cost sane: one frame at 1920x1080
  must stay under ~3 s (instanced meshes for repeats, no huge counts of unique heavy models).

## Testing your set
- Write your own test shots file `shots_<file>.js` (copy the format of `shots.js`: `export const SHOTS = [S(i, () => ({
  cam: {pos, tgt, fov}, state: {time: 'day'|'dusk'|'indoor', ...yourSwitches}, sun: [x, y, z, size], opts: {focus,
  focusRange, bloom: 0.35, dof: 0.3}, chars: {} }))]`, `TOTAL`, `THUMB`, `words`). Characters are optional in tests;
  to include them use keys from `cast.py` (kenji, rosa, lin, lin_plant, dale, howard, op1, op2, mom1979, governor, caller,
  engineer, inspector, town1..3) and run the sprite flow first:
  `QX="&w=1920&h=1080&cel&shots=shots_<file>.js" node collect.js reqs 0 N out/reqs_<file>.json 1 && PROCS=2 python3 sprites.py out/reqs_<file>.json && python3 index_sprites.py`
- Render: `node render.js main.html out/<file> "0,1,2" 0 "w=1920&h=1080&cel&shots=shots_<file>.js" --jpg`
  then look at the JPGs (downscale to 1280 wide to view). Iterate until it looks like the reference: real, dense, lit.
- Do NOT edit `sets/world.js`, `main.html`, `shots.js`, `cast.py`, `ref_wardrobe.py`, `lib/*` (other people are working
  in them) - only your own `sets/<file>.js`, `shots_<file>.js`, and `out/<file>/`. If you truly need a change in a shared
  file, say so in your final report instead.
- Do not commit; the lead commits. Report: what you built, SPOTS/CAMS, state switches, render time per frame, and the
  path of your best test frames.
