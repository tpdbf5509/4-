"""WUKONG 013 제천대성 — 도트 이펙트 시트(직접 그린 것). python3 design/effects/wukong/make.py
작은 원본 도트를 찍고 화면에서 약 2배로 그린다. 금색 = 여의봉 궤적, 진홍 = 분노, 흑색 = 지면 균열(기획서 2장). 반투명 없이 불투명 도트만 쓴다.
칸 규격은 src/game/wukongPxData.js 와 같아야 한다."""
import os, sys
import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), "../../../public/assets/game/rpg/effects/hidden-jobs/wukong")
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
pal = lambda *c: np.array([hx(q) for q in c], float)
GOLD = pal("5c3b14", "a06c28", "d6a64c", "f3d88c", "fff5d0")
CRIM = pal("3c1019", "842530", "c1484a", "e98a70", "ffe2c6")
PALE = pal("7d6a50", "ad9874", "d8c8a4", "f1e8cf", "fffaf0")
ROCK = pal("1d1a1d", "383234", "574e4d", "7a6f66", "a09383")
DUST = pal("5b4f41", "85755d", "ad9b7b", "d2c29f", "ece0c4")
CLOUD = pal("b58a4c", "d9ba80", "eedeb2", "fbf3da", "ffffff")
IRON = pal("141219", "28242f", "413b49", "675f70", "948a9a")
BLACK = pal("0d0b0e", "1a1619", "2b2426")
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0

def grid(w, h, cx, cy):
    y, x = np.mgrid[0:h, 0:w]
    return x + 0.5 - cx, y + 0.5 - cy
def blank(w, h): return np.zeros((h, w, 4), np.uint8)
def put(im, mask, tone, P):
    """mask 자리에 tone(0~1)을 색 단계로 찍는다 — 디더로 단계를 잇는다"""
    h, w = mask.shape
    b = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w] - 0.5
    i = np.clip(np.floor(np.clip(tone, 0, 1) * len(P) + b * 0.55), 0, len(P) - 1).astype(int)
    im[mask, :3] = P[i][mask]; im[mask, 3] = 255
def edge(im, color):
    """바깥 1px 테두리"""
    a = im[..., 3] > 0; n = np.zeros_like(a)
    n[1:] |= a[:-1]; n[:-1] |= a[1:]; n[:, 1:] |= a[:, :-1]; n[:, :-1] |= a[:, 1:]
    m = n & ~a; im[m, :3] = color; im[m, 3] = 255
