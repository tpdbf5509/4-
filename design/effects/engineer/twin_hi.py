# Engineer 003 패러독스 쌍포 — 포 몸 둘과 얼굴 홀로그램(11월 29일 사용자 「사진의 느낌이 없어. 비교해가며 다시 만들어줘」).
# 참고 그림(사용자 첨부 「Paradox Iron Cannons」)의 생김새를 따라 코드로 직접 그린다 — 흰 장갑 · 굵은 네온 테두리 · 안쪽 노란 빛 판 · 검은 가시 · 톱니 사이 전류.
# 분홍은 엔지니어 파랑으로(사용자 지시). 매끈한 일러스트 느낌이라 도트가 아니라 4배로 그려 줄이고(안티에일리어싱) 네온은 번짐을 깐다.
# 시트는 화면 1단위 = s 픽셀(engineerPxData.js ENGINEER_TWIN 의 s). twin.py 가 이 파일의 함수를 불러 묶는다.
import math
from PIL import Image, ImageDraw, ImageFilter

SS = 4                 # 덧그리기 배수(줄일 때 매끈해진다)
NEON, NEON2 = (55, 139, 255), (112, 207, 255)   # #378BFF · #70CFFF — 참고 그림의 분홍 자리
DEEP = (23, 59, 131)                            # #173B83
ICE = (231, 247, 255)                           # #E7F7FF
YEL, YEL2, YEL3 = (255, 216, 79), (255, 243, 176), (255, 236, 120)   # #FFD84F · #FFF3B0
WHITE, PALE, GREY, GREY2 = (240, 243, 247), (206, 212, 220), (150, 158, 170), (104, 112, 124)
DARK, DARK2, BLACK, INK = (58, 64, 74), (38, 43, 51), (22, 25, 30), (12, 14, 18)

class Pen:
    """u 단위 좌표(화면 1단위)로 그리는 붓. ox, oy 는 칸 안에서 원점(기준점) 자리(단위)"""
    def __init__(s, w, h, ox, oy, px):
        s.k = px * SS; s.ox, s.oy = ox, oy; s.W, s.H = int(w * s.k), int(h * s.k)
        s.base = Image.new("RGBA", (s.W, s.H)); s.glow = Image.new("RGBA", (s.W, s.H))
        s.d = ImageDraw.Draw(s.base); s.g = ImageDraw.Draw(s.glow)
    def P(s, pts): return [((x + s.ox) * s.k, (y + s.oy) * s.k) for x, y in pts]
    def poly(s, pts, fill=None, line=None, lw=1.0, glow=False):
        q = s.P(pts)
        if fill: s.d.polygon(q, fill=fill + (255,) if len(fill) == 3 else fill)
        if line: s.d.line(q + [q[0]], fill=line + (255,) if len(line) == 3 else line, width=max(1, int(lw * s.k)), joint="curve")
        if glow: s.g.polygon(q, fill=(glow if isinstance(glow, tuple) else line or fill) + (255,))
    def rect(s, x0, y0, x1, y1, **kw): s.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], **kw)
    def line(s, pts, col, lw=1.0, glow=False):
        q = s.P(pts); s.d.line(q, fill=col + (255,) if len(col) == 3 else col, width=max(1, int(lw * s.k)), joint="curve")
        if glow: s.g.line(q, fill=col[:3] + (255,), width=max(1, int(lw * 2.2 * s.k)), joint="curve")
    def dot(s, x, y, r, col):
        (cx, cy), = s.P([(x, y)]); s.d.ellipse([cx - r * s.k, cy - r * s.k, cx + r * s.k, cy + r * s.k], fill=col + (255,) if len(col) == 3 else col)
    def done(s, out_px, blur=2.2, glow_a=0.85):
        g = s.glow.filter(ImageFilter.GaussianBlur(blur * s.k))
        a = g.getchannel("A").point(lambda v: min(255, int(v * glow_a * 1.6))); g.putalpha(a)
        im = Image.alpha_composite(g, s.base)
        top = g.copy(); top.putalpha(g.getchannel("A").point(lambda v: int(v * 0.22)))   # 네온이 장갑 위로도 살짝 번진다
        im = Image.alpha_composite(im, top)
        return im.resize((int(s.W / SS), int(s.H / SS)), Image.LANCZOS)

