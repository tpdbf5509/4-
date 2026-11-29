# Engineer 003 패러독스 쌍포 도트 시트(11월 29일 사용자 기획안 · 참고 그림 「Paradox Iron Cannons」) — 한 칸씩 직접 그린다.
# 참고 그림의 분홍은 엔지니어 파랑으로 바꾼다(사용자 지시). 색표: 딥블루 #173B83 · 선명한 파랑 #378BFF · 하늘색 #70CFFF · 청백 #E7F7FF
#   · 금빛 #FFD84F · 밝은 노랑 #FFF3B0 · 흑철 #202833. 참고 그림은 생김새만 보고 베끼지 않는다.
# 쓰는 법: python3 design/effects/engineer/twin.py [preview <폴더>]  →  px/en_tw_*.webp + twin-manifest.json(engineerPxData.js ENGINEER_TWIN 과 같아야 한다)
# 점 · 선 · 채우기 도구와 pack 은 make.py 것을 그대로 쓴다(make.py 의 main 은 부르지 않는다).
import os, sys, math, json
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, "make.py"), encoding="utf-8").read().split("\ndef main():")[0])

DB, BB, SKY, ICE = rgb("#173B83"), rgb("#378BFF"), rgb("#70CFFF"), rgb("#E7F7FF")
GD, GL = rgb("#FFD84F"), rgb("#FFF3B0")
GD0, GD1 = rgb("#8A6A1C"), rgb("#C9A23A")
IR = [rgb(c) for c in ["#0B0F16", "#141A23", "#202833", "#2E3846", "#46515F", "#69737F"]]   # 흑철 — 윤곽 · 어두운 면 · 밝은 면
PL = [rgb(c) for c in ["#7E8896", "#A9B2BE", "#CFD6DE", "#EEF2F6"]]                        # 파란 포 윗면 흰 장갑
OUTL = IR[0]

def tri(c, pts, col): c.fillpoly(pts, col)
def spike(c, x, y, d):   # 검은 마름모 가시(d 1 아래로 · -1 위로) — 밝은 모서리로 어두운 입 안에서도 보인다
    tri(c, [(x, y), (x + 3.5, y + 6 * d), (x + 7, y)], IR[1])
    c.line(x + 1, y + d, x + 3, y + 5 * d, IR[5]); c.px(x + 3, y + 5 * d, PL[1])

