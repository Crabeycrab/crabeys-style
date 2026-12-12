# Download the realistic CC0 assets (Poly Haven: textures, HDRI skies, glTF props) the sets use, into assets/ph/.
# Poly Haven assets are CC0 (public domain). Re-run to fetch anything missing; files already present are skipped.
import json, os, sys, urllib.request
UA = {'User-Agent': 'Mozilla/5.0 (compatible; asset-fetch/1.0)'}
def _open(url, timeout): return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout)
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'assets', 'ph')
HDRIS = {'belfast_sunset_puresky': '2k', 'kloofendal_48d_partly_cloudy_puresky': '2k'}
TEXTURES = ['concrete_wall_008', 'concrete_floor_02', 'asphalt_02', 'concrete_pavement', 'brick_wall_005', 'brown_brick_02', 'clay_plaster', 'aerial_grass_rock', 'brushed_concrete', 'concrete_tile_facade']
MODELS = ['modular_chainlink_fence', 'modular_electricity_poles', 'utility_box_01', 'utility_box_02', 'flood_lights', 'exterior_aircon_unit', 'Barrel_01', 'wooden_crate_01', 'concrete_road_barrier',
          'security_light', 'metal_trash_can', 'small_lpg_tank', 'shrub_01', 'shrub_02', 'shrub_04', 'tree_small_02', 'cardboard_box_01', 'hand_truck', 'street_lamp_01', 'fire_hydrant',
          'modular_street_seating', 'water_manhole_cover', 'covered_car', 'island_tree_01', 'WoodenChair_01', 'coffee_table_round_01', 'GreenChair_01', 'wall_clock', 'CashRegister_01',
          'Television_01', 'hanging_industrial_lamp', 'anthurium_botany_01', 'vintage_microwave', 'tea_set_01', 'Shelf_01', 'steel_frame_shelves_01', 'trashbag', 'grass_medium_01', 'cement_bag', 'jacaranda_tree']
def get(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0: return
    os.makedirs(os.path.dirname(path), exist_ok=True); tmp = path + '.part'
    with _open(url, 120) as r, open(tmp, 'wb') as f: f.write(r.read())
    os.replace(tmp, path)
def files(aid): return json.load(_open(f'https://api.polyhaven.com/files/{aid}', 60))
if __name__ == '__main__' and len(sys.argv) > 1:   # python3 get_assets.py model_a model_b tex:texture_name hdri:name  (fetch just these)
    for a in sys.argv[1:]:
        if a.startswith('tex:'): TEXTURES[:] = [a[4:]]; MODELS[:] = []; HDRIS.clear()
        elif a.startswith('hdri:'): HDRIS.clear(); HDRIS[a[5:]] = '2k'; TEXTURES[:] = []; MODELS[:] = []
        else: TEXTURES[:] = []; MODELS[:] = [a]; HDRIS.clear()
        for h, res in HDRIS.items(): get(files(h)['hdri'][res]['hdr']['url'], os.path.join(OUT, 'hdri', h + '.hdr')); print('hdri', h, flush=True)
        for t in TEXTURES:
            f = files(t)
            for key, name in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough'), ('AO', 'ao')):
                if key in f and '1k' in f[key]:
                    fm = f[key]['1k'].get('jpg') or f[key]['1k'].get('png'); ext = fm['url'].rsplit('.', 1)[1]; get(fm['url'], os.path.join(OUT, 'tex', t, f'{name}.{ext}'))
            print('tex', t, flush=True)
        for m in MODELS:
            g = files(m)['gltf']['1k']['gltf']; base = os.path.join(OUT, 'models', m)
            get(g['url'], os.path.join(base, m + '.gltf'))
            for rel, inc in g.get('include', {}).items(): get(inc['url'], os.path.join(base, rel))
            print('model', m, flush=True)
    sys.exit(0)
if __name__ == '__main__':
    for h, res in HDRIS.items():
        get(files(h)['hdri'][res]['hdr']['url'], os.path.join(OUT, 'hdri', h + '.hdr')); print('hdri', h, flush=True)
    for t in TEXTURES:
        f = files(t)
        for key, name in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough'), ('AO', 'ao')):
            if key in f and '1k' in f[key]:
                fm = f[key]['1k'].get('jpg') or f[key]['1k'].get('png'); ext = fm['url'].rsplit('.', 1)[1]; get(fm['url'], os.path.join(OUT, 'tex', t, f'{name}.{ext}'))
        print('tex', t, flush=True)
    for m in MODELS:
        try:
            g = files(m)['gltf']['1k']['gltf']; base = os.path.join(OUT, 'models', m)
            get(g['url'], os.path.join(base, m + '.gltf'))
            for rel, inc in g.get('include', {}).items(): get(inc['url'], os.path.join(base, rel))
            print('model', m, flush=True)
        except Exception as e: print('model FAILED', m, e, flush=True)
