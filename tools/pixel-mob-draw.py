"""도트 몬스터 원본을 코드로 찍는다(그림 생성 도구 없이) — python3 tools/pixel-mob-draw.py [몹 ...]
몸을 타원 · 팔다리 · 얼굴 조각으로 쌓고 왼쪽 위 빛으로 네 톤을 나눈 뒤 자줏빛 테두리를 두른다. 토끼 · 늑대 · 멧돼지와 같은 화풍이다.
결과 design/pixel-mobs/<몹>.png(48 x 48 칸, 윗줄 일반 · 아랫줄 보스, 오른쪽을 본다, 발밑 y = 45) → 이어서 tools/pixel-mobs.py 를 돌린다."""
import math, os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
N, FOOT = 48, 45
LINE = "28001f"
LIGHT = (-0.42, -0.74, 0.52)
rgb = lambda h: tuple(bytes.fromhex(h)) + (255,)


class Cell:
    """한 칸. 조각을 뒤에서 앞으로 쌓는다. 색 묶음(ramp)은 어두운 색부터 네 개"""

    def __init__(self, dy=0):
        self.p, self.dy = {}, dy

    def _stamp(self, px, ramp, sep):
        for (x, y), c in px.items():
            edge = any((x + a, y + b) not in px and (x + a, y + b) in self.p for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            self.p[x, y] = rgb(ramp[0]) if sep and edge else c

    def _tone(self, nx, ny, ramp, x, y, rough):
        d = nx * LIGHT[0] + ny * LIGHT[1] + math.sqrt(max(0, 1 - nx * nx - ny * ny)) * LIGHT[2]
        if rough:                                   # 털 결 — 짧은 빗금이 톤 경계를 깨뜨린다
            d += rough * (1 if (x + y * 3) % 8 < 2 else -0.4)
        return rgb(ramp[0 if d < -0.12 else 1 if d < 0.36 else 2 if d < 0.84 else 3])

    def ball(self, cx, cy, rx, ry, ramp, rot=0, sep=1, rough=0):
        cy += self.dy
        c, s, px = math.cos(rot), math.sin(rot), {}
        for y in range(N):
            for x in range(N):
                dx, dy = x + 0.5 - cx, y + 0.5 - cy
                u, v = (dx * c + dy * s) / rx, (-dx * s + dy * c) / ry
                if u * u + v * v <= 1:
                    px[x, y] = self._tone(u * c - v * s, u * s + v * c, ramp, x - round(cx), y - round(cy), rough)
        self._stamp(px, ramp, sep)

    def limb(self, pts, ramp, sep=1, rough=0):
        """pts: [(x, y, 반지름), ...] 를 잇는 팔다리"""
        px = {}
        for y in range(N):
            for x in range(N):
                best = None
                for (ax, ay, ar), (bx, by, br) in zip(pts, pts[1:]):
                    ay, by = ay + self.dy, by + self.dy
                    L = (bx - ax) ** 2 + (by - ay) ** 2 or 1
                    t = max(0, min(1, ((x + 0.5 - ax) * (bx - ax) + (y + 0.5 - ay) * (by - ay)) / L))
                    r = ar + (br - ar) * t
                    u, v = (x + 0.5 - ax - (bx - ax) * t) / r, (y + 0.5 - ay - (by - ay) * t) / r
                    if u * u + v * v <= 1 and (best is None or u * u + v * v < best[0]):
                        best = (u * u + v * v, u, v)
                if best:
                    px[x, y] = self._tone(best[1], best[2], ramp, x - round(pts[0][0]), y - round(pts[0][1]), rough)
        self._stamp(px, ramp, sep)

    def dots(self, x0, y0, rows, colors):
        """글자 그림 — 얼굴 · 무기처럼 한 점씩 찍을 것. '.' 은 비움"""
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch != ".":
                    self.p[round(x0) + i, round(y0 + self.dy) + j] = rgb(colors[ch])

    def image(self):
        out = Image.new("RGBA", (N, N))
        for (x, y), c in self.p.items():
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + a, y + b)
                if q not in self.p and 0 <= q[0] < N and 0 <= q[1] < N:
                    out.putpixel(q, rgb(LINE))
        for (x, y), c in self.p.items():
            if 0 <= x < N and 0 <= y < N:
                out.putpixel((x, y), c)
        return out


