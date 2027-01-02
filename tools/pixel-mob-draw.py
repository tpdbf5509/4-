"""도트 몬스터 원본을 코드로 찍는다(그림 생성 도구 없이) — python3 tools/pixel-mob-draw.py [몹 ...]
몸을 타원 · 팔다리 · 얼굴 조각으로 쌓고 왼쪽 위 빛으로 네 톤을 나눈 뒤 자줏빛 테두리를 두른다. 토끼 · 늑대 · 멧돼지와 같은 화풍이다.
결과 design/pixel-mobs/<몹>.png(윗줄 일반 · 아랫줄 보스, 오른쪽을 본다. 48 칸은 발밑 (24, 45), 무기를 치켜드는 몹의 72 칸은 발밑 (36, 67)) → 이어서 tools/pixel-mobs.py 를 돌린다."""
import math, os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
N, BIG, OX, OY = 48, 72, 12, 22                                           # 72 칸도 좌표는 48 칸과 같게 쓰고 왼쪽 12 · 위 22 점을 더 준다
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
        R = math.ceil(max(rx, ry)) + 1
        for y in range(math.floor(cy) - R, math.floor(cy) + R + 1):
            for x in range(math.floor(cx) - R, math.floor(cx) + R + 1):
                dx, dy = x + 0.5 - cx, y + 0.5 - cy
                u, v = (dx * c + dy * s) / rx, (-dx * s + dy * c) / ry
                if u * u + v * v <= 1:
                    px[x, y] = self._tone(u * c - v * s, u * s + v * c, ramp, x - round(cx), y - round(cy), rough)
        self._stamp(px, ramp, sep)

    def limb(self, pts, ramp, sep=1, rough=0):
        """pts: [(x, y, 반지름), ...] 를 잇는 팔다리"""
        px = {}
        R = math.ceil(max(q[2] for q in pts)) + 1
        for y in range(math.floor(min(q[1] for q in pts) + self.dy) - R, math.ceil(max(q[1] for q in pts) + self.dy) + R + 1):
            for x in range(math.floor(min(q[0] for q in pts)) - R, math.ceil(max(q[0] for q in pts)) + R + 1):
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

    def poly(self, pts, ramp, sep=1, fold=0):
        """꼭짓점을 잇는 면 — 천 · 날 · 날개. 가로로 둥글게 톤을 나누고 fold 점마다 주름을 넣는다"""
        px, pts = {}, [(x, y + self.dy) for x, y in pts]
        for y in range(math.floor(min(q[1] for q in pts)), math.ceil(max(q[1] for q in pts)) + 1):
            xs = sorted(ax + (y + 0.5 - ay) * (bx - ax) / (by - ay) for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]) if (ay <= y + 0.5) != (by <= y + 0.5))
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(round(a), max(round(b), round(a) + 1)):
                    u = (x + 0.5 - a) / max(1, b - a) * 2 - 1
                    px[x, y] = self._tone(u * 0.85, -0.3, ramp, x, y, 0) if not fold or (x - round(pts[0][0])) % fold or u < -0.6 else rgb(ramp[0])
        self._stamp(px, ramp, sep)

    def dots(self, x0, y0, rows, colors):
        """글자 그림 — 얼굴 · 무기처럼 한 점씩 찍을 것. '.' 은 비움"""
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch != ".":
                    self.p[round(x0) + i, round(y0 + self.dy) + j] = rgb(colors[ch])

    def image(self, n=N):
        ox, oy = (OX, OY) if n == BIG else (0, 0)
        self.p = {(x + ox, y + oy): c for (x, y), c in self.p.items()}
        out = Image.new("RGBA", (n, n))
        for (x, y), c in self.p.items():
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + a, y + b)
                if q not in self.p and 0 <= q[0] < n and 0 <= q[1] < n:
                    out.putpixel(q, rgb(LINE))
        for (x, y), c in self.p.items():
            if 0 <= x < n and 0 <= y < n:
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


# ── 오크 · 오우거 · 언데드 · 인조 몬스터(1월 3일) — 모두 72 칸 ─────────────────────────────
STEEL = ("4c4d66", "7c8098", "b0b6c6", "e6eaf0")
DSTEEL = ("33334a", "50536c", "757a92", "a4abbd")
GOLD = ("7a4a2c", "b98a3e", "e7c35a", "fff0a8")
WOOD = ("4a2b2c", "70483a", "966a4a", "ba8e62")
LEATHER = ("3b2430", "5c3b38", "80574a", "a47a5e")
BONE = ("6c5f6a", "a89c96", "d8cfba", "f6f1de")
FBONE = ("544a58", "7c727a", "a89c96", "c6bcae")
CLOTH_R = ("541c34", "822c40", "ad4248", "d06c5c")
K = "1c0015"


def crown(c, x, y, ramp=GOLD):
    """머리 위 왕관 — (x, y) 는 밑변 가운데"""
    c.dots(x - 5, y - 5, ["3...3...3", "33.232.33", "322212223", "2r22e22r2", "111111111"], {**{str(i): ramp[i] for i in range(4)}, "r": "c4524c", "e": "8fd0ff"})


