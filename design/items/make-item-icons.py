"""전용 그림이 없던 물품 도트 아이콘(12월 29일 사용자 「빈 아이템들 도트로 뽑아줘」).
40×40 도트로 찍어 4배로 키운다. 8열 × 6행 → public/assets/game/rpg/items/item-icons-2.webp
빛은 왼쪽 위. 덩어리는 가장자리에서 솟은 높이로 다섯 단계 명암을 매기고 어두운 테두리를 두른다(거래 물품 그림과 같은 결).
칸 차례는 src/game/itemIconData.js ITEM_ICONS 와 같다. 실행: python3 design/items/make-item-icons.py"""
import colorsys, math, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

N, SS, UP, COLS, ROWS = 40, 8, 4, 8, 6
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../public/assets/game/rpg/items/item-icons-2.webp")
INK = (26, 18, 22)

def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def ramp(h):
    r, g, b = (v / 255 for v in rgb(h)); H, S, V = colorsys.rgb_to_hsv(r, g, b); out = []
    for dv, ds, warm in ((.36, 1.25, -.35), (.58, 1.18, -.2), (.8, 1.08, -.08), (1.0, 1.0, 0), (1.18, .72, .1), (1.4, .3, .1)):
        c = np.array(colorsys.hsv_to_rgb(H, min(1, S * ds), min(1, V * dv)))
        c = c * (1 - abs(warm) * .4) + np.array((1, .95, .8) if warm > 0 else (.16, .08, .24)) * abs(warm) * .4
        out.append(tuple(int(min(1, v) * 255) for v in c))
    return out

class Ico:
    def __init__(s): s.a = np.zeros((N, N, 4), np.uint8)
    def mask(s, fn):
        im = Image.new("L", (N * SS, N * SS)); fn(ImageDraw.Draw(im))
        return np.asarray(im.resize((N, N), Image.BOX)) > 127
    def poly(s, pts): return s.mask(lambda d: d.polygon([(x * SS, y * SS) for x, y in pts], fill=255))
    def ell(s, x, y, rx, ry=None, rot=0):
        ry = ry or rx; c, k = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        return s.poly([(x + rx * math.cos(t) * c - ry * math.sin(t) * k, y + rx * math.cos(t) * k + ry * math.sin(t) * c) for t in np.linspace(0, 2 * math.pi, 64)])
    def line(s, pts, w):
        def fn(d):
            q = [(x * SS, y * SS) for x, y in pts]; d.line(q, fill=255, width=int(w * SS), joint="curve")
            for x, y in q: d.ellipse((x - w * SS / 2, y - w * SS / 2, x + w * SS / 2, y + w * SS / 2), fill=255)
        return s.mask(fn)
    def curve(s, p0, p1, p2, w, w1=None, n=24):          # 굵기가 변하는 곡선
        m = np.zeros((N, N), bool)
        q = [((1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * p1[1] + t * t * p2[1], w + ((w if w1 is None else w1) - w) * t) for t in np.linspace(0, 1, n)]
        for a, b in zip(q, q[1:]): m |= s.line([a[:2], b[:2]], max(1.1, a[2]))
        return m
    def put(s, m, c): s.a[m] = (*c, 255)
    def ink(s, m, c=INK):
        ring = nd.binary_dilation(m) & ~m; s.put(ring, c)
    def dome(s, m, col, r=5, out=True, lo=0, hi=5):      # 둥근 덩어리
        if out: s.ink(m)
        h = np.minimum(nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1], r) / r; h = np.sqrt(np.clip(1 - (1 - h) ** 2, 0, 1)) * r * .8
        h = nd.gaussian_filter(h, .7); gy, gx = np.gradient(h); n = np.sqrt(gx ** 2 + gy ** 2 + 1)
        li = (gx * .55 + gy * .75 + .62) / n; k = np.clip(np.round(1.0 + li * 3.4), lo, hi).astype(int); R = ramp(col)
        for i in range(6): s.put(m & (k == i), R[i])
        return m
    def flat(s, m, col, t=3, out=False):
        if out: s.ink(m)
        s.put(m, ramp(col)[t]); return m
    def facets(s, hull, col, parts):                     # 깎인 면 — (점들, 밝기)
        m = s.poly(hull); s.ink(m); s.put(m, ramp(col)[2])
        for pts, t in parts: s.put(s.poly(pts) & m, ramp(col)[t])
        return m
    def dots(s, pts, c):
        c = rgb(c) if isinstance(c, str) else c
        for x, y in pts: s.a[int(y), int(x)] = (*c, 255)
    def spark(s, x, y, c="#fffbe8", r=2):
        s.dots([(x + i, y) for i in range(-r, r + 1)] + [(x, y + i) for i in range(-r, r + 1)], c)
    def crop(s, m): s.a[~m] = 0

