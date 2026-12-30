"""히든 직업 014 흑룡 여성 · 남성 외형 — 사용자가 준 시트(design/blackdragon-job/, 둘 다 12월 31일)를 떼어 낸다.
   원본은 흰 바탕에 옅은 보랏빛 그림자가 있다. 바탕은 가장자리에서 이어진 흰색과 갇힌 순백만 지운다(흰 머릿결 · 눈은 남는다).
   그림자는 발치에서만 지운다. 테두리에 밴 흰빛은 덜어 낸다.
   서 있는 시트: 앞 · 뒤 · 왼쪽 · 오른쪽. 걷는 시트: 4칸 × 4줄, 줄 = 앞 · 뒤 · 왼쪽 · 오른쪽. 왼쪽을 쓴다(게임이 뒤집어 쓴다).
   뿔과 긴 머리가 한쪽으로 뻗어 그림 가운데가 몸 가운데가 아니다. 앞 · 뒤는 허리, 옆은 머리꼭지 둘레를 몸 축으로 삼아 그림 가운데에 둔다.
   키 1.3 — 다른 히든 직업(1.25)과 머리 · 몸 크기가 비슷하다(정한 값).
   남성은 팔 둘레의 검은 불티가 몸과 떨어져 있어 가까운 사람에게 붙이고, 갇힌 순백은 팔과 몸 사이 · 천 고리 사이에서만 지운다(눈 · 이마띠 · 흰 앞머리가 남는다).
   실행: python3 tools/cut-blackdragon-char.py f|m"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "design/blackdragon-job")
OUT = os.path.join(ROOT, "public/assets/characters/rpg")
PAD, SCALE = 6, 1.3
G = sys.argv[1]; MALE = G == "m"

def figures(path, n):
    a = np.asarray(Image.open(path).convert("RGB")).astype(float); lo, hi = a.min(2), a.max(2)
    body, k = ndimage.label(lo < 225); size = ndimage.sum(np.ones(lo.shape), body, range(1, k + 1)); out = []
    big = np.argsort(size)[::-1][:n] + 1
    if MALE:                                                                         # 떨어진 불티를 가장 가까운 사람에게 붙인다
        gap, near = ndimage.distance_transform_edt(~np.isin(body, big), return_indices=True); own = body[near[0], near[1]]
        far = ndimage.minimum(gap, body, range(k + 1)); body = np.where((body > 0) & (far[body] < 40), own, body)
    for i in big:
        ys, xs = np.where(body == i); y0, y1, x0, x1 = max(0, ys.min() - 6), ys.max() + 3, max(0, xs.min() - 8), xs.max() + 9
        c, l, m = a[y0:y1, x0:x1], lo[y0:y1, x0:x1], body[y0:y1, x0:x1]; H = y1 - y0; h = hi[y0:y1, x0:x1]
        white = l > 236; yy = np.arange(H)[:, None]; white |= (not MALE) & (yy > H * 0.9) & (l > 120) & (h - l < 40) & (c[..., 2] >= c[..., 0] - 2)   # 발치의 보랏빛 그림자
        g, q = ndimage.label(white); tall = [b[0].stop - b[0].start for b in ndimage.find_objects(g)]; hole = lambda j: H * 0.4 < mid[j][0] < H * 0.83 and (mid[j][0] > H * 0.64 or tall[j] > H * 0.06)   # 허리띠 칸은 낮고 겨드랑이 틈은 길다
        edge = set(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]) - {0}
        cnt = ndimage.sum(np.ones(g.shape), g, range(1, q + 1)); pure = ndimage.mean(l, g, range(1, q + 1)); mid = ndimage.center_of_mass(white, g, range(1, q + 1))
        bg = np.isin(g, list(edge | {j + 1 for j in range(q) if cnt[j] > 14 and pure[j] > (250 if MALE else 249) and (hole(j) if MALE else True) and not (not MALE and 0.3 < mid[j][1] / g.shape[1] < 0.7 and mid[j][0] < H * 0.6)}))   # 가운데 위쪽은 가슴 끈 사이와 머릿결이라 남긴다
        near = ndimage.binary_dilation(bg, iterations=3) & ~bg                       # 바탕에 닿은 세 겹 — 흰빛이 섞인 만큼 비친다
        core = ndimage.minimum_filter(l, 7); al = np.where(near, np.clip((255 - l) / np.maximum(255 - core, 1), 0, 1), 1.0); al[bg] = 0
        rgb = np.where(near[..., None], np.clip((c - 255 * (1 - al[..., None])) / np.maximum(al[..., None], 0.05), 0, 255), c)
        keep, z = ndimage.label(al > 0.4); s2 = ndimage.sum(np.ones(keep.shape), keep, range(1, z + 1)); al[~ndimage.binary_dilation(np.isin(keep, list(set(keep[m == i]) - {0})) if MALE else keep == np.argmax(s2) + 1, iterations=2)] = 0   # 옆 칸 조각 · 먼지
        f = np.dstack([rgb, al * 255]).round().astype(np.uint8); Y, X = np.where(f[..., 3] > 20)
        out.append(((ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2, f[Y.min():Y.max() + 1, X.min():X.max() + 1]))
    return out

def place(fig, s, side):
    h, w = fig.shape[:2]; on = fig[..., 3] > 128
    band = on[int(h * 0.04):int(h * 0.12)] if side else on[int(h * 0.52):int(h * 0.57)]
    ax = np.where(band)[1]; ax = (ax.min() + ax.max()) / 2
    half = max(ax, w - ax); big = Image.new("RGBA", (int(np.ceil(half * 2)), h), (0, 0, 0, 0)); big.paste(Image.fromarray(fig, "RGBA"), (int(round(half - ax)), 0))
    rw, rh = round(big.size[0] * s), round(h * s); o = Image.new("RGBA", (rw + PAD * 2, rh + PAD * 2), (0, 0, 0, 0)); o.alpha_composite(big.resize((rw, rh), Image.LANCZOS), (PAD, PAD))
    return o

st = [f[2] for f in sorted(figures(os.path.join(SRC, f"{G}-standing-sheet.png"), 4), key=lambda f: f[1])]
wk = sorted(figures(os.path.join(SRC, f"{G}-walk-sheet.png"), 16), key=lambda f: f[0])
wk = [[f[2] for f in sorted(wk[r * 4:r * 4 + 4], key=lambda f: f[1])] for r in range(4)]
ref = (Image.open(os.path.join(OUT, f"assassin-{G}", "front.webp")).size[1] - PAD * 2) * SCALE
s, sw = ref / st[0].shape[0], ref / wk[0][0].shape[0]
d = os.path.join(OUT, f"blackdragon-{G}"); os.makedirs(d, exist_ok=True)
for v, i in (("front", 0), ("turn", 0), ("back", 1), ("side", 2)):
    o = place(st[i], s, v == "side")
    for name in (v, f"{v}-bare"): o.save(os.path.join(d, f"{name}.webp"), quality=92, method=6)
    print(v, o.size)
for r, v in enumerate(("front", "back", "side")):
    for i, fig in enumerate(wk[r]):
        o = place(fig, sw, v == "side"); o.save(os.path.join(d, f"walk-{v}-{i}.webp"), quality=92, method=6); print("walk", v, i, o.size)
