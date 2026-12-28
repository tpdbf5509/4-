#!/usr/bin/env python3
"""4대4 결투장 픽셀 그림을 코드로 그려 public/assets/game/rpg/arena/ 에 쓴다(12월 28일 사용자 「픽셀로 새로 뽑아줘」).
판정 자리(src/game/duelMapData.js)를 읽어 바닥을 그리므로 자리를 고치면 다시 돌린다.
  python3 tools/pixel-arena.py            # 모두   · python3 tools/pixel-arena.py temple 처럼 한 곳만
나오는 것: <곳>.webp 바닥 · <곳>-flow.webp 움직이는 물 · 용암 4장(세로) · <곳>-props.webp 선 물건 시트(CELL 칸 한 줄)
그림 한 점 = 게임 땅 PX(3px). 게임에서는 흐림 없이 키운다."""
import json, math, random, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/assets/game/rpg/arena"
PX, W, H = 3, 1042, 658                     # 바닥 1042×658 점 = 땅 3126×1974(GUILD_SCALE 을 바꾸면 함께)
CELL = (160, 160)                           # 물건 한 칸(점). 발밑 가운데가 (80, 152)
FOOT = (80, 152)
SQ = 0.78
rings = json.loads(subprocess.run(["node", "--input-type=module", "-e",
    f"import {{guildRings}} from '{ROOT}/src/game/duelMapData.js';console.log(JSON.stringify(guildRings(0,0,0)))"], capture_output=True, text=True, check=True).stdout)
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
ramp = lambda *c: np.array([hx(x) for x in c], np.uint8)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47

# ── 바닥 도구 ──
yy, xx = np.mgrid[0:H, 0:W]
X, Y = (xx + .5) * PX - W * PX / 2, (yy + .5) * PX - H * PX / 2
dith = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W]

def noise(cell, seed, w=W, h=H, oct=1):
    out, amp, tot = 0, 1, 0
    for o in range(oct):
        c = max(1, cell / 2 ** o); r = np.random.default_rng(seed + o * 97)
        g = r.random((int(h / c) + 3, int(w / c) + 3)).astype(np.float32)
        im = Image.fromarray(g).resize((int((g.shape[1]) * c), int((g.shape[0]) * c)), Image.BICUBIC)
        out = out + np.asarray(im)[:h, :w] * amp; tot += amp; amp *= .5
    return out / tot

def shade(R, v, d=.9):                     # 값 0~1 을 단계 색으로 — 격자 점묘
    n = len(R); return R[np.clip(np.floor(np.clip(v, 0, .999) * n + dith[:v.shape[0], :v.shape[1]] * d), 0, n - 1).astype(int)]

def voronoi(cx, cy, seed, jit=.8):         # 칸마다 점 하나 — 가까운 둘까지의 거리와 칸 번호
    gx, gy = int(W / cx) + 3, int(H / cy) + 3; r = np.random.default_rng(seed); J = (r.random((gy, gx, 2)) - .5) * jit + .5; val = r.random((gy, gx))
    ix, iy = xx // cx + 1, yy // cy + 1; f1 = np.full((H, W), 1e9); f2 = f1.copy(); who = np.zeros((H, W)); vx = np.zeros((H, W)); vy = vx.copy()
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            jx, jy = np.clip(ix + a, 0, gx - 1).astype(int), np.clip(iy + b, 0, gy - 1).astype(int)
            px, py = (jx - 1 + J[jy, jx, 0]) * cx, (jy - 1 + J[jy, jx, 1]) * cy
            d = np.hypot((xx - px) / cx, (yy - py) / cy); near = d < f1
            f2 = np.where(near, f1, np.minimum(f2, d)); who = np.where(near, val[jy, jx], who); vx = np.where(near, xx - px, vx); vy = np.where(near, yy - py, vy); f1 = np.where(near, d, f1)
    return f1, f2 - f1, who, vx, vy

def pit_field(R):                          # 구덩이까지 거리(땅 기준, 안이면 음수)와 흐르는 방향 자리
    best = np.full((H, W), 1e9); along = np.zeros((H, W))
    for o in R["pits"]:
        P = [(x, y / SQ) for x, y in o["pts"]]; run = 0
        for (ax, ay), (bx, by) in zip(P, P[1:] or P):
            dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy) or 1
            t = np.clip(((X - ax) * dx + (Y / SQ - ay) * dy) / L ** 2, 0, 1); d = np.hypot(X - ax - t * dx, Y / SQ - ay - t * dy) - o["r"]
            m = d < best; best = np.where(m, d, best); along = np.where(m, run + t * L, along); run += L
    return best, along
down = lambda m, n: np.vstack([np.repeat(m[:1], n, 0), m[:-n]])         # 그림을 아래로 n 점 민다
up = lambda m, n: np.vstack([m[n:], np.repeat(m[-1:], n, 0)])
ell = np.hypot(X / 1108, Y / 648)
PAL = {
  "temple": dict(g=ramp("#8f8168", "#a29378", "#b3a588", "#c2b598", "#d0c5a9"), line=hx("#6d604c"), hi=hx("#dcd3ba"), cliff=ramp("#3a3344", "#4d4450", "#65594f", "#857759"), out=ramp("#1a1826", "#221f33", "#2d2942", "#3b3654", "#4f4a6c")),
  "river": dict(g=ramp("#93b1c8", "#a5c0d4", "#b7cfdf", "#c9dde8", "#dbe9f0"), line=hx("#83a4bd"), hi=hx("#eef6fa"), cliff=ramp("#2c4f6e", "#3f6b8c", "#5b8aa9", "#86b0c8"), out=ramp("#152a40", "#1c3752", "#254766", "#31597b", "#447093")),
  "lava": dict(g=ramp("#2b2427", "#372e30", "#443938", "#524543", "#625350"), line=hx("#1a1417"), hi=hx("#76645e"), cliff=ramp("#1a1215", "#2a1d1f", "#3d2a28", "#553a33"), out=ramp("#1c0d10", "#33120f", "#5a1d12", "#8f3216", "#c9551d")),
  "forest": dict(g=ramp("#4b6a38", "#587a40", "#668a48", "#769a52", "#89ab60"), line=hx("#3c5831"), hi=hx("#a3c074"), cliff=ramp("#33291f", "#45372a", "#5a4835", "#6e5a40"), out=ramp("#101f1b", "#172b22", "#1f3a2a", "#2a4b33", "#38603e")),
}