def star(cx, cy, R, r, n=5, rot=-90): return [(cx + (R if i % 2 == 0 else r) * math.cos(math.radians(rot + i * 180 / n)), cy + (R if i % 2 == 0 else r) * math.sin(math.radians(rot + i * 180 / n))) for i in range(n * 2)]
def ring(i, x, y, R, r): return i.ell(x, y, R) & ~i.ell(x, y, r)
def crystal(i, cx, top, bot, w, col, lean=0):
    sh, lo = top + w * .9, bot - w * .7; q = lambda x, y: (cx + x + lean * (bot - y) / (bot - top), y)
    i.facets([q(0, top), q(w, sh), q(w, lo), q(0, bot), q(-w, lo), q(-w, sh)], col, [
        ([q(0, top), q(-w, sh), q(-w * .25, sh + 1.5)], 5), ([q(0, top), q(w, sh), q(-w * .25, sh + 1.5)], 3),
        ([q(-w, sh), q(-w * .25, sh + 1.5), q(-w * .25, lo + 1), q(-w, lo)], 4), ([q(-w * .25, sh + 1.5), q(w, sh), q(w, lo), q(-w * .25, lo + 1)], 2),
        ([q(w * .5, sh + .5), q(w, sh), q(w, lo), q(w * .5, lo)], 1), ([q(-w, lo), q(-w * .25, lo + 1), q(0, bot)], 2), ([q(-w * .25, lo + 1), q(w, lo), q(0, bot)], 0)])
def flame(i, k=1, cx=20, by=36, cols=("#d8481e", "#f58a2a", "#ffd65a")):
    f = lambda s, dy: [(cx + x * k * s, by - dy + y * k * s) for x, y in [(0, 0), (-7, -1), (-11, -7), (-10, -14), (-7, -19), (-6, -14), (-3, -19), (-3, -25), (1, -32), (2, -25), (6, -20), (7, -15), (9, -19), (11, -12), (10, -5), (6, -1)]]
    i.dome(i.poly(f(1, 0)), cols[0], 4); i.flat(i.poly(f(.7, 1)), cols[1], 4); i.flat(i.poly(f(.4, 2)), cols[2], 4)
def gear(i, x, y, R, r, col, n=8):
    m = i.ell(x, y, R - 2.4)
    for k in range(n):
        a = 2 * math.pi * k / n; m |= i.line([(x, y), (x + (R - 1.2) * math.cos(a), y + (R - 1.2) * math.sin(a))], 4)
    m &= ~i.ell(x, y, r); i.dome(m, col, 3); return m
def pearl(i, x, y, r, col): i.dome(i.ell(x, y, r), col, r); i.dots([(x - r * .45, y - r * .5), (x - r * .45 + 1, y - r * .5), (x - r * .45, y - r * .5 + 1)], "#ffffff")
def bottle(i, a, b, mark=None):
    body = i.ell(20, 25, 11, 10.5); i.dome(body | i.poly([(16, 9), (24, 9), (24, 18), (16, 18)]), "#cfdde2", 3)
    liq = i.ell(20, 26, 9, 8) & i.poly([(0, 21), (40, 21), (40, 40), (0, 40)]); i.dome(liq, a, 6, out=False)
    if b: i.dome(liq & i.poly([(20, 0), (40, 0), (40, 40), (20, 40)]), b, 6, out=False)
    i.dome(i.poly([(14.5, 11), (25.5, 11), (25.5, 14), (14.5, 14)]), "#c89a4a", 2); i.dome(i.poly([(16.5, 4), (23.5, 4), (23.5, 10), (16.5, 10)]), "#9a6a42", 3)
    i.dots([(13, 21), (13, 22), (14, 20)], "#ffffff")
    if mark: mark(i)
def feather(i, base, tip, bend, w, col, vein, cuts=()):
    m = i.curve(base, bend, tip, 1.5, 1.5); q = np.linspace(.18, 1, 30)
    for t in q:
        x = (1 - t) ** 2 * base[0] + 2 * t * (1 - t) * bend[0] + t * t * tip[0]; y = (1 - t) ** 2 * base[1] + 2 * t * (1 - t) * bend[1] + t * t * tip[1]
        m |= i.ell(x, y, max(.8, w * math.sin(math.pi * min(1, (t - .1) * 1.02)) ** .6))
    for c in cuts: m &= ~i.poly(c)
    i.dome(m, col, w); i.put(i.curve(base, bend, tip, 1.2, 1.1), ramp(vein)[4]); return m
def scale(i, col, rim):
    hull = [(20, 4), (30, 8), (34, 17), (31, 27), (20, 37), (9, 27), (6, 17), (10, 8)]
    i.dome(i.poly(hull), rim, 4); inn = [(20 + (x - 20) * .78, 19 + (y - 19) * .78) for x, y in hull]; i.dome(i.poly(inn), col, 8, out=False)
    return i.poly(inn)

D = {}
def item(k):
    def w(f): D[k] = f; return f
    return w