step = lambda ph: (math.sin(ph) * 4.2, max(0, math.cos(ph)) * 2.6)          # 걸음 — 앞뒤 · 발 들기

# ── 고릴라 ─────────────────────────────
FUR = ("2b2136", "443a52", "665c75", "8e859b")
KFUR = ("1f1626", "322838", "4a3f52", "6a5e74")                              # 고릴라 왕 — 짙은 털 · 은빛 등
SILVER = ("6a6880", "9a9cb4", "c6cad8", "eef1f6")
KEYE = {"e": "ff4a3a", "f": "322838", "g": "4a3f52"}                          # 보스의 붉은 눈
FAR = ("2b2136", "352b42", "443a52", "51465f")
SKIN = ("5a3540", "8d5f62", "b98a7e", "dcb59c")
GC = {"k": "1c0015", "d": "5a3540", "m": "8d5f62", "s": "b98a7e", "l": "dcb59c", "e": "feab07", "f": "443a52", "g": "665c75", "w": "f5f0dd", "r": "7e2740"}
G_FACE = ["..ggggg..", ".dmmmmmm.", "dkkkmkkkk", "dmekmmekm", "dmmmsmmms", ".mslllls.", "msldlldls", "msllllllls"[:9], "mkkkkkkkm", ".mssslsm."]
G_ROAR = ["..ggggg..", ".dmmmmmm.", "dkkkmkkkk", "dmekmmekm", "dmmmsmmms", ".msldlds.", "mkkkkkkkm", "mkwrrrwkm", "mkrrrrrkm", "mkwrrrwkm", ".mkkkkkm."]


def gorilla_head(c, x, y, roar=0, boss=0):
    FUR, GC = (KFUR, {**globals()["GC"], **KEYE}) if boss else (globals()["FUR"], globals()["GC"])
    c.ball(x, y, 7.4, 7.6, FUR, rough=0.12)
    c.ball(x - 1.2, y - 5.2, 5, 3.8, FUR, sep=0)                             # 솟은 정수리
    c.ball(x - 5, y + 1, 1.8, 2.2, SKIN)                                     # 귀
    c.dots(x - 2, y - 4, G_ROAR if roar else G_FACE, GC)


def gorilla_walk(ph=None, boss=0):
    FUR = KFUR if boss else globals()["FUR"]
    sw = lambda o: (0, 0) if ph is None else step(ph + o)
    c = Cell(0 if ph is None else -abs(math.sin(ph)) * 1.2)
    f = -c.dy                                                                # 몸이 들썩여도 발은 땅에
    a, b = sw(math.pi), sw(0)
    c.limb([(13, 31, 5), (12 + a[0] * .6, 38, 4), (12 + a[0], 42 - a[1] + f, 2.6), (15 + a[0], 42.4 - a[1] + f, 2.2)], FAR)
    c.limb([(31, 22, 5), (35 + b[0] * .6, 32, 4), (35 + b[0], 41 - b[1] + f, 3.2), (37 + b[0], 42 - b[1] + f, 2.6)], FAR)
    c.ball(15, 28, 11, 9.5, FUR, -0.35, rough=0.1)                           # 엉덩이
    c.ball(24, 22.5, 13, 11.5, FUR, -0.45, sep=0, rough=0.1)                 # 등 · 어깨
    if boss:
        c.ball(16, 22.5, 10.5, 5.6, SILVER, -0.5, sep=0, rough=0.1)
    c.limb([(12, 32, 6), (13 + b[0] * .6, 38, 4.6), (11 + b[0], 41.6 - b[1] + f, 2.9), (15 + b[0], 42.2 - b[1] + f, 2.4)], FUR, rough=0.1)
    c.ball(15 + b[0], 42.6 - b[1] + f, 3, 2, SKIN)
    gorilla_head(c, 35, 17, 0, boss)
    c.limb([(25, 21, 6.8), (27 + a[0] * .5, 31, 5), (27 + a[0], 39 - a[1] + f, 4.4)], FUR, rough=0.12)
    c.ball(28.5 + a[0], 41.8 - a[1] + f, 4, 2.9, SKIN)                       # 땅을 짚은 주먹
    c.dots(28 + a[0], 42 - a[1] + f, ["d.d"], GC)
    return c.image()


