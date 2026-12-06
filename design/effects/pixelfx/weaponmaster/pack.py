"""Weapon Master 008 연출 시트 묶기(12월 6일).
pixelfx(MIT, https://github.com/patch-gg/pixelfx) 로 뽑은 시트에서 칸을 골라 한 줄 시트로 다시 묶는다.
pixelfx 는 저장소 밖(scratchpad)에 받아 아래처럼 뽑는다. 색은 스킬표 색(검 은백 · 활 금빛 · 지팡이 진홍).
  SIL='["#1c2230","#3a4458","#6f7d96","#aab6c8","#dfe6ee","#f6f8fb"]'
  GOLD='["#2a2012","#5a4320","#9c7a3a","#d4b26a","#f0dcae","#fbf3df"]'
  RED='["#2a0c10","#5c1420","#9c2230","#d4503a","#f09a6a","#fbe6da"]'
  node tools/render.mjs melee/sword-slash --sheet --no-actor --opts "{\"palette\":$SIL}"   (뽑은 폴더를 records/melee/_silver_slash 로 옮긴다)
  node tools/render.mjs melee/double-slash | impacts/crit-hit  … palette SIL
  node tools/render.mjs projectiles/arrow | arcane/rune-circle | arcane/star-fall  … palette GOLD
  node tools/render.mjs arcane/arcane-beam | projectiles/magic-missile  … palette RED
사용: python3 pack.py <pixelfx 폴더> → public/.../weaponmaster/px/wm_pf_*.webp + manifest.json(값은 weaponmasterPxData.js WM_PFX 로 옮긴다)"""
import json, sys, os
from PIL import Image

SRC = sys.argv[1] if len(sys.argv) > 1 else "."
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../../../public/assets/game/rpg/effects/hidden-jobs/weaponmaster/px")
# 이름: (pixelfx 폴더/이름, 고를 칸, 열 수)
PICK = {
    "wm_pf_slash": ("melee/_silver_slash/sword-slash", range(0, 16), 8),     # 은백 참격 — 검 평타 · 천단 검기
    "wm_pf_cross": ("melee/double-slash/double-slash", range(0, 25), 8),     # 교차 참격 — 천단 경로의 후속 참격
    "wm_pf_hit": ("impacts/crit-hit/crit-hit", range(0, 28), 8),             # 타격 섬광
    "wm_pf_arrow": ("projectiles/arrow/arrow", range(0, 18), 6),             # 금빛 화살 — 활 평타 · 낙인 화살
    "wm_pf_rune": ("arcane/rune-circle/rune-circle", range(0, 120, 3), 8),   # 머리 위 낙인 마법진
    "wm_pf_fall": ("arcane/star-fall/star-fall", range(0, 76, 2), 8),        # 쏟아지는 화살 빛
    "wm_pf_beam": ("arcane/arcane-beam/arcane-beam", range(0, 36, 2), 6),    # 진홍 광선 — 트리니티 캐논
    "wm_pf_bolt": ("projectiles/magic-missile/magic-missile", range(0, 58, 2), 8),   # 진홍 마탄 — 지팡이 평타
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
    sheet.save(os.path.join(OUT, name + ".webp"), lossless=True)
    step = fr[1] - fr[0]
    man[name] = {"w": fw, "h": fh, "cols": cols, "n": len(fr), "cx": pf["pivot"][0], "cy": pf["pivot"][1], "fps": round(pf["fps"] / step, 2), "loop": 1 if pf["loop"] else 0, "src": fid.split("/")[0] + "/" + base}
json.dump(man, open(os.path.join(HERE, "manifest.json"), "w"), indent=1)
for k, v in man.items(): print(f'  {k}: {json.dumps(v)},')