@item("m:dungeon_ticket")
def _(i):
    m = i.poly([(3, 16), (31, 7), (37, 24), (9, 33)]) & ~i.ell(5.6, 24.5, 2.6) & ~i.ell(34.4, 15.5, 2.6); i.dome(m, "#e5c47c", 3)
    i.put(i.line([(11.5, 15.5), (16.5, 30)], 1.1) & (np.indices((N, N))[0] % 3 != 0), ramp("#a8763a")[1])
    i.dome(i.ell(25, 16.5, 5, 5) | i.poly([(20, 17), (30, 14), (32.5, 21.5), (22.5, 24.8)]), "#8a8078", 2); i.put(i.ell(25.3, 17.3, 2.8) | i.poly([(22.8, 18), (28, 16.5), (29.6, 21), (24.4, 22.8)]), rgb("#2c1c24"))
@item("m:ember")
def _(i): flame(i, .92, 20, 34); [i.spark(x, y, "#ffd98a", 1) for x, y in ((7, 12), (33, 10), (31, 32))]
@item("m:magma")
def _(i):
    m = i.ell(14, 14, 7.5) | i.ell(26, 14, 7.5) | i.poly([(6.8, 16), (33.2, 16), (20, 36)]) | i.poly([(12, 12), (28, 12), (30, 20), (10, 20)]); i.dome(m, "#5a4048", 7)
    for p in ([(9, 13), (14, 18), (13, 23), (20, 28), (19, 33)], [(14, 18), (21, 16), (24, 9)], [(21, 16), (27, 21), (20, 28)], [(27, 21), (31, 17)]): i.put(i.line(p, 2.2) & m, rgb("#e8501e")); i.put(i.line(p, 1.1) & m, rgb("#ffd05a"))
    i.dome(i.poly([(17, 3), (22, 3), (23, 10), (17, 10)]), "#5a4048", 3)
@item("m:dscale")
def _(i):
    for x, y, c in ((12, 11, "#8e2f2a"), (28, 11, "#8e2f2a"), (20, 20, "#d8502e")):          # 겹친 비늘 석 장
        i.dome(i.poly([(x - 9, y - 6), (x, y - 9), (x + 9, y - 6), (x + 9.5, y + 4), (x + 5, y + 12), (x, y + 17), (x - 5, y + 12), (x - 9.5, y + 4)]), c, 5)
        i.put(i.line([(x, y - 5), (x, y + 11)], 1.2), ramp(c)[5])
    i.dots([(16, 33), (17, 34), (24, 33), (23, 34)], "#ffb050"); i.spark(14, 17, "#ffe0a0", 1)
@item("m:ifflame")
def _(i): i.dome(i.ell(20, 31, 14, 5.5), "#6a4a3a", 4); i.flat(i.ell(20, 29.5, 10.5, 3), "#2a1a1c", 2); flame(i, .88, 20, 31, ("#c02a4a", "#ff7a2a", "#fff0a0")); i.dome(i.poly([(7, 33), (33, 33), (28, 38), (12, 38)]), "#8a5a3a", 3)
@item("m:wplate")
def _(i):
    m = i.poly([(6, 8), (12, 4), (15, 9), (20, 11), (25, 9), (28, 4), (34, 8), (33, 17), (30, 21), (31, 30), (25, 34), (22, 31), (19, 36), (10, 31), (10, 21), (7, 17)]); i.dome(m, "#7f96c4", 5)   # 흉갑
    i.put((i.line([(20, 13), (20, 32)], 1.2) | i.curve((10, 20), (15, 26), (20, 21), 1.2) | i.curve((20, 21), (25, 26), (30, 20), 1.2) | i.line([(11, 28), (30, 28)], 1.2)) & m, ramp("#7f96c4")[0])
    i.put(i.line([(29, 9), (26, 14), (30, 18)], 1.1), INK); i.dots([(10, 9), (31, 9), (13, 30), (27, 30)], "#e8f2ff"); i.spark(15, 17, "#c8f0ff", 1)
@item("m:pearl")
def _(i):
    i.dome(i.poly([(4, 21), (36, 21), (34, 29), (27, 35), (13, 35), (6, 29)]), "#4f7fae", 6)
    for x in (10, 15, 20, 25, 30): i.put(i.line([(20, 35), (x + (x - 20) * .4, 24)], 1.1), ramp("#4f7fae")[1])
    i.flat(i.ell(20, 22, 15, 4), "#263a5a", 2, True); pearl(i, 20, 16, 9, "#c4e6f6")