def along(x, y, ang):
    """(x, y) 에서 ang 방향으로 t 만큼, 옆으로 s 만큼 간 자리를 돌려주는 함수 — 무기를 기울여 그릴 때 쓴다"""
    co, si = math.cos(ang), math.sin(ang)
    return lambda t, s=0: (x + co * t - si * s, y + si * t + co * s)


def legs(c, ph, far, near, hip, x, r, foot=None):
    """두 다리. 돌려주는 값은 걸음의 앞뒤 흔들림(팔에 쓴다)"""
    f = -c.dy
    a, b = ((0, 0), (0, 0)) if ph is None else (step(ph + math.pi), step(ph))
    return [lambda: _leg(c, x - 4 + a[0], x - 3, hip, a, r, far, foot, f), lambda: _leg(c, x + 4 + b[0], x + 3, hip, b, r, near, foot, f)], a[0], b[0]


def _leg(c, fx, hx, hip, s, r, ramp, foot, f):
    c.limb([(hx, hip, r), ((hx + fx) / 2, (hip + 42) / 2, r * .85), (fx, 42 - s[1] + f, r * .7)], ramp)
    c.ball(fx + 1.4, 43 - s[1] + f, r * .95 + .4, 1.9, foot or ramp)


bounce = lambda ph, k=1.2: 0 if ph is None else -abs(math.sin(ph)) * k

# 오크 — 근육질 초록 몸 · 엄니 · 도끼. 족장은 뿔 투구와 붉은 칠
ORCS = [("3f4634", "62704a", "8a9a62", "b4c088"), ("343f30", "526242", "748656", "9cac78")]
ORCF = ("343a30", "4b553d", "66754c", "7f8e5c")
O_FACE = ["kkkkmskkk.", "msekkmekk.", "mmkkssekss", "mssssslls.", "msdssdlls.", "wmddddddw.", "wwkkkkkww.", ".wkrrrkw..", ".mssllls.."]


def axe(c, x, y, ang, boss):
    p = along(x, y, ang)
    c.limb([(*p(-9), 1.2), (*p(21), 1.2)], WOOD)
    c.poly([p(13, 1), p(11, 8), p(16, 10), p(22, 9), p(21, 1)], STEEL)
    c.poly([p(14, -1), p(12, -7 if boss else -4), p(20, -7 if boss else -4), p(20, -1)], STEEL)


def orc(ph=None, hit=-1, boss=0):
    S, c = ORCS[boss], Cell(bounce(ph) + (1.5 if hit == 1 else 0))
    (far, near), a, b = legs(c, ph, LEATHER, LEATHER, 33, 21, 4.2, DSTEEL if boss else WOOD)
    L = (-2, 4)[hit] if hit >= 0 else 0
    far()
    if hit < 0:
        c.limb([(30, 20, 3.8), (35, 25, 3.2), (37 - a * .3, 28, 2.8)], ORCF)
    c.ball(21 + L * .4, 29, 8.6, 7.4, S)
    c.ball(22 + L, 22, 11, 8.6, S, 0.1, sep=0)
    c.dots(24 + L, 21, ["d......", "ddd..dd", "..ddd.."], {"d": S[1]})               # 가슴 근육
    if boss:
        c.dots(23 + L, 18, ["r..r..r", "r..r..r", ".r..r.."], {"r": "ad4248"})
    c.limb([(13 + L, 17, 1.2), (21 + L * .7, 25, 1.2), (28, 32, 1.2)], LEATHER)          # 어깨끈
    near()
    c.poly([(12, 32), (31, 32), (30, 36), (26, 41), (23, 37), (17, 37), (13, 37)], CLOTH_R if boss else LEATHER)
    c.dots(20, 32, ["ooo", "oko", "ooo"], {"o": GOLD[2], "k": K})
    x, y = 29 + L * 1.3, 12 + (2 if hit == 1 else 0)
    c.ball(x - 5.5, y - 2, 4, 1.8, S, 0.5)                                                # 뾰족귀
    c.ball(x, y, 7.4, 7, S)
    c.dots(x - 2, y - 4, O_FACE, {"k": K, "m": S[1], "s": S[2], "l": S[3], "d": S[0], "e": "ff5a3a" if boss else "feab07", "w": "f6f1de", "r": "7e2740"})
    if boss:
        c.ball(x - 1, y - 5, 7.8, 3.6, DSTEEL)
        c.limb([(x - 6, y - 6, 2), (x - 10, y - 9, 1.5), (x - 10, y - 14, .8)], BONE)
        c.limb([(x + 5, y - 7, 2), (x + 9, y - 10, 1.5), (x + 9, y - 15, .8)], BONE)
    else:
        c.ball(x - 3, y - 7.5, 2.6, 2.6, LINEHAIR)
        c.limb([(x - 4, y - 9, 1.6), (x - 9, y - 8, 1.1)], LINEHAIR)
    if hit == 0:                                                                           # 머리 위로 치켜든다
        axe(c, 23, -3, -2.72, boss)
        c.limb([(31, 17, 4), (34, 7, 3.4), (25, -3, 3)], ORCF)
        c.limb([(13, 18, 5), (11, 7, 4), (19, -4, 3.4)], S)
    elif hit == 1:                                                                         # 내려찍는다
        axe(c, 36, 27, 0.45, boss)
        c.limb([(17, 21, 5.2), (26, 25, 4), (35, 27, 3.4)], S)
    else:
        axe(c, 38 - a * .3, 29, -1.25, boss)
        c.ball(38 - a * .3, 29, 2.9, 2.7, ORCF)
        c.limb([(13, 19, 5.4), (9.5 + a * .4, 26, 4), (11 + a * .8, 32, 3.4)], S)
        c.limb([(9.6 + a * .6, 29, 3.5), (10.4 + a * .7, 31, 3.5)], LEATHER)               # 손목 띠
        c.ball(11.5 + a * .9, 33.5, 3, 2.7, S)
    if boss:
        c.ball(12 + L, 17 if hit != 0 else 15, 5.8, 4.2, DSTEEL, -0.3)                     # 어깨갑옷
    return c.image(BIG)


