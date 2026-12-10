# sprites/index.json: every drawn sprite key (png + json present), read by main.html to reuse sharper drawings
import os, json
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sprites')
ks = sorted(f[:-4] for f in os.listdir(d) if f.endswith('.png') and os.path.exists(os.path.join(d, f[:-4] + '.json')))
json.dump(ks, open(os.path.join(d, 'index.json'), 'w')); print('indexed', len(ks))
