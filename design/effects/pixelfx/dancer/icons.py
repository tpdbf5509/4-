# 히든 직업 010 · 011 스킬 아이콘 — 직접 찍은 도트(24×24, 010 10칸 · 011 11칸, 평타 + 스킬 + 전용 무기). 12월 19일 사용자 "스킬 아이콘 도트로"
# 실행: python3 design/effects/pixelfx/dancer/icons.py → public/assets/game/dancer/px_icons_{en,sk}.webp (칸 차례는 dancerArt.js ICON_ORDER)
import math, os
import numpy as np
from PIL import Image

W = 24
OUT = os.path.join(os.path.dirname(__file__), "../../../../public/assets/game/dancer/")

def hx(s, a=255): return (int(s[1:3], 16), int(s[3:5], 16), int(s[5:7], 16), a)

class Cv:
    def __init__(s, bg):
        s.a = np.zeros((W, W, 4), np.uint8)
        s.rect(0, 0, W, W, bg[0]); s.rect(1, 1, W - 2, W - 2, bg[1])
        for y in range(1, W - 1):   # 아래로 짙어지는 바탕 — 점 섞기
            for x in range(1, W - 1):
                if y > 17 or (y > 13 and (x + y) % 2 == 0) or (y > 9 and (x * 3 + y) % 7 == 0): s.px(x, y, bg[2])
    def px(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < W and 0 <= y < W: s.a[y, x] = c
    def rect(s, x, y, w, h, c):
        for yy in range(int(y), int(y + h)):
            for xx in range(int(x), int(x + w)): s.px(xx, yy, c)
    def line(s, x0, y0, x1, y1, c):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            t = i / max(1, n); s.px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c)
    def disc(s, cx, cy, rx, ry, c):
        for y in range(W):
            for x in range(W):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1: s.a[y, x] = c
    def ring(s, cx, cy, r0, r1, c):
        for y in range(W):
            for x in range(W):
                d = math.hypot(x - cx, y - cy)
                if r0 <= d <= r1: s.a[y, x] = c
    def arc(s, cx, cy, rx, ry, a0, a1, c, step=60):
        for i in range(step + 1):
            a = a0 + (a1 - a0) * i / step; s.px(cx + math.cos(a) * rx, cy + math.sin(a) * ry, c)
    def poly(s, pts, c):
        ys = [p[1] for p in pts]
        for y in range(max(0, int(min(ys))), min(W, int(max(ys)) + 1)):
            xs = []
            for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
                if (y0 <= y + .5 < y1) or (y1 <= y + .5 < y0): xs.append(x0 + (y + .5 - y0) * (x1 - x0) / (y1 - y0))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(int(math.ceil(a - .5)), int(math.floor(b - .5)) + 1): s.px(x, y, c)
    def sparks(s, pts, c):
        for p in pts: s.px(*p, c)

# ── 010 홍연 — 짙은 적갈 바탕 · 진홍 · 주황 · 금빛 · 피안화 붉은 꽃
E_BG = (hx("#1c0a0c"), hx("#2b1012"), hx("#3c1814"))
E1, E2, E3, E4 = hx("#7a1e22"), hx("#b83a2c"), hx("#e8693a"), hx("#ffb066")
EG, EW = hx("#ffd98a"), hx("#fff1d6")
# ── 011 월백 — 짙은 남청 바탕 · 얼음 푸른빛 · 달빛 흰빛
S_BG = (hx("#0a1220"), hx("#111c33"), hx("#1a2a4a"))
S1, S2, S3, S4 = hx("#2e5280"), hx("#5a92c8"), hx("#99e0ff"), hx("#cdf1ff")
SW = hx("#f5fcff"); SD = hx("#7a8fb0")

def petal_fan(c, cx, cy, ang, ln, wd, cols):   # 부채 한 장 — 중심에서 퍼지는 부채꼴
    a0, a1 = ang - wd, ang + wd
    pts = [(cx, cy)] + [(cx + math.cos(a0 + (a1 - a0) * i / 8) * ln, cy + math.sin(a0 + (a1 - a0) * i / 8) * ln) for i in range(9)]
    c.poly(pts, cols[0])
    pts2 = [(cx, cy)] + [(cx + math.cos(a0 + (a1 - a0) * i / 8) * ln * .62, cy + math.sin(a0 + (a1 - a0) * i / 8) * ln * .62) for i in range(9)]
    c.poly(pts2, cols[1])
    for k in (-.6, 0, .6): c.line(cx, cy, cx + math.cos(ang + wd * k) * ln, cy + math.sin(ang + wd * k) * ln, cols[2])

