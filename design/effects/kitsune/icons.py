# Kitsune 009 스킬 아이콘 — 직접 찍은 도트(24×24 × 11칸). 12월 12일 사용자 "스킬 이미지 도트 형식으로" — 레비아탄 아이콘(design/effects/leviathan/icons.py)과 같은 꼴
# 실행: python3 design/effects/kitsune/icons.py → public/.../kitsune/px/ks_icons.webp (칸 차례는 kitsuneArt.js ICON)
import math, os
import numpy as np
from PIL import Image

W = 24
OUT = os.path.join(os.path.dirname(__file__), "../../../public/assets/game/rpg/effects/hidden-jobs/kitsune/px/ks_icons.webp")

def hx(s, a=255): return (int(s[1:3], 16), int(s[3:5], 16), int(s[5:7], 16), a)
# 청월 밤 팔레트 — 톤다운 남색 바탕 · 푸른 여우불 · 달빛 흰빛 · 여우 털 연회색 · 붉은 끈 한 점
BG0, BG1, BG2 = hx("#090f22"), hx("#101a36"), hx("#17244a")
B1, B2, B3, B4 = hx("#24467e"), hx("#3a6fb4"), hx("#6fa6de"), hx("#b4dcf6")
MOON = hx("#eef6ff")
F1, F2, F3 = hx("#55617a"), hx("#9aa6bc"), hx("#d8dfea")
RED = hx("#b85a6a")
EYE = hx("#8ff0ff")

class Cv:
    def __init__(s): s.a = np.zeros((W, W, 4), np.uint8)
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

def base():
    c = Cv(); c.rect(0, 0, W, W, BG0); c.rect(1, 1, W - 2, W - 2, BG1)
    for y in range(1, W - 1):   # 아래로 짙어지는 밤빛 — 점 섞기
        for x in range(1, W - 1):
            if (y > 17) or (y > 13 and (x + y) % 2 == 0) or (y > 9 and (x * 3 + y) % 7 == 0): c.px(x, y, BG2)
    return c

def stars(c, pts, col=B3):
    for p in pts: c.px(*p, col)

def flame(c, cx, by, h, w=2):   # 위로 가늘어지는 여우불 한 점(아래 둥글고 위 뾰족)
    c.disc(cx, by - 1, w, 1.6, B2)
    c.poly([(cx - w, by - 1), (cx + w, by - 1), (cx + .5, by - h)], B2)
    c.poly([(cx - w + 1, by - 1), (cx + w - 1, by - 1), (cx + .3, by - h + 2)], B3)
    c.px(cx, by - 1, B4); c.px(cx, by - 2, MOON)

def crescent(c, cx, cy, r, ox, oy, col, rim):   # 원에서 비낀 원을 뺀 초승달 — 바깥 가장자리만 밝게
    for y in range(W):
        for x in range(W):
            a = (x - cx) ** 2 + (y - cy) ** 2 <= r * r
            b = (x - cx - ox) ** 2 + (y - cy - oy) ** 2 <= r * r
            if a and not b: c.px(x, y, rim if (x - cx) ** 2 + (y - cy) ** 2 > (r - 1.3) ** 2 else col)

def fire():   # 청염조 — 푸른 불꽃이 남은 할퀸 자국 셋
    c = base()
    for i, x in enumerate([6, 11, 16]):
        c.line(x + 3, 3 + i, x - 3, 20 - i % 2, B1)
        c.line(x + 4, 3 + i, x - 2, 20 - i % 2, B3)
        c.line(x + 3, 5 + i, x - 1, 16, MOON)
    stars(c, [(21, 4), (3, 6), (21, 18), (2, 19)])
    return c

def crescent_slash():   # 귀화참 — 여우불이 꼬리처럼 붙은 초승달 베기
    c = base()
    crescent(c, 12, 12, 9, -3, -2, B2, B4)
    c.arc(12, 12, 9, 9, .2, 1.4, MOON, 30)
    flame(c, 5, 21, 7, 2); flame(c, 20, 9, 6, 1.8)
    stars(c, [(3, 4), (20, 20)])
    return c

