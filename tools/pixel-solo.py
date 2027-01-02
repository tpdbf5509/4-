#!/usr/bin/env python3
"""솔로 아레나 도트 그림을 코드로 그려 public/assets/game/rpg/solo/ 에 쓴다(1월 1일 사용자 「맵과 장애물은 도트로」).
막는 자리(src/game/soloData.js)를 읽어 바닥을 그리므로 자리를 고치면 다시 돌린다. 그림 도구는 pixel-arena.py 것을 그대로 쓴다.
  python3 tools/pixel-solo.py
나오는 것: <맵>.webp 바닥 560×360점 · props.webp 선 물건 시트(64×80 한 줄) · mobs.webp 사냥 대상(32×32 4칸)"""
import importlib.util, json, math, random, subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/assets/game/rpg/solo"
spec = importlib.util.spec_from_file_location("pa", ROOT / "tools/pixel-arena.py"); pa = importlib.util.module_from_spec(spec); spec.loader.exec_module(pa)
W, H, PX = 560, 360, 3
pa.W, pa.H = W, H; pa.yy, pa.xx = np.mgrid[0:H, 0:W]; pa.dith = np.tile(pa.BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W]
yy, xx, hx, ramp, shade, voronoi = pa.yy, pa.xx, pa.hx, pa.ramp, pa.shade, pa.voronoi
noise = lambda c, s, oct=1: pa.noise(c, s, W, H, oct)
D = json.loads(subprocess.run(["node", "--input-type=module", "-e", f"import * as s from '{ROOT}/src/game/soloData.js';console.log(JSON.stringify({{S:s.SOLO,M:s.SOLO_MAPS}}))"], capture_output=True, text=True, check=True).stdout)
CX, CY, SQ = D["S"]["cx"] / PX, D["S"]["cy"] / PX, .78
X, Y = xx + .5 - CX, yy + .5 - CY
fine, n1, n2 = noise(3, 3), noise(60, 1, 3), noise(16, 2, 2)

def put(img, m, c): img[m] = c[m] if isinstance(c, np.ndarray) and c.ndim == 3 else (hx(c) if isinstance(c, str) else c)
def contact(img, M):                       # 물건 둘레 바닥을 조금 어둡게 — 붕 떠 보이지 않게
    for b in M["props"]:
        if b["k"] == "pit": continue
        d = np.hypot(X - b["x"] / PX, (Y - b["y"] / PX) / SQ) / (b["r"] / PX); m = (d < 1.4) & (pa.dith * .7 + d < 1.1)
        img[m] = (img[m] * .84).astype(np.uint8)
def rings(img, r0, r1, c, keep):           # 땅에 새긴 고리
    q = np.hypot(X, Y / SQ); put(img, (q >= r0) & (q < r1) & keep, c)

