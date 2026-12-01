"""Synthesised soundtrack for "The Crab's Doubloon": an original 6/8 shanty theme (squeezebox + bass + light
percussion) that follows the story, sea/gull ambience, and frame-synced sound effects. Writes a 48 kHz stereo WAV.
usage: python3 audio.py out.wav
"""
import sys, math
import numpy as np
import wave

SR = 48000
FPS = 30
DUR = 1600 / FPS + 0.5
N = int(DUR * SR)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)


def T(frame):
    return (frame - 1) / FPS


def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N:
        return
    sig = sig[:N - i]
    l = math.cos((pan + 1) * math.pi / 4); r = math.sin((pan + 1) * math.pi / 4)
    L[i:i + len(sig)] += sig * gain * l * 1.41
    R[i:i + len(sig)] += sig * gain * r * 1.41


def env(n, a=0.005, d=0.1, s=0.6, r=0.1, hold=None):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    hold = n - a - d - r if hold is None else int(hold * SR)
    hold = max(0, hold)
    e = np.concatenate([np.linspace(0, 1, max(1, a)), np.linspace(1, s, max(1, d)), np.full(hold, s), np.linspace(s, 0, max(1, r))])
    return e[:n] if len(e) >= n else np.pad(e, (0, n - len(e)))


def lp(x, cutoff):
    """one-pole low-pass (cutoff Hz, may be an array)"""
    a = np.exp(-2 * np.pi * np.asarray(cutoff) / SR)
    y = np.empty_like(x); s = 0.0
    if np.ndim(a) == 0:
        b = 1 - a
        for i in range(len(x)):
            s = a * s + b * x[i]; y[i] = s
        return y
    for i in range(len(x)):
        s = a[i] * s + (1 - a[i]) * x[i]; y[i] = s
    return y


def lp_fast(x, cutoff, passes=2):
    """fast IIR via scipy-free vectorised trick: repeated moving average approximating a low-pass"""
    k = max(1, int(SR / (cutoff * 2.2)))
    y = x
    ker = np.ones(k) / k
    for _ in range(passes):
        y = np.convolve(y, ker, mode='same')
    return y


def hp_fast(x, cutoff):
    return x - lp_fast(x, cutoff)


def note_hz(n):
    names = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
    p, o = n[:-1], int(n[-1])
    return 440.0 * 2 ** ((names[p] + 12 * (o + 1) - 69) / 12)


# ------------------------------------------------------------------ instruments
def squeeze(f, dur, vel=1.0, bright=1.0):
    """squeezebox: two detuned reeds (saw + pulse), bellows swell, vibrato"""
    n = int(dur * SR); t = np.arange(n) / SR
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / 0.25, 0, 1)
    ph1 = np.cumsum(f * vib / SR); ph2 = np.cumsum(f * 1.004 * vib / SR)
    saw = 2 * (ph1 % 1) - 1
    pulse = np.where((ph2 % 1) < 0.35, 1.0, -1.0)
    x = 0.55 * saw + 0.45 * pulse
    x = lp_fast(x, 1400 * bright + f, 2)
    return x * env(n, 0.03, 0.08, 0.8, 0.07) * vel * 0.22


def pluck_bass(f, dur, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 8)
    return x * np.exp(-t * 3.2) * env(n, 0.004, 0.05, 1.0, 0.05) * vel * 0.38


def glock(f, dur=1.2, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)
    return x * np.exp(-t * 3.0) * vel * 0.16


def musicbox(f, dur=1.4, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * (1 + 0.3 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 9))
    return x * np.exp(-t * 2.4) * env(n, 0.002, 0.01, 1, 0.05) * vel * 0.14


def bassoon(f0, f1, dur, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / dur)
    ph = np.cumsum(f / SR)
    x = np.sign(np.sin(2 * np.pi * ph)) * 0.5 + np.sin(4 * np.pi * ph) * 0.3
    x = lp_fast(x, 700, 2)
    return x * env(n, 0.02, 0.1, 0.8, 0.12) * vel * 0.35


def kick(vel=1.0):
    n = int(0.25 * SR); t = np.arange(n) / SR
    f = 110 * np.exp(-t * 18) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * vel * 0.5


def tamb(vel=1.0):
    n = int(0.18 * SR); t = np.arange(n) / SR
    x = hp_fast(rng.standard_normal(n), 5000) * (np.exp(-t * 30) + 0.3 * np.exp(-((t - 0.03) * 60) ** 2))
    return x * vel * 0.12


