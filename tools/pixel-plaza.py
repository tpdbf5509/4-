#!/usr/bin/env python3
"""도트 광장 그림을 코드로 그려 public/assets/game/rpg/plaza-px/ 에 쓴다(1월 2일 사용자 「광장 맵을 도트로 새로 짜보자」).
자리(src/game/plazaLayout.js PIXEL_POS)를 읽어 길 · 마당을 그리므로 자리를 고치면 다시 돌린다.
  python3 tools/pixel-plaza.py
나오는 것: ground.webp 바닥 900×600점(ground-snow 는 눈 온 바닥) · atlas.webp 선 물건 시트(atlas-snow 는 눈 얹은 것)
          src/game/plazaPixelSheet.js 시트 자리표. 그림 한 점 = 게임 땅 2px. 분수 · 참나무는 PixelLab 원본(design/plaza-pixel/)"""
import importlib.util, json, math, random, subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RPG = ROOT / "public/assets/game/rpg"; OUT = RPG / "plaza-px"; SRC = ROOT / "design/plaza-pixel"
spec = importlib.util.spec_from_file_location("pa", ROOT / "tools/pixel-arena.py"); pa = importlib.util.module_from_spec(spec); spec.loader.exec_module(pa)
W, H, SQ = 900, 600, .78
pa.W, pa.H = W, H; pa.yy, pa.xx = np.mgrid[0:H, 0:W]; pa.dith = np.tile(pa.BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W]
yy, xx, hx, ramp, dith = pa.yy, pa.xx, pa.hx, pa.ramp, pa.dith
# 눈이 편하게(1월 2일 사용자 「완벽해 보이는데 뭔가 눈이 아파」) — 바둑판 점묘와 이웃한 점 사이 명암을 낮춘다. 올리면 선명하고 낮추면 부드럽다
CALM = dict(dither=.12, ground=.5, item=.3, spin=8)   # 점묘 세기 · 바닥 잔무늬 대비 몫 · 물건 점묘 몫 · 소용돌이 장 수
shade = lambda R, v, d=.9: pa.shade(R, v, d * CALM["dither"])
def calm(img, k, r=7):                       # 둘레 평균은 두고 잔무늬 대비만 k 배로
    from PIL import ImageFilter
    b = np.array(Image.fromarray(img).filter(ImageFilter.GaussianBlur(r))).astype(float); return np.clip(b + (img - b) * k, 0, 255).astype(np.uint8)
noise = lambda c, s, oct=1: pa.noise(c, s, W, H, oct)
P = json.loads(subprocess.run(["node", "--input-type=module", "-e", f"import {{PIXEL_POS}} from '{ROOT}/src/game/plazaLayout.js';console.log(JSON.stringify(PIXEL_POS))"], capture_output=True, text=True, check=True).stdout)
P = {k: (x / 2, y / 2) for k, (x, y) in P.items()}
CX, CY = 450, 316                            # 가운데 마당(분수 발밑 둘레)

# ── 바닥 ─────────────────────────────────────────────
WOODC = ("#3a2a24", "#5b4031", "#7b5a42", "#9c7856", "#b99670", "#d3b58e")
ROAD = ramp("#857a70", "#978b7e", "#a99c8c", "#b9ac99", "#c8bba6")          # 거리 조약돌
SLAB = ramp("#a3968a", "#b5a898", "#c6b9a6", "#d6cab5", "#e4dac6")          # 가운데 마당 판돌
LINE, CURB, CURBD = hx("#766a62"), hx("#ddd2bd"), hx("#8d8177")
GRASS = ramp("#56764d", "#658656", "#759660", "#86a66c", "#98b67b")
SNOW = ramp("#a6b8c9", "#b6c7d5", "#c5d3de", "#d2dde5", "#dee6eb")

def roads():
    """길 한가운데까지의 거리 − 길 반폭. 음수면 길 안."""
    d = np.full((H, W), 1e9)
    def line(pts, w):
        nonlocal d
        q = [pts[0]] + list(pts) + [pts[-1]]; c = []
        for i in range(1, len(q) - 2):       # 캣멀롬 곡선 — 거리가 부드럽게 휜다
            a, b, e, f = (np.array(v, float) for v in q[i - 1:i + 3])
            for t in np.linspace(0, 1, 9)[:-1]: c.append(.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - f) * t * t + (3 * b - a - 3 * e + f) * t ** 3))
        c.append(np.array(q[-1], float))
        for (ax, ay), (bx, by) in zip(c, c[1:]):
            dx, dy = bx - ax, (by - ay) / SQ; L = dx * dx + dy * dy or 1
            t = np.clip(((xx - ax) * dx + (yy - ay) / SQ * dy) / L, 0, 1); d = np.minimum(d, np.hypot(xx - ax - t * dx, (yy - ay) / SQ - t * dy) - w / 2)
    def pad(p, r, dy=0): 
        nonlocal d
        d = np.minimum(d, np.hypot(xx - p[0], (yy - p[1] - dy) / SQ) - r)
    line([(28, 322), (200, 330), (CX, 326), (700, 320), (874, 322)], 50)     # 동서 큰길
    line([(450, 84), (450, 200), (450, 420), (450, 610)], 58)                # 남북 큰길
    line([(118, 200), (208, 178), (292, 200), (372, 244)], 46)               # 장비 골목
    line([(118, 200), (96, 250), (98, 318)], 34)
    line([(530, 244), (610, 200), (694, 178), (782, 200)], 46)               # 살림 장
    line([(782, 200), (806, 262), (800, 318)], 34)
    line([(360, 390), (290, 424), (228, 446), (165, 456), (70, 466)], 42)    # 관문 터
    for a, b, w in (((208, 196), P["alchemist"], 24), ((694, 196), P["event"], 24), ((240, 328), P["race"], 22), (P["adv"], (440, 152), 24), (P["honor"], (460, 152), 24)): line([a, b], w)   # 샛길
    line([(450, 545), (350, 536), (280, 532)], 42)
    line([(165, 456), (200, 510), (270, 540)], 28)
    line([(560, 385), (640, 425), (700, 440), (770, 458)], 44)               # 황금 모퉁이
    line([(770, 458), (822, 500), (836, 552)], 36)
    line([(450, 560), (540, 560), (610, 566), (720, 566), (836, 562)], 40)
    for k, r in (("weapon", 34), ("forge", 34), ("skill", 34), ("potion", 34), ("scroll", 34), ("junk", 34), ("casino", 36), ("onyx", 36), ("guild", 44), ("deep", 46), ("abyss", 50), ("worldBoss", 54), ("dgGate", 50), ("race", 24), ("alchemist", 26), ("guard", 24), ("event", 26), ("honor", 34), ("adv", 28), ("market", 30), ("trainGate", 38), ("fieldGate", 38)): pad(P[k], r, 2)
    return d + (noise(9, 5, 2) - .5) * 4