def thread():   # 청사절명 — 두 표식을 잇는 푸른 실과 끊는 바늘
    c = base()
    for (x, y) in [(5, 17), (19, 6)]:
        c.disc(x, y, 2.6, 2.6, B1); c.disc(x, y, 1.6, 1.6, B3); c.px(x, y, MOON)
    for i in range(15):   # 살짝 늘어진 실
        t = i / 14; x = 5 + 14 * t; y = 17 - 11 * t + math.sin(t * math.pi) * 2.5
        c.px(x, y, B4)
    c.line(9, 4, 15, 18, F2); c.line(10, 4, 16, 18, F3); c.px(9, 4, MOON); c.px(10, 3, MOON)   # 바늘
    c.px(12, 11, RED); c.px(13, 12, RED)   # 끊기는 자리
    stars(c, [(3, 4), (21, 20), (20, 14)])
    return c

def drop():   # 낙월참 — 위에서 내리꽂히는 달 + 떨어진 자리 충격
    c = base()
    for i in range(4): c.line(8 + i * 2, 1, 8 + i * 2, 6 + i, B1)   # 떨어진 자국
    c.disc(12, 10, 5.5, 5.5, B3); c.disc(12, 10, 4.5, 4.5, B4); c.disc(14, 8, 4, 4, BG1)   # 내려오는 초승달
    crescent(c, 12, 10, 5.5, 2.5, -2.5, B4, MOON)
    c.rect(2, 20, 20, 2, B1); c.arc(12, 20, 9, 2, math.pi, math.tau, B3, 30)
    c.line(4, 17, 2, 14, B3); c.line(20, 17, 22, 14, B3); c.px(12, 19, MOON); c.px(11, 19, MOON); c.px(13, 19, MOON)
    return c

def spin():   # 회천귀무 — 몸 둘레를 도는 여우불 고리
    c = base()
    c.arc(12, 12, 9, 9, 0, math.tau, B1, 80)
    c.arc(12, 12, 8, 8, -.3, 2.4, B3, 50); c.arc(12, 12, 8, 8, 2.9, 5.6, B3, 50)
    c.arc(12, 12, 9, 9, .2, 1.6, MOON, 30); c.arc(12, 12, 9, 9, 3.4, 4.8, MOON, 30)
    c.arc(12, 12, 4.5, 4.5, 1, 5.5, B2, 40)
    for a in [0.3, 2.4, 4.5]: flame(c, 12 + math.cos(a) * 8, 14 + math.sin(a) * 8, 6, 2)
    c.px(12, 12, B4)
    return c

def counter():   # 반명살 — 앞을 막는 여우 눈 + 되받아 베는 선
    c = base()
    c.poly([(2, 12), (12, 5), (22, 12), (12, 19)], B1)
    c.poly([(4, 12), (12, 7), (20, 12), (12, 17)], B2)
    c.disc(12, 12, 3.5, 4.5, B4); c.rect(11.5, 8, 1, 9, BG0); c.px(13, 10, MOON)
    c.line(3, 21, 21, 3, MOON); c.line(4, 21, 21, 4, B3)
    stars(c, [(3, 4), (20, 20)])
    return c

def moon():   # 쌍월귀환 — 겹친 두 달과 돌아오는 화살표
    c = base()
    crescent(c, 8, 10, 5.5, 3, -2, B3, B4)
    crescent(c, 16, 14, 5.5, -3, 2, B2, MOON)
    c.arc(12, 12, 10, 10, 3.6, 5.4, B4, 30)
    c.px(17, 3, MOON); c.px(18, 4, MOON); c.px(16, 4, MOON)   # 화살촉
    stars(c, [(3, 20), (21, 21), (2, 3)])
    return c

