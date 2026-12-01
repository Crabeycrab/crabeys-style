#!/usr/bin/env python3
"""Crabey's narrator: Kokoro voice am_fenrir, tuned to the reference delivery.
Usage: python3 narrator.py lines.json out.mp3
  lines.json = ["First line.", "Second line.", ...]  (one narration line per entry)
Writes out.mp3 (-14 LUFS) and out.lines.json (start/end seconds of every line and estimated per-word times, for the animation and captions).
Needs: pip install kokoro-onnx soundfile pyworld numpy ; model files in $KOKORO_DIR (default ~/.cache/kokoro):
  kokoro-v1.0.onnx, voices-v1.0.bin  from https://huggingface.co/fastrtc/kokoro-onnx
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf, pyworld as pw
from kokoro_onnx import Kokoro

VOICE = "am_fenrir"      # male narrator
TARGET_WPS = 3.7         # words per second (reference pace)
TARGET_F0 = 202.0        # Hz, centre pitch of the reference delivery
TARGET_SD = 0.30         # liveliness: std of log pitch
MAX_GAIN = 1.8           # cap on intonation stretch
GAP = 0.09               # seconds between lines (tight, almost no pauses)

d = os.environ.get("KOKORO_DIR", os.path.expanduser("~/.cache/kokoro"))
k = Kokoro(os.path.join(d, "kokoro-v1.0.onnx"), os.path.join(d, "voices-v1.0.bin"))
lines = json.load(open(sys.argv[1])); out = sys.argv[2]
words = sum(len(l.split()) for l in lines)

def synth(speed):
    parts, marks, t = [], [], 0.0
    for l in lines:
        s, sr = k.create(l, voice=VOICE, speed=speed, lang="en-us")
        on = np.where(np.abs(s) > 0.01)[0]; s = s[max(0, on[0] - 200): on[-1] + 400]
        marks.append([round(t, 3), round(t + len(s) / sr, 3)])
        parts += [s, np.zeros(int(GAP * sr), np.float32)]; t += len(s) / sr + GAP
    return np.concatenate(parts).astype(np.float64), sr, marks

speed = 1.3
for _ in range(4):                                   # settle the speed on the target pace
    y, sr, _m = synth(speed); speed *= TARGET_WPS / (words / (len(y) / sr))
y, sr, marks = synth(speed)
f0, t = pw.harvest(y, sr, f0_floor=60, f0_ceil=500)
sp, ap = pw.cheaptrick(y, f0, t, sr), pw.d4c(y, f0, t, sr)
v = f0 > 0; lf = np.log(f0[v]); gain = min(TARGET_SD / lf.std(), MAX_GAIN)
f0[v] = np.exp(np.log(TARGET_F0) + (lf - np.median(lf)) * gain)   # same voice, centred at 202 Hz, livelier
z = pw.synthesize(f0, sp, ap, sr); z = z / np.max(np.abs(z)) * 0.9
tmp = out + ".tmp.wav"; sf.write(tmp, z.astype(np.float32), sr)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "24000", out], check=True)
os.remove(tmp)
def word_times(line, a, b):
    # estimate each word's start/end inside the line: longer words and words before punctuation take longer
    ws = line.split(); wt = [len(w.strip(".,!?;:\"'")) + 2 + (3 if w[-1] in ".,!?;:" else 0) for w in ws]
    tot = sum(wt); res, t = [], a
    for w, x in zip(ws, wt):
        d = (b - a) * x / tot; res.append({"word": w, "start": round(t, 3), "end": round(t + d, 3)}); t += d
    return res
json.dump([{"text": l, "start": a, "end": b, "words": word_times(l, a, b)} for l, (a, b) in zip(lines, marks)],
          open(os.path.splitext(out)[0] + ".lines.json", "w"), indent=1)
print(f"{out}: {len(z)/sr:.1f}s, speed {speed:.2f}, {words/(len(z)/sr):.2f} words/s")
