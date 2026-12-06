#!/bin/bash
# 레비아탄 007 계승 컷신 — 프레임을 뽑고 빛 · 어둠 들고 나기를 얹어 mp4 로 묶는다.
# 사용: bash design/cutscene/lv-contract/make.sh [프레임 폴더]   블렌더는 pip 의 bpy(5.3): pip install bpy
set -e
H="$(dirname "$0")"; D=${1:-/tmp/lvfull}; mkdir -p "$D"
[ -f "$D/f_0493.png" ] || python3 "$H/sea.py" "$D" 800 10
python3 "$H/post.py" "$D"
ffmpeg -v error -y -framerate 24 -i "$D/g/f_%04d.png" -vf scale=960:540:flags=lanczos -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart public/assets/game/rpg/cutscene/lv-contract.mp4