@item("m:voidc")
def _(i): crystal(i, 11, 15, 35, 4.5, "#6a4ac0", -2); crystal(i, 30, 12, 35, 4.5, "#6a4ac0", 2); crystal(i, 20, 3, 37, 7, "#8a68e8"); i.dome(i.ell(20, 21, 2.6, 4.5), "#1a1030", 3, False)
@item("m:dfeather")
def _(i): feather(i, (10, 37), (31, 4), (12, 18), 6.5, "#5e4478", "#d8b0e8", ([(26, 22), (32, 17), (32, 20)], [(7, 21), (14, 21), (7, 24)])); i.dots([(29, 29), (30, 33), (33, 27)], "#c8a0d8")
@item("m:ancient_core")
def _(i): gear(i, 20, 20, 17, 8, "#b08a50"); i.dome(i.ell(20, 20, 8), "#3a3440", 4); i.dome(i.ell(20, 20, 5.5), "#ff9a3a", 5); i.spark(18, 18, "#fff2c0", 1); i.dots([(20, 7), (33, 20), (20, 33), (7, 20)], INK)
@item("m:synthetic_seed")
def _(i):
    i.dome(i.ell(20, 25, 10, 11.5, 12), "#6fae78", 9); i.put(i.curve((14, 17), (24, 24), (20, 36), 1.2) | i.curve((26, 17), (28, 25), (24, 34), 1.2), rgb("#d8ffcf"))
    i.put(i.curve((20, 14), (19, 9), (22, 7), 2), ramp("#4a7a48")[2]); i.dome(i.ell(28, 7, 6, 3.2, -25), "#9fd8a0", 3); i.dome(i.ell(15, 8, 5, 2.8, 30), "#8cc88e", 3); i.dots([(20, 25), (19, 29)], "#ffffff")
@item("m:city_seal")
def _(i):
    i.dome(i.ell(20, 20, 16), "#7f98b4", 5); i.dome(ring(i, 20, 20, 13, 11.6), "#cfe0f0", 2, False); i.flat(i.ell(20, 20, 11.4), "#3f546e", 2)
    for x, t, w in ((12.5, 20, 4), (17, 13, 5), (22.5, 16, 4), (27, 21, 3)): i.dome(i.poly([(x, t), (x + w, t), (x + w, 27), (x, 27)]), "#bcd4ea", 2, False)
    i.dots([(18, 16), (20, 16), (18, 19), (20, 19), (24, 19), (24, 22), (14, 23)], "#ffd98a")
@item("m:clock_fragment")
def _(i):
    cut = i.poly([(0, 0), (40, 0), (40, 12), (31, 16), (33, 23), (25, 25), (27, 32), (20, 40), (0, 40)]); face = i.ell(20, 20, 17) & cut; i.dome(face, "#b8904e", 4)
    inn = i.ell(20, 20, 12.5) & nd.binary_erosion(cut, iterations=2); i.dome(inn, "#f0e2bc", 9, False)
    for a in range(0, 360, 30): x, y = 20 + 10.5 * math.cos(math.radians(a)), 20 + 10.5 * math.sin(math.radians(a)); inn[int(y), int(x)] and i.dots([(x, y)], "#6a4a2a")
    i.put(i.line([(20, 20), (20, 11)], 1.4) | i.line([(20, 20), (13, 23)], 1.4), INK); i.dome(i.ell(20, 20, 2), "#d8504a", 2, False); gear(i, 31, 31, 6.5, 2, "#d8b468", 6)
@item("m:rift_crystal")
def _(i):
    crystal(i, 20, 3, 37, 10, "#a486e0"); i.put(i.line([(23, 6), (18, 15), (23, 21), (17, 28), (20, 34)], 2.6), rgb("#241238")); i.put(i.line([(23, 7), (18, 15), (23, 21), (17, 28), (20, 33)], 1.1), rgb("#8ff0ff"))
    for x, y in ((5, 12), (34, 27), (6, 30)): i.dome(i.poly([(x, y - 3), (x + 2.5, y), (x, y + 3), (x - 2.5, y)]), "#a486e0", 2)
@item("m:omega_cell")
def _(i): i.dome(i.ell(20, 20, 15.5, 14.5), "#e8a0b0", 6); i.flat(i.ell(20, 20.5, 12, 11), "#b85a78", 2); i.dome(i.ell(22, 21, 6.5), "#7a2a58", 5, False); i.dome(i.ell(21, 20, 3), "#ffd8a8", 3, False); [i.dome(i.ell(x, y, 1.8), "#ffc0cc", 2, False) for x, y in ((12, 17), (14, 26), (20, 12), (29, 14), (25, 30))]
@item("m:observer_record")
def _(i):
    m = i.poly([(8, 5), (27, 4), (29, 10), (34, 13), (31, 20), (33, 27), (28, 35), (18, 33), (13, 36), (8, 30), (10, 22), (6, 15)]); i.dome(m, "#e0d6b0", 4)
    i.dome(i.poly([(11, 17), (20, 11), (29, 17), (20, 23)]), "#f8f2dc", 5); i.dome(i.ell(20, 17, 3.4), "#5a90c8", 3, False); i.dots([(20, 17)], INK); i.dots([(19, 16)], "#ffffff")
    for y, a, b in ((26, 13, 27), (29, 14, 24)): i.put(i.line([(a, y), (b, y)], 1.1), ramp("#8a7a52")[2])