def flame_drop(c, cx, by, h, w=2):
    c.disc(cx, by - 1, w, 1.6, E2)
    c.poly([(cx - w, by - 1), (cx + w, by - 1), (cx + .4, by - h)], E2)
    c.poly([(cx - w + 1, by - 1), (cx + w - 1, by - 1), (cx + .3, by - h + 2)], E3)
    c.px(cx, by - 1, EG); c.px(cx, by - 2, EW)

def lily(c, cx, cy, r, col, tip):   # 피안화 — 가는 꽃잎이 휘며 퍼지고 끝이 말린다
    for i in range(7):
        a = -math.pi * .95 + i * math.pi * .9 / 6
        pts = [(cx + math.cos(a) * r * t + math.sin(a) * (1 - t) * t * 3 * (1 if i % 2 else -1), cy + math.sin(a) * r * t * .8) for t in [j / 7 for j in range(8)]]
        for p, q in zip(pts, pts[1:]): c.line(p[0], p[1], q[0], q[1], col)
        c.px(*pts[-1], tip)

# ───────── 010 ─────────
def e_fire():   # 홍연 부채춤 — 활짝 편 두 부채가 엇갈림
    c = Cv(E_BG)
    petal_fan(c, 11, 21, -math.pi * .66, 15, .42, (E2, E3, EG)); petal_fan(c, 13, 21, -math.pi * .34, 15, .42, (E1, E2, EG))
    c.sparks([(4, 5), (20, 6), (12, 3), (21, 14)], EG); c.px(12, 18, EW); return c
def e_butterfly():   # 화접란무 — 불꽃 나비
    c = Cv(E_BG)
    c.poly([(12, 11), (3, 4), (2, 11), (8, 14)], E2); c.poly([(12, 11), (21, 4), (22, 11), (16, 14)], E2)
    c.poly([(12, 12), (4, 19), (9, 20), (12, 14)], E1); c.poly([(12, 12), (20, 19), (15, 20), (12, 14)], E1)
    c.poly([(12, 11), (6, 6), (5, 10), (9, 12)], E3); c.poly([(12, 11), (18, 6), (19, 10), (15, 12)], E3)
    c.px(5, 8, EG); c.px(19, 8, EG); c.px(7, 18, E3); c.px(17, 18, E3)
    c.rect(11, 8, 2, 9, E1); c.px(11, 9, EG); c.line(11, 8, 9, 4, EG); c.line(12, 8, 15, 4, EG)
    c.sparks([(3, 20), (21, 21), (12, 21)], E4); return c
def e_crescent():   # 홍련선 — 불꽃이 이는 붉은 반달
    c = Cv(E_BG)
    for y in range(W):
        for x in range(W):
            a = (x - 12) ** 2 + (y - 13) ** 2 <= 100; b = (x - 12) ** 2 + (y - 8) ** 2 <= 100
            if a and not b: c.px(x, y, EG if (x - 12) ** 2 + (y - 13) ** 2 > 74 else E3 if (x - 12) ** 2 + (y - 13) ** 2 > 40 else E2)
    c.line(3, 11, 21, 11, E1)
    flame_drop(c, 4, 8, 6, 1); flame_drop(c, 20, 8, 6, 1); c.sparks([(12, 4), (8, 3), (16, 3)], EG); return c
def e_seed():   # 피안화 — 붉은 꽃 한 송이
    c = Cv(E_BG)
    c.line(12, 22, 12, 12, E1); c.line(13, 22, 13, 13, E1)
    lily(c, 12, 12, 10, E2, EG); lily(c, 12, 12, 8, E3, EW)
    c.disc(12, 12, 1.5, 1.5, EG); c.sparks([(4, 4), (20, 3), (21, 17)], E4); return c
