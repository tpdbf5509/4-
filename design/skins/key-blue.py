"""파란 바탕 걷기 시트 → 투명 PNG(새벽별의 천사, 12월 1일 사용자 그림).
가장자리에서 이어진 바탕색 점만 지우고, 둘레 3px 은 바탕색과의 거리로 반투명 · 파란 물 빼기.
  python3 design/skins/key-blue.py design/skins/bl-angel-walk-src.png design/skins/bl-angel-walk.png"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

src, dst = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(src).convert("RGB")).astype(np.float32)
h, w = a.shape[:2]
edge = np.r_[a[0], a[-1], a[:, 0], a[:, -1]]
bg = np.median(edge, 0)
d = np.sqrt(((a - bg) ** 2).sum(2))
core = d < 16
lab, _ = ndimage.label(core)
border = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])
bgm = np.isin(lab, border[border > 0])
# 후광 고리 안처럼 갇힌 바탕도 지운다 — 바탕색에 아주 가깝고 넓은 덩어리만(옷 · 머리카락은 따뜻한 색이라 걸리지 않는다)
tight, n = ndimage.label(d < 14)
sizes = ndimage.sum(np.ones_like(d), tight, range(1, n + 1))
bgm |= np.isin(tight, [i + 1 for i, v in enumerate(sizes) if v >= 40])
band = ndimage.binary_dilation(bgm, iterations=3) & ~bgm
alpha = np.where(bgm, 0.0, 1.0)
alpha = np.where(band, np.clip((d - 16) / 40, 0, 1), alpha)
k = np.maximum(alpha, 1e-3)[..., None]
col = np.clip((a - bg * (1 - k)) / k, 0, 255)
Image.fromarray(np.dstack([col, alpha * 255]).astype(np.uint8), "RGBA").save(dst)
print("bg", bg, "transparent", round(1 - alpha.mean(), 3))
