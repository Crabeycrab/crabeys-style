"""Composite rendered shots into the final film: 7-frame dissolves during the switch moves, spyglass mask,
vignette (0.8 day / 0.55 night) with a darker bottom edge, grade crossfades, fade out; upscale to 1080x1920
and mux with the soundtrack.
usage: python3 post.py RENDER_DIR soundtrack.wav out.mp4 [--frames a-b]
"""
import sys, os, subprocess, math
import numpy as np
from PIL import Image, ImageFilter
from shots import SHOTS, render_range, TOTAL

RD, WAV, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
FR = None
if '--frames' in sys.argv:
    a, b = sys.argv[sys.argv.index('--frames') + 1].split('-'); FR = (int(a), int(b))
W, H = 1080, 1920
VIG = {'day': 0.8, 'golden': 0.78, 'golden_low': 0.72, 'sunset': 0.62, 'sunset_hi': 0.62, 'night': 0.55}
_masks = {}


def vignette(look, w, h):
    key = (look, w, h)
    if key in _masks:
        return _masks[key]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (x / w - 0.5) * 2; ny = (y / h - 0.5) * 2
    r = np.sqrt((nx * 0.95) ** 2 + (ny * 0.62) ** 2)
    k = VIG[look]
    v = 1 - (1 - k) * np.clip((r - 0.45) / 0.75, 0, 1) ** 1.6
    # the bottom of the frame always darker than the centre (~0.6-0.7 at the bottom row)
    v *= 1 - 0.32 * np.clip((ny - 0.35) / 0.65, 0, 1) ** 1.4
    _masks[key] = v[..., None]
    return _masks[key]


def scope_mask(w, h):
    key = ('scope', w, h)
    if key in _masks:
        return _masks[key]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy, R = w / 2, h * 0.47, w * 0.47
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / R
    inside = np.clip((1.0 - d) / 0.025, 0, 1)
    dark = 1 - 0.55 * np.clip((d - 0.7) / 0.3, 0, 1) ** 2          # lens falloff toward the rim
    ring = np.exp(-((d - 1.0) / 0.012) ** 2)
    _masks[key] = (inside * dark)[..., None], ring[..., None]
    return _masks[key]


def load(s, f):
    p = os.path.join(RD, s['name'], '%04d.png' % f)
    for sub in ('redo', 'redo2'):        # re-rendered shots win over the first pass
        alt = os.path.join(os.path.dirname(RD.rstrip('/')), sub, s['name'], '%04d.png' % f)
        if os.path.exists(alt):
            p = alt
    if not os.path.exists(p):
        return None
    im = Image.open(p).convert('RGB')
    a = np.asarray(im).astype(np.float32) / 255
    h, w = a.shape[:2]
    if s.get('scope'):
        m, ring = scope_mask(w, h)
        a = a * m + np.array([0.74, 0.55, 0.22]) * ring * 0.9
        a = a * (1 - ring * 0.1)
    a = a * vignette(s['look'], w, h)
    fo = s.get('fade_out')
    if fo and f >= fo[0]:
        a = a * (1 - min(1, (f - fo[0]) / (fo[1] - fo[0])))
    return a


def frame(f):
    cands = []
    for i, s in enumerate(SHOTS):
        a, b = render_range(s)
        if a <= f <= b:
            cands.append(s)
    if len(cands) == 1:
        return load(cands[0], f)
    s1, s2 = cands[0], cands[1]
    t0 = s1['end'] - 3
    al = min(1, max(0, (f - t0 + 0.5) / 7))
    x, y = load(s1, f), load(s2, f)
    if x is None:
        return y
    if y is None:
        return x
    return x * (1 - al) + y * al


def main():
    a, b = FR or (1, TOTAL)
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', '30', '-i', '-',
           '-ss', str((a - 1) / 30), '-i', WAV, '-t', str((b - a + 1) / 30),
           '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest',
           '-movflags', '+faststart', OUT]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    last = None
    for f in range(a, b + 1):
        x = frame(f)
        if x is None:
            x = last if last is not None else np.zeros((1280, 720, 3), np.float32)
            print('missing frame', f, file=sys.stderr)
        last = x
        im = Image.fromarray((np.clip(x, 0, 1) * 255 + 0.5).astype(np.uint8)).resize((W, H), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))
        p.stdin.write(im.tobytes())
    p.stdin.close(); p.wait()
    print('wrote', OUT)


if __name__ == '__main__':
    main()
