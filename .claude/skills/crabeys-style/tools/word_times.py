# Word timings for the user's narration, used exactly as sent: Whisper medium.en word timestamps.
# usage: python3 word_times.py narration.mp3 narration.lines.json narration_script.txt
# The audio is decoded with ffmpeg first (this build's PyAV cannot open files directly), and the script text is
# given to Whisper as a prompt so names and numbers come out spelled the way the user wrote them.
import json, subprocess, sys, numpy as np
from faster_whisper import WhisperModel
src, out, script = sys.argv[1:4]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(raw, np.float32)
m = WhisperModel('medium.en', device='cpu', compute_type='int8', cpu_threads=4)
segs, _ = m.transcribe(audio, word_timestamps=True, initial_prompt=open(script).read())
W = [{'word': w.word.strip(), 'start': round(w.start, 2), 'end': round(w.end, 2)} for s in segs for w in s.words]
json.dump({'source': "the user's take, unmodified; word times from Whisper medium.en", 'words': W}, open(out, 'w'))
print(len(W), 'words,', W[-1]['end'] if W else 0, 's')
