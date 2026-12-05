# Leviathan 007 스킬 아이콘 — 직접 찍은 도트(24×24 × 12칸). 12월 5일 사용자 "이미지로 넣지 말고 도트로 찍어서 스킬 느낌 넣어줘"
# 실행: python3 design/effects/leviathan/icons.py → public/.../leviathan/px/lv_icons.webp (칸 차례는 leviathanArt.js ICON)
import math, os
import numpy as np
from PIL import Image

W = 24
OUT = os.path.join(os.path.dirname(__file__), "../../../public/assets/game/rpg/effects/hidden-jobs/leviathan/px/lv_icons.webp")

def hx(s, a=255): return (int(s[1:3], 16), int(s[3:5], 16), int(s[5:7], 16), a)
# 깊은 바다 팔레트 — 톤다운 청록 · 물거품 흰빛 · 고래 회청 · 심연 보라 한 점
BG0, BG1, BG2 = hx("#081820"), hx("#0e2530"), hx("#16384a")
T1, T2, T3, T4 = hx("#1f5e72"), hx("#2f8ea3"), hx("#5cc4cf"), hx("#a8eef0")
FOAM = hx("#eafcff")
G1, G2, G3 = hx("#2c3d4d"), hx("#4c6377"), hx("#7f97a8")
V2, V3 = hx("#4a3a78"), hx("#8a76c8")
EYE = hx("#7ff5e6")

class Cv:
    def __init__(s):
        s.a = np.zeros((W, W, 4), np.uint8)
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
    for y in range(1, W - 1):   # 위에서 아래로 옅어지는 물빛 — 점 섞기로 부드럽게
        for x in range(1, W - 1):
            if (y > 16) or (y > 12 and (x + y) % 2 == 0) or (y > 8 and (x * 3 + y) % 7 == 0): c.px(x, y, BG2)
    return c

def wave_floor(c, y=19, pal=(T1, T2, T3)):
    for x in range(1, W - 1):
        h = y + round(math.sin(x * .8) * .8)
        c.rect(x, h, 1, W - 1 - h, pal[0]); c.px(x, h, pal[1])
        if x % 5 == 2: c.px(x, h - 1, pal[2])

def crescent(c, cx, cy, r, ox, oy, col, rim):   # 원에서 비낀 원을 뺀 초승달 — 바깥 가장자리만 밝게
    for y in range(W):
        for x in range(W):
            a = (x - cx) ** 2 + (y - cy) ** 2 <= r * r
            b = (x - cx - ox) ** 2 + (y - cy - oy) ** 2 <= r * r
            if a and not b: c.px(x, y, rim if (x - cx) ** 2 + (y - cy) ** 2 > (r - 1.3) ** 2 else col)

def fire():   # 심해의 파쇄격 — 엇갈려 베는 초승달 물날 둘
    c = base()
    crescent(c, 13, 12, 9, 3, -3, T2, T4)
    crescent(c, 10, 13, 6, 2, -2, T3, FOAM)
    for p in [(21, 4), (3, 20), (22, 15), (5, 5), (19, 20)]: c.px(*p, T4)
    return c

def chase():   # 거신의 꼬리 내려치기 — 내리찍는 고래 꼬리 + 물보라
    c = base(); wave_floor(c, 19)
    c.poly([(11, 6), (13, 6), (13.5, 16), (10.5, 16)], G2)          # 꼬리자루
    c.poly([(2, 4), (8, 6), (12, 9), (6, 9), (3, 7)], G2)           # 왼 지느러미
    c.poly([(22, 4), (16, 6), (12, 9), (18, 9), (21, 7)], G2)
    c.line(3, 5, 9, 7, G3); c.line(21, 5, 15, 7, G3); c.line(11, 7, 11, 15, G3)
    c.line(12, 9, 12, 16, G1)
    for (x, y, col) in [(7, 15, T3), (5, 13, T4), (17, 15, T3), (19, 13, T4), (9, 12, FOAM), (15, 12, FOAM), (12, 17, FOAM), (4, 17, T4), (20, 17, T4)]: c.px(x, y, col)
    c.rect(8, 17, 8, 1, T4)
    return c

