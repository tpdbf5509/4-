"""Kitsune 009 연출 시트 묶기(12월 7일 — 격자 연습장).
pixelfx(MIT, https://github.com/patch-gg/pixelfx) 로 뽑은 시트에서 칸을 골라 한 줄 시트로 다시 묶는다.
색은 지침서 8장(잔상 #0A173F · 외곽 #1746BE · 주요 불꽃 #2685FF · 발톱 #63D9FF · 청백 #E0F8FF).
  P='["#0A173F","#1746BE","#2685FF","#63D9FF","#E0F8FF"]'
  node tools/render.mjs <id> --sheet --no-actor --opts "{\"palette\":$P}"
  id: melee/claw-swipe · melee/sword-slash · melee/double-slash · melee/dagger-flurry · fire/spirit-flame · fire/fireball
      shadow/dark-explosion · arcane/blink-out · arcane/blink-in · fire/fire-tornado
사용: python3 pack.py <pixelfx 폴더> → public/.../kitsune/px/ks_*.webp + manifest.json(값은 kitsunePxData.js KS_PFX 로 옮긴다)"""
import json, sys, os
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else "."
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../../../public/assets/game/rpg/effects/hidden-jobs/kitsune/px")
PICK = {
    "ks_claw": ("melee/claw-swipe/claw-swipe", range(0, 24), 8),          # 세 줄 발톱 — 평타 · 귀화참 흔적
    "ks_slash": ("melee/sword-slash/sword-slash", range(0, 16), 8),       # 반월 참격 — 귀화참 · 월하순살 · 무영살
    "ks_cross": ("melee/double-slash/double-slash", range(0, 22), 8),     # 교차 참격 — 평타 3타 · 반월쌍참
    "ks_flurry": ("melee/dagger-flurry/dagger-flurry", range(0, 28), 8),  # 잔 참격 다발 — 무영살 · 구영연살
    "ks_wisp": ("fire/spirit-flame/spirit-flame", range(0, 90, 3), 8),    # 여우불 한 송이(반복) — 꼬리 · 청령귀화 · 표식 · 결계
    "ks_bolt": ("fire/fireball/fireball", range(0, 36, 2), 6),            # 날아가는 여우불 — 청령귀화 · 구영연살
    # 표식 폭발 — 요인파멸 · 천호멸살(12월 7일 — 고리 · 검은 구멍이 있는 앞 칸은 빼고 푸른 불꽃 구름만)
    "ks_burst": ("shadow/dark-explosion/dark-explosion", range(66, 106, 2), 8, {"cut": 192}),   # 바닥에 깔리는 가로 부스러기 줄은 지운다(직선 균열처럼 보임)
    "ks_out": ("arcane/blink-out/blink-out", range(0, 18), 6),            # 불씨로 흩어짐 — 호령보 · 월하순살 시작점(발밑 고리 칸 전까지)
    "ks_in": ("arcane/blink-in/blink-in", range(0, 16), 6),               # 불씨가 모여 사람으로 — 도착점
    "ks_storm": ("fire/fire-tornado/fire-tornado", range(0, 60, 2), 8),   # 감아 오르는 푸른 불 — 구미현신
    # 12월 7일 사용자 「작고 밀도 낮다 · 반월쌍참 방향 이상」 — 더한 시트
    "ks_pillar": ("fire/flame-pillar/flame-pillar", range(34, 78, 2), 8),    # 푸른 불기둥(발밑 고리 칸 뒤부터, 바닥 금만 남는 끝 칸 전까지) — 현신 · 천호멸살 · 요호 폭발
    "ks_flames": ("shadow/shadow-flames/shadow-flames", range(0, 72, 3), 8), # 땅을 덮는 푸른 불(반복) — 청화결계
    "ks_eclipse": ("shadow/eclipse/eclipse", range(0, 120, 4), 6),           # 푸른 월식(반복) — 청월종언 하늘
    "ks_spin": ("melee/spin-slash/spin-slash", range(1, 19), 6),           # 몸 둘레 반원 발톱 궤적 — 회천귀무
    "ks_line": ("transitions/slash-wipe/slash-wipe", range(27, 43), 4, {"rot": 29.36, "crop": (380, 120), "dark": 40}),  # 곧은 참격(가로로 돌림) — 반월쌍참
}
man = {}
for name, (fid, frames, cols, *opt) in PICK.items():
    opt = opt[0] if opt else {}
    d, base = os.path.join(SRC, "records", os.path.dirname(fid)), os.path.basename(fid)
    pf = json.load(open(os.path.join(d, base + ".json")))["meta"]["pixelfx"]
    fw0, fh0 = pf["frameSize"]; scol = pf["columns"]
    im = Image.open(os.path.join(d, base + ".png")).convert("RGBA")
    fr = list(frames)
    fw, fh = opt.get("crop", (fw0, fh0))
    rows = (len(fr) + cols - 1) // cols
    sheet = Image.new("RGBA", (fw * cols, fh * rows), (0, 0, 0, 0))
    for j, i in enumerate(fr):
        sx, sy = (i % scol) * fw0, (i // scol) * fh0
        f = im.crop((sx, sy, sx + fw0, sy + fh0))
        if "dark" in opt:   # 화면 전환용 어두운 바탕 · 옅은 안개를 지운다
            px = f.load()
            for y in range(fh0):
                for x in range(fw0):
                    r, g, b, a = px[x, y]
                    if a < 70 or max(r, g, b) < opt["dark"]: px[x, y] = (0, 0, 0, 0)
        if "cut" in opt:    # 이 줄 아래(바닥)를 지운다
            px = f.load()
            for y in range(opt["cut"], fh0):
                for x in range(fw0): px[x, y] = (0, 0, 0, 0)
        if "rot" in opt:    # 비스듬한 참격을 가로로 눕힌다(가운데 기준)
            f = f.rotate(opt["rot"], resample=Image.NEAREST, expand=True)
            W, H = f.size
            f = f.crop(((W - fw) // 2, (H - fh) // 2, (W - fw) // 2 + fw, (H - fh) // 2 + fh))
        px = f.load()                                      # 팔레트를 안 따르는 주황 불똥은 청백으로 바꾼다
        for y in range(f.size[1]):
            for x in range(f.size[0]):
                r, g, b, a = px[x, y]
                if a and r > b + 30: px[x, y] = (99, 217, 255, a) if r + g > 300 else (38, 133, 255, a)
        sheet.paste(f, ((j % cols) * fw, (j // cols) * fh))
    sheet.save(os.path.join(OUT, name + ".webp"), quality=88, method=6)
    step = fr[1] - fr[0]
    man[name] = {"w": fw, "h": fh, "cols": cols, "n": len(fr), "cx": fw // 2 if "crop" in opt else pf["pivot"][0], "cy": fh // 2 if "crop" in opt else pf["pivot"][1], "fps": round(pf["fps"] / step, 2), "loop": 1 if pf["loop"] else 0, "src": fid.split("/")[0] + "/" + base}

# 대상 머리 위 요인 문양 — 여우 가면 하나 + 뒤로 펼친 꼬리 불꽃(1~5단계, 단계마다 2칸 흔들림).
# pixelfx 에 여우 문양이 없어 같은 팔레트로 직접 찍은 도트(가면 왼쪽 반을 접어 좌우 대칭)
HALF = ["..X.........", "..XX........", "..XoX.......", "..XooX......", "..XoooX.....", "..XooWWXXXXX", ".XWWWWWWWWWW",
        "XWWWWWWWWWWo", "XWWWWWWWWWoo", "XWWEEWWWWWWW", "XWWWEEEWWWWW", "XWWWWWWWWWWW", ".XWoWWWWWWWW", ".XWWoWWWWWWW",
        "..XWWWWWWWWW", "...XWWWWWWWW", "....XXWWWWWW", "......XWWWWW", ".......XXWWW", ".........XEE", "..........XX"]
COL = {"X": (23, 70, 190, 255), "W": (224, 248, 255, 255), "o": (38, 133, 255, 255), "E": (10, 23, 63, 255)}
from PIL import ImageDraw
import math
MW, MH = 72, 58
def mask_frame(n, wob):
    f = Image.new("RGBA", (MW, MH), (0, 0, 0, 0)); dr = ImageDraw.Draw(f)
    ox, oy = (MW - 23) // 2, MH - 22                       # 가면 왼쪽 위
    bx, by = MW / 2, oy + 17                               # 꼬리 뿌리(가면 턱 뒤)
    angs = {1: [0], 2: [-44, 44], 3: [-50, 0, 50], 4: [-70, -42, 42, 70], 5: [-72, -44, 0, 44, 72]}[n]   # 턱 뒤에서 귀 바깥으로 솟는다
    for i, a in enumerate(angs):
        L = 30 + (2 if (i + wob) % 2 else 0) - abs(a) / 14
        for w, c in ((4.2, (23, 70, 190, 255)), (2.8, (38, 133, 255, 255)), (1.4, (99, 217, 255, 255))):
            q = math.radians(a); ux, uy = math.sin(q), -math.cos(q); px_, py_ = -uy, ux
            pts = [(bx + px_ * w, by + py_ * w), (bx + ux * L * 0.55 + px_ * w * 1.1, by + uy * L * 0.55 + py_ * w * 1.1),
                   (bx + ux * L, by + uy * L), (bx + ux * L * 0.55 - px_ * w * 1.1, by + uy * L * 0.55 - py_ * w * 1.1), (bx - px_ * w, by - py_ * w)]
            dr.polygon(pts, fill=c)
        q = math.radians(a); dr.point((round(bx + math.sin(q) * (L - 1)), round(by - math.cos(q) * (L - 1))), fill=(224, 248, 255, 255))
    for y, row in enumerate(HALF):
        full = row + row[-2::-1]
        for x, ch in enumerate(full):
            if ch in COL: f.putpixel((ox + x, oy + y), COL[ch])
    return f
cols = 2
sheet = Image.new("RGBA", (MW * cols, MH * 5), (0, 0, 0, 0))
for n in range(1, 6):
    for w in range(2): sheet.paste(mask_frame(n, w), (w * MW, (n - 1) * MH))
sheet.save(os.path.join(OUT, "ks_mark.webp"), lossless=True)
man["ks_mark"] = {"w": MW, "h": MH, "cols": cols, "n": 10, "cx": MW // 2, "cy": MH - 2, "fps": 4.0, "loop": 1, "src": "도트 직접(여우 가면)"}

# ── 12월 7일 명세서 v2.0 — pixelfx 에 없는 형체(현신 머리 · 앞발 · 반격 눈 · 턱 · 영계 문 · 거대 정령)는 같은 팔레트 도트로 직접 찍는다.
# 모양을 칠한 뒤 바깥 한 칸에 짙은 테두리를 두른다(코드 도형을 겹치지 않고 그림 한 장으로 쓰려고)
C0, C1, C2, C3, C4 = (10, 23, 63), (23, 70, 190), (38, 133, 255), (99, 217, 255), (224, 248, 255)
def rgba(c, a=255): return c + (a,)
def outline(f, col=rgba(C1, 255)):
    a = f.getchannel("A"); px = f.load(); W, H = f.size; ap = a.load(); out = []
    for y in range(H):
        for x in range(W):
            if ap[x, y]: continue
            if any(0 <= x + dx < W and 0 <= y + dy < H and ap[x + dx, y + dy] > 40 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): out.append((x, y))
    for q in out: px[q] = col
    return f
def canvas(w, h): f = Image.new("RGBA", (w, h), (0, 0, 0, 0)); return f, ImageDraw.Draw(f)
def mirror_pts(pts, W): return [(W - 1 - x, y) for x, y in pts]
def sheet_of(frames, cols):
    w, h = frames[0].size; rows = (len(frames) + cols - 1) // cols
    sh = Image.new("RGBA", (w * cols, h * rows), (0, 0, 0, 0))
    for i, f in enumerate(frames): sh.paste(f, ((i % cols) * w, (i // cols) * h))
    return sh
def save_dot(name, frames, cols, cx, cy, fps=4.0, loop=1, src="도트 직접"):
    sheet_of(frames, cols).save(os.path.join(OUT, name + ".webp"), lossless=True)
    w, h = frames[0].size
    man[name] = {"w": w, "h": h, "cols": cols, "n": len(frames), "cx": cx, "cy": cy, "fps": fps, "loop": loop, "src": src}

# 현신 머리 — 칸 0·1 앞 · 2·3 옆(오른쪽을 본다) · 4·5 뒤. 반투명 푸른 요력 얼굴이 사람 머리를 덮는다(귀 · 주둥이는 머리 밖으로)
def head(view, k):
    f, d = canvas(44, 40); A = 215
    if view == "side":
        d.polygon([(8, 15), (11, 1), (19, 12)], fill=rgba(C2, A)); d.polygon([(11, 13), (12, 5), (16, 12)], fill=rgba(C3, A))
        d.ellipse((4, 9, 30, 35), fill=rgba(C2, A))
        d.polygon([(22, 17), (42, 23), (41, 27), (24, 31)], fill=rgba(C3, 230))           # 긴 주둥이
        d.polygon([(2, 22), (6, 18), (8, 30)], fill=rgba(C2, A))                            # 뺨 털
        d.polygon([(19, 17), (26, 18), (25, 20), (19, 20)], fill=rgba(C4))                  # 눈
        d.rectangle((40, 22, 42, 24), fill=rgba(C0)); d.line((26, 28, 38, 27), fill=rgba(C1))
    elif view == "back":
        for pts in ([(7, 17), (10, 1), (18, 12)], [(36, 17), (33, 1), (25, 12)]): d.polygon(pts, fill=rgba(C2, A))
        d.ellipse((5, 9, 38, 36), fill=rgba(C2, A)); d.polygon([(14, 12), (22, 30), (29, 12)], fill=rgba(C1, A))
        d.polygon([(2, 24), (7, 20), (9, 32)], fill=rgba(C2, A)); d.polygon(mirror_pts([(2, 24), (7, 20), (9, 32)], 44), fill=rgba(C2, A))
    else:
        for pts in ([(6, 17), (9, 1), (18, 12)], [(37, 17), (34, 1), (25, 12)]): d.polygon(pts, fill=rgba(C2, A))
        d.polygon([(10, 13), (11, 5), (15, 12)], fill=rgba(C3, A)); d.polygon(mirror_pts([(10, 13), (11, 5), (15, 12)], 44), fill=rgba(C3, A))
        d.ellipse((5, 9, 38, 33), fill=rgba(C2, A))
        d.polygon([(1, 24), (7, 19), (9, 31)], fill=rgba(C2, A)); d.polygon(mirror_pts([(1, 24), (7, 19), (9, 31)], 44), fill=rgba(C2, A))
        d.polygon([(15, 22), (28, 22), (22, 38)], fill=rgba(C3, 235))                       # 주둥이
        for pts in ([(9, 17), (17, 19), (16, 21), (10, 20)],): d.polygon(pts, fill=rgba(C4)); d.polygon(mirror_pts(pts, 44), fill=rgba(C4))
        d.rectangle((20, 36, 23, 38), fill=rgba(C0)); d.polygon([(21, 11), (23, 14), (21, 17), (19, 14)], fill=rgba(C4, 220))
    if k:                                                                                    # 흔들림 칸 — 귀 끝 불씨
        for x in ((9, 34) if view != "side" else (11,)): d.point((x, 0), fill=rgba(C4))
    return outline(f)
save_dot("ks_awhead", [head(v, k) for v in ("front", "side", "back") for k in (0, 1)], 2, 22, 22)

# 앞발 — 팔뚝 · 발 · 앞으로 튀어나온 긴 발톱 넷(오른쪽을 본다, 기준점 팔꿈치). 칸 0 · 1 흔들림
def paw(k):
    f, d = canvas(40, 22); A = 220
    d.rounded_rectangle((0, 7, 18, 15), 3, fill=rgba(C2, A))
    d.ellipse((12, 3, 27, 19), fill=rgba(C2, A)); d.ellipse((16, 6, 24, 16), fill=rgba(C3, A))
    for i, y in enumerate((5, 9, 13, 17)):
        L = 37 - abs(i - 1.5) * 3 + k
        d.polygon([(23, y - 1.5), (L - 4, y - 1), (L, y + 1.5), (L - 5, y + 1), (23, y + 2)], fill=rgba(C4))   # 끝이 아래로 휜 발톱
    return outline(f)
save_dot("ks_paw", [paw(0), paw(1)], 2, 3, 11)

# 반격 눈 — 비스듬한 여우 눈 한 쌍(칸 0 은은 · 1 점화)
def eye(on):
    f, d = canvas(48, 16)
    for pts in ([(2, 10), (9, 3), (20, 5), (14, 11)],):
        d.polygon(pts, fill=rgba(C2 if not on else C3)); d.polygon(mirror_pts(pts, 48), fill=rgba(C2 if not on else C3))
        d.polygon([(8, 8), (12, 5), (16, 7), (12, 9)], fill=rgba(C4 if on else C3)); d.polygon(mirror_pts([(8, 8), (12, 5), (16, 7), (12, 9)], 48), fill=rgba(C4 if on else C3))
    return outline(f)
save_dot("ks_eye", [eye(0), eye(1)], 2, 24, 8)

# 천호아 여우 머리 — 옆모습(오른쪽을 본다) 푸른 불꽃 머리. 위턱 · 아래턱을 경첩에서 벌리고 뒷머리 · 귀 · 턱밑은 불꽃 혀로 타오른다.
# 칸 = 벌림 5단계(0 크게 벌림 → 4 꽉 묾) × 일렁임 2(k). 기준점 = 입 가운데
def jaw(u, k):
    import math as M
    W, H, hx, hy, O = 186, 112, 62, 62, 36; ang = 52 * (1 - u)   # O = 뒤로 흐르는 갈기 자리
    def rot(pts, deg):
        r = M.radians(deg); c, s_ = M.cos(r), M.sin(r)
        return [(O + hx + (x - hx) * c - (y - hy) * s_, hy + (x - hx) * s_ + (y - hy) * c) for x, y in pts]
    def ell(x0, y0, x1, y1, n=22):
        cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
        return [(cx + rx * M.cos(i / n * 6.283), cy + ry * M.sin(i / n * 6.283)) for i in range(n)]
    def tongue(bx, by, deg, L, w, wob):                                            # 불꽃 혀 — 밑이 넓고 끝이 휘며 가늘어진다
        r = M.radians(deg); ux, uy = M.cos(r), M.sin(r); px_, py_ = -uy, ux
        P = lambda t, o: (bx + ux * L * t + px_ * o, by + uy * L * t + py_ * o)
        return [P(0, -w), P(0.35, -w * 0.8 + wob), P(0.7, -w * 0.35 + wob * 1.6), P(1, wob * 2.2), P(0.7, w * 0.35 + wob * 1.6), P(0.35, w * 0.8 + wob), P(0, w)]
    f, d = canvas(W, H); A = 225; up = lambda pts: rot(pts, -ang * 0.55); lo = lambda pts: rot(pts, ang * 0.45)
    wv = (1 if k else -1)
    # 뒷머리 갈기 — 바깥(C2) · 안(C3) · 심(C4) 세 겹 불꽃 혀
    mane = [(50, 30, 236, 40, 10), (40, 38, 218, 50, 12), (34, 50, 202, 52, 12), (36, 62, 190, 44, 11), (46, 72, 182, 32, 8)]   # 모두 뒤 · 위로 흐른다
    for i, (bx, by, deg, L, w) in enumerate(mane):
        wob = wv * (2 if i % 2 else -2) - 3                                     # 끝이 위로 말린다
        d.polygon(up(tongue(bx, by, deg, L, w, wob)), fill=rgba(C2, 200))
        d.polygon(up(tongue(bx, by, deg, L * 0.7, w * 0.6, wob * 0.7)), fill=rgba(C3, 220))
        d.polygon(up(tongue(bx, by, deg, L * 0.38, w * 0.3, wob * 0.4)), fill=rgba(C4, 230))
    if ang > 1:                                                                    # 입 안 — 깊은 남색 쐐기와 속불
        d.polygon([(O + hx, hy)] + lo([(132, 66)]) + up([(136, 60)]), fill=rgba(C0, 245))
        d.polygon([(O + hx + 6, hy)] + lo([(96, 64)]) + up([(96, 60)]), fill=rgba(C1, 200))
    # 아래턱 · 턱밑 불꽃
    d.polygon(lo(tongue(70, 78, 120 + wv * 6, 26, 7, wv * 2)), fill=rgba(C3, 210))
    d.polygon(lo([(52, 62), (126, 64), (122, 71), (96, 78), (64, 82), (50, 74)]), fill=rgba(C2, A))
    d.polygon(lo([(60, 72), (110, 70), (96, 75), (66, 78)]), fill=rgba(C3, A))
    for x in (78, 90, 102, 114): d.polygon(lo([(x - 3, 64), (x, 55), (x + 3, 64)]), fill=rgba(C4))
    d.polygon(lo([(108, 64), (112, 50), (116, 64)]), fill=rgba(C4))
    # 위턱 · 머리
    d.polygon(up(ell(30, 26, 82, 68)), fill=rgba(C2, A))
    for x0 in (40, 58):                                                            # 귀 — 뒤로 누운 큰 귀, 끝은 불꽃
        d.polygon(up([(x0, 34), (x0 - 4 + wv, 2), (x0 + 16, 30)]), fill=rgba(C2, A))
        d.polygon(up([(x0 + 3, 30), (x0 + wv, 10), (x0 + 11, 28)]), fill=rgba(C3, A))
        d.polygon(up([(x0 - 2 + wv, 6), (x0 - 6 + wv * 2, -4 + 4), (x0 + 2 + wv, 8)]), fill=rgba(C4, A))
    d.polygon(up([(68, 32), (116, 42), (140, 50), (142, 56), (134, 60), (68, 62)]), fill=rgba(C2, A))
    d.polygon(up([(72, 38), (116, 46), (138, 52), (116, 50), (76, 48)]), fill=rgba(C3, A))   # 콧등 빛
    d.polygon(up([(78, 42), (112, 48), (96, 48)]), fill=rgba(C4, A))
    d.polygon(up([(136, 48), (143, 52), (141, 57), (135, 55)]), fill=rgba(C0))
    for x in (78, 90, 102, 114, 124): d.polygon(up([(x - 3, 60), (x, 69), (x + 3, 60)]), fill=rgba(C4))
    d.polygon(up([(104, 60), (108, 75), (112, 60)]), fill=rgba(C4))
    d.polygon(up([(54, 38), (74, 35), (70, 44), (56, 44)]), fill=rgba(C4))         # 눈 — 흰 불
    d.polygon(up([(64, 37), (70, 37), (68, 42), (64, 42)]), fill=rgba(C1))
    d.polygon(up(tongue(36, 58, 160 + wv * 5, 22, 6, wv * 2)), fill=rgba(C3, 200))  # 볼 불꽃
    return outline(f)
save_dot("ks_jaw", [jaw(i / 4, k) for i in range(5) for k in (0, 1)], 10, 152, 62)

# 영계 문 — 두 기둥 · 휜 윗보 · 봉인 문양이 있는 두 문짝. 칸 0 닫힘 → 1~4 열림 → 5 열린 뒤 빛
def gate(u, lit):
    f, d = canvas(72, 88)
    d.polygon([(0, 12), (36, 6), (71, 12), (69, 19), (36, 15), (2, 19)], fill=rgba(C2))
    d.rectangle((6, 25, 65, 29), fill=rgba(C2)); d.rectangle((33, 15, 38, 25), fill=rgba(C1))
    for x in (9, 56): d.rectangle((x, 19, x + 7, 87), fill=rgba(C1)); d.rectangle((x + 2, 19, x + 4, 87), fill=rgba(C2))
    inner = (16, 30, 55, 87)
    if u > 0: d.rectangle(inner, fill=rgba(C3, int(90 + 150 * u)) if lit else rgba(C2, int(80 + 120 * u)))
    if lit: d.rectangle((24, 34, 47, 87), fill=rgba(C4, 220))
    w = 20 * (1 - u)
    if w >= 1:
        d.rectangle((16, 30, 16 + w, 87), fill=rgba(C0, 235)); d.rectangle((55 - w, 30, 55, 87), fill=rgba(C0, 235))
        cx = 35.5
        if u == 0:
            d.ellipse((cx - 9, 48, cx + 9, 66), outline=rgba(C3), width=2); d.polygon([(cx, 50), (cx + 4, 57), (cx, 64), (cx - 4, 57)], fill=rgba(C3))
        else:
            d.arc((16 + w - 18, 48, 16 + w, 66), 270, 90, fill=rgba(C3), width=2); d.arc((55 - w, 48, 55 - w + 18, 66), 90, 270, fill=rgba(C3), width=2)
    return outline(f, rgba(C0, 255))
save_dot("ks_gate", [gate(0, 0), gate(0.25, 0), gate(0.5, 0), gate(0.75, 0), gate(1, 0), gate(1, 1)], 6, 36, 86, fps=12, loop=0)

# 거대 구미호 정령 — 옆모습(오른쪽을 본다) 전신 + 아홉 꼬리. 칸 0 · 1 흔들림. 청월종언 현신 · 구문개방 제9문 파동
def fox(k):
    f, d = canvas(190, 96); O = 40; A = 170
    import math as M
    for i in range(9):
        a = M.radians(95 + i * 13 + (k * 4 if i % 2 else -k * 3)); L = 58 - abs(i - 4) * 3
        bx, by = 46 + O, 56; ux, uy = M.cos(a), -M.sin(a); px_, py_ = -uy, ux; w = 6
        pts = [(bx + px_ * w * 0.5, by + py_ * w * 0.5), (bx + ux * L * 0.55 + px_ * w, by + uy * L * 0.55 + py_ * w), (bx + ux * L, by + uy * L),
               (bx + ux * L * 0.55 - px_ * w, by + uy * L * 0.55 - py_ * w), (bx - px_ * w * 0.5, by - py_ * w * 0.5)]
        d.polygon(pts, fill=rgba(C2 if i % 2 else C3, A))
    d.ellipse((40 + O, 42, 104 + O, 74), fill=rgba(C2, A + 20))
    for x in (52 + O, 64 + O, 88 + O, 98 + O): d.polygon([(x, 66), (x + 7, 66), (x + 5 + (k if x > 80 + O else -k), 94), (x + 1, 94)], fill=rgba(C2, A + 20))
    d.polygon([(92 + O, 50), (104 + O, 24), (118 + O, 40), (104 + O, 60)], fill=rgba(C2, A + 20))       # 목
    d.ellipse((100 + O, 14, 128 + O, 40), fill=rgba(C2, A + 30))
    d.polygon([(122 + O, 22), (148 + O, 31), (146 + O, 35), (122 + O, 38)], fill=rgba(C3, 220))
    d.polygon([(104 + O, 18), (106 + O, 0), (114 + O, 14)], fill=rgba(C2, A + 30)); d.polygon([(112 + O, 16), (118 + O, 1), (122 + O, 16)], fill=rgba(C2, A + 30))
    d.polygon([(116 + O, 22), (124 + O, 23), (123 + O, 26), (116 + O, 25)], fill=rgba(C4)); d.rectangle((145 + O, 30, 147 + O, 32), fill=rgba(C0))
    return outline(f)
save_dot("ks_fox", [fox(0), fox(1)], 2, 115, 94)

json.dump(man, open(os.path.join(HERE, "manifest.json"), "w"), indent=1)
for k, v in man.items(): print(f'  {k}: {json.dumps(v)},')
