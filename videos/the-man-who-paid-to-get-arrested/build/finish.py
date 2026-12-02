# Finishing: captions (SKILL.md §8) over the rendered frames, the audio mix, and the final encode.
# usage: python3 finish.py <framesDir> <out.mp4> [--every N]   (frames named f00000.png/jpg)
import sys, os, json, re, glob, difflib, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
V = os.path.dirname(os.path.abspath(__file__)) + '/..'
frames_dir, out = sys.argv[1], sys.argv[2]
every = int(sys.argv[sys.argv.index('--every') + 1]) if '--every' in sys.argv else 1
FPS, TOTAL = 30, 1530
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
cues = [  # (file, at_s, gain_dB, trim_from_s, length_s, fade_s)
  ('sfx_notes_slap', 0.40, -6, 0, 1.6, 0.2), ('amb_lobby', 0.0, -24, 0, 5.2, 0.4),
  ('sfx_whoosh', 5.05, -20, 0, 1.2, 0.2), ('amb_street', 5.1, -18, 2, 4.3, 0.4), ('sfx_suitcase_cobbles', 6.62, -6, 0, 1.6, 0.2),
  ('sfx_door_bell', 8.95, -10, 0, 2.2, 0.3), ('amb_lobby', 9.0, -24, 5, 21.5, 0.4), ('sfx_footsteps_tile', 9.45, -14, 0, 1.5, 0.3),
  ('sfx_plop_floor', 20.9, -8, 0, 1.2, 0.2), ('sfx_whoosh', 20.45, -22, 0, 1.2, 0.2), ('sfx_mug', 24.3, -10, 0, 1.6, 0.2), ('sfx_blanket', 25.05, -12, 0, 1.4, 0.2), ('sfx_chair', 25.95, -12, 0, 1.3, 0.2),
  ('sfx_whoosh', 26.7, -20, 0, 1.2, 0.2), ('sfx_whoosh', 30.2, -20, 0, 1.2, 0.2), ('amb_hallway', 30.2, -18, 0, 3.8, 0.4), ('sfx_tape', 31.7, -10, 0, 2.2, 0.3),
  ('amb_kitchen_rain', 33.7, -18, 0, 8.9, 0.5), ('sfx_scroll', 35.45, -10, 0, 2.4, 0.3), ('sfx_phone_blip', 36.7, -9, 0, 1.6, 0.2), ('sfx_pencil', 38.3, -14, 0, 4.0, 0.3),
  ('sfx_whoosh', 42.3, -20, 0, 1.2, 0.2), ('amb_lobby', 42.3, -24, 10, 5.8, 0.4), ('sfx_whoosh', 45.25, -18, 0, 1.2, 0.2), ('sfx_fluorescent', 45.75, -12, 0, 2.6, 0.4), ('sfx_cell_crowd', 46.0, -12, 0, 2.2, 0.4),
  ('sfx_whoosh', 47.8, -20, 0, 1.2, 0.2), ('amb_attic', 47.9, -18, 0, 3.1, 0.6), ('sfx_suitcase_slide', 48.6, -10, 0, 1.6, 0.3), ('sfx_pen_click', 50.45, -4, 0, 0.5, 0.05),
]
inputs, filt = [], []
inputs += ['-i', V + '/narration/narration.mp3', '-i', A + 'music_caper.mp3']
# music: starts 1.03 s in so its final chord lands on the last frame; drops out on "Wait" and returns lighter
filt.append("[1:a]atrim=start=1.03,asetpts=PTS-STARTPTS,volume='if(lt(t,26.8),0.26,if(lt(t,29.1),0.26*max(0,1-(t-26.8)/0.25),0.19*min(1,(t-29.1)/0.8)))':eval=frame[mus]")
labels = ['[0:a]', '[mus]']
for k, (name, at, g, tr, ln, fd) in enumerate(cues):
    inputs += ['-i', A + name + '.mp3']; idx = k + 2
    filt.append(f"[{idx}:a]atrim=start={tr}:duration={ln},asetpts=PTS-STARTPTS,afade=t=in:d={min(fd,0.05) if 'sfx' in name else fd},afade=t=out:st={max(0, ln - fd)}:d={fd},volume={g}dB,adelay={T(at)}|{T(at)}[c{k}]")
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
