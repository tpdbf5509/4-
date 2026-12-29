"""히든 직업 012 체크메이터 여성 외형 — 사용자가 준 시트(design/checkmater-job/, 12월 29일)를 떼어 낸다.
   원본은 이미 투명 바탕이다. 옅은 먼지만 버린다.
   서 있는 시트: 앞 · 뒤 · 왼쪽 · 오른쪽. 걷는 시트: 4칸 × 4줄, 줄 = 앞 · 뒤 · 왼쪽 · 오른쪽. 왼쪽을 쓴다(게임이 뒤집어 쓴다).
   왕관 끝이 줄 경계를 넘어가 네모로 자르지 않고 덩어리로 찾는다.
   긴 머리가 뒤로 끌려 그림 가운데가 몸 가운데가 아니다. 몸 축을 그림 가운데에 둔다(여백은 투명).
   앞 · 뒤는 왕관 끝, 옆은 얼굴 앞 끝(키의 11.5% 뒤가 몸 축)이 기준이다. 걷는 네 장이 좌우로 떨리지 않는다.
   키 1.45 — 왕관 끝까지 잰 값이다. 왕관을 빼면 다른 히든 직업(1.25)과 머리 · 몸 크기가 비슷하다(정한 값).
   실행: python3 tools/cut-checkmater-char.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "design/checkmater-job")
OUT = os.path.join(ROOT, "public/assets/characters/rpg")
PAD, FAINT, SCALE = 6, 24, 1.45
SIDE_AXIS = 0.115   # 옆모습 — 얼굴 앞 끝에서 몸 축까지(키에 대한 몫)

def figures(path, n):
    a = np.asarray(Image.open(path).convert("RGBA")).copy()
    lab, k = ndimage.label(a[..., 3] > 60)
    size = ndimage.sum(np.ones(lab.shape), lab, range(1, k + 1))
    out = []
    for i in np.argsort(size)[::-1][:n] + 1:
        b = a.copy()
        b[..., 3] = np.where(ndimage.binary_dilation(lab == i, iterations=2) & (a[..., 3] >= FAINT), a[..., 3], 0)
        ys, xs = np.where(b[..., 3] > 0)
        out.append(((ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2, b[ys.min():ys.max() + 1, xs.min():xs.max() + 1]))
    return out

def place(fig, s, side):
    h, w = fig.shape[:2]
    if side: ax = np.where(fig[int(h * 0.3):int(h * 0.42), :, 3] > 128)[1].min() + SIDE_AXIS * h
    else: ax = np.where(fig[:4, :, 3] > 60)[1].mean()
    half = max(ax, w - ax)
    big = Image.new("RGBA", (int(np.ceil(half * 2)), h), (0, 0, 0, 0))
    big.paste(Image.fromarray(fig, "RGBA"), (int(round(half - ax)), 0))
    rw, rh = round(big.size[0] * s), round(h * s)
    o = Image.new("RGBA", (rw + PAD * 2, rh + PAD * 2), (0, 0, 0, 0))
    o.alpha_composite(big.resize((rw, rh), Image.LANCZOS), (PAD, PAD))
    return o

st = [f[2] for f in sorted(figures(os.path.join(SRC, "f-standing-sheet.png"), 4), key=lambda f: f[1])]
wk = sorted(figures(os.path.join(SRC, "f-walk-sheet.png"), 16), key=lambda f: f[0])
wk = [[f[2] for f in sorted(wk[r * 4:r * 4 + 4], key=lambda f: f[1])] for r in range(4)]
ref = Image.open(os.path.join(OUT, "assassin-f", "front.webp")).size[1] - PAD * 2
s = ref * SCALE / st[0].shape[0]
sw = ref * SCALE / wk[0][0].shape[0]
d = os.path.join(OUT, "checkmater-f")
os.makedirs(d, exist_ok=True)
for v, i in (("front", 0), ("turn", 0), ("back", 1), ("side", 2)):
    o = place(st[i], s, v == "side")
    for name in (v, f"{v}-bare"): o.save(os.path.join(d, f"{name}.webp"), quality=92, method=6)
    print(v, o.size)
for r, v in enumerate(("front", "back", "side")):
    for i, fig in enumerate(wk[r]):
        o = place(fig, sw, v == "side")
        o.save(os.path.join(d, f"walk-{v}-{i}.webp"), quality=92, method=6)
        print("walk", v, i, o.size)
