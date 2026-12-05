#!/bin/bash
# 금고 문 컷신 — 프레임을 뽑고 mp4 로 묶는다. 사용: bash design/cutscene/eq-vault/make.sh [프레임 폴더]
# 블렌더는 pip 의 bpy(5.3) 로 돌린다: pip install bpy
set -e
D=${1:-/tmp/eqfull}; mkdir -p "$D"
[ -f "$D/f_0205.png" ] || python3 "$(dirname "$0")/vault.py" "$D" 960 20
ffmpeg -v error -y -framerate 24 -i "$D/f_%04d.png" -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart public/assets/game/rpg/cutscene/eq-vault.mp4