# ── 파란 포(오른쪽을 보는 가로 포, 기준점 = 뒤쪽 거치대 가운데) ──
BW, BH, BCX, BCY = 62, 40, 9, 20
def blue_draw(c, o=0.0, arc=0.0, jit=0, fire=0):
    m = BCY
    # 뒤쪽 몸통 — 흑철 상자 · 하늘색 통풍구 셋 · 파란 테
    c.rect(1, m - 9, 20, 18, IR[2]); c.rect(1, m - 9, 20, 2, IR[3]); c.rect(1, m + 7, 20, 2, IR[1])
    c.rect(2, m - 10, 18, 1, BB)
    for i in range(3): c.line(5 + i * 4, m - 5, 3 + i * 4, m + 1, SKY); c.line(6 + i * 4, m - 5, 4 + i * 4, m + 1, al(BB, .8))
    c.rect(3, m + 3, 14, 4, IR[1])                                  # 아래 무거운 받침 · 세로 홈
    for i in range(4): c.rect(4 + i * 3, m + 4, 1, 3, IR[4])
    up, lo = m - 1 - int(round(o)), m + 1 + int(round(o))          # 위턱 아랫면 · 아래턱 윗면
    # 입 안 — 열리면 어두운 남색 벽과 뒤쪽 빛
    if o > 0.4:
        c.rect(18, up, 38, lo - up, rgb("#0A1630"))
        c.rect(18, up, 3, lo - up, al(SKY, .55)); c.rect(21, up, 2, lo - up, al(BB, .45))
    # 위턱 — 흰 장갑 윗면 · 회색 옆면 · 파란 빛 띠 · 앞 끝 하늘빛 네모
    top = up - 10
    c.fillpoly([(16, top + 2), (19, top), (60, top), (60, up), (16, up)], PL[1])
    c.rect(19, top, 41, 2, PL[3]); c.rect(19, top + 2, 41, 2, PL[2])
    c.rect(18, up - 3, 42, 3, IR[3]); c.rect(18, up - 1, 42, 1, IR[2])
    c.rect(28, top + 5, 24, 1, BB); c.rect(28, top + 6, 24, 1, al(SKY, .7))
    c.rect(55, top, 6, 7, DB); c.rect(56, top + 1, 4, 4, SKY); c.px(57, top + 2, ICE)
    for x in (29, 43): spike(c, x, top, -1)                                                                     # 윗면 가시
    c.line(16, top + 2, 19, top, BB); c.line(19, top - 1, 54, top - 1, al(BB, .9)); c.line(15, top + 3, 15, up, al(BB, .8))   # 파란 테두리 빛
    c.rect(20, top + 1, 6, 4, SKY); c.rect(21, top + 2, 3, 1, ICE)                                              # 뒤 모서리 하늘빛 판
    # 아래턱 — 거울처럼, 조금 짧다
    bot = lo + 9
    c.rect(18, lo, 40, 3, IR[3]); c.rect(18, lo, 40, 1, IR[4])
    c.fillpoly([(18, lo + 3), (58, lo + 3), (58, bot), (21, bot), (18, bot - 2)], PL[1])
    c.rect(21, bot - 2, 37, 2, PL[0]); c.rect(24, lo + 5, 26, 1, BB)
    c.rect(53, lo + 3, 6, 6, DB); c.rect(54, lo + 4, 4, 3, SKY)
    for x in (25, 38, 49): c.rect(x, bot, 4, 2, IR[2])                                                          # 아랫면 홈
    c.line(18, bot + 1, 56, bot + 1, al(BB, .9)); c.line(17, lo + 3, 17, bot - 2, al(BB, .8))
    outline(c, OUTL)
    for x in (23, 34, 45): spike(c, x, up, 1)                                                                   # 위턱 톱니(아래로)
    for x in (28, 40, 51): spike(c, x, lo, -1)                                                                  # 아래턱 톱니(위로)
    for x in (30, 44): spike(c, x, bot + 2, 1)                                                                  # 아랫면 가시
    # 톱니 사이 파란 전류 — 뒤쪽에서 총구 쪽으로 차례로 이어진다
    if arc > 0 and o > 2:
        x1 = 22 + (58 - 22) * arc; pts = [(22, m)]; x = 22; j = 0
        while x < x1:
            x = min(x1, x + 4 + rnd(11, j, jit) * 3); j += 1
            pts.append((x, m + (rnd(13, j, jit) - .5) * (lo - up - 2)))
        c.poly([(a, b + 1) for a, b in pts], al(BB, .9), close=False)
        c.poly([(a, b - 1) for a, b in pts], al(BB, .7), close=False)
        c.poly(pts, SKY, close=False)
        for a, b in pts[1::2]: c.px(a, b, ICE)
        for i, (a, b) in enumerate(pts[2::3]):                      # 톱니 끝으로 튀는 잔가지
            c.line(a, b, a + 2, up + 3 if i % 2 else lo - 3, al(SKY, .8))
    if fire:
        c.disc(60, m, 4, 3.5, al(SKY, .8)); c.disc(60, m, 2.4, 2, ICE)
        for i in range(-2, 3): c.px(56 + abs(i), m + i * 2, ICE)

def blue_cells():
    out = []
    for o, arc, jit, fire in [(0, 0, 0, 0), (1.5, 0, 0, 0), (3, 0, 0, 0), (4, .34, 1, 0), (4, .67, 2, 0), (4, 1, 3, 0), (4, 1, 4, 1), (4, 1, 5, 0)]:
        c = Cv(BW, BH); blue_draw(c, o, arc, jit, fire); out.append(c)
    return out

