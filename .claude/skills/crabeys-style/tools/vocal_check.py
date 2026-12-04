# Background music must be instrumental (ElevenLabs music can still sing even when asked not to): transcribe it and
# fail if any real words come out.  usage: python3 vocal_check.py music.mp3
import subprocess, sys, numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=2)
segs, _ = m.transcribe(np.frombuffer(raw, np.float32), vad_filter=True)
hits = [(round(s.start, 1), s.text) for s in segs if s.no_speech_prob < 0.6 and len(s.text.strip()) > 3]
for h in hits: print(*h)
print('speech segments:', len(hits)); sys.exit(1 if hits else 0)