LINEHAIR = ("1c0015", "2f1f30", "4a3448", "665064")

# 오우거 — 큰 배 · 작은 머리 · 가시 몽둥이. 왕은 왕관
OGRES = [("5c4046", "8c6a58", "bb9673", "e0c398"), ("4a3340", "71534e", "9a7862", "c09e7e")]
OGREF = ("4c3640", "70544c", "957460", "ad8a6e")
R_FACE = ["kkkkmkkk.", "msekmkek.", "mmsslssm.", "msslllls.", "mskkkkkks", "sswkkkwkl", "msslllls."]


def club(c, x, y, ang):
    p = along(x, y, ang)
    c.limb([(*p(-5), 1.8), (*p(7), 2.4), (*p(17), 4.6)], WOOD)
    for t, s in ((10, 4), (15, 6), (11, -4), (16, -6), (22, 0), (14, 0)):
        q = p(t, s)
        c.dots(q[0] - 1, q[1] - 1, [".3", "32"], {"3": BONE[3], "2": BONE[2]})


def ogre(ph=None, hit=-1, boss=0):
    S, c = OGRES[boss], Cell(bounce(ph, 1.4) + (1.5 if hit == 1 else 0))
    (far, near), a, b = legs(c, ph, OGREF, S, 35, 21, 5.2)
    L = (-2, 3)[hit] if hit >= 0 else 0
    far()
    if hit < 0:
        c.limb([(31, 19, 5), (37, 24, 4.2), (37.5 - a * .3, 29, 3.4)], OGREF)
    near()
    c.ball(21 + L * .6, 20, 13, 9.5, S)
    c.ball(21 + L * .3, 28.5, 14, 10.5, S, sep=0)
    c.ball(25 + L * .3, 28.5, 8.4, 7.4, (S[1], S[2], S[3], S[3]), sep=0)                  # 배
    c.dots(28 + L * .3, 29, ["kk"], {"k": S[0]})
    c.poly([(8, 34), (34, 34), (33, 38), (28, 42), (24, 38), (18, 41), (14, 38), (9, 39)], CLOTH_R if boss else LEATHER, fold=5)
    c.limb([(8, 34, 1.2), (34, 34, 1.2)], WOOD)
    x, y = 31 + L * 1.3, 9 + (3 if hit == 1 else 0)
    c.ball(x - 6, y, 2, 2.4, S)
    c.ball(x, y, 6.6, 6.4, S)
    c.ball(x + 2, y + 3.4, 5.2, 3.4, S, sep=0)                                            # 나온 턱
    c.dots(x - 1, y - 3, R_FACE, {"k": K, "m": S[1], "s": S[2], "l": S[3], "e": "ff5a3a" if boss else "feab07", "w": "f6f1de"})
    if boss:
        crown(c, x, y - 4)
    else:
        c.dots(x - 3, y - 8, ["k..k.", "kk.kk", ".kkk."], {"k": LINEHAIR[1]})
    if hit == 0:
        club(c, 23, -3, -2.75)
        c.limb([(33, 17, 5), (36, 6, 4.2), (25, -3, 3.6)], OGREF)
        c.limb([(11, 17, 6), (8, 6, 5), (18, -4, 4)], S)
    elif hit == 1:
        club(c, 36, 28, 0.45)
        c.limb([(15, 20, 6.2), (26, 26, 4.8), (35, 28, 4)], S)
    else:
        club(c, 37.5 - a * .3, 30, 0.45 if ph is None else 0.45 + math.sin(ph) * .08)
        c.ball(37.5 - a * .3, 30, 3.5, 3.2, OGREF)
        c.limb([(10, 18, 6.4), (6 + a * .4, 26, 5), (7 + a * .8, 33, 4)], S)
        c.ball(7.5 + a * .9, 35, 3.7, 3.2, S)
    return c.image(BIG)


# 스켈레톤 — 쇠투구 · 푸른 눈빛 · 낡은 검. 킹은 금관과 붉은 망토
RIBS = ["332222221..", "3kkkkkkk2..", "333222222..", ".kkkkkkk1..", ".33222221..", "..kkkkk1...", "..332221...", "...k21k....", "...332.....", "...k21....."]
SKULL = ["333322221", "33kk22kk1", "3kbbkkbbk", "3kbBkkbBk", "322kk22k1", ".3322k221", ".k3k2k2k.", "..3.2.2.."]


def sword(c, x, y, ang, n=19):
    p = along(x, y, ang)
    c.poly([p(2, -1.6), p(n - 2, -1.6), p(n + 1, 0), p(n - 2, 1.6), p(2, 1.6)], STEEL)
    c.limb([(*p(1.5, -3.4), 1), (*p(1.5, 3.4), 1)], GOLD)
    c.limb([(*p(-3), 1), (*p(0), 1)], WOOD)