def floor_ring(M):
    rx, ry = M["oval"][0] / PX + 8, M["oval"][1] / PX + 9; e = np.hypot(X / rx, Y / ry)
    OUTR = ramp("#2b2530", "#38303a", "#493f47", "#5b4f53", "#6e6060"); SAND = ramp("#a58f6c", "#b39d78", "#c0ab85", "#cdb993", "#d8c7a4")
    img = shade(OUTR, .1 + .25 * n2)
    for k in range(7):                     # 관중석 — 바깥으로 갈수록 어두운 계단
        a, b = 1.075 + k * .085, 1.075 + (k + 1) * .085; m = (e >= a) & (e < b); u = (e - a) / .085
        put(img, m, shade(OUTR, np.clip(.86 - k * .1 - u * .28 + .1 * (fine - .5), 0, .99), .5)); put(img, m & (u < .16), OUTR[max(0, 4 - k // 2)])
    rng = random.Random(7)
    for _ in range(1500):                  # 관중 — 낮은 채도의 작은 점
        a, k = rng.random() * 2 * math.pi, rng.randrange(6); q = 1.075 + k * .085 + .05; x, y = int(CX + math.cos(a) * rx * q), int(CY + math.sin(a) * ry * q)
        if 2 <= x < W - 3 and 3 <= y < H - 3 and rng.random() < .8:
            c = np.array(hx(rng.choice(["#8d6f6a", "#7c7f92", "#8a8a6c", "#9b8468", "#6f8480"]))) * (1 - k * .08)
            img[y:y + 3, x:x + 3] = c; img[y - 2:y, x:x + 2] = np.array([196, 166, 140]) * (1 - k * .08)
    wall = (e >= 1) & (e < 1.075); wv = np.where(Y < 0, .75 - (1.075 - e) * 5, .5 - (e - 1) * 4); STONE = pa.STONE
    put(img, wall, shade(STONE, np.clip(wv + .1 * (fine - .5), 0, .99), .5)); ang = np.arctan2(Y / ry, X / rx)
    put(img, wall & (np.abs((ang * 30 / math.pi) % 1) < .07), "#5c5040"); put(img, (e >= 1.065) & (e < 1.08), "#ddd2b2"); put(img, (e >= .99) & (e < 1.002), "#5c5040")
    inn = e < .99; v = .5 + .55 * (n1 - .5) + .2 * (n2 - .5) + .1 * (fine - .5); put(img, inn, shade(SAND, v, .8))
    put(img, inn & (e > .9) & (e - .9 + pa.dith * .05 > .04), shade(SAND, v - .24, .8))     # 벽 그늘
    for k in range(70):                    # 모래에 끌린 자국
        x, y, L = rng.randrange(40, W - 50), rng.randrange(70, H - 40), rng.randrange(5, 16)
        if e[y, x] < .9: pa.ImageDraw and [img.__setitem__((y + int(math.sin(i / 5 + k) * 1.4), x + i), hx("#9b8561" if i % 7 else "#d8c7a4")) for i in range(L)]
    keep = inn & (fine + n2 * .5 > .5)
    for r0, r1 in ((54, 56), (62, 63), (118, 120)): rings(img, r0, r1, "#93794f", keep)
    put(img, keep & (np.abs(X) < 1) & (np.hypot(X, Y / SQ) > 63) & (np.hypot(X, Y / SQ) < 118), "#93794f")
    for s, c in ((-1, "#8f9fb0"), (1, "#b58a7c")):   # 좌우 출발 자리
        d = np.hypot(X - s * D["S"]["spawn"] / PX, Y / SQ); put(img, inn & (d > 15) & (d < 17) & (fine > .25), c)
    contact(img, M); im = Image.fromarray(img); dr = ImageDraw.Draw(im)
    for k in range(9):                     # 벽에 걸린 깃발
        a = math.pi * (1.14 + .72 * k / 8); x, y = int(CX + math.cos(a) * rx * 1.05), int(CY + math.sin(a) * ry * 1.05); c = ("#8a5f5a", "#5f7488")[k % 2]
        dr.rectangle((x - 4, y - 3, x + 4, y + 9), fill=c); dr.polygon([(x - 4, y + 10), (x + 4, y + 10), (x, y + 14)], fill=c); dr.line((x - 5, y - 4, x + 5, y - 4), fill="#4a3527"); dr.rectangle((x - 1, y + 1, x + 1, y + 5), fill="#d8c48e")
    return im

def floor_ruin(M):
    G = ramp("#4b5a42", "#5a6a4c", "#6b7b57", "#7d8c64"); T = ramp("#6b6a62", "#7c7b71", "#8e8c80", "#a09e90", "#b0ae9f"); DK = ramp("#1b2422", "#24312b", "#2f4036", "#3b5040")
    f1, ed, w, vx, vy = voronoi(20, 15, 6); img = shade(DK, np.clip(.55 - f1 * .5 - vy * .02 + w * .2, 0, .95))
    fl = (xx >= 8) & (xx < W - 8) & (yy >= 62) & (yy < H - 8)
    th = 13; row = yy // th; off = row * 17 % 19; tw = 20 + (row * 11 % 3) * 5; col = (xx + off) // tw; val = np.random.default_rng(5).random((60, 80))[row % 60, col % 80]; fx, fy = (xx + off) % tw, yy % th
    put(img, fl, shade(T, .22 + .34 * val + .5 * (n1 - .35) + .12 * (fine - .5), .7)); put(img, fl & ((fy == 1) | (fx == 1)) & (fine > .35), "#bdbbab"); put(img, fl & ((fy == 0) | (fx == 0)), "#56564f")
    moss = fl & ((n1 * .9 + n2 * .7 + .18 * np.clip(np.abs(Y) / 140, 0, 1) + .1 * (val > .8)) > 1.05); put(img, moss, shade(G, .45 + .7 * (n2 - .5) + .2 * (fine - .5), 1)); edge = moss & ~pa.up(moss, 1) & fl; put(img, edge, "#3f4c38")
    put(img, fl & ~moss & (np.abs(noise(22, 9, 2) - .5) < .012) & (val > .55), "#4b4b45")
    im = Image.fromarray(img); dr = ImageDraw.Draw(im); rng = random.Random(3)
    def grass(x, y, c): [im.putpixel((x + a, y + b), hx(c)) for a, b in ((0, 0), (0, -1), (2, 0), (2, -1), (2, -2), (4, 0), (4, -1))]
    for _ in range(420):
        x, y = rng.randrange(10, W - 16), rng.randrange(66, H - 12)
        if moss[y, x]: grass(x, y, rng.choice(["#94a672", "#48563f", "#86975f"]))
    for _ in range(46):
        x, y = rng.randrange(14, W - 16), rng.randrange(70, H - 14)
        if moss[y, x]: [im.putpixel((x + a, y + b), hx("#e6dcc4" if _ % 2 else "#cbb8c9")) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; im.putpixel((x, y), hx("#c9a24f"))
    a = np.array(im); gw = (yy >= 24) & (yy < 62) & (xx >= 4) & (xx < W - 4); bt = 9; br = yy // bt; bo = (br % 2) * 9; bv = np.random.default_rng(8).random((12, 60))[br % 12, ((xx + bo) // 18) % 60]   # 뒤쪽 무너진 벽
    topl = 24 + (noise(30, 21, 2)[0] * 26 - 6).astype(int); gw &= yy >= topl[None, :]
    a[gw] = shade(pa.GREY, .2 + .35 * bv + .3 * (1 - (yy - 24) / 38) + .1 * (fine - .5), .5)[gw]; a[gw & ((yy % bt == 0) | ((xx + bo) % 18 == 0))] = hx("#3c4140"); a[gw & (yy < topl[None, :] + 2)] = hx("#c0c3b3"); a[(yy >= 60) & (yy < 65) & fl] = (a[(yy >= 60) & (yy < 65) & fl] * .62).astype(np.uint8)
    ivy = gw & (noise(14, 33, 2) + .25 * (1 - (yy - 24) / 38) > .72); a[ivy] = shade(pa.LEAF, .2 + .6 * fine, .9)[ivy]
    for bx in (70, 175, 280, 385, 490):    # 막힌 아치
        m = (np.abs(xx - bx) < 12) & (yy < 62) & ((yy > 42) | (np.hypot(xx - bx, yy - 42) < 12)); r = (np.hypot(xx - bx, np.minimum(yy - 42, 0)) < 15) & (np.abs(xx - bx) < 15) & (yy < 62) & (yy > 26) & ~m
        a[m] = shade(ramp("#151a1a", "#1f2726", "#2a3432"), (yy - 30) / 34 * .8, .8)[m]; a[r] = shade(pa.GREY, .55 + .2 * bv, .5)[r]; a[r & ((yy + xx) % 7 == 0)] = hx("#525855")
    rim = ((xx < 8) | (xx >= W - 8) | (yy >= H - 8)) & (yy >= 58) & (xx >= 2) & (xx < W - 2) & (yy < H - 2); a[rim] = shade(pa.GREY, .5 + .3 * (fine - .5) - (xx >= W - 8) * .2, .5)[rim]; a[rim & ((xx + yy) % 15 == 0)] = hx("#3c4140")
    contact(a, M); return Image.fromarray(a)

def floor_cross(M):
    SEA = ramp("#1f2b40", "#26364e", "#2f435e", "#3b5470", "#4d6a84"); T = ramp("#5d6680", "#6b748d", "#79839a", "#8a94a8", "#9ba5b6"); pit = np.full((H, W), 1e9)
    for b in M["props"]:
        if b["k"] == "pit": pit = np.minimum(pit, np.hypot(X - b["x"] / PX, (Y - b["y"] / PX) / SQ) - b["r"] / PX)
    pit = pit + (n2 - .5) * 3; img = shade(SEA, .18 + .6 * np.clip(n1, 0, 1) ** 1.3)
    wave = np.abs(np.sin(yy * .42 + np.sin(xx * .05 + n1 * 9) * 1.6)) < .1; put(img, wave & (n2 > .5), SEA[4]); rng = random.Random(4)
    fl = (xx >= 8) & (xx < W - 8) & (yy >= 62) & (yy < H - 14); cor = np.hypot(np.maximum(np.abs(X) - (CX - 30), 0), np.maximum(np.abs(yy - 204) - 120, 0)); fl &= cor < 24
    drop = pa.down(fl, 7) & ~fl; put(img, drop, shade(ramp("#2b3247", "#38405a", "#47506b"), fine, .6))
    big = 24; gx, gy = (xx + 8) % big, (yy + 2) % 18; val = np.random.default_rng(6).random((40, 40))[(yy + 2) // 18 % 40, (xx + 8) // big % 40]
    put(img, fl, shade(T, .3 + .3 * val + .35 * (n1 - .4) + .1 * (fine - .5), .7)); put(img, fl & ((gx == 1) | (gy == 1)) & (fine > .3), "#abb4c2"); put(img, fl & ((gx == 0) | (gy == 0)), "#4d566f")
    lane = fl & ((np.abs(Y) < 24) | (np.abs(X) < 24)); put(img, lane & ~((gx == 0) | (gy == 0)), shade(ramp("#7d86a0", "#8c96ac", "#9ca6b8", "#adb6c4"), .35 + .4 * val + .1 * (fine - .5), .6))   # 십자로 놓인 밝은 길
    keep = fl & (fine + n2 * .5 > .42)
    for m in ((np.abs(np.abs(Y) - 24) < .8) & (np.abs(X) > 24), (np.abs(np.abs(X) - 24) < .8) & (np.abs(Y) > 24)): put(img, keep & m, "#a9c6c4")
    q = np.hypot(X, Y / SQ); ang = np.arctan2(Y / SQ, X)
    for r0, r1 in ((38, 39.5), (30, 31)): put(img, keep & (q >= r0) & (q < r1), "#a9c6c4")
    put(img, keep & (q > 31) & (q < 38) & (np.abs(np.sin(ang * 6)) < .16), "#a9c6c4"); put(img, fl & (q < 30) & (np.abs(np.abs(X) + np.abs(Y / SQ) - 18) < 1.1), "#a9c6c4")
    hole = pit < 0; put(img, fl & (pit >= 0) & (pit < 2.4), "#b7c0cc"); put(img, fl & (pit >= 2.4) & (pit < 3.6), "#4d566f")
    put(img, hole, shade(SEA, .25 + .5 * n1 - np.clip(-pit / 40, 0, .2))); face = hole & ~pa.down(hole, 6); put(img, face, shade(ramp("#2b3247", "#38405a", "#47506b"), fine, .6)); put(img, hole & ~face & wave, SEA[4])
    a = img; contact(a, M); im = Image.fromarray(a)
    for _ in range(90):                    # 물에 비친 별
        x, y = rng.randrange(2, W - 2), rng.randrange(2, H - 2)
        if not fl[y, x] or (hole[y, x] and not face[y, x]): im.putpixel((x, y), hx(rng.choice(["#cfe0e6", "#8fb0bd", "#d9cfa6"])))
    return im

def floor_fort(M):                         # 무너진 성소 — 수호전. 한가운데 단과 수호병 네 자리, 네 방향의 열린 문
    T = ramp("#3d3a48", "#4b4756", "#5a5565", "#6a6575", "#7b7686"); D2 = ramp("#1c1a24", "#25222e", "#2f2b39", "#3a3545"); G = ramp("#8f8164", "#a3946f", "#b9a87e"); MO = ramp("#3f4a42", "#4f5b4d", "#5f6c58")
    img = shade(D2, .15 + .6 * n1); q = np.hypot(X, Y / SQ); ang = np.arctan2(Y / SQ, X)
    fl = (xx >= 8) & (xx < W - 8) & (yy >= 62) & (yy < H - 10); th, tw = 15, 22; row = yy // th; off = (row % 2) * 11; val = np.random.default_rng(11).random((60, 80))[row % 60, (xx + off) // tw % 80]; fx, fy = (xx + off) % tw, yy % th
    put(img, fl, shade(T, .16 + .32 * val + .5 * (n1 - .35) + .1 * (fine - .5), .7)); put(img, fl & ((fx == 1) | (fy == 1)) & (fine > .4), "#8a8596"); put(img, fl & ((fx == 0) | (fy == 0)), "#2f2b39")
    gap = fl & (n1 * .8 + n2 * .7 > 1.02) & (q > 105); put(img, gap, shade(MO, .3 + .6 * fine, .9)); put(img, gap & ~pa.up(gap, 1), "#2b322d")
    put(img, fl & ~gap & (np.abs(noise(26, 19, 2) - .5) < .011) & (val > .45), "#2a2633")
    dais = q < 92; rad = np.floor(q / 15); seg = np.floor((ang / (2 * math.pi) + .5) * np.maximum(6, rad * 6)); v2 = np.random.default_rng(3).random((20, 80))[rad.astype(int) % 20, seg.astype(int) % 80]
    put(img, dais, shade(ramp("#565163", "#676273", "#797485", "#8b8697", "#9d98a7"), .22 + .4 * v2 + .3 * (n1 - .4) + .1 * (fine - .5), .6)); put(img, dais & ((q % 15 < 1) | (np.abs(((ang / (2 * math.pi) + .5) * np.maximum(6, rad * 6)) % 1) < .035)), "#47424f")
    put(img, (q >= 90) & (q < 92), "#a8a3b0"); put(img, (q >= 92) & (q < 96), shade(D2, fine, .5))
    keep = fine + n2 * .5 > .38                # 닳은 금빛 문양
    for r0, r1 in ((84, 86), (78, 79), (26, 28)): put(img, keep & (q >= r0) & (q < r1), G[1])
    put(img, keep & (q > 79) & (q < 84) & (np.abs(np.sin(ang * 12)) < .2), G[2]); put(img, keep & (q < 26) & (np.abs(np.abs(X) + np.abs(Y / SQ) - 16) < 1.1), G[2])
    for sx, sy in ((-135, -92), (135, -92), (-135, 104), (135, 104)):   # 수호병 자리(soloData.js SOLO_GUARD.spots)
        d = np.hypot(X - sx / PX, (Y - sy / PX) / SQ); put(img, d < 13, shade(ramp("#4c4758", "#5b5667", "#6b6677"), .4 + .4 * fine, .6)); put(img, (d >= 12) & (d < 14), G[1]); put(img, (d >= 14) & (d < 15.5), "#332f3c")
        t = np.clip(-(X * sx + Y * sy) * 0 + 1, 0, 1); put(img, keep & (np.abs(X * sy - Y * sx) / math.hypot(sx, sy) < .8) & (X * sx > 0) & (q > 28) & (d > 15) & (q < 60) & (t > 0), G[0])
    lane = fl & (q > 97) & ((np.abs(X) < 20) | (np.abs(Y) < 18)); put(img, lane & (pa.dith * .6 + fine * .4 > .45), shade(T, .55 + .35 * val, .6))   # 네 방향 길
    a = img; gw = (yy >= 22) & (yy < 62) & (xx >= 4) & (xx < W - 4) & (np.abs(X) > 34); br = yy // 9; bo = (br % 2) * 10; bv = np.random.default_rng(12).random((12, 60))[br % 12, ((xx + bo) // 20) % 60]; topl = 22 + (noise(34, 27, 2)[0] * 30 - 8).astype(int); gw &= yy >= topl[None, :]
    a[gw] = shade(ramp("#35313f", "#454050", "#565061", "#686273"), .2 + .4 * bv + .25 * (1 - (yy - 22) / 40), .5)[gw]; a[gw & ((yy % 9 == 0) | ((xx + bo) % 20 == 0))] = hx("#23202b"); a[gw & (yy < topl[None, :] + 2)] = hx("#8f8a9b"); sh = (yy >= 60) & (yy < 66) & fl; a[sh] = (a[sh] * .6).astype(np.uint8)
    gate = ((np.abs(X) <= 34) & ((yy < 62) | (yy >= H - 10))) | ((np.abs(Y) < 26) & ((xx < 8) | (xx >= W - 8))); put(a, gate, shade(ramp("#14121a", "#1d1a25", "#2a2531"), .3 + .5 * n2, .9))
    for gx in (-38, 36): put(a, (np.abs(X - gx) < 5) & (yy >= 16) & (yy < 66), shade(ramp("#454050", "#5d5769", "#777184"), .9 - (X - gx + 5) / 12, .4))
    contact(a, M); im = Image.fromarray(a); dr = ImageDraw.Draw(im)
    for bx in (96, 178, 382, 464):          # 찢긴 깃발
        dr.rectangle((bx - 6, 30, bx + 6, 50), fill="#6d5560"); dr.polygon([(bx - 6, 51), (bx - 1, 56), (bx + 2, 51), (bx + 6, 55), (bx + 6, 50)], fill="#6d5560"); dr.line((bx - 7, 29, bx + 7, 29), fill="#a3946f"); dr.rectangle((bx - 1, 36, bx + 1, 43), fill="#b9a87e"); dr.rectangle((bx - 3, 38, bx + 3, 39), fill="#b9a87e")
    rng = random.Random(9)
    for _ in range(70):                    # 부서진 조각
        x, y = rng.randrange(14, W - 16), rng.randrange(72, H - 16)
        if q[y, x] > 110: c = rng.choice(["#8a8596", "#6a6575", "#4b4756"]); dr.rectangle((x, y, x + rng.randrange(1, 4), y + 1), fill=c); dr.line((x, y + 2, x + 2, y + 2), fill="#25222e")
    return im

# ── 선 물건 — 64×80 한 칸, 발밑 (32, 68)
KINDS = ["pillar", "low", "urn", "wall", "broken", "statue", "crystal", "lamp", "wall2", "stone"]
S, cx, by = pa.S, *pa.FOOT
def props():
    o = {}; STONE, GREY, ICE = pa.STONE, pa.GREY, ramp("#3f5f78", "#587c92", "#7c9fae", "#a5c3c8", "#cbe0dd", "#edf6ee"); SL = ramp("#4d566f", "#5f6982", "#737d95", "#8a94a8", "#a3adbc", "#bcc5cf")
    s = S(1); [s.cyl(cx - w, cx + w, by + b, by + a, STONE, f) for w, a, b, f in ((10, 4, -3, 0), (8, -3, -6, 0), (7, -6, -30, 4), (9, -30, -34, 0), (11, -34, -39, 0))]; s.line([(cx - 11, by - 39), (cx + 10, by - 39)], "#ddd2b2"); s.line([(cx - 2, by - 25), (cx + 1, by - 19), (cx - 1, by - 14)], "#5c5040"); s.speck("#8b7a58", 10, (cx - 8, by - 12, cx + 8, by + 3)); o["pillar"] = s.outline("#372e25")
    s, y0, y1 = pa.block(2, STONE, "#4d4233", 8, 10); s.line([(cx - 2, y0), (cx - 2, y1)], "#5c5040"); s.line([(cx - 7, y0 - 6), (cx - 2, y0 - 4), (cx, y0 - 2)], "#75674f"); o["low"] = s.outline("#372e25")
    s = S(3); CL = ramp("#5b3b30", "#7a5141", "#986a54", "#b4866a", "#cda388"); s.blob(cx, by - 8, 9, 11, CL, .05); s.cyl(cx - 4, cx + 4, by - 21, by - 16, CL); s.cyl(cx - 6, cx + 6, by - 24, by - 20, CL); s.line([(cx - 8, by - 9), (cx + 7, by - 9)], "#e0cfae"); s.line([(cx - 8, by - 6), (cx + 7, by - 6)], "#5b3b30"); s.cyl(cx - 5, cx + 5, by + 1, by + 4, CL); o["urn"] = s.outline("#33211b")
    for i, k in enumerate(("wall", "wall2")):
        s, y0, y1 = pa.block(4 + i, GREY, "#3c4140", 19 - i * 3, 11); s.line([(cx - 11, y0 + 7), (cx + 10, y0 + 7)], "#525855"); s.line([(cx - 3 + i * 4, y0), (cx - 3 + i * 4, y0 + 7)], "#525855"); s.line([(cx + 4 - i * 5, y0 + 7), (cx + 4 - i * 5, y1)], "#525855"); s.cap("#6c8050", 4, .55); s.speck("#5d7046", 18, (cx - 10, y0, cx + 9, y1)); o[k] = s.outline("#222b24")
    s = S(6); pa.boulder(s, cx - 1, by + 3, 11, 17, GREY); s.poly([(cx + 4, by - 2), (cx + 10, by - 6), (cx + 12, by + 3), (cx + 5, by + 4)], GREY[3]); s.cap("#6c8050", 4, .6); s.speck("#5d7046", 12, (cx - 9, by - 12, cx + 9, by + 2)); o["broken"] = s.outline("#222b24")
    s = S(7); s.cyl(cx - 12, cx + 12, by - 6, by + 4, GREY); s.cyl(cx - 10, cx + 10, by - 9, by - 6, GREY)   # 무너진 기사상
    s.poly([(cx - 7, by - 9), (cx - 9, by - 28), (cx - 5, by - 34), (cx + 5, by - 34), (cx + 9, by - 27), (cx + 7, by - 9)], GREY[3]); s.poly([(cx + 3, by - 9), (cx + 4, by - 33), (cx + 9, by - 27), (cx + 7, by - 9)], GREY[1]); s.blob(cx, by - 38, 5, 6, GREY, .05); s.line([(cx - 3, by - 38), (cx + 3, by - 38)], "#3c4140"); s.cyl(cx - 1, cx + 2, by - 30, by - 6, GREY); s.line([(cx - 5, by - 26), (cx + 6, by - 26)], "#c0c3b3", 2); s.cap("#6c8050", 4, .45); s.speck("#5d7046", 20, (cx - 11, by - 14, cx + 11, by + 3)); o["statue"] = s.outline("#222b24")
    s = S(8); [pa.crystal(s, cx + x, by + y, w, h, l, ICE) for x, y, w, h, l in ((-7, 0, 4, 20, -4), (7, 0, 4, 24, 4), (0, 2, 6, 36, 0), (-3, 4, 4, 13, -3), (5, 4, 3, 12, 2))]; o["crystal"] = s.outline("#2c4356")
    s = S(9); [s.cyl(cx - w, cx + w, by + b, by + a, SL) for w, a, b in ((7, 4, -1), (3, -1, -15), (6, -15, -18), (5, -18, -27), (8, -27, -30), (4, -30, -33))]; s.poly([(cx - 3, by - 25), (cx + 2, by - 25), (cx + 2, by - 20), (cx - 3, by - 20)], "#e9dca8"); s.line([(cx - 1, by - 25), (cx - 1, by - 20)], "#fbf5d8"); o["lamp"] = s.outline("#2b3247")
    s = S(10); AM = ramp("#6b5330", "#8f7142", "#b59258", "#d3b57c", "#ecd9a8", "#fbf1d2"); s.cyl(cx - 8, cx + 8, by - 2, by + 4, SL); [pa.crystal(s, cx + x, by + y, w, h, l, AM) for x, y, w, h, l in ((-5, -2, 3, 13, -3), (5, -2, 3, 15, 3), (0, 0, 5, 27, 0))]; o["stone"] = s.outline("#3a2c1c")   # 공명석
    sh = Image.new("RGBA", (64 * len(KINDS), 80)); [sh.paste(o[k].im.crop((cx - 32, by - 68, cx + 32, by + 12)) if by + 12 <= pa.CELL[1] else o[k].im.crop((cx - 32, by - 68, cx + 32, pa.CELL[1])), (i * 64, 0)) for i, k in enumerate(KINDS)]; return sh

# ── 사냥 경쟁전 대상 — 32×32, 일반 2칸 · 정예 2칸. 발밑 (16, 29)
def mobs():
    out = Image.new("RGBA", (128, 32))
    for k, R in enumerate((ramp("#3e5a48", "#56775c", "#739676", "#98b692", "#c3d6b4"), ramp("#4a3450", "#6a4c70", "#8c6a8f", "#b08eb0", "#d8bfd4"))):
        for f in range(2):
            s = S(90 + k); w, h = (11 + k * 2 + f, 10 + k * 2 - f); s.blob(cx, by - h + 3, w, h, R, .04); s.poly([(cx - w + 1, by - 2), (cx + w - 1, by - 2), (cx + w - 3, by + 2), (cx - w + 3, by + 2)], R[1]); s.line([(cx - w + 3, by + 2), (cx + w - 3, by + 2)], "#%02x%02x%02x" % tuple(R[0]))
            for sx in (-4, 4): s.poly([(cx + sx - 1, by - h + 2), (cx + sx + 1, by - h + 2), (cx + sx + 1, by - h + 5), (cx + sx - 1, by - h + 5)], "#2b2230"); s.line([(cx + sx - 1, by - h + 2), (cx + sx - 1, by - h + 2)], "#f4efe2")
            s.line([(cx - 1, by - h + 7), (cx + 1, by - h + 7)], "#2b2230"); s.line([(cx - w * .5, by - h * 1.6 + 1), (cx - w * .2, by - h * 1.8 + 1)], "#f4efe2")
            if k: top = by - h * 2 + 3; s.poly([(cx - 6, top + 2), (cx - 6, top - 4), (cx - 3, top - 1), (cx, top - 6), (cx + 3, top - 1), (cx + 6, top - 4), (cx + 6, top + 2)], "#d8b766"); s.line([(cx - 6, top + 2), (cx + 6, top + 2)], "#a07f45")
            s.outline("#2b2230"); out.paste(s.im.crop((cx - 16, by - 29, cx + 16, by + 3)), ((k * 2 + f) * 32, 0))
    return out

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True); save = lambda im, n: im.save(OUT / n, lossless=True, method=6)
    for M in D["M"]: save(globals()[f"floor_{M['id']}"](M), f"{M['id']}.webp")
    save(props(), "props.webp"); save(mobs(), "mobs.webp"); print(sorted((p.name, p.stat().st_size) for p in OUT.iterdir()))