def gorilla_beat(k, boss=0):
    FUR = KFUR if boss else globals()["FUR"]
    c = Cell()
    c.limb([(18, 31, 5.5), (15, 38, 4.6), (15, 42, 2.8), (18, 42.4, 2.4)], FAR)
    c.limb([(28, 31, 5.5), (31, 38, 4.6), (30, 42, 2.8), (34, 42.4, 2.4)], FUR, rough=0.1)
    c.ball(32.5, 42.6, 3.2, 2, SKIN)
    c.ball(23, 27, 11, 11, FUR, rough=0.1)
    c.ball(23, 21.5, 13.4, 9.5, FUR, sep=0, rough=0.1)
    if boss:
        c.ball(13, 17, 5, 5, SILVER, sep=0)
    c.ball(26, 23, 8, 6, SKIN)                                               # 가슴
    c.ball(25.5, 31, 6, 4.6, SKIN, sep=0)
    c.dots(25, 20, ["d", "d", "d", "d", "d"], GC)
    gorilla_head(c, 25.5, 11.5, 1, boss)
    far, near = ((31, 20), (11, 11)) if k == 0 else ((42, 11), (21, 22))     # 한 손은 가슴 · 한 손은 들었다
    c.limb([(35, 18, 5), (42, 21 if k == 0 else 20, 4), (*far, 3.6)], FUR, rough=0.1)
    c.ball(*far, 3.7, 3.4, SKIN)
    c.limb([(12, 18, 5.6), (6.5, 24 if k else 21, 4.5), (*near, 3.8)], FUR, rough=0.1)
    c.ball(*near, 4, 3.6, SKIN)
    return c.image()


# ── 고블린 ─────────────────────────────
GREEN = ("3a4a36", "5b7a45", "8aab5c", "b9d283")
KGREEN = ("2f3d30", "49663a", "6f934c", "9cba6a")                            # 고블린 대장 — 짙은 살빛 · 붉은 두건 · 금 귀걸이
RED = ("5e1f34", "93333f", "c4524c", "e58468")
GFAR = ("2f3b30", "43583a", "5b7a45", "6d8e4e")
VEST = ("4a2530", "74433a", "9c664a", "c08a5f")
SACK = ("6f4440", "a37654", "cda173", "ecd09d")
BC = {"k": "1c0015", "d": "3a4a36", "m": "5b7a45", "s": "8aab5c", "l": "b9d283", "e": "feab07", "y": "fff0a8", "w": "f5f0dd", "p": "c9757a",
      "b": "74433a", "o": "e7c35a", "1": "5c5f7c", "2": "a9b0c6", "3": "f1f4fb", "h": "4a2530", "r": "7e2740"}
EAR_L = ["ss........", "dpss......", ".dppsss...", "..dpppsss.", "...ddpppss", ".....dddss"]
EAR_R = ["......ss", "...ssspd", ".sssppd.", "ssppdd..", "sddd...."]
B_FACE = ["kk....kk..", "mkkk.kkk..", "meyk.eyk..", "mekksekk..", "sssslllls.", "ssssllllls", "kkssmmlls.", "kwkkwkkk..", ".krrrrwk..", "..kkkkk..."]


def dagger(c, x, y, up):
    if up:
        c.dots(x, y - 9, [".......33", "......233", ".....223.", "....223..", "...223...", "o.223....", ".o23.....", ".bo......", "b..o....."], BC)
    else:
        c.dots(x - 1, y - 2, ["..o.........", "bbo222222223", "hho11222233.", "..o........."], BC)