def spike(p, x, y, d, w=5.0, h=8.0):   # 검은 각뿔 가시 — d 1 아래 · -1 위, 밝은 모서리 하나
    p.poly([(x - w, y), (x, y + h * d), (x + w, y)], fill=BLACK, line=INK, lw=0.5)
    p.poly([(x - w * 0.15, y), (x, y + h * d), (x + w * 0.6, y)], fill=DARK)
    p.line([(x - 0.3, y + h * d * 0.9), (x - w * 0.55, y + d * 0.6)], (120, 128, 140), 0.5)

def framed(p, x0, y0, x1, y1, inner=YEL, sparkle=True):   # 네온 테두리 안의 노란 빛 판(참고 그림 모서리 판)
    p.rect(x0, y0, x1, y1, fill=NEON, line=INK, lw=0.6, glow=NEON)
    t = 1.8
    p.rect(x0 + t, y0 + t, x1 - t, y1 - t, fill=inner, glow=inner)
    p.rect(x0 + t + 1, y0 + t + 1, x1 - t - 1, y0 + t + 2.2, fill=YEL2)
    if sparkle:
        for i in range(3): p.dot(x0 + t + 1.5 + i * (x1 - x0 - 2 * t - 3) / 2.0, y1 - t - 1.5 - (i % 2) * 1.5, 0.45, WHITE)

def bolt(p, x, y0, y1, seed, lw=1.0):   # 위아래 톱니 사이 세로 번개(참고 그림처럼 굵게 꺾인다)
    pts = [(x, y0)]; n = 6
    for i in range(1, n):
        r = math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; r -= math.floor(r)
        pts.append((x + (r - 0.5) * 9, y0 + (y1 - y0) * i / n))
    pts.append((x + 1, y1))
    p.line(pts, DEEP, lw * 3.2); p.line(pts, NEON, lw * 2.2, glow=True); p.line(pts, NEON2, lw * 1.3); p.line(pts, ICE, lw * 0.6)
    for i in (2, 4):   # 잔가지
        a, b = pts[i]; p.line([(a, b), (a + 4 * (1 if i == 2 else -1), b + 2.5), (a + 6 * (1 if i == 2 else -1), b + 1)], NEON2, 0.7, glow=True)

# ── 파란 포 — 오른쪽을 본다. 원점 = 뒤쪽 거치대(사람 머리 옆). 위에서 비스듬히 본 상자(윗면 · 옆면 · 끝면)로 두껍게 ──
BLUE = dict(w=160, h=118, ox=10, oy=58, px=2)
def box(p, x0, x1, y0, y1, dep, top_col, side_col, end_col):   # 옆면 y0~y1, 윗면은 dep 만큼 뒤로(위 오른쪽)
    p.poly([(x0, y0), (x1, y0), (x1 + dep, y0 - dep), (x0 + dep, y0 - dep)], fill=top_col, line=INK, lw=0.9)
    p.poly([(x1, y0), (x1 + dep, y0 - dep), (x1 + dep, y1 - dep), (x1, y1)], fill=end_col, line=INK, lw=0.9)
    p.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], fill=side_col, line=INK, lw=0.9)

def bolt_y(p, x, y0, y1, seed, lw=1.0):   # 톱니 사이 굵게 꺾인 번개 — 참고 그림처럼 노란 심 · 주황 가장자리 · 파란 번짐
    pts = [(x, y0)]; n = 6
    for i in range(1, n):
        r = math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; r -= math.floor(r)
        pts.append((x + (r - 0.5) * 10, y0 + (y1 - y0) * i / n))
    pts.append((x + 1, y1))
    p.line(pts, NEON, lw * 4.6, glow=True); p.line(pts, (232, 140, 40), lw * 3.0); p.line(pts, YEL, lw * 2.0); p.line(pts, YEL2, lw * 0.8)
    for i in (2, 4):
        a, b = pts[i]; dx = 5 if i == 2 else -5
        p.line([(a, b), (a + dx, b + 3), (a + dx * 1.4, b + 1)], YEL, 0.9, glow=True)