def awaken():   # 구미현신 — 꼬리 아홉 갈래 위로 떠오른 여우 얼굴
    c = base()
    for i in range(9):   # 뒤로 부채처럼 퍼진 꼬리 아홉
        a = math.pi * .82 + (i + .5) * math.pi * 1.36 / 9
        ex, ey = 12 + math.cos(a) * 11, 17 + math.sin(a) * 13
        c.line(12, 17, ex, ey, B2); c.line(12.6, 17, ex + .6, ey, B2)
        c.px(ex, ey, MOON); c.px(12 + math.cos(a) * 9.5, 17 + math.sin(a) * 11, B4)
    c.poly([(8, 12), (9.5, 8), (11, 12)], F2); c.poly([(16, 12), (14.5, 8), (13, 12)], F2)   # 귀
    c.px(9.5, 10, RED); c.px(14.5, 10, RED)
    c.poly([(7.5, 12), (16.5, 12), (15, 17), (12, 22), (9, 17)], F3)   # 얼굴
    c.poly([(10, 17), (14, 17), (12, 22)], F2)
    c.px(10, 14, EYE); c.px(14, 14, EYE)
    c.px(12, 21, BG0); c.px(12, 13, RED)
    return c

def jaw():   # 천호아 — 위아래에서 물어뜯는 여우 이빨
    c = base()
    c.poly([(2, 3), (22, 3), (20, 8), (4, 8)], B1); c.poly([(2, 21), (22, 21), (20, 16), (4, 16)], B1)
    for x in range(4, 21, 4):
        c.poly([(x - 1.5, 8), (x + 1.5, 8), (x, 12)], F3); c.poly([(x + .5, 16), (x + 3.5, 16), (x + 2, 12)], F3)
    c.line(3, 3, 21, 3, B3); c.line(3, 21, 21, 21, B3)
    c.line(2, 12, 22, 12, B2); c.px(12, 12, MOON); c.px(6, 12, B4); c.px(18, 12, B4)
    return c

def gate():   # 구문개방 — 푸른 빛이 새는 신사 문
    c = base()
    c.rect(8, 9, 8, 13, B1); c.rect(9, 10, 6, 12, B3); c.rect(11, 11, 2, 11, MOON)   # 문 안 빛
    c.rect(2, 3, 20, 2, F2); c.rect(1, 3, 1, 1, F2); c.rect(22, 3, 1, 1, F2); c.line(2, 2, 21, 2, F3)
    c.rect(4, 7, 16, 1, F2)
    c.rect(5, 5, 2, 17, F1); c.rect(17, 5, 2, 17, F1); c.rect(5, 5, 1, 17, F2); c.rect(17, 5, 1, 17, F2)
    c.px(12, 5, RED); c.px(12, 6, RED)
    flame(c, 3, 21, 4, 1.2); flame(c, 21, 21, 4, 1.2)
    return c

def ult():   # 청월종언 — 검은 해를 가린 푸른 달(일식)과 빛살
    c = base()
    for i in range(12):
        a = i * math.tau / 12; r0, r1 = 8, 11 if i % 2 == 0 else 9.5
        c.line(12 + math.cos(a) * r0, 12 + math.sin(a) * r0, 12 + math.cos(a) * r1, 12 + math.sin(a) * r1, B3 if i % 2 else B4)
    c.disc(12, 12, 7, 7, B4); c.disc(12, 12, 6.3, 6.3, B2)
    c.disc(13, 11, 5.6, 5.6, BG0)
    c.arc(12, 12, 7, 7, 1.7, 3.6, MOON, 30)
    c.px(9, 15, EYE)
    return c

CELLS = [fire, crescent_slash, thread, drop, spin, counter, moon, awaken, jaw, gate, ult]

if __name__ == "__main__":
    sheet = np.concatenate([f().a for f in CELLS], axis=1)
    Image.fromarray(sheet, "RGBA").save(OUT, lossless=True)
    big = Image.fromarray(sheet, "RGBA").resize((sheet.shape[1] * 8, W * 8), Image.NEAREST)
    big.save("/tmp/ks_icons_big.png")
    print("ks_icons", sheet.shape[1] // W, "칸 →", os.path.normpath(OUT))