def goblin(ph=None, hit=-1, boss=0):
    GREEN, BC = (KGREEN, {**globals()["BC"], "e": "ff5a3a", "s": KGREEN[2], "l": KGREEN[3], "m": KGREEN[1]}) if boss else (globals()["GREEN"], globals()["BC"])
    sw = lambda o: (0, 0) if ph is None else step(ph + o)
    c = Cell((0 if ph is None else -abs(math.sin(ph)) * 1.3) + (1 if hit == 0 else 0))
    f = -c.dy
    a, b = sw(math.pi), sw(0)
    if hit == 0:
        a, b = (-4, 0), (4, 0)
    lean = 3 if hit == 0 else -1 if hit == 1 else 0
    c.limb([(20, 35, 2.8), (19 + a[0] * .6, 39, 2.2), (19 + a[0], 42.4 - a[1] + f, 2)], GFAR)
    c.ball(21 + a[0], 43 - a[1] + f, 3, 1.7, GFAR)
    c.limb([(26 + lean, 28, 2.4), (30 + lean - a[0] * .4, 32, 2), (31 + lean - a[0] * .5, 34, 1.9)], GFAR)
    c.ball(14 + lean * .5, 28, 6.6, 7.6, SACK, -0.25)                        # 등에 멘 자루
    c.dots(13 + lean * .5, 19, ["h.h", ".h.", "hhh"], BC)
    c.ball(22 + lean * .7, 31, 6.2, 7, VEST)
    c.dots(17 + lean * .7, 34, ["hhhhhhhhhhh", "hhhhhoohhhh"], BC)
    c.limb([(24, 36, 3), (24 + b[0] * .6, 39.5, 2.4), (24 + b[0], 42.4 - b[1] + f, 2.1)], GREEN)
    c.ball(26 + b[0], 43 - b[1] + f, 3.2, 1.8, GREEN)
    c.ball(18 + lean * .6, 37, 2.7, 2.6, SACK)                               # 허리 주머니
    x, y = 25 + lean * 1.3, 20 + (1 if hit == 0 else 0)
    c.dots(x - 16, y - 7, EAR_L, BC)
    c.ball(x, y, 7.6, 6.8, GREEN)
    c.dots(x + 5, y - 7, EAR_R, BC)
    c.dots(x - 1, y - 4, B_FACE, BC)
    if boss:
        c.dots(x - 7, y - 8, ["....rRRRRr....", "..rRRLLLRRRr..", ".rRRLLLRRRRRr.", "rRRRRRRRRRRRRr", "rrrrrrrrrrrrrr"], {"r": RED[0], "R": RED[2], "L": RED[3]})
        c.dots(x - 13, y - 5, ["..rRr", ".rRRr", "rRr.."], {"r": RED[0], "R": RED[2]})
        c.dots(x - 7, y + 1, ["oo", "oo"], BC)
    if hit == 0:                                                             # 찌르기
        c.limb([(21 + lean, 28, 2.8), (28 + lean, 30, 2.3), (34, 30, 2.1)], GREEN)
        dagger(c, 35, 30 - c.dy, 0)
        c.ball(34, 30, 2.3, 2.2, GREEN)
    else:
        hx, hy = (15, 29) if hit == 1 else (29 - b[0] * .5, 34)
        c.limb([(19 + lean, 28, 2.8), (21 if hit < 0 else 11, 33, 2.3), (hx, hy, 2.1)], GREEN)
        if hit == 1:
            dagger(c, hx, hy, 0)
        else:
            dagger(c, hx, hy, 1)
        c.ball(hx, hy, 2.3, 2.2, GREEN)
    return c.image()


WALK = [i * math.pi / 4 for i in range(8)]
MOBS = {
    "gorilla": lambda b: [gorilla_walk(None, b)] + [gorilla_walk(p, b) for p in WALK] + [gorilla_beat(0, b), gorilla_beat(1, b)],
    "goblin": lambda b: [goblin(boss=b)] + [goblin(p, boss=b) for p in WALK] + [goblin(hit=0, boss=b), goblin(hit=1, boss=b)],
}

if __name__ == "__main__":
    for name in sys.argv[1:] or MOBS:
        rows = [MOBS[name](b) for b in (0, 1)]                               # 윗줄 일반 · 아랫줄 보스
        sheet = Image.new("RGBA", (N * len(rows[0]), N * 2))
        for r, cells in enumerate(rows):
            for i, im in enumerate(cells):
                sheet.paste(im, (i * N, r * N))
        sheet.save(f"{ROOT}/design/pixel-mobs/{name}.png", optimize=True)
