"""Leviathan 007 빛 · 물 연출 시트 묶기(11월 30일).
pixelfx(MIT, https://github.com/patch-gg/pixelfx) 로 뽑은 물 이펙트 시트에서 칸을 골라 한 줄 시트로 다시 묶는다.
pixelfx 는 저장소 밖(scratchpad)에 받아 아래처럼 뽑는다(팔레트는 연출서 색 — 깊은 물 #123942 · 물결 #3AADA9 · 거품 #E0F4EE).
  node tools/render.mjs water/splash --sheet --no-actor --opts '{"palette":PAL,"stone":false}'
  node tools/render.mjs water/geyser --sheet --no-actor --opts '{"palette":PAL,"height":120}'
  node tools/render.mjs water/whirlpool|wave-crash|ripples|water-jet|water-orb --sheet --no-actor --opts '{"palette":PAL}'
  node tools/render.mjs water/rain-splash ...   (12월 2일 — 먼저 src/fx/water/rain-splash.js 의 LAMP 를 9999 로 바꿔 가로등 반사 줄을 뺀다)
  node tools/render.mjs melee/spin-slash --sheet --no-actor --opts '{"palette":["#0b1e26","#123942","#1d5a63","#3AADA9","#72E5EF","#B8F0EE","#E0F4EE"],"sparks":["#E0F4EE","#B8F0EE","#72E5EF","#3AADA9"]}'
사용자가 준 시트(12월 2일, pixelfx arcane/rasengan 을 vfxsmith 로 뽑은 것)는 user/core-src.* 에 두고 그대로 읽는다(색 그대로).
부드러운 빛 lv_pf_glow 는 numpy 로 직접 만든다(하이라이터처럼 번지는 빛 · 번개 없음).
다시 돌리면 11월 30일 시트 다섯 장도 새로 뽑힌다 — 팔레트가 같은지 보고 넣는다.
사용: python3 pack.py <pixelfx 폴더>  → public/.../leviathan/px/lv_pf_*.webp + manifest.json(값은 leviathanPxData.js LEVIATHAN_PFX 로 옮긴다)"""
import json, sys, os
import numpy as np
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else "."
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../../../public/assets/game/rpg/effects/hidden-jobs/leviathan/px")
# 이름: (pixelfx id, 고를 칸 range, 열 수)
PICK = {
    "lv_pf_splash": ("water/splash", range(4, 48, 2), 8),
    "lv_pf_geyser": ("water/geyser", range(38, 107, 3), 8),
    "lv_pf_whirl": ("water/whirlpool", range(0, 90, 6), 8),
    "lv_pf_wave": ("water/wave-crash", range(4, 85, 3), 8),
    "lv_pf_ripple": ("water/ripples", range(0, 60, 4), 8),
    # 12월 2일 추가 — 평타 휘감기 · 낙수 웅덩이 · 수압 줄기 · 수압 구체 · 지각 붕괴 핵(사용자 시트)
    "lv_pf_spin": ("melee/spin-slash", range(0, 22), 8),
    "lv_pf_rain": ("water/rain-splash", range(0, 72, 3), 8),
    "lv_pf_jet": ("water/water-jet", range(0, 30, 2), 8),
    "lv_pf_orb": ("water/water-orb", range(0, 90, 3), 8),
    "lv_pf_core": ("user:core-src", range(0, 97, 2), 8),
    # 12월 4일 사용자 "pixelfx 여러 효과를 조합해 크게" — 원형 스킬 바닥. whirlpool-big 은 water/whirlpool 을 반지름 128 · 납작함 0.78(게임 squash)로 고친 사본
    #   (src/fx/water/whirlpool-big.js = whirlpool.js 의 size [272,224] · origin [136,112] · R 128 · SY 0.78, 팔레트 TEAL)
    #   node tools/render.mjs water/whirlpool-big --sheet --no-actor --opts '{"palette":TEAL}'
    #   node tools/render.mjs impacts/ground-slam --sheet --no-actor --opts '{"palette":PAL7,"stone":"#1d5a63"}'
    "lv_pf_mael": ("water/whirlpool-big", range(0, 90, 3), 8),
    "lv_pf_slam": ("impacts/ground-slam", range(0, 90, 2), 9),
    # 12월 4일 신규 스킬 — 해일의 심판 굵은 물기둥 · 심해룡의 강림 나선 물살 · 착지 충격. 고친 사본은 src/ 에 둔다(pixelfx MIT)
    #   water/tide-pillar = water/geyser 를 굵게(반폭 34~46) · 0.35 솟음 · 1.2 넘침 · 1.6~2.0 무너짐으로 고친 사본
    #   impacts/ground-slam-big = ground-slam 캔버스만 336 × 224 로 넓힌 사본(reach 150)
    #   node tools/render.mjs water/tide-pillar --sheet --no-actor --opts '{"palette":["#0b1e26","#123942","#1d5a63","#2c8a90","#55bfc4","#9fd8d8","#d6ece8"]}'   (한 톤 낮춘 물빛)
    #   node tools/render.mjs fire/fire-tornado --sheet --no-actor --opts '{"palette":PAL7}'   (불 회오리를 물빛으로)
    #   node tools/render.mjs impacts/ground-slam-big --sheet --no-actor --opts '{"palette":PAL7,"stone":"#1d5a63","reach":150}'
    "lv_pf_pillar": ("water/tide-pillar", range(0, 88, 2), 8),
    "lv_pf_twist": ("fire/fire-tornado", range(0, 60, 2), 8),
    "lv_pf_slam2": ("impacts/ground-slam-big", range(0, 97, 2), 8),
}
ONLY = set(sys.argv[2:])   # 이름을 주면 그 시트만 다시 묶고 manifest 는 합친다
CORE_PIVOT = (72, 70)       # 사용자 시트의 구체 가운데(알파 무게중심으로 잼) — 원래 pivot 은 손 자리라 쓰지 않는다
CORE_BURST = 63             # 사용자 시트에서 구체가 한 점으로 꺼졌다 터지는 칸 — 판정 순간에 맞춘다
man = json.load(open(os.path.join(HERE, "manifest.json"))) if ONLY else {}
for name, (fid, frames, cols) in PICK.items():
    if ONLY and name not in ONLY: continue
    if fid.startswith("user:"):
        d, base, ext = os.path.join(HERE, "user"), fid[5:], ".webp"
    else:
        d, base, ext = os.path.join(SRC, "records", fid), fid.split("/")[1], ".png"
    meta = json.load(open(os.path.join(d, base + ".json")))
    pf = meta["meta"]["pixelfx"]
    fw, fh = pf["frameSize"]; scol = pf["columns"]
    im = Image.open(os.path.join(d, base + ext)).convert("RGBA")
    fr = list(frames)
    rows = (len(fr) + cols - 1) // cols
    sheet = Image.new("RGBA", (fw * cols, fh * rows), (0, 0, 0, 0))
    for j, i in enumerate(fr):
        sx, sy = (i % scol) * fw, (i // scol) * fh
        sheet.paste(im.crop((sx, sy, sx + fw, sy + fh)), ((j % cols) * fw, (j // cols) * fh))
    if name == "lv_pf_wave":      # 12월 2일 사용자 "어색한 선 빼줘" — 칸 바닥에 깔린 가로 물선을 지운다(파도 몸은 남김)
        a = np.array(sheet); cy = pf["pivot"][1]
        for y0 in range(0, a.shape[0], fh):
            a[y0 + cy - 2:y0 + cy + 3, :, 3] = 0     # 기준점 위아래 다섯 줄 — 부서진 뒤 바닥에 퍼지는 거품 띠까지
        sheet = Image.fromarray(a, "RGBA")
    sheet.save(os.path.join(OUT, name + ".webp"), lossless=True)
    man[name] = {"w": fw, "h": fh, "cols": cols, "n": len(fr), "cx": pf["pivot"][0], "cy": pf["pivot"][1], "fps": round(pf["fps"] / (fr[1] - fr[0]), 2), "loop": 1 if pf["loop"] else 0, "src": fid}
    if name == "lv_pf_core":
        man[name].update(cx=CORE_PIVOT[0], cy=CORE_PIVOT[1], burst=next(j for j, i in enumerate(fr) if i >= CORE_BURST))

if ONLY:
    json.dump(man, open(os.path.join(HERE, "manifest.json"), "w"), indent=1); sys.exit()
# 부드러운 빛 — 칸 0 둥근 빛 · 칸 1 가로로 긴 빛(띠) · 칸 2 세로 빛 기둥. 흰 청록, lighter 로 더한다
S = 96
yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
c = (S - 1) / 2
def glow(rx, ry, pw=1.6):
    d = np.sqrt(((xx - c) / rx) ** 2 + ((yy - c) / ry) ** 2)
    a = np.clip(1 - d, 0, 1) ** pw
    return a
cells = [glow(c, c), glow(c, c * 0.35), glow(c * 0.3, c)]
col = np.array([200, 255, 246], np.float32)
img = np.zeros((S, S * len(cells), 4), np.uint8)
for i, a in enumerate(cells):
    core = np.clip(a * 1.4, 0, 1) ** 3            # 가운데는 더 하얗게(하이라이터 심)
    rgb = col * (1 - core[..., None] * 0.0) + (255 - col) * core[..., None]
    img[:, i * S:(i + 1) * S, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    img[:, i * S:(i + 1) * S, 3] = (a * 255).astype(np.uint8)
Image.fromarray(img, "RGBA").save(os.path.join(OUT, "lv_pf_glow.webp"), lossless=True)
man["lv_pf_glow"] = {"w": S, "h": S, "cols": len(cells), "n": len(cells), "cx": S // 2, "cy": S // 2, "fps": 0, "loop": 0, "src": "numpy"}
json.dump(man, open(os.path.join(HERE, "manifest.json"), "w"), indent=1)
print(json.dumps(man))
