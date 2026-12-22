"""총사 2차 각성 섬멸자 스킬 아이콘(12월 22일) — 직접 찍은 도트, 24도트 칸 10개 한 줄.
python3 design/effects/specialist/make-icons.py → public/assets/game/rpg/effects/specialist/sp_icons.webp
칸 번호 = src/game/specialist.js kit 의 s(0 권총 … 9 킬 존). 칸 틀은 엔지니어 en_icons 와 같은 모양(바깥 1px 투명 · 1px 테두리)"""
import math
from PIL import Image

N = 24
BG = (18, 25, 40); EDGE = (40, 58, 86)
STEEL = (170, 176, 186); STEEL_D = (104, 112, 126); STEEL_DD = (66, 72, 86)
CYAN = (143, 213, 234); CYAN_D = (76, 143, 168)
AMBER = (232, 184, 100); AMBER_D = (168, 122, 58)
RED = (208, 112, 94); RED_D = (138, 64, 56)
WHITE = (240, 236, 220)


class C:
    def __init__(s):
        s.im = Image.new("RGBA", (N, N), (0, 0, 0, 0)); s.p = s.im.load()
        for y in range(1, N - 1):
            for x in range(1, N - 1):
                s.p[x, y] = (EDGE if x in (1, N - 2) or y in (1, N - 2) else BG) + (255,)

    def px(s, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 2 <= x < N - 2 and 2 <= y < N - 2: s.p[x, y] = tuple(c) + (255,)

    def line(s, a, b, c):
        n = int(max(abs(b[0] - a[0]), abs(b[1] - a[1]))) * 2 + 1
        for i in range(n + 1):
            t = i / n; s.px(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, c)

    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1): s.px(x, y, c)

    def disc(s, cx, cy, r, c):
        for y in range(N):
            for x in range(N):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r: s.px(x, y, c)

    def ring(s, cx, cy, r, c):
        for y in range(N):
            for x in range(N):
                if r - 1 < math.hypot(x - cx, y - cy) <= r: s.px(x, y, c)


def burst(c, cx, cy, r, col, core=WHITE):
    """작은 폭발 — 십자 · 대각 빛살과 흰 심지"""
    for a in range(0, 360, 45):
        rr = r if a % 90 == 0 else r * 0.7
        c.line((cx, cy), (cx + math.cos(math.radians(a)) * rr, cy + math.sin(math.radians(a)) * rr), col)
    c.px(cx, cy, core)


def sight(c, cx, cy, r, col, dot=RED):
    """조준경 — 고리 하나와 네 갈래 눈금"""
    c.ring(cx, cy, r, col)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        c.line((cx + dx * (r - 2), cy + dy * (r - 2)), (cx + dx * (r + 1), cy + dy * (r + 1)), col)
    c.px(cx, cy, dot)


def pistol(c, x, y, col=STEEL, dark=STEEL_D):
    """옆에서 본 권총 — (x, y) 는 총몸 왼쪽 위, 총구는 오른쪽"""
    c.rect(x, y, x + 10, y + 2, col); c.rect(x, y + 2, x + 10, y + 2, dark)      # 슬라이드
    c.rect(x + 1, y + 3, x + 4, y + 8, dark); c.rect(x + 1, y + 3, x + 1, y + 8, col)  # 손잡이
    c.rect(x + 5, y + 3, x + 6, y + 4, dark)                                    # 방아쇠울
    c.px(x + 10, y + 1, WHITE)


def ic_pistol(c):          # 0 권총 — 한 발
    pistol(c, 4, 8)
    c.line((16, 9), (19, 9), AMBER); c.px(17, 8, AMBER_D); c.px(17, 10, AMBER_D); c.px(19, 9, WHITE)


def ic_triple(c):          # 1 트리플 팽 — 약점에 3연발, 마지막 탄은 폭발
    sight(c, 15, 9, 5, CYAN)
    for i, col in enumerate((CYAN_D, CYAN_D, CYAN)):
        c.line((3 + i * 3, 20), (8 + i * 3, 15), col)
    burst(c, 15, 9, 3, AMBER)


def ic_breach(c):          # 2 브리치 러시 — 철갑탄 연사 후 폭발탄 3점사
    for y, x0 in ((6, 3), (9, 5), (12, 3), (15, 5)):
        for x in range(x0, 13, 4): c.line((x, y), (x + 1, y), CYAN if x > 8 else CYAN_D)
    for cx, cy in ((17, 8), (18, 14), (15, 18)): burst(c, cx, cy, 2, AMBER)