# ── 노란 포(오른쪽을 보는 긴 포 — 평소엔 세워 그린다, 기준점 = 뒤쪽 끝 가운데) ──
YW, YH, YCX, YCY = 70, 26, 6, 15
def gold_draw(c, k=0, fire=0):
    m = YCY
    c.rect(2, m - 8, 66, 16, IR[2]); c.rect(2, m - 8, 66, 3, PL[0]); c.rect(2, m - 8, 66, 1, PL[2]); c.rect(2, m + 5, 66, 3, IR[4]); c.rect(2, m + 7, 66, 1, IR[1])   # 회색 장갑 · 흑철 몸통
    c.rect(2, m - 9, 64, 1, BB); c.rect(2, m + 8, 62, 1, DB)                                       # 파란 테
    # 안쪽 금빛 판 — 길게 이어진 빛 띠
    gl = [GD1, GD, GL][min(2, k)]
    c.rect(10, m - 4, 50, 5, GD0); c.rect(11, m - 3, 48, 3, gl); c.rect(13, m - 2, 44, 1, GL if k else GD)
    for x in (20, 30, 40): c.rect(x, m + 2, 6, 2, gl); c.rect(x, m + 2, 6, 1, GL)                  # 가로 빛 홈 셋
    for x in (16, 28, 40, 52): spike(c, x, m - 9, -1)                                               # 옆면 가시
    c.rect(2, m - 8, 7, 16, IR[1]); c.rect(3, m - 6, 1, 12, IR[3]); c.rect(5, m - 6, 1, 12, IR[3])  # 뒤쪽 고정쇠
    c.rect(62, m - 7, 6, 14, IR[3]); c.rect(63, m - 5, 4, 10, gl); c.rect(64, m - 3, 2, 6, GL)      # 포구 — 금빛 면
    outline(c, OUTL)
    if k >= 2:
        for i in range(4): c.px(14 + i * 12 + (i % 2) * 3, m - 6 + (i % 2) * 10, GL)
    if fire:
        c.disc(68, m, 4, 4.5, al(GD, .85)); c.disc(68, m, 2.5, 2.8, GL)

def gold_cells():
    out = []
    for k, fire in [(0, 0), (1, 0), (2, 0), (2, 1)]:
        c = Cv(YW, YH); gold_draw(c, k, fire); out.append(c)
    return out

# ── 전류 마디(가로로 이어 그린다) — 줄 0 하늘색(각인탄) · 1 금빛(기폭 전류). 4칸 반복 ──
def bolt_cells():
    out = []
    for cols in ([BB, SKY, ICE], [GD1, GD, GL]):
        for f in range(4):
            c = Cv(32, 14); pts = [(0, 7)]
            for j in range(1, 8): pts.append((j * 32 / 8, 7 + (rnd(31, j, f) - .5) * 9))
            pts.append((32, 7))
            c.poly([(a, b + 1) for a, b in pts], al(cols[0], .8), close=False); c.poly([(a, b - 1) for a, b in pts], al(cols[0], .8), close=False)
            c.poly(pts, cols[1], close=False)
            for a, b in pts[1:-1:2]: c.px(a, b, cols[2])
            j = 2 + f % 4; a, b = pts[j]; c.line(a, b, a + 3, b + (4 if f % 2 else -4), al(cols[1], .8))
            out.append(c)
    return out

# ── 가느다란 관통탄 띠(가로로 늘린다) — 청백 중심 · 하늘 테두리. 0 가장 밝음 → 3 잔광 ──
def tracer_cells():
    out = []
    for f in range(4):
        c = Cv(16, 7); k = 1 - f / 4
        c.rect(0, 1, 16, 5, al(BB, .5 * k)); c.rect(0, 2, 16, 3, al(SKY, .9 * k)); c.rect(0, 3, 16, 1, al(ICE, k))
        out.append(c)
    return out

# ── 표식 — 모서리가 꺾인 하늘색 조준틀(바닥, 세로 누름). 0~3 잠김(크게 → 제 크기) · 4 평소 · 5 밝음 ──
MW, MH = 60, 44
def mark_cells():
    out = []
    for f in range(6):
        c = Cv(MW, MH); s = [1.6, 1.4, 1.2, 1.08, 1, 1][f]; col = ICE if f in (3, 5) else SKY
        hw, hh = 15 * s, 15 * s * SQ; cx, cy = MW / 2, MH / 2; L = 6
        for sx in (-1, 1):
            for sy in (-1, 1):
                x, y = cx + sx * hw, cy + sy * hh
                c.line(x, y, x - sx * L, y, col); c.line(x, y, x, y - sy * L * SQ, col)
                c.line(x + sx, y, x - sx * L + sx, y, al(BB, .7)); c.px(x, y, ICE)
        if f >= 3: c.disc(cx, cy, 2, 1.5, al(SKY, .8)); c.px(cx, cy, ICE)
        c.ring(cx, cy, 6, 6 * SQ, al(BB, .6 if f >= 4 else .3), gap=2)
        out.append(c)
    return out

