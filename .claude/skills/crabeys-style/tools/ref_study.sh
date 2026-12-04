#!/bin/bash
# Study a reference short cheaply: one overview sheet (18 frames across the whole video) and one motion strip
# (12 consecutive frames, every 3rd frame, from a moment you pick).  usage: ref_study.sh video.mp4 outdir [motion_start_s]
set -e; V="$1"; O="$2"; T="${3:-10}"; mkdir -p "$O"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); ST=$(python3 -c "print(max(1,float('$D')/18))")
ffmpeg -loglevel error -y -i "$V" -vf "fps=1/$ST,scale=160:284,tile=9x2" -frames:v 1 "$O/sheet.jpg"
ffmpeg -loglevel error -y -ss "$T" -i "$V" -vf "select='not(mod(n\,3))',scale=150:267,tile=12x1" -frames:v 1 "$O/motion.jpg"
echo "$O/sheet.jpg $O/motion.jpg"