def sheet(name, fr, cols=None):
    cols = cols or len(fr); h, w = fr[0].shape[:2]; rows = (len(fr) + cols - 1) // cols
    S = blank(w * cols, h * rows)
    for i, f in enumerate(fr): S[(i // cols) * h:(i // cols) * h + h, (i % cols) * w:(i % cols) * w + w] = f
    Image.fromarray(S).save(os.path.join(OUT, name + ".webp"), lossless=True, method=6); print(name, w, h, len(fr), cols)
def line(im, x0, y0, x1, y1, c, w=1):
    n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
    for i in range(n + 1):
        x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
        a, b = int(round(x - w / 2)), int(round(y - w / 2))
        im[max(0, b):max(0, b + w), max(0, a):max(0, a + w), :3] = c; im[max(0, b):max(0, b + w), max(0, a):max(0, a + w), 3] = 255
def blobs(im, cs, P, lift=0.0, cut=None):
    """둥근 덩어리들을 하나로 이어 빛을 왼쪽 위에서 준다"""
    h, w = im.shape[:2]; Z = np.full((h, w), -1.0); T = np.zeros((h, w))
    for cx, cy, r in cs:
        if r < 0.7: continue
        x, y = grid(w, h, cx, cy); d2 = x * x + y * y; m = d2 < r * r; z = np.sqrt(np.maximum(0, r * r - d2))
        up = m & (z + r * 0.15 > Z); Z[up] = (z + r * 0.15)[up]; T[up] = (0.5 + (-x * 0.35 - y * 0.6 + z * 0.25) / r * 0.55 + lift)[up]
    m = Z > 0
    if cut is not None: m &= cut
    put(im, m, T, P)
R = lambda s: np.random.RandomState(s)

# ── 여의봉 조각: 줄 = 무늬(평소 쇠 · 양 끝 금빛 · 온통 금빛), 칸 = 끝장식 · 몸통. 봉은 오른쪽(+x)으로 눕혀 그린다 ──
def rod(small=True):
    W, H = (16, 9) if small else (40, 30)
    fr = []
    for v in range(3):
        for part in range(2):
            im = blank(W, H); x, y = grid(W, H, 0, H / 2); yy = y / (H / 2)
            r = 0.98 if part == 0 else (0.72 if small else 0.8)
            m = np.abs(yy) < r
            if part == 0: m &= ~((x > W - (2 if small else 5)) & (np.abs(yy) > (0.6 if small else 0.72)))
            tone = 0.62 - yy * 0.5 - (yy > 0.45) * 0.16 + (np.abs(yy + 0.38) < 0.13) * 0.3
            put(im, m, tone, GOLD if (v == 2 or (v == 1 and part == 0)) else (pal("3a2a18", "6b4d28", "98733c", "bf9a5c", "dcc48c") if part == 0 else IRON))
            if small:
                if part == 0: im[1:H - 1, 1, :3] = GOLD[0]; im[1:H - 1, 10, :3] = GOLD[0]
                elif v < 2: im[2:H - 2, 0, :3] = IRON[3]
                else: im[2:H - 2, 8, :3] = GOLD[1]
            else:
                dk = GOLD[0] if (part == 0 or v == 2) else IRON[0]; lt = GOLD[4] if (part == 0 or v == 2) else GOLD[2]
                if part == 0:
                    for q in (2, 3, 12, 13, 30, 31): im[m[:, q], q, :3] = dk
                    for q in (4, 14, 32): im[m[:, q], q, :3] = lt
                    for i in range(3):                                   # 돌려 새긴 구름 무늬
                        cx = 18 + i * 4
                        for j in (-7, 0, 7): im[int(H / 2 + j) - 1:int(H / 2 + j) + 2, cx:cx + 2, :3] = dk
                else:
                    for q in (0, 1, 38, 39): im[m[:, q], q, :3] = dk
                    im[m[:, 2], 2, :3] = lt
                    for k in range(28):                                  # 새긴 글줄 — 금빛 점무늬
                        px = 6 + k; py = int(H / 2 + np.sin(k / 28 * 2 * np.pi) * 6)
                        im[py:py + 2, px, :3] = lt if k % 3 else dk
                    for px, py in ((12, 8), (13, 8), (26, 20), (27, 20)): im[py:py + 2, px, :3] = lt
            edge(im, (20, 14, 14)); fr.append(im)
    return fr
sheet("rod", rod(True), 2); sheet("big", rod(False), 2)

# ── 휘두른 자국: 반지름 72 초승달이 -1.25 → +1.25 라디안으로 그어진다. 금색 · 진홍 · 바랜 공기색 ──
def arcs(P):
    fr = []; N = 7; S = 152
    x, y = grid(S, S, S / 2, S / 2); r = np.hypot(x, y); a = np.arctan2(y, x)
    for i in range(N):
        u = (i + 1) / N; im = blank(S, S)
        head = -1.35 + 2.7 * min(1, u * 1.55); tail = -1.35 + 2.7 * max(0, u * 1.6 - 0.6)
        if head - tail < 0.05: tail = head - 0.05
        q = np.clip((a - tail) / (head - tail), 0, 1); inn = (a >= tail) & (a <= head)
        th = (17 * q ** 0.8) * np.clip((1.45 - abs(u - 0.35)), 0, 1) * (1 if i < 4 else [1, 0.62, 0.32][i - 4]); th = np.maximum(th, 0)
        out = 72 - (1 - q) * 5
        m = inn & (r <= out) & (r >= out - th) & (th > 1)
        tone = 0.18 + 0.85 * q * (1 - np.clip((out - r) / np.maximum(th, 1), 0, 1) * 0.75)
        put(im, m, tone, P)
        for k in range(3):                                              # 결 — 안쪽에 얇은 선
            rr = 72 - 24 - k * 7; m2 = (np.abs(r - rr) < 0.6) & (a > tail + 0.25 * (k + 1)) & (a < head - 0.18 * (k + 1)) & (i < 5)
            put(im, m2, np.full_like(r, 0.55 - k * 0.12), P)
        fr.append(im)
    return fr
sheet("arc", arcs(GOLD) + arcs(CRIM) + arcs(PALE), 7)

# ── 타격 불꽃 48 · 방어 불꽃 72 ──
def star(S, n, P, arms, seed):
    fr = []; g = R(seed); ang = [k * 2 * np.pi / arms + g.uniform(-.25, .25) for k in range(arms)]; ln = [g.uniform(.6, 1) for _ in range(arms)]
    for i in range(n):
        u = i / (n - 1); im = blank(S, S); x, y = grid(S, S, S / 2, S / 2); r = np.hypot(x, y); c = S / 2 - 2
        for a, l in zip(ang, ln):
            f = x * np.cos(a) + y * np.sin(a); s = np.abs(-x * np.sin(a) + y * np.cos(a))
            r0, r1 = c * l * (u ** 0.7) * 0.75, c * l * min(1, 0.35 + u * 1.1)
            w = S * 0.075 * (1 - u) ** 0.7 * np.clip(1 - np.abs((f - r0) / max(1, r1 - r0) - 0.25) * 1.15, 0, 1)
            put(im, (f > r0) & (f < r1) & (s < w), 1 - s / np.maximum(w, .5) * .5 - u * .35, P)
        if u < 0.45: put(im, r < S * 0.17 * (1 - u * 1.6), 1.05 - r / (S * .17) * .4, P)
        fr.append(im)
    return fr
sheet("hit", star(48, 6, GOLD, 7, 3) + star(48, 6, CRIM, 7, 8), 6)
sheet("parry", star(80, 7, GOLD, 11, 5))

# ── 흙먼지 고리 128x72(발밑 기준) · 구름 뭉치 40x32 ──
def dust():
    fr = []; g = R(11); N = 8; pc = [(k * 2 * np.pi / 30 + g.uniform(-.12, .12), g.uniform(.68, 1.05), g.uniform(4, 10.5)) for k in range(30)]
    for i in range(N):
        u = (i + .6) / N; im = blank(136, 76); e = 1 - (1 - u) ** 2.2
        cs = [(68 + np.cos(a) * 58 * d * e, 46 + np.sin(a) * 24 * d * e - 11 * u * d, r * (0.55 + u) * (1 - u ** 2.2) * 1.1) for a, d, r in pc]
        cs.sort(key=lambda q: q[1]); blobs(im, cs, DUST, -.05); fr.append(im)
    return fr
sheet("dust", dust())
def puff():
    fr = []; g = R(4); pc = [(g.uniform(0, 6.28), g.uniform(.2, 1), g.uniform(5, 8)) for _ in range(8)]
    for i in range(6):
        u = i / 6; im = blank(44, 34); blobs(im, [(22 + np.cos(a) * 14 * d * (0.4 + u), 20 + np.sin(a) * 7 * d * (.4 + u) - u * 5, r * (1 - u ** 1.6) * (.85 + u * .4)) for a, d, r in pc], CLOUD); fr.append(im)
    return fr
sheet("puff", puff())

# ── 근두운 72x34 4칸 ──
def cloud():
    fr = []
    for i in range(4):
        im = blank(76, 36); p = i / 4 * 2 * np.pi
        cs = [(16, 20, 8), (27, 15, 10 + np.sin(p)), (41, 13, 11 + np.sin(p + 1.5)), (54, 17, 9 + np.sin(p + 3)), (63, 22, 6), (34, 22, 10), (48, 23, 8), (22, 24, 7), (7 - np.sin(p) * 1.5, 24, 4.5 + np.sin(p + 2) * .8)]
        blobs(im, cs, CLOUD, .02)
        x, y = grid(76, 36, 41, 17); r = np.hypot(x, y); a = np.arctan2(y, x)       # 소용돌이 무늬 한 줄
        m = (np.abs(r - (3 + (a + np.pi) / (2 * np.pi) * 5)) < .75) & (im[..., 3] > 0); im[m, :3] = CLOUD[1]
        edge(im, (110, 78, 40)); fr.append(im)
    return fr
sheet("cloud", cloud())

# ── 땅 균열 128x100(위에서 본 별 모양) 3칸 자람 · 곧은 균열 이음 128x36 ──
def crack():
    fr = []; g = R(21); arms = []
    for k in range(9):
        a = k * 2 * np.pi / 9 + g.uniform(-.2, .2); p = [(0, 0)]; L = g.uniform(.7, 1); n = 6
        for j in range(n): a += g.uniform(-.38, .38); p.append((p[-1][0] + np.cos(a) * 60 * L / n, p[-1][1] + np.sin(a) * 60 * L / n))
        arms.append(p); q = p[3]; b = a + g.choice([-1, 1]) * .9; arms.append([None, q, (q[0] + np.cos(b) * 13, q[1] + np.sin(b) * 13)])
    for i in range(3):
        k = (i + 1) / 3; im = blank(132, 104)
        for off, c, dw in ((1, ROCK[3], 0), (0, BLACK[0], 0)):
            for p in arms:
                br = p[0] is None; pts = p[1:] if br else p; nseg = len(pts) - 1
                if br and i < 2: continue
                for j in range(nseg):
                    if not br and j / nseg >= k: break
                    w = 1 if br else max(1, int(round(4.5 * (1 - j / nseg) * (.6 + k * .4))))
                    line(im, 66 + pts[j][0], 52 + pts[j][1] * .78 + off, 66 + pts[j + 1][0], 52 + pts[j + 1][1] * .78 + off, c, w)
        x, y = grid(132, 104, 66, 52); put(im, np.hypot(x, y / .78) < 9 * k + g.uniform(0, 1), np.full((104, 132), .2), BLACK); fr.append(im)
    return fr
sheet("crack", crack())
def linecrack():
    im = blank(128, 40); g = R(31); ys = [20.0]
    for k in range(16): ys.append(20 + (0 if k == 15 else g.uniform(-4.5, 4.5)))
    x, y = grid(128, 40, 0, 0); c = np.interp(x[0], np.arange(17) * 8, ys); w = 3.6 + np.interp(x[0], np.arange(17) * 8, [2 * (k % 3) for k in range(17)]) * .7
    d = np.abs(y - c[None]); m = d < w[None]; put(im, d < w[None] + 1.6, np.where(y > c[None], .75, .35), ROCK); put(im, m, .5 - (y - c[None]) / 12, BLACK)
    for k in range(9):
        px = 6 + k * 14; s = 1 if k % 2 else -1; q = c[min(127, px)]; ex, ey = px + g.uniform(-3, 9), 20 + s * g.uniform(12, 18); mx, my = (px + ex) / 2 + 3, (q + ey) / 2
        line(im, px, q, mx, my, BLACK[0], 2); line(im, mx, my, ex, ey, BLACK[0], 1)
    return [im]
sheet("linecrack", linecrack())

# ── 돌 조각 8칸 16x16 · 솟는 암반 96x84 · 눕힌 암반 104x84 ──
def poly(im, pts, base, P, light=(-.5, -.7)):
    h, w = im.shape[:2]; x, y = grid(w, h, 0, 0); m = np.zeros((h, w), bool); n = len(pts); j = n - 1
    for i in range(n):
        (xi, yi), (xj, yj) = pts[i], pts[j]
        m ^= ((yi > y) != (yj > y)) & (x < (xj - xi) * (y - yi) / ((yj - yi) or 1e-9) + xi); j = i
    cx, cy = np.mean([p[0] for p in pts]), np.mean([p[1] for p in pts]); s = max(w, h) / 2
    put(im, m, base + ((x - cx) * light[0] + (y - cy) * light[1]) / s * .35, P); return m
def rocks():
    fr = []
    for i in range(8):
        g = R(40 + i); im = blank(18, 18); r = 4 + (i % 4) * 1.1; n = 6
        poly(im, [(9 + np.cos(k * 2 * np.pi / n + i) * r * g.uniform(.75, 1.15), 9 + np.sin(k * 2 * np.pi / n + i) * r * g.uniform(.75, 1.15)) for k in range(n)], .55, ROCK); edge(im, tuple(BLACK[0])); fr.append(im)
    return fr
sheet("rocks", rocks())
def slab():
    a = blank(104, 92); g = R(52)
    top = [(10, 40), (18, 20), (34, 9), (50, 4), (66, 10), (84, 16), (94, 36), (97, 60), (88, 84), (70, 88), (46, 86), (24, 89), (9, 74), (6, 56)]
    poly(a, top, .52, ROCK); m = a[..., 3] > 0
    for p in ([(34, 9), (40, 30), (28, 46), (36, 66), (24, 89)], [(66, 10), (60, 34), (72, 52), (64, 70), (70, 88)], [(40, 30), (60, 34)], [(72, 52), (96, 50)], [(28, 46), (7, 52)], [(36, 66), (64, 70)]):
        for (x0, y0), (x1, y1) in zip(p, p[1:]): line(a, x0, y0, x1, y1, ROCK[0], 2); line(a, x0 - 1, y0 + 2, x1 - 1, y1 + 2, ROCK[4], 1)
    a[~m] = 0; edge(a, tuple(BLACK[0]))
    b = blank(104, 92); poly(b, [(x, y + 5) for x, y in top], .05, ROCK); poly(b, top, .72, ROCK, (-.2, -.3)); m = b[..., 3] > 0
    for p in ([(18, 20), (40, 36), (52, 48), (74, 60), (88, 84)], [(52, 48), (44, 70), (46, 88)], [(52, 48), (66, 28), (84, 16)], [(40, 36), (20, 50), (6, 56)], [(74, 60), (97, 58)]):
        for (x0, y0), (x1, y1) in zip(p, p[1:]): line(b, x0, y0, x1, y1, BLACK[0], 3); line(b, x0, y0 + 2, x1, y1 + 2, ROCK[4], 1)
    b[~m] = 0; edge(b, tuple(BLACK[0])); return [a, b]
sheet("slab", slab())

# ── 날아가는 초승달 충격파 56x128(+x 로 감) 금 · 바랜 4칸씩 ──
def wave(P):
    fr = []
    for i in range(4):
        im = blank(60, 132); x, y = grid(60, 132, 0, 66); v = np.abs(y) / 62; front = 54 - 40 * v ** 2.1; th = 24 * (1 - v ** 1.8) * (1 - .06 * (i % 2))
        jag = np.where((np.floor(y / 5) + i * 2) % 4 < 2, 0, 2) * (1 - v); m = (v < 1) & (x < front) & (x > front - th - jag); put(im, m, 1.02 - (front - x) / np.maximum(th, 1) * .95, P)
        for k in (0, 1): m2 = (np.abs(x - (front - th - 7 - k * 6 - (i + k) % 2)) < .8) & (v < .72 - k * .2); put(im, m2, np.full_like(x, .4 - k * .1), P)
        fr.append(im)
    return fr
sheet("wave", wave(GOLD) + wave(PALE), 4)

# ── 부채꼴 폭발 96x96(왼쪽 가운데에서 +x 로) 7칸 · 금 · 진홍 ──
def fan(P):
    fr = []; g = R(61); sp = [(g.uniform(-.95, .95), g.uniform(.62, 1), g.uniform(3.5, 6.5)) for _ in range(13)] + [(0, 1.05, 8)]
    for i in range(7):
        u = i / 6; im = blank(100, 100); x, y = grid(100, 100, 6, 50)
        for a, l, w0 in sorted(sp, key=lambda q: -abs(q[0])):
            f = x * np.cos(a) + y * np.sin(a); s = np.abs(-x * np.sin(a) + y * np.cos(a)); r1 = 88 * l * min(1, .4 + u * 1.2); r0 = 88 * l * max(0, u * 1.15 - .22)
            q = np.clip((f - r0) / max(1, r1 - r0), 0, 1); w = w0 * (1 - u ** 1.8) * np.sin(np.pi * np.clip(q * .82 + .16, 0, 1)); put(im, (f > r0) & (f < r1) & (s < w), 1.05 - s / np.maximum(w, .5) * .45 - q * .35 - u * .25, P)
        fr.append(im)
    return fr
sheet("fan", fan(GOLD) + fan(CRIM), 7)

# ── 땅에서 솟는 금빛 줄기 36x64 7칸 · 금 · 진홍 ──
def spurt(P):
    fr = []; g = R(71); sp = [(g.uniform(-9, 9), g.uniform(.5, 1), g.uniform(-.22, .22)) for _ in range(6)] + [(0, 1.05, 0)]; rk = [(g.uniform(-13, 13), g.uniform(18, 40), g.uniform(1.6, 3)) for _ in range(7)]
    for i in range(7):
        u = i / 6; im = blank(40, 68); x, y = grid(40, 68, 20, 62)
        for px, l, t in sp:
            hh = 54 * l * min(1, .35 + u * 1.7); lo = 54 * l * max(0, u * 1.35 - .35); z = -y; m0 = (z > lo) & (z < hh); w = 4.4 * (1 - u ** 2) * (1 - np.clip(z / max(hh, 1), 0, 1) ** 1.6); s = np.abs(x - px - z * t); put(im, m0 & (s < w), 1 - s / np.maximum(w, .5) * .4 - np.clip(z / 60, 0, 1) * .15 - u * .3, P)
        for px, hz, r in rk:
            z = hz * 4 * u * (1 - u * .85); blobs(im, [(20 + px * (1 + u * .5), 61 - max(0, z), r * (1 - u * .35))], ROCK)
        fr.append(im)
    return fr
sheet("spurt", spurt(GOLD) + spurt(CRIM), 7)

# ── 회오리 56x84 6칸(되풀이) ──
def gale():
    fr = []
    for i in range(6):
        im = blank(60, 88); x, y = grid(60, 88, 30, 82)
        for k in range(7):
            z = 6 + k * 11.5; r = 7 + k * 3.1; cx = np.sin(i / 6 * 2 * np.pi + k * .9) * 3; e = np.hypot((x - cx) / r, (y + z) / (r * .32)); a = np.arctan2((y + z) / .32, x - cx); ph = (a / (2 * np.pi) + i / 6 + k * .17) % 1
            put(im, (np.abs(e - 1) < 3.2 / r) & (ph < .72), .25 + ph * .95, PALE if k % 3 else GOLD)
        fr.append(im)
    return fr
sheet("gale", gale())

# ── 분노: 붉은 기류 64x84 6칸(몸 뒤) · 붉은 번개 72x84 6칸(몸 앞) ──
def aura():
    fr = []; g = R(81); st = [(g.uniform(-22, 22), g.uniform(0, 1), g.uniform(12, 22), g.uniform(2.2, 4)) for _ in range(10)]
    for i in range(6):
        im = blank(68, 88); x, y = grid(68, 88, 34, 82)
        for px, ph, L, w0 in st:
            q = (ph + i / 6) % 1; z0 = q * 58; z = -y - z0; w = w0 * (1 - q * .75) * np.sin(np.pi * np.clip(z / L, 0, 1)) ** .7; bend = np.sin(z / 7 + ph * 9 + i) * 1.6; s = np.abs(x - px * (1 - q * .25) - bend); put(im, (z > 0) & (z < L) & (s < w), .72 - s / np.maximum(w, .5) * .4 - q * .25, CRIM)
        fr.append(im)
    return fr
sheet("aura", aura())
def bolt():
    fr = []
    for i in range(6):
        g = R(91 + i); im = blank(76, 88)
        for b in range(2 if i % 3 else 3):
            x, y = 38 + g.uniform(-26, 26), 84 - g.uniform(0, 30); s = 1 if x < 38 else -1; pts = [(x, y)]
            for _ in range(5): x += s * g.uniform(-9, 5); y -= g.uniform(5, 11); pts.append((x, y))
            for c, w in ((CRIM[0], 4), (CRIM[2], 2), (CRIM[4], 1)):
                for p, q in zip(pts, pts[1:]): line(im, *p, *q, c, w)
        fr.append(im)
    return fr
sheet("bolt", bolt())

# ── 아이콘 48 14칸: 어두운 갈색 바탕 + 굵은 도트 그림 ──
def icons():
    S = 24; fr = []
    def base():
        im = blank(S, S); x, y = grid(S, S, 12, 12); put(im, np.ones((S, S), bool), .45 - (x * .2 + y * .5) / 24, pal("1c1512", "261c17", "33261e", "42322a")); return im
    def staff(im, x0, y0, x1, y1, w=3, gold=False):
        line(im, x0, y0 + 1, x1, y1 + 1, (14, 10, 10), w + 1); line(im, x0, y0, x1, y1, GOLD[2] if gold else IRON[2], w); line(im, x0, y0 - (w > 2), x1, y1 - (w > 2), GOLD[4] if gold else IRON[4], 1)
        L = np.hypot(x1 - x0, y1 - y0); k = min(.4, 4 / L)
        for a, b in ((0, k), (1 - k, 1)): line(im, x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b, GOLD[3], w)
    def arc(im, cx, cy, r, a0, a1, w=3, P=GOLD):
        x, y = grid(S, S, cx, cy); a = np.arctan2(y, x); rr = np.hypot(x, y); q = np.clip((a - a0) / (a1 - a0), 0, 1); put(im, (a > a0) & (a < a1) & (rr < r) & (rr > r - w * q - .8), .35 + q * .7, P)
    def spike(im, x, y, h, P=GOLD, w=2):
        for k in range(h): line(im, x - w * (1 - k / h) / 1, y - k, x + w * (1 - k / h), y - k, P[min(4, 1 + k * 4 // h)], 1)
    def rock(im, cx, cy, r): blobs(im, [(cx, cy, r)], ROCK)
    def D(f): im = base(); f(im); fr.append(im)
    D(lambda im: (arc(im, 9, 14, 12, -1.6, .7), staff(im, 5, 19, 17, 7)))                                                      # 평타
    def drake(im):                                 # 여의만봉 — 봉을 감은 용
        for k in range(34): u = k / 33; X = 2 + u * 15; line(im, X, 18 - u * 11 + np.sin(u * 11) * 5, X, 18 - u * 11 + np.sin(u * 11) * 5, CRIM[2 + (k % 3 == 0)], 3)
        staff(im, 1, 21, 19, 6, 2, True); blobs(im, [(18, 7, 3.6), (21, 8, 2.2)], CRIM, .3); line(im, 17, 4, 13, 1, GOLD[4], 1); line(im, 19, 4, 17, 1, GOLD[4], 1); line(im, 19, 6, 20, 6, GOLD[5 if len(GOLD) > 5 else 4], 1)
    D(drake)
    def ape(im):                                   # 칠십이변 — 금고를 쓴 거원 얼굴
        blobs(im, [(12, 12, 9.5), (4, 13, 3), (20, 13, 3)], CRIM, -.25); blobs(im, [(9, 12, 4), (15, 12, 4), (12, 17, 4.6)], CLOUD, .1)
        line(im, 4, 7, 12, 9, GOLD[4], 2); line(im, 12, 9, 20, 7, GOLD[4], 2); line(im, 6, 10, 10, 12, BLACK[0], 1); line(im, 18, 10, 14, 12, BLACK[0], 1); line(im, 8, 13, 9, 13, CRIM[3], 1); line(im, 15, 13, 16, 13, CRIM[3], 1); line(im, 9, 18, 15, 18, BLACK[0], 3); line(im, 9, 17, 9, 18, CLOUD[-1], 1); line(im, 15, 17, 15, 18, CLOUD[-1], 1)
    D(ape)
    def peaks(im):                                 # 오행산 — 다섯 봉우리와 부적
        for x, t, w in ((3, 11, 2.5), (20, 10, 2.5), (7, 6, 3), (16, 7, 3), (12, 2, 3.6)): poly(im, [(x - w, 21), (x - w * .8, t + 3), (x, t), (x + w * .8, t + 3), (x + w, 21)], .55, ROCK); line(im, x - 1, t + 2, x + 1, t + 2, GOLD[4], 2)
        poly(im, [(9.5, 9), (14.5, 9), (14.5, 18), (9.5, 18)], .9, CRIM); [line(im, 11, y, 13, y, GOLD[4], 1) for y in (11, 13, 15)]
    D(peaks)
    D(lambda im: ([arc(im, 12, 12, r, -3.1, 2.2, 2.5, P) for r, P in ((11, GOLD), (7, PALE))], staff(im, 6, 15, 18, 9)))         # 회천
    D(lambda im: ([line(im, 2, y, 11, y, PALE[2], 1) for y in (8, 12, 16)], arc(im, 11, 12, 10, -1.2, 1.2, 4), rock(im, 5, 20, 1.6)))           # 축지
    def three(im):                                 # 삼두육비 — 봉 여섯과 세 얼굴
        for a in (-2.7, -2.1, -1.5, -1.0, -.4): staff(im, 12, 15, 12 + np.cos(a) * 12, 15 + np.sin(a) * 13, 2)
        for x, y, q in ((6, 15, 4), (18, 15, 4), (12, 15, 5.5)): blobs(im, [(x, y, q)], CRIM, -.3); blobs(im, [(x, y + 1, q * .62)], CLOUD, .1); line(im, x - q + 1, y - q * .55, x + q - 1, y - q * .55, GOLD[4], 1)
        line(im, 9, 14, 11, 15, BLACK[0], 1); line(im, 15, 14, 13, 15, BLACK[0], 1); line(im, 11, 18, 13, 18, BLACK[0], 1)
    D(three)
    D(lambda im: (blobs(im, [(6, 15, 4), (11, 12, 5), (16, 14, 4.5), (20, 17, 3), (11, 17, 5)], CLOUD), staff(im, 5, 9, 20, 5, 2)))              # 근두운
    D(lambda im: ([(blobs(im, [(x, y - 4, 2.2)], P, .1), poly(im, [(x - 2.6, y + 4), (x - 1.8, y - 2), (x + 1.8, y - 2), (x + 2.6, y + 4)], .6, P)) for x, y, P in ((5, 9, GOLD), (19, 9, GOLD), (5, 19, GOLD), (19, 19, GOLD))], poly(im, [(9, 19), (10, 10), (14, 10), (15, 19)], .5, CRIM), blobs(im, [(12, 8, 3)], CRIM, .15)))   # 분신
    def sea(im):                                   # 정해신침 — 기둥과 해일
        x, y = grid(S, S, 9, 15); r = np.hypot(x, y); a = np.arctan2(y, x); BL = pal("1f4750", "3b7278", "6da39f", "a5cfc2", "ffffff")
        put(im, ((r < 11) & (r > 5) & (a < .5)) | ((y > 1) & (x < 9 - y * .3)), .3 + (np.sin(r * 1.7) + 1) * .3, BL); arc(im, 9, 15, 11.5, -2.6, .55, 2, BL); [line(im, 17 + d, 15 + e, 18 + d, 17 + e, (255, 255, 255), 1) for d, e in ((0, 0), (2, -2), (-3, 1))]; staff(im, 18, 1, 18, 22, 5, True)
    D(sea)
    D(lambda im: (arc(im, 8, 13, 14, -1.3, 1.1, 6), staff(im, 3, 19, 15, 8, 5)))                                                # 천근추
    D(lambda im: ([staff(im, x, y0, x, y1, 3) for x, y0, y1 in ((5, 4, 15), (10, 2, 12), (15, 2, 12), (19, 4, 15))], line(im, 3, 20, 21, 15, GOLD[4], 1), line(im, 4, 15, 20, 21, GOLD[4], 1)))   # 천궁
    def giant(im):                                 # 일봉멸천 — 봉시관을 쓴 거대한 얼굴과 봉
        staff(im, 3, 23, 22, 3, 4, True)
        for d in (0, 3): [line(im, 9 - k, 6 - np.sin(k / 8 * 2.4) * 5 + d, 9 - k, 6 - np.sin(k / 8 * 2.4) * 5 + d, CRIM[3 - k % 3 // 2], 2) for k in range(9)]
        blobs(im, [(11, 13, 7)], CRIM, -.3); blobs(im, [(13, 12, 3.4), (14, 16, 4)], CLOUD, .1); line(im, 5, 9, 17, 9, GOLD[4], 2); [line(im, x, 8, x, 5, GOLD[3], 1) for x in (8, 11, 14)]; line(im, 11, 12, 13, 13, BLACK[0], 1); line(im, 17, 12, 15, 13, BLACK[0], 1); line(im, 12, 18, 16, 18, BLACK[0], 2)
    D(giant)
    D(lambda im: (staff(im, 3, 19, 9, 5, 2), staff(im, 11, 19, 16, 4, 5), staff(im, 18, 19, 21, 12, 2)))                        # 대소여의
    return [np.array(Image.fromarray(f).resize((48, 48), Image.NEAREST)) for f in fr]
sheet("icons", icons())