def floor(R):
    t = R["theme"]; P = PAL[t]; rng = random.Random(t); s = sum(map(ord, t))
    inside = ell <= 1; img = shade(P["out"], .15 + .75 * np.clip(noise(60, s, oct=3), 0, 1) ** 1.5)
    n1, n2, fine = noise(70, s + 1, oct=3), noise(18, s + 2, oct=2), noise(3, s + 3)
    put = lambda m, c: img.__setitem__(m, c[m] if isinstance(c, np.ndarray) and c.ndim == 3 else c)
    # 칸 바깥 — 곳마다 다르다
    if t == "lava":
        f1, e, w, *_ = voronoi(46, 28, 5); put(~inside, shade(P["out"], np.where(e < .09, .72 - e * 3 + (n1 - .5) * .7, .05 + w * .25)))
    if t == "forest":
        f1, e, w, vx, vy = voronoi(22, 17, 6); put(~inside, shade(P["out"], np.clip(.55 - f1 * .55 - vy * .02 + w * .15, .02, .95)))
    if t == "river":
        f1, e, w, vx, vy = voronoi(44, 26, 7); put(~inside, shade(P["out"], .25 + w * .45 - vy * .012 - (e < .06) * .2))
    # 바닥
    if t == "temple":                       # 어긋나게 쌓은 판돌
        th = 17; row = yy // th; off = (row * 37 % 23); tw = 26 + (row * 13 % 3) * 6; col = (xx + off) // tw
        rr = np.random.default_rng(9).random((60, 80)); val = rr[row % 60, col % 80]; fx, fy = (xx + off) % tw, yy % th
        img[inside] = shade(P["g"], .28 + .34 * val + .4 * (n1 - .3) + .16 * (fine - .5), .7)[inside]
        put(inside & ((fy == 1) | (fx == 1)) & (fine > .3), P["hi"]); put(inside & ((fy == 0) | (fx == 0)), P["line"])
        crack = inside & (np.abs(noise(24, 44, oct=2) - .5) < .012) & (val > .8); put(crack, P["line"])
        moss = inside & (n2 + n1 * .6 > 1.06) & ((fy < 4) | (fx < 4) | (fine > .55)); put(moss, shade(ramp("#6b7050", "#7b805a", "#8d9168"), fine))
        q = np.hypot(X, Y / SQ)              # 가운데 닳은 무늬판
        wear = fine + n2 * .5 > .5
        ang = np.arctan2(Y / SQ, X)
        for r0, r1, c in ((150, 156, "#7d6a4e"), (156, 176, "#8fa0a0"), (176, 182, "#7d6a4e"), (232, 238, "#7d6a4e")): put((q > r0) & (q < r1) & wear, hx(c))
        star = (q > 182) & (q < 232) & (np.abs(np.sin(ang * 8)) > np.clip((q - 182) / 50, 0, 1)) & wear; put(star, shade(ramp("#a5805f", "#b9936c", "#c9a77c"), n2))
    elif t == "river":
        v = .42 + .6 * (n1 - .35) + .25 * (n2 - .5); img[inside] = shade(P["g"], v, 1.0)[inside]
        drift = inside & (np.abs(noise(40, 71, oct=2) - .52) < .01) & (n1 > .5); put(drift, P["line"]); put(up(drift, 1) & inside, P["hi"])
        put(inside & (fine > .93) & (n2 > .55), P["hi"])
    elif t == "lava":
        f1, e, w, vx, vy = voronoi(24, 16, 3); img[inside] = shade(P["g"], .25 + w * .42 + .3 * (n1 - .4) - vy * .018 - vx * .006 + .14 * (fine - .5), .8)[inside]
        put(inside & (e < .07), P["line"]); put(inside & (e >= .07) & (e < .13) & (vy < 0) & (fine > .35), P["hi"])
    else:
        img[inside] = shade(P["g"], .3 + .6 * (n1 - .3) + .35 * (n2 - .5), 1.1)[inside]
        for _ in range(2600):               # 풀포기
            x, y = rng.randrange(W - 6), rng.randrange(4, H - 3)
            if ell[y, x] < .97:
                c = P["hi"] if rng.random() < .55 else P["line"]
                for dx, dy in ((0, 0), (0, -1), (2, 0), (2, -1), (2, -2), (4, 0), (4, -1)): img[y + dy, x + dx] = c
        for _ in range(300):                # 꽃
            x, y = rng.randrange(2, W - 3), rng.randrange(3, H - 3)
            if ell[y, x] < .96:
                c = hx(rng.choice(["#f2ead2", "#e9c6cf", "#e8d58c", "#c9c4ea"]))
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): img[y + dy, x + dx] = c
                img[y, x] = hx("#d9a848")
        a0 = np.arctan2(Y / SQ, X); q = np.hypot(X, Y / SQ)   # 거목 뿌리 — 가운데에서 땅으로 뻗는다
        for k in range(9):
            a = k * 2 * math.pi / 9 + .3; L = 170 + (k * 53 % 90); bend = np.sin(q / 34 + k * 2) * 9
            dd = np.abs(np.sin(a0 - a) * q + bend); m = (np.cos(a0 - a) > 0) & (q < L); wd = 15 * (1 - q / L) + 2
            put(m & (dd < wd + 3), P["line"]); put(m & (dd < wd), shade(ramp("#5a4330", "#6d533a", "#836547", "#997a57"), .8 - dd / 26 - (Y / 900) + fine * .2))
    # 걷는 속도가 다른 땅
    for z in R["zones"]:
        q = np.hypot((X - z["x"]) / z["rx"], (Y - z["y"]) / z["ry"]) + (n2 - .5) * .16; m = q < 1; edge = m & (q > .93); fast = z["k"] > 1
        if t == "temple":                    # 바람 문양 — 금빛 고리와 소용돌이
            u, w = X - z["x"], (Y - z["y"]) * z["rx"] / z["ry"]; rr = np.hypot(u, w) / z["rx"]; an = np.arctan2(w, u)
            put(rr < 1, shade(ramp("#9c8559", "#b79c62", "#cfb673"), .45 + .5 * (n1 - .3) - .3 * rr + .3)); put((rr < 1) & (rr > .94), hx("#7e683f"))
            put((rr > .86) & (rr < .9), hx("#f0dc9a")); sp = np.sin(an * 3 + rr * 9); put((rr < .8) & (rr > .16) & (sp > .72), hx("#f0dc9a")); put(rr < .1, hx("#fff2c4"))
        elif t == "river" and fast:         # 매끈한 빙판
            put(m, shade(ramp("#74b0cf", "#86bfd9", "#9bcee3", "#b4deec"), .35 + .7 * (n1 - .3) + (Y - z["y"]) / -500)); put(edge, hx("#e9f7fb")); put(m & up(edge, 2) & ~edge, hx("#5f9cbe"))
            gl = ((X + Y * 1.3 - z["x"]) % 92); put(m & (q < .84) & ((gl < 10) | ((gl > 16) & (gl < 20))) & (n1 > .42), hx("#d8f1f8")); put(m & (q < .9) & (np.abs(noise(22, 12) - .5) < .02), hx("#5f9cbe"))
        elif t == "river":                  # 깊은 눈
            f1, e, w, vx, vy = voronoi(13, 8, 21); put(m, shade(ramp("#c3d7e6", "#dbe8f1", "#eef5f9", "#ffffff"), .75 - f1 * .5 - vy * .06)); put(edge & (Y > z["y"]), hx("#9dbad0"))
        elif t == "lava":                   # 재
            put(m, shade(ramp("#5b5455", "#6b6363", "#7c7372", "#8f8683"), .45 + .7 * (n2 - .5) + .2 * (fine - .5), 1.2)); put(m & (np.abs(noise(15, 31, oct=2) - .5) < .02), hx("#4a4346")); put(m & (fine > .955), hx("#e2783a"))
        elif fast:                          # 밟아 다져진 꽃길
            put(m, shade(ramp("#93814f", "#a6935c", "#b9a76c", "#cbbb80"), .45 + .6 * (n2 - .5) + .2 * (fine - .5), 1.1)); put(m & (fine > .93), hx("#f0dbe0")); put(m & (fine < .06), hx("#7a6a40"))
        else:                               # 늪
            put(m, shade(ramp("#1f3a37", "#284843", "#32584f", "#3f6a5b"), .4 + .7 * (n1 - .35) - (Y - z["y"]) / 400)); put(edge, hx("#2a3b26")); put(m & (np.abs(np.sin(Y / 9 + n2 * 9)) < .1) & (n2 > .5), hx("#6d9a83"))
            for k in range(7):
                a = k * 2.4; cx, cy = z["x"] + math.cos(a) * z["rx"] * (.3 + k * .08), z["y"] + math.sin(a) * z["ry"] * (.3 + k * .08); l = np.hypot((X - cx) / 13, (Y - cy) / 8); w = np.arctan2(Y - cy, X - cx)
                put(down(l < 1, 1), hx("#1a302c")); put((l < 1) & ~((w > -.9) & (w < -.3)), hx("#7ea757")); put((l < .8) & (Y < cy) & ~((w > -.9) & (w < -.3)), hx("#98be6b"))
                if k % 3 == 0: put(np.hypot(X - cx, Y - cy + 3) < 5, hx("#efc9d6"))
    # 구덩이 · 강 · 용암
    flow = []
    d, al = pit_field(R)
    if R["pits"]:
        pit = d < 0; lipw = 12
        put((d < lipw) & inside, shade({"temple": ramp("#5d5140", "#75674f", "#8f8064"), "river": ramp("#cfe2ee", "#e6f1f6", "#ffffff"), "lava": ramp("#120d10", "#1d1417", "#33211f")}[t], .3 + fine * .5 + (Y < 0) * 0, .8)); put((d < lipw) & (d > lipw - 3) & inside, P["line"])
        fh = 11 if t == "temple" else 5; face = pit & ~down(pit, fh) if fh else pit   # 북쪽 가장자리는 절벽 면이 보인다
        if t == "temple":
            put(pit, shade(ramp("#0c0a14", "#13101f", "#1c182c", "#282338"), .1 + .5 * n2 * n1 * 1.6)); put(face, shade(P["cliff"], .35 + .5 * noise(5, 3)[yy % 40, xx] - .0 + .25 * (fine - .5))); put(face & ((yy % 5) == 0), hx("#2c2735"))
        else:
            for f in range(4):
                ph = f / 4 * 2 * math.pi; fr = np.zeros((H, W, 4), np.uint8)
                if t == "river":
                    v = .5 + .22 * np.sin(al / 11 - ph + n2 * 7) + .3 * (n2 - .5) - np.clip((d + 16) / 40, 0, .3); c = shade(ramp("#1f5a80", "#2a6d94", "#3a83a8", "#5a9fc0", "#92c9dd"), v, .8)
                    c[pit & (np.sin(al / 23 - ph + n1 * 12) > .93) & (d < -12)] = hx("#e4f5fa")
                    fc = shade(P["cliff"], .45 + .5 * fine)
                else:
                    g = noise(16, 51, oct=2) * (.5 + .5 * math.cos(ph)) + noise(16, 52, oct=2) * (.5 - .5 * math.cos(ph)); g2 = noise(9, 53) * (.5 + .5 * math.sin(ph)) + noise(9, 54) * (.5 - .5 * math.sin(ph))
                    v = .62 + 1.3 * (g - .5) + .3 * (g2 - .5) - np.clip((d + 13) / 26, 0, .45); c = shade(ramp("#7a2413", "#b33c17", "#dd6420", "#f0912f", "#f9bd4d", "#fde28b"), v, .9)
                    c[pit & (g2 > .72) & (g < .5)] = hx("#4a1712"); fc = shade(ramp("#24110f", "#451a12", "#7a2c15"), .4 + .5 * fine)
                keep = pit & inside; fr[keep, :3] = c[keep]; fr[face & inside, :3] = fc[face & inside]; fr[keep, 3] = 255; flow.append(fr)
            img[pit & inside] = flow[0][pit & inside][:, :3]
        if t == "lava": glow = (d >= lipw) & (d < 60) & inside & (dith + .47 < .75 * (1 - (d - lipw) / 48)); g = img[glow].astype(int); img[glow] = np.clip(g + [46, 14, 2], 0, 255)
    for b in R.get("bridges", []):          # 널빤지 다리
        x0, x1, y0, y1 = b["x"] - b["w"] / 2, b["x"] + b["w"] / 2, b["y"] - b["h"] / 2, b["y"] + b["h"] / 2; m = (X > x0) & (X < x1) & (Y > y0) & (Y < y1); k = np.floor((X - x0) / 18); u = (X - x0) % 18
        put(down(m, 3) & ~m & (d < 0), hx("#143c58")); put(m, shade(ramp("#6d4d33", "#7f5c3d", "#92704b", "#a5835a"), .35 + .35 * np.random.default_rng(4).random(99)[(k % 99).astype(int)] + .4 * (noise(6, 8)[:, :] - .5) + .2 * (fine - .5), .6)); put(m & (u < 3), hx("#4b3524"))
        for yy0 in (y0, y1):
            r = (X > x0 - 9) & (X < x1 + 9) & (np.abs(Y - yy0) < 7); put(r, hx("#5a4029")); put(r & (Y < yy0 - 1), hx("#8a6845")); put(r & (Y < yy0 - 1) & (n2 > .5), hx("#f2f8fb"))
            for px in np.arange(x0, x1 + 1, (x1 - x0) / 3): q = (np.abs(X - px) < 7) & (np.abs(Y - yy0 + 6) < 12); put(q, hx("#3f2c1e")); put(q & (np.abs(X - px) < 4), hx("#7a5a3b")); put(q & (Y < yy0 - 13), hx("#f2f8fb"))
        put(m & (n2 + fine * .3 > .92), hx("#e9f2f6"))
    # 칸 둘레 — 테두리와 아래로 보이는 절벽
    rim = inside & (ell > .982); put(rim, shade(P["cliff"][1:], .5 + .5 * fine)); put(inside & (ell > .977) & (ell <= .982), P["line"]); put(rim & (ell < .988) & (fine > .3), P["hi"])
    for k in range(26, 0, -1):
        m = down(inside, k) & ~inside & (Y > -40); put(m, shade(P["cliff"], .85 - k / 30 + .45 * (noise(5, 77)[yy % 60, xx] - .5), .9))
    if t in ("temple", "river"): m = down(inside, 26) & ~inside & (Y > 0); put(m & (noise(7, 78)[yy % 50, xx] < .14), P["line"])
    return img, flow

