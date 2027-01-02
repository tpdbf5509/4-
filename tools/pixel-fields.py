#!/usr/bin/env python3
"""도트 사냥터 바닥과 나무를 코드로 그려 public/assets/game/rpg/field-px/ 에 쓴다(1월 2일 사용자 「사냥터도 도트로 바꿔보자」).
맵 크기 · 문 자리(src/game/rpg.js MAPS)를 읽어 길을 그리므로 문을 옮기면 다시 돌린다.
  python3 tools/pixel-fields.py            # 모두   · python3 tools/pixel-fields.py wolf 처럼 한 곳만
나오는 것: <맵>.webp 바닥 · trees.webp 나무 시트(칸 CELL, 줄 = 맵 차례 · 칸 = 바늘잎 2 · 둥근 잎 2). 한 점 = 게임 땅 2px.
도트 광장(tools/pixel-plaza.py)의 도구와 눈이 편한 설정(CALM)을 함께 쓴다."""
import importlib.util, json, math, random, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/assets/game/rpg/field-px"
spec = importlib.util.spec_from_file_location("pl", ROOT / "tools/pixel-plaza.py"); pl = importlib.util.module_from_spec(spec); spec.loader.exec_module(pl)
pa, Cv, hx, ramp, SQ = pl.pa, pl.Cv, pl.hx, pl.ramp, pl.SQ
CELL, FOOT = (64, 72), (32, 66)
MIX = .42                                    # 바닥 잔무늬 대비 몫 — 올리면 선명하고 낮추면 부드럽다
IDS = ["field", "wolf", "boar", "gorilla", "goblin"]
MAPS = json.loads(subprocess.run(["node", "--input-type=module", "-e",
    f"import {{MAPS}} from '{ROOT}/src/game/rpg.js';console.log(JSON.stringify(Object.fromEntries({json.dumps(IDS)}.map(k=>[k,{{w:MAPS[k].w,h:MAPS[k].h,top:MAPS[k].top,g:MAPS[k].gates.map(q=>[q.x,q.y])}}]))))"],
    capture_output=True, text=True, check=True).stdout)
# 맵마다 빛깔 — g 풀 · d 흙길 · leaf 둥근 나무 · pine 바늘잎 · ol 나무 테두리 · back 뒤 숲
LOOK = {
  "field": dict(g=ramp("#678955", "#71935c", "#7c9d65", "#88a76f", "#95b17b"), d=ramp("#a18c69", "#ae9a76", "#baa784", "#c6b492"),
    leaf=ramp("#4a6e48", "#5d8352", "#749a60", "#8fb174", "#a9c68b"), pine=ramp("#3a5c4d", "#486d58", "#5a8064", "#719574", "#8cab87"), ol="#2c4236", back="#3f5f47"),
  "wolf": dict(g=ramp("#4b6c5b", "#547664", "#5f806c", "#6a8a75", "#779580"), d=ramp("#7d7463", "#8a806d", "#968c78", "#a29884"),
    leaf=ramp("#3a5a4f", "#476b5b", "#587d68", "#6e9178", "#88a78c"), pine=ramp("#2b4749", "#365755", "#456962", "#597d72", "#749585"), ol="#20343a", back="#2d4749"),
  "boar": dict(g=ramp("#87845a", "#918e62", "#9b986b", "#a5a276", "#b0ad83"), d=ramp("#a5835f", "#b1906b", "#bc9c78", "#c7a986"),
    leaf=ramp("#77643c", "#8d7746", "#a48d55", "#baa46a", "#cebb85"), pine=ramp("#525c41", "#626d4b", "#748058", "#8a956b", "#a2ab82"), ol="#463a2c", back="#5f5a3e"),
  "gorilla": dict(g=ramp("#477255", "#507c5b", "#5b8763", "#67926c", "#759d78"), d=ramp("#80704f", "#8e7d5b", "#9a8a68", "#a69776"),
    leaf=ramp("#2b5a47", "#366c50", "#47805b", "#5e966b", "#7bad80"), pine=ramp("#2c5049", "#386153", "#48735f", "#5e886f", "#7a9f86"), ol="#1d3a35", back="#264b41"),
  "goblin": dict(g=ramp("#62714f", "#6b7a56", "#75845e", "#808e68", "#8c9975"), d=ramp("#786a55", "#857661", "#91826d", "#9d8f7a"),
    leaf=ramp("#4b5740", "#5b684a", "#6d7a56", "#838f68", "#9ba57f"), pine=ramp("#3e4d45", "#4b5b4e", "#5b6c5a", "#70806b", "#8a9881"), ol="#2f3833", back="#3f4b3e"),
}
WATER = ramp("#5d7a72", "#67857b", "#729085", "#809c90")
BARK, ROCK = ramp("#4a3830", "#63493a", "#7f6049", "#9b7a5c"), ramp("#6b6a6c", "#7f7d7c", "#95918c", "#aba69d", "#c0bab0")

