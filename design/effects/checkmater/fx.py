"""체크메이터 012 연출 시트 — 참격 · 폭발 · 광선 · 십자 · 검은 불꽃 · 검은 구체 · 유리 조각 · 체스판 · 장미창 · 아이콘. 모두 수식으로 직접 찍는다."""
import os, sys
import numpy as np
from sdf import HEX, sheet, render, paint, IV, OB, GD, RD, F
import models as M
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../public/assets/game/rpg/effects/hidden-jobs/checkmater")
R = np.random.default_rng(12)

def noise(w, h, cell, seed, z=0.0, nz=8, wrap=0):   # 부드러운 값 잡음(z 는 시간, nz 마다 이어진다)
    g = np.random.default_rng(seed).random((nz, h // cell + 2, w // cell + 2))
    if wrap: g[:, :, w // cell] = g[:, :, 0]; g[:, :, -1] = g[:, :, 1]
    y, x = np.mgrid[0:h, 0:w] / cell; iy, ix = y.astype(int), x.astype(int); fy, fx = y - iy, x - ix
    fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx); z %= nz; iz = int(z); fz = z - iz
    q = lambda G: (G[iy, ix] * (1 - fx) + G[iy, ix + 1] * fx) * (1 - fy) + (G[iy + 1, ix] * (1 - fx) + G[iy + 1, ix + 1] * fx) * fy
    return q(g[iz]) * (1 - fz) + q(g[(iz + 1) % nz]) * fz
fbm = lambda w, h, c, s, z=0, nz=8, wrap=0: sum(noise(w, h, max(2, c >> i), s + i, z * (1 + i * 0), nz, wrap) * 0.5 ** i for i in range(3)) / 1.75
def ink(val, pal, th=0.02):                         # 값 0~1 → 팔레트 단계(불투명 도트), th 아래는 빈 칸
    h, w = val.shape; o = np.zeros((h, w, 4), np.uint8); k = val > th
    o[k, :3] = np.array(pal)[np.clip((val[k] * len(pal)).astype(int), 0, len(pal) - 1)]; o[k, 3] = 255
    return Image.fromarray(o)
W_ = HEX("5a4a3a a8752a e5c274 efe7d8 fbf6e8 ffffff")    # 백 — 금빛 가장자리에 상아 속
B_ = HEX("cdb6e0 8b7aa6 4a4260 1f1b2b 0c0a12 050408")    # 흑 — 연보라 가장자리에 검은 속
G_ = HEX("5a3812 a8752a d6a649 f3d789 fff6d0 ffffff")
save = lambda n, fr, cols=None: (sheet(fr, cols).save(f"{OUT}/{n}.webp", lossless=True), print(n, fr[0].size, len(fr)))

def slash(pal, seed):                               # 초승달 참격 — 오른쪽을 본다. 결을 따라 갈라지며 사라진다
    w, h, fr = 176, 176, []; y, x = np.mgrid[0:h, 0:w]; x = x - 62.0; y = y - 88.0
    r, a = np.hypot(x, y * 1.0), np.arctan2(y, x)
    for i in range(9):
        u = (i + 1) / 9; head = -1.75 + 3.5 * min(1, u * 1.9); tail = -1.75 + 3.5 * max(0, u * 1.5 - 0.62)
        s = np.clip((a - tail) / max(0.01, head - tail), 0, 1); on = (a <= head) & (a >= tail)
        rad = 84 + 5 * np.sin(a * 2); th = 40 * np.sin(np.clip(s, 0, 1) ** 0.8 * np.pi) ** 0.8 * (1 - 0.55 * u) * np.cos(a * 0.72)
        d = (rad - r) / np.maximum(th, 0.5); st = noise(w, h, 6, seed, i * 0.4)
        grain = np.sin(r * 0.9 + a * 3 + seed) * 0.5 + 0.5; val = np.where(on & (d > 0) & (d < 1), 1 - d, 0) * (0.75 + 0.45 * st)
        val = np.where(val < (u - 0.35) * 0.9 * (0.4 + 0.6 * grain), 0, val); fr.append(ink(np.clip(val, 0, 0.999), pal, 0.09))
    return fr
def line(pal, seed):                                # 곧은 공간 절단 — 가운데에서 갈라져 바늘처럼 가늘어진다
    w, h, fr = 352, 56, []; y, x = np.mgrid[0:h, 0:w]; x = (x - w / 2) / (w / 2); y = y - h / 2 + 0.5
    for i in range(9):
        u = i / 8; L = min(1, 0.35 + u * 3); th = 22 * (1 - abs(x) / L).clip(0) ** 0.7 * (1 - u) ** 0.7 + (1.2 if u < 0.85 else 0) * (abs(x) < L * (1 - u * 0.4))
        n = noise(w, h, 8, seed, i * 0.5); jag = 0.6 + 0.6 * n; d = abs(y + 2 * np.sin(x * 9 + seed)) / np.maximum(th * jag, 0.01)
        fr.append(ink(np.where(d < 1, 1 - d * 0.9, 0), pal, 0.05))
    return fr
def burst(pals, seed, up=24, n=130):                # 대리석 가루 + 불씨 폭발 — 잘게 부서진 덩어리가 한쪽으로 쏠려 튄다(위 왼쪽 빛)
    w, h, fr = 320, 256, []; Y, X = np.mgrid[0:h, 0:w]; rg = np.random.default_rng(seed)
    a = rg.uniform(0, 2 * np.pi, n); sp = rg.uniform(0.05, 1, n) ** 0.7 * 122 * (0.82 + 0.3 * np.cos(a - 0.7)); r0 = rg.uniform(4, 17, n) * (1.25 - sp / 200); dl = rg.uniform(0, 0.22, n); kind = rg.integers(0, len(pals), n); lf = rg.uniform(0.75, 1.25, n)
    for i in range(14):
        u = (i + 0.7) / 14; im = Image.new("RGBA", (w, h)); no = fbm(w, h, 10, seed, i * 0.3)
        for j in np.argsort(-sp + rg.uniform(-14, 14, n) * 0):
            q = (u - dl[j]) / (1 - dl[j]) * lf[j]
            if q <= 0 or q >= 1: continue
            e = 1 - (1 - q) ** 3.4; cx, cy = w / 2 + np.cos(a[j]) * sp[j] * e, h * 0.6 + np.sin(a[j]) * sp[j] * e * 0.62 - up * e * (0.4 + (j % 5) * 0.3)
            rr = max(0.6, r0[j] * (0.6 + 1.0 * min(1, q * 4)) * (1 - q ** 1.8)); x0, x1, y0, y1 = [int(v) for v in (max(0, cx - rr * 2), min(w, cx + rr * 2 + 1), max(0, cy - rr * 2), min(h, cy + rr * 2 + 1))]
            if x1 <= x0 or y1 <= y0: continue
            S = np.s_[y0:y1, x0:x1]; dx, dy = (X[S] - cx) / rr, (Y[S] - cy) / rr; d = np.hypot(dx, dy) + (no[S] - 0.5) * 0.9
            val = np.where(d < 1, 0.5 - (dx * 0.28 + dy * 0.42) + 0.55 * (1 - q) ** 3 - 0.35 * q, 0); val = np.where((d < 1) & (val < 0.06), 0.06, val); val = np.where(no[S] < (q - 0.5) * 1.2, 0, val)
            im.alpha_composite(ink(np.clip(val, 0, 0.999), pals[kind[j]], 0.03), (x0, y0))
        fr.append(im)
    return fr
def beam(pal, seed):                                # 심판의 광선 — 가로로 이어 붙인다
    w, h, fr = 96, 64, []; y, x = np.mgrid[0:h, 0:w]; y = abs(y - 31.5) / 32
    for i in range(6):
        n = np.roll(fbm(w, h, 16, seed, 0, 8, 1), i * 16, 1); s = np.roll(noise(w, h, 4, seed + 9, 0, 8, 1), i * 32, 1)
        fr.append(ink(np.clip((1 - y / (0.62 + 0.36 * n)) * 1.25 + (s > 0.86) * 0.2 * (y < 0.7), 0, 0.999), pal, 0.04))
    return fr
def cross(pal, seed):                               # 십자 폭발
    w, fr = 184, []; y, x = np.mgrid[0:w, 0:w] - 91.5
    for i in range(10):
        u = (i + 0.5) / 10; n = fbm(w, w, 12, seed, i * 0.4); L = 90 * min(1, u * 3.2); t = 17 * (1 - u) ** 0.8 + 1
        arm = lambda p, q, l: 1 - abs(q) / np.maximum(t * (1 - abs(p) / l).clip(0) ** 0.55 * (0.6 + 0.8 * n), 0.01)
        val = np.maximum(arm(y + 0, x, L), arm(x, y + 16, L * 0.72)); core = 1 - np.hypot(x, y + 16) / (44 * (1 - u) ** 0.7 * (0.6 + 0.8 * n) + 0.1)
        val = np.maximum(val, core); val = np.where(n < (u - 0.5) * 1.3, 0, val); fr.append(ink(np.clip(val * 1.1, 0, 0.999), pal, 0.04))
    return fr
def flame(pal, seed):
    w, h, fr = 56, 88, []; y, x = np.mgrid[0:h, 0:w]; v = 1 - y / h; x = x - w / 2 + 0.5
    for i in range(12):
        G = np.random.default_rng(seed); n = np.roll(np.tile(fbm(w, 96, 16, seed), (2, 1)), -i * 8, 0)[:h]; n2 = np.roll(np.tile(noise(w, 96, 8, seed + 3), (2, 1)), -i * 16, 0)[:h]
        wd = 21 * np.sin(np.clip(v * 1.15 + 0.12, 0, 1) * np.pi) ** 0.7 * (1 - v) ** 0.45; sway = 6 * np.sin(v * 5 - i / 12 * 2 * np.pi) * v
        val = 1 - abs(x - sway) / np.maximum(wd * (0.35 + 1.1 * n), 0.01); val = np.where(n2 < v * 0.75 - 0.12, 0, val); fr.append(ink(np.clip(val, 0, 0.999), pal, 0.05))
    return fr
def hole():                                         # 희생의 구체 — 검은 속 · 금빛 강착 고리 · 빨려 드는 결
    w, fr = 192, []; y, x = np.mgrid[0:w, 0:w] - 95.5; r, a = np.hypot(x, y), np.arctan2(y, x)
    for i in range(10):
        p = i / 10 * 2 * np.pi; im = Image.new("RGBA", (w, w)); sw = 0.5 + 0.5 * np.sin(a * 5 + r * 0.16 + p * 5 / 1); sw2 = 0.5 + 0.5 * np.sin(a * 3 - r * 0.1 + p * 3 + 1)
        val = np.where((r > 44) & (r < 92), (1 - (r - 44) / 48) * (0.25 + 0.75 * sw * sw2) * 1.25, 0); im.alpha_composite(ink(np.clip(val, 0, 0.7), B_, 0.2))
        e = np.hypot(x * 0.98 + y * 0.35, (y * 0.94 - x * 0.35) * 3.3); ring = np.where((e > 56) & (e < 90), 1 - abs(e - 70) / 20, 0) * (0.65 + 0.5 * np.sin(a * 4 - p * 4))
        back = (y * 0.94 - x * 0.35) < 0; im.alpha_composite(ink(np.clip(np.where(back, ring, 0), 0, 0.99), G_, 0.12))
        k = r < 50; ball = np.zeros((w, w, 4), np.uint8); lv = np.clip(((np.hypot(x + 14, y + 16) - 8) / 60 * 5), 0, 5).astype(int); ball[k, :3] = np.array(HEX("3a3350 231f31 14111c 0a090e 050407 050407"))[lv[k]]; ball[k, 3] = 255
        rim = (r >= 47) & (r < 51); ball[rim] = (205, 182, 224, 255); im.alpha_composite(Image.fromarray(ball)); im.alpha_composite(ink(np.clip(np.where(~back, ring, 0), 0, 0.99), G_, 0.12)); fr.append(im)
    return fr
def bits():                                         # 24×24 조각 — 줄 0 상아 유리 · 1 흑요석 유리 · 2 돌덩이 · 3 백 꽃잎 · 4 흑 꽃잎 · 5 금 조각
    fr = []; y, x = np.mgrid[0:24, 0:24] - 11.5
    for row, pal in enumerate((IV, OB, IV, IV, OB, GD)):
        for j in range(8):
            rg = np.random.default_rng(row * 40 + j); val = np.full((24, 24), 1.0)
            if row in (3, 4):
                a = j / 8 * np.pi; p, q = x * np.cos(a) + y * np.sin(a), -x * np.sin(a) + y * np.cos(a); q = q * (1 + 0.9 * abs(np.sin(j * 0.8))) + p * p * 0.03; d = 1 - np.hypot(p / 10.5, q / 5.5); val = np.where(d > 0, 0.35 + d * 0.5 + (abs(q) < 0.7) * 0.2, 0)
            else:
                m = 3 if row in (0, 1, 5) else 6; an = np.arange(m) / m * 2 * np.pi + rg.uniform(-0.35, 0.35, m) if m == 6 else np.array([0, 2.3, 4.0]) + rg.uniform(-0.5, 0.5, 3) + j
                rr = [rg.uniform(8.5, 11) if m == 6 else rg.uniform(6, 11) for _ in an]; pt = [(np.cos(t) * q, np.sin(t) * q) for t, q in zip(an, rr)]; ins = np.ones((24, 24), bool); e = np.full((24, 24), 99.0)
                for i in range(m):
                    (ax, ay), (bx, by) = pt[i], pt[(i + 1) % m]; cr = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / (np.hypot(bx - ax, by - ay) + 1e-6); ins &= cr >= 0; e = np.minimum(e, cr)
                val = np.where(ins, 0.45 + 0.03 * (x * -1 - y) + (e < 1.4) * 0.3, 0)
            fr.append(ink(np.clip(val, 0, 0.999), pal, 0.01))
    return fr
def tiles():                                        # 대리석 칸 — 백 · 흑 · 금 간 백 · 금 간 흑
    fr = []
    for c in range(2):
        for k in range(2):
            n = fbm(48, 48, 16, 31 + k * 7); y, x = np.mgrid[0:48, 0:48]; vein = abs(np.sin((x * (0.10 if k else 0.13) + y * 0.09) + n * 7)); val = 0.62 + n * 0.25 - (vein < 0.12) * 0.22
            edge = np.minimum(np.minimum(x, y), np.minimum(47 - x, 47 - y)); val += (edge == 1) * 0.14 - (edge == 0) * 0.4; pal = np.array(OB if k else IV)
            o = np.zeros((48, 48, 4), np.uint8); o[..., :3] = pal[np.clip(((val - (0.32 if k else 0.05)) * 6).astype(int), 0, 5)]; o[..., 3] = 255
            if c:
                rg = np.random.default_rng(5 + k)
                for _ in range(5):
                    px, py, a = 24.0, 24.0, rg.uniform(0, 6.28)
                    for _ in range(30):
                        a += rg.normal(0, 0.45); px += np.cos(a); py += np.sin(a)
                        if 0 <= px < 47 and 0 <= py < 47: o[int(py), int(px), :3] = (12, 9, 14) if not k else (214, 166, 73); o[int(py), int(px) + 1, :3] = o[int(py), int(px) + 1, :3] // 2
            fr.append(Image.fromarray(o))
    return fr
def rose():                                         # 스테인드글라스 장미창 — 흑백 유리 · 금빛 납선 · 가운데 십자
    w = 288; y, x = np.mgrid[0:w, 0:w] - w / 2 + 0.5; r, a = np.hypot(x, y) / (w / 2), np.arctan2(y, x); o = np.zeros((w, w, 4), np.uint8); n = fbm(w, w, 24, 77)
    gl = [HEX("f6eedd d9cbb0 b7a58a"), HEX("38324a 262133 191622"), HEX("e9c87a c99a45 8f6426"), HEX("b9b0cc 8d83a3 655c7b"), HEX("b2585c 8a343b 5c1d26")]
    lead = np.zeros((w, w), bool); g = np.zeros((w, w), int)
    for r0, r1, m, off, cs in ((0.0, 0.2, 4, 0.785, (2, 0)), (0.2, 0.46, 12, 0, (0, 1, 3)), (0.46, 0.72, 16, 0.2, (1, 0)), (0.72, 0.95, 32, 0, (3, 1, 0, 1))):
        k = (r >= r0) & (r < r1); t = (a + off) / (2 * np.pi) * m; i = np.floor(t).astype(int); f = t - np.floor(t); mid = abs(f - 0.5) * 2; q = (r - r0) / (r1 - r0)
        petal = q < 1 - mid ** 2.2 * 0.75; g[k] = np.where(petal, np.array(cs)[i % len(cs)], np.array(cs)[(i + 1) % len(cs)])[k]
        lead |= k & ((np.minimum(f, 1 - f) * 2 * np.pi / m * r * w / 2 < 1.5) | (abs(q - (1 - mid ** 2.2 * 0.75)) * (r1 - r0) * w / 2 < 1.6) | (q * (r1 - r0) * w / 2 < 2.5))
    cr = ((abs(x) < 5) & (abs(y) < 23)) | ((abs(y + 6) < 5) & (abs(x) < 15)); lit = np.clip(((1 - n) * 3.4 + r - 0.9), 0, 2).astype(int); col = np.array(gl)[g, lit]
    k = r < 0.95; o[k, :3] = col[k]; o[k, 3] = 235; o[lead & k, :3] = (58, 40, 22); o[cr, :3] = (255, 240, 200); o[(r >= 0.95) & (r < 0.995)] = (214, 166, 73, 255); o[(abs(r - 0.95) < 0.008)] = (107, 68, 22, 255)
    return [Image.fromarray(o)]
def mark():                                         # 체크 — 붉은 왕관 문양(0 · 1 흔들림) · 2 처형 직전 금빛
    rows = ["....X......X......X....", "...XRX....XRX....XRX...", "....X.....XRX.....X....", "X...XX...XRRRX...XX...X", "XX..XRX..XRRRX..XRX..XX", "XRX.XRRXXRRLRRXXRRX.XRX", "XRRXXRRRRRRLRRRRRRXXRRX", ".XRRRRRRRRLLLRRRRRRRRX.", ".XRRRLRRRRLLLRRRRLRRRX.", ".XRRLLLRRRRLRRRRLLLRRX.", "..XRRLRRRRRRRRRRRLRRX..", "..XRRRRRRRRRRRRRRRRRX..", "..XXXXXXXXXXXXXXXXXXX..", "..XLLLLLLLLLLLLLLLLLX..", "..XRRRRRRRRRRRRRRRRRX..", "..XXXXXXXXXXXXXXXXXXX.."]
    fr = []
    for cs in ({"X": (42, 7, 12), "R": (201, 72, 76), "L": (255, 208, 190)}, {"X": (42, 7, 12), "R": (147, 40, 47), "L": (238, 149, 140)}, {"X": (46, 28, 10), "R": (243, 215, 137), "L": (255, 255, 240)}):
        im = Image.new("RGBA", (25, 18)); [im.putpixel((i + 1, j + 1), (*cs[ch], 255)) for j, q in enumerate(rows) for i, ch in enumerate(q) if ch in cs]; fr.append(im)
    return fr
def icons():                                        # 48×48 — 평타 + 스킬 14(checkmaterData.js CM_ICON 차례)
    y, x = np.mgrid[0:48, 0:48]; fr = []
    P = lambda m, side, sc=19, yaw=22, foot=5, cx=0.5, q=(): paint(render(getattr(M, m)(*q), 48, 48, sc, cx, foot, yaw, 14), side)
    def bg(k):
        o = np.zeros((48, 48, 4), np.uint8); chk = ((x // 12 + y // 12) % 2) == 0; a, b = ((46, 41, 58), (28, 25, 37)) if k else ((94, 84, 86), (62, 55, 66)); o[..., :3] = np.where(chk[..., None], a, b); o[..., 3] = 255
        e = np.minimum(np.minimum(x, y), np.minimum(47 - x, 47 - y)); o[e == 0] = (107, 68, 22, 255); o[e == 1] = (168, 117, 42, 255); return Image.fromarray(o)
    fit = lambda im, sz, box=None: (im.crop(box) if box else im).resize(sz, Image.LANCZOS)
    def comp(k, *ls):
        im = bg(k)
        for l, at in ls: im.alpha_composite(l, at) if at[0] >= 0 and at[1] >= 0 else im.alpha_composite(l.crop((max(0, -at[0]), max(0, -at[1]), l.width, l.height)), (max(0, at[0]), max(0, at[1])))
        f = np.array(im); b = np.array(bg(k)); e = np.minimum(np.minimum(x, y), np.minimum(47 - x, 47 - y)) < 2; f[e] = b[e]; f[..., 3] = 255; return Image.fromarray(f)
    sw, sb = slash(W_, 3), slash(B_, 5); cw, cb, cg = line(W_, 4), line(B_, 6), line(G_, 4); bg_, bb_ = burst([G_, W_], 21), burst([B_, B_, G_], 22); cx = cross(G_, 8); ho = hole()
    fr += [comp(0, (fit(bg_[4], (56, 48)), (-4, 4)), (P("pawn", "b", 24), (0, 0)))]
    fr += [comp(1, (P("pawn", "w", 17, foot=16, cx=0.24), (0, 0)), (P("pawn", "w", 17, foot=16, cx=0.76), (0, 0)), (P("pawn", "g", 24), (0, 0)))]
    fr += [comp(0, (fit(sw[4], (52, 52)), (0, -2)), (P("knight", "b", 24, -28), (0, 0)))]
    fr += [comp(1, (fit(cx[3], (56, 56)), (-4, -6)), (P("bishop", "w", 22), (0, 0)))]
    fr += [comp(0, (P("tower", "w", 15, cx=0.26), (0, 0)), (P("tower", "b", 15, cx=0.74), (0, 0)), (fit(bg_[5], (48, 40)), (0, 14)))]
    fr += [comp(1, (fit(sb[4].transpose(0), (52, 52)), (-6, -2)), (fit(paint(render(M.queen_h(1), 96, 96, 40, 0.5, 6, -12, 12), "w"), (48, 48)), (0, 0)))]
    fr += [comp(0, (fit(paint(render(M.monarch(0), 96, 110, 33, 0.5, 6, -10, 14), "b"), (48, 55)), (0, 0)))]
    fr += [comp(1, (fit(cg[3], (60, 12)), (-6, 20)), (P("rook", "w", 19, cx=0.26), (0, 0)), (P("rook", "b", 19, cx=0.74), (0, 0)))]
    gh = P("pawn", "w", 21, cx=0.72); gh.putalpha(gh.getchannel("A").point(lambda q: q * 2 // 5)); gh2 = P("pawn", "w", 21, cx=0.5); gh2.putalpha(gh2.getchannel("A").point(lambda q: q * 3 // 5))
    fr += [comp(1, (gh, (0, 0)), (gh2, (0, 0)), (P("pawn", "w", 21, cx=0.28), (0, 0)), (fit(cg[2], (60, 14)).rotate(24, expand=True), (-6, 4)))]
    fr += [comp(0, (P("queen", "g", 17, cx=0.64, foot=9), (0, 0)), (P("pawn", "b", 17, cx=0.27), (0, 0)))]
    fr += [comp(1, (fit(ho[0], (50, 50)), (-1, -1)))]
    fr += [comp(0, (P("king", "w", 13, cx=0.5, foot=9), (0, 0)), (P("rook", "b", 13, cx=0.2), (0, 0)), (P("knight", "b", 13, -28, cx=0.8), (0, 0)), (Image.fromarray(np.array(mark()[0])), (12, 3)))]
    fr += [comp(1, (P("rook", "w", 20, cx=0.66, foot=10), (0, 0)), (P("knight", "b", 22, -28, cx=0.36), (0, 0)))]
    eye = Image.new("RGBA", (48, 48)); e = np.array(eye); band = abs(y - 22 - (x - 24) * 0.12) < 6; e[band] = (10, 9, 16, 255); e[band & (abs(y - 22 - (x - 24) * 0.12) > 4)] = (84, 77, 99, 255)
    fr += [comp(0, (P("queen", "b", 20), (0, 0)), (Image.fromarray(e), (0, 0)))]
    fr += [comp(1, (fit(bg_[4], (64, 56)), (-8, 0)), (P("king", "b", 18, foot=4), (0, 0)))]
    return fr
if __name__ == "__main__":
    save("slash_w", slash(W_, 3)); save("slash_b", slash(B_, 5)); save("slash_g", slash(G_, 7)); save("cut_w", line(W_, 4), 3); save("cut_b", line(B_, 6), 3); save("cut_g", line(G_, 5), 3)
    save("burst_w", burst([W_, W_, HEX("4a4450 6d6670 989099 c2b9b4 e5dccd fbf6e8")], 11), 7); save("burst_g", burst([G_, W_, G_], 21), 7); save("burst_b", burst([B_, B_, G_], 22), 7)
    save("beam_w", beam(W_, 61)); save("beam_b", beam(B_, 63)); save("cross", cross(G_, 8), 5); save("flame", flame(HEX("cdb6e0 8b7aa6 3a3350 14111c 14111c d6a649"), 40)); save("hole", hole(), 5)
    save("bits", bits(), 8); save("tile", tiles()); save("rose", rose()); save("mark", mark()); save("icons", icons())