def ic_cluster(c):         # 3 집속 수류탄 — 중심 폭발 후 자탄 여섯
    c.disc(11, 13, 5, STEEL_D); c.disc(10, 12, 3, STEEL); c.px(9, 11, WHITE)
    for y in (10, 13, 16): c.line((7, y), (15, y), STEEL_DD)
    c.rect(10, 6, 13, 7, AMBER_D); c.line((13, 6), (16, 9), AMBER)               # 손잡이 · 안전 레버
    c.ring(17, 5, 2, AMBER)                                                       # 안전핀 고리
    for a in range(0, 360, 60):
        x, y = 11 + math.cos(math.radians(a + 30)) * 9, 13 + math.sin(math.radians(a + 30)) * 8
        c.px(x, y, AMBER); c.px(x + 1, y, AMBER_D)


def ic_lancer(c):          # 4 블루 랜서 — 관통탄 자리에 지연 폭발
    c.line((3, 19), (20, 4), CYAN_D); c.line((3, 18), (19, 4), CYAN); c.px(20, 3, WHITE); c.px(19, 4, WHITE)
    for i in range(3):                                                            # 지연 폭발 자리
        x, y = 7 + i * 5, 16.5 - i * 4.5
        burst(c, x, y, 2, AMBER_D, AMBER)


def ic_reverse(c):         # 5 리버스 킬 — 뒤로 구르며 반격
    for a in range(200, 361, 4):                                                  # 뒤로 도는 화살
        c.px(9 + math.cos(math.radians(a)) * 6, 13 + math.sin(math.radians(a)) * 6, CYAN_D)
    c.line((3, 13), (5, 10), CYAN); c.line((3, 13), (6, 14), CYAN)
    pistol(c, 9, 12, STEEL, STEEL_D)
    c.line((20, 13), (20, 13), WHITE); c.px(20, 12, AMBER)


def ic_cross(c):           # 6 크로스 파이어 — 좌우 왕복 관통 사격, 가운데 집중
    c.line((3, 4), (20, 19), AMBER_D); c.line((3, 19), (20, 4), AMBER_D)
    c.line((4, 4), (20, 18), AMBER); c.line((4, 19), (20, 5), AMBER)
    burst(c, 11.5, 11.5, 3, WHITE, WHITE); c.ring(11.5, 11.5, 4, AMBER_D)


def ic_flash(c):           # 7 섬광 돌파 — 섬광탄과 흰 빛살
    for a in range(0, 360, 30):
        r = 9 if a % 90 == 0 else 7
        c.line((14 + math.cos(math.radians(a)) * 4, 10 + math.sin(math.radians(a)) * 4),
               (14 + math.cos(math.radians(a)) * r, 10 + math.sin(math.radians(a)) * r), WHITE if a % 90 == 0 else CYAN_D)
    c.disc(14, 10, 3, WHITE)
    c.rect(4, 14, 8, 20, STEEL_D); c.rect(4, 14, 4, 20, STEEL); c.rect(5, 13, 7, 13, CYAN)   # 섬광탄 통


def ic_redline(c):         # 8 레드라인 — 체력이 낮을수록 강한 처형탄
    c.line((3, 8), (14, 8), RED_D); c.rect(15, 6, 18, 10, STEEL); c.rect(15, 9, 18, 10, STEEL_D)   # 처형탄 꼬리 · 탄피
    c.rect(19, 7, 20, 9, RED); c.px(20, 8, WHITE)
    c.rect(3, 15, 20, 19, STEEL_DD); c.rect(4, 16, 19, 18, BG); c.rect(4, 16, 6, 18, RED)        # 거의 빈 체력 띠
    c.line((7, 14), (7, 20), RED)                                                                    # 붉은 선


def ic_killzone(c):        # 9 킬 존 — 삼각 폭파 후 초대형 관통 저격
    pts = [(11.5, 3), (3, 19), (20, 19)]
    for a, b in zip(pts, pts[1:] + pts[:1]): c.line(a, b, AMBER_D)
    for x, y in pts: burst(c, x, y, 2, AMBER)
    sight(c, 11.5, 13, 4, AMBER, WHITE)
    c.line((2, 13), (6, 13), RED); c.line((17, 13), (21, 13), RED)


ICONS = [ic_pistol, ic_triple, ic_breach, ic_cluster, ic_lancer, ic_reverse, ic_cross, ic_flash, ic_redline, ic_killzone]

if __name__ == "__main__":
    import sys
    sheet = Image.new("RGBA", (N * len(ICONS), N), (0, 0, 0, 0))
    for i, f in enumerate(ICONS):
        c = C(); f(c); sheet.paste(c.im, (i * N, 0))
    sheet.save("public/assets/game/rpg/effects/specialist/sp_icons.webp", lossless=True)
    if len(sys.argv) > 1:   # 미리보기 — 8배
        sheet.resize((sheet.width * 8, N * 8), Image.NEAREST).save(sys.argv[1])
    print(len(ICONS))
