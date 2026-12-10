#!/bin/bash
# Render frames A..B in batches of 250, each in a fresh browser: Chromium's WebGL context degrades after
# ~500-1000 frames of sprite textures and then draws black. A batch that hits a black frame is retried.
A=$1; B=$2; OUT=${3:-out/frames}; QY=${4:-}; N=250
for ((s=A; s<=B; s+=N)); do e=$((s+N-1)); [ $e -gt $B ] && e=$B
  for t in 1 2 3 4; do node render.js main.html $OUT $s $e "$QY" --jpg --resume 2>&1 | grep -E "rendered|skipped|black|Error" ; [ ${PIPESTATUS[0]} = 0 ] && break; done
done