def ground(snow):
    G = SNOW if snow else GRASS
    n1, n2, fine, big = noise(70, 1, 3), noise(18, 2, 2), noise(3, 3), noise(150, 4, 2)
    img = shade(G, .28 + .5 * (n1 - .3) + .3 * (n2 - .5) + .35 * (big - .5), .45)
    put = lambda m, c: img.__setitem__(m, c[m] if isinstance(c, np.ndarray) and c.ndim == 3 else (hx(c) if isinstance(c, str) else c))
    d = roads(); road = d < 0; rng = random.Random(21)
    # 길가 — 밟혀 드러난 흙과 그늘
    edge = (d >= 0) & (d < 7 + 5 * (n2 - .5) * 2)
    put(edge & (fine + dith * .5 > .34), shade(SNOW if snow else ramp("#8b8258", "#9c9265", "#aaa173"), .3 + .5 * n2 - (.25 if snow else 0), .9))
    # 거리 조약돌
    f1, e, w, vx, vy = pa.voronoi(11, 8, 6, .62)
    put(road, shade(ROAD, .36 + .42 * w + .3 * (n1 - .4) - vy * .045 - vx * .02, .5)); put(road & (e < .1), LINE); put(road & (e >= .1) & (e < .2) & (vy < -1), hx("#d3c7b3"))
    # 길 둘레 갓돌 — 길을 따라 끊긴 밝은 돌
    k = ((xx + yy * 2) // 9) % 7
    rim = road & (d > -4.2); put(rim, shade(SLAB, .45 + .07 * k, .3)); put(rim & (((xx + yy * 2) % 9) < 1), CURBD); put(road & (d > -5.2) & (d <= -4.2), LINE); put((d >= 0) & (d < 1.3), hx("#8fa3b6") if snow else hx("#4b6444"))
    # 가운데 마당 — 둥근 판돌 · 청록 띠 · 여덟 갈래 별
    X, Y = xx + .5 - CX, (yy + .5 - CY) / SQ; q = np.hypot(X, Y); a = np.arctan2(Y, X) + math.pi; R = 166
    put((q < R + 9) & (q >= R) & ~road, shade(SNOW if snow else ramp("#8b8258", "#9c9265"), .3 + .5 * n2, .9))
    def ring(r0, r1, tile, C, lo=.3, seed=0):
        rows = max(1, round((r1 - r0) / 13)); hgt = (r1 - r0) / rows; row = np.clip(((q - r0) // hgt), 0, rows - 1); m = (q >= r0) & (q < r1)
        n = np.maximum(6, np.round(2 * math.pi * (r0 + row * hgt) / tile)); u = a / (2 * math.pi) * n + row * .5; val = np.random.default_rng(seed).random((40, 160))[row.astype(int), (np.floor(u) % n).astype(int) % 160]
        fu = (u % 1) * tile; fv = (q - r0) % hgt
        put(m, shade(C, lo + .38 * val + .22 * (n1 - .4) + .12 * (fine - .5), .55)); put(m & ((fv > hgt - 2) | (fu > tile - 2)) & (fine > .35), hx("#e9e0cd")); put(m & ((fv < 1.1) | (fu < 1.2)), hx("#8a7d72"))
    ring(0, R, 21, SLAB, .34, 1)
    gold, teal, rose = ramp("#b79d6c", "#c6ad7c", "#d4bd8f"), ramp("#7d9c9a", "#8fadaa", "#a3bebb"), ramp("#b28d84", "#c29e94", "#d0afa5")
    def band(r0, r1, C): put((q >= r0) & (q < r1), shade(C, .5 + .7 * (n2 - .5) + .3 * (fine - .5))); put(((q >= r0 - 1.2) & (q < r0)) | ((q >= r1) & (q < r1 + 1.2)), hx("#7c6f64"))
    band(R - 7, R - 1, SLAB[2:]); put((q >= R - 7) & (q < R - 1) & ((a * 36 / math.pi) % 1 < .1), hx("#7c6f64"))
    tip = np.abs(((a / (math.pi / 4)) + .5) % 1 - .5) * 2                    # 0 갈래 가운데 ~ 1 갈래 사이
    long = (np.round(a / (math.pi / 4)) % 2 == 0)
    lim = np.where(long, 118 - 125 * tip, 100 - 125 * tip); S_ = (q > 66) & (q < lim)
    left = ((a / (math.pi / 4) + .5) % 1) < .5
    put((q > 66) & (q < lim + 2.2) & ~S_, hx("#7c6f64")); put(S_ & left, shade(teal, .6 + .5 * (n2 - .5))); put(S_ & ~left, shade(gold, .45 + .5 * (n2 - .5)))
    band(124, 131, teal); dm = (np.abs((q - 127.5) / 3.6) + np.abs(((a * 24 / math.pi) % 1) - .5) * 5.2) < 1; put(dm, hx("#e6dcc4"))
    band(58, 66, gold); ring(0, 57, 17, SLAB, .2, 5)
    # 갈림목 작은 무늬판
    for (x, y), C in (((208, 196), rose), ((694, 196), rose), ((450, 545), teal), ((165, 470), gold), ((770, 466), gold)):
        u = np.hypot(xx - x, (yy - y) / SQ); an = np.arctan2((yy - y) / SQ, xx - x); put(u < 16, shade(SLAB, .5 + .4 * (fine - .5) + .2 * n2)); put((u > 12) & (u < 16), shade(C, .5 + .5 * (n2 - .5))); put(((u > 11) & (u < 12.1)) | ((u > 16) & (u < 17.1)), hx("#7c6f64")); put((u < 9) & (np.abs(np.sin(an * 2)) < .55 - u * .06 + .1), C[1])
    paved = road | (q < R); dd = np.minimum(d, q - R)
    # 문 앞 바닥 빛깔 — 저마다 다른 돌
    for k, c in (("deep", (176, 160, 196)), ("abyss", (140, 152, 190)), ("worldBoss", (146, 172, 176)), ("dgGate", (172, 158, 140)), ("guild", (194, 172, 134))):
        x, y = P[k]; u = np.hypot(xx - x, (yy - y - 2) / SQ); m = (u < 40) & (d < -5); img[m] = (img[m] * .55 + np.array(c) * .45).astype(np.uint8)
        m = (u > 36) & (u < 38.4) & (d < -5); img[m] = (img[m] * .55 + np.array(c) * .25).astype(np.uint8)
    beds = np.zeros((H, W), bool)
    # 꽃밭 — 낮은 울타리돌로 두른 흙에 꽃
    for x, y, rx, ry, cols in BEDS:
        u = np.hypot((xx - x) / rx, (yy - y) / ry); m = (u < 1)
        put((u < 1.16) & (u >= 1), hx("#7c6f64")); put((u < 1.12) & (u >= .94), shade(SLAB, .45 + .5 * (fine - .5))); put(u < .94, shade(SNOW if snow else ramp("#4d6b44", "#5c7c4e", "#6d8d5a", "#7f9e67"), .45 + .8 * (n2 - .5) + .4 * (fine - .5), 1))
        for _ in range(int(rx * ry * .17)):
            t, r = rng.random() * 6.283, math.sqrt(rng.random()) * .84; fx, fy = int(x + math.cos(t) * rx * r), int(y + math.sin(t) * ry * r); c = hx(rng.choice(cols)) if not snow or rng.random() < .22 else hx("#e6ecf0")
            img[fy + 1, fx] = hx("#3f5a3c") if not snow else hx("#9fb4c8"); img[fy, fx] = c; img[fy, fx + 1] = c; img[fy - 1, fx] = [min(255, v + 18) for v in c]; img[fy - 1, fx + 1] = c
        beds |= u < 1.16
    # 풀포기 · 들꽃 · 잔돌
    free = (dd > 9) & ~beds & (yy > 84)
    lo, hi = (hx("#9fb4c8"), hx("#e6ecf0")) if snow else (hx("#4f6d47"), hx("#abc58b"))
    for _ in range(1300):
        x, y = rng.randrange(4, W - 6), rng.randrange(88, H - 4)
        if not free[y, x]: continue
        r = rng.random()
        if r < .8:
            c = hi if rng.random() < .5 else lo
            for dx, dy in ((0, 0), (0, -1), (2, 0), (2, -1), (2, -2), (4, 0), (4, -1)): img[y + dy, x + dx] = c
        elif r < .94 and not snow:
            c = hx(rng.choice(["#f1e6cf", "#e3bcc4", "#e5d394", "#c3bde0"]))
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): img[y + dy, x + dx] = c
            img[y, x] = hx("#cfa457")
        elif r >= .94:
            img[y:y + 3, x:x + 5] = hx("#8f8a86"); img[y, x:x + 4] = hx("#c0bab1") if not snow else hx("#e6ecf0"); img[y + 3, x:x + 5] = lo
    # 눈 — 길 가장자리에 쓸어 둔 눈과 돌 위의 눈발
    if snow: put(paved & ~beds & (dd > -11) & (n2 + dith * .25 + (dd + 11) * .03 > .78), shade(SNOW[2:], n2)); put(paved & (n2 > .74) & (fine > .5), shade(SNOW[1:], n2))
    # 북쪽 강 — 뒤로 숲, 앞으로 돌 둑과 난간
    top = 38 + np.round(np.sin(xx / 38) * 3 + np.sin(xx / 17) * 1.5)
    water = (yy >= top) & (yy < 66); WA = ramp("#5f8fa6", "#6d9db2", "#7eacbe", "#95bfcc", "#b4d5db") if not snow else ramp("#8fb0c6", "#a2c0d2", "#b5cfde", "#cadfe9", "#e0eef3")
    put(yy < top, shade(ramp("#33503f", "#3e5e47", "#4a6c4f") if not snow else ramp("#7f97ab", "#93aabc", "#a9bece"), .4 + .6 * (n2 - .5)))
    wv = .42 + .2 * np.sin(xx / 13 + n2 * 9) * np.sin(yy / 2.2 + n1 * 6) + .4 * (n1 - .45) - np.clip((top + 6 - yy) / 10, 0, .4); put(water, shade(WA, wv, .25)); put(water & (yy < top + 3), hx("#476f7c") if not snow else hx("#7594aa")); put(water & (np.sin(xx / 7 + yy * 1.9 + n2 * 14) > .985) & (yy % 3 == 0), hx("#d3e6ea"))
    ST = ramp("#6f655f", "#83786f", "#988c80", "#aea192"); put((yy >= 66) & (yy < 77), shade(ST, .75 - (yy - 66) * .05 + .2 * (noise(6, 8) - .5), .5)); put((yy >= 66) & (yy < 77) & (((yy - 66) % 5 == 0) | ((xx + ((yy - 66) // 5) * 6) % 13 == 0)), hx("#5d534f"))
    put((yy >= 77) & (yy < 82), shade(SLAB, .5 + .3 * (fine - .5))); put((yy >= 77) & (yy < 82) & (xx % 15 == 0), hx("#8a7d72")); put(yy == 82, LINE); put((yy > 82) & (yy < 86), (img * .84).astype(np.uint8))
    if snow: put((yy >= 75) & (yy < 79) & (fine + n2 * .4 > .45), hx("#f3f7fa"))
    img = calm(img, CALM["ground"]); im = Image.fromarray(img)
    # 다리 — 마을 문 뒤로 강을 건너는 돌다리
    dr = ImageDraw.Draw(im)
    for y in range(20, 84):
        dr.line((414, y, 486, y), fill=tuple(int(v) for v in SLAB[2 if (y // 8) % 2 else 3])); 
        if y % 8 == 0: dr.line((414, y, 486, y), fill=hx("#8a7d72"))
    for y in range(20, 84, 8):
        for x in range(418 + (y // 8 % 2) * 9, 486, 18): dr.line((x, y, x, y + 7), fill=hx("#8a7d72"))
    for x in (408, 484): dr.rectangle((x, 18, x + 7, 84), fill=hx("#aea192")); dr.rectangle((x, 18, x + 1, 84), fill=hx("#d6cab5")); dr.rectangle((x + 7, 18, x + 7, 84), fill=hx("#5d534f"))
    # 북쪽 숲 — 뒤에서부터 겹쳐 심는다
    trees = []
    for i in range(120):
        x, y = rng.randrange(-20, W + 20), rng.randrange(8, 44)
        if 392 < x < 508 or y > top[0, min(W - 1, max(0, x))] + 2: continue
        trees.append((y, x, rng.choice(["pine", "sapling", "sapling"])))
    for y, x, k in sorted(trees):
        s = (SNOWED if snow else ITEMS)[k][0]; ax, ay = ITEMS[k][1]; im.paste(s, (x - ax, y - ay), s)
    return im

BEDS = [(262, 264, 27, 10, ["#e3bcc4", "#f1e6cf", "#cf98a6"]), (730, 268, 32, 11, ["#e5d394", "#f1e6cf", "#d9b98c"]), (748, 366, 34, 11, ["#e3bcc4", "#e5d394", "#f1e6cf"]), (355, 482, 42, 15, ["#a9c4d6", "#f1e6cf", "#c3bde0"]), (555, 482, 42, 15, ["#e3bcc4", "#f1e6cf", "#e5d394"])]

# ── 선 물건 ──────────────────────────────────────────
OL = "#33272a"
WOOD, STONE, GOLD, IRON = ramp(*WOODC), ramp("#5a5152", "#746a66", "#8f8479", "#ab9f8e", "#c6baa5", "#dfd5c0"), ramp("#7c5c33", "#a67e45", "#cba35c", "#e6ca88"), ramp("#3b3a42", "#55545d", "#74737b", "#9a989c")
class Cv:
    """작은 도트 판 — 사각 · 둥근 덩이 · 점을 단계 색으로 찍는다."""
    def __init__(s, w, h, seed=1): s.w, s.h = w, h; s.a = np.zeros((h, w, 4), np.uint8); s.y, s.x = np.mgrid[0:h, 0:w]; s.n = np.random.default_rng(seed).random((h, w)); s.D = np.tile(pa.BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
    def fill(s, m, c, v=None, d=.45):
        if isinstance(c, str): s.a[m, :3] = hx(c)
        else: n = len(c); k = np.clip(np.floor(np.clip(v, 0, .999) * n + s.D * d * CALM["item"]), 0, n - 1).astype(int); s.a[m, :3] = c[k][m]
        s.a[m, 3] = 255; return s
    def box(s, x0, y0, x1, y1, c, v=.6, grad=.25, d=.45):       # 왼쪽 위가 밝은 상자(끝 칸 포함)
        m = (s.x >= x0) & (s.x <= x1) & (s.y >= y0) & (s.y <= y1)
        return s.fill(m, c) if isinstance(c, str) else s.fill(m, c, v + grad * (.5 - (s.x - x0) / max(1, x1 - x0)) + .06 * (s.n - .5), d)
    def ell(s, cx, cy, rx, ry, c, lift=0, d=.6, m2=None):
        u, v = (s.x + .5 - cx) / rx, (s.y + .5 - cy) / ry; q = u * u + v * v; m = q <= 1
        if m2 is not None: m &= m2
        return s.fill(m, c) if isinstance(c, str) else s.fill(m, c, .42 + lift + .5 * (-.45 * u - .7 * v + .55 * np.sqrt(np.clip(1 - q, 0, 1))) + .04 * (s.n - .5), d)
    def dot(s, c, *pts):
        for x, y in pts:
            if 0 <= x < s.w and 0 <= y < s.h: s.a[y, x] = hx(c) + (255,)
        return s
    def clear(s, m): s.a[m] = 0; return s
    def out(s, c=OL):
        o = s.a[..., 3] > 0; p = np.pad(o, 1); e = ~o & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]); s.a[e] = hx(c) + (255,); return s
    def im(s): return Image.fromarray(s.a)
def shadow(im, cx, cy, rx, ry):              # 발밑 그림자를 점묘로 깐다
    a = np.array(im); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; q = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2; m = (q <= 1) & (a[..., 3] == 0); a[m] = (34, 28, 34, 84); return Image.fromarray(a)
def capped(im, t=3):                         # 윗면에 눈을 얹는다
    a = np.array(im); leaf = a[..., 1].astype(int) > a[..., 0] + 12; lit = (a[..., 3] > 200) & leaf & (a[..., 1] > np.percentile(a[..., 1][leaf], 62) if leaf.any() else False)
    if t > 3: a[lit] = np.where((np.indices(lit.shape).sum(0) % 2 == 0)[..., None], (226, 233, 239, 255), (214, 224, 232, 255))[lit]   # 나무 — 볕 받는 잎에 눈이 앉는다
    o = a[..., 3] > 200; h, w = o.shape; r = np.random.default_rng(w * h).random(w); out = a.copy()
    for k in range(t):
        up = np.zeros_like(o); up[k + 1:] = o[:h - k - 1]; m = o & ~up; m &= (k < 2) | (np.convolve(r, [.34, .33, .33], "same") > .42)[None, :]
        out[m] = (228, 235, 241, 255) if k < t - 1 else (190, 205, 218, 255)
    return Image.fromarray(out)

def bake(path, h, colors, sat=.9):           # 이미 있는 그림을 같은 점 크기의 도트로 — 줄이고 · 색을 묶고 · 테두리를 두른다
    im = Image.open(path).convert("RGBA"); im = im.crop(im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()); w = round(im.width * h / im.height)
    p = np.array(im).astype(float); p[..., :3] *= p[..., 3:] / 255; f = Image.fromarray(p.astype(np.uint8)).resize((w, h), Image.BOX); a = np.array(f).astype(float); al = a[..., 3:]; a[..., :3] = np.where(al > 0, a[..., :3] * 255 / np.maximum(al, 1), 0)
    g = a[..., :3].mean(-1, keepdims=True); a[..., :3] = np.clip(g + (a[..., :3] - g) * sat, 0, 255); rgb = Image.fromarray(a[..., :3].astype(np.uint8)).quantize(colors, Image.MEDIANCUT, dither=0).convert("RGB")
    o = np.dstack([np.array(rgb), np.where(al[..., 0] > 118, 255, 0)]).astype(np.uint8); o[o[..., 3] == 0] = 0; c = Cv(w + 2, h + 2); c.a[1:-1, 1:-1] = o; return c.out().im()

GOODS = {}
def good(k):
    def deco(f): GOODS[k] = f; return f
    return deco
@good("weapon")
def _(c):
    for x in (27, 36, 74, 83): c.box(x, 45, x + 1, 58, IRON, .8); c.dot("#e9e6df", (x, 46), (x, 49)); c.box(x - 2, 58, x + 3, 58, GOLD, .6); c.box(x, 59, x + 1, 61, WOOD, .3)
    c.ell(55, 68, 6, 6, IRON, .1); c.ell(55, 68, 2, 2, GOLD, .2)
@good("forge")
def _(c):
    c.box(26, 55, 40, 58, IRON, .6); c.box(30, 59, 36, 61, IRON, .3); c.box(72, 51, 84, 61, STONE, .4); c.ell(78, 56, 4, 4, "#8c4a33"); c.ell(78, 57, 3, 2, "#e0985a"); c.dot("#f6d58c", (77, 57), (79, 58)); c.box(46, 66, 52, 69, IRON, .8); c.box(49, 70, 50, 75, WOOD, .5)
@good("skill")
def _(c):
    for x, t, col in ((25, 55, "#7f8fb4"), (30, 53, "#a78aa6"), (35, 56, "#7fa39a"), (74, 54, "#b08a72"), (79, 56, "#7f8fb4")): c.box(x, t, x + 4, 61, col); c.dot("#e6ca88", (x + 1, t + 2), (x + 2, t + 2), (x + 3, t + 2))
    c.ell(55, 69, 5, 5, "#8fa6cf"); c.dot("#eef4ff", (53, 67), (54, 66)); c.box(51, 74, 59, 75, GOLD, .5)
@good("potion")
def _(c):
    for x, col, hi in ((26, "#b9737c", "#e7b3b5"), (34, "#7a98bd", "#bcd2e6"), (73, "#84ab84", "#c4dcb9"), (81, "#a98abb", "#d8c3e2")): c.ell(x + 2, 58, 3.6, 3.6, col); c.box(x + 1, 52, x + 2, 54, "#d9d2c4"); c.dot("#8a6646", (x + 1, 51), (x + 2, 51)); c.dot(hi, (x, 57), (x + 1, 56))
    c.ell(55, 69, 6, 4, "#84ab84"); c.dot("#c4dcb9", (52, 68), (53, 67), (57, 69))
@good("scroll")
def _(c):
    for x, y in ((25, 57), (31, 57), (28, 53), (73, 57), (80, 56)): c.box(x, y, x + 6, y + 3, "#e8dcc0"); c.box(x + 3, y, x + 3, y + 3, "#b0656a"); c.dot("#b8a67f", (x, y + 3), (x + 6, y + 3))
    c.box(48, 65, 62, 72, "#e8dcc0"); [c.box(50, y, 59 - y % 3, y, "#a08c68") for y in (67, 69, 71)]
@good("junk")
def _(c):
    c.ell(29, 56, 5, 5, "#a98d68"); c.box(27, 50, 31, 51, "#7b5a42"); c.box(35, 54, 41, 61, WOOD, .6); c.ell(77, 57, 5, 4, "#8b9c9a"); c.box(80, 48, 81, 54, "#cba35c"); c.ell(55, 69, 4, 4, GOLD, .1); c.dot("#4a3b33", (55, 69), (55, 68), (56, 69))
@good("casino")
def _(c):
    for x, n, col in ((25, 4, "#b9737c"), (31, 6, "#e8dcc0"), (37, 3, "#7a98bd"), (76, 5, "#84ab84"), (82, 4, "#b9737c")):
        for i in range(n): c.box(x, 60 - i * 2, x + 4, 61 - i * 2, col); c.dot("#ffffff" if i % 2 else "#4a3b33", (x + 2, 60 - i * 2))
    c.box(49, 66, 55, 72, "#efe7d6"); c.dot("#4a3b33", (50, 67), (54, 67), (52, 69), (50, 71), (54, 71)); c.box(57, 68, 62, 73, "#efe7d6"); c.dot("#b0656a", (59, 70), (60, 71))
@good("onyx")
def _(c):
    c.box(24, 52, 40, 61, "#8fb0b4"); c.box(70, 52, 86, 61, "#8fb0b4")
    for x in (28, 36, 74, 82): c.box(x - 1, 55, x + 1, 59, "#2d2833"); c.dot("#a99cc0", (x - 1, 55)); c.dot("#e6ca88", (x, 60))
    c.dot("#d6e6e6", (25, 53), (26, 53), (71, 53), (72, 53)); c.ell(55, 69, 4, 5, "#2d2833"); c.dot("#a99cc0", (53, 67), (54, 66))

def stall(k, col):                           # 가판 110×90점, 발밑 (55, 75). 주인이 보이게 차양과 판매대 사이를 비운다
    c = Cv(110, 90, sum(map(ord, k))); hi, lo = col
    for x in (21, 85): c.box(x, 28, x + 3, 74, WOOD, .5); c.box(x - 1, 72, x + 4, 76, STONE, .5)
    c.box(21, 62, 88, 64, WOOD, .9, .15); c.box(21, 65, 88, 75, WOOD, .48, .1)
    for x in range(21, 89, 9): c.box(x, 65, x, 75, "#4a352a")
    c.box(21, 75, 88, 75, "#4a352a")
    GOODS[k](c)
    for i in range(8):                       # 줄무늬 차양 — 위는 밝고 끝은 물결
        x0 = 16 + i * 10; A, B = (hi, lo) if i % 2 == 0 else ("#efe5d2", "#d3c5ad")
        for y in range(18, 35):
            s = (35 - y) // 5; l, r = x0, x0 + 9; l, r = (l + (s if i == 0 else 0), r - (s if i == 7 else 0)); c.box(l, y, r, y, A if y < 30 else B)
        c.ell(x0 + 5, 35, 5, 4, B, m2=c.y >= 34)
    c.box(19, 16, 92, 18, WOOD, .8, .1); c.box(16, 30, 95, 30, "#4a352a"); c.dot("#e6ca88", (19, 15), (92, 15), (19, 14), (92, 14))
    return shadow(c.out().im(), 55, 76, 43, 7)
SHOP = dict(weapon=("#b0766a", "#8e5a52"), forge=("#a3836a", "#806450"), skill=("#8795bd", "#68759a"), potion=("#86ab90", "#678a73"), scroll=("#9aa884", "#7a8867"), junk=("#b59d76", "#927c59"), casino=("#b57f88", "#92616b"), onyx=("#6c6480", "#4f4862"))

def lamp(lit):
    c = Cv(28, 64, 3); c.box(13, 20, 15, 57, IRON, .55, .5); c.box(9, 57, 19, 60, STONE, .55); c.box(11, 54, 17, 56, IRON, .5); c.box(8, 24, 20, 24, IRON, .5)
    c.box(9, 8, 19, 20, IRON, .4); c.box(11, 10, 17, 18, "#ffe6a8" if lit else "#d9d6c2"); c.box(13, 12, 15, 17, "#fff6d8" if lit else "#eceadb"); c.box(14, 10, 14, 18, "#8a7a5c"); c.box(8, 6, 20, 7, IRON, .5); c.box(11, 4, 17, 5, IRON, .7); c.box(13, 2, 15, 3, GOLD, .6)
    return shadow(c.out().im(), 14, 60, 10, 3)
def bench():
    c = Cv(48, 26, 4); c.box(3, 4, 44, 7, WOOD, .8, .2); c.box(3, 9, 44, 11, WOOD, .6, .2); c.box(2, 14, 45, 18, WOOD, .72, .2); c.box(2, 18, 45, 18, "#5b4031")
    for x in (5, 40): c.box(x, 4, x + 2, 23, IRON, .5)
    return shadow(c.out().im(), 24, 23, 22, 3)
def planter(cols, w=30):
    c = Cv(w + 6, 30, 5); r = random.Random(w)
    for i in range(w // 4): c.ell(5 + i * 4, 13 - (i % 3) * 2, 5, 5, ramp("#4f6d47", "#63835a", "#7c9c6b", "#98b67b"))
    for i in range(w // 2):
        x, y = r.randrange(4, w + 1), r.randrange(4, 17); q = r.choice(cols); c.dot(q, (x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)); c.dot("#fff3d8", (x, y))
    c.box(3, 18, w + 2, 25, WOOD, .6, .2); c.box(3, 18, w + 2, 19, WOOD, .9, .1); [c.box(x, 20, x, 25, "#4a352a") for x in range(11, w, 8)]
    return shadow(c.out().im(), (w + 6) / 2, 26, w / 2 + 2, 3)
def crate():
    c = Cv(38, 36, 6); c.box(3, 14, 20, 31, WOOD, .6); c.box(3, 14, 20, 16, WOOD, .9); c.box(3, 29, 20, 31, WOOD, .35); [c.dot("#4a352a", (5 + i, 17 + i * 11 // 15), (18 - i, 17 + i * 11 // 15)) for i in range(14)]
    c.box(22, 20, 34, 31, WOOD, .5); c.box(22, 20, 34, 21, WOOD, .85); c.box(7, 4, 17, 13, WOOD, .55); c.box(7, 4, 17, 5, WOOD, .9); return shadow(c.out().im(), 19, 32, 18, 3)
def barrel():
    c = Cv(26, 32, 7); c.ell(13, 17, 10, 13, WOOD, .1); c.box(3, 9, 22, 10, IRON, .6, .5); c.box(3, 22, 22, 23, IRON, .6, .5); c.clear(c.y < 5); c.ell(13, 6, 8, 2.6, ramp("#7a98bd", "#9db8d0")); return shadow(c.out().im(), 13, 29, 11, 3)
def banner(hi, lo):
    c = Cv(30, 66, 8); c.box(6, 3, 8, 60, WOOD, .55, .4); c.ell(7.5, 3, 2.5, 2.5, GOLD, .2); c.box(4, 59, 10, 62, STONE, .5); c.box(6, 8, 25, 9, WOOD, .7)
    for y in range(10, 40):
        c.box(10, y, 24, y, hi); c.box(22, y, 24, y, lo)
    c.clear((c.y > 32) & (c.x >= 10) & (np.abs(c.x - 17) < (c.y - 32) * .9)); c.box(10, 10, 24, 11, "#e6d9bd"); c.ell(17, 21, 4, 4, "#e6d9bd"); c.ell(17, 21, 2, 2, hi); return shadow(c.out().im(), 8, 62, 7, 2.4)
def pine():
    c = Cv(52, 78, 9); c.box(23, 60, 28, 72, WOOD, .45, .5); R = ramp("#2f4d43", "#3d5f4e", "#4f755b", "#658b69", "#82a57c")
    for i, (y0, y1, w) in enumerate(((42, 66, 23), (30, 52, 19), (17, 38, 15), (4, 24, 10))):
        t = (c.y - y0) / (y1 - y0); hw = w * t + np.sin(c.x * 1.3 + i) * 1.2; m = (c.y >= y0) & (c.y <= y1 - 2 * np.abs(np.sin(c.x * .7 + i))) & (np.abs(c.x + .5 - 26) < hw); c.fill(m, R, .75 - .55 * t - .012 * (c.x - 26) + .25 * (c.n - .5) + .12 * np.sin(c.x * .9 + c.y * .6))
    return shadow(c.out("#24352f").im(), 26, 72, 17, 4)
def bush(seed=1, berry=None):
    c = Cv(40, 28, seed); R = ramp("#4a6846", "#5d7d52", "#749463", "#92b078")
    for x, y, r in ((11, 17, 9), (28, 17, 9), (20, 12, 10), (20, 19, 10)): c.ell(x, y, r, r * .8, R, .02)
    if berry: r = random.Random(seed); [c.dot(berry, (x, y), (x + 1, y)) for x, y in ((r.randrange(6, 33), r.randrange(6, 22)) for _ in range(11))]
    return shadow(c.out("#33472f").im(), 20, 24, 17, 3)
def sapling():                               # 뒤 숲을 채우는 작은 나무
    c = Cv(40, 48, 10); R = ramp("#41603f", "#54764a", "#6a8d58", "#85a66b", "#9fbd80"); c.box(18, 32, 21, 42, WOOD, .45, .5)
    for x, y, r in ((12, 24, 10), (28, 24, 10), (20, 29, 10), (20, 14, 12)): c.ell(x, y, r, r * .88, R, .02)
    return shadow(c.out("#2c3f2b").im(), 20, 42, 13, 3)
def arch(k, inner, glow, w=72, h=96):        # 돌 아치 문 — 안쪽은 네 장으로 도는 소용돌이
    fr = []
    for f in range(CALM["spin"]):
        c = Cv(w + 8, h + 8, 11); cx = (w + 8) / 2; r = w / 2; top = r + 3
        ang = np.arctan2(c.y - top, c.x + .5 - cx); q = np.hypot(c.x + .5 - cx, c.y - top); up = c.y < top; body = np.where(up, q < r, np.abs(c.x + .5 - cx) < r) & (c.y < h + 2); ins = np.where(up, q < r - 12, np.abs(c.x + .5 - cx) < r - 12) & (c.y < h + 2)
        blk = np.where(up, np.floor((ang + math.pi) * 9 / math.pi), (c.y - top) // 11); joint = np.where(up, ((ang + math.pi) * 9 / math.pi) % 1 < .09, (c.y - top) % 11 == 0)
        c.fill(body, STONE, .55 + .12 * (blk % 2) - .012 * (c.x - cx) + .16 * (c.n - .5)); c.fill(body & joint, "#5a5152"); c.fill(body & ~ins & np.where(up, q < r - 9.5, np.abs(c.x + .5 - cx) < r - 9.5), "#5a5152")
        my = h * .56; u, v = (c.x + .5 - cx) / (r - 12), (c.y - my) / (h * .46); qq = np.hypot(u, v); sw = np.sin(np.arctan2(v, u) * 2 + qq * 8 - f / CALM["spin"] * 2 * math.pi)
        c.fill(ins, ramp(*inner), .25 + .16 * sw + .4 * (1 - qq)); c.fill(ins & (sw > .93) & (qq < .95), glow)
        c.box(cx - 5, 1, cx + 4, 15, STONE, .75); c.ell(cx, 8, 3, 3, glow)
        for s in (-1, 1): X = cx + s * (r - 5.5); c.box(X - 9, h - 4, X + 8, h + 4, STONE, .6); c.box(X - 9, h - 4, X + 8, h - 3, STONE, .95); c.box(X - 8, top - 2, X + 7, top + 3, STONE, .8)
        fr.append(c.out().im())
    return fr
def post_gate(inner, glow, beam):            # 나무 문(사냥문 · 훈련장) — 굵은 기둥과 들보
    fr = []
    for f in range(CALM["spin"]):
        c = Cv(76, 84, 12); cx = 38; ins = (c.x >= 16) & (c.x <= 59) & (c.y >= 20) & (c.y <= 78); u, v = (c.x - cx) / 22, (c.y - 50) / 32; q = np.hypot(u, v); sw = np.sin(np.arctan2(v, u) * 2 + q * 7 - f / CALM["spin"] * 2 * math.pi)
        c.fill(ins, ramp(*inner), .3 + .15 * sw + .35 * (1 - q)); c.fill(ins & (sw > .94) & (q < 1), glow)
        for x in (8, 60): c.box(x, 16, x + 7, 78, WOOD, .55, .5); c.box(x - 2, 72, x + 9, 80, STONE, .6); c.box(x - 1, 34, x + 8, 36, IRON, .6); c.box(x - 1, 58, x + 8, 60, IRON, .6)
        c.box(2, 10, 73, 17, WOOD, .7, .2); c.box(2, 10, 73, 11, WOOD, .95, .05); c.box(2, 17, 73, 17, "#3a2a24"); c.box(6, 4, 69, 8, beam[0]); c.box(6, 7, 69, 8, beam[1]); [c.dot("#e6ca88", (x, 6), (x + 1, 6)) for x in range(12, 68, 9)]
        fr.append(c.out().im())
    return fr
def portal():                                # 월드보스 성역 — 둥근 돌고리와 양옆 선돌
    fr = []
    for f in range(CALM["spin"]):
        c = Cv(92, 108, 13); cx, cy = 46, 52; u, v = (c.x + .5 - cx), (c.y + .5 - cy) * .74; q = np.hypot(u, v); an = np.arctan2(v, u); c.fill(q < 37, STONE, .55 + .1 * (np.floor((an + math.pi) * 7 / math.pi) % 2) - .008 * u - .008 * v + .14 * (c.n - .5)); c.fill((q < 37) & (((an + math.pi) * 7 / math.pi) % 1 < .08), "#5a5152"); c.fill((q < 29) & (q >= 27), "#a67e45")
        sw = np.sin(an * 3 + q * .32 - f / CALM["spin"] * 2 * math.pi); c.fill(q < 27, ramp("#1d3340", "#28485a", "#3b6678", "#5e8f9c", "#96bfc2"), .28 + .17 * sw + .38 * (1 - q / 27)); c.fill((q < 26) & (sw > .95), "#9fc4c6")
        for x in (3, 76): c.box(x, 42, x + 12, 101, STONE, .55, .35); c.box(x, 42, x + 12, 44, STONE, .95); [c.dot("#96bfc2", (x + 4, y), (x + 5, y + 1), (x + 6, y + 2), (x + 7, y + 2), (x + 8, y + 1)) for y in (52, 64, 76)]; c.box(x - 1, 98, x + 13, 103, STONE, .45)
        c.box(20, 97, 71, 103, STONE, .6); c.box(20, 97, 71, 98, STONE, .95); fr.append(shadow(c.out().im(), 46, 103, 44, 5))
    return fr
def dungeon():                               # 던전 — 계단 구덩이(땅)와 부서진 돌 아치(서 있는 것)
    pit = Cv(94, 52, 14); pit.box(0, 0, 93, 51, STONE, .5, .1); [pit.box(x, 0, x, 51, "#5a5152") for x in range(0, 94, 13)]; pit.box(9, 4, 84, 47, "#1b1622")
    for i in range(6): y = 4 + i * 7; pit.box(10 + i * 2, y, 83 - i * 2, y + 2, STONE, .78 - i * .12, .1); pit.box(10 + i * 2, y + 3, 83 - i * 2, y + 6, STONE, .42 - i * .07, .1)
    pit.fill((pit.y > 30) & (pit.y < 48) & (pit.x > 20) & (pit.x < 73) & (pit.D + .47 < (pit.y - 30) / 26), "#7c67a3"); pit.out()
    c = Cv(112, 118, 15); cx, top, r = 56, 52, 46; ang = np.arctan2(c.y - top, c.x + .5 - cx); q = np.hypot(c.x + .5 - cx, c.y - top); t = (ang + math.pi) * 10 / math.pi; m = (c.y < top) & (q < r + 5) & (q > r - 7)
    c.fill(m, STONE, .5 + .14 * (np.floor(t) % 2) - .006 * (c.x - cx) + .16 * (c.n - .5)); c.fill(m & (t % 1 < .1), "#5a5152")
    for s in (-1, 1):
        x = cx + s * 46; c.box(x - 8, top, x + 7, 106, STONE, .55, .35); [c.box(x - 8, y, x + 7, y, "#5a5152") for y in range(top, 106, 12)]; c.box(x - 10, top - 3, x + 9, top + 3, STONE, .8); c.box(x - 10, 104, x + 9, 112, STONE, .6); c.box(x - 10, 104, x + 9, 105, STONE, .95)
        fx = int(x - s * 11); c.box(fx - 2, 74, fx + 1, 79, IRON, .5)
    c.box(50, 0, 61, 14, STONE, .8); c.dot("#c9a8f0", *[(56, y) for y in range(3, 12)], (54, 6), (55, 7), (57, 7), (58, 6)); r_ = random.Random(3)
    for _ in range(26):
        x, y = r_.randrange(6, 106), r_.randrange(2, 60)
        if c.a[y, x, 3]: [c.dot(k, (x + i, y + j)) for i, j, k in ((0, 0, "#6d8d5a"), (1, 0, "#7f9e67"), (0, 1, "#5c7c4e"), (1, 1, "#5c7c4e"), (0, 2, "#4d6b44")) if y + j < 118 and x + i < 112 and c.a[y + j, x + i, 3]]
    return pit.im(), c.out().im()
def board(kind):
    c = Cv(76, 70, 16); w = 30 if kind == "honor" else 33; cx = 38
    for s in (-1, 1): c.box(cx + s * 24 - 2, 30, cx + s * 24 + 2, 63, WOOD, .5, .4); c.box(cx + s * 24 - 4, 61, cx + s * 24 + 4, 65, STONE, .5)
    c.box(cx - w, 14, cx + w - 1, 46, WOOD, .6, .15); c.box(cx - w, 44, cx + w - 1, 46, WOOD, .3)
    if kind == "honor": c.box(cx - w + 4, 18, cx + w - 5, 42, "#eadcba"); c.box(cx - w + 4, 18, cx + w - 5, 19, "#f6ecd2"); [c.box(cx - 18, y, cx + 17, y, "#c2ae86") for y in (33, 37)]; c.box(cx - w - 2, 11, cx + w + 1, 14, GOLD, .6); c.ell(cx, 8, 6, 6, GOLD, .1); c.dot("#fff3d0", (cx - 2, 6), (cx - 1, 5))
    else:
        c.box(cx - w - 3, 9, cx + w + 2, 14, "#a5706a"); c.box(cx - w - 3, 13, cx + w + 2, 14, "#835350")
        for x, y, col in ((9, 18, "#efe2c4"), (24, 20, "#ddd0e4"), (39, 17, "#d6e3cf"), (54, 20, "#ecd3c6"), (14, 32, "#d3dfe6"), (31, 33, "#efe2c4"), (48, 32, "#ead9b4")): c.box(x, y, x + 11, y + 9, col); c.box(x + 2, y + 4, x + 8, y + 4, "#a2937a"); c.box(x + 2, y + 6, x + 6, y + 6, "#a2937a"); c.dot("#a5564f", (x + 5, y), (x + 6, y), (x + 5, y + 1))
    return shadow(c.out().im(), cx, 65, 33, 4)
def fountain():                              # PixelLab 분수 — 물빛 점만 네 장으로 일렁이게
    b = Image.open(SRC / "fountain-src.png").convert("RGBA"); a = np.array(b); r, g, bl = (a[..., i].astype(int) for i in range(3)); wet = (a[..., 3] > 0) & (g > r + 18)
    f_ = a[..., :3].astype(float); m_ = f_.mean(-1, keepdims=True); stone = np.clip((m_ + (f_ - m_) * .5) * (1.02, 1, .98) + 8, 0, 255); water = np.clip((m_ + (f_ - m_) * .45) * (.84, .97, 1.06), 0, 255); a[..., :3] = np.where(wet[..., None], water, stone).astype(np.uint8); a[a[..., 3] == 0] = 0   # 쨍한 물빛 · 주황 돌을 바닥 빛깔에 맞춰 낮춘다
    ys, xs = np.mgrid[0:128, 0:128]; fr = []
    for f in range(4):
        q = a.copy(); s = np.sin(xs * .55 + np.sin(ys * .7) * 2 + f * math.pi / 2); q[wet & (s > .82)] = (226, 242, 238, 255); m = wet & (s < -.86); q[m, :3] = (q[m, :3] * .88).astype(np.uint8); fr.append(shadow(Image.fromarray(q), 64, 102, 52, 20))
    return fr

ITEMS = {}                                   # 이름 → (그림 또는 그림 넷, 발밑 점)
def add(k, im, foot): ITEMS[k] = (im, foot)
for k, col in SHOP.items(): add(f"stall-{k}", stall(k, col), (55, 75))
add("fountain", fountain(), (64, 96)); oak = Image.open(SRC / "tree-src.png").convert("RGBA")
o_ = np.array(oak).astype(float); g_ = o_[..., :3].mean(-1, keepdims=True); o_[..., :3] = np.clip((g_ + (o_[..., :3] - g_) * .62) * .8 + 24, 0, 255); o_[o_[..., 3] == 0] = 0; oak = Image.fromarray(o_.astype(np.uint8))   # 형광빛 잎을 둘레 풀빛에 맞춘다
add("oak", shadow(oak, 40, oak.getbbox()[3] - 4, 24, 5), (40, oak.getbbox()[3] - 5))
warm = np.array(oak).astype(float); g = warm[..., 1] > warm[..., 0]; warm[g] *= (.9, .93, 1.02, 1); add("oak2", Image.fromarray(np.clip(warm, 0, 255).astype(np.uint8)), (40, oak.getbbox()[3] - 5))
add("pine", pine(), (26, 71)); add("sapling", sapling(), (20, 41)); add("bush", bush(1), (20, 23)); add("bush2", bush(4, "#e3bcc4"), (20, 23))
add("lamp", lamp(0), (14, 59)); add("lamp-on", lamp(1), (14, 59)); add("bench", bench(), (24, 22)); add("planter", planter(["#e3bcc4", "#f1e6cf", "#cf98a6"]), (18, 25)); add("planter2", planter(["#c3bde0", "#f1e6cf", "#e5d394"], 22), (14, 25)); add("crate", crate(), (19, 31)); add("barrel", barrel(), (13, 28))
for i, (hi, lo) in enumerate((("#8795bd", "#68759a"), ("#86ab90", "#678a73"), ("#c8ab72", "#a5884f"), ("#9a86ab", "#77658a"))): add(f"flag{i}", banner(hi, lo), (8, 61))
add("guild", arch("guild", ("#2a2340", "#3b3156", "#56487a", "#7d6ca3"), "#a892c4"), (40, 97)); add("field", post_gate(("#3c5c70", "#54809a", "#7aa6bb", "#aacdd6"), "#b9d6dc", ("#86ab90", "#678a73")), (38, 78)); add("train", post_gate(("#4a4a6a", "#656a92", "#8a92b6", "#b6bfd6"), "#bcc4da", ("#b0766a", "#8e5a52")), (38, 78))
add("boss", portal(), (46, 101)); pit, dg = dungeon(); add("dg-pit", pit, (47, 6)); add("dg-arch", dg, (56, 110)); add("honor", board("honor"), (38, 64)); add("market", board("market"), (38, 64))
add("deep", bake(RPG / "deep-door.webp", 92, 40), None); add("abyss", bake(RPG / "abyss/abyss-gate.webp", 100, 32), None); add("village", bake(RPG / "village/gate.webp", 84, 40), None); add("xtree", bake(RPG / "plaza-christmas-tree.webp", 176, 44, .82), None)
for k, (im, f) in list(ITEMS.items()):
    if f is None: ITEMS[k] = (im, (im.width // 2, im.height - 4))
NOSNOW = {"dg-pit", "xtree"}
SNOWED = {k: ([capped(i) for i in im] if isinstance(im, list) else im if k in NOSNOW else capped(im, 4 if k in ("oak", "oak2", "pine", "sapling") else 3), f) for k, (im, f) in ITEMS.items()}

def atlas(items):
    AW = 1024; x = y = rowh = 0; spots = {}
    for k in sorted(items, key=lambda k: -(items[k][0][0] if isinstance(items[k][0], list) else items[k][0]).height):
        im, foot = items[k]; fr = im if isinstance(im, list) else [im]; w, h = fr[0].size
        if x + w * len(fr) > AW: x, y, rowh = 0, y + rowh, 0
        spots[k] = [x, y, w, h, *foot, len(fr)]; x += w * len(fr); rowh = max(rowh, h)
    sheet = Image.new("RGBA", (AW, y + rowh))
    for k, (x, y_, w, h, *_r) in spots.items():
        im = items[k][0]
        for i, f in enumerate(im if isinstance(im, list) else [im]): sheet.paste(f, (x + w * i, y_))
    return sheet, spots
if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for n, it in (("atlas", ITEMS), ("atlas-snow", SNOWED)): s, spots = atlas(it); s.save(OUT / f"{n}.webp", lossless=True, quality=100, method=6)
    for n, v in (("ground", 0), ("ground-snow", 1)): ground(v).quantize(200, dither=0).convert("RGB").save(OUT / f"{n}.webp", lossless=True, quality=100, method=6)
    rows = ",\n".join(f'  "{k}": {json.dumps(v)}' for k, v in spots.items())
    (ROOT / "src/game/plazaPixelSheet.js").write_text(f"/* 도트 광장 시트 자리표 — tools/pixel-plaza.py 가 쓴다. 손으로 고치지 않는다.\n   이름: [x, y, 너비, 높이, 발밑 x, 발밑 y, 장 수](점). 여러 장은 오른쪽으로 잇는다 */\nexport const PIXEL_SHEET = {{\n{rows},\n}};\n", encoding="utf-8")
    print({p.name: p.stat().st_size for p in OUT.iterdir()})