def skeletal(ph=None, hit=-1, boss=0):
    c = Cell(bounce(ph) + (1 if hit == 0 else 0))
    f = -c.dy
    a, b = ((-3, 0), (4, 0)) if ph is None else (step(ph + math.pi), step(ph))
    L = 2 if hit == 0 else -1 if hit == 1 else 0
    if boss:
        sw = 0 if ph is None else math.sin(ph) * 2
        c.poly([(17 + L, 21), (29 + L, 21), (26, 36), (15 - sw, 42), (11 - sw, 39), (7 - sw, 41)], CLOTH_R, fold=5)
    for s, ramp, o in ((a, FBONE, -2), (b, BONE, 2)):
        x = 22 + o + s[0]
        c.limb([(22 + o * .7, 35, 1.5), (23 + o * .7 + s[0] * .7, 39, 1.3), (x, 43 - s[1] + f, 1.3)], ramp)
        c.ball(x + 1.5, 43.6 - s[1] + f, 2.7, 1.4, ramp)
    c.limb([(28 + L, 24, 1.6), (32 + L - b[0] * .3, 29, 1.4), (33 + L, 32, 1.6)], FBONE)
    rb = {"1": BONE[1], "2": BONE[2], "3": BONE[3], "k": "3a2c3e"}
    c.dots(18 + L, 23, RIBS, rb)
    c.ball(22, 34, 4.4, 2.6, BONE)
    c.dots(21, 34, ["k.k"], rb)
    x, y = 25 + L * 1.5, 15
    c.ball(x, y, 7.2, 6.6, BONE)
    c.dots(x - 2, y - 2, SKULL, {**{str(i): BONE[i] for i in range(4)}, "k": "2a1c30", "b": "5fa8e0", "B": "d8f2ff"})
    c.ball(x - .5, y - 4.2, 8, 4.4, DSTEEL)                                               # 투구
    c.limb([(x - 7.4, y - 2, 1.3), (x - 7, y + 3, 1.3)], DSTEEL)
    if boss:
        crown(c, x, y - 6)
    else:
        c.dots(x + 2, y - 7, ["3", "2", "2", "1", "1", "1"], {"1": STEEL[1], "2": STEEL[2], "3": STEEL[3]})
    sh = (18 + L, 24)
    hx, hy, ang = (35, 27, 0.02) if hit == 0 else (12, 21, -2.5) if hit == 1 else (28 - b[0] * .5, 33, -0.85)
    sword(c, hx, hy, ang, 22 if boss else 18)
    c.limb([(*sh, 1.7), ((sh[0] + hx) / 2 - (0 if hit == 0 else 3), (sh[1] + hy) / 2 + 2, 1.4), (hx, hy, 1.7)], BONE)
    c.ball(sh[0] - .5, sh[1] - 1, 4, 3, DSTEEL, -0.3)                                     # 어깨갑옷
    return c.image(BIG)


# 좀비 — 구부정한 몸 · 해진 옷 · 앞으로 뻗은 두 팔. 군주는 썩은 갑옷과 붉은 눈
ZOMB = [("414d48", "65785c", "90a478", "bccb9c"), ("36423e", "546850", "788e66", "a0b486")]
ZOMF = ("37413f", "4f5f4e", "6b7e60", "82966e")
RAG = ("3f3038", "624d4a", "86705f", "a99378")
Z_FACE = ["mmsmssls.", "kkksskkk.", "kyyksyyk.", "kykksykk.", "mkkskkss.", "msssssll.", "mkkkkkks.", "mkwrwrks.", ".kkkkkk..", ".msslls.."]