def blue_frame(o=0.0, arc=0.0, seed=0, fire=0):
    p = Pen(BLUE["w"], BLUE["h"], BLUE["ox"], BLUE["oy"], BLUE["px"])
    dep, H = 9, 24
    # 뒤 케이블 · 흑철 몸통
    p.line([(6, -4), (-2, 0), (-7, 9), (-6, 18)], INK, 4.6); p.line([(6, -4), (-2, 0), (-7, 9), (-6, 18)], DARK, 2.8)
    box(p, 0, 36, -14, 16, 6, DARK, DARK2, BLACK)
    p.rect(6, 3, 30, 13, fill=BLACK); [p.rect(9 + i * 5, 5, 11 + i * 5, 12, fill=GREY2) for i in range(4)]
    p.line([(1, -15), (6, -20), (42, -20)], NEON, 1.4, glow=True)
    up, lo = -4 - o, 4 + o
    if o > 0.5:   # 입 안 — 파란 빛이 도는 어두운 속
        p.rect(36, up, 130, lo, fill=(18, 30, 70), glow=(40, 100, 230))
        p.rect(36, up, 42, lo, fill=NEON2)
    # 위턱 — 흰 윗면 · 회색 옆면 · 두꺼운 네온 띠 · 앞뒤 모서리 노란 판 · 윗면 검은 가시 · 아래 톱니
    box(p, 30, 132, up - H, up, dep, WHITE, PALE, GREY)
    p.poly([(40 + dep, up - H - dep + 1.5), (110, up - H - dep + 1.5), (108, up - H - 1), (38, up - H - 1)], fill=(253, 254, 255))   # 윗면 광택
    p.rect(30, up - 5, 132, up, fill=NEON, line=INK, lw=0.7, glow=NEON)                   # 아랫입술 네온 띠
    p.rect(30, up - H, 44, up - 5, fill=NEON, line=INK, lw=0.7, glow=NEON); p.rect(33, up - H + 3, 41, up - 8, fill=YEL, glow=YEL)   # 뒤 모서리 판
    p.poly([(116, up - H), (132, up - H), (132 + dep, up - H - dep), (116 + dep, up - H - dep)], fill=NEON, line=INK, lw=0.7, glow=NEON)
    framed(p, 114, up - H, 132, up - 5)                                                    # 앞 모서리 판(네온 틀 + 노란 빛)
    p.rect(52, up - 15, 100, up - 11, fill=GREY2); p.rect(52, up - 15, 100, up - 13.5, fill=DARK)   # 옆면 홈
    p.poly([(60, up - H), (60 + dep, up - H - dep), (84 + dep, up - H - dep), (84, up - H)], fill=(232, 236, 242))
    for x in (68, 98): spike(p, x + dep * 0.5, up - H - dep * 0.5, -1, 6, 11)
    if o >= 0:
        for x in (50, 70, 90, 110): spike(p, x, up, 1, 5, 8)
    # 아래턱 — 회색 옆면 · 아래 두꺼운 네온 · 뒤쪽 검은 홈 · 앞 모서리 아래로 튀어나온 노란 판 · 위로 난 톱니
    p.poly([(34, lo), (128, lo), (128, lo + 18), (34, lo + 18)], fill=(186, 192, 201), line=INK, lw=0.9)
    p.rect(34, lo, 128, lo + 3, fill=PALE)
    p.poly([(56, lo + 18), (128, lo + 18), (124, lo + 26), (60, lo + 26)], fill=NEON, line=INK, lw=0.7, glow=NEON)
    p.rect(36, lo + 6, 56, lo + 16, fill=BLACK); [p.rect(39 + i * 4.5, lo + 7.5, 41 + i * 4.5, lo + 14.5, fill=GREY2) for i in range(4)]
    p.poly([(110, lo + 2), (134, lo + 2), (134, lo + 25), (128, lo + 31), (110, lo + 31)], fill=NEON, line=INK, lw=0.7, glow=NEON)
    p.rect(113, lo + 5, 131, lo + 25, fill=YEL, glow=YEL); p.rect(116, lo + 6, 130, lo + 8, fill=YEL2)
    for i in range(3): p.dot(118 + i * 5, lo + 19 - (i % 2) * 2, 0.5, WHITE)
    if o >= 0:
        for x in (58, 80, 102): spike(p, x, lo, -1, 5, 8)
    else:   # 닫힘(o < 0) — 두 턱이 맞물린 이음매로 노란 빛이 샌다. arc = 빛 세기
        p.rect(38, -1.6, 128, 1.6, fill=YEL, glow=YEL)
        if arc > 0: p.rect(40, -0.7, 126, 0.7, fill=YEL2, glow=YEL)
    if arc > 0 and o > 3:
        for j, x in enumerate([48, 61, 74, 87, 100, 113, 124]):
            if x < 42 + 86 * arc: bolt_y(p, x, up + 2, lo - 2, seed * 7 + j, 1.0)
    if fire:
        p.poly([(132, -5), (150, -11), (154, 0), (150, 11), (132, 5)], fill=YEL2, glow=YEL)
    return p.done(BLUE["px"], blur=2.4, glow_a=1.0)

