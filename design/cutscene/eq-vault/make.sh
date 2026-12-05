#!/bin/bash
# 금고 문 컷신(1장 금고문 개방 · 2장 동력핵 상승 · 3장 푸른 에너지 확산) — 프레임을 뽑고 빛을 얹어 mp4 로 묶는다.
# 사용: bash design/cutscene/eq-vault/make.sh [프레임 폴더]   블렌더는 pip 의 bpy(5.3): pip install bpy
set -e
H="$(dirname "$0")"; D=${1:-/tmp/eqfull}; mkdir -p "$D"
[ -f "$D/f_0457.png" ] || python3 "$H/vault.py" "$D" 960 20
python3 "$H/glow.py" "$D" 121 205      # 빛 번짐 · 빛줄기 — 굴에 들어설 때부터
ffmpeg -v error -y -framerate 24 -i "$D/g/f_%04d.png" -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -movflags +faststart public/assets/game/rpg/cutscene/eq-vault.mp4