# ── 번호 01~03(작은 도트 글자) — 줄 0 하늘색(바닥) · 1 흰 바탕 · 파란 테(적 위) ──
GLYPH = {"0": ["111", "101", "101", "101", "111"], "1": ["010", "110", "010", "010", "111"], "2": ["111", "001", "111", "100", "111"], "3": ["111", "001", "011", "001", "111"]}
def num_cells():
    out = []
    for fg, bg in ((SKY, None), (ICE, DB)):
        for n in ("01", "02", "03"):
            c = Cv(11, 7)
            if bg: c.rect(0, 0, 11, 7, al(bg, .85))
            for k, ch in enumerate(n):
                for y, row in enumerate(GLYPH[ch]):
                    for x, v in enumerate(row):
                        if v == "1": c.px(1 + k * 5 + x, 1 + y, fg)
            out.append(c)
    return out

# ── 노란 충격 고리(바닥, 그림 속 반지름 r=40) — 7칸 ──
def ring_cells():
    out = []
    for f in range(7):
        u = f / 6; c = Cv(100, 70); cx, cy = 50, 38; r = 10 + 30 * ez(u)
        c.band(cx, cy, r, r * SQ, .78, 1, al(GD, 1 - u * .6), dens=1 - u * .7)
        c.ring(cx, cy, r, r * SQ, GL if f < 3 else GD)
        if f < 3: c.band(cx, cy, r * .6, r * .6 * SQ, 0, 1, al(GL, .6 - f * .2), dens=.6)
        for j in range(10):
            a = j * TAU / 10 + rnd(5, j) * .4; d = r * (1.02 + .2 * rnd(6, j, f))
            if f < 5: c.line(cx + math.cos(a) * r * .9, cy + math.sin(a) * r * .9 * SQ, cx + math.cos(a) * d, cy + math.sin(a) * d * SQ, GD if j % 2 else GL)
        out.append(c)
    return out

# ── 청백 섬광 — 4칸 · 줄 0 청백 · 1 금빛 ──
def flash_cells():
    out = []
    for cols in ([SKY, ICE], [GD, GL]):
        for f in range(4):
            c = Cv(32, 32); r = [6, 10, 8, 4][f]
            c.disc(16, 16, r, r, al(cols[0], .5 - f * .1)); c.disc(16, 16, r * .55, r * .55, al(cols[1], .95 - f * .2))
            star(c, 16, 16, [9, 14, 10, 5][f], cols[1], cols[0])
            for j in range(4):
                a = j * TAU / 4 + TAU / 8; c.line(16, 16, 16 + math.cos(a) * r * 1.1, 16 + math.sin(a) * r * 1.1, al(cols[0], .8))
            out.append(c)
    return out

# ── 파란 표식 파편 — 바스러지며 흩어진다(6칸) ──
def shard_cells():
    out = []
    for f in range(6):
        u = f / 5; c = Cv(48, 40)
        for j in range(9):
            a = rnd(41, j) * TAU; d = 4 + 16 * ez(u) * (.6 + .4 * rnd(42, j)); x = 24 + math.cos(a) * d; y = 22 + math.sin(a) * d * SQ - 10 * u * (1 - u) * 4 * rnd(43, j)
            col = ICE if f < 2 else SKY if f < 4 else al(BB, .7)
            if j % 3 == 0: c.line(x - 2, y, x + 1, y, col); c.line(x - 2, y, x - 2, y + 1, col)   # 꺾인 틀 조각
            else: c.px(x, y, col); c.px(x + 1, y, al(col, .6))
        out.append(c)
    return out