@item("m:origin_core")
def _(i):
    i.dome(i.poly([(20, 3), (35, 11), (35, 29), (20, 37), (5, 29), (5, 11)]), "#8c8290", 4); i.flat(i.poly([(20, 8), (30.5, 14), (30.5, 26), (20, 32), (9.5, 26), (9.5, 14)]), "#352c3c", 2)
    for p in ([(20, 9), (20, 14)], [(11, 25), (16, 22)], [(29, 25), (24, 22)]): i.put(i.line(p, 1.4), rgb("#ff9a78"))
    i.dome(i.ell(20, 20, 6), "#f08a68", 5); i.spark(18, 18, "#fff0dc", 1)
@item("m:xf_ribbon")
def _(i):
    i.dome(i.poly([(18, 20), (22, 22), (16, 37), (12, 33), (7, 35)]), "#b08638", 3); i.dome(i.poly([(18, 22), (22, 20), (33, 35), (28, 33), (24, 37)]), "#b08638", 3)
    for s in (-1, 1): i.dome(i.poly([(20, 17), (20 + s * 8, 7), (20 + s * 15, 6), (20 + s * 17, 14), (20 + s * 15, 23), (20 + s * 8, 23)]), "#e8c878", 5); i.flat(i.ell(20 + s * 11, 15, 3, 4), "#6a3a5a", 1)
    i.dome(i.ell(20, 17.5, 4), "#f0d48c", 3); i.dots([(20, 17), (19, 18), (21, 18)], "#8a2a5a")
@item("m:xf_antler")
def _(i):
    m = i.curve((14, 36), (8, 22), (17, 4), 5.5, 2.2); m |= i.curve((11, 24), (19, 22), (24, 11), 4.4, 2) | i.curve((11, 16), (6, 13), (5, 7), 3.6, 1.8) | i.curve((13, 31), (25, 32), (33, 20), 4.6, 2) | i.curve((23, 29), (29, 24), (30, 14), 3.2, 1.7); i.dome(m, "#b0564e", 3)
    i.dome(i.line([(10, 34), (18, 34)], 4.6), "#e0c4a0", 2); i.dots([(16, 5), (23, 12), (5, 8), (32, 21), (30, 15)], "#ffe0d0")
@item("m:xf_key")
def _(i):
    i.dome(i.line([(20, 18), (20, 35)], 4), "#c8a460", 2); i.dome(i.poly([(21, 28), (28, 28), (28, 31), (24, 31), (24, 33), (28, 33), (28, 36), (21, 36)]), "#c8a460", 2)
    for s in (-1, 1): i.dome((i.ell(20 + s * 8, 11, 8.5, 7)) & ~i.ell(20 + s * 9, 11, 3.6, 2.8), "#d8c090", 3)
    i.dome(i.ell(20, 13, 4), "#c8504a", 3)
@item("m:xf_icing")
def _(i):
    i.dome(i.ell(20, 23, 16, 12), "#b87848", 5); m = i.ell(20, 18, 14.5, 9)
    for x, l in ((8, 25), (14, 30), (20, 26), (26, 31), (32, 25)): m |= i.line([(x, 18), (x, l)], 4.6)
    i.dome(m, "#f4e8dc", 4); i.dome(i.ell(20, 13, 5, 3.6), "#fff4ea", 3)
    for x, y, c in ((12, 17, "#e06a78"), (27, 16, "#78b88a"), (18, 21, "#e8b850"), (24, 21, "#7aa8d8"), (20, 12, "#e06a78")): i.dots([(x, y), (x + 1, y)], c)
@item("m:xf_snowcore")
def _(i):
    m = np.zeros((N, N), bool)
    for k in range(6):
        a = math.radians(k * 60 - 90); ex, ey = 20 + 16 * math.cos(a), 20 + 16 * math.sin(a); m |= i.line([(20, 20), (ex, ey)], 2.6)
        for s in (-1, 1): bx, by = 20 + 9.5 * math.cos(a), 20 + 9.5 * math.sin(a); m |= i.line([(bx, by), (bx + 5 * math.cos(a + s * .95), by + 5 * math.sin(a + s * .95))], 1.9)
    i.dome(m, "#a4d0ec", 2); i.facets([(20, 13), (26, 16.5), (26, 23.5), (20, 27), (14, 23.5), (14, 16.5)], "#8cc0e8", [([(20, 13), (14, 16.5), (20, 20)], 5), ([(14, 16.5), (14, 23.5), (20, 20)], 4), ([(20, 13), (26, 16.5), (20, 20)], 4), ([(26, 16.5), (26, 23.5), (20, 20)], 2), ([(20, 27), (26, 23.5), (20, 20)], 1)])
