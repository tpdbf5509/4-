"""히든 직업 013 제천대성 남성 외형 — 사용자가 준 시트(design/wukong-job/, 12월 31일)를 떼어 낸다.
   원본은 흰 바탕에 옅은 보랏빛 그림자가 있다. 바탕은 가장자리에서 이어진 흰색과 갇힌 순백만 지운다. 머리카락 · 다리 사이의 작은 틈도 지우되 눈과 호피의 흰 털 높이는 남긴다.
   그림자는 발치에서만 지운다. 테두리에 밴 흰빛은 덜어 낸다.
   서 있는 시트: 앞 · 뒤 · 왼쪽 · 오른쪽. 걷는 시트: 4칸 × 4줄, 줄 = 앞 · 뒤 · 왼쪽 · 오른쪽. 왼쪽을 쓴다(게임이 뒤집어 쓴다).
   목도리와 꼬리가 한쪽으로 뻗어 그림 가운데가 몸 가운데가 아니다. 앞 · 뒤는 머리, 옆은 얼굴 앞 끝(키의 9.5% 뒤)을 몸 축으로 삼아 그림 가운데에 둔다.
   키 1.3 — 흑룡(014)과 같다(정한 값).
   실행: python3 tools/cut-wukong-char.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "design/wukong-job")
OUT = os.path.join(ROOT, "public/assets/characters/rpg")
PAD, SCALE = 6, 1.3
SIDE_AXIS = 0.095

def figures(path, n):
    a = np.asarray(Image.open(path).convert("RGB")).astype(float); lo, hi = a.min(2), a.max(2)
    body, k = ndimage.label(lo < 225); size = ndimage.sum(np.ones(lo.shape), body, range(1, k + 1)); out = []
    for i in np.argsort(size)[::-1][:n] + 1:
        ys, xs = np.where(body == i); y0, y1, x0, x1 = max(0, ys.min() - 6), ys.max() + 3, max(0, xs.min() - 8), xs.max() + 9
        c, l, m = a[y0:y1, x0:x1], lo[y0:y1, x0:x1], body[y0:y1, x0:x1]; H = y1 - y0; h = hi[y0:y1, x0:x1]
        white = l > 236; yy = np.arange(H)[:, None]; white |= (yy > H * 0.9) & (l > 120) & (h - l < 40) & (c[..., 2] >= c[..., 0] - 2)   # 발치의 보랏빛 그림자
        g, q = ndimage.label(white); edge = set(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]) - {0}
        cnt = ndimage.sum(np.ones(g.shape), g, range(1, q + 1)); pure = ndimage.mean(l, g, range(1, q + 1)); top = ndimage.maximum(l, g, range(1, q + 1)); my = [m[0] / H for m in ndimage.center_of_mass(white, g, range(1, q + 1))]
        bg = np.isin(g, list(edge | {j + 1 for j in range(q) if (cnt[j] > 14 and pure[j] > 249) or (cnt[j] > 2 and top[j] > 246 and not 0.18 < my[j] < 0.27 and not 0.48 < my[j] < 0.68)}))
        near = ndimage.binary_dilation(bg, iterations=3) & ~bg                       # 바탕에 닿은 세 겹 — 흰빛이 섞인 만큼 비친다
        core = ndimage.minimum_filter(l, 7); al = np.where(near, np.clip((255 - l) / np.maximum(255 - core, 1), 0, 1), 1.0); al[bg] = 0
        rgb = np.where(near[..., None], np.clip((c - 255 * (1 - al[..., None])) / np.maximum(al[..., None], 0.05), 0, 255), c)
        keep, z = ndimage.label(al > 0.4); s2 = ndimage.sum(np.ones(keep.shape), keep, range(1, z + 1)); al[~ndimage.binary_dilation(keep == np.argmax(s2) + 1, iterations=2)] = 0   # 옆 칸 조각 · 먼지
        f = np.dstack([rgb, al * 255]).round().astype(np.uint8); Y, X = np.where(f[..., 3] > 20)
        out.append(((ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2, f[Y.min():Y.max() + 1, X.min():X.max() + 1]))
    return out

def place(fig, s, side):
    h, w = fig.shape[:2]; on = fig[..., 3] > 128
    if side: ax = np.where(on[int(h * 0.17):int(h * 0.24)])[1].min() + SIDE_AXIS * h
    else: ax = np.where(on[int(h * 0.05):int(h * 0.2)])[1]; ax = (ax.min() + ax.max()) / 2
    half = max(ax, w - ax); big = Image.new("RGBA", (int(np.ceil(half * 2)), h), (0, 0, 0, 0)); big.paste(Image.fromarray(fig, "RGBA"), (int(round(half - ax)), 0))
    rw, rh = round(big.size[0] * s), round(h * s); o = Image.new("RGBA", (rw + PAD * 2, rh + PAD * 2), (0, 0, 0, 0)); o.alpha_composite(big.resize((rw, rh), Image.LANCZOS), (PAD, PAD))
    return o

st = [f[2] for f in sorted(figures(os.path.join(SRC, "m-standing-sheet.png"), 4), key=lambda f: f[1])]
wk = sorted(figures(os.path.join(SRC, "m-walk-sheet.png"), 16), key=lambda f: f[0])
wk = [[f[2] for f in sorted(wk[r * 4:r * 4 + 4], key=lambda f: f[1])] for r in range(4)]
ref = (Image.open(os.path.join(OUT, "assassin-f", "front.webp")).size[1] - PAD * 2) * SCALE
s, sw = ref / st[0].shape[0], ref / wk[0][0].shape[0]
d = os.path.join(OUT, "wukong-m"); os.makedirs(d, exist_ok=True)
for v, i in (("front", 0), ("turn", 0), ("back", 1), ("side", 2)):
    o = place(st[i], s, v == "side")
    for name in (v, f"{v}-bare"): o.save(os.path.join(d, f"{name}.webp"), quality=92, method=6)
    print(v, o.size)
for r, v in enumerate(("front", "back", "side")):
    for i, fig in enumerate(wk[r]):
        o = place(fig, sw, v == "side"); o.save(os.path.join(d, f"walk-{v}-{i}.webp"), quality=92, method=6); print("walk", v, i, o.size)