def zombie(ph=None, hit=-1, boss=0):
    S, c = ZOMB[boss], Cell(bounce(ph, .8))
    (far, near), a, b = legs(c, ph, RAG, RAG, 35, 20, 3.1, S)
    L = (-1, 4)[hit] if hit >= 0 else 0
    sway = 0 if ph is None else math.sin(ph) * 1.2
    ux, uy = (37, 10) if hit == 0 else (41 + L, 28 if hit == 1 else 25 + sway)
    c.limb([(27 + L, 23, 2.8), ((27 + ux) / 2 + 1, (23 + uy) / 2, 2.3), (ux, uy, 2)], ZOMF)
    c.dots(ux + 1, uy - 2, ["s.s", "ss.", "sss"], {"s": ZOMF[3]})
    far()
    near()
    c.ball(20 + L * .5, 28, 8, 9, RAG, 0.35)
    c.dots(21 + L * .5, 28, ["ss.s", "ksss", "ssk.", ".ss."], {"s": S[2], "k": "7e2740"})     # 찢어진 옷 사이
    c.poly([(13, 34), (27, 34), (28, 39), (25, 37), (23, 41), (20, 37), (17, 40), (15, 37), (12, 39)], RAG)
    x, y = 27 + L * 1.5, 16 + (1 if hit == 1 else 0) + sway * .3
    c.ball(x - 6.4, y + 1, 1.8, 2.4, S)
    c.ball(x, y, 7.4, 7.4, S, 0.15)
    eye = "ff5a3a" if boss else "fff0a8"
    c.dots(x - 2, y - 4, Z_FACE, {"k": "2a1c24", "m": S[1], "s": S[2], "l": S[3], "y": eye, "w": "f6f1de", "r": "7e2740"})
    c.dots(x - 6, y - 9, [".hh..h...", "hhhhhhh..", "hhh.hhhh.", "hh....h.."], {"h": LINEHAIR[2]})
    if boss:
        c.dots(x - 5, y - 5, ["112333321", "1k1kk1k11"], {"1": DSTEEL[1], "2": DSTEEL[2], "3": DSTEEL[3], "k": DSTEEL[0]})
        crown(c, x - .5, y - 5, DSTEEL)
    hx, hy = (30, 6) if hit == 0 else (38 + L * 1.2, 33 if hit == 1 else 30 - sway)
    sh = (16 + L, 24)
    c.limb([(*sh, 3.4), ((sh[0] + hx) / 2, (sh[1] + hy) / 2 + (0 if hit == 0 else 1.5), 2.7), (hx, hy, 2.3)], S)
    c.limb([(*sh, 3.7), (sh[0] + (hx - sh[0]) * .3, sh[1] + (hy - sh[1]) * .3, 3.2)], RAG)
    c.dots(hx + 1, hy - 2, ["ll.l", "sss.", "ssll", "s..."], {"s": S[2], "l": S[3]})
    if boss:
        c.ball(15 + L, 22, 5.6, 4.4, DSTEEL, -0.3)
        c.limb([(13 + L, 19, 1.2), (11 + L, 14, .7)], BONE)
    return c.image(BIG)


# 언데드 마법사 — 보랏빛 로브 · 해골 얼굴 · 영혼구슬 지팡이. 리치는 뼈 왕관과 큰 구슬
ROBES = [("36264e", "56407a", "7c62a4", "a58ccb"), ("261c42", "3f2c66", "5f458e", "8668b6")]
N_FACE = [".3332222.", "33322222.", "3kk32kk2.", "3kgk2kgk.", "3kkk2kkk.", ".332k222.", ".k3k2k2..", "..3.2.2.."]


def orb(c, x, y, r, boss):
    O = ("8a3fb0", "c870e0", "f0b4ff", "ffffff") if boss else ("5a5ab8", "8a94e4", "c4d4ff", "ffffff")
    c.ball(x, y, r, r, O)


def necro(ph=None, hit=-1, boss=0):
    V, c = ROBES[boss], Cell(0 if ph is None else -1 - math.sin(ph) * .9)
    w = 0 if ph is None else math.sin(ph) * 2
    hx, hy = (36, 12) if hit == 0 else (38, 24) if hit == 1 else (36, 27)
    f = -c.dy
    c.limb([(26, 24, 3), (31, 26 if hit else 20, 2.8), (hx, hy, 2.6)], V)                    # 지팡이 든 팔
    c.poly([(16, 20), (29, 20), (32, 32), (35 - w, 44 + f), (31 - w, 42), (27 - w, 44 + f), (22 - w, 42), (17 - w, 44 + f), (13 - w, 42), (8 - w, 44 + f), (13, 32)], V, fold=6)
    c.poly([(21, 23), (26, 23), (28 - w * .5, 42), (22 - w * .7, 42)], ("6f4a2e", "a87c40", "d4ac58", "f0d690") if boss else (V[1], V[2], V[3], V[3]))   # 앞섶
    c.limb([(14, 32, 1.1), (31, 32, 1.1)], GOLD if boss else LEATHER)
    c.ball(22.5, 21, 8.6, 4.6, V)                                                          # 어깨 망토
    x, y = 24 + (1 if hit == 1 else 0), 13
    c.limb([(x - 2, y - 4, 4.6), (x - 6, y - 8, 2.4), (x - 10, y - 8, 1)], V)                # 뒤로 접힌 두건 끝
    c.ball(x - 1, y, 8.4, 8, V, sep=0)
    c.ball(x + 2, y + .5, 5.6, 5.8, ("1c0f2c",) * 4, sep=0)
    c.dots(x - 2, y - 4, N_FACE, {"2": BONE[2], "3": BONE[3], "k": "1c0f2c", "g": "ff9af0" if boss else "9fe0ff"})
    if boss:
        c.dots(x - 7, y - 12, ["3....3....3", "3...33...3.", "23..23..23.", "223223223..", "1222222221."], {str(i): BONE[i] for i in range(4)})
    top = hy - 20 if hit == 0 else hy - 21
    lean = 5 if hit == 1 else 0
    c.limb([(hx - lean * .8, min(44, hy + 17) + (f if hit < 0 else 0), 1.1), (hx + lean, top + 4, 1.1)], WOOD)
    c.limb([(hx + lean - 3.5, top + 1, 1), (hx + lean - 2, top + 5, 1.1), (hx + lean + 2, top + 5, 1.1), (hx + lean + 3.5, top + 1, 1)], WOOD)
    orb(c, hx + lean, top, (4.8 if hit >= 0 else 3.8) + boss, boss)
    c.ball(hx, hy, 2.4, 2.2, BONE)
    c.limb([(17, 23, 3.4), (16, 29, 3.2), (22, 31, 2.8)] if hit != 1 else [(17, 23, 3.4), (23, 27, 3.2), (30, 27, 2.8)], V)   # 가까운 소매
    c.ball(*((23.5, 31.5) if hit != 1 else (32, 27)), 2, 1.9, BONE)
    return c.image(BIG)