def tail():   # 해저 지각 붕괴 — 갈라진 바닥 위로 짓눌리는 물 구체
    c = base()
    c.rect(1, 17, W - 2, 6, G1); c.rect(1, 17, W - 2, 1, G2)
    for (x0, y0, x1, y1) in [(12, 17, 9, 22), (12, 17, 15, 22), (6, 18, 4, 22), (18, 18, 21, 21)]: c.line(x0, y0, x1, y1, BG0)
    c.disc(12, 9, 6, 6, T1); c.disc(12, 9, 5, 5, T2); c.disc(11, 8, 3, 3, T3); c.disc(10, 7, 1.2, 1.2, FOAM)
    c.arc(12, 9, 8, 8, 0, math.tau, T1, 90)
    for p in [(3, 15), (21, 15), (7, 16), (17, 16)]: c.px(*p, T3)
    c.line(12, 15, 12, 18, T4)
    return c

def call():   # 암사의 소용돌이 — 안으로 말리는 소용돌이
    c = base()
    for i in range(160):
        t = i / 160; a = t * math.tau * 2.6; r = 1 + t * 9
        col = FOAM if t < .2 else T4 if t < .45 else T3 if t < .7 else T2
        c.px(12 + math.cos(a) * r, 12 + math.sin(a) * r * .75, col)
        c.px(12 + math.cos(a + .12) * r, 12 + math.sin(a + .12) * r * .75, T1 if t > .5 else col)
    c.px(12, 12, V3)
    return c

def breach():   # 고래의 도약 — 물 위로 활처럼 솟는 고래
    c = base(); wave_floor(c, 18)
    pts = [(4, 18), (6, 11), (10, 6), (15, 4), (19, 5), (21, 7), (18, 8), (13, 9), (9, 13), (7, 18)]
    c.poly(pts, G2)
    c.poly([(6, 16), (8, 11), (12, 8), (16, 7), (20, 7), (16, 9), (11, 11), (8, 16)], G3)   # 흰 배
    c.line(10, 6, 15, 4, G3); c.px(18, 6, BG0)
    c.poly([(5, 18), (2, 21), (6, 20), (9, 22), (7, 18)], G2)       # 물속 꼬리
    for p in [(3, 16), (9, 17), (2, 18), (21, 10), (20, 12), (22, 13)]: c.px(*p, FOAM)
    return c

def avatar():   # 대해일 습격 — 덮쳐 오는 큰 파도
    c = base()
    c.poly([(1, 22), (1, 14), (5, 8), (11, 4), (17, 4), (21, 7), (22, 11), (18, 9), (14, 10), (13, 14), (16, 18), (22, 22)], T1)
    c.poly([(3, 16), (7, 9), (12, 6), (17, 5), (20, 8), (16, 8), (12, 10), (10, 15)], T2)
    c.arc(16, 9, 5, 3.5, math.pi * 1.05, math.pi * 2.05, FOAM, 40)
    c.arc(16, 9, 4, 2.5, math.pi * 1.1, math.pi * 1.9, T4, 30)
    for p in [(21, 12), (22, 14), (19, 11), (8, 7), (5, 11)]: c.px(*p, T4)
    c.rect(1, 21, W - 2, 2, T2); c.rect(14, 20, 8, 1, FOAM)
    return c

def dive():   # 심연 잠수 — 수면 물결 고리 아래로 가라앉는 고래 그림자 + 오르는 물방울
    c = base()
    for (r, col) in [(10, T1), (7, T2), (4, T3)]: c.arc(12, 6, r, r * .32, 0, math.tau, col, 90)
    c.rect(10, 5, 5, 2, FOAM)
    c.poly([(5, 14), (9, 11), (15, 11), (19, 13), (15, 16), (9, 16)], V2)   # 아래로 잠기는 고래 그림자
    c.poly([(19, 13), (22, 10), (21, 14), (22, 17)], V2)
    c.line(8, 14, 15, 14, V3); c.px(8, 13, EYE)
    for (x, y) in [(6, 10), (10, 9), (5, 8), (17, 9)]: c.px(x, y, T3)
    c.line(12, 18, 12, 21, T1); c.poly([(9, 19), (15, 19), (12, 22)], T2)   # 아래로 화살
    return c