# ── 선 물건 도구 ──
class S:
    def __init__(s, seed): s.im = Image.new("RGBA", CELL); s.r = random.Random(seed); s.n = np.random.default_rng(seed)
    def poly(s, pts, c): ImageDraw.Draw(s.im).polygon([(round(x), round(y)) for x, y in pts], fill=hx(c) + (255,) if isinstance(c, str) else tuple(int(v) for v in c) + (255,)); return s
    def line(s, pts, c, w=1): ImageDraw.Draw(s.im).line([(round(x), round(y)) for x, y in pts], fill=hx(c) + (255,), width=w); return s
    def field(s, m, v, R, d=.7):
        a = np.array(s.im); h, w = m.shape; n = len(R); D = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]; c = R[np.clip(np.floor(np.clip(v, 0, .999) * n + D * d), 0, n - 1).astype(int)]
        a[m, :3] = c[m]; a[m, 3] = 255; s.im = Image.fromarray(a); return s
    def blob(s, cx, cy, rx, ry, R, tex=.12, cut=None, lift=0, d=.7):
        y, x = np.mgrid[0:CELL[1], 0:CELL[0]]; u, v = (x + .5 - cx) / rx, (y + .5 - cy) / ry; q = u * u + v * v; m = q <= 1
        if cut is not None: m &= y < cut
        z = np.sqrt(np.clip(1 - q, 0, 1)); l = -.45 * u - .7 * v + .55 * z; return s.field(m, .42 + .5 * l + lift + tex * (s.n.random(m.shape) - .5) * 2, R, d)
    def cyl(s, x0, x1, y0, y1, R, flute=0, tex=.08):
        y, x = np.mgrid[0:CELL[1], 0:CELL[0]]; m = (x >= x0) & (x < x1) & (y >= y0) & (y < y1); u = (x + .5 - (x0 + x1) / 2) / ((x1 - x0) / 2); v = .62 - .3 * u - .38 * u * u
        if flute: v = v - .22 * ((x - x0) % flute == flute - 1)
        return s.field(m, v + tex * (s.n.random(m.shape) - .5) * 2, R, .4)
    def outline(s, c):
        a = np.array(s.im); o = a[..., 3] > 0; p = np.pad(o, 1); e = ~o & (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]); a[e] = hx(c) + (255,); s.im = Image.fromarray(a); return s
    def speck(s, c, n, box):                 # 이끼 · 눈 · 불티 — 이미 칠해진 곳에만
        a = np.array(s.im); x0, y0, x1, y1 = box
        for _ in range(n):
            x, y = s.r.randrange(int(x0), int(x1)), s.r.randrange(int(y0), int(y1))
            for dx, dy in ((0, 0), (1, 0), (0, 1)):
                if y + dy < CELL[1] and a[y + dy, x + dx, 3]: a[y + dy, x + dx, :3] = hx(c)
        s.im = Image.fromarray(a); return s
    def cap(s, c, depth=2, pick=1.0):         # 윗면에 쌓인 것(눈 · 이끼) — 위가 빈 점부터 depth 만큼
        a = np.array(s.im); o = a[..., 3] > 0; top = o & ~np.vstack([np.zeros((1, CELL[0]), bool), o[:-1]]); hgt = s.n.integers(1, depth + 1, CELL[0]); on = s.n.random(CELL[0] // 3 + 1).repeat(3)[:CELL[0]] < pick
        for y, x in zip(*np.nonzero(top)):
            if on[x]: a[y:y + hgt[x]][:, x, :3] = hx(c)
        s.im = Image.fromarray(a); return s
cx, by = FOOT
STONE = ramp("#5c5040", "#75674f", "#92825f", "#ad9d7a", "#c8ba96", "#ddd2b2")
ICE = ramp("#2f6c94", "#4c8fb5", "#74b2d0", "#a3d2e5", "#cfebf4", "#f3fbfd")
ROCK = ramp("#1d1719", "#2c2325", "#3e3231", "#54443f", "#6d5a52", "#85706a")
LEAF = ramp("#23422b", "#2f5733", "#416e3c", "#588747", "#76a355", "#9cbf6b")
LEAF2 = ramp("#2a3f22", "#40602c", "#5c7f38", "#7d9d48", "#a2b95e", "#c8d27f")
BARK = ramp("#33241b", "#4a3527", "#634836", "#7e5f46", "#9b7a5a", "#b59572")
GREY = ramp("#3c4140", "#525855", "#6b726c", "#868d83", "#a3a89b", "#c0c3b3")
BONE = ramp("#5d4c42", "#857061", "#ab9681", "#cdbba1", "#e6d9c0")

def block(seed, R, line, hh, ww=10):         # 벽 돌 하나 — 윗면이 보이는 네모 돌
    s = S(seed); y, x = np.mgrid[0:CELL[1], 0:CELL[0]]; jt = [s.r.randint(-1, 1) for _ in range(4)]
    y1, y0 = by + 4, by + 4 - hh; m = (x >= cx - ww) & (x < cx + ww) & (y >= y0) & (y < y1); s.field(m, .34 - .1 * ((x - cx) / ww) - .12 * ((y - y0) / hh) + .1 * (s.n.random(m.shape) - .5), R, .5)
    t = (x >= cx - ww) & (x < cx + ww) & (y >= y0 - 9) & (y < y0); s.field(t, .74 - .08 * ((x - cx) / ww) + .14 * (s.n.random(m.shape) - .5), R, .5)
    s.line([(cx - ww, y0 - 9), (cx + ww - 1, y0 - 9)], "#%02x%02x%02x" % tuple(R[-1])); s.line([(cx - ww, y0), (cx + ww - 1, y0)], line)
    return s, y0, y1
def crown(s, x, y, rx, ry, R, n, br):        # 잎 뭉치 — 뒤(위)에서 앞(아래)으로 겹친다
    for i in range(6): s.blob(x, y, rx * .86, ry * .86, R[:3], .1)
    L = []
    for _ in range(n):
        a, q = s.r.random() * 6.283, math.sqrt(s.r.random()); L.append((x + math.cos(a) * rx * q, y + math.sin(a) * ry * q))
    for px, py in sorted(L, key=lambda p: p[1] - abs(p[0] - x) * .3): b = br * s.r.uniform(.7, 1.15); u, v = (px - x) / rx, (py - y) / ry; s.blob(px, py, b * 1.15, b * .85, R, .1, lift=-.24 * v - .16 * u - .06)
def trunk(s, x, w0, w1, y0, y1, R, roots=0):
    y, xx_ = np.mgrid[0:CELL[1], 0:CELL[0]]; t = np.clip((y - y0) / max(1, y1 - y0), 0, 1); w = w1 + (w0 - w1) * t ** 3; u = (xx_ + .5 - x) / w; m = (np.abs(u) < 1) & (y >= y0) & (y < y1)
    g = np.sin(xx_ * 1.7 + np.sin(y / 7) * 1.6) * .1; s.field(m, .52 - .32 * u - .1 * u * u + g, R, .4)
    for k in range(roots):
        a = (k + .5) / roots * math.pi; ex, ey = x + math.cos(a) * w0 * 1.75, y1 + math.sin(a) * w0 * .42; s.poly([(x + math.cos(a) * w0 * .7 - 4, y1 - 8), (x + math.cos(a) * w0 * .7 + 4, y1 - 5), (ex, ey)], R[2 + k % 2])
def crystal(s, x, y, w, h, lean, R):         # 육각 결정 — 왼쪽 밝고 오른쪽 어둡게
    tx = x + lean; s.poly([(x - w, y), (tx - w, y - h * .72), (tx, y - h), (tx - w * .1, y - h * .66), (x - w * .1, y)], R[4]); s.poly([(x - w * .1, y), (tx - w * .1, y - h * .66), (tx, y - h), (tx + w * .5, y - h * .7), (x + w * .5, y)], R[3]); s.poly([(x + w * .5, y), (tx + w * .5, y - h * .7), (tx, y - h), (tx + w, y - h * .64), (x + w, y)], R[1]); s.line([(x - w * .1, y), (tx - w * .1, y - h * .66), (tx, y - h)], "#%02x%02x%02x" % tuple(R[5]))
def boulder(s, x, y, w, h, R, n=7):           # 각진 바위 — 윗면 밝은 조각들
    P = [(x + math.cos(math.pi + i / (n - 1) * math.pi) * w * s.r.uniform(.88, 1.05), y - math.sin(i / (n - 1) * math.pi) * h * s.r.uniform(.85, 1.08)) for i in range(n)]; c = (x - w * .12, y - h * .52)
    for i in range(n - 1): s.poly([P[i], P[i + 1], c], R[max(0, min(5, 5 - round(i / (n - 2) * 3.4)))])
    s.poly([P[0], c, (x - w * .3, y + 2)], R[3]); s.poly([c, (x - w * .3, y + 2), (x + w * .45, y + 2)], R[2]); s.poly([c, (x + w * .45, y + 2), P[-1]], R[1]); s.speck("#%02x%02x%02x" % tuple(R[4]), 14, (x - w * .7, y - h * .8, x + w * .3, y - h * .2)); s.speck("#%02x%02x%02x" % tuple(R[1]), 16, (x - w * .5, y - h * .5, x + w * .8, y))
def props_temple():
    out = []
    for k in range(3):
        s, y0, y1 = block(10 + k, STONE, "#4d4233", [13, 13, 9][k]); s.line([(cx - 10, y0 + 6), (cx + 9, y0 + 6)], "#5c5040"); s.line([(cx - 3 + k * 4, y0), (cx - 3 + k * 4, y0 + 6)], "#5c5040"); s.line([(cx + 4 - k * 3, y0 + 6), (cx + 4 - k * 3, y1)], "#5c5040")
        if k: s.speck("#7d8a50", 16, (cx - 10, y0 - 9, cx + 9, y0 - 2)); s.line([(cx - 6, y0 - 7), (cx - 2, y0 - 4), (cx - 3, y0 - 1)], "#75674f")
        out.append(s.outline("#372e25"))
    s = S(20); s.cyl(cx - 9, cx + 9, by - 4, by + 4, STONE); s.cyl(cx - 7, cx + 7, by - 8, by - 4, STONE); s.cyl(cx - 6, cx + 6, by - 42, by - 8, STONE, 3); s.cyl(cx - 8, cx + 8, by - 46, by - 42, STONE); s.cyl(cx - 10, cx + 10, by - 51, by - 46, STONE); s.speck("#7d8a50", 12, (cx - 9, by - 10, cx + 8, by + 3)); s.line([(cx - 2, by - 34), (cx + 1, by - 28), (cx - 1, by - 23)], "#5c5040"); out.append(s.outline("#372e25"))
    s = S(21); s.cyl(cx - 9, cx + 9, by - 4, by + 4, STONE); s.cyl(cx - 7, cx + 7, by - 8, by - 4, STONE); s.cyl(cx - 6, cx + 6, by - 27, by - 8, STONE, 3); s.poly([(cx - 6, by - 27), (cx - 6, by - 33), (cx - 2, by - 29), (cx + 1, by - 31), (cx + 5, by - 26), (cx + 5, by - 25)], STONE[4]); boulder(s, cx + 11, by + 4, 6, 7, STONE); s.speck("#7d8a50", 16, (cx - 9, by - 12, cx + 14, by + 3)); out.append(s.outline("#372e25"))
    s = S(22)                                # 제단 — 계단 위에 뜬 수정
    for w, a, b in ((19, 5, -2), (15, -2, -8), (10, -8, -20), (13, -20, -25)): s.cyl(cx - w, cx + w, by + b, by + a, STONE); s.line([(cx - w, by + b), (cx + w - 1, by + b)], "#ddd2b2")
    s.speck("#7d8a50", 20, (cx - 19, by - 8, cx + 18, by + 4)); s.poly([(cx - 3, by - 17), (cx, by - 12), (cx + 3, by - 17)], "#74b2d0"); s.outline("#372e25"); q = S(1); crystal(q, cx + 1, by - 33, 6, 17, 0, ICE); q.poly([(cx - 5, by - 33), (cx + 7, by - 33), (cx + 1, by - 26)], ICE[2]); q.outline("#2a4e66"); s.im.alpha_composite(q.im); out.append(s)
    s = S(23)                                # 땅에 묻힌 거대한 석상 머리
    s.blob(cx, by - 26, 22, 34, STONE, .1, by + 5, .02); s.blob(cx, by - 47, 23, 12, STONE, .1, by - 42, .08); s.cyl(cx - 23, cx + 23, by - 45, by - 39, STONE); s.line([(cx - 22, by - 39), (cx + 21, by - 39)], "#5c5040")
    for sx in (-1, 1): s.blob(cx + sx * 10, by - 29, 6, 4, STONE[:2], 0); s.line([(cx + sx * 10 - 5, by - 29), (cx + sx * 10 + 4, by - 29)], "#372e25"); s.line([(cx + sx * 10 - 6, by - 34), (cx + sx * 10 + 6, by - 34 - 0)], "#ddd2b2", 2); s.blob(cx + sx * 22, by - 22, 4, 9, STONE, .05)
    s.poly([(cx - 2, by - 33), (cx + 2, by - 33), (cx + 6, by - 16), (cx - 5, by - 16)], STONE[4]); s.poly([(cx + 1, by - 32), (cx + 6, by - 16), (cx + 1, by - 16)], STONE[2]); s.line([(cx - 9, by - 8), (cx + 9, by - 8)], "#4d4233", 2); s.line([(cx - 7, by - 5), (cx + 7, by - 5)], "#ddd2b2"); s.line([(cx + 12, by - 50), (cx + 8, by - 42), (cx + 13, by - 36), (cx + 10, by - 24)], "#5c5040"); s.cap("#7d8a50", 4, .6); s.speck("#7d8a50", 26, (cx - 20, by - 8, cx + 20, by + 4)); boulder(s, cx - 21, by + 6, 7, 8, STONE); out.append(s.outline("#372e25"))
    return out
def snow(s, d=3): return s.cap("#f7fbfd", d)
def props_river():
    out = []
    for k in range(3):
        s, y0, y1 = block(30 + k, ICE, "#4c8fb5", [14, 11, 16][k]); s.line([(cx - 6 + k, y1 - 2), (cx - 1 + k, y0 + 2)], "#cfebf4"); s.line([(cx + 3, y1 - 4), (cx + 6, y0 + 3)], "#a3d2e5")
        if k: s.field(np.fromfunction(lambda y, x: (np.hypot((x - cx + 1) / 9, (y - y0 + 5) / 4) < 1), CELL[::-1]), np.full(CELL[::-1], .9), ramp("#d9e8f0", "#f7fbfd"))
        out.append(s.outline("#23506e"))
    s = S(40); s.cyl(cx - 3, cx + 3, by - 8, by + 3, BARK)   # 눈 덮인 소나무
    for k, (w, y, h) in enumerate(((18, -6, 17), (15, -17, 16), (12, -28, 15), (8, -38, 13))):
        P = ramp("#1d3b3a", "#285048", "#376657", "#4d7f68"); y0 = by + y
        for i in range(-w, w + 1):
            top = y0 - h * (1 - abs(i) / w); bot = y0 + (abs(i) % 5 < 3) * 2 - abs(i) * .12
            s.line([(cx + i, top), (cx + i, bot)], "#%02x%02x%02x" % tuple(P[max(0, min(3, int(2.4 - i / w * 1.8)))])); 
            if (i * 7 + k * 3) % 5 < 4: s.line([(cx + i, top), (cx + i, top + 2 + (i * 3 + k) % 4 * (i < w * .4))], "#f7fbfd" if i < w * .3 else "#c9dce8")
    out.append(s.outline("#16292e"))
    s = S(41)                                # 얼음 수정 무리
    for x, y, w, h, l in ((-11, -2, 5, 30, -7), (10, -3, 5, 34, 7), (0, 0, 8, 54, 1), (-15, 3, 4, 17, -6), (15, 3, 4, 20, 5), (-6, 4, 5, 25, -2), (7, 5, 4, 18, 2)): crystal(s, cx + x, by + y, w, h, l, ICE)
    out.append(s.outline("#23506e"))
    s = S(42); boulder(s, cx, by + 3, 19, 31, ramp("#33485c", "#46607a", "#5f7c97", "#7d9ab2", "#9fb8ca", "#c2d4e0")); snow(s, 9); out.append(s.outline("#23384c"))
    s = S(43)                                # 얼음에 박힌 난파선
    s.poly([(cx - 24, by - 14), (cx + 22, by - 22), (cx + 15, by + 4), (cx - 16, by + 4)], "#634836")
    for k in range(4): s.line([(cx - 23 + k * 2, by - 11 + k * 4), (cx + 20 - k * 2, by - 18 + k * 5)], "#4a3527" if k % 2 else "#7e5f46")
    s.line([(cx - 24, by - 15), (cx + 22, by - 23)], "#9b7a5a", 2); s.poly([(cx + 4, by - 12), (cx + 11, by - 12), (cx + 8, by - 3), (cx + 3, by - 5)], "#1d1a22")
    s.line([(cx - 4, by - 17), (cx - 9, by - 54)], "#4a3527", 3); s.line([(cx - 5, by - 17), (cx - 10, by - 54)], "#7e5f46"); s.line([(cx - 20, by - 41), (cx + 4, by - 45)], "#634836", 2); s.poly([(cx - 19, by - 40), (cx + 3, by - 44), (cx + 1, by - 27), (cx - 4, by - 31), (cx - 9, by - 25), (cx - 14, by - 30)], "#cfc7b4"); s.poly([(cx - 19, by - 40), (cx - 13, by - 41), (cx - 13, by - 30), (cx - 14, by - 30)], "#e8e1cf"); snow(s, 3)
    for x, h, l in ((-21, 12, -3), (18, 14, 4), (-11, 8, 0)): crystal(s, cx + x, by + 6, 4, h, l, ICE)
    out.append(s.outline("#23303c")); return out
def props_lava():
    out = []
    for k in range(3):                       # 육각 현무암 기둥 다발
        s = S(50 + k)
        for x, y, h in ((-5, -2, 24 - k * 3), (5, -3, 19 + k * 3), (0, 4, 15 + (k == 1) * 4)):
            X0, y1, y0 = cx + x, by + y, by + y - h; s.poly([(X0 - 6, y0), (X0 - 6, y1), (X0 - 3, y1 + 2), (X0 - 3, y0 + 2)], ROCK[3]); s.poly([(X0 - 3, y0), (X0 - 3, y1 + 2), (X0 + 3, y1 + 2), (X0 + 3, y0)], ROCK[2]); s.poly([(X0 + 3, y0), (X0 + 3, y1 + 2), (X0 + 6, y1), (X0 + 6, y0)], ROCK[1]); s.poly([(X0 - 6, y0), (X0 - 3, y0 - 3), (X0 + 3, y0 - 3), (X0 + 6, y0), (X0 + 3, y0 + 3), (X0 - 3, y0 + 3)], ROCK[4]); s.line([(X0 - 6, y0), (X0 - 3, y0 - 3), (X0 + 3, y0 - 3)], "#85706a"); s.line([(X0 - 3, y0 + 3), (X0 - 3, y1 + 2)], "#1d1719")
        if k: s.line([(cx - 1, by + 4), (cx + 1, by - 1), (cx - 1, by - 5), (cx + 1, by - 9)], "#f0912f"); s.line([(cx, by + 4), (cx + 2, by - 1)], "#b33c17")
        out.append(s.outline("#110c0e"))
    s = S(60)                                # 용암이 흐르는 바위 첨탑
    for x, y, w, h in ((-9, 0, 9, 34), (10, 1, 9, 27), (0, 4, 13, 58)): X0, Y0 = cx + x, by + y; s.poly([(X0 - w, Y0), (X0 - w * .5, Y0 - h * .55), (X0 - 1, Y0 - h), (X0, Y0)], ROCK[4]); s.poly([(X0 - w * .4, Y0), (X0 - w * .2, Y0 - h * .5), (X0 - 1, Y0 - h), (X0 + w * .3, Y0 - h * .4), (X0 + w * .3, Y0)], ROCK[2]); s.poly([(X0 + w * .2, Y0), (X0 + w * .25, Y0 - h * .45), (X0 - 1, Y0 - h), (X0 + w * .6, Y0 - h * .5), (X0 + w, Y0)], ROCK[1])
    s.speck("#3e3231", 40, (cx - 14, by - 40, cx + 10, by))
    for P in ([(0, -40), (2, -31), (-1, -24), (2, -15), (0, -6), (3, 3)], [(-1, -24), (-6, -14), (-5, -5)]): s.line([(cx + a, by + b) for a, b in P], "#b33c17", 3); s.line([(cx + a, by + b) for a, b in P], "#f9bd4d")
    out.append(s.outline("#110c0e"))
    s = S(61)                                # 작은 화산 구멍
    s.poly([(cx - 21, by + 4), (cx - 9, by - 24), (cx + 9, by - 24), (cx + 21, by + 4)], ROCK[2]); s.poly([(cx - 21, by + 4), (cx - 9, by - 24), (cx - 3, by - 24), (cx - 8, by + 4)], ROCK[4]); s.poly([(cx + 8, by + 4), (cx + 4, by - 24), (cx + 9, by - 24), (cx + 21, by + 4)], ROCK[1]); s.speck("#54443f", 36, (cx - 12, by - 20, cx + 8, by + 2)); s.speck("#2c2325", 30, (cx - 8, by - 20, cx + 17, by + 2))
    s.blob(cx, by - 24, 10, 4, ROCK[3:], 0); s.blob(cx, by - 24, 8, 3, ramp("#dd6420", "#f9bd4d", "#fde28b"), 0); 
    for P in ([(-3, -22), (-5, -14), (-3, -6), (-6, 2)], [(5, -22), (7, -13), (6, -7)]): s.line([(cx + a, by + b) for a, b in P], "#b33c17", 4); s.line([(cx + a, by + b) for a, b in P], "#f0912f", 2)
    out.append(s.outline("#110c0e"))
    s = S(62)                                # 땅에서 솟은 거대한 갈비뼈
    for k, (x, h) in enumerate(((-20, 40), (-8, 52), (5, 48), (17, 36))):
        P = [(cx + x + math.sin(i / 12 * 2.4) * 12 - i * .2, by + 3 - h * i / 12) for i in range(13)]
        for i in range(12): s.line([P[i], P[i + 1]], "#ab9681", max(2, 6 - i // 3))
        for i in range(12): s.line([(P[i][0] - 1, P[i][1]), (P[i + 1][0] - 1, P[i + 1][1])], "#e6d9c0", 1 if i > 6 else 2)
        s.blob(P[0][0], by + 2, 7, 4, ROCK, .1)
    s.speck("#857061", 40, (cx - 26, by - 50, cx + 32, by)); out.append(s.outline("#2a1c1a")); return out
def props_forest():
    out = []
    for k in range(3):                       # 덤불 벽
        s = S(70 + k); crown(s, cx, by - 7, 9, 9, LEAF, 17, 5); s.speck("#f2ead2" if k != 1 else "#e9c6cf", 5, (cx - 9, by - 15, cx + 8, by - 3)); out.append(s.outline("#172b1c"))
    s = S(80); trunk(s, cx, 9, 4, by - 34, by + 3, BARK, 4); crown(s, cx, by - 46, 28, 22, LEAF, 85, 7); s.speck("#c9a24f", 0, (0, 0, 1, 1)); out.append(s.outline("#172b1c"))
    s = S(81)                                # 거목
    trunk(s, cx, 26, 13, by - 74, by + 4, BARK, 7)
    for P, w in (([(0, -62), (-20, -80), (-42, -88)], 9), ([(3, -62), (22, -78), (44, -86)], 9), ([(0, -60), (2, -96)], 10)): s.line([(cx + a, by + b) for a, b in P], "#4a3527", w); s.line([(cx + a - 2, by + b - 1) for a, b in P], "#7e5f46", w // 3)
    s.blob(cx + 2, by - 34, 6, 9, ramp("#1d1410", "#2a1d15"), 0); s.blob(cx + 2, by - 34, 8, 11, BARK[3:4], 0) if 0 else None
    for x, y, rx, ry, n in ((0, -112, 46, 30, 130), (-42, -92, 30, 21, 70), (42, -90, 30, 21, 70), (0, -88, 40, 17, 70)): crown(s, cx + x, by + y, rx, ry, LEAF2, n, 8)
    s.speck("#eec6cf", 46, (cx - 66, by - 138, cx + 66, by - 74)); s.speck("#6c8f45", 34, (cx - 22, by - 20, cx + 20, by + 3)); out.append(s.outline("#1c2a18"))
    s = S(82)                                # 빛나는 버섯
    TEAL = ramp("#235a62", "#317a7e", "#4a9d98", "#74c2b2", "#a8e0c9", "#dcf6e2")
    for x, y, r, h in ((9, 0, 9, 26), (-10, 1, 11, 20), (1, 5, 7, 11), (17, 5, 5, 8)): s.cyl(cx + x - 2, cx + x + 3, by + y - h, by + y, BONE); s.blob(cx + x + .5, by + y - h, r, r * .7, TEAL, .05, by + y - h + 2); s.line([(cx + x - r + 1, by + y - h + 2), (cx + x + r - 1, by + y - h + 2)], "#dcf6e2"); s.speck("#dcf6e2", 4, (cx + x - r + 2, by + y - h - r * .6, cx + x + r - 2, by + y - h))
    out.append(s.outline("#17333a"))
    s = S(83); s.poly([(cx - 13, by + 4), (cx - 12, by - 32), (cx - 5, by - 41), (cx + 7, by - 38), (cx + 13, by - 28), (cx + 14, by + 4)], GREY[3]); s.poly([(cx + 7, by + 4), (cx + 6, by - 36), (cx + 13, by - 28), (cx + 14, by + 4)], GREY[1]); s.line([(cx - 12, by + 2), (cx - 11, by - 32), (cx - 5, by - 40)], "#c0c3b3", 2); s.speck("#868d83", 20, (cx - 10, by - 34, cx + 6, by)); s.speck("#525855", 24, (cx - 10, by - 34, cx + 12, by))
    P = [(cx - 2 + math.cos(i * .55) * (9 - i * .5), by - 21 + math.sin(i * .55) * (9 - i * .5)) for i in range(17)]; s.line([(a + 1, b + 1) for a, b in P], "#525855"); s.line(P, "#a8e0c9"); s.cap("#6c8f45", 6, .85); s.speck("#6c8f45", 40, (cx - 13, by - 8, cx + 14, by + 4)); out.append(s.outline("#222b24"))
    s = S(84)                                # 돌 등불
    for w, a, b in ((9, 4, -1), (3, -1, -14), (7, -14, -17), (5, -17, -26), (10, -26, -29), (6, -29, -32), (2, -32, -36)): s.cyl(cx - w, cx + w, by + b, by + a, GREY)
    s.poly([(cx - 3, by - 24), (cx + 2, by - 24), (cx + 2, by - 19), (cx - 3, by - 19)], "#f9d98a"); s.line([(cx - 1, by - 24), (cx - 1, by - 19)], "#fff3cc"); s.cap("#6c8f45", 2, .5); out.append(s.outline("#222b24")); return out

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for R in rings:
        t = R["theme"]
        if len(sys.argv) > 1 and t not in sys.argv[1:]: continue
        img, flow = floor(R); Image.fromarray(img).save(OUT / f"{t}.webp", lossless=True, method=6)
        if flow:
            Image.fromarray(np.vstack(flow)).save(OUT / f"{t}-flow.webp", lossless=True, method=6)
            ys, xs = np.where(np.any([f[..., 3] > 0 for f in flow], axis=0))
            print(t, "flow:", [int(v) for v in (xs.min(), ys.min(), xs.max() - xs.min() + 1, ys.max() - ys.min() + 1)])   # duelMapArt.js LOOK 의 flow
        P = globals()[f"props_{t}"](); sh = Image.new("RGBA", (CELL[0] * len(P), CELL[1])); [sh.paste(s.im, (i * CELL[0], 0)) for i, s in enumerate(P)]; sh.save(OUT / f"{t}-props.webp", lossless=True, method=6); print(t, len(P), "칸")