def noise_burst(dur, lo, hi, decay, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = lp_fast(hp_fast(rng.standard_normal(n), lo), hi, 1)
    return x * np.exp(-t * decay) * vel


# ------------------------------------------------------------------ the theme (original, D dorian-ish shanty, 6/8)
BPM = 112                      # dotted-quarter beats per minute
BEAT = 60 / BPM                # one dotted quarter
E8 = BEAT / 3                  # an eighth
THEME = [  # (note, eighths)
    ('D4', 1), ('F4', 1), ('A4', 1), ('D5', 2), ('C5', 1), ('A4', 2), ('G4', 1), ('F4', 2), ('E4', 1),
    ('D4', 1), ('F4', 1), ('A4', 1), ('C5', 2), ('A4', 1), ('G4', 3), ('E4', 3),
    ('D4', 1), ('F4', 1), ('A4', 1), ('D5', 2), ('E5', 1), ('F5', 2), ('E5', 1), ('D5', 2), ('C5', 1),
    ('A4', 2), ('G4', 1), ('E4', 2), ('C4', 1), ('D4', 6),
]
CHORDS = ['Dm', 'Dm', 'C', 'Am', 'Dm', 'F', 'C', 'Dm']   # one per bar (two dotted beats)
CH = {'Dm': ('D3', 'A3', 'F4'), 'C': ('C3', 'G3', 'E4'), 'Am': ('A2', 'E3', 'C4'), 'F': ('F2', 'C3', 'A3'), 'G': ('G2', 'D3', 'B3'),
      'Bb': ('Bb2', 'F3', 'D4')}


def play_theme(t0, t_end, tempo=1.0, gain=1.0, melody=True, perc=True, inst='squeeze', octave=0, chords=True):
    e8 = E8 / tempo
    bar = 6 * e8
    t = t0; i = 0
    while t < t_end:
        nm, k = THEME[i % len(THEME)]
        if melody:
            f = note_hz(nm) * 2 ** octave
            d = min(k * e8 * 0.95, t_end - t)
            if d > 0.03:
                s = squeeze(f, d, 0.9) if inst == 'squeeze' else musicbox(f, max(d, 0.9), 0.9)
                add(s, t, gain, pan=-0.15)
        t += k * e8; i += 1
    # accompaniment
    t = t0; b = 0
    while t < t_end:
        c = CH[CHORDS[b % len(CHORDS)]]
        if chords:
            add(pluck_bass(note_hz(c[0]), min(bar * 0.5, t_end - t) + 0.05, 1.0), t, gain * 0.9, 0.1)
            add(pluck_bass(note_hz(c[1]), min(bar * 0.45, t_end - t - bar / 2) + 0.05, 0.75), t + bar / 2, gain * 0.9, 0.1) if t + bar / 2 < t_end else None
            for off in (1, 2, 4, 5):     # off-beat chord stabs
                tt = t + off * e8
                if tt < t_end:
                    for nn in c[1:]:
                        if inst == 'squeeze':
                            add(squeeze(note_hz(nn), e8 * 0.6, 0.45, 0.6), tt, gain * 0.5, pan=0.3)
                        else:
                            add(musicbox(note_hz(nn) * 2, 0.6, 0.35), tt, gain * 0.5, pan=0.3)
        if perc:
            add(kick(0.8), t, gain); add(kick(0.6), t + bar / 2, gain)
            for off in (2, 5):
                if t + off * e8 < t_end:
                    add(tamb(0.9), t + off * e8, gain, pan=0.4)
        t += bar; b += 1


# ------------------------------------------------------------------ build the cue sheet
# 1-130 cove, 131-235 deck, 236-318 scope, 319-420 deck2, 421-610 jetty, 611-830 dig, 831-930 pit (CLUNK 866),
# 931-1010 hole, 1011-1118 chest (lid 1040, pinch 1104), 1119-1250 flail, 1251-1460 night, 1461-1600 finale
play_theme(T(1), T(232), tempo=1.0, gain=0.55, perc=False)                      # light opening (no drums)
add(glock(note_hz('A5'), 1.5), T(278), 0.9); add(glock(note_hz('D6'), 1.5), T(282), 0.7)   # the X is spotted
for k, nn in enumerate(('D4', 'F4', 'A4', 'D5')):                                 # suspense pad under the scope view
    add(squeeze(note_hz(nn) * 0.5, T(318) - T(240), 0.25, 0.4), T(240), 0.5, pan=-0.2 + 0.1 * k)
add(squeeze(note_hz('D5'), 0.35, 1.0), T(344), 0.8); add(squeeze(note_hz('A5'), 0.5, 1.0), T(344) + 0.18, 0.8)   # "there!"
play_theme(T(372), T(860), tempo=1.0, gain=0.62, perc=True)                      # adventure: jetty walk + digging
# CLUNK: music stops dead; a held tremolo while they stare
for k, nn in enumerate(('D3', 'A3', 'D4', 'F4')):
    n = int((T(1040) - T(868)) * SR); t = np.arange(n) / SR
    trem = 0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)
    add(squeeze(note_hz(nn), T(1040) - T(868), 0.35, 0.5) * trem[:int((T(1040) - T(868)) * SR)], T(868), 0.5 * (1 + t[:1].sum()), pan=-0.3 + 0.2 * k)
