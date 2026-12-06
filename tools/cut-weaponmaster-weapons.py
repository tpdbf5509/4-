"""Weapon Master 008 각성 무기 13종 그림 자르기(12월 6일).
원본: design/weaponmaster-job/각성-검-5종.png · 각성-활-4종.png · 각성-지팡이-4종.png(사용자가 올린 그림, 투명 바탕).
알파 세로 줄 투영으로 한 자루씩 떼고, 길쭉한 무기는 손잡이가 아래 · 끝이 위로 서게 돌린다(등 뒤에 세워 그린다).
결과: public/assets/game/rpg/effects/hidden-jobs/weaponmaster/weapons/<id>.webp(긴 변 MAX). 그릴 때 기준점은 그림 바닥 가운데(손잡이 끝)."""
import os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "../design/weaponmaster-job")
OUT = os.path.join(HERE, "../public/assets/game/rpg/effects/hidden-jobs/weaponmaster/weapons")
MAX = 200
# 그림 한 장 → 왼쪽부터 무기 id. 돌릴 각도(도, 반시계)는 None 이면 알파 주축으로 재서 세운다, 0 이면 그대로
SHEETS = [
    ("각성-검-5종.png", [("aw_frost", None), ("aw_flame", None), ("aw_star", None), ("aw_shadow", 0), ("aw_holy", None)]),
    ("각성-활-4종.png", [("aw_lava_bow", 0), ("aw_shadow_bow", None), ("aw_star_bow", None), ("aw_gold_bow", None)]),
    ("각성-지팡이-4종.png", [("aw_flame_staff", 0), ("aw_thunder_staff", None), ("aw_galaxy_staff", 0), ("aw_holy_staff", None)]),
]

def pieces(a, n):
    """알파 덩어리(4픽셀 칸으로 줄여 이웃 연결) 가운데 큰 것 n 개 — 왼쪽부터. 무기가 비스듬해 세로 줄로는 겹친다"""
    S = 4
    m = a[:, :, 3] > 24
    H, W = m.shape[0] // S, m.shape[1] // S
    g = m[:H * S, :W * S].reshape(H, S, W, S).any(axis=(1, 3))
    lab = np.zeros(g.shape, int); k = 0; boxes = []
    for y in range(H):
        for x in range(W):
            if not g[y, x] or lab[y, x]: continue
            k += 1; st = [(y, x)]; lab[y, x] = k; cnt = 0; x0 = x1 = x; y0 = y1 = y
            while st:
                cy, cx = st.pop(); cnt += 1
                x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < H and 0 <= nx < W and g[ny, nx] and not lab[ny, nx]:
                            lab[ny, nx] = k; st.append((ny, nx))
            boxes.append((cnt, k, x0, x1, y0, y1))
    big = sorted(boxes, reverse=True)[:n]
    out = []
    for cnt, k, x0, x1, y0, y1 in sorted(big, key=lambda b: b[2] + b[3]):
        keep = np.kron(lab == k, np.ones((S, S), bool))
        mask = np.zeros(m.shape, bool); mask[:H * S, :W * S] = keep
        out.append(mask)
    return out

def upright(im, ang):
    a = np.array(im)[:, :, 3] > 60
    if ang is None:
        ys, xs = np.nonzero(a)
        c = np.cov(np.vstack([xs - xs.mean(), ys - ys.mean()]))
        w, v = np.linalg.eigh(c)
        vx, vy = v[:, -1]
        if vy > 0: vx, vy = -vx, -vy                  # 위쪽을 가리키게
        ang = -np.degrees(np.arctan2(vx, -vy))       # 위(0,-1)에서 잰 각 — 반대로 돌려 세운다
    im = im.rotate(-ang, resample=Image.BICUBIC, expand=True)
    return im.crop(im.getbbox())

os.makedirs(OUT, exist_ok=True)
for f, ids in SHEETS:
    im = Image.open(os.path.join(SRC, f)).convert("RGBA")
    a = np.array(im)
    for mask, (wid, ang) in zip(pieces(a, len(ids)), ids):
        b = a.copy(); b[~mask, 3] = 0
        p = Image.fromarray(b, "RGBA"); p = p.crop(p.getbbox())
        p = upright(p, ang)
        k = MAX / max(p.size)
        p = p.resize((max(1, round(p.width * k)), max(1, round(p.height * k))), Image.LANCZOS)
        p.save(os.path.join(OUT, wid + ".webp"), quality=90)
        print(wid, p.size)
