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
    "ks_burst": ("shadow/dark-explosion/dark-explosion", range(66, 106, 2), 8),
    "ks_out": ("arcane/blink-out/blink-out", range(0, 18), 6),            # 불씨로 흩어짐 — 호령보 · 월하순살 시작점(발밑 고리 칸 전까지)
    "ks_in": ("arcane/blink-in/blink-in", range(0, 16), 6),               # 불씨가 모여 사람으로 — 도착점
    "ks_storm": ("fire/fire-tornado/fire-tornado", range(0, 60, 2), 8),   # 감아 오르는 푸른 불 — 구미현신
}
man = {}
for name, (fid, frames, cols) in PICK.items():
    d, base = os.path.join(SRC, "records", os.path.dirname(fid)), os.path.basename(fid)
    pf = json.load(open(os.path.join(d, base + ".json")))["meta"]["pixelfx"]
    fw, fh = pf["frameSize"]; scol = pf["columns"]
    im = Image.open(os.path.join(d, base + ".png")).convert("RGBA")
    fr = list(frames)
    rows = (len(fr) + cols - 1) // cols
    sheet = Image.new("RGBA", (fw * cols, fh * rows), (0, 0, 0, 0))
    for j, i in enumerate(fr):
        sx, sy = (i % scol) * fw, (i // scol) * fh
        sheet.paste(im.crop((sx, sy, sx + fw, sy + fh)), ((j % cols) * fw, (j // cols) * fh))
    sheet.save(os.path.join(OUT, name + ".webp"), quality=88, method=6)
    step = fr[1] - fr[0]
    man[name] = {"w": fw, "h": fh, "cols": cols, "n": len(fr), "cx": pf["pivot"][0], "cy": pf["pivot"][1], "fps": round(pf["fps"] / step, 2), "loop": 1 if pf["loop"] else 0, "src": fid.split("/")[0] + "/" + base}
json.dump(man, open(os.path.join(HERE, "manifest.json"), "w"), indent=1)
for k, v in man.items(): print(f'  {k}: {json.dumps(v)},')