# 골렘 — 이끼 낀 바위 몸 · 큰 주먹 · 가슴의 핵. 고대 골렘은 금빛 룬
ROCKS = [("4a4752", "74707a", "a19c9c", "cfcabe"), ("4c4046", "776658", "a39078", "d0bf9c")]
ROCKF = ("3c3a46", "5c5864", "7e7a80", "9a969a")
MOSS = ("4a5a42", "6c8254", "94a86c", "bcca90")


def rock(c, x, y, rx, ry, ramp, sep=1):
    """모난 바위 — 여덟모 면에 밝은 윗면과 금을 넣는다"""
    c.poly([(x - rx, y - ry * .45), (x - rx * .5, y - ry), (x + rx * .55, y - ry), (x + rx, y - ry * .4), (x + rx, y + ry * .5), (x + rx * .5, y + ry), (x - rx * .6, y + ry), (x - rx, y + ry * .4)], ramp, sep)
    c.poly([(x - rx * .75, y - ry * .5), (x - rx * .4, y - ry), (x + rx * .4, y - ry), (x + rx * .1, y - ry * .45)], (ramp[2], ramp[3], ramp[3], ramp[3]), 0)
    for i in range(round(ry * .8)):
        c.p[round(x + rx * .35 + (i // 2) % 2), round(y + c.dy + ry * .1 + i)] = rgb(ramp[0])


def golem(ph=None, hit=-1, boss=0):
    ROCKF = ("3e3440", "5e4e4c", "83705f", "a4917a") if boss else globals()["ROCKF"]
    S, c = ROCKS[boss], Cell(bounce(ph, 1.4) + (2 if hit == 1 else 0))
    f = -c.dy
    a, b = ((0, 0), (0, 0)) if ph is None else (step(ph + math.pi), step(ph))
    glow = {"1": "ffd98a", "2": "ffae4a", "3": "fff6d8"} if boss else {"1": "ff9a5a", "2": "e0603c", "3": "ffe2a8"}
    L = 3 if hit == 1 else 0
    for s, x, ramp in ((a, 15, ROCKF), (b, 27, S)):
        if x == 15:
            far = ((40, -6), (39, 6)) if hit == 0 else ((42, 34), (38, 25)) if hit == 1 else ((39 - a[0] * .5, 31), (37, 21))
            rock(c, *far[1], 4.4, 6, ROCKF)
            rock(c, *far[0], 6, 5.6, ROCKF)
        rock(c, x + s[0] * .5, 35.5, 5, 4.6, ramp)
        rock(c, x + s[0], 41 - s[1] + f, 6, 3.9, ramp)
    rock(c, 21 + L, 29, 9.5, 5.6, S)
    rock(c, 22 + L, 19, 14, 10.5, S)
    c.dots(11 + L, 21, ["...k....", "..k.....", "..kk....", "....k...", "...k....", "..k....."], {"k": S[0]})     # 갈라진 금
    c.dots(30 + L, 11, ["..k", ".k.", ".k.", "k..", ".k."], {"k": S[0]})
    c.ball(25 + L, 20, 4.6, 4.6, (glow["2"],) * 4)
    c.dots(22 + L, 17, ["..1.1..", ".13331.", "1333331", "1333331", ".13331.", "..1.1.."], glow)
    if boss:
        c.dots(13 + L, 15, ["1...", "1.1.", ".1.1", "1.1.", "1...", "1111"], glow)
        c.dots(17 + L, 28, ["1.1.1.1", "11.1.11"], glow)
    x, y = 27 + L * 1.5, 5 + (3 if hit == 1 else 0)
    rock(c, x, y, 6.6, 5.6, S)
    c.dots(x - 2, y - 1, ["kkkkkkkkk", "k13kk13kk", "k11kk11kk", ".kkkkkkk."], {**glow, "k": "28202c"})
    c.ball(12 + L, 10, 6, 2.6, MOSS, -0.15, rough=.2)                                      # 어깨 · 머리의 이끼
    c.dots(8 + L, 12, ["m.m..m.", "m....m."], {"m": MOSS[1]})
    c.ball(x - 2, y - 5.2, 3.6, 1.6, MOSS, rough=.2)
    if boss:
        for dx in (-4, 3):
            c.poly([(x + dx - 1.6, y - 5), (x + dx, y - 12), (x + dx + 2, y - 5)], GOLD)
    near = ((3, -7), (6, 5)) if hit == 0 else ((33, 37), (22, 29)) if hit == 1 else ((5 + a[0] * .7, 33), (7 + a[0] * .3, 22))
    rock(c, *near[1], 5, 7, S)
    rock(c, *near[0], 7, 6.4, S)
    c.dots(near[0][0] - 3, near[0][1] + 2, ["k..k..k", "k..k..k"], {"k": S[0]})
    return c.image(BIG)


# 키메라 — 사자 몸 · 사자와 염소 머리 · 뱀 꼬리. 왕은 박쥐 날개
LIONS = [("7a4438", "b0704a", "dba266", "f6d296"), ("663532", "97563e", "c48452", "e6b47a")]
LIONF = ("5e3634", "875240", "ac764e", "c48e60")
MANE = [("4c2230", "743a34", "9c5840", "c07c50"), ("33172a", "54262e", "7c3c34", "a45a40")]
GOAT = ("726470", "a89a98", "d6ccbc", "f4eee0")
SNAKE = ("37503c", "54784a", "7fa05c", "b4c880")
WING = ("2f1d38", "4c3050", "6c486a", "90688a")
L_FACE = [".llll....", "kkkslkk..", "sekkslek.", "sslllllll", "mslllkkkk", "mssllwkkw", "mswkkkkk.", ".sswwww.."]
L_ROAR = [".llll....", "kkkslkk..", "sekkslek.", "sslllllll", "mslllkkkk", "mkwrrrwk.", "mkrrrrrk.", "mkrpprrk.", "mkwppwk..", ".ssssss.."]
GT_FACE = ["sssll..", "skkllk.", "skelllk", ".sslll.", ".msslld", "..mssd.", "..ww..."]


def chimera(ph=None, hit=-1, boss=0):
    S, M = LIONS[boss], MANE[boss]
    c = Cell(bounce(ph, 1.5))
    f = -c.dy
    sw = lambda o: (0, 0) if ph is None else (step(ph + o)[0] * 1.2, step(ph + o)[1])
    L = (-3, 5)[hit] if hit >= 0 else 0
    wag = 0 if ph is None else math.sin(ph) * 1.5
    if boss:                                                                               # 접었다 펴는 날개
        k = -4 if hit == 0 else wag
        c.poly([(18, 24), (10, 4 + k), (-2, -7 + k), (-3, 2 + k), (-8, 3 + k), (-5, 10 + k), (-7, 15 + k), (3, 17), (6, 24)], WING)
        for q in ((-2, -6), (-7, 4), (-6, 14)):
            c.limb([(12, 20, 1.1), (q[0], q[1] + k, .8)], (WING[0],) + WING[2:] + (WING[3],))
    c.limb([(4, 28, 2.6), (-3, 25, 2.4), (-6, 18 + wag, 2.2), (-3, 12 + wag, 2.1), (-5, 7 + wag, 2)], SNAKE)   # 뱀 꼬리
    c.ball(-4, 4.5 + wag, 4, 2.7, SNAKE)
    c.dots(-3, 3 + wag, ["ek", "..", "rrr", "...r"], {"e": "ffd23a", "k": K, "r": "c4524c"})
    for hx, o, ramp in ((9, math.pi, LIONF), (29 + L * .5, 0, LIONF)):
        s = sw(o)
        c.limb([(hx, 30, 4), (hx - 1 + s[0] * .6, 37, 3), (hx + s[0], 42 - s[1] + f, 2.4)], ramp)
        c.ball(hx + 1.5 + s[0], 43 - s[1] + f, 3.2, 1.9, ramp)
    c.ball(8, 28, 7.5, 7.4, S)
    c.ball(18 + L * .3, 27.5, 14, 7, S, sep=0)
    c.ball(19, 32, 9, 2.4, (S[1], S[2], S[3], S[3]), sep=0)
    c.ball(29 + L * .7, 27, 8, 8.4, S, sep=0)
    gx, gy = 17 + L * .4, 8 + (0 if hit != 1 else 1)                                       # 염소 머리
    c.limb([(15, 23, 4), (gx - 1, 14, 3)], GOAT)
    c.limb([(gx - 1, gy - 2, 1.6), (gx - 5, gy - 7, 1.3), (gx - 9, gy - 6, .8)], LEATHER)
    c.ball(gx, gy, 4.6, 4.2, GOAT)
    c.ball(gx - 4.5, gy + 1.4, 2.6, 1.3, GOAT, -0.3)
    c.dots(gx, gy - 3, GT_FACE, {"s": GOAT[2], "l": GOAT[3], "m": GOAT[1], "d": "b06a70", "k": K, "e": "ff5a3a" if boss else "feab07", "w": GOAT[2]})
    c.limb([(gx + 1, gy - 3, 1.7), (gx - 1, gy - 9, 1.3), (gx - 5, gy - 11, .8)], LEATHER)
    for hx, o in ((6, 0), (33 + L * .5, math.pi)):
        s = sw(o)
        if hit == 1 and hx > 30:
            s = (4, 1)
        c.limb([(hx, 31, 4.6 if hx > 30 else 5.4), (hx - 1 + s[0] * .6, 37, 3.3), (hx + s[0], 42 - s[1] + f, 2.6)], S)
        c.ball(hx + 1.8 + s[0], 43 - s[1] + f, 3.6, 2, S)
        c.dots(hx + 3 + s[0], 43 - s[1] + f, ["k.k"], {"k": S[0]})
    x, y = 38 + L, 22 + (2 if hit == 1 else -1 if hit == 0 else 0)
    c.ball(x - 1.5, y + 1, 10.4, 10.6, M, rough=.28)                                       # 갈기
    for i in range(9):
        t = math.pi * (.35 + i * .165)
        c.ball(x - 1.5 + math.cos(t) * 10, y + 1 + math.sin(t) * 10, 2.3, 2.1, M, sep=0, rough=.2)
    c.ball(x - 1, y - 6, 2, 2, S)
    c.ball(x + 3, y + .6, 6, 6, S)
    c.dots(x, y - 4, L_ROAR if hit >= 0 else L_FACE, {"k": K, "s": S[2], "l": S[3], "m": S[1], "e": "ff5a3a" if boss else "feab07", "w": "f6f1de", "r": "7e2740", "p": "d8707a"})
    return c.image(BIG)


# 포식거미 — 짙은 보랏빛 몸 · 붉은 눈 여럿 · 여덟 다리. 여왕은 등의 붉은 무늬와 왕관 같은 가시
SPID = [("2c2238", "493a5a", "6c5a80", "9684a8"), ("291a34", "462a50", "6e4272", "9c689a")]
SPIDF = ("231b2e", "372b46", "4d3e60", "625176")
TIP = ("54304a", "8a4a5c", "c07068", "e49a80")


def spider(ph=None, hit=-1, boss=0):
    S, c = SPID[boss], Cell(0 if ph is None else -abs(math.sin(ph)) * .8)
    f = -c.dy
    L = (-3, 4)[hit] if hit >= 0 else 0
    up = hit == 0

    def leg(i, near):
        """i 0 · 1 뒷다리, 2 · 3 앞다리"""
        ramp, r = (S, 1.8) if near else (SPIDF, 1.5)
        s = (0, 0) if ph is None else step(ph + i * math.pi * .5 + (0 if near else math.pi))
        bx, kx, ky, tx = ((17, 0, 10, -9), (20, 10, 9, 1), (24, 35, 10, 44), (27, 42, 12, 51))[i]
        bx, kx, ky, tx, ty = bx + L * .5, kx + s[0] * .4, ky, tx + s[0] * .8, 44 - s[1] * 1.3 + f
        if not near:
            kx, ky, tx, ty = kx + 3, ky - 2, tx + 3, ty - 2
        if i == 3 and hit >= 0:
            kx, ky, tx, ty = (43, 14, 49, -1) if hit == 0 else (46, 17, 55, 42)            # 앞다리를 들었다 내리찍는다
        mx, my = kx + (tx - kx) * .6, ky + (ty - ky) * .55
        c.limb([(bx, 28, r + .3), (kx, ky, r), (mx, my, r * .8)], ramp)
        c.limb([(mx, my, r * .8), (tx, ty, .9)], TIP if near else ramp, sep=0)

    for i in range(4):
        leg(i, 0)
    leg(0, 1)
    leg(1, 1)
    c.ball(7 + L * .3, 24, 12.5, 10.4, S, -0.2, rough=.12)                                 # 배
    mark = {"r": "d8483c", "R": "ff8a66", "d": "8a2438"}
    c.dots(4 + L * .3, 17, ["...rRr...", "..rRRRr..", ".drRRRrd.", "..drRrd..", "...drd...", "..drRrd..", ".drRRRrd.", "..drrrd..", "...ddd..."] if boss
           else ["..rRr..", ".drrrd.", "..ddd..", "...d...", "..rRr..", "..ddd.."], mark)
    c.ball(22 + L * .6, 28, 6, 5.4, S)                                                     # 가슴
    leg(2, 1)
    d = 2 if hit == 1 else 0
    for x, o in ((32, 0), (36, 1)):                                                        # 독니
        c.limb([(x + L, 35, 1.9), (x + 2 + L + d, 39, 1.4), (x + L + d, 42, .8)], BONE if o else FBONE)
    c.ball(32 + L, 30, 7.4, 6.6, S)
    if boss:
        for i, h in enumerate((4, 7, 4)):                                                  # 왕관 같은 가시
            c.limb([(28 + L + i * 3.4, 25, 1.4), (27 + L + i * 3.4, 23 - h, .7)], BONE)
    c.dots(30 + L, 26, ["rr...rr.", "rRrrrRWr", ".rrRWrrr", ".rrRRrr.", "..rrr.rR"], {"r": "8a2438", "R": "ff5a3a", "W": "ffe0c0"})
    leg(3, 1)
    return c.image(BIG)


WALK = [i * math.pi / 4 for i in range(8)]
MOBS = {
    "gorilla": lambda b: [gorilla_walk(None, b)] + [gorilla_walk(p, b) for p in WALK] + [gorilla_beat(0, b), gorilla_beat(1, b)],
    "goblin": lambda b: [goblin(boss=b)] + [goblin(p, boss=b) for p in WALK] + [goblin(hit=0, boss=b), goblin(hit=1, boss=b)],
}
for fn in (orc, ogre, skeletal, zombie, necro, golem, chimera, spider):
    MOBS[fn.__name__] = lambda b, fn=fn: [fn(boss=b)] + [fn(p, boss=b) for p in WALK] + [fn(hit=0, boss=b), fn(hit=1, boss=b)]

if __name__ == "__main__":
    for name in sys.argv[1:] or MOBS:
        rows = [MOBS[name](b) for b in (0, 1)]                               # 윗줄 일반 · 아랫줄 보스
        n = rows[0][0].width
        sheet = Image.new("RGBA", (n * len(rows[0]), n * 2))
        for r, cells in enumerate(rows):
            for i, im in enumerate(cells):
                sheet.paste(im, (i * n, r * n))
        sheet.save(f"{ROOT}/design/pixel-mobs/{name}.png", optimize=True)