@item("m:xf_topstar")
def _(i):
    p = star(20, 18, 17, 7.5); i.facets(p, "#d8b45a", [([p[k], p[(k + 1) % 10], (20, 18)], (4, 2, 2, 1, 3, 1, 3, 2, 5, 3)[k]) for k in range(10)]); i.dome(i.poly([(17, 28), (23, 28), (24, 37), (16, 37)]), "#8a6a4a", 3); i.put(i.line([(25, 12), (22, 17), (26, 21)], 1.1), ramp("#6a5030")[1])
@item("m:xf_sugar")
def _(i):
    i.dome(i.ell(20, 33, 14, 4.5) | i.line([(30, 30), (33, 36)], 3), "#d87a92", 4); crystal(i, 12, 15, 33, 5, "#f0a0b4", -2); crystal(i, 29, 13, 33, 5, "#fbd0d8", 2); crystal(i, 20, 4, 35, 7, "#f4a8bc"); i.put((i.line([(14, 16), (26, 12)], 1.6) | i.line([(14, 23), (26, 19)], 1.6)), rgb("#fff4f4"))
@item("m:xf_chain")
def _(i):
    for x, y, r in ((9, 9, 45), (20, 20, 45), (31, 31, 45)): i.dome(i.ell(x, y, 7.4, 5, r) & ~i.ell(x, y, 4, 1.9, r), "#8f8896", 2)
    for x, y in ((14.5, 14.5), (25.5, 25.5)): i.dome(i.line([(x - 3, y - 3), (x + 3, y + 3)], 3), "#a8a0b0", 2)
    i.dots([(6, 12), (22, 24), (33, 34), (17, 19)], "#a85a48")
@item("m:ast_shard")
def _(i):
    m = i.poly([(16, 7), (27, 9), (34, 18), (32, 29), (22, 35), (11, 32), (6, 22), (9, 12)]); i.dome(m, "#6e5650", 7)
    for x, y, r in ((15, 15, 3), (26, 26, 3.4), (14, 26, 2)): i.flat(i.ell(x, y, r), "#33262a", 2); i.put(i.ell(x + .6, y + .8, r * .6), rgb("#ff8a3a"))
    for p in ([(18, 16), (24, 18), (27, 14)], [(24, 18), (21, 24), (16, 24)], [(24, 18), (30, 21)]): i.put(i.line(p, 1.2) & m, rgb("#ffc060"))
    i.spark(33, 6, "#ffd8a0", 2); i.dots([(29, 6), (35, 11)], "#ff9a4a")
@item("m:ast_mortar")
def _(i):
    m = i.poly([(5, 15), (35, 15), (33, 24), (26, 30), (28, 36), (12, 36), (14, 30), (7, 24)]) & ~i.poly([(27, 12), (36, 12), (36, 20), (31, 23), (30, 18)]); i.dome(i.line([(25, 17), (34, 4)], 5), "#b8925e", 3); i.dome(m, "#c0c8dc", 6)
    i.flat(i.ell(17, 16, 10, 2), "#5e6480", 2); i.dome(i.ell(17, 25, 4.5) & ~i.ell(19, 24, 3.8), "#fff0b0", 2, False); i.put(i.line([(28, 19), (25, 23), (27, 27)], 1.1), ramp("#5e6480")[1])
@item("m:ast_pearl")
def _(i): i.dome(ring(i, 20, 20, 17, 14.5) & i.poly([(0, 18), (40, 26), (40, 40), (0, 40)]), "#8088c8", 2); pearl(i, 20, 19, 12, "#a8a8e6"); i.put(i.curve((13, 23), (20, 27), (27, 20), 1.2), rgb("#f0ecff")); [i.dots([(x, y)], "#ffffff") for x, y in ((22, 14), (25, 24), (18, 21))]; i.spark(32, 7, r=2)
@item("m:ast_mane")
def _(i):
    for k in range(9):                                                                        # 묶은 갈기 한 타래
        t = (k - 4) / 4; i.dome(i.curve((20 + t * 3, 15), (20 + t * 16, 21), (20 + t * 11 + (k % 2) * 2, 37 - abs(t) * 5), 5.5, 1.2), ("#c08a34", "#dca848", "#f0cc70")[(k * 2) % 3], 3)
    for x in (13, 17, 23, 27): i.dome(i.curve((20, 12), (x, 9), (x - 1 + (x - 20) * .3, 3), 4, 1.2), "#dca848", 2)
    i.dome(i.line([(15, 13.5), (25, 13.5)], 5), "#a04a44", 2); i.dome(i.ell(20, 13.5, 2.4), "#ffe8a0", 2)
