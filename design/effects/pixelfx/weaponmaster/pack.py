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
    # 각성 검 5종(12월 6일) — 색은 통합 기획서 색(얼음 남청 · 진홍 · 은남색 · 검보라 · 황금)
    "wm_aw_nova": ("ice/_ice_frost-nova/frost-nova", range(6, 72, 2), 8),          # 빙하 — 철퇴 내려찍기 뒤 서리 확산
    "wm_aw_spikes": ("ice/_ice_ice-spikes/ice-spikes", range(0, 62, 2), 8),         # 빙하 붕괴 — 얼음 결정 융기 · 파편
    "wm_aw_burst": ("arcane/_star_mana-burst/mana-burst", range(0, 48, 2), 8),      # 성해검진 마지막 — 십자 섬광 · 충격파
    "wm_aw_reap": ("melee/_dark_scythe-reap/scythe-reap", range(0, 52, 2), 8),      # 멸계의 연격 — 낫 원호
    "wm_aw_dark": ("shadow/_dark_dark-explosion/dark-explosion", range(0, 70, 2), 8),   # 3타 지면 파열
    "wm_aw_dflame": ("shadow/_dark_shadow-flames/shadow-flames", range(0, 72, 3), 8),   # 3타 검은 기둥(가로세로 늘려 그린다)
    "wm_aw_shield": ("holy/_gold_divine-shield/divine-shield", range(0, 72, 3), 8),     # 천상의 심판 반격 자세
    "wm_aw_feather": ("holy/_gold_feather-burst/feather-burst", range(0, 76, 2), 8),    # 반격 성공 — 신성 충격파 · 깃털
    "wm_aw_hpillar": ("holy/_gold_holy-pillar/holy-pillar", range(0, 90, 2), 8),        # 하늘 마법진 · 대검 낙하 빛
    "wm_aw_cleave": ("melee/_gold_heavy-cleave/heavy-cleave", range(0, 46, 2), 8),      # 대검 착지 충격
    # 각성 활 4종(12월 6일)
    "wm_aw_boom": ("explosions/_red_small-explosion/small-explosion", range(6, 60, 2), 8),   # 홍련 관통 — 경로의 화염 폭발
    "wm_aw_sigil": ("shadow/_dark_hex-sigil/hex-sigil", range(0, 111, 3), 8),          # 망령의 추격 — 분신이 나오는 검은 균열
    "wm_aw_starfall": ("arcane/_star_star-fall/star-fall", range(0, 62, 2), 8),        # 십이성좌 — 쏟아지는 별 화살
    "wm_aw_firework": ("explosions/_star_firework-burst/firework-burst", range(10, 80, 2), 8),   # 십이성좌 마무리
    "wm_aw_sun": ("holy/_gold_sunburst/sunburst", range(0, 120, 4), 8),               # 황금천익 3단계 — 등 뒤 금빛
    # 각성 지팡이 4종(12월 6일)
    "wm_aw_blast": ("explosions/_red_big-explosion/big-explosion", range(0, 90, 3), 8),   # 태양의 추락 — 대폭발
    "wm_aw_bolt": ("lightning/_blue_lightning-strike/lightning-strike", range(12, 80, 2), 8),   # 천뢰의 감옥 — 낙뢰
    "wm_aw_hole": ("shadow/_gal_black-hole/black-hole", range(0, 120, 4), 8),          # 사건의 지평선 — 강착 원반
    "wm_aw_implode": ("explosions/_gal_implosion/implosion", range(0, 50, 2), 8),      # 압축 · 초신성 폭발
    # 12월 7일 사용자 「도형을 붙여 놓은 것 같아」 — 태양을 한 덩어리 불덩이 시트로(fire/wm-sun 은 fireball 방식으로 만든 전용 효과, wm-sun.js)
    "wm_aw_sunorb": ("fire/wm-sun/wm-sun", range(0, 30), 8),            # 자라는 동안 — 끓는 불덩이 · 둘레 불꽃 혀
    "wm_aw_sunfall": ("fire/_fall_wm-sun/wm-sun", range(0, 30), 8),     # 떨어지는 동안 — 불꽃이 위로 끌린다
    "wm_aw_smite": ("holy/_gold_smite/smite", range(0, 70, 2), 8),                     # 천상의 심판대 — 작은 신성 광선
    # 12월 7일 사용자 「홍련의 재앙 이펙트 이상해 · 아래 동그란 원 빼자」 — 원호 고리 대신 진홍 초승달 참격
    "wm_aw_fslash": ("melee/_red_sword-slash/sword-slash", range(0, 16), 8),
    "wm_aw_fcross": ("melee/_red_double-slash/double-slash", range(0, 25), 8),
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
    if name.startswith("wm_aw_"): sheet.save(os.path.join(OUT, name + ".webp"), quality=86, method=6)   # 각성 시트는 크다 — 손실 압축(알파 유지)
    else: sheet.save(os.path.join(OUT, name + ".webp"), lossless=True)
    step = fr[1] - fr[0]
    man[name] = {"w": fw, "h": fh, "cols": cols, "n": len(fr), "cx": pf["pivot"][0], "cy": pf["pivot"][1], "fps": round(pf["fps"] / step, 2), "loop": 1 if pf["loop"] else 0, "src": fid.split("/")[0] + "/" + base}
json.dump(man, open(os.path.join(HERE, "manifest.json"), "w"), indent=1)
for k, v in man.items(): print(f'  {k}: {json.dumps(v)},')
