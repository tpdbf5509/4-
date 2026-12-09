"""히든 직업 Weapon Master 008 · Kitsune 009 외형 — 사용자가 준 시트를 떼어 낸다(design/<직업>-job/char/, 12월 9일).
   남 · 여 한 벌씩. Leviathan 007(tools/cut-leviathan-char.py)과 같은 규칙 · 같은 키(암살자 앞 키 × 1.25) — 원본은 이미 투명 배경이다.
   서 있는 시트 <직업>-<m|f>-standing-sheet.png: 한 줄, 칸 4개 = 앞 · 뒤 · 옆(왼쪽을 본다) · 옆(오른쪽을 본다). 셋째 칸을 쓴다.
   걷는 시트 <직업>-<m|f>-walk-sheet.png: 4칸 × 4줄. 줄 = 앞 · 뒤 · 왼쪽 · 오른쪽. 셋째 줄을 쓴다(게임이 뒤집어 쓴다).
   결과 public/assets/characters/rpg/<직업>-<m|f>/. 무기를 들지 않아 -bare 도 같은 그림이다.
   실행: python3 tools/cut-wm-kitsune-char.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public/assets/characters/rpg")
PAD, FAINT = 6, 24
SCALE = {"m": 1.25, "f": 1.25}   # 암살자 앞 키에 대한 배율 — 레비아탄 · 도박꾼과 같은 1.25(12월 9일 정한 값)

def body(a):
    """옅은 부스러기를 버리고 가장 큰 덩어리(머리카락 · 몸)만 남긴다 — 가까운 조각은 부풀려 같은 덩어리로 본다"""
    a = a.copy()
    a[..., 3] = np.where(a[..., 3] < FAINT, 0, a[..., 3])
    m = ndimage.binary_dilation(a[..., 3] > 0, iterations=5)
    lab, n = ndimage.label(m)
    if n > 1:
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        a[..., 3] = np.where(lab == (1 + int(np.argmax(sizes))), a[..., 3], 0)
    ys, xs = np.where(a[..., 3] > 0)
    return Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], "RGBA")

def place(cr, s):
    w, h = max(1, round(cr.size[0] * s)), max(1, round(cr.size[1] * s))
    o = Image.new("RGBA", (w + PAD * 2, h + PAD * 2), (0, 0, 0, 0))
    o.alpha_composite(cr.resize((w, h), Image.LANCZOS), (PAD, PAD))
    return o

def grid(im, r, c, rows, cols):
    H, W = im.shape[:2]
    return im[r * H // rows:(r + 1) * H // rows, c * W // cols:(c + 1) * W // cols]

def figures(im, n=4, gap=20):
    """서 있는 시트는 칸 간격이 고르지 않아(여성 뒷모습이 4등분 선을 넘는다) 빈 세로줄로 나눈다 — 넓은 n 덩어리, 왼쪽부터"""
    cols = np.where((im[..., 3] > FAINT).any(0))[0]
    runs, s0, p0 = [], cols[0], cols[0]
    for x in cols[1:]:
        if x > p0 + gap: runs.append((s0, p0)); s0 = x
        p0 = x
    runs.append((s0, p0))
    runs = sorted(sorted(runs, key=lambda r: r[0] - r[1])[:n])
    return [im[:, a:b + 1] for a, b in runs]

JOBS = [(os.path.join(ROOT, f"design/{j}-job/char/{j}-{g}-standing-sheet.png"), os.path.join(ROOT, f"design/{j}-job/char/{j}-{g}-walk-sheet.png"), f"{j}-{g}", g, 2, 2)
        for j in ("weaponmaster", "kitsune") for g in ("m", "f")]
for stp, wkp, dname, g, side, side_row in JOBS:
    st = np.asarray(Image.open(stp).convert("RGBA"))
    wk = np.asarray(Image.open(wkp).convert("RGBA"))
    fs = figures(st)
    stand = {"front": body(fs[0]), "back": body(fs[1]), "side": body(fs[side])}
    stand["turn"] = stand["front"]
    ref = Image.open(os.path.join(OUT, f"assassin-{g}", "front.webp")).size[1] - PAD * 2
    s = ref / stand["front"].size[1] * SCALE[g]
    d = os.path.join(OUT, dname)
    os.makedirs(d, exist_ok=True)
    for v, cr in stand.items():
        o = place(cr, s)
        for name in (f"{v}.webp", f"{v}-bare.webp"):
            o.save(os.path.join(d, name), quality=92, method=6)
        print(g, v, o.size)
    walk = {v: [body(grid(wk, r, c, 4, 4)) for c in range(4)] for r, v in ((0, "front"), (1, "back"), (side_row, "side"))}
    sw = stand["front"].size[1] * s / walk["front"][0].size[1]
    for v, frames in walk.items():
        for i, cr in enumerate(frames):
            o = place(cr, sw)
            o.save(os.path.join(d, f"walk-{v}-{i}.webp"), quality=92, method=6)
            print(g, "walk", v, i, o.size)
