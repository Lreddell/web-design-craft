#!/usr/bin/env bash
# Cut a seamless muted loop from free stock footage and encode it for the web.
#   loop_video.sh <in.mp4> <out-prefix> <start s> <end s> <crossfade s> <scale> [crf=30] [grade]
#   e.g. loop_video.sh raw/100402.mp4 assets/video/card-spring 0.5 6.8 0.6 540:-2 30 "eq=contrast=1.06:saturation=0.9"
# The tail of the segment crossfades into its head, so the loop has no visible jump.
# Writes <out>.mp4 (H.264, faststart, 24 fps), <out>.webm (AV1 via SVT-AV1) and <out>-poster.jpg.
# In HTML: <video muted loop playsinline preload="none" poster="...-poster.webp">, AV1 webm source
# first with type='video/webm; codecs="av01.0.05M.08"', then the mp4. Always give it a pause button
# and keep it paused under prefers-reduced-motion and Save-Data.
set -euo pipefail
command -v ffmpeg >/dev/null || { echo "ffmpeg is missing: install it (brew install ffmpeg, apt-get install ffmpeg, winget install ffmpeg)" >&2; exit 2; }
in=$1; out=$2; S=$3; E=$4; F=$5; SC=$6; CRF=${7:-30}; GR=${8:-null}
L=$(python3 -c "print(round($E-$S-$F,3))"); OFF=$(python3 -c "print(round($L-$F,3))"); SF=$(python3 -c "print(round($S+$F,3))")
ffmpeg -v error -y -i "$in" -filter_complex "[0:v]split[a][b];[a]trim=start=$SF:end=$E,setpts=PTS-STARTPTS[x];[b]trim=start=$S:end=$SF,setpts=PTS-STARTPTS[y];[x][y]xfade=transition=fade:duration=$F:offset=$OFF,scale=$SC:flags=lanczos,$GR,format=yuv420p[v]" -map "[v]" -an -c:v libx264 -preset slow -crf "$CRF" -profile:v high -movflags +faststart -r 24 "$out.mp4"
ffmpeg -v error -y -i "$out.mp4" -c:v libsvtav1 -preset 6 -crf 42 -an "$out.webm" 2>/dev/null || echo "AV1 encode failed: ship the mp4 alone"
ffmpeg -v error -y -ss 0.4 -i "$out.mp4" -frames:v 1 -q:v 3 "$out-poster.jpg"
echo "$out loop=${L}s mp4=$(du -k "$out.mp4" | cut -f1)KB webm=$(du -k "$out.webm" 2>/dev/null | cut -f1)KB"
