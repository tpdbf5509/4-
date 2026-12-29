"""웨폰마스터 한 벌 「푸른 뇌신」 연출 시트(12월 30일) — 지금 있는 px/*.webp 를 밝기에 따라 푸른 번개 색으로 다시 칠해 px/bolt/ 에 둔다.
시트마다 밝기를 고르게 편 뒤 칠한다(암흑 시트처럼 어두운 것도 번개로 보이게). 칸 규격은 원래 시트와 같다.
  python3 tools/tint-wm-bolt.py"""
import glob, os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../public/assets/game/rpg/effects/hidden-jobs/weaponmaster/px")
RAMP = np.array([[8, 26, 110], [14, 62, 208], [24, 124, 255], [64, 196, 255], [170, 240, 255], [244, 254, 255]], np.float32)   # 옷 그림의 머리카락 · 불꽃 색
os.makedirs(os.path.join(D, "bolt"), exist_ok=True)
for p in sorted(glob.glob(os.path.join(D, "*.webp"))):
    a = np.asarray(Image.open(p).convert("RGBA")).astype(np.float32)
    lum = a[..., :3] @ np.array([0.3, 0.55, 0.15], np.float32)
    m = a[..., 3] > 60
    lo, hi = np.percentile(lum[m], [3, 97])
    u = np.clip((lum - lo) / max(1, hi - lo), 0, 1) * (len(RAMP) - 1)
    i = np.minimum(u.astype(int), len(RAMP) - 2); f = (u - i)[..., None]
    a[..., :3] = RAMP[i] * (1 - f) + RAMP[i + 1] * f
    Image.fromarray(a.round().astype(np.uint8), "RGBA").save(os.path.join(D, "bolt", os.path.basename(p)), quality=82, method=6)