# lid opens: shimmer arpeggio
for k, nn in enumerate(('D5', 'F5', 'A5', 'D6', 'F6', 'A6')):
    add(glock(note_hz(nn), 1.4, 0.9), T(1040) + k * 0.05, 0.8, pan=-0.5 + 0.2 * k)
add(bassoon(note_hz('A2'), note_hz('E2'), 0.9), T(1060), 0.9)                    # "...one coin?"
add(bassoon(note_hz('E2'), note_hz('F2'), 0.4), T(1062) + 0.95, 0.6)
# pinch: frantic shanty double-time
play_theme(T(1106), T(1236), tempo=1.55, gain=0.6, perc=True)
add(bassoon(note_hz('D3'), note_hz('D2'), 0.9), T(1226), 0.8)
# night: gentle music-box waltz of the same tune, slow, ends on a resolved chord
play_theme(T(1262), T(1590), tempo=0.62, gain=0.5, perc=False, inst='musicbox', octave=1)
for nn in ('D4', 'A4', 'D5', 'F5'):
    add(musicbox(note_hz(nn), 2.5, 0.8), T(1582), 0.7)

# ------------------------------------------------------------------ ambience
t = np.arange(N) / SR
sea = lp_fast(rng.standard_normal(N), 700, 2) * 0.9 + lp_fast(rng.standard_normal(N), 2500, 1) * 0.15
swell = 0.55 + 0.45 * np.sin(2 * np.pi * t / 6.5) ** 2 + 0.15 * np.sin(2 * np.pi * t / 2.3)
lvl = np.interp(t, [0, T(420), T(421), T(610), T(611), T(1250), T(1251), DUR], [0.07, 0.07, 0.1, 0.1, 0.06, 0.06, 0.045, 0.04])
L += sea * swell * lvl; R += np.roll(sea, 3000) * swell * lvl


def gull(dur=0.5):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 1500 + 900 * np.sin(np.pi * tt / dur) - 600 * tt / dur
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    am = (0.5 + 0.5 * np.sin(2 * np.pi * 28 * tt))
    return x * am * env(n, 0.02, 0.1, 0.7, 0.15) * 0.06


for (fr, pan) in ((20, -0.6), (75, 0.5), (160, 0.7), (205, -0.4), (450, 0.3), (540, -0.5)):
    add(gull(0.45), T(fr), 1.0, pan); add(gull(0.35), T(fr) + 0.55, 0.7, pan)
# night crickets from the island + ship creaks
n = int((DUR - T(1251)) * SR); tt = np.arange(n) / SR
cr = np.sin(2 * np.pi * 4300 * tt) * (np.sin(2 * np.pi * 30 * tt) > 0.3) * (np.sin(2 * np.pi * 0.8 * tt) > 0) * 0.012
add(cr, T(1251), 1.0, 0.5)


def creak(dur=0.7, f0=180):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = f0 * (1 + 0.3 * np.sin(np.pi * tt / dur))
    pulses = (np.sin(2 * np.pi * np.cumsum(f / 6) / SR) > 0.95).astype(float)
    x = lp_fast(np.convolve(pulses, np.exp(-np.arange(200) / 30), 'same') * rng.standard_normal(n) * 0.3 + pulses, 2500)
    return x * env(n, 0.05, 0.1, 0.8, 0.2) * 0.25


for fr in (150, 300, 1270, 1360, 1440, 1520):
    add(creak(0.8, 150 + fr % 60), T(fr), 0.8, -0.3)

# ------------------------------------------------------------------ foley
# spyglass extending (metal slide) and collapsing
for fr, up in ((166, True), (340, False)):
    n = int(0.35 * SR); tt = np.arange(n) / SR
    f = 900 + (1400 if up else -500) * tt / 0.35
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15 + noise_burst(0.35, 3000, 9000, 4, 0.4)
    add(x * env(n, 0.01, 0.05, 0.7, 0.1), T(fr), 0.6, 0.3)
    add(noise_burst(0.06, 2000, 9000, 60, 0.8), T(fr) + 0.33, 0.5, 0.3)


def step_wood(vel=1.0):
    n = int(0.16 * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * 140 * tt) * np.exp(-tt * 40) + noise_burst(0.16, 300, 2500, 35, 0.4)
    return x * vel * 0.32


def step_sand(vel=1.0):
    return noise_burst(0.14, 400, 3500, 22, 0.35 * vel)