@item("m:ast_whistle")
def _(i):
    i.dome(i.poly([(12, 31), (26, 31), (28, 37), (10, 37)]), "#c09a50", 2); i.dome(i.poly([(16, 24), (22, 24), (22, 31), (16, 31)]), "#c09a50", 3)
    i.dome(i.poly([(12, 11), (26, 11), (26, 25), (12, 25)]), "#a088cc", 7); i.flat(i.poly([(14, 18), (24, 18), (24, 21), (14, 21)]), "#2a2038", 1); i.dome(i.poly([(11, 12), (13, 6), (19, 3), (25, 6), (27, 12)]), "#c8b4e4", 5)
    i.put(i.line([(12, 23.5), (25, 23.5)], 1.2), rgb("#e8c878")); i.dome(i.line([(23, 28), (30, 28), (32, 33)], 2.4), "#c09a50", 2)
    i.dome(i.ell(31, 16, 3.4) | i.ell(35, 13, 3) | i.ell(33, 9, 3.4), "#dcdcf0", 3); i.dots([(16, 9), (21, 7), (18, 14)], "#fff4d0")
@item("m:ast_plume")
def _(i):
    feather(i, (30, 37), (9, 4), (28, 18), 7.5, "#7c94ac", "#dcecf8", ([(6, 21), (14, 18), (9, 24)],))
    for x, y in ((13, 12), (18, 16), (22, 21), (25, 27)): i.put(i.curve((x - 3, y + 2), (x, y + 4), (x + 3, y), 1.1), ramp("#4e6480")[2])
    i.put(i.line([(33, 5), (29, 11), (33, 12), (29, 19)], 1.5), rgb("#ffe890"))
@item("m:ast_prism")
def _(i):
    i.put(i.line([(3, 23), (13, 20)], 1.6), rgb("#ffffff"))
    for k, c in enumerate(("#f08a8a", "#f4d080", "#90d8a0", "#88b4f0")): i.put(i.poly([(22, 18 + k), (37, 13 + k * 3.6), (37, 16.6 + k * 3.6), (22, 19 + k)]), rgb(c))
    i.facets([(17, 4), (29, 30), (17, 36), (5, 30)], "#e0a8c8", [([(17, 4), (5, 30), (17, 36)], 4), ([(17, 4), (29, 30), (17, 36)], 2), ([(17, 4), (9, 26), (13, 32)], 5), ([(17, 4), (29, 30), (25, 32)], 1)])
@item("m:ast_petal")
def _(i):
    for a in (200, 340, 90, 270, 20, 160): i.dome(i.ell(20 + 8.5 * math.cos(math.radians(a)), 20 + 8.5 * math.sin(math.radians(a)), 8.5, 5, a), "#7458a4" if a in (90, 270) else "#9474c0", 4)
    i.dome(i.ell(20, 20, 4), "#f0dc98", 3); i.dots([(8, 14), (31, 26), (20, 8), (29, 13)], "#f4ecff"); i.spark(34, 6, r=1)
@item("m:ast_ingot")
def _(i):
    i.facets([(12, 13), (31, 9), (37, 23), (34, 30), (9, 35), (3, 27)], "#e8a840", [([(12, 13), (31, 9), (35, 19), (9, 24)], 4), ([(12, 13), (22, 11), (20, 22), (9, 24)], 5), ([(9, 24), (35, 19), (34, 30), (9, 35)], 2), ([(12, 13), (9, 24), (9, 35), (3, 27)], 1), ([(35, 19), (31, 9), (37, 23), (34, 30)], 1)])
    p = [(22 + 4 * math.cos(math.radians(a)), 16.4 + 2.6 * math.sin(math.radians(a))) for a in range(0, 360, 45)]; i.flat(i.ell(22, 16.4, 2.6, 1.8), "#a85a20", 2); i.dots(p, "#a85a20"); i.spark(30, 6, r=2)
@item("m:ast_corona")
def _(i):
    i.flat(i.poly(star(20, 20, 18, 13.4, 12)), "#c8602a", 3, True); i.dome(ring(i, 20, 20, 14, 8), "#f0a850", 3, False); i.dome(i.ell(20, 20, 10), "#2a1a28", 5, False); i.put(ring(i, 20, 20, 11, 10) & i.poly([(0, 0), (30, 0), (0, 30)]), rgb("#fff0c0"))
@item("m:ast_scale")
def _(i):
    m = scale(i, "#4c4e98", "#a4a8e0"); i.put(i.curve((12, 25), (20, 24), (28, 12), 3) & m, ramp("#8c80d0")[3]); i.put(i.curve((14, 23), (20, 22), (27, 13), 1.1) & m, rgb("#e8d8ff")); i.dots([(14, 13), (18, 11), (25, 22), (21, 28), (27, 18), (16, 18), (12, 17)], "#ffffff"); i.dots([(23, 26), (19, 16)], "#ffd8f0")