# ── 나무 ─────────────────────────────────────────────
def leafy(R, ol, seed, droop=0):
    r = random.Random(seed); c = Cv(*CELL, seed); cx, fy = FOOT
    c.box(cx - 3, 42, cx + 3, fy, BARK, .5, .55); c.box(cx - 5, fy - 2, cx + 5, fy, BARK, .4, .4)
    c.box(cx - 9, 42, cx - 7, 48, BARK, .4); c.box(cx + 6, 40, cx + 8, 47, BARK, .3)
    blobs = [(cx - 13, 36, 12), (cx + 13, 35, 12), (cx, 40, 12), (cx - 9, 23, 13), (cx + 10, 22, 12), (cx, 15, 12), (cx - 2, 29, 13)]
    for x, y, q in blobs:
        x += r.randint(-2, 2); y += r.randint(-1, 2); c.ell(x, y + 1, q, q * .84, R[:2], -.3); c.ell(x, y, q - .6, q * .8, R, .0)
        for _ in range(7):                   # 잎 뭉치 — 볕 쪽은 밝은 점 셋, 그늘 쪽은 어두운 점 셋
            a, t = r.random() * 6.28, r.random() * .68; px, py = round(x + math.cos(a) * q * t), round(y + math.sin(a) * q * t * .8); k = tuple(R[4 if py < y - 2 else 1 if py > y + 3 else 3])
            c.dot("#%02x%02x%02x" % tuple(int(v) for v in k), (px, py), (px + 1, py), (px + 2, py + 1))
    if droop:                                # 늪 · 밀림 — 늘어진 덩굴
        for _ in range(droop):
            x = cx + r.randint(-20, 20); y0 = 40 + r.randint(0, 3)
            if c.a[min(CELL[1] - 1, y0), x, 3]: [c.dot("#%02x%02x%02x" % tuple(int(v) for v in R[1 + (y % 3 == 0)]), (x, y)) for y in range(y0, y0 + r.randint(6, 14))]
    return pl.shadow(c.out(ol).im(), cx, fy, 19, 4)

def pine(R, ol, seed):
    c = Cv(*CELL, seed); cx, fy = FOOT; c.box(cx - 3, 54, cx + 2, fy, BARK, .5, .5); s = seed * 1.7
    for i, (y0, y1, w) in enumerate(((36, 60, 21), (25, 47, 18), (14, 34, 14), (3, 22, 10))):
        t = (c.y - y0) / (y1 - y0); m = (c.y >= y0) & (c.y <= y1 - 2.4 * np.abs(np.sin(c.x * .62 + i + s))) & (np.abs(c.x + .5 - cx) < w * t + np.sin(c.x * 1.3 + i + s) * 1.3)
        c.fill(m, R, .8 - .6 * t - .012 * (c.x - cx) + .1 * np.sin(c.x * .9 + c.y * .6 + s) + .12 * (c.n - .5))
    return pl.shadow(c.out(ol).im(), cx, fy, 16, 4)