# ── 닫힌 포 — 파란 포와 같은 무기가 닫힌 모습(11월 29일 사용자 "둘은 같은 무기, 왼쪽은 열림 · 오른쪽은 닫힘").
#    파란 포 그림을 턱을 붙여 그린 뒤 총구가 위로 가게 반시계 90° 돌린다. 기준점 = 뒤 거치대
def closed_frame(k=0, fire=0):
    return blue_frame(-4, [0, .5, 1][k], 0, fire).rotate(90, expand=True)
CLOSED = dict(ox=BLUE["oy"], oy=BLUE["w"] - BLUE["ox"], px=BLUE["px"])

# ── (예전) 노란 포 — 위로 선 긴 기둥(앞면 회색 · 왼쪽 옆면 검정). 원점 = 밑동 가운데 ──
GOLD = dict(w=70, h=204, ox=32, oy=194, px=2)
def gold_frame(k=0, fire=0):
    p = Pen(GOLD["w"], GOLD["h"], GOLD["ox"], GOLD["oy"], GOLD["px"])
    yl = [YEL, YEL3, YEL2][k]
    # 고정쇠(오른쪽 아래 검은 원통)
    p.poly([(14, -96), (28, -100), (30, -38), (16, -32)], fill=DARK2, line=INK, lw=0.9)
    p.rect(19, -92, 27, -42, fill=BLACK); p.line([(28, -98), (29, -40)], GREY2, 0.9)
    # 왼쪽 검은 옆면(비스듬히 보이는 면) · 노란 홈 셋 · 네온 가장자리
    p.poly([(-20, -172), (-6, -178), (-6, -14), (-20, -20)], fill=DARK2, line=INK, lw=0.9)
    for y in (-128, -112, -96):
        p.poly([(-18, y + 3), (-8, y - 2), (-8, y + 2), (-18, y + 7)], fill=yl, glow=yl)
    p.poly([(-20, -60), (-6, -64), (-6, -50), (-20, -46)], fill=BLACK)
    p.line([(-21, -171), (-21, -21)], NEON, 1.6, glow=True)
    # 앞면 — 회색 · 위아래 큰 노란 빛 판(두꺼운 네온 틀)
    p.poly([(-6, -178), (16, -178), (20, -172), (20, -14), (-6, -14)], fill=(170, 177, 187), line=INK, lw=0.9)
    p.rect(-4, -176, 0, -16, fill=PALE)
    p.rect(-4, -170, 18, -128, fill=NEON, line=INK, lw=0.7, glow=NEON); p.rect(0, -166, 15, -132, fill=yl, glow=yl); p.rect(1, -165, 14, -161, fill=YEL2)
    p.rect(2, -122, 18, -36, fill=NEON, line=INK, lw=0.7, glow=NEON); p.rect(5, -119, 15, -40, fill=yl, glow=yl); p.rect(6, -118, 8, -42, fill=YEL2)
    for y in (-150, -140, -100, -70, -50): p.dot(8 + (y % 3), y, 0.6, WHITE)
    p.rect(-4, -122, 1, -36, fill=DARK); [p.rect(-4, y, 1, y + 3, fill=yl) for y in (-110, -94, -78)]
    # 오른쪽 모서리 검은 톱날 가시
    for i, y in enumerate((-160, -148, -136, -116, -104, -92, -80)):
        p.poly([(20, y), (27, y + 4), (20, y + 8)], fill=BLACK, line=INK, lw=0.4)
    # 위 포구 — 비스듬한 네온 틀 안의 노란 빛
    p.poly([(-20, -186), (-6, -192), (20, -192), (24, -186), (24, -174), (-20, -172)], fill=NEON, line=INK, lw=0.8, glow=NEON)
    p.poly([(-16, -183), (-6, -188), (19, -188), (21, -184), (21, -177), (-16, -176)], fill=yl, glow=yl)
    p.rect(-4, -186, 18, -184, fill=YEL2)
    # 아래 — 네온 밑판 · 검은 발톱
    p.poly([(-20, -26), (20, -26), (20, -12), (-20, -14)], fill=NEON, line=INK, lw=0.7, glow=NEON); p.rect(-14, -23, 14, -16, fill=yl, glow=yl)
    p.poly([(-14, -13), (-6, -13), (-8, 0), (-13, -2)], fill=BLACK); p.poly([(4, -13), (12, -13), (10, -1), (5, 1)], fill=BLACK)
    if fire:
        p.poly([(-12, -192), (2, -204), (16, -192)], fill=YEL2, glow=YEL)
    return p.done(GOLD["px"], blur=2.6, glow_a=1.0)