def e_whirl():   # 화류연무 — 소용돌이치는 불길
    c = Cv(E_BG)
    for i in range(70):
        t = i / 69; a = t * math.pi * 3.4 + .4; r = 1.5 + t * 9.5
        col = EW if t < .2 else EG if t < .45 else E3 if t < .75 else E2
        x, y = 12 + math.cos(a) * r, 12 + math.sin(a) * r
        c.px(x, y, col); c.px(x + 1, y, col)
    for i in range(50):
        t = i / 49; a = t * math.pi * 3.4 + 3.5; r = 2 + t * 8
        c.px(12 + math.cos(a) * r, 12 + math.sin(a) * r, E1)
    c.sparks([(3, 4), (21, 20), (20, 4), (3, 20)], EG); return c
def e_burn():   # 만화소각 — 흩날리며 타오르는 불씨
    c = Cv(E_BG)
    c.disc(12, 14, 3, 3, E2); c.disc(12, 14, 1.6, 1.6, EG)
    for k in range(10):
        a = k * math.pi * 2 / 10; c.line(12 + math.cos(a) * 5, 14 + math.sin(a) * 5, 12 + math.cos(a) * (9 + k % 3 * 2), 14 + math.sin(a) * (9 + k % 3 * 2), E3 if k % 2 else E4)
    c.sparks([(4, 3), (19, 3), (21, 10), (2, 10), (6, 21), (18, 21)], EW); return c
def e_phoenix():   # 염화봉황 — 날개를 활짝 편 불새
    c = Cv(E_BG)
    c.poly([(12, 8), (2, 3), (4, 10), (8, 14), (11, 15)], E2); c.poly([(12, 8), (22, 3), (20, 10), (16, 14), (13, 15)], E2)
    c.poly([(12, 9), (5, 6), (6, 10), (9, 13)], E3); c.poly([(12, 9), (19, 6), (18, 10), (15, 13)], E3)
    c.poly([(12, 6), (14, 11), (13, 19), (12, 22), (11, 19), (10, 11)], E3); c.poly([(12, 8), (13, 12), (12, 18), (11, 12)], EG)
    c.disc(12, 7, 1.6, 1.8, EG); c.px(12, 4, E3); c.line(12, 3, 14, 2, E3)
    c.line(8, 18, 6, 22, E1); c.line(16, 18, 18, 22, E1); c.px(12, 8, EW); c.sparks([(3, 15), (21, 15)], E4); return c
def e_step():   # 낙화유수 — 꽃잎이 흩날리며 스치는 자리
    c = Cv(E_BG)
    c.line(2, 18, 20, 6, E1); c.line(2, 19, 20, 7, E2); c.line(4, 21, 20, 9, E1)
    for (x, y, a) in [(8, 10, .6), (14, 14, 1.2), (18, 5, .2), (5, 15, 1.9), (11, 5, 1.0), (19, 16, 2.4)]:
        c.poly([(x, y - 2), (x + 1.5, y), (x, y + 2), (x - 1.5, y)], E3); c.px(x, y, EG)
    c.disc(20, 6, 1.6, 1.6, EG); return c
def e_avatar():   # 화신강림 — 불꽃 후광 속 무희
    c = Cv(E_BG)
    c.ring(12, 12, 8.5, 10, E2); c.ring(12, 12, 8.5, 9, E3)
    for k in range(8):
        a = k * math.pi / 4 + .2; flame_drop(c, 12 + math.cos(a) * 10.5, 12 + math.sin(a) * 10.5 + 2, 3, 1)
    c.poly([(12, 8), (15, 13), (16, 20), (8, 20), (9, 13)], E2); c.poly([(12, 9), (14, 13), (14, 19), (10, 19), (10, 13)], E3)
    c.disc(12, 7, 2, 2.2, EG); c.px(11, 7, E1); c.px(13, 7, E1)
    c.line(7, 12, 4, 8, E4); c.line(17, 12, 20, 8, E4); c.sparks([(4, 7), (20, 7)], EW); return c
def e_weapon():   # 화무십이연 — 쌍부채와 열두 불꽃 고리
    c = Cv(E_BG)
    for k in range(12):
        a = k * math.pi / 6 - math.pi / 2; c.disc(12 + math.cos(a) * 9.5, 12 + math.sin(a) * 9.5, 1.3, 1.3, EG if k % 3 == 0 else E3)
    petal_fan(c, 10, 17, -math.pi * .74, 9, .5, (E2, E3, EG)); petal_fan(c, 14, 17, -math.pi * .26, 9, .5, (E1, E2, EG))
    c.px(12, 17, EW); c.px(12, 18, EW); return c

