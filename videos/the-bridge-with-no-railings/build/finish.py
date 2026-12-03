# Finishing: captions (SKILL.md §8) over the rendered frames, the audio mix, and the final encode.
# usage: python3 finish.py <framesDir> <out.mp4> [--every N]   (frames named f00000.png/jpg)
import sys, os, json, re, glob, difflib, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
V = os.path.dirname(os.path.abspath(__file__)) + '/..'
frames_dir, out = sys.argv[1], sys.argv[2]
every = int(sys.argv[sys.argv.index('--every') + 1]) if '--every' in sys.argv else 1
FPS, TOTAL = 30, 2333
# ---- caption words: the script's words, timed by the take's word starts ----
script = open(V + '/narration_script.txt').read().split()
wt = json.load(open(V + '/narration/narration.lines.json'))['words']
key = lambda s: re.sub(r"[^a-z']", '', s.lower())
sm = difflib.SequenceMatcher(None, [key(w) for w in script], [key(w['word']) for w in wt])
times = [None] * len(script)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    for k in range(i2 - i1): times[i1 + k] = (wt[min(j1 + k, j2 - 1 if j2 > j1 else j1)]['start'], wt[min(j1 + k, j2 - 1 if j2 > j1 else j1)]['end'])
caps = []  # (text, start, end)
i = 0
while i < len(script):
    s, e = times[i]; text = script[i]
    if len(key(text)) <= 3 and e - s < 0.2 and i + 1 < len(script): text = text + ' ' + script[i + 1]; e = times[i + 1][1]; i += 1
    caps.append([text, s, e]); i += 1
for k in range(len(caps)):  # stay until the next word, disappear in pauses > 0.4 s and at the end
    nxt = caps[k + 1][1] if k + 1 < len(caps) else None
    caps[k][2] = nxt if nxt is not None and nxt - caps[k][2] <= 0.4 else caps[k][2] + 0.1
font = ImageFont.truetype(os.path.dirname(os.path.abspath(__file__)) + '/fonts/Montserrat-ExtraBold.ttf', 76)
faces = {}
fp = os.path.join(frames_dir, 'faces.json')
if os.path.exists(fp): faces = {int(k): v for k, v in json.load(open(fp)).items()}
def caption_for(f):
    t = f / FPS
    for text, s, e in caps:
        if s <= t < e: return text
    return None
