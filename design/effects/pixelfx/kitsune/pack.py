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
json.dump(man, open(os.path.join(HERE, "manifest.json"), "w"), indent=1)
for k, v in man.items(): print(f'  {k}: {json.dumps(v)},')