def dead(ol, seed):                          # 고블린 늪의 마른 나무
    c = Cv(*CELL, seed); cx, fy = FOOT; R = ramp("#5a5046", "#70645a", "#877a6c", "#a09282"); k = 1 if seed % 2 else -1
    def seg(x0, y0, x1, y1, w0, w1):
        t = np.clip(((c.x - x0) * (x1 - x0) + (c.y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1); dx = c.x - x0 - (x1 - x0) * t; w = w0 + (w1 - w0) * t
        c.fill(np.hypot(dx, c.y - y0 - (y1 - y0) * t) <= w, R, .55 - .16 * dx)
    for a in ((0, 66, -1, 40, 4.6, 3.4), (-1, 42, 5, 14, 3.4, 1), (-1, 42, -14, 26, 2.6, 1), (-14, 26, -17, 14, 1.3, .6), (-9, 32, -20, 32, 1.4, .6), (2, 30, 15, 20, 2, .8), (15, 20, 17, 10, .9, .6), (9, 25, 20, 27, 1.2, .6)):
        seg(cx + a[0] * k, a[1], cx + a[2] * k, a[3], a[4], a[5])
    c.box(cx - 7, fy - 2, cx + 7, fy, R, .35); [c.dot("#8fa06a", (cx - 3 + i, 46 + (i * 5) % 9)) for i in range(6)]
    return pl.shadow(c.out(ol).im(), cx, fy, 15, 4)

def trees(k):
    L = LOOK[k]; s = IDS.index(k) * 10
    far = [dead(L["ol"], 1), dead(L["ol"], 2)] if k == "goblin" else [pine(L["pine"], L["ol"], s + 1), pine(L["pine"], L["ol"], s + 2)]
    n = {"gorilla": 9, "goblin": 7}.get(k, 0)
    return far + [leafy(L["leaf"], L["ol"], s + 3, n), leafy(L["leaf"], L["ol"], s + 4, n)]

# ── 바닥에 붙는 작은 것 ────────────────────────────────
def bush(R, ol, seed):
    c = Cv(34, 24, seed)
    for x, y, r in ((9, 15, 8), (24, 15, 8), (17, 10, 9), (17, 16, 9)): c.ell(x, y, r, r * .8, R, .02)
    return pl.shadow(c.out(ol).im(), 17, 21, 15, 3)
def rock(seed, moss=None):
    r = random.Random(seed); c = Cv(28, 20, seed); w = r.randint(8, 11); c.ell(13, 12, w, 6.5, ROCK, .05); c.ell(13 + r.choice((-5, 5)), 14, 6, 4.5, ROCK, -.02)
    if moss is not None: c.ell(12, 7.5, w * .7, 2.8, moss[1:4], .1)
    return pl.shadow(c.out("#4b4a4f").im(), 14, 17, 12, 2.6)
def stump(log=0):
    c = Cv(34, 20, 3)
    if log: c.box(5, 8, 28, 15, BARK, .7, .1); c.ell(28, 11.5, 3.4, 4.4, ramp("#a5835c", "#bd9b72", "#d2b38a"), .1); c.box(8, 10, 22, 10, "#63493a")
    else: c.box(10, 8, 23, 16, BARK, .55, .5); c.ell(17, 8, 7.4, 3.6, ramp("#a5835c", "#bd9b72", "#d2b38a"), .15); c.ell(17, 8, 3.4, 1.5, "#a5835c")
    return pl.shadow(c.out("#3a2d28").im(), 17, 16, 14, 2.6)
def fern(R, ol):
    c = Cv(30, 22, 2)
    for a in (-1.25, -.8, -.35, .35, .8, 1.25):
        for t in range(13): x = 15 + math.sin(a) * t; y = 19 - math.cos(a) * t * 1.15 + (t * .16) ** 2 * abs(a) * 1.7; [c.dot("#%02x%02x%02x" % tuple(int(v) for v in R[3 if t > 7 else 2]), (round(x) + q, round(y))) for q in (0, 1)]; t % 3 == 1 and [c.dot("#%02x%02x%02x" % tuple(int(v) for v in R[1]), (round(x) + q, round(y) + 1)) for q in (-1, 2)]
    return c.out(ol).im()
def shroom(cap):
    c = Cv(20, 16, 4)
    for x, y, r in ((7, 8, 5), (14, 11, 3.6)): c.box(x - 1, y, x + 1, y + 4, ramp("#b9ab95", "#d6cab2", "#e8dfca"), .6); c.ell(x, y, r, r * .62, cap, .12); c.dot("#ece2cf", (x - 2, y - 1), (x + 1, y - 1))
    return c.out("#4a3a36").im()
def reeds(R):
    c = Cv(22, 26, 5); r = random.Random(5)
    for x in range(4, 19, 3):
        h = r.randint(12, 21); [c.dot("#%02x%02x%02x" % tuple(int(v) for v in R[2 + (x % 2)]), (x + (1 if y < 24 - h * .6 else 0), y)) for y in range(24 - h, 24)]
        if x % 2: c.box(x + 1, 24 - h, x + 2, 28 - h, "#7c5f48")
    return c.im()

def ground(k):
    M, L = MAPS[k], LOOK[k]; W, H, TOP = M["w"] // 2, M["h"] // 2, M["top"] // 2; G = L["g"]; s = 300 + IDS.index(k) * 17; rng = random.Random(s)
    pa.W, pa.H = W, H; pa.yy, pa.xx = np.mgrid[0:H, 0:W]; pa.dith = np.tile(pa.BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W]; yy, xx = pa.yy, pa.xx
    noise = lambda c, q, o=1: pa.noise(c, s + q, W, H, o)
    n1, n2, fine, big = noise(80, 1, 3), noise(20, 2, 2), noise(3, 3), noise(190, 4, 2)
    img = pl.shade(G, .3 + .5 * (n1 - .35) + .22 * (n2 - .5) + .5 * (big - .5) + .1 * (fine - .5), .45)
    put = lambda m, c: img.__setitem__(m, c[m] if isinstance(c, np.ndarray) and c.ndim == 3 else (hx(c) if isinstance(c, str) else c))
    # 흙길 — 왼쪽 문에서 오른쪽 문까지 부드럽게 굽는다. 가운데로 갈수록 좁고 풀이 덮는다
    (x0, y0), (x1, y1) = [(x / 2, y / 2) for x, y in M["g"]]; t = np.clip((np.arange(W) - x0) / (x1 - x0), 0, 1)
    way = y0 + (y1 - y0) * t + np.sin(t * math.pi) ** .6 * (np.sin(t * 9.4 + s) * 46 + np.sin(t * 21 + s) * 13) * np.clip(np.minimum(t, 1 - t) * 7, 0, 1)
    wide = 11 + 8 * np.clip(1 - np.minimum(t, 1 - t) * 6, 0, 1); slope = np.hypot(1, np.gradient(way)); d = np.abs(yy - way[None]) / slope[None] - wide[None] + (n2 - .5) * 11
    for x, y in ((x0, y0), (x1, y1)): d = np.minimum(d, np.hypot(xx - x, (yy - y) / SQ) - 40 + (n2 - .5) * 9)
    road = d < 0; mid = np.clip(np.minimum(t, 1 - t) * 5, 0, 1)[None]; grown = road & (n1 + .25 * (fine - .5) > .86 - .22 * mid)
    put((d >= 0) & (d < 4), pl.shade(G[:2], n2, .4)); put(road, pl.shade(L["d"], .4 + .5 * (n1 - .4) + .25 * (n2 - .5) + .12 * (fine - .5), .4)); put(road & (d > -2.2), L["d"][0]); put(grown, pl.shade(G[:3], n2, .4))
    for _ in range(W // 7):                  # 길 위 잔돌 · 바큇자국
        x = rng.randrange(4, W - 6); y = int(way[x] + rng.uniform(-1, 1) * wide[x] * .7)
        if road[y, x] and not grown[y, x]: img[y, x:x + 3] = L["d"][3]; img[y + 1, x:x + 3] = L["d"][0]
    # 맵마다 다른 바닥 — 늪 웅덩이 · 메마른 맨땅 · 낙엽
    wet = np.zeros((H, W), bool)
    def blot(n, rx, ry, seed):
        q = random.Random(seed); out = np.full((H, W), 9.)
        for _ in range(n):
            x, y = q.randrange(60, W - 60), q.randrange(TOP + 50, H - 30); a = q.uniform(.7, 1.3); sl = (slice(max(0, y - 60), y + 60), slice(max(0, x - 110), x + 110)); out[sl] = np.minimum(out[sl], np.hypot((xx[sl] - x) / (rx * a), (yy[sl] - y) / (ry * a)))
        return out + (n2 - .5) * .7
    if k == "goblin":
        b = blot(34, 42, 19, 7); m = (b < 1.25) & (d > 8); put(m, pl.shade(ramp("#5f644a", "#696d51", "#73765a"), n2, .4)); wet = (b < 1) & (d > 10)
        put(wet, pl.shade(WATER, .3 + .5 * n1 + .15 * np.sin(yy * .5 + n2 * 9), .4)); edge = wet & ~pa.down(wet, 2); put(edge, "#50685f")
        put(wet & (np.sin(yy * .8 + n1 * 16) > .965) & (n2 > .5), "#98b0a3")
    if k == "boar":
        b = blot(46, 46, 20, 8); put((b < 1) & (d > 5), pl.shade(L["d"], .35 + .5 * (n1 - .3) + .2 * (n2 - .5), .4)); put((b < 1.08) & (b >= 1) & (d > 5), G[0])
    if k in ("wolf", "gorilla"):
        b = blot(40, 48, 22, 9); put((b < 1) & (d > 6), pl.shade(np.vstack([G[:1], (G[:3] * .55 + np.array(L["d"][:3]) * .45).astype(np.uint8)]), .2 + .8 * n2, .5))
    img = pl.calm(img, MIX)
    im = Image.fromarray(img).convert("RGBA"); free = (d > 7) & ~wet & (yy > TOP + 14)
    a = np.array(im)
    # 풀포기 · 들꽃 — 두세 빛깔만, 무리 지어
    lo, hi = tuple(int(v) for v in G[0] * .93), tuple(int(v) for v in np.minimum(255, G[4] * 1.03))
    for _ in range(W * H // 620):
        x, y = rng.randrange(4, W - 8), rng.randrange(TOP + 8, H - 5)
        if not free[y, x] or n1[y, x] < .36: continue
        c = hi if rng.random() < .5 else lo
        for dx, dy in ((0, 0), (0, -1), (2, 0), (2, -1), (2, -2), (4, 0), (4, -1)): a[y + dy, x + dx, :3] = c
    FL = {"field": ["#efe6cf", "#e6cf8f", "#dfb3c0", "#bdb9dc"], "wolf": ["#b9c9d8", "#cfd6c9"], "boar": ["#dcc890", "#cf9f80"], "gorilla": ["#d99a8c", "#e2c987"], "goblin": ["#b7ab8e", "#a9a3bd"]}[k]
    for _ in range({"field": 120, "gorilla": 60}.get(k, 42) * W // 2000):
        x, y, c = rng.randrange(30, W - 30), rng.randrange(TOP + 30, H - 20), hx(rng.choice(FL))
        for _ in range(rng.randint(3, 9)):
            px, py = x + int(rng.gauss(0, 13)), y + int(rng.gauss(0, 7))
            if 3 < px < W - 4 and TOP + 8 < py < H - 4 and free[py, px]:
                a[py + 1, px, :3] = lo; a[py, px, :3] = a[py, px + 1, :3] = a[py - 1, px, :3] = c; a[py - 1, px + 1, :3] = [min(255, v + 14) for v in c]
    im = Image.fromarray(a)
    # 덤불 · 바위 · 그루터기 — 판정이 없는 꾸밈이라 낮게
    R, ol = L["leaf"], L["ol"]
    kit = {"field": [bush(R, ol, 1), bush(R, ol, 2), rock(1), rock(2), stump()], "wolf": [rock(3, L["pine"]), rock(4), stump(1), fern(R, ol), bush(L["pine"], ol, 3)],
           "boar": [rock(5), rock(6), rock(7), stump(), bush(R, ol, 4)], "gorilla": [fern(R, ol), fern(R, ol), bush(R, ol, 5), rock(8, R), shroom(ramp("#9c5b55", "#b9746a", "#d1948a")), stump(1)],
           "goblin": [reeds(R), reeds(R), shroom(ramp("#75648c", "#8f7ca5", "#aa99bc")), rock(9, R), stump(1)]}[k]
    for y, x, q in sorted((rng.randrange(TOP + 24, H - 14), rng.randrange(20, W - 50), rng.randrange(len(kit))) for _ in range(W // 15)):
        p = kit[q]; cx, by = x + p.width // 2, min(H - 1, y + 4)
        if d[by, min(W - 1, cx)] > 16 and not wet[by, min(W - 1, cx)]: im.alpha_composite(p if rng.random() < .5 else p.transpose(0), (x, y - p.height + 6))
    # 위쪽 숲 — 걸어갈 수 없는 띠. 뒤는 짙게 가라앉히고 앞줄만 또렷하게
    sh = np.zeros((H, W, 4), np.uint8); sh[..., :3] = hx(L["back"]); edge = TOP - 16 + (noise(26, 6, 2) - .5) * 16; sh[..., 3] = np.where(yy < edge, 255, np.where(yy < edge + 9, 90, 0)); im.alpha_composite(Image.fromarray(sh))
    T = trees(k); back = []
    for t_ in T: q = np.array(t_); q[..., :3] = (q[..., :3] * .45 + np.array(hx(L["back"])) * .55).astype(np.uint8); q[q[..., 3] < 200] = 0; back.append(Image.fromarray(q))
    line = [(TOP - 34 + rng.randint(-10, 8), x + rng.randint(-8, 8), 1) for x in range(-30, W + 20, 19)] + [(TOP - 6 + rng.randint(-10, 5), x + rng.randint(-11, 11), 0) for x in range(-20, W + 20, 33)]
    full = Image.new("RGBA", (W + 200, H + 200)); full.paste(im, (100, 100))
    for y, x, b in sorted(line, key=lambda q: (-q[2], q[0])): full.alpha_composite((back if b else T)[rng.choice((0, 0, 1, 2, 3) if k == "wolf" else (0, 1, 2, 2, 3, 3))], (x + 100 - FOOT[0], y + 100 - FOOT[1]))
    return full.crop((100, 100, 100 + W, 100 + H)).convert("RGB")

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    sheet = Image.new("RGBA", (CELL[0] * 4, CELL[1] * len(IDS)))
    for r, k in enumerate(IDS):
        for c, t in enumerate(trees(k)): sheet.paste(t, (c * CELL[0], r * CELL[1]))
    sheet.save(OUT / "trees.webp", lossless=True, quality=100, method=6)
    for k in sys.argv[1:] or IDS: ground(k).quantize(220, dither=0).convert("RGB").save(OUT / f"{k}.webp", lossless=True, quality=100, method=6)
    print({p.name: p.stat().st_size for p in OUT.iterdir()})