# ───────── 011 ─────────
def katana(c, x0, y0, x1, y1, blade=SW, edge=S4):
    c.line(x0, y0, x1, y1, edge); c.line(x0 + 1, y0, x1 + 1, y1, blade)
def s_fire():   # 월백 검무 — 하얀 카타나와 베인 호
    c = Cv(S_BG)
    c.arc(12, 14, 9, 8, math.pi * 1.1, math.pi * 1.9, S2); c.arc(12, 14, 8, 7, math.pi * 1.15, math.pi * 1.85, S3)
    katana(c, 4, 21, 19, 4); c.line(3, 22, 5, 20, S1); c.px(7, 19, SD); c.line(6, 18, 8, 20, S3)
    c.sparks([(20, 18), (4, 5), (21, 8), (3, 12)], S4); return c
# 12월 19일 011 개편(설계안 「SEKKA 011 — 설화」) — 칸 11개: 평타 + 1 2 3 4 R Z F H G + X
def plum(c, cx, cy, r, col, core=None):   # 백매화 — 둥근 꽃잎 다섯
    for k in range(5):
        a = k * math.pi * 2 / 5 - math.pi / 2; c.disc(cx + math.cos(a) * r, cy + math.sin(a) * r, r * .62 + .3, r * .62 + .3, col)
    c.px(cx, cy, core or SW)
def s_petal():   # 빙화백참 — 검에서 쏟아지는 꽃잎 칼날
    c = Cv(S_BG)
    katana(c, 3, 21, 11, 13)
    for i, (x, y) in enumerate([(13, 11), (16, 7), (19, 12), (15, 15), (20, 4), (11, 6), (19, 18)]):
        plum(c, x, y, 1.4 if i % 2 else 1.1, S3 if i % 3 else S2)
    c.line(12, 12, 21, 5, S4); c.sparks([(5, 5), (9, 19), (22, 21)], S4); return c
def s_blink():   # 백화유영 — 꽃 사이를 잇는 순간이동 선
    c = Cv(S_BG)
    pts = [(4, 18), (10, 6), (16, 17), (20, 5)]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]): c.line(x0, y0, x1, y1, S2)
    for i, (x, y) in enumerate(pts): plum(c, x, y, 1.6, S3 if i % 2 else S4)
    c.line(10, 6, 16, 17, SW); c.sparks([(3, 4), (21, 21), (13, 2)], S4); return c
def s_seal():   # 설화봉인 — 바닥의 얼음꽃에서 뻗는 서리 사슬
    c = Cv(S_BG)
    c.disc(12, 18, 9, 3.2, S1); c.ring(12, 18, 8.2, 9.2, S2)
    plum(c, 12, 16, 3, S3, SW)
    for (x0, y0, x1, y1) in [(9, 15, 3, 5), (15, 15, 21, 4), (12, 13, 12, 2)]:
        n = 6
        for k in range(n + 1):
            x, y = x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n
            c.rect(x - .5, y - .5, 2 if k % 2 else 1, 1 if k % 2 else 2, S4 if k % 2 else S3)
    c.sparks([(4, 4), (20, 3), (12, 1)], SW); return c
def s_mirrors():   # 빙화경계 — 둘레를 둘러싼 얼음 거울 여섯
    c = Cv(S_BG)
    c.disc(12, 13, 2.2, 2.2, S3); c.px(12, 13, SW)
    for k in range(6):
        a = k * math.pi / 3 + .3; x, y = 12 + math.cos(a) * 8, 13 + math.sin(a) * 7
        c.rect(x - 1.5, y - 3, 3, 6, S2); c.rect(x - .5, y - 2.5, 1, 5, SW)
    c.line(4, 22, 20, 22, S1); c.sparks([(2, 2), (21, 2)], S4); return c
