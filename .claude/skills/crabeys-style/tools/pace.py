#!/usr/bin/env python3
"""Re-time a narration to the reference pacing and write word timings.

usage: python3 pace.py narration_in.(mp3|wav) narration_out.wav

1. Finds every word and its start/end with a local Whisper model (free, offline
   after the first download; no ElevenLabs credits).
2. Rebuilds the audio with the pauses the reference shorts use:
   after . -> 0.20 s, after , -> 0.18 s, after ? or ! -> 0.25 s,
   before a time/scene jump (Then, Soon, Later, Meanwhile, Next, ...) -> 0.45 s,
   no gap inside a phrase is touched, lead-in silence -> 0.05 s, tail -> 0.25 s.
3. Writes narration_out.lines.json: {"lines":[{text,start,end}], "words":[{word,start,end}]}
   with times in the new audio, for animation and caption timing.

First run installs/downloads (only if missing):
  pip install -q faster-whisper soundfile numpy
  model files -> ~/.cache/fw-small-en (direct file downloads, no hub API calls)
"""
import json, os, re, subprocess, sys, tempfile, urllib.request

import numpy as np
import soundfile as sf

MODEL_DIR = os.path.expanduser("~/.cache/fw-small-en")
MODEL_FILES = ["config.json", "tokenizer.json", "vocabulary.txt", "model.bin"]
SR = 24000
GAP = {".": 0.20, ",": 0.18, "?": 0.25, "!": 0.25, ":": 0.20, ";": 0.20}
JUMP_GAP = 0.45
JUMP_WORDS = {"then", "soon", "later", "meanwhile", "next", "suddenly", "finally",
              "eventually", "years", "months", "weeks", "days", "hours"}
LEAD, TAIL = 0.05, 0.25


def ensure_model():
    os.makedirs(MODEL_DIR, exist_ok=True)
    for f in MODEL_FILES:
        p = os.path.join(MODEL_DIR, f)
        if not os.path.exists(p) or os.path.getsize(p) == 0:
            url = f"https://huggingface.co/Systran/faster-whisper-small.en/resolve/main/{f}"
            print("downloading", f, file=sys.stderr)
            urllib.request.urlretrieve(url, p)


def load(path):
    tmp = tempfile.NamedTemporaryFile(suffix=".wav", delete=False).name
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", path, "-ac", "1",
                    "-ar", str(SR), tmp], check=True)
    a, _ = sf.read(tmp, dtype="float32")
    os.unlink(tmp)
    return a


def words_of(audio):
    from faster_whisper import WhisperModel
    ensure_model()
    m = WhisperModel(MODEL_DIR, device="cpu", compute_type="int8")
    a16 = np.interp(np.arange(0, len(audio), SR / 16000), np.arange(len(audio)), audio).astype("float32")
    segs, _ = m.transcribe(a16, word_timestamps=True, beam_size=5)
    return [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]


def main(src, dst):
    audio = load(src)
    W = words_of(audio)
    if not W:
        sys.exit("no speech found")
    # cut points: middle of each inter-word gap; pieces = word spans
    pieces, out_words, out = [], [], []
    t = LEAD
    out.append(np.zeros(int(LEAD * SR), "float32"))
    for i, (w, s, e) in enumerate(W):
        s0 = W[i - 1][2] if i else max(0.0, s - 0.03)
        e0 = W[i + 1][1] if i + 1 < len(W) else min(len(audio) / SR, e + 0.15)
        # keep the natural edges: start at word start (tiny pre-roll), end at word end
        a = audio[int(max(s - 0.02, s0) * SR): int(min(e + 0.02, e0) * SR)]
        a = a.copy(); f = min(len(a) // 4, int(0.005 * SR))
        if f > 1:
            a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)  # 5 ms fades, no clicks
        out.append(a)
        out_words.append({"word": w, "start": round(t + 0.02, 3), "end": round(t + len(a) / SR - 0.02, 3)})
        t += len(a) / SR
        if i + 1 < len(W):
            nxt = W[i + 1][0].lower().strip(",.?!")
            p = w[-1:]
            if p in GAP:
                g = JUMP_GAP if (p in ".?!" and nxt in JUMP_WORDS) else GAP[p]
                g = max(0.05, g - 0.04)  # the 0.02 s word pre/post-roll already adds 0.04 s
            else:
                g = max(0.0, min(W[i + 1][1] - e, 0.06))  # keep inside-phrase flow tight
            out.append(np.zeros(int(g * SR), "float32"))
            t += g
    out.append(np.zeros(int(TAIL * SR), "float32"))
    y = np.concatenate(out)
    sf.write(dst, y, SR)
    # lines = sentences
    lines, cur = [], []
    for wd in out_words:
        cur.append(wd)
        if wd["word"][-1:] in ".?!":
            lines.append(cur); cur = []
    if cur:
        lines.append(cur)
    data = {"lines": [{"text": " ".join(x["word"] for x in L), "start": L[0]["start"], "end": L[-1]["end"]} for L in lines],
            "words": out_words}
    base = os.path.splitext(dst)[0]
    json.dump(data, open(base + ".lines.json", "w"), indent=1)
    dur = len(y) / SR
    print(f"{dst}: {dur:.2f}s, {len(out_words)} words, {len(out_words)/dur:.2f} words/s, {len(lines)} lines")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