# jetty footsteps: 11 frames per step, the two of them out of step with each other
for k in range(14):
    add(step_wood(0.9 + 0.1 * (k % 2)), T(448 + 11 * k), 1.0, -0.2 + 0.05 * (k % 2))
    add(step_wood(0.75), T(454 + 11 * k), 0.9, 0.25)
# digging: strike (crunch), throw release (whoosh) and landing (patter)
digs = [(660, 668, 683), (690, 698, 713), (720, 728, 743), (750, 758, 773), (780, 788, 803)]
for (r, s, rel) in digs:
    add(noise_burst(0.25, 500, 4000, 14, 0.9), T(s), 0.9, -0.2)
    add(np.sin(2 * np.pi * 90 * np.arange(int(0.1 * SR)) / SR) * np.exp(-np.arange(int(0.1 * SR)) / SR * 40) * 0.4, T(s), 0.8, -0.2)
    n = int(0.3 * SR); tt = np.arange(n) / SR
    wh = noise_burst(0.3, 600, 2500, 2, 0.5) * np.sin(np.pi * tt / 0.3)
    add(wh, T(rel) - 0.05, 0.6, -0.4)
    add(noise_burst(0.35, 800, 6000, 10, 0.5), T(rel + 11), 0.6, -0.5)
add(noise_burst(0.25, 500, 4000, 14, 0.9), T(858), 0.6, -0.2)
# CLUNK on the chest lid: hollow wooden knock + metal band ring
n = int(0.9 * SR); tt = np.arange(n) / SR
clunk = (np.sin(2 * np.pi * 95 * tt) * np.exp(-tt * 12) + 0.6 * np.sin(2 * np.pi * 210 * tt) * np.exp(-tt * 16)
         + 0.25 * np.sin(2 * np.pi * 1730 * tt) * np.exp(-tt * 5) + 0.15 * np.sin(2 * np.pi * 2410 * tt) * np.exp(-tt * 6))
add(clunk * 0.7, T(866), 1.0)
# joy hops in the pit shot
for fr in (884, 893, 902):
    add(step_sand(0.8), T(fr), 0.7, 0.3)
# lid creak and thump open
add(creak(0.45, 260), T(1036), 1.2, 0.1)
add(np.sin(2 * np.pi * 80 * np.arange(int(0.2 * SR)) / SR) * np.exp(-np.arange(int(0.2 * SR)) / SR * 25) * 0.5, T(1048), 0.9)
# crab: clicks when it raises its claw, then the SNAP
def click(vel=1.0):
    return noise_burst(0.03, 2500, 9000, 150, 0.9 * vel)


for fr in (1088, 1090, 1092, 1310, 1313, 1316, 1596, 1598):
    add(click(), T(fr), 0.9, 0.2)
n = int(0.25 * SR); tt = np.arange(n) / SR
snap = noise_burst(0.25, 1500, 9000, 40, 1.2) + np.sin(2 * np.pi * 1200 * tt) * np.exp(-tt * 50) * 0.6
add(snap, T(1104), 1.0)
# slide whistle up (the yelp), hat whoosh, hat lands (boing)
n = int(0.5 * SR); tt = np.arange(n) / SR
f = 500 * (2.6 ** (tt / 0.5))
add(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.01, 0.05, 0.8, 0.1) * 0.25, T(1105), 1.0, -0.1)
add(noise_burst(0.4, 400, 1800, 3, 0.4) * np.sin(np.pi * np.arange(int(0.4 * SR)) / int(0.4 * SR)), T(1105), 0.7, 0.4)
n = int(0.6 * SR); tt = np.arange(n) / SR
f = 220 + 140 * np.exp(-tt * 6) * np.sin(2 * np.pi * 9 * tt)
add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5) * 0.35, T(1145), 1.0, -0.1)
# flail hops
for k in range(7):
    add(step_sand(0.7), T(1125 + k * 10), 0.6, -0.2)
# night: the sigh (bassoon slide), the giggle (music box trill)
add(bassoon(note_hz('F3'), note_hz('C3'), 0.8, 0.8), T(1290), 0.7)
for k in range(6):
    add(musicbox(note_hz('A5') * (1.12 if k % 2 else 1.0), 0.3, 0.6), T(1330) + k * 0.07, 0.6, 0.3)

# ------------------------------------------------------------------ mix
mix = np.stack([L, R], 1)
fade = np.ones(N); fi = int(T(1580) * SR); fade[fi:] = np.linspace(1, 0, N - fi)
mix *= fade[:, None]
mix[:int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
peak = np.max(np.abs(mix))
mix = np.tanh(mix / peak * 1.1) * 0.89
out = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1] if len(sys.argv) > 1 else 'soundtrack.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print('audio', DUR, 's peak', peak)