def draw(im, f):
    text = caption_for(f)
    if not text: return im
    W, H = im.size; sc = W / 1080
    fnt = font if sc == 1 else ImageFont.truetype(font.path, int(76 * sc))
    d = ImageDraw.Draw(im); bb = d.textbbox((0, 0), text, font=fnt, stroke_width=int(6 * sc)); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    cy = 0.70 * H
    for (x, y, rx, ry) in faces.get(f, []):  # nudge so the caption never covers a face
        fx0, fx1, fy0, fy1 = (x - rx) * W, (x + rx) * W, (y - ry) * H, (y + ry) * H
        if fx1 > (W - tw) / 2 and fx0 < (W + tw) / 2 and fy0 < cy + th and fy1 > cy - th:
            cy = fy1 + th * 1.1 if fy1 + th * 1.2 < H * 0.9 else fy0 - th * 1.1
    x, y = (W - tw) / 2 - bb[0], cy - th / 2 - bb[1]
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).text((x + 4 * sc, y + 6 * sc), text, font=fnt, fill=(0, 0, 0, 150), stroke_width=int(6 * sc), stroke_fill=(0, 0, 0, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(6 * sc)); im = Image.alpha_composite(im.convert('RGBA'), sh)
    ImageDraw.Draw(im).text((x, y), text, font=fnt, fill=(255, 255, 255, 255), stroke_width=int(6 * sc), stroke_fill=(0, 0, 0, 255))
    return im.convert('RGB')
tmp = out + '.capframes'; os.makedirs(tmp, exist_ok=True)
files = {int(re.findall(r'f(\d+)', os.path.basename(p))[0]): p for p in glob.glob(os.path.join(frames_dir, 'f*.*')) if p.endswith(('.jpg', '.png'))}
n = 0
for f in range(0, TOTAL, every):
    src = files.get(f) or files.get(max([k for k in files if k <= f], default=min(files)))
    draw(Image.open(src).convert('RGB'), f).save(os.path.join(tmp, f'c{n:05d}.jpg'), quality=95); n += 1
# ---- audio mix ----
A = V + '/audio/'; mix = out + '.mix.wav'
def T(s): return int(s * 1000)
# every file is first levelled: hits to a -3 dBFS peak, ambiences to a -30 dBFS rms bed; cue gains are relative to that
LEVEL = {'amb': ('rms', -30), 'sfx': ('peak', -3)}
cues = [  # (file, at_s, gain_dB, trim_from_s, length_s, fade_s)
  ('amb_canyon', 0.0, -2, 0, 9.6, 0.5), ('sfx_rail_tear', 0.30 - 0.52, 0, 0, 1.6, 0.1), ('sfx_whoosh', 4.30, -10, 0, 1.0, 0.1),
  ('sfx_cart_creep', 2.30, -12, 1.2, 2.6, 0.4), ('sfx_whoosh', 6.45, -8, 0, 1.0, 0.1),
  ('sfx_cart_crash', 9.87 - 0.09, -1, 0, 2.6, 0.3), ('sfx_trot_chat', 9.0, -16, 0.0, 1.0, 0.2),
  ('amb_village', 14.2, 0, 0, 15.0, 0.6), ('amb_village', 29.0, -3, 0, 0.6, 0.3),
] + [('sfx_rail_tear', (799 + 6 + 16 * i) / 30 - 0.52, -6 - (i % 2) * 2, 0.3, 1.0, 0.1) for i in range(4)] + [
  ('amb_canyon', 29.2, -2, 4, 10.4, 0.6), ('sfx_mule_stop', 31.92 - 1.28, -3, 0, 2.4, 0.2), ('sfx_reins', 34.1, -2, 0, 3.0, 0.3), ('sfx_cart_creep', 37.4, -6, 1.2, 2.2, 0.3),
  ('amb_village', 39.2, -2, 3, 9.2, 0.5), ('sfx_chalk', 40.2 - 0.12, -4, 0, 1.2, 0.1), ('sfx_chalk', 42.34 - 0.12, -4, 0, 1.2, 0.1), ('sfx_chalk', 43.84 - 0.12, -3, 0, 1.2, 0.1),
  ('amb_canyon', 48.3, -3, 10, 3.0, 0.4), ('sfx_whoosh', 50.95, -9, 0, 1.0, 0.1), ('sfx_ice_steps', 51.2, -10, 0, 4.4, 0.4),
  ('sfx_whoosh', 55.40, -9, 0, 1.0, 0.1), ('amb_village', 55.5, -6, 5, 7.0, 0.5), ('sfx_trot_chat', 61.45 - 5.2, -4, 0, 5.6, 0.3),
  ('amb_canyon', 62.4, 0, 2, 3.3, 0.4), ('sfx_bridge_groan', 62.5, -2, 0, 2.8, 0.3), ('sfx_whoosh', 63.85, -7, 0, 1.0, 0.1),
  ('amb_village', 65.4, -4, 9, 3.8, 0.4), ('sfx_leaves', 65.5 - 0.6, -6, 0, 3.8, 0.4), ('sfx_whoosh', 68.85, -10, 0, 1.0, 0.1),
  ('amb_canyon', 68.9, 0, 8, 9.0, 0.8), ('sfx_far_crash', 70.63 - 0.12, -10, 0, 2.5, 0.3), ('sfx_cart_creep', 72.1, -12, 0.8, 3.4, 0.5), ('sfx_breath', 75.95, -4, 0, 1.6, 0.2),
]
inputs, filt = [], []
inputs += ['-i', V + '/narration/narration.mp3', '-i', A + 'music_canyon.mp3']
# music: the final chord rings out at the last frame; ducks a little on "Wait," then returns
filt.append("[1:a]asetpts=PTS-STARTPTS,volume='0.065*if(lt(t,44.4),1,if(lt(t,46.0),1-0.45*min(1,(t-44.4)/0.3),0.55+0.45*min(1,(t-46.0)/1.5)))':eval=frame,afade=t=out:st=76.6:d=1.17[mus]")
labels = ['[0:a]', '[mus]']
def lvl_gain(name):
    kind, tgt = LEVEL['amb' if name.startswith('amb') else 'sfx']
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', A + name + '.mp3', '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    mean = float(re.findall(r'mean_volume: (-?[\d.]+) dB', o)[0]); peak = float(re.findall(r'max_volume: (-?[\d.]+) dB', o)[0])
    return tgt - (mean if kind == 'rms' else peak)
LG = {}
for k, (name, at, g, tr, ln, fd) in enumerate(cues):
    if name not in LG: LG[name] = lvl_gain(name)
    inputs += ['-i', A + name + '.mp3']; idx = k + 2; at = max(0, at)
    filt.append(f"[{idx}:a]atrim=start={tr}:duration={ln},asetpts=PTS-STARTPTS,afade=t=in:d={min(fd,0.05) if 'sfx' in name else fd},afade=t=out:st={max(0, ln - fd)}:d={fd},volume={g + LG[name]:.2f}dB,adelay={T(at)}|{T(at)}[c{k}]")
    labels.append(f'[c{k}]')
filt.append(''.join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=duration={TOTAL / FPS},aresample=48000[mx]")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', ';'.join(filt), '-map', '[mx]', mix], check=True)
# master to -14 LUFS, true peak -1.5 dB (gain + limiter, measured)
def meas(p):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]); P = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', o)[-1]); return I, P
g = 0.0
for it in range(3):
    I, P = meas(mix if it == 0 else out + '.master.wav')
    if it: g += -14 - I
    else: g = -14 - I + 0.3
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mix, '-af', f'volume={g:.2f}dB,alimiter=limit=0.78:attack=4:release=60:level=false', '-ar', '48000', out + '.master.wav'], check=True)
I, P = meas(out + '.master.wav'); print(f'mix: {I} LUFS, true peak {P} dBFS')
fr = FPS / every
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fr), '-i', os.path.join(tmp, 'c%05d.jpg'), '-i', out + '.master.wav', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out], check=True)
print('wrote', out)