def s_swap():   # 설화교체 — 남는 얼음 분신과 미끄러지는 몸
    c = Cv(S_BG)
    c.disc(7, 7, 2, 2, S2); c.poly([(4, 20), (7, 9), (10, 20)], S2); c.poly([(5, 20), (7, 12), (9, 20)], S3)
    c.disc(17, 7, 2, 2, SW); c.poly([(14, 20), (17, 9), (20, 20)], S4); c.poly([(15, 20), (17, 12), (19, 20)], SW)
    c.line(10, 4, 14, 4, S4); c.line(13, 3, 14, 4, S4); c.line(13, 5, 14, 4, S4)
    c.line(14, 23, 10, 23, S3); c.line(11, 22, 10, 23, S3); c.line(11, 24, 10, 23, S3)
    c.line(2, 22, 22, 22, S1); return c
def s_moonfall():   # 월하빙화 — 달 같은 얼음꽃과 내리꽂히는 칼날
    c = Cv(S_BG)
    plum(c, 12, 6, 3.2, S3, SW); c.ring(12, 6, 5.5, 6.2, S2)
    for x in (5, 12, 19): c.line(x, 12, x - 1, 20, S4); c.px(x - 1, 21, SW)
    c.line(3, 22, 21, 22, S2); c.sparks([(8, 16), (16, 15), (3, 3), (21, 2)], S4); return c
def s_rebirth():   # 화경전생 — 깨지는 몸 조각과 뒤에서 피는 꽃
    c = Cv(S_BG)
    c.poly([(4, 21), (6, 10), (9, 6), (10, 21)], S1)
    for (x, y) in [(8, 8), (11, 12), (7, 15), (12, 17), (10, 4)]: c.rect(x, y, 2, 2, S3)
    plum(c, 17, 13, 3.5, S3, SW); c.line(14, 4, 21, 4, S4); c.line(13, 5, 20, 5, SW)
    c.sparks([(20, 20), (3, 3), (14, 21)], S4); return c
def s_recall():   # 낙화귀원 — 사방의 꽃잎이 가운데 꽃봉오리로
    c = Cv(S_BG)
    c.disc(12, 12, 3.5, 4.5, S3); c.disc(12, 11, 2, 3, SW)
    for k in range(8):
        a = k * math.pi / 4; x, y = 12 + math.cos(a) * 9, 12 + math.sin(a) * 9
        c.line(x, y, 12 + math.cos(a) * 5, 12 + math.sin(a) * 5, S2); c.rect(x - .5, y - .5, 2, 2, S4)
    return c
def s_ult():   # 만화동천 — 하늘까지 얼음꽃이 만개한 세계
    c = Cv(S_BG)
    for (x, y, r) in [(12, 12, 4.4), (5, 6, 2), (19, 5, 2.2), (4, 18, 1.8), (20, 18, 2), (12, 3, 1.4), (12, 21, 1.5)]:
        plum(c, x, y, r, S3 if r < 3 else S4, SW)
    c.ring(12, 12, 9.6, 10.4, S2); c.px(12, 12, hx("#ffffff")); return c
def s_weapon():   # 일섬설야 — 한 번에 가르는 흰 일섬 · 베인 백매화
    c = Cv(S_BG)
    plum(c, 7, 7, 1.6, S3); plum(c, 17, 17, 1.6, S3)
    c.poly([(1, 20), (22, 3), (22, 6), (3, 22)], S2); c.line(1, 20, 22, 3, SW); c.line(2, 21, 22, 4, S4); c.line(3, 21, 20, 6, S3)
    c.rect(18, 1, 5, 1, S3); c.line(20, 1, 22, 4, SW)
    c.sparks([(6, 9), (12, 5), (16, 19), (9, 17), (4, 14), (20, 14)], S4); return c

EN = [e_fire, e_butterfly, e_crescent, e_seed, e_whirl, e_burn, e_phoenix, e_step, e_avatar, e_weapon]
SK = [s_fire, s_petal, s_blink, s_seal, s_rebirth, s_mirrors, s_moonfall, s_swap, s_recall, s_ult, s_weapon]
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name, fs in (("en", EN), ("sk", SK)):
        im = Image.new("RGBA", (W * len(fs), W))
        for i, f in enumerate(fs): im.paste(Image.fromarray(f().a), (i * W, 0))
        im.save(OUT + f"px_icons_{name}.webp", lossless=True)
        im.resize((im.width * 6, im.height * 6), Image.NEAREST).save(f"/tmp/icons_{name}.png")
    print("ok")