@item("m:ast_origin")
def _(i):
    p = star(20, 20, 18, 6.2, 4); i.facets(p, "#f0d890", [([p[k], p[(k + 1) % 8], (20, 20)], (4, 2, 2, 1, 3, 2, 5, 4)[k]) for k in range(8)]); q = star(20, 20, 9, 3.4, 4, -45); i.flat(i.poly(q), "#fff6dc", 4); i.dome(i.ell(20, 20, 3), "#a8d8f0", 3, False); i.dots([(20, 20), (19, 19)], "#ffffff"); [i.spark(x, y, "#f4ead0", 1) for x, y in ((7, 8), (33, 32))]
@item("nt:")
def _(i):
    i.dome(i.poly([(9, 6), (32, 6), (30, 33), (7, 33)]), "#e4d0a0", 4); i.dome(i.line([(8, 6), (33, 6)], 4.4), "#c8a870", 2); i.dome(i.line([(6, 34), (31, 34)], 4.4), "#c8a870", 2)
    for y, b in ((13, 26), (17, 22), (21, 19)): i.put(i.line([(12, y), (b, y)], 1.2), ramp("#7a5a3a")[2])
    feather(i, (17, 29), (36, 10), (24, 22), 3.8, "#8fb4dc", "#eef6ff"); i.dots([(16, 30), (15, 30), (15, 31)], INK)
@item("p:adv_reset")
def _(i): bottle(i, "#d0a848", None, lambda i: (i.put(ring(i, 20, 26, 5, 3.4) & ~i.poly([(20, 26), (27, 20), (27, 26)]), rgb("#fff6d8")), i.put(i.poly([(22, 22), (28, 22), (25, 26)]), rgb("#fff6d8"))))
@item("p:elem_swap")
def _(i): bottle(i, "#e06a48", "#58a0e0", lambda i: i.dots([(15, 25), (15, 26), (14, 27), (15, 28), (16, 27), (25, 24), (24, 26), (25, 26), (26, 26), (25, 28)], "#ffffff"))
@item("p:xp2")
def _(i):
    i.dome(i.poly([(4, 11), (36, 11), (36, 30), (4, 30)]) & ~i.ell(4, 20.5, 2.6) & ~i.ell(36, 20.5, 2.6), "#7aa878", 3); i.flat(i.poly([(8, 14), (32, 14), (32, 27), (8, 27)]), "#e8f0cc", 4)
    i.put(i.line([(11, 18), (16, 24)], 1.8) | i.line([(16, 18), (11, 24)], 1.8), ramp("#3e6a48")[1]); i.put(i.line([(21, 18), (23, 16.6), (26, 17), (26, 20), (21, 24.6), (27, 24.6)], 1.8), ramp("#3e6a48")[1]); i.dome(i.poly(star(32, 10, 6, 2.6)), "#f4cc58", 2)
@item("w:gun")
def _(i):
    i.dome(i.curve((13, 24), (8, 29), (9, 36), 6, 7), "#8a5636", 3); i.dome(i.poly([(9, 21), (34, 7), (37, 11), (14, 27)]), "#8f98a8", 3); i.dome(i.line([(12, 22), (22, 17)], 4), "#a4703e", 2); i.dome(i.poly([(31, 7), (35, 4), (39, 11), (35, 13)]), "#d8b058", 2)
    i.dome(i.curve((18, 25), (22, 32), (24, 22), 1.7), "#d8b058", 1); i.dome(i.line([(12, 18), (9, 14)], 2.6), "#6a7080", 2)
@item("w:grim")
def _(i):
    i.dome(i.poly([(7, 7), (28, 4), (35, 31), (14, 36)]), "#e8dcc0", 3); i.dome(i.poly([(5, 6), (26, 3), (32, 29), (11, 33)]), "#4e3a78", 4); i.dome(i.poly([(5, 6), (9, 5.5), (15, 32), (11, 33)]), "#38285a", 2, False)
    i.dome(ring(i, 20, 18, 6.4, 5), "#d8b868", 2, False); i.dome(i.poly(star(20, 18, 4.6, 2, 4)), "#9fe8d8", 2, False); i.dots([(24, 5), (25, 6), (29, 27), (28, 27), (12, 7), (16, 30)], "#e8c878"); i.dome(i.line([(30, 15), (33, 14)], 3), "#d8b868", 2)

if __name__ == "__main__":
    sheet = np.zeros((ROWS * N, COLS * N, 4), np.uint8)
    for k, (key, f) in enumerate(D.items()):
        i = Ico(); f(i); y, x = divmod(k, COLS); sheet[y * N:y * N + N, x * N:x * N + N] = i.a
    im = Image.fromarray(sheet).resize((COLS * N * UP, ROWS * N * UP), Image.NEAREST); im.save(OUT, lossless=True)
    print(len(D), im.size, os.path.getsize(OUT)); print(", ".join(f'"{k}": {n}' for n, k in enumerate(D)))
    prev = Image.new("RGBA", im.size, (52, 42, 33, 255)); prev.alpha_composite(im); prev.save("/tmp/icons.png")
