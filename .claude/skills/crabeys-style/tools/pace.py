#!/usr/bin/env python3
"""Re-time a narration to the reference pacing and write word timings.

usage: python3 pace.py narration_in.(mp3|wav) narration_out.wav

1. Finds every word and its start/end with a local Whisper model (free, offline
   after the first download; no ElevenLabs credits).
2. Rebuilds the audio with the pauses the reference shorts use:
   after . -> 0.20 s, after , -> 0.18 s, after ? or ! -> 0.25 s,
   before a time/scene jump (Then, Soon, Later, Meanwhile, Next, ...) -> 0.45 s,
   lead-in silence -> 0.05 s, tail -> 0.25 s. Cuts are made only inside real
   silence found from the audio's loudness, never at Whisper's word edges
   (they run early and clip the words), so every word keeps its natural decay
   and the flow inside a phrase is untouched. Splices crossfade inside the take's
   own room tone, so there are no digital-silence dropouts.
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


SILENCE_DB = -45.0   # 5 ms RMS this far below the peak counts as silence (raised over a noise floor)
MIN_GAP = 0.06       # shorter quiet stretches are stop consonants inside words, not gaps
MIN_STRETCH = 0.10   # only lengthen natural gaps at least this long
XF = 0.02            # crossfade at every splice, inside the take's own room tone


def quiet_mask(audio):
    hop = int(0.005 * SR)
    n = len(audio) // hop
    rms = np.sqrt((audio[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
    db = 20 * np.log10(rms / (np.abs(audio).max() + 1e-9))
    floor = float(np.percentile(db, 5))
    thr = min(-35.0, max(SILENCE_DB, floor + 12))
    return db < thr, hop, db, floor


def longest_quiet(quiet, hop, t0, t1):
    """Longest silent stretch between t0 and t1 (seconds), as sample indices, or None."""
    i0, i1 = max(0, int(t0 * SR / hop)), min(len(quiet), int(t1 * SR / hop) + 1)
    best, s = None, None
    for k in range(i0, i1 + 1):
        q = k < i1 and quiet[k]
        if q and s is None:
            s = k
        elif not q and s is not None:
            if best is None or k - s > best[1] - best[0]:
                best = (s, k)
            s = None
    if best is None or (best[1] - best[0]) * hop / SR < MIN_GAP:
        return None
    return best[0] * hop, best[1] * hop


def splice(parts, xf):
    """Join arrays with equal-power crossfades; returns the audio and each part's start."""
    y, starts = parts[0].copy(), [0]
    for p in parts[1:]:
        n = min(xf, len(y), len(p))
        st = len(y) - n
        if n:
            r = np.linspace(0, 1, n, dtype="float32")
            y = np.concatenate([y[:st], y[st:] * np.cos(r * np.pi / 2) + p[:n] * np.sin(r * np.pi / 2), p[n:]])
        else:
            y = np.concatenate([y, p])
        starts.append(st)
    return y, starts


def main(src, dst):
    audio = load(src)
    W = words_of(audio)
    if not W:
        sys.exit("no speech found")
    quiet, hop, db, floor = quiet_mask(audio)
    loud = np.flatnonzero(~quiet)
    last = (loud[-1] + 1) * hop
    start = max(0, loud[0] * hop - int(LEAD * SR))
    end = min(len(audio), last + int(TAIL * SR))
    xf = int(XF * SR)
    # Each phrase break gets the reference pause, made only inside real silence found from the
    # audio itself (Whisper's word ends run early, and cutting there clips the words). The pause
    # keeps half its length on each side of the gap, so every decay and onset stays whole, and
    # splices crossfade inside the take's own room tone (no digital-silence dropouts). The flow
    # inside a phrase is never touched.
    parts, spans, pos, breaks, done = [], [], start, 0, 0
    for i in range(len(W) - 1):
        w, s, e = W[i]
        p = w[-1:]
        if p not in GAP:
            continue
        breaks += 1
        nxt_w, nxt_s, _ = W[i + 1]
        nxt = nxt_w.lower().strip(",.?!")
        g = int((JUMP_GAP if (p in ".?!" and nxt in JUMP_WORDS) else GAP[p]) * SR)
        run = longest_quiet(quiet, hop, e - 0.15, nxt_s + 0.15)
        if run is None:
            continue  # no real gap here: never cut through sound
        a, b = run
        # Tighten to the true room tone: soft tails and onsets (above the noise floor + 6 dB)
        # stay with their words, so the kept half-pauses are measured from real silence.
        ia, ib = a // hop, b // hop
        while ia < ib and db[ia] > floor + 6:
            ia += 1
        while ib > ia and db[ib - 1] > floor + 6:
            ib -= 1
        a, b = ia * hop, ib * hop
        if b - a < MIN_GAP * SR or a <= pos or b > end:
            continue
        if b - a > g + xf:  # shorten: keep g/2 after the word and g/2 before the next one
            ka, kb = a + g // 2 + xf // 2, b - (g - g // 2) - xf // 2
            parts.append(audio[pos:ka]); spans.append((pos, ka)); pos = kb; done += 1
        elif b - a < g and (b - a) / SR >= MIN_STRETCH and e - 0.05 <= (a + b) / 2 / SR <= nxt_s + 0.05:
            m, q = (a + b) // 2, (b - a) // 4  # lengthen with the gap's own room tone
            tone = audio[a + q:b - q]
            need = g - (b - a) + 2 * xf
            reps = -(-need // len(tone))
            fill = np.concatenate([tone if k % 2 == 0 else tone[::-1] for k in range(reps)])[:need]
            parts += [audio[pos:m], fill]; spans += [(pos, m), None]; pos = m; done += 1
    parts.append(audio[pos:end]); spans.append((pos, end))
    y, starts = splice(parts, xf)
    f_in, f_out = int(0.01 * SR), int(0.12 * SR)
    y[:f_in] *= np.linspace(0, 1, f_in, dtype="float32")
    y[-f_out:] *= np.linspace(1, 0, f_out, dtype="float32") ** 2
    pad = int(TAIL * SR) - (end - last)
    if pad > 0:
        y = np.concatenate([y, np.zeros(pad, "float32")])
    sf.write(dst, y, SR)

    def remap(t):
        r = int(t * SR)
        for span, st in zip(spans, starts):
            if span is None:
                continue
            pa, pb = span
            if r < pa:
                return st / SR  # inside a shortened gap: snap to the next part
            if r <= pb:
                return (st + r - pa) / SR
        return len(y) / SR

    out_words = [{"word": w, "start": round(remap(s), 3), "end": round(remap(e), 3)} for w, s, e in W]
    touched = sum(abs((o["end"] - o["start"]) - (e - s)) > 0.01 for o, (_, s, e) in zip(out_words, W))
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
    print(f"{dst}: {dur:.2f}s, {len(out_words)} words, {len(out_words)/dur:.2f} words/s, {len(lines)} lines, "
          f"{done} of {breaks} phrase breaks set, {touched} words touched by a cut")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