def hunt():   # 종말의 해일: 심해 포식 — 해일 위로 솟는 바다뱀 머리
    c = base(); wave_floor(c, 17, (T1, T3, FOAM))
    c.poly([(6, 18), (7, 11), (10, 6), (15, 4), (20, 6), (21, 9), (16, 9), (12, 11), (11, 18)], G1)
    c.poly([(15, 4), (20, 6), (21, 9), (16, 9)], G2)
    c.poly([(16, 10), (21, 10), (19, 13), (15, 12)], G1)              # 벌린 아래턱
    c.line(16, 9, 21, 9, FOAM); c.px(17, 10, FOAM); c.px(19, 10, FOAM)  # 이빨
    c.px(16, 6, EYE); c.px(17, 6, EYE)
    for y in (8, 11, 14): c.line(7, y, 9, y - 2, G3)                    # 등 가시
    c.line(10, 5, 8, 2, G3); c.line(13, 4, 12, 1, G3)
    return c

def geyser():   # 심연의 대분출 — 바닥에서 솟는 물기둥
    c = base(); wave_floor(c, 19)
    c.rect(10, 5, 4, 15, T2); c.rect(11, 4, 2, 16, T3); c.rect(11, 6, 1, 12, FOAM)
    c.disc(12, 4, 4, 2, T3); c.disc(12, 3, 2, 1.2, FOAM)
    for (x, y) in [(6, 4), (18, 4), (5, 8), (19, 8), (7, 2), (17, 1)]: c.px(x, y, T4)
    c.disc(12, 19, 6, 1.5, T4)
    return c

def tide():   # 리바이어던의 진노 — 앞으로 쏘는 물줄기 광선
    c = base()
    c.disc(4, 12, 3, 3, T2); c.disc(4, 12, 1.5, 1.5, FOAM)
    c.rect(5, 10, 17, 5, T1); c.rect(5, 11, 18, 3, T2); c.rect(6, 12, 17, 1, FOAM)
    for x in range(7, 22, 3): c.px(x, 10, T3); c.px(x + 1, 14, T3)
    for p in [(21, 8), (22, 16), (19, 7), (20, 17)]: c.px(*p, T4)
    return c

def judge():   # 해일의 심판 — 나란히 솟는 물기둥 셋
    c = base(); wave_floor(c, 20)
    for (x, top, w) in [(4, 9, 3), (11, 3, 3), (18, 7, 3)]:
        c.rect(x - 1, top, w + 2, 20 - top, T1); c.rect(x, top, w, 20 - top, T2); c.rect(x + 1, top + 1, 1, 18 - top, FOAM)
        c.disc(x + 1, top, 2.5, 1.2, T4)
    for p in [(8, 2), (16, 1), (2, 6), (22, 5)]: c.px(*p, T4)
    return c

def drake():   # 심해룡의 강림 — 왼쪽 위에서 비스듬히 내리꽂히는 해룡 + 착지 물보라
    c = base()
    for i in range(4): c.line(1 + i * 3, 2 + i, 5 + i * 3, 2 + i, T1)  # 지나온 물살 자국
    c.poly([(1, 1), (6, 1), (12, 8), (11, 11), (5, 6)], G1)             # 목
    c.poly([(9, 7), (14, 6), (19, 10), (21, 15), (18, 18), (14, 15), (10, 11)], G1)   # 머리
    c.poly([(14, 6), (19, 10), (21, 15), (17, 12)], V2)
    c.poly([(12, 13), (16, 17), (14, 20), (10, 16)], G2)                # 벌린 아래턱
    c.line(14, 15, 18, 18, FOAM); c.px(12, 15, FOAM); c.px(13, 17, FOAM)
    c.line(9, 6, 7, 1, V3); c.line(12, 6, 12, 1, V3); c.line(6, 4, 3, 7, V3)   # 뿔 · 가시
    c.px(16, 10, EYE); c.px(17, 10, EYE); c.px(17, 9, FOAM)
    c.arc(17, 21, 6, 1.3, math.pi, math.tau, T4, 30); c.px(22, 18, T4); c.px(11, 21, T4)
    return c

CELLS = [fire, chase, tail, call, breach, avatar, dive, hunt, geyser, tide, judge, drake]

if __name__ == "__main__":
    sheet = np.concatenate([f().a for f in CELLS], axis=1)
    Image.fromarray(sheet, "RGBA").save(OUT, lossless=True)
    print("lv_icons", sheet.shape[1] // W, "칸 →", os.path.normpath(OUT))