# ── 얼굴 홀로그램 — 눈을 가리는 반투명 파란 판(참고 그림의 분홍 판) · 격자 점 · 조준 원 · 오른쪽 끝 계단 무늬 ──
VIS = dict(w=40, h=14, ox=20, oy=7, px=6)
def visor_frame(side=0, f=0):
    p = Pen(VIS["w"], VIS["h"], VIS["ox"], VIS["oy"], VIS["px"])
    if side:   # 옆 — 얼굴 앞으로 나온 판(왼쪽을 본다)
        pts = [(-14, -4.5), (3, -4.5), (4, -3.5), (4, 4), (-14, 4)]
    else:
        pts = [(-11, -4.5), (10, -4.5), (11, -3.5), (11, 4), (-11, 4)]
    p.poly(pts, fill=NEON2 + (105,), line=NEON, lw=0.35, glow=NEON)
    x0, x1 = pts[0][0], pts[2][0]
    for y in (-2.6, -1.2, 0.2, 1.6, 3.0):                     # 격자 점
        for i in range(int((x1 - x0) * 1.6)):
            if (i + int(y * 2) + f) % 4: p.dot(x0 + 0.6 + i / 1.6, y, 0.13, ICE + (170,))
    sy = -4 + (f / 4.0) * 7.5; p.rect(x0, sy, x1, sy + 0.5, fill=ICE + (120,))   # 위에서 아래로 지나가는 훑는 줄
    cx = (x0 + x1) / 2 - (2 if side else 0)
    p.d.ellipse([(cx - 1.8 + p.ox) * p.k, (-0.8 - 1.8 + p.oy) * p.k, (cx + 1.8 + p.ox) * p.k, (-0.8 + 1.8 + p.oy) * p.k], outline=ICE + (230,), width=max(1, int(0.3 * p.k)))
    p.line([(cx - 2.6, -0.8), (cx + 2.6, -0.8)], ICE + (200,), 0.2); p.line([(cx, -3.4), (cx, 1.8)], ICE + (200,), 0.2)
    # 바깥 끝 계단 무늬(참고 그림의 깨진 듯한 오른쪽 끝)
    e = x0 if side else x1
    d = -1 if side else 1
    for i, (yy, ln) in enumerate([(-3.6, 3.5), (-2.0, 2.0), (-0.4, 5.0), (1.2, 2.6), (2.8, 4.0)]):
        p.rect(min(e, e + d * ln), yy, max(e, e + d * ln), yy + 0.9, fill=NEON2 + (170,), glow=NEON)
    # 정수리로 이어지는 작은 안테나는 생략 — 머리 그림마다 자리가 달라서
    return p.done(VIS["px"], blur=0.8, glow_a=0.55)

def sheet(frames, cols=None):
    cols = cols or len(frames); w, h = frames[0].size; R = math.ceil(len(frames) / cols)
    im = Image.new("RGBA", (w * cols, h * R))
    for i, f in enumerate(frames): im.paste(f, ((i % cols) * w, (i // cols) * h))
    return im