# ── 아이콘 셋 — 좌표 각인 · 역행 포격 · 쌍포 구성 ──
def icon_cells():
    def base():
        c = Cv(24, 24); c.rect(1, 1, 22, 22, rgb("#0D1A33")); c.rect(1, 1, 22, 1, DB); c.poly([(1, 1), (22, 1), (22, 22), (1, 22)], rgb("#1F3E78")); return c
    out = []
    c = base()   # 좌표 각인 — 벌어진 파란 포와 조준틀
    c.rect(3, 6, 12, 3, PL[2]); c.rect(3, 15, 12, 3, PL[1]); c.rect(3, 9, 3, 6, IR[3]); c.line(6, 12, 14, 11, SKY); c.px(10, 11, ICE)
    for sx, sy in ((15, 8), (21, 8), (15, 16), (21, 16)):
        c.px(sx, sy, SKY); c.px(sx + (1 if sx < 18 else -1), sy, SKY); c.px(sx, sy + (1 if sy < 12 else -1), SKY)
    c.px(18, 12, ICE); out.append(c)
    c = base()   # 역행 포격 — 노란 포와 금빛 전류 · 고리
    c.rect(3, 4, 5, 14, IR[3]); c.rect(4, 5, 3, 12, GD); c.rect(5, 6, 1, 10, GL)
    c.poly([(8, 12), (11, 9), (13, 14), (16, 10), (19, 15)], GD, close=False); c.ring(18, 17, 4, 3, GL); c.px(18, 17, GL); out.append(c)
    c = base()   # 쌍포 구성 — 양옆 두 포
    c.rect(3, 8, 7, 4, PL[2]); c.rect(3, 13, 7, 3, PL[1]); c.rect(4, 12, 6, 1, SKY)
    c.rect(15, 3, 5, 18, IR[3]); c.rect(16, 4, 3, 16, GD); c.rect(17, 5, 1, 14, GL)
    c.rect(11, 15, 3, 5, IR[4]); c.rect(11, 14, 3, 1, BB); out.append(c)
    return out

def main():
    man = {}; sheets = {}
    sheets["en_tw_blue"] = pack("en_tw_blue", blue_cells(), None, man, cx=BCX, cy=BCY)
    sheets["en_tw_gold"] = pack("en_tw_gold", gold_cells(), None, man, cx=YCX, cy=YCY)
    sheets["en_tw_bolt"] = pack("en_tw_bolt", bolt_cells(), 4, man, cx=0, cy=7, loop=1, rows=2)
    sheets["en_tw_tracer"] = pack("en_tw_tracer", tracer_cells(), None, man, cx=0, cy=3)
    sheets["en_tw_mark"] = pack("en_tw_mark", mark_cells(), None, man)
    sheets["en_tw_num"] = pack("en_tw_num", num_cells(), 3, man, cx=5, cy=3, rows=2)
    sheets["en_tw_ring"] = pack("en_tw_ring", ring_cells(), None, man, cx=50, cy=38, r=40)
    sheets["en_tw_flash"] = pack("en_tw_flash", flash_cells(), 4, man, rows=2)
    sheets["en_tw_shard"] = pack("en_tw_shard", shard_cells(), None, man, cx=24, cy=22)
    sheets["en_tw_icons"] = pack("en_tw_icons", icon_cells(), None, man, cx=0, cy=0)
    json.dump(man, open(os.path.join(HERE, "twin-manifest.json"), "w"), indent=1)
    if len(sys.argv) > 2 and sys.argv[1] == "preview":
        os.makedirs(sys.argv[2], exist_ok=True)
        for k, im in sheets.items():
            z = 8 if im.shape[1] < 200 else 4
            bg = np.zeros((im.shape[0], im.shape[1], 4), np.uint8); bg[..., :3] = (70, 72, 78); bg[..., 3] = 255
            a = im[..., 3:4].astype(float) / 255; bg[..., :3] = (im[..., :3] * a + bg[..., :3] * (1 - a)).astype(np.uint8)
            Image.fromarray(bg, "RGBA").resize((im.shape[1] * z, im.shape[0] * z), Image.NEAREST).save(os.path.join(sys.argv[2], k + ".png"))
    for k, v in man.items(): print(k, v)

main()
